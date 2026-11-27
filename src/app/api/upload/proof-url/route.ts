import { NextResponse } from "next/server";
import { getPresignedUploadUrl } from "@/server/services/minio";

// POST /api/upload/proof-url - Minta Presigned PUT URL MinIO untuk unggah berkas langsung (SRS FR-23)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { filename, invoiceId = "general" } = body;

    if (!filename) {
      return NextResponse.json(
        { message: "filename wajib disertakan" },
        { status: 400 }
      );
    }

    const safeFilename = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
    const objectPath = `proofs/${invoiceId}/${Date.now()}-${safeFilename}`;

    const uploadUrl = await getPresignedUploadUrl(objectPath, 600); // 10 menit

    return NextResponse.json({
      uploadUrl,
      objectPath,
    });
  } catch (error: any) {
    console.error("[MINIO_UPLOAD_URL]", error);
    return NextResponse.json(
      { message: error.message || "Gagal membuat URL unggah MinIO" },
      { status: 500 }
    );
  }
}
