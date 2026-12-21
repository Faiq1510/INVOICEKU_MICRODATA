import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";
import { logAuditEvent } from "@/server/services/invoice-helpers";

const toggleTenantSchema = z.object({
  tenantId: z.string().min(1, "tenantId wajib diisi"),
  isActive: z.boolean({ error: "Status isActive wajib berupa boolean" }),
});

const ACTION_LABELS: Record<string, string> = {
  CREATED: "Membuat draft tagihan",
  SENT: "Menerbitkan tagihan",
  EMAIL_SENT: "Mengirim email tagihan",
  VIEWED: "Klien membuka tautan tagihan",
  PROOF_UPLOADED: "Klien mengunggah bukti bayar",
  PAYMENT_VERIFIED: "Pembayaran diverifikasi",
  PAYMENT_REJECTED: "Bukti bayar ditolak",
  MANUAL_PAYMENT: "Pembayaran manual dicatat",
  OVERDUE: "Tagihan melewati jatuh tempo",
  VOID: "Tagihan dibatalkan",
  PAID: "Tagihan dilunasi",
  SETTINGS_UPDATED: "Profil usaha diperbarui",
  TENANT_SUSPENDED: "Tenant ditangguhkan Super Admin",
  TENANT_ACTIVATED: "Tenant diaktifkan Super Admin",
};

const WARNING_ACTIONS = new Set([
  "OVERDUE",
  "PAYMENT_REJECTED",
  "VOID",
  "TENANT_SUSPENDED",
]);

