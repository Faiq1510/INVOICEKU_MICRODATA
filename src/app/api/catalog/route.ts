import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";

// GET /api/catalog - Daftar katalog item tersimpan milik tenant (SRS FR-06)
export async function GET() {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const items = await prisma.catalogItem.findMany({
      where: { tenantId: session.tenantId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(
      items.map((item) => ({
        ...item,
        unitPrice: item.unitPrice.toNumber(),
      })),
    );
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal memuat katalog item" },
      { status: 500 },
    );
  }
}

// POST /api/catalog - Tambah item katalog baru (SRS FR-06)
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ message: "Body request tidak valid" }, { status: 400 });
    }

    const title = String(body.title || "").trim();
    const description = body.description ? String(body.description).trim() : null;
    const invoiceMode = ["service", "product", "project_milestone"].includes(body.invoiceMode)
      ? body.invoiceMode
      : "service";
    const unit = String(body.unit || "paket").trim() || "paket";
    const unitPrice = new Prisma.Decimal(body.unitPrice ?? 0);

    if (!title || unitPrice.lessThan(0)) {
      return NextResponse.json(
        { message: "Nama item dan harga satuan valid wajib diisi" },
        { status: 400 },
      );
    }

    const item = await prisma.catalogItem.create({
      data: {
        tenantId: session.tenantId,
        title,
        description,
        invoiceMode,
        unit,
        unitPrice: unitPrice.toDecimalPlaces(2),
      },
    });

    return NextResponse.json(
      { ...item, unitPrice: item.unitPrice.toNumber() },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal menambah katalog item" },
      { status: 500 },
    );
  }
}
