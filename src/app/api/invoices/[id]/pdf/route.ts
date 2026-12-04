import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";
import { generateAndStoreInvoicePdf } from "@/server/services/pdf";

// GET /api/invoices/[id]/pdf?type=invoice|receipt - Unduh PDF Invoice / Kuitansi resmi (SRS FR-13, FR-27)
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const typeParam = new URL(request.url).searchParams.get("type");
    const docType = typeParam === "receipt" ? "receipt" : "invoice";

    const existing = await prisma.invoice.findFirst({
      where: { id, tenantId: session.tenantId },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json({ message: "Invoice tidak ditemukan" }, { status: 404 });
    }

    const pdf = await generateAndStoreInvoicePdf(id, docType);
    if (!pdf) {
      return NextResponse.json({ message: "Gagal membuat PDF" }, { status: 500 });
    }

    const safeFile = pdf.invoiceNumber.replace(/[^a-zA-Z0-9_-]/g, "_");
    const suffix = docType === "receipt" ? "-KUITANSI" : "";
    const body = new Uint8Array(pdf.buffer);

    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${safeFile}${suffix}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[INVOICE_PDF]", error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal menghasilkan PDF" },
      { status: 500 },
    );
  }
}
