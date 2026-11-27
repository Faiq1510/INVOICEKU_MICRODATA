import { NextResponse } from "next/server";
import { getPresignedViewUrl } from "@/server/services/minio";

// GET /api/files/view-url?path=... - Minta Presigned GET URL MinIO untuk melihat foto bukti (SRS FR-29)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const path = searchParams.get("path");

    if (!path) {
      return NextResponse.json(
        { message: "Parameter path wajib disertakan" },
        { status: 400 }
      );
    }

    const viewUrl = await getPresignedViewUrl(path, 3600); // 1 jam

    return NextResponse.json({ viewUrl });
  } catch (error: any) {
    if (error?.digest === "NEXT_PRERENDER_INTERRUPTED") throw error;
    console.error("[MINIO_VIEW_URL]", error);
    return NextResponse.json(
      { message: error.message || "Gagal mengambil URL file MinIO" },
      { status: 500 }
    );
  }
}
