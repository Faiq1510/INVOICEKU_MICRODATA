import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";
import {
  getStartOfToday,
  markOverdueInvoices,
} from "@/server/services/invoice-helpers";

type PeriodKey = "month" | "2months" | "q1" | "all";

function resolvePeriodRange(period: string, fromParam: string | null, toParam: string | null) {
  const now = new Date();
  const end = toParam ? new Date(`${toParam}T23:59:59.999Z`) : new Date(now);
  let start: Date;

  if (fromParam) {
    start = new Date(`${fromParam}T00:00:00.000Z`);
  } else if (period === "month") {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
  } else if (period === "q1") {
    start = new Date(now.getFullYear(), now.getMonth() - 2, 1);
  } else if (period === "all") {
    start = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  } else {
    start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  }

  return { start, end };
}

function formatShortMonth(date: Date): string {
  return date.toLocaleDateString("id-ID", { month: "short" });
}

function formatShortAmount(amount: number): string {
  if (amount >= 1_000_000) {
    const jt = amount / 1_000_000;
    return `${jt >= 10 ? jt.toFixed(0) : jt.toFixed(1).replace(".", ",")} Jt`;
  }
  if (amount >= 1_000) {
    return `${Math.round(amount / 1_000)} Rb`;
  }
  return String(Math.round(amount));
}

function getAgingBucket(dueDate: Date, now: Date): "current" | "1_30" | "31_60" | "gt_60" {
  const diffMs = now.getTime() - dueDate.getTime();
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffDays <= 0) return "current";
  if (diffDays <= 30) return "1_30";
  if (diffDays <= 60) return "31_60";
  return "gt_60";
}

