import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { getSession } from "@/lib/auth";
import { getPresignedViewUrl } from "@/server/services/minio";

// GET /api/files/view-url?path=... - Minta Presigned GET URL MinIO untuk melihat foto bukti (SRS FR-29)
export async function GET(request: Request) {
  const session = await getSession();
  if (!session?.tenantId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const path = searchParams.get("path");

    if (!path) {
      return NextResponse.json(
        { message: "Parameter path wajib disertakan" },
        { status: 400 }
      );
    }

    const payment = await prisma.payment.findFirst({
      where: {
        proofMinioPath: path,
        invoice: { is: { tenantId: session.tenantId } },
      },
      select: { id: true },
    });
    if (!payment) {
      return NextResponse.json(
        { message: "File tidak ditemukan" },
        { status: 404 }
      );
    }

    const viewUrl = await getPresignedViewUrl(path, 3600); // 1 jam

    return NextResponse.json({ viewUrl });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "digest" in error &&
      error.digest === "NEXT_PRERENDER_INTERRUPTED"
    ) {
      throw error;
    }
    console.error("[MINIO_VIEW_URL]", error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal mengambil URL file MinIO" },
      { status: 500 }
    );
  }
}
