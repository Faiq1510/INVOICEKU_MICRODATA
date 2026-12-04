import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";
import { logAuditEvent } from "@/server/services/invoice-helpers";

const settingsSchema = z.object({
  name: z.string().trim().min(2, "Nama usaha minimal 2 karakter"),
  ownerName: z.string().trim().min(2, "Nama pemilik minimal 2 karakter").optional(),
  businessType: z.string().trim().max(60).nullable().optional(),
  address: z.string().trim().max(300).nullable().optional(),
  phone: z.string().trim().max(40).nullable().optional(),
  invoicePrefix: z
    .string()
    .trim()
    .min(2, "Prefix minimal 2 karakter")
    .max(12, "Prefix maksimal 12 karakter")
    .regex(/^[A-Za-z0-9-]+$/, "Prefix hanya boleh huruf, angka, dan tanda -"),
  logoUrl: z.string().trim().max(500).nullable().optional(),
});

// GET /api/settings - Ambil profil usaha & pemilik aktif (SRS FR-02)
export async function GET() {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
            businessType: true,
            address: true,
            phone: true,
            invoicePrefix: true,
            logoUrl: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ message: "User tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({
      ownerName: user.name,
      email: user.email,
      role: user.role,
      ...user.tenant,
    });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal memuat pengaturan" },
      { status: 500 },
    );
  }
}

// PATCH /api/settings - Perbarui profil usaha (SRS FR-02)
export async function PATCH(request: Request) {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Input pengaturan tidak valid" },
        { status: 400 },
      );
    }

    const data = parsed.data;
    const prefixUpper = data.invoicePrefix.toUpperCase();

    const [updatedTenant, updatedUser] = await prisma.$transaction([
      prisma.tenant.update({
        where: { id: session.tenantId },
        data: {
          name: data.name,
          businessType: data.businessType ?? null,
          address: data.address ?? null,
          phone: data.phone ?? null,
          invoicePrefix: prefixUpper,
          logoUrl: data.logoUrl ?? null,
        },
      }),
      ...(data.ownerName
        ? [
            prisma.user.update({
              where: { id: session.userId },
              data: { name: data.ownerName },
              select: { name: true, email: true, role: true },
            }),
          ]
        : []),
    ]);

    await logAuditEvent({
      tenantId: session.tenantId,
      userId: session.userId,
      action: "SETTINGS_UPDATED",
      description: `Profil usaha "${updatedTenant.name}" diperbarui.`,
    });

    return NextResponse.json({
      ownerName: updatedUser ? updatedUser.name : session.name,
      email: updatedUser ? updatedUser.email : session.email,
      role: updatedUser ? updatedUser.role : session.role,
      ...updatedTenant,
    });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal menyimpan pengaturan" },
      { status: 500 },
    );
  }
}