// GET /api/admin/tenants - Monitoring aktivitas tenant & jejak audit non-finansial (SRS Bab 2.4)
export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  if (session.role !== "SUPER_ADMIN") {
    return NextResponse.json({ message: "Forbidden: Super Admin only" }, { status: 403 });
  }

  try {
    const [tenants, invoiceGroups, pendingPayments, auditLogs] = await Promise.all([
      prisma.tenant.findMany({
        select: {
          id: true,
          name: true,
          slug: true,
          businessType: true,
          phone: true,
          address: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
          users: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
              isActive: true,
              createdAt: true,
            },
            orderBy: { createdAt: "asc" },
          },
          _count: {
            select: {
              users: true,
              clients: true,
              invoices: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.invoice.groupBy({
        by: ["tenantId", "status"],
        _count: { id: true },
        _max: { updatedAt: true },
      }),
      prisma.payment.findMany({
        where: { verificationStatus: "PENDING" },
        select: {
          invoice: {
            select: { tenantId: true },
          },
        },
      }),
      prisma.auditLog.findMany({
        take: 40,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          tenantId: true,
          action: true,
          createdAt: true,
          tenant: {
            select: { id: true, name: true, slug: true },
          },
          invoice: {
            select: { invoiceNumber: true },
          },
        },
      }),
    ]);

    const statusStatsMap = new Map<
      string,
      {
        draft: number;
        sent: number;
        viewed: number;
        partial: number;
        overdue: number;
        paid: number;
        void: number;
        latestInvoiceAt: Date | null;
      }
    >();

    for (const row of invoiceGroups) {
      const current = statusStatsMap.get(row.tenantId) ?? {
        draft: 0,
        sent: 0,
        viewed: 0,
        partial: 0,
        overdue: 0,
        paid: 0,
        void: 0,
        latestInvoiceAt: null,
      };
      const count = row._count.id;
      const statusKey = row.status.toUpperCase();
      if (statusKey === "DRAFT") current.draft += count;
      else if (statusKey === "SENT") current.sent += count;
      else if (statusKey === "VIEWED") current.viewed += count;
      else if (statusKey === "PARTIAL") current.partial += count;
      else if (statusKey === "OVERDUE") current.overdue += count;
      else if (statusKey === "PAID") current.paid += count;
      else if (statusKey === "VOID") current.void += count;

      const rowMax = row._max.updatedAt;
      if (rowMax && (!current.latestInvoiceAt || rowMax > current.latestInvoiceAt)) {
        current.latestInvoiceAt = rowMax;
      }
      statusStatsMap.set(row.tenantId, current);
    }

    const pendingCountMap = new Map<string, number>();
    for (const payment of pendingPayments) {
      const tid = payment.invoice?.tenantId;
      if (!tid) continue;
      pendingCountMap.set(tid, (pendingCountMap.get(tid) ?? 0) + 1);
    }

    const latestAuditMap = new Map<string, Date>();
    for (const log of auditLogs) {
      if (!latestAuditMap.has(log.tenantId)) {
        latestAuditMap.set(log.tenantId, log.createdAt);
      }
    }

    const formattedTenants = tenants.map((tenant) => {
      const stats = statusStatsMap.get(tenant.id) ?? {
        draft: 0,
        sent: 0,
        viewed: 0,
        partial: 0,
        overdue: 0,
        paid: 0,
        void: 0,
        latestInvoiceAt: null,
      };
      const pendingVerifications = pendingCountMap.get(tenant.id) ?? 0;
      const latestAudit = latestAuditMap.get(tenant.id) ?? null;

      const candidateDates = [tenant.updatedAt, stats.latestInvoiceAt, latestAudit].filter(
        (d): d is Date => Boolean(d),
      );
      const lastActivityAt =
        candidateDates.length > 0
          ? new Date(Math.max(...candidateDates.map((d) => d.getTime())))
          : tenant.createdAt;

      return {
        id: tenant.id,
        name: tenant.name,
        slug: tenant.slug,
        businessType: tenant.businessType,
        phone: tenant.phone,
        address: tenant.address,
        isActive: tenant.isActive,
        isPlatformAdmin: tenant.id === session.tenantId || tenant.slug === "platform-admin",
        createdAt: tenant.createdAt,
        lastActivityAt,
        users: tenant.users,
        _count: tenant._count,
        invoiceStats: {
          draft: stats.draft,
          activeSent: stats.sent + stats.viewed + stats.partial,
          overdue: stats.overdue,
          paid: stats.paid,
          void: stats.void,
          pendingVerifications,
        },
        needsAttention: !tenant.isActive || stats.overdue > 0 || pendingVerifications > 0,
      };
    });

    const recentActivities = auditLogs.map((log) => ({
      id: log.id,
      tenantId: log.tenantId,
      tenantName: log.tenant.name,
      tenantSlug: log.tenant.slug,
      action: log.action,
      label: ACTION_LABELS[log.action] || log.action,
      invoiceNumber: log.invoice?.invoiceNumber ?? null,
      isWarning: WARNING_ACTIONS.has(log.action),
      createdAt: log.createdAt,
    }));

    return NextResponse.json({
      tenants: formattedTenants,
      recentActivities,
    });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal memuat data monitoring tenant" },
      { status: 500 },
    );
  }
}

// PATCH /api/admin/tenants - Kontrol darurat aktifkan/tangguhkan akun tenant (tanpa kuota/paket)
export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  if (session.role !== "SUPER_ADMIN") {
    return NextResponse.json({ message: "Forbidden: Super Admin only" }, { status: 403 });
  }

  try {
    const body = await request.json().catch(() => null);
    const parsed = toggleTenantSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Input tidak valid" },
        { status: 400 },
      );
    }

    const { tenantId, isActive } = parsed.data;

    if (isActive === false && tenantId === session.tenantId) {
      return NextResponse.json(
        { message: "Tidak dapat menangguhkan akun platform Super Admin yang sedang aktif." },
        { status: 400 },
      );
    }

    const updated = await prisma.tenant.update({
      where: { id: tenantId },
      data: { isActive },
      select: {
        id: true,
        name: true,
        slug: true,
        isActive: true,
      },
    });

    await logAuditEvent({
      tenantId: updated.id,
      userId: session.userId,
      action: updated.isActive ? "TENANT_ACTIVATED" : "TENANT_SUSPENDED",
      description: updated.isActive
        ? `Akun tenant "${updated.name}" diaktifkan kembali oleh Super Admin.`
        : `Akun tenant "${updated.name}" ditangguhkan oleh Super Admin.`,
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal memperbarui status tenant" },
      { status: 500 },
    );
  }
}
