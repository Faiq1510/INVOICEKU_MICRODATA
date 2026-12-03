import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";

const bankUpdateSchema = z
  .object({
    bankName: z.string().trim().min(1).optional(),
    accountNumber: z.string().trim().min(1).optional(),
    accountHolder: z.string().trim().min(1).optional(),
    qrisImageUrl: z.string().nullable().optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Tidak ada data rekening untuk diperbarui",
  });

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const parsed = bankUpdateSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data rekening tidak valid" },
        { status: 400 },
      );
    }

    const result = await prisma.bankAccount.updateMany({
      where: { id, tenantId: session.tenantId },
      data: parsed.data,
    });
    if (!result.count) {
      return NextResponse.json({ message: "Rekening tidak ditemukan" }, { status: 404 });
    }

    const bank = await prisma.bankAccount.findFirst({
      where: { id, tenantId: session.tenantId },
      include: { _count: { select: { invoices: true } } },
    });
    if (!bank) {
      return NextResponse.json({ message: "Rekening tidak ditemukan" }, { status: 404 });
    }
    const { _count, ...account } = bank;
    return NextResponse.json({
      ...account,
      linkedInvoices: _count.invoices,
    });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Gagal memperbarui rekening",
      },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const result = await prisma.bankAccount.deleteMany({
      where: { id, tenantId: session.tenantId },
    });
    if (!result.count) {
      return NextResponse.json({ message: "Rekening tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Gagal menghapus rekening",
      },
      { status: 500 },
    );
  }
}
