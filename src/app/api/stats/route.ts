import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";
import {
  getStartOfToday,
  markOverdueInvoices,
} from "@/server/services/invoice-helpers";

// GET /api/stats - Ringkasan Finansial Realtime (SRS FR-31 & FR-32)
export async function GET() {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const tenantId = session.tenantId;
    await markOverdueInvoices(tenantId);

    const [invoices, clientsCount] = await Promise.all([
      prisma.invoice.findMany({
        where: { tenantId },
        select: {
          id: true,
          status: true,
          totalAmount: true,
          paidAmount: true,
          dueDate: true,
        },
      }),
      prisma.client.count({ where: { tenantId } }),
    ]);

    const zero = new Prisma.Decimal(0);
    const activeInvoices = invoices.filter(
      (i) => i.status !== "VOID" && i.status !== "DRAFT",
    ).length;

    const totalAR = invoices
      .filter((i) => !["PAID", "VOID", "DRAFT"].includes(i.status))
      .reduce((acc, i) => {
        const remaining = i.totalAmount.minus(i.paidAmount);
        return remaining.greaterThan(0) ? acc.plus(remaining) : acc;
      }, zero);

    const verifiedRevenue = invoices.reduce(
      (acc, i) => acc.plus(i.paidAmount),
      zero,
    );

    const startOfToday = getStartOfToday();
    const overdueCount = invoices.filter(
      (i) =>
        i.status === "OVERDUE" ||
        (i.dueDate < startOfToday &&
          !["PAID", "VOID", "DRAFT"].includes(i.status) &&
          i.totalAmount.greaterThan(i.paidAmount)),
    ).length;

    const pendingVerificationCount = invoices.filter(
      (i) => i.status === "PENDING_VERIFICATION",
    ).length;

    return NextResponse.json({
      activeInvoices,
      totalAR: totalAR.toDecimalPlaces(2).toNumber(),
      verifiedRevenue: verifiedRevenue.toDecimalPlaces(2).toNumber(),
      totalClients: clientsCount,
      overdueCount,
      pendingVerificationCount,
    });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal memuat ringkasan statistik" },
      { status: 500 },
    );
  }
}
