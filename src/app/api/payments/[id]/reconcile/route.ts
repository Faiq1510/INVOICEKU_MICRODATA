import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";

// POST /api/payments/[id]/reconcile - Rekonsiliasi verifikasi bukti transfer (SRS FR-26, FR-27, FR-28, FR-29)
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const {
      status, // "VERIFIED" | "REJECTED"
      settlement_type,
      settlementType = settlement_type || "PAID", // "PAID" | "PARTIAL"
      rejection_reason,
      rejectionReason = rejection_reason || null,
    } = body;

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
      const currentPaid = Number(payment.invoice.paidAmount);
      const paymentAmount = Number(payment.amount);
      const totalAmount = Number(payment.invoice.totalAmount);
      const newPaidAmount = currentPaid + paymentAmount;
      const isFullPaid = newPaidAmount >= totalAmount;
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

      return NextResponse.json({ success: true, status: newStatus, paidAmount: newPaidAmount });
    } else {
      // REJECTED (FR-29)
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
            status: "VIEWED", // Mengembalikan status agar klien dapat unggah ulang
          },
        }),
      ]);

      return NextResponse.json({ success: true, status: "REJECTED" });
    }
  } catch (error: any) {
    return NextResponse.json({ message: error.message || "Gagal merekonsiliasi pembayaran" }, { status: 500 });
  }
}
