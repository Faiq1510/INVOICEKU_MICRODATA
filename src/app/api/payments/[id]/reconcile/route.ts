import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";
import { logAuditEvent } from "@/server/services/invoice-helpers";
import { generateAndStoreInvoicePdf } from "@/server/services/pdf";
import { formatRupiah } from "@/lib/format";

// POST /api/payments/[id]/reconcile - Rekonsiliasi verifikasi bukti transfer (SRS FR-26, FR-27, FR-28, FR-29)
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== "object") {
      return NextResponse.json({ message: "Body request tidak valid" }, { status: 400 });
    }

    const status = body.status === "REJECTED" ? "REJECTED" : "VERIFIED";
    const settlementTypeRaw = body.settlementType ?? body.settlement_type ?? "PAID";
    const settlementType = settlementTypeRaw === "PARTIAL" ? "PARTIAL" : "PAID";
    const rejectionReasonRaw = body.rejectionReason ?? body.rejection_reason;
    const rejectionReason = rejectionReasonRaw ? String(rejectionReasonRaw).trim() : null;

    const payment = await prisma.payment.findFirst({
      where: {
        id,
        invoice: { is: { tenantId: session.tenantId } },
      },
      include: { invoice: true },
    });

    if (!payment) {
      return NextResponse.json({ message: "Pembayaran tidak ditemukan" }, { status: 404 });
    }

    if (status === "VERIFIED") {
      const newPaidAmount = payment.invoice.paidAmount
        .plus(payment.amount)
        .toDecimalPlaces(2);
      const isFullPaid = newPaidAmount.greaterThanOrEqualTo(payment.invoice.totalAmount);
      const newStatus = settlementType === "PARTIAL" || !isFullPaid ? "PARTIAL" : "PAID";

      await prisma.$transaction([
        prisma.payment.update({
          where: { id },
          data: {
            verificationStatus: "VERIFIED",
            verifiedAt: new Date(),
          },
        }),
        prisma.invoice.update({
          where: { id: payment.invoiceId },
          data: {
            paidAmount: newPaidAmount,
            status: newStatus,
          },
        }),
      ]);

      await logAuditEvent({
        tenantId: session.tenantId,
        invoiceId: payment.invoiceId,
        userId: session.userId,
        action: "PAYMENT_VERIFIED",
        description: `Pembayaran ${formatRupiah(payment.amount)} diverifikasi (${newStatus}).`,
      });

      if (newStatus === "PAID") {
        generateAndStoreInvoicePdf(payment.invoiceId, "receipt").catch((err) =>
          console.warn("[RECEIPT_PDF_GEN]", err),
        );
      }

      return NextResponse.json({
        success: true,
        status: newStatus,
        paidAmount: newPaidAmount.toNumber(),
      });
    }

    if (!rejectionReason) {
      return NextResponse.json(
        { message: "Alasan penolakan wajib diisi" },
        { status: 400 },
      );
    }

    await prisma.$transaction([
      prisma.payment.update({
        where: { id },
        data: {
          verificationStatus: "REJECTED",
          rejectionReason,
        },
      }),
      prisma.invoice.update({
        where: { id: payment.invoiceId },
        data: {
          status: payment.invoice.paidAmount.greaterThan(0) ? "PARTIAL" : "VIEWED",
        },
      }),
    ]);

    await logAuditEvent({
      tenantId: session.tenantId,
      invoiceId: payment.invoiceId,
      userId: session.userId,
      action: "PAYMENT_REJECTED",
      description: `Bukti pembayaran ${formatRupiah(payment.amount)} ditolak: ${rejectionReason}`,
    });

    return NextResponse.json({ success: true, status: "REJECTED" });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal merekonsiliasi pembayaran" },
      { status: 500 },
    );
  }
}
