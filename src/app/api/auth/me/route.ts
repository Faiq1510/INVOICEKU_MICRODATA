import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        tenantId: true,
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
            logoUrl: true,
            businessType: true,
            address: true,
            phone: true,
            invoicePrefix: true,
            isActive: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json({
      user: {
        userId: user.id,
        tenantId: user.tenantId,
        email: user.email,
        name: user.name,
        role: user.role,
        tenantName: user.tenant.name,
        tenantSlug: user.tenant.slug,
        logoUrl: user.tenant.logoUrl,
        businessType: user.tenant.businessType,
        address: user.tenant.address,
        phone: user.tenant.phone,
        invoicePrefix: user.tenant.invoicePrefix,
        isActive: user.tenant.isActive,
      },
    });
  } catch (error) {
    console.error("[AUTH_ME]", error);
    return NextResponse.json({ error: "Gagal memuat profil" }, { status: 500 });
  }
}
