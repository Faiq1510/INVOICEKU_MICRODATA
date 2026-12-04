import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";
import { logAuditEvent } from "@/server/services/invoice-helpers";

const ALLOWED_STATUSES = new Set([
  "DRAFT",
  "SENT",
  "VIEWED",
  "PENDING_VERIFICATION",
  "PARTIAL",
  "PAID",
  "OVERDUE",
  "VOID",
]);

// PATCH /api/invoices/[id]/status
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = (await request.json().catch(() => null)) as { status?: string } | null;
    const status = body?.status?.trim();

    if (!status || !ALLOWED_STATUSES.has(status)) {
      return NextResponse.json({ message: "Status tidak valid" }, { status: 400 });
    }

    const existing = await prisma.invoice.findFirst({
      where: { id, tenantId: session.tenantId },
      select: { id: true, invoiceNumber: true, status: true },
    });
    if (!existing) {
      return NextResponse.json({ message: "Invoice tidak ditemukan" }, { status: 404 });
    }

    const updated = await prisma.invoice.update({
      where: { id },
      data: { status },
      include: { client: true },
    });

    if (existing.status !== status) {
      await logAuditEvent({
        tenantId: session.tenantId,
        invoiceId: id,
        userId: session.userId,
        action: status,
        description: `Status invoice ${existing.invoiceNumber} berubah dari ${existing.status} menjadi ${status}.`,
      });
    }

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal memperbarui status invoice" },
      { status: 500 },
    );
  }
}
