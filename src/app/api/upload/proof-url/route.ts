import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { prisma } from "@/server/db/prisma";
import {
  getPresignedUploadPolicy,
  isProofContentType,
  MAX_PROOF_SIZE_BYTES,
} from "@/server/services/minio";

// POST /api/upload/proof-url - Minta Presigned POST policy MinIO untuk unggah langsung (SRS FR-23)
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { message: "Body request tidak valid" },
        { status: 400 }
      );
    }

    const { invoiceId, publicToken, contentType, size } = body;

    if (
      typeof invoiceId !== "string" ||
      typeof publicToken !== "string" ||
      !publicToken
    ) {
      return NextResponse.json(
        { message: "invoiceId dan publicToken wajib disertakan" },
        { status: 400 }
      );
    }

    if (
      typeof contentType !== "string" ||
      !isProofContentType(contentType)
    ) {
      return NextResponse.json(
        { message: "Tipe file harus JPG, PNG, atau PDF" },
        { status: 415 }
      );
    }

    if (
      typeof size !== "number" ||
      !Number.isSafeInteger(size) ||
      size < 1
    ) {
      return NextResponse.json(
        { message: "Ukuran file tidak valid" },
        { status: 400 }
      );
    }
    if (size > MAX_PROOF_SIZE_BYTES) {
      return NextResponse.json(
        { message: "Ukuran file maksimal 5 MB" },
        { status: 413 }
      );
    }

    const invoice = await prisma.invoice.findFirst({
      where: { id: invoiceId, publicToken },
      select: { id: true, tenantId: true },
    });
    if (!invoice) {
      return NextResponse.json(
        { message: "Invoice tidak ditemukan" },
        { status: 404 }
      );
    }

    const extensions = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "application/pdf": "pdf",
    };
    const objectPath = `${invoice.tenantId}/proofs/${invoice.id}/${randomUUID()}.${extensions[contentType]}`;
    const { method, postURL, formData } = await getPresignedUploadPolicy(
      objectPath,
      contentType,
      size,
    );

    return NextResponse.json({
      method,
      uploadUrl: postURL,
      fields: formData,
      objectPath,
    });
  } catch (error) {
    console.error("[STORAGE_UPLOAD_URL]", error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal membuat URL unggah bukti pembayaran" },
      { status: 500 }
    );
  }
}
