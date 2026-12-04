import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { logAuditEvent } from "@/server/services/invoice-helpers";

// GET /api/public/invoices/[token] - Akses publik tanpa login (SRS Bab 4.6 & FR-18, FR-21)
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string }> },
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
      const viewedAt = new Date();
      await prisma.invoice.update({
        where: { id: invoice.id },
        data: {
          status: "VIEWED",
          viewedAt: invoice.viewedAt ?? viewedAt,
        },
      });
      invoice.status = "VIEWED";
      invoice.viewedAt = invoice.viewedAt ?? viewedAt;

      await logAuditEvent({
        tenantId: invoice.tenantId,
        invoiceId: invoice.id,
        action: "VIEWED",
        description: `Tautan publik invoice ${invoice.invoiceNumber} dibuka oleh klien.`,
      });
    }

    return NextResponse.json(invoice);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal memuat invoice publik" },
      { status: 500 },
    );
  }
}
