import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import type { ReportsResponse } from "@/lib/api";
import { formatRupiah, formatTanggalPendek } from "@/lib/format";

type ReportsPdfDocumentProps = {
  report: ReportsResponse;
  invoices: ReportsResponse["pendingInvoices"];
};

const styles = StyleSheet.create({
  page: {
    padding: 34,
    paddingBottom: 48,
    color: "#111C2D",
    fontFamily: "Helvetica",
    fontSize: 9,
  },
  header: {
    backgroundColor: "#0A2540",
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
    padding: 18,
  },
  brand: {
    color: "#7DD3FC",
    fontFamily: "Helvetica-Bold",
    fontSize: 9,
    marginBottom: 7,
  },
  title: {
    color: "#FFFFFF",
    fontFamily: "Helvetica-Bold",
    fontSize: 17,
  },
  periodLabel: {
    color: "#BAE6FD",
    fontSize: 8,
    marginBottom: 4,
  },
  periodValue: {
    color: "#FFFFFF",
    fontFamily: "Helvetica-Bold",
    fontSize: 9,
    textAlign: "right",
  },
  generatedAt: {
    color: "#64748B",
    fontSize: 8,
    marginBottom: 12,
    textAlign: "right",
  },
  section: {
    marginTop: 14,
  },
  sectionTitle: {
    borderBottomColor: "#CBD5E1",
    borderBottomWidth: 1,
    color: "#0A2540",
    fontFamily: "Helvetica-Bold",
    fontSize: 11,
    marginBottom: 8,
    paddingBottom: 5,
  },
  metricGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  metricCard: {
    backgroundColor: "#F8FAFC",
    borderColor: "#D8E2EC",
    borderRadius: 5,
    borderWidth: 1,
    marginBottom: 8,
    padding: 10,
    width: "48%",
  },
  metricLabel: {
    color: "#64748B",
    fontSize: 8,
    marginBottom: 4,
  },
  metricValue: {
    color: "#0A2540",
    fontFamily: "Helvetica-Bold",
    fontSize: 11,
  },
  tableHeader: {
    backgroundColor: "#EAF4F8",
    borderBottomColor: "#CBD5E1",
    borderBottomWidth: 1,
    flexDirection: "row",
    paddingHorizontal: 7,
    paddingVertical: 6,
  },
  tableRow: {
    borderBottomColor: "#E2E8F0",
    borderBottomWidth: 0.5,
    flexDirection: "row",
    paddingHorizontal: 7,
    paddingVertical: 6,
  },
  cell: {
    color: "#334155",
    fontSize: 8,
    paddingRight: 5,
  },
  headerCell: {
    color: "#0A2540",
    fontFamily: "Helvetica-Bold",
    fontSize: 8,
  },
  monthCell: { width: "58%" },
  countCell: { textAlign: "center", width: "18%" },
  amountCell: { textAlign: "right", width: "42%" },
  agingLabelCell: { width: "48%" },
  agingAmountCell: { textAlign: "right", width: "34%" },
  bankNameCell: { width: "48%" },
  bankShareCell: { textAlign: "center", width: "18%" },
  bankAmountCell: { textAlign: "right", width: "34%" },
  invoiceCell: { width: "23%" },
  clientCell: { width: "24%" },
  statusCell: { width: "21%" },
  dueDateCell: { width: "15%" },
  invoiceAmountCell: { textAlign: "right", width: "17%" },
  note: {
    color: "#64748B",
    fontSize: 8,
    marginTop: 6,
  },
  emptyText: {
    color: "#64748B",
    fontSize: 9,
    padding: 8,
  },
  footer: {
    bottom: 18,
    color: "#64748B",
    fontSize: 8,
    left: 34,
    position: "absolute",
    right: 34,
    textAlign: "right",
  },
});

