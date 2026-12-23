import * as Minio from "minio";

export const MAX_PROOF_SIZE_BYTES = 5 * 1024 * 1024;
export const PROOF_CONTENT_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
] as const;

export type ProofContentType = (typeof PROOF_CONTENT_TYPES)[number];

export interface UploadPolicyPayload {
  method: "PUT" | "POST";
  postURL: string;
  formData: Record<string, string>;
}

export function isProofContentType(
  value: unknown,
): value is ProofContentType {
  return PROOF_CONTENT_TYPES.some((contentType) => contentType === value);
}

const BUCKET_NAME =
  process.env.SUPABASE_STORAGE_BUCKET?.trim() ||
  process.env.MINIO_BUCKET_NAME?.trim() ||
  "invoiceku";

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceRoleKey) return null;
  return { url, serviceRoleKey };
}

function encodeStoragePath(objectName: string): string {
  return objectName
    .split("/")
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

function buildSupabaseStorageUrl(baseUrl: string, rawPath: string): string {
  if (/^https?:\/\//i.test(rawPath)) return rawPath;
  if (rawPath.startsWith("/storage/v1/")) return `${baseUrl}${rawPath}`;
  const normalized = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
  return `${baseUrl}/storage/v1${normalized}`;
}

function supabaseHeaders(serviceRoleKey: string, extra?: Record<string, string>) {
  // Supabase modern secret key (sb_secret_...) must only use `apikey` header (not Bearer JWT)
  const isOpaqueSecretKey = serviceRoleKey.startsWith("sb_secret_");
  return {
    apikey: serviceRoleKey,
    ...(isOpaqueSecretKey ? {} : { Authorization: `Bearer ${serviceRoleKey}` }),
    ...extra,
  };
}

let supabaseBucketEnsured = false;

async function ensureSupabaseBucketExists(
  baseUrl: string,
  serviceRoleKey: string,
): Promise<void> {
  if (supabaseBucketEnsured) return;

  const checkRes = await fetch(
    `${baseUrl}/storage/v1/bucket/${encodeURIComponent(BUCKET_NAME)}`,
    { headers: supabaseHeaders(serviceRoleKey) },
  );

  if (checkRes.ok) {
    supabaseBucketEnsured = true;
    return;
  }

  const createRes = await fetch(`${baseUrl}/storage/v1/bucket`, {
    method: "POST",
    headers: supabaseHeaders(serviceRoleKey, {
      "Content-Type": "application/json",
    }),
    body: JSON.stringify({
      id: BUCKET_NAME,
      name: BUCKET_NAME,
      public: false,
      file_size_limit: MAX_PROOF_SIZE_BYTES,
      allowed_mime_types: [...PROOF_CONTENT_TYPES],
    }),
  });

  if (createRes.ok || createRes.status === 409) {
    supabaseBucketEnsured = true;
    return;
  }

  const errBody = await createRes.text().catch(() => "");
  throw new Error(
    `Gagal menyiapkan bucket Supabase Storage (${createRes.status}): ${errBody}`,
  );
}

// Fallback klien MinIO untuk pengembangan lokal bila Supabase Storage belum diisi
export const minioClient = new Minio.Client({
  endPoint: process.env.MINIO_ENDPOINT || "localhost",
  port: parseInt(process.env.MINIO_PORT || "9000", 10),
  useSSL: process.env.MINIO_USE_SSL === "true",
  accessKey: process.env.MINIO_ACCESS_KEY || "miniotheadmin",
  secretKey: process.env.MINIO_SECRET_KEY || "miniotheadmin",
});

export async function ensureBucketExists(): Promise<void> {
  const sb = getSupabaseConfig();
  if (sb) {
    await ensureSupabaseBucketExists(sb.url, sb.serviceRoleKey);
    return;
  }

  const exists = await minioClient.bucketExists(BUCKET_NAME);
  if (!exists) {
    await minioClient.makeBucket(BUCKET_NAME, "us-east-1");
  }
}

// Membuat URL unggah bertanda tangan (Supabase Signed Upload URL / MinIO Presigned POST)
export async function getPresignedUploadPolicy(
  objectName: string,
  contentType: ProofContentType,
  size: number,
  expiryInSeconds = 600,
): Promise<UploadPolicyPayload> {
  const sb = getSupabaseConfig();
  if (sb) {
    await ensureSupabaseBucketExists(sb.url, sb.serviceRoleKey);
    const signRes = await fetch(
      `${sb.url}/storage/v1/object/upload/sign/${encodeURIComponent(BUCKET_NAME)}/${encodeStoragePath(objectName)}`,
      {
        method: "POST",
        headers: supabaseHeaders(sb.serviceRoleKey, {
          "Content-Type": "application/json",
        }),
        body: JSON.stringify({ upsert: true }),
      },
    );

    if (!signRes.ok) {
      const errBody = await signRes.text().catch(() => "");
      throw new Error(
        `Gagal membuat Signed Upload URL Supabase (${signRes.status}): ${errBody}`,
      );
    }

    const data = (await signRes.json()) as { url?: string };
    if (!data.url) {
      throw new Error("Respons Signed Upload URL Supabase tidak lengkap");
    }

    return {
      method: "PUT",
      postURL: buildSupabaseStorageUrl(sb.url, data.url),
      formData: {},
    };
  }

  if (process.env.VERCEL === "1") {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi untuk Supabase Storage.",
    );
  }

  try {
    await ensureBucketExists();

    const policy = minioClient.newPostPolicy();
    policy.setBucket(BUCKET_NAME);
    policy.setKey(objectName);
    policy.setExpires(new Date(Date.now() + expiryInSeconds * 1000));
    policy.setContentType(contentType);
    policy.setContentLengthRange(size, size);

    const result = await minioClient.presignedPostPolicy(policy);
    return {
      method: "POST",
      postURL: result.postURL,
      formData: result.formData,
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes("ECONNREFUSED") && process.env.SUPABASE_URL?.trim()) {
      throw new Error(
        "Supabase Storage belum aktif: isi SUPABASE_SERVICE_ROLE_KEY di file .env (atau nyalakan MinIO lokal).",
      );
    }
    throw error;
  }
}

function hasValidMagicSignature(signature: Buffer, objectName: string): boolean {
  const isJpeg =
    signature.length >= 3 &&
    signature[0] === 0xff &&
    signature[1] === 0xd8 &&
    signature[2] === 0xff;
  const isPng =
    signature.length >= 8 &&
    signature
      .subarray(0, 8)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isPdf =
    signature.length >= 5 && signature.subarray(0, 5).toString("ascii") === "%PDF-";
  const extension = objectName.split(".").pop()?.toLowerCase();

  return (
    (isJpeg && extension === "jpg") ||
    (isPng && extension === "png") ||
    (isPdf && extension === "pdf")
  );
}

export async function isValidUploadedProof(
  objectName: string,
): Promise<boolean> {
  const sb = getSupabaseConfig();
  if (sb) {
    const res = await fetch(
      `${sb.url}/storage/v1/object/authenticated/${encodeURIComponent(BUCKET_NAME)}/${encodeStoragePath(objectName)}`,
      {
        headers: supabaseHeaders(sb.serviceRoleKey, {
          Range: "bytes=0-8",
        }),
      },
    );

    if (res.status === 404 || res.status === 400) {
      return false;
    }
    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      throw new Error(
        `Gagal memverifikasi file di Supabase Storage (${res.status}): ${errBody}`,
      );
    }

    const contentRange = res.headers.get("content-range");
    let totalSize: number | null = null;
    if (contentRange) {
      const match = contentRange.match(/\/(\d+)$/);
      if (match) totalSize = Number(match[1]);
    }
    if (totalSize === null) {
      const lenHeader = res.headers.get("content-length");
      if (lenHeader) totalSize = Number(lenHeader);
    }

    const buf = Buffer.from(await res.arrayBuffer());
    const effectiveSize = totalSize ?? buf.length;
    if (
      !Number.isFinite(effectiveSize) ||
      effectiveSize < 1 ||
      effectiveSize > MAX_PROOF_SIZE_BYTES
    ) {
      return false;
    }

    return hasValidMagicSignature(buf, objectName);
  }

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

    return hasValidMagicSignature(Buffer.concat(chunks), objectName);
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

// Menghasilkan Signed URL untuk melihat foto bukti bayar (SRS FR-29)
export async function getPresignedViewUrl(
  objectName: string,
  expiryInSeconds = 3600,
): Promise<string> {
  const sb = getSupabaseConfig();
  if (sb) {
    const res = await fetch(
      `${sb.url}/storage/v1/object/sign/${encodeURIComponent(BUCKET_NAME)}/${encodeStoragePath(objectName)}`,
      {
        method: "POST",
        headers: supabaseHeaders(sb.serviceRoleKey, {
          "Content-Type": "application/json",
        }),
        body: JSON.stringify({ expiresIn: expiryInSeconds }),
      },
    );

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      throw new Error(
        `Gagal membuat Signed View URL Supabase (${res.status}): ${errBody}`,
      );
    }

    const data = (await res.json()) as { signedURL?: string; signedUrl?: string };
    const signedPath = data.signedURL || data.signedUrl;
    if (!signedPath) {
      throw new Error("Respons Signed View URL Supabase tidak valid");
    }

    return buildSupabaseStorageUrl(sb.url, signedPath);
  }

  return await minioClient.presignedGetObject(
    BUCKET_NAME,
    objectName,
    expiryInSeconds,
  );
}

