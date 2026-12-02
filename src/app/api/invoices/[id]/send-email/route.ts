import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";
import { sendInvoiceEmail } from "@/server/services/email";
import { formatRupiah, formatTanggal } from "@/lib/format";

// POST /api/invoices/[id]/send-email - Kirim Tagihan via Email Resmi (SRS Siklus 2 FR-16)
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        client: true,
        tenant: true,
        bankAccount: true,
        items: true,
      },
    });

    if (!invoice) {
      return NextResponse.json(
        { message: "Invoice tidak ditemukan" },
        { status: 404 }
      );
    }

    // Strict multi-tenant check
    if (invoice.tenantId !== session.tenantId) {
      return NextResponse.json(
        { message: "Akses ditolak" },
        { status: 403 }
      );
    }

    if (!invoice.client.email) {
      return NextResponse.json(
        { message: "Email pelanggan tidak ditemukan pada data invoice" },
        { status: 400 }
      );
    }

    // Gunakan network IP (192.168.1.9) atau host agar dapat dibuka baik dari laptop maupun dari HP (smartphone)
    const envUrl = process.env.NEXT_PUBLIC_APP_URL;
    let baseOrigin = envUrl || "http://192.168.1.9:3000";
    if (baseOrigin.includes("localhost")) {
      baseOrigin = "http://192.168.1.9:3000";
    }
    const publicUrl = `${baseOrigin.replace(/\/+$/, "")}/i/${invoice.publicToken}`;

    // Kirim email resmi
    await sendInvoiceEmail({
      to: invoice.client.email,
      clientName: invoice.client.companyName
        ? `${invoice.client.companyName} (${invoice.client.name})`
        : invoice.client.name,
      businessName: invoice.tenant.name,
      invoiceNumber: invoice.invoiceNumber,
      totalAmount: formatRupiah(Number(invoice.totalAmount)),
      dueDate: formatTanggal(invoice.dueDate.toISOString()),
      publicUrl,
      bankName: invoice.bankAccount?.bankName,
      accountNumber: invoice.bankAccount?.accountNumber,
      accountHolder: invoice.bankAccount?.accountHolder,
      items: invoice.items.map((it) => ({
        title: it.title,
        qty: Number(it.quantity),
        unit: it.unit,
        amount: formatRupiah(Number(it.amount)),
      })),
    });

    // Update status menjadi SENT jika sebelumnya masih DRAFT
    if (invoice.status === "DRAFT") {
      await prisma.invoice.update({
        where: { id: invoice.id },
        data: { status: "SENT" },
      });
    }

    return NextResponse.json({
      success: true,
      message: `Tagihan resmi ${invoice.invoiceNumber} berhasil dikirim ke ${invoice.client.email}`,
      sentTo: invoice.client.email,
      publicUrl,
    });
  } catch (error: any) {
    console.error("[SEND_EMAIL_ROUTE]", error);
    return NextResponse.json(
      { message: error.message || "Gagal mengirim email tagihan" },
      { status: 500 }
    );
  }
}
