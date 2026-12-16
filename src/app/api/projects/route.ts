import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";

// GET /api/projects?clientId=...
export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const clientId = new URL(request.url).searchParams.get("clientId")?.trim();

    const projects = await prisma.project.findMany({
      where: {
        tenantId: session.tenantId,
        ...(clientId ? { clientId } : {}),
      },
      include: {
        client: {
          select: { id: true, name: true, companyName: true },
        },
        invoices: {
          where: { status: { notIn: ["DRAFT", "VOID"] } },
          select: { totalAmount: true },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json(
      projects.map(({ invoices, ...project }) => {
        const invoicedAmount = invoices.reduce(
          (sum, invoice) => sum.plus(invoice.totalAmount),
          new Prisma.Decimal(0),
        );
        const remaining = project.contractTotal.minus(invoicedAmount);

        return {
          ...project,
          contractTotal: project.contractTotal.toNumber(),
          invoicedAmount: invoicedAmount.toNumber(),
          remainingContract: remaining.greaterThan(0)
            ? remaining.toNumber()
            : 0,
        };
      }),
    );
  } catch (error) {
    return NextResponse.json(
      {
        message: error instanceof Error ? error.message : "Gagal memuat proyek",
      },
      { status: 500 },
    );
  }
}

// POST /api/projects
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { message: "Body request tidak valid" },
        { status: 400 },
      );
    }

    const clientId = String(body.clientId ?? "").trim();
    const name = String(body.name ?? "").trim();
    const rawContractTotal = String(body.contractTotal ?? "").trim();

    if (!clientId || !name || !rawContractTotal) {
      return NextResponse.json(
        { message: "Pelanggan, nama proyek, dan nilai kontrak wajib diisi" },
        { status: 400 },
      );
    }

    if (!/^\d+(\.\d{1,2})?$/.test(rawContractTotal)) {
      return NextResponse.json(
        {
          message:
            "Nilai kontrak harus angka positif dengan maksimal 2 desimal",
        },
        { status: 400 },
      );
    }

    const contractTotal = new Prisma.Decimal(rawContractTotal);
    if (
      !contractTotal.greaterThan(0) ||
      contractTotal.greaterThan("9999999999999.99")
    ) {
      return NextResponse.json(
        { message: "Nilai kontrak di luar batas yang diizinkan" },
        { status: 400 },
      );
    }

    const client = await prisma.client.findFirst({
      where: { id: clientId, tenantId: session.tenantId },
      select: { id: true },
    });

    if (!client) {
      return NextResponse.json(
        { message: "Pelanggan tidak ditemukan" },
        { status: 404 },
      );
    }

    const project = await prisma.project.create({
      data: {
        tenantId: session.tenantId,
        clientId,
        name,
        contractTotal: contractTotal.toDecimalPlaces(2),
      },
      include: {
        client: {
          select: { id: true, name: true, companyName: true },
        },
      },
    });

    return NextResponse.json(
      {
        ...project,
        contractTotal: project.contractTotal.toNumber(),
        invoicedAmount: 0,
        remainingContract: project.contractTotal.toNumber(),
      },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Gagal menyimpan proyek",
      },
      { status: 500 },
    );
  }
}
