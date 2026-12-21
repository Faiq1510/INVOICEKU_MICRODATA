import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";
import {
  calculateInvoiceFinancials,
  generateNextInvoiceNumber,
  logAuditEvent,
  markOverdueInvoices,
  type RawInvoiceItemInput,
} from "@/server/services/invoice-helpers";

// GET /api/invoices
export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await markOverdueInvoices(session.tenantId);

    const statusParam = new URL(request.url).searchParams.get("status");
    const invoices = await prisma.invoice.findMany({
      where: {
        tenantId: session.tenantId,
        ...(statusParam && statusParam !== "ALL" ? { status: statusParam } : {}),
      },
      include: {
        client: true,
        bankAccount: true,
        items: true,
        payments: {
          orderBy: { createdAt: "desc" },
        },
        auditLogs: {
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            action: true,
            description: true,
            createdAt: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(invoices);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal mengambil data invoice" },
      { status: 500 },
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

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ message: "Body request tidak valid" }, { status: 400 });
    }

    const clientId = String(body.clientId ?? body.client_id ?? "").trim();
    const rawBankId = body.bankAccountId ?? body.bank_account_id;
    const bankAccountId = rawBankId ? String(rawBankId).trim() : null;
    const rawInvoiceNumber = String(body.invoiceNumber ?? body.invoice_number ?? "").trim();
    const invoiceMode = String(body.invoiceMode ?? body.invoice_mode ?? "service");
    const issueDate = body.issueDate ?? body.issue_date;
    const dueDate = body.dueDate ?? body.due_date;
    const taxEnabled = Boolean(body.taxEnabled ?? body.tax_enabled ?? false);
    const taxRate = body.taxRate ?? body.tax_rate ?? 0;
    const discountAmount = body.discountAmount ?? body.discount_amount ?? 0;
    const projectName = body.projectName ?? body.project_name;
    const contractTotal = body.contractTotal ?? body.contract_total;
    const rawItems = Array.isArray(body.items) ? (body.items as RawInvoiceItemInput[]) : [];

    if (!clientId) {
      return NextResponse.json({ message: "Pelanggan wajib dipilih" }, { status: 400 });
    }
    if (rawItems.length === 0) {
      return NextResponse.json({ message: "Minimal 1 item tagihan wajib diisi" }, { status: 400 });
    }

    const tenantId = session.tenantId;
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const [tenant, monthlyCount, client] = await Promise.all([
      prisma.tenant.findUnique({
        where: { id: tenantId },
        select: { subscriptionPlan: true, monthlyInvoiceQuota: true, isActive: true },
      }),
      prisma.invoice.count({
        where: { tenantId, createdAt: { gte: startOfMonth } },
      }),
      prisma.client.findFirst({
        where: { id: clientId, tenantId },
        select: { id: true, name: true },
      }),
    ]);

    if (!tenant || !tenant.isActive) {
      return NextResponse.json({ message: "Akun tenant tidak aktif" }, { status: 403 });
    }
    if (tenant.monthlyInvoiceQuota > 0 && monthlyCount >= tenant.monthlyInvoiceQuota) {
      return NextResponse.json(
        {
          message: `Kuota tagihan bulan ini (${tenant.monthlyInvoiceQuota} invoice pada paket ${tenant.subscriptionPlan}) telah tercapai. Hubungi Super Admin untuk upgrade paket.`,
        },
        { status: 403 },
      );
    }
    if (!client) {
      return NextResponse.json({ message: "Pelanggan tidak ditemukan" }, { status: 404 });
    }

    if (bankAccountId) {
      const bankAccount = await prisma.bankAccount.findFirst({
        where: { id: bankAccountId, tenantId },
        select: { id: true },
      });
      if (!bankAccount) {
        return NextResponse.json({ message: "Rekening bank tidak ditemukan" }, { status: 404 });
      }
    }

    const invoiceNumber =
      !rawInvoiceNumber || rawInvoiceNumber === "AUTO"
        ? await generateNextInvoiceNumber(tenantId)
        : rawInvoiceNumber;

    const existingNumber = await prisma.invoice.findFirst({
      where: { tenantId, invoiceNumber },
      select: { id: true },
    });
    if (existingNumber) {
      return NextResponse.json(
        { message: `Nomor invoice "${invoiceNumber}" sudah digunakan.` },
        { status: 409 },
      );
    }

    const financials = calculateInvoiceFinancials({
      items: rawItems,
      discountAmount: Number(discountAmount) || 0,
      taxEnabled,
      taxRate: Number(taxRate) || 0,
    });

    const requestedStatus =
      body.status === "SENT" ? "SENT" : "DRAFT";

    const invoice = await prisma.invoice.create({
      data: {
        tenantId,
        clientId,
        bankAccountId,
        invoiceNumber,
        invoiceMode,
        status: requestedStatus,
        issueDate: new Date(typeof issueDate === "string" && issueDate ? issueDate : Date.now()),
        dueDate: new Date(
          typeof dueDate === "string" && dueDate ? dueDate : Date.now() + 7 * 86400000,
        ),
        subtotal: financials.subtotal,
        discountAmount: financials.discountAmount,
        taxEnabled: financials.taxEnabled,
        taxRate: financials.taxRate,
        taxAmount: financials.taxAmount,
        totalAmount: financials.totalAmount,
        paidAmount: new Prisma.Decimal(0),
        projectName: projectName ? String(projectName).trim() : null,
        contractTotal:
          contractTotal !== undefined && contractTotal !== null && contractTotal !== ""
            ? new Prisma.Decimal(Number(contractTotal) || 0).toDecimalPlaces(2)
            : null,
        items: {
          create: financials.calculatedItems,
        },
      },
      include: {
        client: true,
        items: true,
        bankAccount: true,
      },
    });

    await logAuditEvent({
      tenantId,
      invoiceId: invoice.id,
      userId: session.userId,
      action: requestedStatus === "SENT" ? "SENT" : "CREATED",
      description:
        requestedStatus === "SENT"
          ? `Invoice ${invoice.invoiceNumber} dibuat dan diterbitkan untuk ${client.name}.`
          : `Invoice ${invoice.invoiceNumber} disimpan sebagai draf untuk ${client.name}.`,
    });

    return NextResponse.json(invoice, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal membuat invoice" },
      { status: 500 },
    );
  }
}
