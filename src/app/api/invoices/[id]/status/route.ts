import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";

// PATCH /api/invoices/[id]/status
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (!status) {
      return NextResponse.json({ message: "Status wajib disertakan" }, { status: 400 });
    }

    const { count } = await prisma.invoice.updateMany({
      where: { id, tenantId: session.tenantId },
      data: { status },
    });

    if (!count) {
      return NextResponse.json(
        { message: "Invoice tidak ditemukan" },
        { status: 404 }
      );
    }

    const updated = await prisma.invoice.findFirst({
      where: { id, tenantId: session.tenantId },
      include: { client: true },
    });
    if (!updated) {
      return NextResponse.json(
        { message: "Invoice tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ message: error.message || "Gagal memperbarui status invoice" }, { status: 500 });
  }
}
