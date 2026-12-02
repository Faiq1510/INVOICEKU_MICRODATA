import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";

// GET /api/public/invoices/[token] - Akses publik tanpa login (SRS Bab 4.6 & FR-18, FR-21)
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const invoice = await prisma.invoice.findUnique({
      where: { publicToken: token },
      include: {
        tenant: true,
        client: true,
        bankAccount: true,
        items: true,
        payments: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!invoice) {
      return NextResponse.json({ message: "Invoice tidak ditemukan" }, { status: 404 });
    }

    // Ubah otomatis menjadi VIEWED jika masih DRAFT atau SENT saat dibuka klien (FR-18)
    if (invoice.status === "SENT" || invoice.status === "DRAFT") {
      await prisma.invoice.update({
        where: { id: invoice.id },
        data: {
          status: "VIEWED",
          viewedAt: new Date(),
        },
      });
      invoice.status = "VIEWED";
    }

    return NextResponse.json(invoice);
  } catch (error: any) {
    return NextResponse.json({ message: error.message || "Gagal memuat invoice publik" }, { status: 500 });
  }
}
