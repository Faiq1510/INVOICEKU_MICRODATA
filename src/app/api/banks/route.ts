import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";

// GET /api/banks - List active bank accounts for current tenant
export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const includeInactive =
      new URL(request.url).searchParams.get("includeInactive") === "true";
    const banks = await prisma.bankAccount.findMany({
      where: {
        tenantId: session.tenantId,
        ...(includeInactive ? {} : { isActive: true }),
      },
      include: { _count: { select: { invoices: true } } },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json(
      banks.map(({ _count, ...bank }) => ({
        ...bank,
        linkedInvoices: _count.invoices,
      })),
    );
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Gagal memuat rekening bank",
      },
      { status: 500 }
    );
  }
}

// POST /api/banks - Add new bank account for current tenant
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      bankName,
      accountNumber,
      accountHolder,
      qrisImageUrl,
      isActive,
    } = body;

    if (!bankName || !accountNumber || !accountHolder) {
      return NextResponse.json(
        { message: "bankName, accountNumber, dan accountHolder wajib diisi" },
        { status: 400 }
      );
    }

    const bank = await prisma.bankAccount.create({
      data: {
        tenantId: session.tenantId,
        bankName,
        accountNumber,
        accountHolder,
        qrisImageUrl: qrisImageUrl || null,
        isActive: typeof isActive === "boolean" ? isActive : true,
      },
    });

    return NextResponse.json(bank, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Gagal menambah rekening bank",
      },
      { status: 500 }
    );
  }
}
