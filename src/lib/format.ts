/**
 * Format angka ke format Rupiah Indonesia
 */
export function formatRupiah(amount: number | string | { toNumber: () => number }): string {
  const num = typeof amount === "object" && "toNumber" in amount
    ? amount.toNumber()
    : Number(amount);

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

/**
 * Format tanggal ke format Indonesia
 */
export function formatTanggal(date: Date | string, opts?: Intl.DateTimeFormatOptions): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...opts,
  });
}

/**
 * Format tanggal pendek: 25 Nov 2026
 */
export function formatTanggalPendek(date: Date | string): string {
  return formatTanggal(date, { day: "numeric", month: "short", year: "numeric" });
}

/**
 * Generate nomor invoice otomatis: INV/2026/11/001
 */
export function generateInvoiceNumber(sequence: number, date?: Date): string {
  const now = date ?? new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const seq = String(sequence).padStart(3, "0");
  return `INV/${year}/${month}/${seq}`;
}

/**
 * Map status invoice ke label & warna
 */
export const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
  DRAFT:                 { label: "Draft",           color: "text-slate-600",   bg: "bg-slate-100" },
  SENT:                  { label: "Terkirim",         color: "text-blue-600",    bg: "bg-blue-50" },
  VIEWED:                { label: "Dibuka Klien",     color: "text-violet-600",  bg: "bg-violet-50" },
  PENDING_VERIFICATION:  { label: "Verifikasi",       color: "text-amber-600",   bg: "bg-amber-50" },
  PARTIAL:               { label: "Sebagian Lunas",   color: "text-cyan-600",    bg: "bg-cyan-50" },
  PAID:                  { label: "Lunas",            color: "text-emerald-600", bg: "bg-emerald-50" },
  OVERDUE:               { label: "Jatuh Tempo",      color: "text-red-600",     bg: "bg-red-50" },
  VOID:                  { label: "Dibatalkan",       color: "text-gray-500",    bg: "bg-gray-100" },
};

export const invoiceModeConfig: Record<string, { label: string; icon: string }> = {
  service:            { label: "Jasa",         icon: "✦" },
  product:            { label: "Produk",       icon: "▣" },
  project_milestone:  { label: "Proyek/Termin", icon: "◈" },
};
