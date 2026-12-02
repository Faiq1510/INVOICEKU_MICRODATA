import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";

// GET /api/banks - List active bank accounts for current tenant
export async function GET(request: Request) {
  try {
    const session = await getSession();
    const { searchParams } = new URL(request.url);
    const tenantId = session?.tenantId || searchParams.get("tenant_id") || undefined;

    if (!tenantId) {
      return NextResponse.json([]);
    }

    const banks = await prisma.bankAccount.findMany({
      where: { tenantId, isActive: true },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json(banks);
  } catch (error: any) {
    return NextResponse.json(
      { message: error.message || "Gagal memuat rekening bank" },
      { status: 500 }
    );
  }
}

// POST /api/banks - Add new bank account for current tenant
export async function POST(request: Request) {
  try {
    const session = await getSession();
    const body = await request.json();
    const {
      tenant_id,
      tenantId = session?.tenantId || tenant_id,
      bankName,
      accountNumber,
      accountHolder,
      qrisImageUrl,
    } = body;

    if (!tenantId || !bankName || !accountNumber || !accountHolder) {
      return NextResponse.json(
        { message: "bankName, accountNumber, dan accountHolder wajib diisi" },
        { status: 400 }
      );
    }

    const bank = await prisma.bankAccount.create({
      data: {
        tenantId,
        bankName,
        accountNumber,
        accountHolder,
        qrisImageUrl: qrisImageUrl || null,
        isActive: true,
      },
    });

    return NextResponse.json(bank, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { message: error.message || "Gagal menambah rekening bank" },
      { status: 500 }
    );
  }
}
