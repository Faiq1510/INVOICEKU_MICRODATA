import React from "react";
import fs from "fs/promises";
import path from "path";
import {
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
  renderToBuffer,
} from "@react-pdf/renderer";
import { Client as MinioClient } from "minio";
import { prisma } from "@/server/db/prisma";
import * as minioService from "@/server/services/minio";
import { formatRupiah, formatTanggal } from "@/lib/format";

export interface PdfInvoiceData {
  id: string;
  tenantId: string;
  invoiceNumber: string;
  invoiceMode: string;
  status: string;
  issueDate: Date | string;
  dueDate: Date | string;
  subtotal: number | string | { toNumber: () => number };
  discountAmount: number | string | { toNumber: () => number };
  taxEnabled: boolean;
  taxRate: number | string | { toNumber: () => number };
  taxAmount: number | string | { toNumber: () => number };
  totalAmount: number | string | { toNumber: () => number };
  paidAmount: number | string | { toNumber: () => number };
  projectName?: string | null;
  contractTotal?: number | string | { toNumber: () => number } | null;
  tenant: {
    name: string;
    address?: string | null;
    phone?: string | null;
    qrisImageUrl?: string | null;
  };
  client: {
    name: string;
    companyName?: string | null;
    email: string;
    phone: string;
    address?: string | null;
  };
  bankAccount?: {
    bankName: string;
    accountNumber: string;
    accountHolder: string;
  } | null;
  items: Array<{
    title: string;
    description?: string | null;
    quantity: number | string | { toNumber: () => number };
    unit: string;
    unitPrice: number | string | { toNumber: () => number };
    discountPercent: number | string | { toNumber: () => number };
    amount: number | string | { toNumber: () => number };
  }>;
  payments?: Array<{
    amount: number | string | { toNumber: () => number };
    paymentDate: Date | string;
    senderBankName?: string | null;
    senderAccountName?: string | null;
    verificationStatus: string;
    verifiedAt?: Date | string | null;
  }>;
}

const styles = StyleSheet.create({
  page: {
    padding: 36,
    paddingBottom: 52,
    fontSize: 10,
    fontFamily: "Helvetica",
    color: "#151D19",
    backgroundColor: "#FFFFFF",
  },
  header: {
    backgroundColor: "#F7FAF5",
    borderWidth: 1,
    borderColor: "#DBE5DD",
    padding: 18,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  brandTitle: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    color: "#151D19",
    marginBottom: 3,
  },
  brandSub: {
    fontSize: 9,
    color: "#466555",
    marginBottom: 2,
  },
  docBadge: {
    backgroundColor: "#C6E8D4",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    color: "#00543A",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
  },
  receiptBadge: {
    backgroundColor: "#DCFCE7",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    color: "#15803D",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 14,
    marginBottom: 16,
  },
  metaCard: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#F7FAF5",
    borderWidth: 1,
    borderColor: "#DBE5DD",
  },
  label: {
    fontSize: 8,
    color: "#00543A",
    fontFamily: "Helvetica-Bold",
    marginBottom: 5,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  strongText: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: "#151D19",
    marginBottom: 3,
  },
  mutedText: {
    fontSize: 9,
    color: "#466555",
    marginBottom: 2,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#E8F6EE",
    color: "#00543A",
    borderWidth: 1,
    borderColor: "#DBE5DD",
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: "#DBE5DD",
    backgroundColor: "#FFFFFF",
  },
  colItem: { flex: 4, paddingRight: 8 },
  colQty: { flex: 1.5, textAlign: "right", color: "#466555" },
  colPrice: { flex: 2, textAlign: "right", color: "#466555" },
  colAmount: {
    flex: 2,
    textAlign: "right",
    fontFamily: "Helvetica-Bold",
    color: "#151D19",
  },
  summaryBox: {
    marginTop: 16,
    alignSelf: "flex-end",
    width: 240,
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#F7FAF5",
    borderWidth: 1,
    borderColor: "#DBE5DD",
  },
  summaryLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
    fontSize: 9,
    color: "#466555",
  },
  summaryValue: {
    color: "#151D19",
  },
  paidValue: {
    color: "#00543A",
    fontFamily: "Helvetica-Bold",
  },
  totalLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
    paddingTop: 7,
    borderTopWidth: 1,
    borderTopColor: "#DBE5DD",
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    color: "#00543A",
  },
  bankBox: {
    marginTop: 18,
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  paymentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
  },
  paymentInfo: {
    flex: 1,
  },
  qrisCard: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    borderRadius: 8,
    padding: 6,
  },
  qrisImage: {
    width: 96,
    height: 112,
    objectFit: "contain",
  },
  qrisCaption: {
    fontSize: 7,
    fontFamily: "Helvetica-Bold",
    color: "#00543A",
    marginTop: 4,
    letterSpacing: 0.4,
  },
  footer: {
    position: "absolute",
    bottom: 24,
    left: 36,
    right: 36,
    borderTopWidth: 1,
    borderTopColor: "#DBE5DD",
    paddingTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8,
    color: "#466555",
  },
});

