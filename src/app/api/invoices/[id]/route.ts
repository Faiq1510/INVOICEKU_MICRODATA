import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";

// GET /api/invoices/[id]
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    const { id } = await params;
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        client: true,
        bankAccount: true,
        items: true,
        payments: {
          orderBy: { createdAt: "desc" },
        },
        tenant: true,
      },
    });

    if (!invoice) {
      return NextResponse.json({ message: "Invoice tidak ditemukan" }, { status: 404 });
    }

    // Strict multi-tenant isolation
    if (session && invoice.tenantId !== session.tenantId) {
      return NextResponse.json({ message: "Akses ditolak" }, { status: 403 });
    }

    return NextResponse.json(invoice);
  } catch (error: any) {
    return NextResponse.json({ message: error.message || "Gagal mengambil invoice" }, { status: 500 });
  }
}
