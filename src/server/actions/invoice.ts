"use server";

import { prisma } from "@/server/db/prisma";
import { revalidatePath } from "next/cache";

/**
 * Server Action: Buat Invoice Baru dengan isolasi multi-tenant (tenantId)
 * Sesuai SRS Siklus 1 & NFR-01
 */
export async function createInvoiceAction(tenantId: string, data: {
  clientId: string;
  bankAccountId?: string;
  invoiceNumber: string;
  invoiceMode: string;
  issueDate: string;
  dueDate: string;
  taxEnabled: boolean;
  taxRate: number;
  discountAmount: number;
  projectName?: string;
  contractTotal?: number;
  items: Array<{
    title: string;
    description?: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    discountPercent?: number;
  }>;
}) {
  // Hitung subtotal & pajak
  const calculatedItems = data.items.map((it) => {
    const q = it.quantity || 1;
    const p = it.unitPrice || 0;
    const d = it.discountPercent || 0;
    const base = q * p;
    const amount = Math.max(0, base - (base * d) / 100);
    return { ...it, amount };
  });

  const subtotal = calculatedItems.reduce((acc, it) => acc + it.amount, 0);
  const afterDiscount = Math.max(0, subtotal - (data.discountAmount || 0));
  const taxAmount = data.taxEnabled ? (afterDiscount * (data.taxRate || 0)) / 100 : 0;
  const totalAmount = afterDiscount + taxAmount;

  const invoice = await prisma.invoice.create({
    data: {
      tenantId,
      clientId: data.clientId,
      bankAccountId: data.bankAccountId,
      invoiceNumber: data.invoiceNumber,
      invoiceMode: data.invoiceMode,
      status: "DRAFT",
      issueDate: new Date(data.issueDate),
      dueDate: new Date(data.dueDate),
      subtotal,
      discountAmount: data.discountAmount || 0,
      taxEnabled: data.taxEnabled,
      taxRate: data.taxRate || 0,
      taxAmount,
      totalAmount,
      paidAmount: 0,
      projectName: data.projectName,
      contractTotal: data.contractTotal,
      items: {
        create: calculatedItems.map((it) => ({
          title: it.title,
          description: it.description,
          quantity: it.quantity,
          unit: it.unit,
          unitPrice: it.unitPrice,
          discountPercent: it.discountPercent || 0,
          amount: it.amount,
        })),
      },
    },
  });

  revalidatePath("/dashboard/invoices");
  return { success: true, invoice };
}

/**
 * Server Action: Perbarui Status Invoice saat dikirim / dibuka
 */
export async function updateInvoiceStatusAction(invoiceId: string, status: string) {
  const updated = await prisma.invoice.update({
    where: { id: invoiceId },
    data: { status },
  });
  revalidatePath(`/dashboard/invoices/${invoiceId}`);
  return { success: true, updated };
}

/**
 * Server Action: Catat status VIEWED saat klien membuka portal pertama kali (SRS FR-18)
 */
export async function markInvoiceViewedAction(publicToken: string) {
  const inv = await prisma.invoice.findUnique({
    where: { publicToken },
  });

  if (inv && (inv.status === "SENT" || inv.status === "DRAFT")) {
    await prisma.invoice.update({
      where: { id: inv.id },
      data: {
        status: "VIEWED",
        viewedAt: new Date(),
      },
    });
  }
}