// Mengambil buffer file (dipakai untuk embed QRIS di PDF dari Supabase Storage atau MinIO)
export async function downloadBufferFromMinio(
  objectName: string,
): Promise<Buffer | null> {
  const sb = getSupabaseConfig();
  if (sb) {
    const res = await fetch(
      `${sb.url}/storage/v1/object/authenticated/${encodeURIComponent(BUCKET_NAME)}/${encodeStoragePath(objectName)}`,
      { headers: supabaseHeaders(sb.serviceRoleKey) },
    );
    if (!res.ok) return null;
    return Buffer.from(await res.arrayBuffer());
  }

  const stream = await minioClient.getObject(BUCKET_NAME, objectName);
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

// Mengunggah berkas biner (seperti PDF invoice/kuitansi) ke Supabase Storage atau MinIO (SRS FR-13, NFR-04)
export async function uploadBufferToMinio(
  objectName: string,
  buffer: Buffer,
  contentType: string,
): Promise<string> {
  const sb = getSupabaseConfig();
  if (sb) {
    await ensureSupabaseBucketExists(sb.url, sb.serviceRoleKey);
    const res = await fetch(
      `${sb.url}/storage/v1/object/${encodeURIComponent(BUCKET_NAME)}/${encodeStoragePath(objectName)}`,
      {
        method: "POST",
        headers: supabaseHeaders(sb.serviceRoleKey, {
          "Content-Type": contentType,
          "x-upsert": "true",
        }),
        body: new Uint8Array(buffer),
      },
    );

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      throw new Error(
        `Gagal mengunggah PDF ke Supabase Storage (${res.status}): ${errBody}`,
      );
    }

    return objectName;
  }

  await ensureBucketExists();
  await minioClient.putObject(BUCKET_NAME, objectName, buffer, buffer.length, {
    "Content-Type": contentType,
  });
  return objectName;
}