function toNum(
  value: number | string | { toNumber: () => number } | null | undefined,
): number {
  if (value === null || value === undefined) return 0;
  if (typeof value === "object" && "toNumber" in value) return value.toNumber();
  return Number(value) || 0;
}

function getMimeFromPath(filePath: string): string {
  const clean = filePath.split("?")[0].toLowerCase();
  if (clean.endsWith(".jpg") || clean.endsWith(".jpeg")) return "image/jpeg";
  return "image/png";
}

async function readFromMinioObject(objectKey: string): Promise<Buffer | null> {
  const svc = minioService as Record<string, unknown>;
  const bucketName =
    (typeof svc.MINIO_BUCKET === "string" && svc.MINIO_BUCKET) ||
    process.env.MINIO_BUCKET ||
    process.env.MINIO_BUCKET_NAME ||
    "invoiceku";

  // 1. Gunakan helper download jika tersedia di src/server/services/minio.ts
  for (const fnName of [
    "downloadBufferFromMinio",
    "getBufferFromMinio",
    "getFileBufferFromMinio",
    "getObjectBuffer",
  ]) {
    if (typeof svc[fnName] === "function") {
      const res = await (svc[fnName] as (key: string) => Promise<Buffer>)(
        objectKey,
      );
      if (res) return res;
    }
  }

  // 2. Gunakan instance minioClient yang ada atau buat dari env
  const client =
    (svc.minioClient as MinioClient | undefined) ||
    (svc.client as MinioClient | undefined) ||
    new MinioClient({
      endPoint: process.env.MINIO_ENDPOINT || "localhost",
      port: Number(process.env.MINIO_PORT || 9000),
      useSSL: process.env.MINIO_USE_SSL === "true",
      accessKey:
        process.env.MINIO_ACCESS_KEY ||
        process.env.MINIO_ROOT_USER ||
        "minioadmin",
      secretKey:
        process.env.MINIO_SECRET_KEY ||
        process.env.MINIO_ROOT_PASSWORD ||
        "minioadmin",
    });

  const stream = await client.getObject(bucketName, objectKey);
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

/**
 * Mengambil gambar QRIS milik owner dari MinIO, folder public/, atau URL
 * lalu mengubahnya ke Base64 Data URL untuk @react-pdf/renderer.
 */
async function resolveQrisDataUrl(
  qrisImageUrl?: string | null,
): Promise<string | undefined> {
  if (!qrisImageUrl) {
    console.warn("[PDF_QRIS] tenant.qrisImageUrl kosong / null");
    return undefined;
  }

  if (qrisImageUrl.startsWith("data:image/")) return qrisImageUrl;

  try {
    // 1. Jika berupa URL penuh (http/https)
    if (
      qrisImageUrl.startsWith("http://") ||
      qrisImageUrl.startsWith("https://")
    ) {
      const response = await fetch(qrisImageUrl);
      if (response.ok) {
        const contentType =
          response.headers.get("content-type") || getMimeFromPath(qrisImageUrl);
        if (
          contentType.includes("png") ||
          contentType.includes("jpeg") ||
          contentType.includes("jpg")
        ) {
          const arrayBuffer = await response.arrayBuffer();
          const base64 = Buffer.from(arrayBuffer).toString("base64");
          return `data:${contentType};base64,${base64}`;
        }
      }

      // Fallback jika URL mengarah ke bucket MinIO private (401/403)
      const parsed = new URL(qrisImageUrl);
      const pathParts = parsed.pathname.replace(/^\/+/, "").split("/");
      if (pathParts.length > 1) {
        const objectKey = pathParts.slice(1).join("/");
        const buf = await readFromMinioObject(objectKey);
        if (buf && buf.length > 0) {
          return `data:${getMimeFromPath(objectKey)};base64,${buf.toString("base64")}`;
        }
      }
      return undefined;
    }

    // 2. Cek apakah file tersimpan di folder lokal public/ (misal: /uploads/qris/...)
    if (qrisImageUrl.startsWith("/uploads/")) {
      const localPath = path.join(process.cwd(), "public", qrisImageUrl);
      const fileBuf = await fs.readFile(localPath);
      return `data:${getMimeFromPath(localPath)};base64,${fileBuf.toString("base64")}`;
    }

    // 3. Ambil langsung dari MinIO berdasarkan object key (mengabaikan prefix /api/files/ dll.)
    const objectKey = qrisImageUrl
      .replace(/^\/?api\/(public\/)?(files|uploads|storage)\//, "")
      .replace(/^\/+/, "");

    const buffer = await readFromMinioObject(objectKey);
    if (!buffer || buffer.length === 0) return undefined;

    const mime = getMimeFromPath(objectKey);
    return `data:${mime};base64,${buffer.toString("base64")}`;
  } catch (err) {
    console.error("[PDF_QRIS_LOAD_ERROR]", { qrisImageUrl, err });
    return undefined;
  }
}

function InvoicePdfDocument({
  invoice,
  isReceipt,
  qrisDataUrl,
}: {
  invoice: PdfInvoiceData;
  isReceipt: boolean;
  qrisDataUrl?: string;
}) {
  const total = toNum(invoice.totalAmount);
  const paid = toNum(invoice.paidAmount);
  const remaining = Math.max(0, total - paid);
  const discount = toNum(invoice.discountAmount);
  const taxRate = toNum(invoice.taxRate);
  const taxAmount = toNum(invoice.taxAmount);
  const verifiedPayments = (invoice.payments || []).filter(
    (p) => p.verificationStatus === "VERIFIED",
  );

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.brandTitle}>{invoice.tenant.name}</Text>
            {invoice.tenant.address && (
              <Text style={styles.brandSub}>{invoice.tenant.address}</Text>
            )}
            {invoice.tenant.phone && (
              <Text style={styles.brandSub}>
                Telp/WA: {invoice.tenant.phone}
              </Text>
            )}
          </View>
          <View style={isReceipt ? styles.receiptBadge : styles.docBadge}>
            <Text>{isReceipt ? "KUITANSI RESMI" : "INVOICE"}</Text>
          </View>
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaCard}>
            <Text style={styles.label}>Ditagihkan Kepada</Text>
            <Text style={styles.strongText}>
              {invoice.client.companyName || invoice.client.name}
            </Text>
            {invoice.client.companyName && (
              <Text style={styles.mutedText}>PIC: {invoice.client.name}</Text>
            )}
            <Text style={styles.mutedText}>{invoice.client.email}</Text>
            <Text style={styles.mutedText}>{invoice.client.phone}</Text>
            {invoice.client.address && (
              <Text style={styles.mutedText}>{invoice.client.address}</Text>
            )}
          </View>

          <View style={styles.metaCard}>
            <Text style={styles.label}>Informasi Dokumen</Text>
            <Text style={styles.strongText}>{invoice.invoiceNumber}</Text>
            <Text style={styles.mutedText}>
              Tanggal Terbit: {formatTanggal(invoice.issueDate)}
            </Text>
            <Text style={styles.mutedText}>
              Jatuh Tempo: {formatTanggal(invoice.dueDate)}
            </Text>
            <Text style={styles.mutedText}>Status: {invoice.status}</Text>
            {invoice.projectName && (
              <Text style={styles.mutedText}>
                Proyek: {invoice.projectName}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.tableHeader}>
          <Text style={styles.colItem}>Deskripsi Item</Text>
          <Text style={styles.colQty}>Qty</Text>
          <Text style={styles.colPrice}>Harga Satuan</Text>
          <Text style={styles.colAmount}>Jumlah</Text>
        </View>

        {invoice.items.map((item, idx) => (
          <View key={idx} style={styles.tableRow}>
            <View style={styles.colItem}>
              <Text style={{ fontFamily: "Helvetica-Bold", color: "#151D19" }}>
                {item.title}
              </Text>
              {item.description && (
                <Text style={{ fontSize: 8, color: "#466555", marginTop: 2 }}>
                  {item.description}
                </Text>
              )}
            </View>
            <Text style={styles.colQty}>
              {toNum(item.quantity)} {item.unit}
            </Text>
            <Text style={styles.colPrice}>{formatRupiah(item.unitPrice)}</Text>
            <Text style={styles.colAmount}>{formatRupiah(item.amount)}</Text>
          </View>
        ))}

        <View style={styles.summaryBox}>
          <View style={styles.summaryLine}>
            <Text>Subtotal</Text>
            <Text style={styles.summaryValue}>
              {formatRupiah(invoice.subtotal)}
            </Text>
          </View>
          {discount > 0 && (
            <View style={styles.summaryLine}>
              <Text>Diskon</Text>
              <Text style={styles.summaryValue}>
                - {formatRupiah(discount)}
              </Text>
            </View>
          )}
          <View style={styles.summaryLine}>
            <Text>Pajak ({invoice.taxEnabled ? `${taxRate}%` : "0%"})</Text>
            <Text style={styles.summaryValue}>{formatRupiah(taxAmount)}</Text>
          </View>
          <View style={styles.totalLine}>
            <Text>Total Tagihan</Text>
            <Text>{formatRupiah(total)}</Text>
          </View>
          <View style={[styles.summaryLine, { marginTop: 6 }]}>
            <Text>Sudah Dibayar</Text>
            <Text style={styles.paidValue}>{formatRupiah(paid)}</Text>
          </View>
          <View style={styles.summaryLine}>
            <Text>Sisa Tagihan</Text>
            <Text style={styles.summaryValue}>{formatRupiah(remaining)}</Text>
          </View>
        </View>

        {isReceipt && verifiedPayments.length > 0 && (
          <View style={styles.bankBox}>
            <Text style={styles.label}>Riwayat Pembayaran Terverifikasi</Text>
            {verifiedPayments.map((p, idx) => (
              <Text key={idx} style={styles.mutedText}>
                - {formatTanggal(p.paymentDate)} — {formatRupiah(p.amount)} (
                {p.senderBankName || "Transfer"}{" "}
                {p.senderAccountName ? `a.n. ${p.senderAccountName}` : ""})
              </Text>
            ))}
          </View>
        )}

        {!isReceipt && (invoice.bankAccount || qrisDataUrl) && (
          <View style={styles.bankBox}>
            <View style={styles.paymentRow}>
              <View style={styles.paymentInfo}>
                <Text style={styles.label}>
                  {invoice.bankAccount
                    ? "Instruksi Transfer Bank Manual"
                    : "Pembayaran QRIS"}
                </Text>
                {invoice.bankAccount && (
                  <>
                    <Text style={styles.strongText}>
                      {invoice.bankAccount.bankName}
                    </Text>
                    <Text style={styles.mutedText}>
                      No. Rekening: {invoice.bankAccount.accountNumber}
                    </Text>
                    <Text style={styles.mutedText}>
                      Atas Nama: {invoice.bankAccount.accountHolder}
                    </Text>
                  </>
                )}
                {qrisDataUrl && (
                  <Text
                    style={[
                      styles.mutedText,
                      { marginTop: invoice.bankAccount ? 6 : 0 },
                    ]}
                  >
                    {invoice.bankAccount
                      ? "Atau pindai kode QRIS di samping untuk pembayaran instan."
                      : "Pindai kode QRIS di samping menggunakan aplikasi m-Banking atau e-Wallet Anda."}
                  </Text>
                )}
              </View>

              {qrisDataUrl && (
                <View style={styles.qrisCard}>
                  <Image src={qrisDataUrl} style={styles.qrisImage} />
                  <Text style={styles.qrisCaption}>SCAN QRIS</Text>
                </View>
              )}
            </View>
          </View>
        )}

        <View style={styles.footer}>
          <Text>Dokumen sah diterbitkan oleh sistem InvoiceKu</Text>
          <Text>{invoice.invoiceNumber}</Text>
        </View>
      </Page>
    </Document>
  );
}

