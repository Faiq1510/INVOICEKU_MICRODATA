import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";

// GET /api/payments/pending
export async function GET() {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const payments = await prisma.payment.findMany({
      where: {
        verificationStatus: "PENDING",
        invoice: { is: { tenantId: session.tenantId } },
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
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal memuat antrean pembayaran" },
      { status: 500 },
    );
  }
}
