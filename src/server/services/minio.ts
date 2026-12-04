import * as Minio from "minio";

export const MAX_PROOF_SIZE_BYTES = 5 * 1024 * 1024;
export const PROOF_CONTENT_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
] as const;

export type ProofContentType = (typeof PROOF_CONTENT_TYPES)[number];

export function isProofContentType(
  value: unknown,
): value is ProofContentType {
  return PROOF_CONTENT_TYPES.some((contentType) => contentType === value);
}

// Inisialisasi klien MinIO
export const minioClient = new Minio.Client({
  endPoint: process.env.MINIO_ENDPOINT || "localhost",
  port: parseInt(process.env.MINIO_PORT || "9000", 10),
  useSSL: process.env.MINIO_USE_SSL === "true",
  accessKey: process.env.MINIO_ACCESS_KEY || "miniotheadmin",
  secretKey: process.env.MINIO_SECRET_KEY || "miniotheadmin",
});

const BUCKET_NAME = process.env.MINIO_BUCKET_NAME || "invoiceku";

// Fungsi memastikan bucket ada
export async function ensureBucketExists(): Promise<void> {
  const exists = await minioClient.bucketExists(BUCKET_NAME);
  if (!exists) {
    await minioClient.makeBucket(BUCKET_NAME, "us-east-1");
  }
}

// Membuat presigned POST policy untuk upload bukti transfer (SRS FR-23)
export async function getPresignedUploadPolicy(
  objectName: string,
  contentType: ProofContentType,
  size: number,
  expiryInSeconds = 600,
): Promise<Minio.PostPolicyResult> {
  await ensureBucketExists();

  const policy = minioClient.newPostPolicy();
  policy.setBucket(BUCKET_NAME);
  policy.setKey(objectName);
  policy.setExpires(new Date(Date.now() + expiryInSeconds * 1000));
  policy.setContentType(contentType);
  policy.setContentLengthRange(size, size);

  return minioClient.presignedPostPolicy(policy);
}

export async function isValidUploadedProof(
  objectName: string,
): Promise<boolean> {
  try {
    const stat = await minioClient.statObject(BUCKET_NAME, objectName);
    if (stat.size < 1 || stat.size > MAX_PROOF_SIZE_BYTES) return false;

    const stream = await minioClient.getPartialObject(
      BUCKET_NAME,
      objectName,
      0,
      8,
    );
    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }

    const signature = Buffer.concat(chunks);
    const isJpeg =
      signature[0] === 0xff &&
      signature[1] === 0xd8 &&
      signature[2] === 0xff;
    const isPng = signature
      .subarray(0, 8)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    const isPdf = signature.subarray(0, 5).toString("ascii") === "%PDF-";
    const extension = objectName.split(".").pop()?.toLowerCase();

    return (
      (isJpeg && extension === "jpg") ||
      (isPng && extension === "png") ||
      (isPdf && extension === "pdf")
    );
  } catch (error) {
    if (
      error instanceof Minio.S3Error &&
      (error.code === "NoSuchKey" || error.code === "NotFound")
    ) {
      return false;
    }
    throw error;
  }
}

// Menghasilkan URL untuk melihat foto bukti bayar (SRS FR-29)
export async function getPresignedViewUrl(
  objectName: string,
  expiryInSeconds = 3600,
): Promise<string> {
  return await minioClient.presignedGetObject(
    BUCKET_NAME,
    objectName,
    expiryInSeconds,
  );
}

// Mengunggah berkas biner (seperti PDF invoice/kuitansi) langsung ke MinIO (SRS FR-13, NFR-04)
export async function uploadBufferToMinio(
  objectName: string,
  buffer: Buffer,
  contentType: string,
): Promise<string> {
  await ensureBucketExists();
  await minioClient.putObject(BUCKET_NAME, objectName, buffer, buffer.length, {
    "Content-Type": contentType,
  });
  return objectName;
}
