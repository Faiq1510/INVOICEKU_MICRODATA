import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";

// POST /api/public/payments/proof - Klien konfirmasi unggah bukti bayar (SRS Bab 4.6 FR-22, FR-23, FR-24)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      invoice_id,
      invoiceId = invoice_id,
      amount,
      payment_date,
      paymentDate = payment_date || new Date().toISOString(),
      sender_bank_name,
      senderBankName = sender_bank_name || null,
      sender_account_name,
      senderAccountName = sender_account_name || null,
      proof_minio_path,
      proofMinioPath = proof_minio_path || "proofs/default-proof.jpg",
    } = body;

    if (!invoiceId || !amount) {
      return NextResponse.json({ message: "invoiceId dan amount wajib diisi" }, { status: 400 });
    }

    const [payment] = await prisma.$transaction([
      prisma.payment.create({
        data: {
          invoiceId,
          amount: Number(amount),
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

    return NextResponse.json({ success: true, payment }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || "Gagal mengirim bukti pembayaran" }, { status: 500 });
  }
}
