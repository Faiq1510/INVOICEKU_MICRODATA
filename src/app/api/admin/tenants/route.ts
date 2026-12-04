import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";

// GET /api/admin/tenants - Monitoring tenant untuk Super Admin tanpa data keuangan (SRS Bab 2.4)
export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    if (session.role !== "SUPER_ADMIN") {
      return NextResponse.json({ message: "Forbidden: Super Admin only" }, { status: 403 });
    }

    const tenants = await prisma.tenant.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
        businessType: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: {
            users: true,
            clients: true,
            invoices: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(tenants);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal memuat daftar tenant" },
      { status: 500 },
    );
  }
}

// PATCH /api/admin/tenants - Aktifkan/tangguhkan tenant (SRS Bab 2.4)
export async function PATCH(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    if (session.role !== "SUPER_ADMIN") {
      return NextResponse.json({ message: "Forbidden: Super Admin only" }, { status: 403 });
    }

    const body = (await request.json().catch(() => null)) as {
      tenantId?: string;
      isActive?: boolean;
    } | null;

    if (!body?.tenantId || typeof body.isActive !== "boolean") {
      return NextResponse.json(
        { message: "tenantId dan isActive wajib diisi" },
        { status: 400 },
      );
    }

    const updated = await prisma.tenant.update({
      where: { id: body.tenantId },
      data: { isActive: body.isActive },
      select: { id: true, name: true, slug: true, isActive: true },
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal memperbarui status tenant" },
      { status: 500 },
    );
  }
}
