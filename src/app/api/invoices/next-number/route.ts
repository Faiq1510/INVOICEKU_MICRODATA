import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { generateNextInvoiceNumber } from "@/server/services/invoice-helpers";

// GET /api/invoices/next-number - Penomoran otomatis unik per tenant (SRS FR-12)
export async function GET() {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const invoiceNumber = await generateNextInvoiceNumber(session.tenantId);
    return NextResponse.json({ invoiceNumber });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal membuat nomor invoice" },
      { status: 500 },
    );
  }
}
