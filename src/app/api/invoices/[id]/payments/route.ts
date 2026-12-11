import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";
import { logAuditEvent } from "@/server/services/invoice-helpers";
import {
  parseManualPaymentAmount,
  validateManualPaymentAmount,
} from "@/server/services/payment-validation";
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

    const amountDec = parseManualPaymentAmount(body.amount);
    if (!amountDec) {
      return NextResponse.json(
        { message: "Nominal pembayaran harus lebih dari 0 dan maksimal 2 angka desimal" },
        { status: 400 },
      );
    }

    const paymentDate = body.paymentDate ? new Date(String(body.paymentDate)) : new Date();
    if (!Number.isFinite(paymentDate.getTime())) {
      return NextResponse.json(
        { message: "Tanggal pembayaran tidak valid" },
        { status: 400 },
      );
    }

    const senderBankName = body.senderBankName ? String(body.senderBankName).trim() : "Pembayaran Langsung / Tunai";
    const senderAccountName = body.senderAccountName ? String(body.senderAccountName).trim() : "Dicatat Pemilik Usaha";
    const notes = body.notes ? String(body.notes).trim() : "Pencatatan pembayaran manual via dasbor";
    const result = await prisma.$transaction(async (tx) => {
      const invoice = await tx.invoice.findFirst({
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
        return { error: "Invoice tidak ditemukan", status: 404 as const };
      }
      const remainingAmount = invoice.totalAmount
        .minus(invoice.paidAmount)
        .toDecimalPlaces(2);
      const validationError = validateManualPaymentAmount(
        amountDec,
        remainingAmount,
        invoice.status,
      );
      if (validationError) {
        return {
          error: validationError.message,
          status: validationError.status,
        };
      }

      const newPaidAmount = invoice.paidAmount.plus(amountDec).toDecimalPlaces(2);
      const newStatus = newPaidAmount.greaterThanOrEqualTo(invoice.totalAmount)
        ? "PAID"
        : "PARTIAL";
      const updateResult = await tx.invoice.updateMany({
        where: {
          id: invoice.id,
          tenantId: session.tenantId,
          paidAmount: invoice.paidAmount,
          totalAmount: invoice.totalAmount,
          status: invoice.status,
        },
        data: { paidAmount: newPaidAmount, status: newStatus },
      });

      if (updateResult.count !== 1) {
        return {
          error: "Data tagihan berubah. Muat ulang sebelum mencatat pembayaran.",
          status: 409 as const,
        };
      }

      const payment = await tx.payment.create({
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
      });
      const updatedInvoice = await tx.invoice.findUniqueOrThrow({
        where: { id: invoice.id },
      });

      return { payment, invoice: updatedInvoice, newStatus };
    });

    if ("error" in result) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status },
      );
    }

    await logAuditEvent({
      tenantId: session.tenantId,
      invoiceId: result.invoice.id,
      userId: session.userId,
      action: "MANUAL_PAYMENT",
      description: `Pembayaran manual ${formatRupiah(amountDec)} dicatat langsung (${result.newStatus}).`,
    });

    return NextResponse.json({
      success: true,
      payment: result.payment,
      invoice: result.invoice,
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal mencatat pembayaran manual" },
      { status: 500 },
    );
  }
}
