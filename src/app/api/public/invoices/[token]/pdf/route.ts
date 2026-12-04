import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { generateAndStoreInvoicePdf } from "@/server/services/pdf";

// GET /api/public/invoices/[token]/pdf - Unduh PDF dari Portal Klien (SRS FR-13, FR-21)
export async function GET(
  request: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  try {
    const { token } = await params;
    const typeParam = new URL(request.url).searchParams.get("type");
    const docType = typeParam === "receipt" ? "receipt" : "invoice";

    const invoice = await prisma.invoice.findUnique({
      where: { publicToken: token },
      select: { id: true },
    });
    if (!invoice) {
      return NextResponse.json({ message: "Invoice tidak ditemukan" }, { status: 404 });
    }

    const pdf = await generateAndStoreInvoicePdf(invoice.id, docType);
    if (!pdf) {
      return NextResponse.json({ message: "Gagal menghasilkan PDF" }, { status: 500 });
    }

    const safeFile = pdf.invoiceNumber.replace(/[^a-zA-Z0-9_-]/g, "_");
    const suffix = docType === "receipt" ? "-KUITANSI" : "";
    return new NextResponse(new Uint8Array(pdf.buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${safeFile}${suffix}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal mengunduh PDF" },
      { status: 500 },
    );
  }
}
