import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";
import { sendInvoiceEmail } from "@/server/services/email";
import { generateAndStoreInvoicePdf } from "@/server/services/pdf";
import {
  getProjectRemainingContract,
  logAuditEvent,
} from "@/server/services/invoice-helpers";
import { formatRupiah, formatTanggal } from "@/lib/format";

function resolvePublicOrigin(request: Request): string {
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
  const requestOrigin = forwardedHost
    ? `${forwardedProto}://${forwardedHost}`
    : new URL(request.url).origin;

  const envUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const isLocalOrPrivateEnv =
    !envUrl ||
    /localhost|127\.0\.0\.1|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\./i.test(envUrl);

  const chosen = isLocalOrPrivateEnv ? requestOrigin : envUrl;
  return chosen.replace(/\/+$/, "");
}

// POST /api/invoices/[id]/send-email - Kirim Tagihan + PDF via Email Resmi (SRS FR-14 & FR-17)
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const invoice = await prisma.invoice.findFirst({
      where: { id, tenantId: session.tenantId },
      include: {
        client: true,
        tenant: true,
        bankAccount: true,
        items: true,
      },
    });

    if (!invoice) {
      return NextResponse.json({ message: "Invoice tidak ditemukan" }, { status: 404 });
    }

    if (!invoice.client.email) {
      return NextResponse.json(
        { message: "Email pelanggan tidak ditemukan pada data invoice" },
        { status: 400 },
      );
    }

    if (invoice.status === "DRAFT" && invoice.projectId) {
      const remainingContract = await getProjectRemainingContract(
        session.tenantId,
        invoice.projectId,
        invoice.id,
      );
      if (!remainingContract) {
        return NextResponse.json(
          { message: "Proyek terkait invoice tidak ditemukan" },
          { status: 404 },
        );
      }
      if (invoice.totalAmount.greaterThan(remainingContract)) {
        return NextResponse.json(
          { message: "Total invoice melebihi sisa nilai kontrak proyek" },
          { status: 409 },
        );
      }
    }

    const publicUrl = `${resolvePublicOrigin(request)}/i/${invoice.publicToken}`;

    let pdfAttachment: { filename: string; content: Buffer; contentType: string }[] | undefined;
    try {
      const pdfResult = await generateAndStoreInvoicePdf(invoice.id, "invoice");
      if (pdfResult) {
        const safeFile = invoice.invoiceNumber.replace(/[^a-zA-Z0-9_-]/g, "_");
        pdfAttachment = [
          {
            filename: `${safeFile}.pdf`,
            content: pdfResult.buffer,
            contentType: "application/pdf",
          },
        ];
      }
    } catch (pdfError) {
      console.warn("[EMAIL_PDF_ATTACHMENT]", pdfError);
    }

    const emailResult = await sendInvoiceEmail({
      to: invoice.client.email,
      clientName: invoice.client.companyName
        ? `${invoice.client.companyName} (${invoice.client.name})`
        : invoice.client.name,
      businessName: invoice.tenant.name,
      invoiceNumber: invoice.invoiceNumber,
      totalAmount: formatRupiah(invoice.totalAmount),
      dueDate: formatTanggal(invoice.dueDate),
      publicUrl,
      bankName: invoice.bankAccount?.bankName,
      accountNumber: invoice.bankAccount?.accountNumber,
      accountHolder: invoice.bankAccount?.accountHolder,
      items: invoice.items.map((it) => ({
        title: it.title,
        qty: it.quantity.toNumber(),
        unit: it.unit,
        amount: formatRupiah(it.amount),
      })),
      attachments: pdfAttachment,
    });

    if (invoice.status === "DRAFT") {
      await prisma.invoice.update({
        where: { id: invoice.id },
        data: { status: "SENT" },
      });
    }

    await logAuditEvent({
      tenantId: session.tenantId,
      invoiceId: invoice.id,
      userId: session.userId,
      action: "EMAIL_SENT",
      description: `Email tagihan ${invoice.invoiceNumber}${pdfAttachment ? " + lampiran PDF" : ""} dikirim ke ${invoice.client.email}.`,
    });

    return NextResponse.json({
      success: true,
      simulated: emailResult.simulated,
      message: emailResult.simulated
        ? `Tagihan ${invoice.invoiceNumber} disimulasikan terkirim ke ${invoice.client.email} (mode dev tanpa kredensial SMTP).`
        : `Tagihan resmi ${invoice.invoiceNumber} berhasil dikirim ke ${invoice.client.email}`,
      sentTo: invoice.client.email,
      publicUrl,
    });
  } catch (error) {
    console.error("[SEND_EMAIL_ROUTE]", error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal mengirim email tagihan" },
      { status: 500 },
    );
  }
}
