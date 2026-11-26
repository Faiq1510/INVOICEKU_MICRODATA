import * as Minio from "minio";

// 1. Inisialisasi Klien MinIO
export const minioClient = new Minio.Client({
  endPoint: process.env.MINIO_ENDPOINT || "localhost",
  port: parseInt(process.env.MINIO_PORT || "9000", 10),
  useSSL: process.env.MINIO_USE_SSL === "true",
  accessKey: process.env.MINIO_ACCESS_KEY || "minioadmin",
  secretKey: process.env.MINIO_SECRET_KEY || "minioadmin",
});

const BUCKET_NAME = process.env.MINIO_BUCKET_NAME || "invoiceku";

/**
 * 2. Fungsi Memastikan Bucket Sudah Dibuat
 */
export async function ensureBucketExists(): Promise<void> {
  const exists = await minioClient.bucketExists(BUCKET_NAME);
  if (!exists) {
    await minioClient.makeBucket(BUCKET_NAME, "us-east-1");
  }
}

/**
 * 3. Menghasilkan Presigned URL untuk Unggah File dari Klien (SRS FR-23)
 * @param objectName - Lokasi file di bucket (cth: "proofs/tenant-1/inv-001.jpg")
 * @param expiryInSeconds - Masa berlaku tiket unggah (default 5 menit / 300 detik)
 */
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

/**
 * 4. Menghasilkan URL Akses Lihat/Unduh File Sementara untuk Admin (SRS FR-29)
 */
export async function getPresignedViewUrl(
  objectName: string,
  expiryInSeconds = 3600, // Valid 1 jam
): Promise<string> {
  return await minioClient.presignedGetObject(
    BUCKET_NAME,
    objectName,
    expiryInSeconds,
  );
}
