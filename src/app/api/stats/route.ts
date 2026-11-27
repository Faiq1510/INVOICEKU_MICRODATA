import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";

// GET /api/stats - Ringkasan Finansial Realtime (SRS FR-31 & FR-32)
export async function GET(request: Request) {
  try {
    const session = await getSession();
    const { searchParams } = new URL(request.url);
    const tenantId = session?.tenantId || searchParams.get("tenant_id") || undefined;

    if (!tenantId) {
      return NextResponse.json({
        activeInvoices: 0,
        totalAR: 0,
        verifiedRevenue: 0,
        totalClients: 0,
        overdueCount: 0,
      });
    }

    const whereTenant = { tenantId };

    const [invoices, clientsCount] = await Promise.all([
      prisma.invoice.findMany({
        where: whereTenant,
        select: {
          id: true,
          status: true,
          totalAmount: true,
          paidAmount: true,
          dueDate: true,
        },
      }),
      prisma.client.count({ where: whereTenant }),
    ]);

    const activeInvoices = invoices.filter(
      (i) => i.status !== "VOID" && i.status !== "DRAFT"
    ).length;

    // Total Piutang Aktif (AR) = Total - Paid untuk yang belum lunas
    const totalAR = invoices
      .filter((i) => i.status !== "PAID" && i.status !== "VOID")
      .reduce(
        (acc, i) => acc + (Number(i.totalAmount) - Number(i.paidAmount)),
        0
      );

    // Total Pendapatan Riil yang terverifikasi (Paid amount)
    const verifiedRevenue = invoices.reduce(
      (acc, i) => acc + Number(i.paidAmount),
      0
    );

    // Overdue
    const now = new Date();
    const overdueCount = invoices.filter(
      (i) =>
        i.status === "OVERDUE" ||
        (new Date(i.dueDate) < now && i.status !== "PAID" && i.status !== "VOID")
    ).length;

    return NextResponse.json({
      activeInvoices,
      totalAR,
      verifiedRevenue,
      totalClients: clientsCount,
      overdueCount,
    });
  } catch (error: any) {
    return NextResponse.json(
      { message: error.message || "Gagal memuat ringkasan statistik" },
      { status: 500 }
    );
  }
}
