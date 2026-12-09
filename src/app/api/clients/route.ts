import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";
import { getStartOfToday } from "@/server/services/invoice-helpers";

// GET /api/clients
export async function GET() {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const clients = await prisma.client.findMany({
      where: { tenantId: session.tenantId },
      include: {
        invoices: {
          select: {
            status: true,
            totalAmount: true,
            paidAmount: true,
            dueDate: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const startOfToday = getStartOfToday();
    return NextResponse.json(
      clients.map(({ invoices, ...client }) => {
        const billableInvoices = invoices.filter(
          (invoice) => !["DRAFT", "VOID"].includes(invoice.status),
        );
        const totalBilled = billableInvoices.reduce(
          (total, invoice) => total.plus(invoice.totalAmount),
          new Prisma.Decimal(0),
        );
        const unpaidAmount = billableInvoices.reduce((total, invoice) => {
          const balance = invoice.totalAmount.minus(invoice.paidAmount);
          return balance.greaterThan(0) ? total.plus(balance) : total;
        }, new Prisma.Decimal(0));
        const overdue = billableInvoices.some(
          (invoice) =>
            invoice.dueDate < startOfToday &&
            !["PAID", "VOID"].includes(invoice.status) &&
            invoice.totalAmount.greaterThan(invoice.paidAmount),
        );

        return {
          ...client,
          invoiceCount: billableInvoices.length,
          totalBilled: totalBilled.toNumber(),
          unpaidAmount: unpaidAmount.toNumber(),
          status: overdue
            ? "OVERDUE"
            : unpaidAmount.greaterThan(0)
              ? "ACTIVE"
              : "PAID",
        };
      }),
    );
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Gagal mengambil data klien",
      },
      { status: 500 }
    );
  }
}

// POST /api/clients
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      name,
      company_name,
      companyName = company_name || null,
      email,
      phone,
      address,
    } = body;

    if (!name || !email || !phone) {
      return NextResponse.json(
        { message: "Nama, email, dan telepon wajib diisi" },
        { status: 400 }
      );
    }

    const client = await prisma.client.create({
      data: {
        tenantId: session.tenantId,
        name,
        companyName,
        email,
        phone,
        address: address || null,
      },
    });

    return NextResponse.json(client, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        message: error instanceof Error ? error.message : "Gagal menambah klien",
      },
      { status: 500 }
    );
  }
}
