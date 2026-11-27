import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";

// PATCH /api/invoices/[id]/status
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (!status) {
      return NextResponse.json({ message: "Status wajib disertakan" }, { status: 400 });
    }

    const updated = await prisma.invoice.update({
      where: { id },
      data: { status },
      include: { client: true },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ message: error.message || "Gagal memperbarui status invoice" }, { status: 500 });
  }
}
