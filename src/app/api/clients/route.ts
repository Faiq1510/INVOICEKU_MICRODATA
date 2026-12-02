import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";

// GET /api/clients
export async function GET(request: Request) {
  try {
    const session = await getSession();
    const { searchParams } = new URL(request.url);
    const tenantId = session?.tenantId || searchParams.get("tenant_id") || undefined;

    if (!tenantId) {
      return NextResponse.json([]);
    }

    const clients = await prisma.client.findMany({
      where: { tenantId },
      include: {
        _count: {
          select: { invoices: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(clients);
  } catch (error: any) {
    return NextResponse.json(
      { message: error.message || "Gagal mengambil data klien" },
      { status: 500 }
    );
  }
}

// POST /api/clients
export async function POST(request: Request) {
  try {
    const session = await getSession();
    const body = await request.json();
    const {
      tenant_id,
      tenantId = session?.tenantId || tenant_id,
      name,
      company_name,
      companyName = company_name || null,
      email,
      phone,
      address,
    } = body;

    if (!tenantId || !name || !email || !phone) {
      return NextResponse.json(
        { message: "tenantId, nama, email, dan telepon wajib diisi" },
        { status: 400 }
      );
    }

    const client = await prisma.client.create({
      data: {
        tenantId,
        name,
        companyName,
        email,
        phone,
        address: address || null,
      },
    });

    return NextResponse.json(client, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { message: error.message || "Gagal menambah klien" },
      { status: 500 }
    );
  }
}
