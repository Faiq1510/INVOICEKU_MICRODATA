import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { markOverdueInvoices } from "@/server/services/invoice-helpers";

// POST /api/cron/overdue - Scheduler harian OVERDUE (SRS FR-19)
export async function POST(request: Request) {
  try {
    const cronSecret = process.env.CRON_SECRET;
    const providedSecret = request.headers.get("x-cron-secret");

    if (cronSecret && providedSecret === cronSecret) {
      const updatedCount = await markOverdueInvoices();
      return NextResponse.json({ success: true, scope: "global", updatedCount });
    }

    const session = await getSession();
    if (!session?.tenantId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const scopeTenant = session.role === "SUPER_ADMIN" ? undefined : session.tenantId;
    const updatedCount = await markOverdueInvoices(scopeTenant);
    return NextResponse.json({
      success: true,
      scope: scopeTenant ? "tenant" : "global",
      updatedCount,
    });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal menjalankan scheduler overdue" },
      { status: 500 },
    );
  }
}
