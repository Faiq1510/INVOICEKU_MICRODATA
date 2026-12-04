import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";
import { logAuditEvent } from "@/server/services/invoice-helpers";
import { formatRupiah } from "@/lib/format";

// POST /api/invoices/[id]/payments - Catat pembayaran manual langsung dari dasbor (SRS FR-30)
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

    const amountDec = new Prisma.Decimal(Number(body.amount) || 0).toDecimalPlaces(2);
    if (!amountDec.greaterThan(0)) {
      return NextResponse.json({ message: "Nominal pembayaran harus lebih dari 0" }, { status: 400 });
    }

    const invoice = await prisma.invoice.findFirst({
      where: { id, tenantId: session.tenantId },
      select: {
        id: true,
        invoiceNumber: true,
        totalAmount: true,
        paidAmount: true,
        status: true,
      },
    });
    if (!invoice) {
      return NextResponse.json({ message: "Invoice tidak ditemukan" }, { status: 404 });
    }

    const paymentDate = body.paymentDate ? new Date(String(body.paymentDate)) : new Date();
    const senderBankName = body.senderBankName ? String(body.senderBankName).trim() : "Pembayaran Langsung / Tunai";
    const senderAccountName = body.senderAccountName ? String(body.senderAccountName).trim() : "Dicatat Pemilik Usaha";
    const notes = body.notes ? String(body.notes).trim() : "Pencatatan pembayaran manual via dasbor";
    const settlementType = body.settlementType === "PARTIAL" ? "PARTIAL" : "PAID";

    const newPaidAmount = invoice.paidAmount.plus(amountDec).toDecimalPlaces(2);
    const isFullPaid = newPaidAmount.greaterThanOrEqualTo(invoice.totalAmount);
    const newStatus = settlementType === "PARTIAL" && !isFullPaid ? "PARTIAL" : isFullPaid ? "PAID" : "PARTIAL";

    const [payment, updatedInvoice] = await prisma.$transaction([
      prisma.payment.create({
        data: {
          invoiceId: invoice.id,
          amount: amountDec,
          paymentDate,
          senderBankName,
          senderAccountName,
          proofMinioPath: "manual-dashboard-entry",
          verificationStatus: "VERIFIED",
          verifiedAt: new Date(),
          notes,
        },
      }),
      prisma.invoice.update({
        where: { id: invoice.id },
        data: {
          paidAmount: newPaidAmount,
          status: newStatus,
        },
      }),
    ]);

    await logAuditEvent({
      tenantId: session.tenantId,
      invoiceId: invoice.id,
      userId: session.userId,
      action: "MANUAL_PAYMENT",
      description: `Pembayaran manual ${formatRupiah(amountDec)} dicatat langsung (${newStatus}).`,
    });

    return NextResponse.json({
      success: true,
      payment,
      invoice: updatedInvoice,
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal mencatat pembayaran manual" },
      { status: 500 },
    );
  }
}
