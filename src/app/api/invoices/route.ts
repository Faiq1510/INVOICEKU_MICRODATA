import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";

// GET /api/invoices
export async function GET() {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const invoices = await prisma.invoice.findMany({
      where: { tenantId: session.tenantId },
      include: {
        client: true,
        bankAccount: true,
        items: true,
        payments: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(invoices);
  } catch (error: any) {
    return NextResponse.json(
      { message: error.message || "Gagal mengambil data invoice" },
      { status: 500 }
    );
  }
}

// POST /api/invoices
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      client_id,
      clientId = client_id,
      bank_account_id,
      bankAccountId = bank_account_id,
      invoice_number,
      invoiceNumber = invoice_number,
      invoice_mode,
      invoiceMode = invoice_mode || "service",
      issue_date,
      issueDate = issue_date,
      due_date,
      dueDate = due_date,
      tax_enabled,
      taxEnabled = tax_enabled || false,
      tax_rate,
      taxRate = tax_rate || 0,
      discount_amount,
      discountAmount = discount_amount || 0,
      project_name,
      projectName = project_name,
      contract_total,
      contractTotal = contract_total,
      items = [],
    } = body;

    if (!clientId || !invoiceNumber) {
      return NextResponse.json(
        { message: "clientId dan invoiceNumber wajib diisi" },
        { status: 400 }
      );
    }

    const tenantId = session.tenantId;
    const client = await prisma.client.findFirst({
      where: { id: clientId, tenantId },
      select: { id: true },
    });
    if (!client) {
      return NextResponse.json(
        { message: "Pelanggan tidak ditemukan" },
        { status: 404 }
      );
    }

    if (bankAccountId) {
      const bankAccount = await prisma.bankAccount.findFirst({
        where: { id: bankAccountId, tenantId },
        select: { id: true },
      });
      if (!bankAccount) {
        return NextResponse.json(
          { message: "Rekening bank tidak ditemukan" },
          { status: 404 }
        );
      }
    }

    const calculatedItems = items.map((it: any) => {
      const q = Number(it.quantity) || 1;
      const p = Number(it.unit_price ?? it.unitPrice) || 0;
      const d = Number(it.discount_percent ?? it.discountPercent) || 0;
      const base = q * p;
      const amount = Math.max(0, base - (base * d) / 100);
      return {
        title: it.title,
        description: it.description || null,
        quantity: q,
        unit: it.unit || "paket",
        unitPrice: p,
        discountPercent: d,
        amount,
      };
    });

    const subtotal = calculatedItems.reduce(
      (acc: number, it: any) => acc + it.amount,
      0
    );
    const afterDiscount = Math.max(0, subtotal - Number(discountAmount));
    const effectiveTaxRate = taxEnabled ? Number(taxRate) : 0;
    const taxAmount = (afterDiscount * effectiveTaxRate) / 100;
    const totalAmount = afterDiscount + taxAmount;

    const invoice = await prisma.invoice.create({
      data: {
        tenantId,
        clientId,
        bankAccountId: bankAccountId || null,
        invoiceNumber,
        invoiceMode,
        status: "DRAFT",
        issueDate: new Date(issueDate || Date.now()),
        dueDate: new Date(dueDate || Date.now() + 7 * 86400000),
        subtotal,
        discountAmount: Number(discountAmount),
        taxEnabled: Boolean(taxEnabled),
        taxRate: effectiveTaxRate,
        taxAmount,
        totalAmount,
        paidAmount: 0,
        projectName: projectName || null,
        contractTotal: contractTotal ? Number(contractTotal) : null,
        items: {
          create: calculatedItems,
        },
      },
      include: {
        client: true,
        items: true,
        bankAccount: true,
      },
    });

    return NextResponse.json(invoice, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { message: error.message || "Gagal membuat invoice" },
      { status: 500 }
    );
  }
}
