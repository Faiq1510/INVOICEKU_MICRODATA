import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";

// GET /api/payments/pending
export async function GET(request: Request) {
  try {
    const session = await getSession();
    const { searchParams } = new URL(request.url);
    const tenantId = session?.tenantId || searchParams.get("tenant_id") || undefined;

    if (!tenantId) {
      return NextResponse.json([]);
    }

    const payments = await prisma.payment.findMany({
      where: {
        verificationStatus: "PENDING",
        invoice: { tenantId },
      },
      include: {
        invoice: {
          include: {
            client: true,
            bankAccount: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(payments);
  } catch (error: any) {
    return NextResponse.json(
      { message: error.message || "Gagal memuat antrean pembayaran" },
      { status: 500 }
    );
  }
}