// GET /api/reports - Laporan Keuangan, Aging Piutang 4 Kategori & Tren 6 Bulan (SRS FR-31, FR-32, FR-33)
export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const tenantId = session.tenantId;
    await markOverdueInvoices(tenantId);

    const url = new URL(request.url);
    const period = (url.searchParams.get("period") || "2months") as PeriodKey;
    const fromParam = url.searchParams.get("from");
    const toParam = url.searchParams.get("to");
    const { start, end } = resolvePeriodRange(period, fromParam, toParam);

    const [invoices, banks, verifiedPayments] = await Promise.all([
      prisma.invoice.findMany({
        where: { tenantId, status: { notIn: ["DRAFT", "VOID"] } },
        include: {
          client: true,
          bankAccount: true,
        },
        orderBy: { dueDate: "asc" },
      }),
      prisma.bankAccount.findMany({
        where: { tenantId },
        orderBy: { createdAt: "asc" },
      }),
      prisma.payment.findMany({
        where: {
          verificationStatus: "VERIFIED",
          invoice: { is: { tenantId } },
        },
        include: {
          invoice: { select: { bankAccountId: true, issueDate: true } },
        },
      }),
    ]);

    const now = new Date();
    const startOfToday = getStartOfToday(now);
    const zero = new Prisma.Decimal(0);

    // Filter paid invoices & payments inside selected range for revenue metrics
    const paymentsInRange = verifiedPayments.filter((p) => {
      const d = p.verifiedAt || p.paymentDate;
      return d >= start && d <= end;
    });

    const verifiedRevenueDec = paymentsInRange.reduce(
      (acc, p) => acc.plus(p.amount),
      zero,
    );

    const paidInvoicesCount = invoices.filter(
      (inv) =>
        inv.status === "PAID" && inv.updatedAt >= start && inv.updatedAt <= end,
    ).length;

    // Open invoices (receivables across active lifecycle)
    const openInvoices = invoices.filter((inv) => {
      const rem = inv.totalAmount.minus(inv.paidAmount);
      return inv.status !== "PAID" && rem.greaterThan(0);
    });

    const activeReceivablesDec = openInvoices.reduce(
      (acc, inv) => acc.plus(inv.totalAmount.minus(inv.paidAmount)),
      zero,
    );

    const overdueInvoices = openInvoices.filter(
      (inv) => inv.status === "OVERDUE" || inv.dueDate < startOfToday,
    );
    const overdueAmountDec = overdueInvoices.reduce(
      (acc, inv) => acc.plus(inv.totalAmount.minus(inv.paidAmount)),
      zero,
    );

    const pendingVerificationCount = invoices.filter(
      (inv) => inv.status === "PENDING_VERIFICATION",
    ).length;

    // 6-Month Revenue Trend
    const monthsMeta = Array.from({ length: 6 }, (_, idx) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - idx), 1);
      return {
        id: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
        month: formatShortMonth(d),
        year: d.getFullYear(),
        monthIndex: d.getMonth(),
      };
    });

    const rawMonthly = monthsMeta.map((m) => {
      const total = verifiedPayments
        .filter((p) => {
          const d = p.verifiedAt || p.paymentDate;
          return d.getFullYear() === m.year && d.getMonth() === m.monthIndex;
        })
        .reduce((acc, p) => acc.plus(p.amount), zero)
        .toDecimalPlaces(2)
        .toNumber();
      return { ...m, amount: total };
    });

    const maxMonthly = Math.max(1, ...rawMonthly.map((m) => m.amount));
    const monthlyRevenue = rawMonthly.map((m) => ({
      ...m,
      shortLabel: formatShortAmount(m.amount),
      heightPct: m.amount > 0 ? Math.max(14, Math.round((m.amount / maxMonthly) * 96)) : 6,
    }));

    const monthlyReceivables = monthsMeta.map((month) => {
      const amount = openInvoices
        .filter(
          (invoice) =>
            invoice.dueDate.getFullYear() === month.year &&
            invoice.dueDate.getMonth() === month.monthIndex,
        )
        .reduce(
          (total, invoice) =>
            total.plus(invoice.totalAmount.minus(invoice.paidAmount)),
          zero,
        )
        .toDecimalPlaces(2)
        .toNumber();

      return { id: month.id, amount };
    });

    const avgMonthlyRevenue = Math.round(
      rawMonthly.reduce((sum, m) => sum + m.amount, 0) / rawMonthly.length,
    );

    // Bank Breakdown
    const totalPaymentsInRangeNum = Math.max(1, verifiedRevenueDec.toNumber());
    const bankBreakdown = banks.map((bank) => {
      const amount = paymentsInRange
        .filter((p) => p.invoice.bankAccountId === bank.id)
        .reduce((acc, p) => acc.plus(p.amount), zero)
        .toDecimalPlaces(2)
        .toNumber();
      return {
        id: bank.id,
        bank: bank.bankName,
        account: bank.accountNumber,
        amount,
        share: verifiedRevenueDec.greaterThan(0)
          ? Math.round((amount / totalPaymentsInRangeNum) * 100)
          : 0,
      };
    });

    // 4 Aging Buckets (FR-32)
    const bucketDefs = [
      { id: "current" as const, label: "Belum Jatuh Tempo", note: "Menunggu pelunasan & verifikasi" },
      { id: "1_30" as const, label: "1 - 30 Hari Terlambat", note: "Perlu pengingat WhatsApp" },
      { id: "31_60" as const, label: "31 - 60 Hari Terlambat", note: "Eskalasi penagihan" },
      { id: "gt_60" as const, label: "> 60 Hari Terlambat", note: "Risiko tinggi gagal bayar" },
    ];

    const totalOpenNum = Math.max(1, activeReceivablesDec.toNumber());
    const agingBuckets = bucketDefs.map((def) => {
      const matching = openInvoices.filter(
        (inv) => getAgingBucket(inv.dueDate, now) === def.id,
      );
      const amount = matching
        .reduce((acc, inv) => acc.plus(inv.totalAmount.minus(inv.paidAmount)), zero)
        .toDecimalPlaces(2)
        .toNumber();
      return {
        id: def.id,
        label: def.label,
        note: def.note,
        amount,
        count: matching.length,
        percent: activeReceivablesDec.greaterThan(0)
          ? Math.round((amount / totalOpenNum) * 100)
          : 0,
      };
    });

    const pendingInvoices = openInvoices.map((inv) => {
      const remaining = inv.totalAmount.minus(inv.paidAmount).toDecimalPlaces(2).toNumber();
      const bucket = getAgingBucket(inv.dueDate, now);
      const diffDays = Math.max(0, Math.floor((now.getTime() - inv.dueDate.getTime()) / 86400000));
      const modeLabel =
        inv.invoiceMode === "product"
          ? "Produk"
          : inv.invoiceMode === "project_milestone"
            ? "Proyek / Termin"
            : "Jasa";
      const statusText =
        inv.status === "PENDING_VERIFICATION"
          ? "Menunggu Verifikasi"
          : diffDays > 0
            ? `${diffDays} Hari Terlambat`
            : inv.status === "PARTIAL"
              ? "Sebagian Lunas"
              : "Menunggu Pembayaran";

      return {
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        clientName: inv.client.companyName || inv.client.name,
        mode: inv.invoiceMode,
        modeLabel,
        bankId: inv.bankAccountId || "",
        bankLabel: inv.bankAccount?.bankName || "Transfer Manual",
        status: inv.status,
        statusText,
        amount: remaining,
        dueDate: inv.dueDate.toISOString(),
        bucket,
        phone: inv.client.phone,
      };
    });

    return NextResponse.json({
      range: {
        start: start.toISOString(),
        end: end.toISOString(),
      },
      summary: {
        verifiedRevenue: verifiedRevenueDec.toDecimalPlaces(2).toNumber(),
        paidInvoicesCount,
        activeReceivables: activeReceivablesDec.toDecimalPlaces(2).toNumber(),
        activeInvoicesCount: openInvoices.length,
        pendingVerificationCount,
        overdueAmount: overdueAmountDec.toDecimalPlaces(2).toNumber(),
        overdueCount: overdueInvoices.length,
        avgMonthlyRevenue,
      },
      monthlyRevenue,
      monthlyReceivables,
      bankBreakdown,
      agingBuckets,
      pendingInvoices,
    });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal memuat laporan keuangan" },
      { status: 500 },
    );
  }
}
