import * as Minio from "minio";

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

// Menghasilkan Presigned URL untuk upload bukti transfer (SRS FR-23)
export async function getPresignedUploadUrl(
  objectName: string,
  expiryInSeconds = 300,
): Promise<string> {
  await ensureBucketExists();
  return await minioClient.presignedPutObject(
    BUCKET_NAME,
    objectName,
    expiryInSeconds,
  );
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