export async function generateInvoicePdfBuffer(
  invoice: PdfInvoiceData,
  type: "invoice" | "receipt" = "invoice",
): Promise<Buffer> {
  const tenantRecord = invoice.tenant as Record<string, unknown>;
  const rawQris =
    invoice.tenant.qrisImageUrl ??
    (typeof tenantRecord.qrisUrl === "string" ? tenantRecord.qrisUrl : null) ??
    (typeof tenantRecord.qrisPath === "string"
      ? tenantRecord.qrisPath
      : null) ??
    (typeof tenantRecord.qrisMinioPath === "string"
      ? tenantRecord.qrisMinioPath
      : null);

  const qrisDataUrl =
    type === "invoice" ? await resolveQrisDataUrl(rawQris) : undefined;

  const doc = (
    <InvoicePdfDocument
      invoice={invoice}
      isReceipt={type === "receipt"}
      qrisDataUrl={qrisDataUrl}
    />
  );
  const buffer = await renderToBuffer(doc);
  return Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
}

/**
 * Generate PDF resmi lalu unggah ke bucket MinIO tenant (SRS FR-13, FR-27, NFR-04).
 */
export async function generateAndStoreInvoicePdf(
  invoiceId: string,
  type: "invoice" | "receipt" = "invoice",
): Promise<{
  buffer: Buffer;
  minioPath: string;
  invoiceNumber: string;
} | null> {
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: {
      tenant: true,
      client: true,
      bankAccount: true,
      items: true,
      payments: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!invoice) return null;

  const buffer = await generateInvoicePdfBuffer(invoice, type);
  const safeNum = invoice.invoiceNumber.replace(/[^a-zA-Z0-9_-]/g, "_");
  const folder = type === "receipt" ? "receipts" : "invoices";
  const minioPath = `${invoice.tenantId}/${folder}/${safeNum}.pdf`;

  try {
    await minioService.uploadBufferToMinio(
      minioPath,
      buffer,
      "application/pdf",
    );
    if (type === "invoice" && invoice.pdfMinioPath !== minioPath) {
      await prisma.invoice.update({
        where: { id: invoice.id },
        data: { pdfMinioPath: minioPath },
      });
    }
  } catch (err) {
    console.warn("[PDF_MINIO_UPLOAD]", err);
  }

  return { buffer, minioPath, invoiceNumber: invoice.invoiceNumber };
}
