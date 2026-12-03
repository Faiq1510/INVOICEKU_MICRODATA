import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";

// GET /api/clients
export async function GET() {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const clients = await prisma.client.findMany({
      where: { tenantId: session.tenantId },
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
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      name,
      company_name,
      companyName = company_name || null,
      email,
      phone,
      address,
    } = body;

    if (!name || !email || !phone) {
      return NextResponse.json(
        { message: "Nama, email, dan telepon wajib diisi" },
        { status: 400 }
      );
    }

    const client = await prisma.client.create({
      data: {
        tenantId: session.tenantId,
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
