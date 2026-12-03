import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";

const clientUpdateSchema = z
  .object({
    name: z.string().trim().min(1).optional(),
    companyName: z.string().trim().nullable().optional(),
    email: z.string().trim().email().optional(),
    phone: z.string().trim().min(1).optional(),
    address: z.string().trim().nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Tidak ada data pelanggan untuk diperbarui",
  });

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const parsed = clientUpdateSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data pelanggan tidak valid" },
        { status: 400 },
      );
    }

    const result = await prisma.client.updateMany({
      where: { id, tenantId: session.tenantId },
      data: parsed.data,
    });
    if (!result.count) {
      return NextResponse.json({ message: "Pelanggan tidak ditemukan" }, { status: 404 });
    }

    const client = await prisma.client.findFirst({
      where: { id, tenantId: session.tenantId },
    });
    return NextResponse.json(client);
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Gagal memperbarui pelanggan",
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
    const client = await prisma.client.findFirst({
      where: { id, tenantId: session.tenantId },
      select: { id: true, _count: { select: { invoices: true } } },
    });
    if (!client) {
      return NextResponse.json({ message: "Pelanggan tidak ditemukan" }, { status: 404 });
    }
    if (client._count.invoices > 0) {
      return NextResponse.json(
        { message: "Pelanggan yang memiliki invoice tidak dapat dihapus" },
        { status: 409 },
      );
    }

    await prisma.client.deleteMany({
      where: { id, tenantId: session.tenantId },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Gagal menghapus pelanggan",
      },
      { status: 500 },
    );
  }
}