export function ReportsPdfDocument({
  report,
  invoices,
}: ReportsPdfDocumentProps) {
  const { summary, monthlyRevenue, bankBreakdown, agingBuckets, range } = report;
  const metrics = [
    { label: "Pendapatan terverifikasi", value: formatRupiah(summary.verifiedRevenue) },
    { label: "Invoice lunas", value: String(summary.paidInvoicesCount) },
    { label: "Piutang aktif", value: formatRupiah(summary.activeReceivables) },
    { label: "Invoice terbuka", value: String(summary.activeInvoicesCount) },
    { label: "Menunggu verifikasi", value: String(summary.pendingVerificationCount) },
    { label: `Piutang lewat tempo (${summary.overdueCount})`, value: formatRupiah(summary.overdueAmount) },
    { label: "Rata-rata pendapatan bulanan", value: formatRupiah(summary.avgMonthlyRevenue) },
  ];

  return (
    <Document title="Laporan Keuangan InvoiceKu" author="InvoiceKu">
      <Page size="A4" style={styles.page} wrap>
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>INVOICEKU</Text>
            <Text style={styles.title}>Laporan Keuangan</Text>
          </View>
          <View>
            <Text style={styles.periodLabel}>Periode laporan</Text>
            <Text style={styles.periodValue}>
              {formatTanggalPendek(range.start)} - {formatTanggalPendek(range.end)}
            </Text>
          </View>
        </View>

        <Text style={styles.generatedAt}>
          Dibuat {new Date().toLocaleString("id-ID")}
        </Text>

        <View>
          <Text style={styles.sectionTitle}>Ringkasan</Text>
          <View style={styles.metricGrid}>
            {metrics.map((metric) => (
              <View key={metric.label} style={styles.metricCard} wrap={false}>
                <Text style={styles.metricLabel}>{metric.label}</Text>
                <Text style={styles.metricValue}>{metric.value}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pendapatan per Bulan</Text>
          {monthlyRevenue.length ? (
            <>
              <View style={styles.tableHeader}>
                <Text style={[styles.cell, styles.headerCell, styles.monthCell]}>Bulan</Text>
                <Text style={[styles.cell, styles.headerCell, styles.amountCell]}>Pendapatan</Text>
              </View>
              {monthlyRevenue.map((item) => (
                <View key={item.id} style={styles.tableRow} wrap={false}>
                  <Text style={[styles.cell, styles.monthCell]}>
                    {item.month} {item.year}
                  </Text>
                  <Text style={[styles.cell, styles.amountCell]}>
                    {formatRupiah(item.amount)}
                  </Text>
                </View>
              ))}
            </>
          ) : (
            <Text style={styles.emptyText}>Belum ada data pendapatan.</Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Aging Piutang</Text>
          {agingBuckets.length ? (
            <>
              <View style={styles.tableHeader}>
                <Text style={[styles.cell, styles.headerCell, styles.agingLabelCell]}>Kategori</Text>
                <Text style={[styles.cell, styles.headerCell, styles.countCell]}>Invoice</Text>
                <Text style={[styles.cell, styles.headerCell, styles.agingAmountCell]}>Piutang</Text>
              </View>
              {agingBuckets.map((bucket) => (
                <View key={bucket.id} style={styles.tableRow} wrap={false}>
                  <Text style={[styles.cell, styles.agingLabelCell]}>{bucket.label}</Text>
                  <Text style={[styles.cell, styles.countCell]}>{bucket.count}</Text>
                  <Text style={[styles.cell, styles.agingAmountCell]}>
                    {formatRupiah(bucket.amount)}
                  </Text>
                </View>
              ))}
            </>
          ) : (
            <Text style={styles.emptyText}>Belum ada data aging piutang.</Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pendapatan per Rekening</Text>
          {bankBreakdown.length ? (
            <>
              <View style={styles.tableHeader}>
                <Text style={[styles.cell, styles.headerCell, styles.bankNameCell]}>Rekening</Text>
                <Text style={[styles.cell, styles.headerCell, styles.bankShareCell]}>Bagian</Text>
                <Text style={[styles.cell, styles.headerCell, styles.bankAmountCell]}>Pendapatan</Text>
              </View>
              {bankBreakdown.map((bank) => (
                <View key={bank.id} style={styles.tableRow} wrap={false}>
                  <Text style={[styles.cell, styles.bankNameCell]}>{bank.bank}</Text>
                  <Text style={[styles.cell, styles.bankShareCell]}>{bank.share}%</Text>
                  <Text style={[styles.cell, styles.bankAmountCell]}>
                    {formatRupiah(bank.amount)}
                  </Text>
                </View>
              ))}
            </>
          ) : (
            <Text style={styles.emptyText}>Belum ada data rekening.</Text>
          )}
        </View>

        <Text style={styles.note}>
          Ringkasan mencakup seluruh periode. Daftar invoice pada halaman berikutnya mengikuti filter laporan yang aktif.
        </Text>

        <Text
          fixed
          style={styles.footer}
          render={({ pageNumber, totalPages }) => `InvoiceKu - ${pageNumber}/${totalPages}`}
        />
      </Page>

      {invoices.length > 0 && (
        <Page size="A4" style={styles.page} wrap>
          <Text style={styles.sectionTitle}>Daftar Tagihan Tertunda</Text>
          <Text style={styles.note}>{invoices.length} invoice sesuai filter aktif.</Text>
          <View style={[styles.tableHeader, { marginTop: 10 }]}>
            <Text style={[styles.cell, styles.headerCell, styles.invoiceCell]}>No. Invoice</Text>
            <Text style={[styles.cell, styles.headerCell, styles.clientCell]}>Klien</Text>
            <Text style={[styles.cell, styles.headerCell, styles.statusCell]}>Status</Text>
            <Text style={[styles.cell, styles.headerCell, styles.dueDateCell]}>Jatuh Tempo</Text>
            <Text style={[styles.cell, styles.headerCell, styles.invoiceAmountCell]}>Sisa</Text>
          </View>
          {invoices.map((invoice) => (
            <View key={invoice.id} style={styles.tableRow} wrap={false}>
              <Text style={[styles.cell, styles.invoiceCell]}>{invoice.invoiceNumber}</Text>
              <Text style={[styles.cell, styles.clientCell]}>{invoice.clientName}</Text>
              <Text style={[styles.cell, styles.statusCell]}>{invoice.statusText}</Text>
              <Text style={[styles.cell, styles.dueDateCell]}>
                {formatTanggalPendek(invoice.dueDate)}
              </Text>
              <Text style={[styles.cell, styles.invoiceAmountCell]}>
                {formatRupiah(invoice.amount)}
              </Text>
            </View>
          ))}
          <Text
            fixed
            style={styles.footer}
            render={({ pageNumber, totalPages }) => `InvoiceKu - ${pageNumber}/${totalPages}`}
          />
        </Page>
      )}
    </Document>
  );
}
