"use server";

import { prisma } from "@/server/db/prisma";
import { revalidatePath } from "next/cache";

/**
 * Server Action: Unggah Bukti Pembayaran Klien (SRS Siklus 4 - FR-22 & FR-24)
 */
export async function submitPaymentProofAction(data: {
  invoiceId: string;
  amount: number;
  paymentDate: string;
  senderBankName: string;
  senderAccountName: string;
  proofMinioPath: string;
}) {
  const payment = await prisma.payment.create({
    data: {
      invoiceId: data.invoiceId,
      amount: data.amount,
      paymentDate: new Date(data.paymentDate),
      senderBankName: data.senderBankName,
      senderAccountName: data.senderAccountName,
      proofMinioPath: data.proofMinioPath,
      verificationStatus: "PENDING",
    },
  });

  // Otomatis ubah status invoice ke PENDING_VERIFICATION (FR-24)
  await prisma.invoice.update({
    where: { id: data.invoiceId },
    data: { status: "PENDING_VERIFICATION" },
  });

  revalidatePath("/dashboard/payments");
  return { success: true, payment };
}

/**
 * Server Action: Rekonsiliasi & Verifikasi Bukti oleh Pemilik Usaha (SRS Siklus 5 FR-27, FR-28, FR-29)
 */
export async function reconcilePaymentAction(data: {
  paymentId: string;
  status: "VERIFIED" | "REJECTED";
  settlementType?: "PAID" | "PARTIAL"; // Pilihan lunas penuh atau DP/sebagian
  rejectionReason?: string;
}) {
  const payment = await prisma.payment.findUnique({
    where: { id: data.paymentId },
    include: { invoice: true },
  });

  if (!payment) {
    throw new Error("Pembayaran tidak ditemukan");
  }

  if (data.status === "VERIFIED") {
    const newPaidAmount = Number(payment.invoice.paidAmount) + Number(payment.amount);
    const isFullPaid = newPaidAmount >= Number(payment.invoice.totalAmount);
    const newInvoiceStatus = data.settlementType === "PARTIAL" || !isFullPaid ? "PARTIAL" : "PAID";

    await prisma.$transaction([
      prisma.payment.update({
        where: { id: data.paymentId },
        data: {
          verificationStatus: "VERIFIED",
          verifiedAt: new Date(),
        },
      }),
      prisma.invoice.update({
        where: { id: payment.invoiceId },
        data: {
          paidAmount: newPaidAmount,
          status: newInvoiceStatus,
        },
      }),
    ]);
  } else {
    // Ditolak (SRS FR-29)
    await prisma.$transaction([
      prisma.payment.update({
        where: { id: data.paymentId },
        data: {
          verificationStatus: "REJECTED",
          rejectionReason: data.rejectionReason,
        },
      }),
      prisma.invoice.update({
        where: { id: payment.invoiceId },
        data: {
          status: "VIEWED", // kembali agar klien dapat unggah ulang
        },
      }),
    ]);
  }

  revalidatePath("/dashboard/payments");
  revalidatePath(`/dashboard/invoices/${payment.invoiceId}`);
  return { success: true };
}
