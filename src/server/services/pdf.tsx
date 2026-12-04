import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  renderToBuffer,
} from "@react-pdf/renderer";
import { prisma } from "@/server/db/prisma";
import { uploadBufferToMinio } from "@/server/services/minio";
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
    fontSize: 10,
    fontFamily: "Helvetica",
    color: "#111C2D",
    backgroundColor: "#FFFFFF",
  },
  header: {
    backgroundColor: "#0a2540",
    color: "#FFFFFF",
    padding: 20,
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  brandTitle: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    marginBottom: 4,
  },
  brandSub: {
    fontSize: 9,
    color: "#BAE6FD",
    marginBottom: 2,
  },
  docBadge: {
    backgroundColor: "#00AEF0",
    color: "#FFFFFF",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
  },
  receiptBadge: {
    backgroundColor: "#059669",
    color: "#FFFFFF",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 16,
    marginBottom: 18,
  },
  metaCard: {
    flex: 1,
    padding: 12,
    borderRadius: 6,
    backgroundColor: "#F8F9FF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  label: {
    fontSize: 8,
    color: "#64748B",
    fontFamily: "Helvetica-Bold",
    marginBottom: 4,
    textTransform: "uppercase",
  },
  strongText: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    marginBottom: 2,
  },
  mutedText: {
    fontSize: 9,
    color: "#475569",
    marginBottom: 2,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#0a2540",
    color: "#FFFFFF",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: "#E2E8F0",
  },
  colItem: { flex: 4, paddingRight: 8 },
  colQty: { flex: 1.5, textAlign: "right" },
  colPrice: { flex: 2, textAlign: "right" },
  colAmount: { flex: 2, textAlign: "right" },
  summaryBox: {
    marginTop: 14,
    alignSelf: "flex-end",
    width: 240,
    padding: 12,
    borderRadius: 6,
    backgroundColor: "#F8F9FF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  summaryLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
    fontSize: 9,
  },
  totalLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: "#CBD5E1",
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    color: "#00658D",
  },
  bankBox: {
    marginTop: 18,
    padding: 12,
    borderRadius: 6,
    backgroundColor: "#F0FAFF",
    borderWidth: 1,
    borderColor: "#BAE6FD",
  },
  footer: {
    position: "absolute",
    bottom: 24,
    left: 36,
    right: 36,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8,
    color: "#64748B",
  },
});

function toNum(value: number | string | { toNumber: () => number } | null | undefined): number {
  if (value === null || value === undefined) return 0;
  if (typeof value === "object" && "toNumber" in value) return value.toNumber();
  return Number(value) || 0;
}

function InvoicePdfDocument({
  invoice,
  isReceipt,
}: {
  invoice: PdfInvoiceData;
  isReceipt: boolean;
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
              <Text style={styles.brandSub}>Telp/WA: {invoice.tenant.phone}</Text>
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
              <Text style={{ fontFamily: "Helvetica-Bold" }}>{item.title}</Text>
              {item.description && (
                <Text style={{ fontSize: 8, color: "#64748B", marginTop: 2 }}>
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
            <Text>{formatRupiah(invoice.subtotal)}</Text>
          </View>
          {discount > 0 && (
            <View style={styles.summaryLine}>
              <Text>Diskon</Text>
              <Text>- {formatRupiah(discount)}</Text>
            </View>
          )}
          <View style={styles.summaryLine}>
            <Text>Pajak ({invoice.taxEnabled ? `${taxRate}%` : "0%"})</Text>
            <Text>{formatRupiah(taxAmount)}</Text>
          </View>
          <View style={styles.totalLine}>
            <Text>Total Tagihan</Text>
            <Text>{formatRupiah(total)}</Text>
          </View>
          <View style={[styles.summaryLine, { marginTop: 6 }]}>
            <Text>Sudah Dibayar</Text>
            <Text>{formatRupiah(paid)}</Text>
          </View>
          <View style={styles.summaryLine}>
            <Text>Sisa Tagihan</Text>
            <Text>{formatRupiah(remaining)}</Text>
          </View>
        </View>

        {isReceipt && verifiedPayments.length > 0 && (
          <View style={styles.bankBox}>
            <Text style={styles.label}>Riwayat Pembayaran Terverifikasi</Text>
            {verifiedPayments.map((p, idx) => (
              <Text key={idx} style={styles.mutedText}>
                • {formatTanggal(p.paymentDate)} — {formatRupiah(p.amount)} (
                {p.senderBankName || "Transfer"}{" "}
                {p.senderAccountName ? `a.n. ${p.senderAccountName}` : ""})
              </Text>
            ))}
          </View>
        )}

        {!isReceipt && invoice.bankAccount && (
          <View style={styles.bankBox}>
            <Text style={styles.label}>Instruksi Transfer Bank Manual</Text>
            <Text style={styles.strongText}>{invoice.bankAccount.bankName}</Text>
            <Text style={styles.mutedText}>
              No. Rekening: {invoice.bankAccount.accountNumber}
            </Text>
            <Text style={styles.mutedText}>
              Atas Nama: {invoice.bankAccount.accountHolder}
            </Text>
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
  const doc = <InvoicePdfDocument invoice={invoice} isReceipt={type === "receipt"} />;
  const buffer = await renderToBuffer(doc);
  return Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
}

/**
 * Generate PDF resmi lalu unggah ke bucket MinIO tenant (SRS FR-13, FR-27, NFR-04).
 */
export async function generateAndStoreInvoicePdf(
  invoiceId: string,
  type: "invoice" | "receipt" = "invoice",
): Promise<{ buffer: Buffer; minioPath: string; invoiceNumber: string } | null> {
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
    await uploadBufferToMinio(minioPath, buffer, "application/pdf");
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
