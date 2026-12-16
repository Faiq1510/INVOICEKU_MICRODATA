import { Prisma } from "@prisma/client";
import { prisma } from "@/server/db/prisma";

export interface RawInvoiceItemInput {
  title: string;
  description?: string | null;
  quantity?: number | string;
  unit?: string;
  unitPrice?: number | string;
  unit_price?: number | string;
  discountPercent?: number | string;
  discount_percent?: number | string;
}

export function getStartOfToday(date = new Date()): Date {
  const startOfToday = new Date(date);
  startOfToday.setHours(0, 0, 0, 0);
  return startOfToday;
}

/**
 * Hitung kalkulasi baris & total invoice dengan presisi Prisma.Decimal (NFR-02).
 */
export function calculateInvoiceFinancials(input: {
  items: RawInvoiceItemInput[];
  discountAmount?: number | string;
  taxEnabled?: boolean;
  taxRate?: number | string;
}) {
  const zero = new Prisma.Decimal(0);
  const hundred = new Prisma.Decimal(100);

  const calculatedItems = input.items.map((it) => {
    const qty = new Prisma.Decimal(it.quantity ?? 1);
    const safeQty = qty.greaterThan(0) ? qty : new Prisma.Decimal(1);
    const unitPrice = new Prisma.Decimal(it.unit_price ?? it.unitPrice ?? 0);
    const safePrice = unitPrice.greaterThanOrEqualTo(0) ? unitPrice : zero;
    const rawDisc = new Prisma.Decimal(it.discount_percent ?? it.discountPercent ?? 0);
    const discPct = rawDisc.lessThan(0)
      ? zero
      : rawDisc.greaterThan(hundred)
        ? hundred
        : rawDisc;

    const base = safeQty.mul(safePrice);
    const itemDiscount = base.mul(discPct).div(hundred);
    const amount = base.minus(itemDiscount).toDecimalPlaces(2);

    return {
      title: String(it.title || "").trim(),
      description: it.description ? String(it.description).trim() : null,
      quantity: safeQty.toDecimalPlaces(2),
      unit: it.unit ? String(it.unit).trim() : "paket",
      unitPrice: safePrice.toDecimalPlaces(2),
      discountPercent: discPct.toDecimalPlaces(2),
      amount: amount.greaterThan(0) ? amount : zero,
    };
  });

  const subtotal = calculatedItems
    .reduce((acc, item) => acc.plus(item.amount), zero)
    .toDecimalPlaces(2);

  const rawDiscount = new Prisma.Decimal(input.discountAmount ?? 0);
  const clampedDiscount = rawDiscount.lessThan(0)
    ? zero
    : rawDiscount.greaterThan(subtotal)
      ? subtotal
      : rawDiscount.toDecimalPlaces(2);

  const afterDiscount = subtotal.minus(clampedDiscount);
  const taxEnabled = Boolean(input.taxEnabled);
  const effectiveTaxRate = taxEnabled
    ? new Prisma.Decimal(input.taxRate ?? 0).toDecimalPlaces(2)
    : zero;

  const taxAmount = taxEnabled
    ? afterDiscount.mul(effectiveTaxRate).div(hundred).toDecimalPlaces(2)
    : zero;

  const rawTotal = afterDiscount.plus(taxAmount).toDecimalPlaces(2);
  const totalAmount = rawTotal.greaterThan(0) ? rawTotal : zero;

  return {
    calculatedItems,
    subtotal,
    discountAmount: clampedDiscount,
    taxEnabled,
    taxRate: effectiveTaxRate,
    taxAmount,
    totalAmount,
  };
}

export async function getProjectRemainingContract(
  tenantId: string,
  projectId: string,
  excludeInvoiceId?: string,
): Promise<Prisma.Decimal | null> {
  const project = await prisma.project.findFirst({
    where: { id: projectId, tenantId },
    select: { contractTotal: true },
  });
  if (!project) return null;

  const invoiced = await prisma.invoice.aggregate({
    where: {
      tenantId,
      projectId,
      status: { notIn: ["DRAFT", "VOID"] },
      ...(excludeInvoiceId ? { id: { not: excludeInvoiceId } } : {}),
    },
    _sum: { totalAmount: true },
  });

  return project.contractTotal
    .minus(invoiced._sum.totalAmount ?? new Prisma.Decimal(0))
    .toDecimalPlaces(2);
}

/**
 * Catat log aktivitas ke tabel AuditLog (SRS FR-20 & NFR-07).
 */
export async function logAuditEvent(params: {
  tenantId: string;
  invoiceId?: string | null;
  userId?: string | null;
  action: string;
  description: string;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        tenantId: params.tenantId,
        invoiceId: params.invoiceId ?? null,
        userId: params.userId ?? null,
        action: params.action,
        description: params.description,
      },
    });
  } catch (error) {
    console.error("[AUDIT_LOG]", error);
  }
}

/**
 * Generate nomor invoice unik berurutan per tenant per bulan (SRS FR-12).
 */
export async function generateNextInvoiceNumber(tenantId: string): Promise<string> {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");

  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    select: { invoicePrefix: true },
  });
  const prefix = (tenant?.invoicePrefix || "INV")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "") || "INV";

  const monthPrefix = `${prefix}/${year}/${month}/`;
  const existingCount = await prisma.invoice.count({
    where: {
      tenantId,
      invoiceNumber: { startsWith: monthPrefix },
    },
  });

  let seq = existingCount + 1;
  while (seq < existingCount + 100) {
    const candidate = `${monthPrefix}${String(seq).padStart(3, "0")}`;
    const conflict = await prisma.invoice.findFirst({
      where: { tenantId, invoiceNumber: candidate },
      select: { id: true },
    });
    if (!conflict) return candidate;
    seq += 1;
  }

  return `${monthPrefix}${String(Date.now()).slice(-4)}`;
}

/**
 * Sinkronkan status OVERDUE untuk tagihan yang sudah lewat jatuh tempo (SRS FR-19).
 */
export async function markOverdueInvoices(tenantId?: string): Promise<number> {
  const candidates = await prisma.invoice.findMany({
    where: {
      ...(tenantId ? { tenantId } : {}),
      status: { in: ["SENT", "VIEWED", "PARTIAL"] },
      dueDate: { lt: getStartOfToday() },
    },
    select: {
      id: true,
      tenantId: true,
      invoiceNumber: true,
      totalAmount: true,
      paidAmount: true,
    },
  });

  const overdueList = candidates.filter((inv) =>
    inv.totalAmount.greaterThan(inv.paidAmount),
  );

  if (overdueList.length === 0) return 0;

  await prisma.$transaction([
    prisma.invoice.updateMany({
      where: { id: { in: overdueList.map((inv) => inv.id) } },
      data: { status: "OVERDUE" },
    }),
    prisma.auditLog.createMany({
      data: overdueList.map((inv) => ({
        tenantId: inv.tenantId,
        invoiceId: inv.id,
        action: "OVERDUE",
        description: `Tagihan ${inv.invoiceNumber} melewati tanggal jatuh tempo dan ditandai OVERDUE.`,
      })),
    }),
  ]);

  return overdueList.length;
}
