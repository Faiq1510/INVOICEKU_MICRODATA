import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import { isValidUploadedProof } from "@/server/services/minio";
import { logAuditEvent } from "@/server/services/invoice-helpers";
import { formatRupiah } from "@/lib/format";

// POST /api/public/payments/proof - Klien konfirmasi unggah bukti bayar (SRS Bab 4.6 FR-22, FR-23, FR-24)
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { message: "Body request tidak valid" },
        { status: 400 }
      );
    }

    const {
      invoice_id,
      invoiceId = invoice_id,
      public_token,
      publicToken = public_token,
      amount,
      payment_date,
      paymentDate = payment_date || new Date().toISOString(),
      sender_bank_name,
      senderBankName = sender_bank_name || null,
      sender_account_name,
      senderAccountName = sender_account_name || null,
      proof_minio_path,
      proofMinioPath = proof_minio_path,
    } = body;

    const paymentAmount = Number(amount);
    if (
      typeof invoiceId !== "string" ||
      typeof publicToken !== "string" ||
      !publicToken ||
      !Number.isFinite(paymentAmount) ||
      paymentAmount <= 0 ||
      typeof proofMinioPath !== "string" ||
      !proofMinioPath
    ) {
      return NextResponse.json(
        { message: "invoiceId, publicToken, amount, dan bukti valid wajib diisi" },
        { status: 400 }
      );
    }

    const invoice = await prisma.invoice.findFirst({
      where: { id: invoiceId, publicToken },
      select: { id: true, tenantId: true },
    });
    if (!invoice) {
      return NextResponse.json(
        { message: "Invoice tidak ditemukan" },
        { status: 404 }
      );
    }

    const expectedPrefix = `${invoice.tenantId}/proofs/${invoice.id}/`;
    if (
      !proofMinioPath.startsWith(expectedPrefix) ||
      !(await isValidUploadedProof(proofMinioPath))
    ) {
      return NextResponse.json(
        { message: "Bukti pembayaran belum terunggah atau formatnya tidak valid" },
        { status: 400 }
      );
    }

    const [payment] = await prisma.$transaction([
      prisma.payment.create({
        data: {
          invoiceId,
          amount: new Prisma.Decimal(paymentAmount).toDecimalPlaces(2),
          paymentDate: new Date(paymentDate),
          senderBankName,
          senderAccountName,
          proofMinioPath,
          verificationStatus: "PENDING",
        },
      }),
      // Status invoice otomatis menjadi PENDING_VERIFICATION (FR-24)
      prisma.invoice.update({
        where: { id: invoiceId },
        data: { status: "PENDING_VERIFICATION" },
      }),
    ]);

    await logAuditEvent({
      tenantId: invoice.tenantId,
      invoiceId,
      action: "PROOF_UPLOADED",
      description: `Klien mengunggah bukti transfer ${formatRupiah(paymentAmount)}${senderBankName ? ` (${senderBankName})` : ""}.`,
    });

    return NextResponse.json({ success: true, payment }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal mengirim bukti pembayaran" },
      { status: 500 },
    );
  }
}
