import { formatRupiah, formatTanggal } from "@/lib/format";

export interface WhatsAppInvoiceItem {
  title?: string | null;
  description?: string | null;
  quantity?: number | string | null;
  unit?: string | null;
}

export interface WhatsAppInvoiceInput {
  invoiceNumber: string;
  invoiceMode?: string | null;
  status?: string | null;
  tenantName?: string | null;
  clientName?: string | null;
  phone?: string | null;
  totalAmount?: number | string | null;
  paidAmount?: number | string | null;
  dueDate?: string | Date | null;
  publicUrl?: string | null;
  projectName?: string | null;
  contractTotal?: number | string | null;
  previousBilled?: number | string | null;
  items?: WhatsAppInvoiceItem[] | null;
  isReminder?: boolean;
}

export function normalizeWaPhone(raw?: string | null): string {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

function detectProjectStageLabel(
  firstTitle: string,
  contractTotal: number,
  totalAmount: number,
  previousBilled: number | null,
): string {
  const lower = firstTitle.toLowerCase();

  if (lower.includes("pelunasan") || lower.includes("100%")) {
    return "pelunasan akhir";
  }

  if (
    contractTotal > 0 &&
    previousBilled !== null &&
    previousBilled + totalAmount >= contractTotal
  ) {
    return "pelunasan akhir";
  }

  if (
    lower.includes("dp") ||
    lower.includes("down payment") ||
    lower.includes("uang muka") ||
    (contractTotal > 0 && previousBilled === 0)
  ) {
    return "DP / pembayaran awal";
  }

  return "cicilan lanjutan";
}

function formatDueDate(dueDate?: string | Date | null): string {
  if (!dueDate) return "";
  const formatted = formatTanggal(dueDate);
  return formatted && formatted !== "-" ? formatted : String(dueDate);
}

export function buildInvoiceWhatsAppMessage(
  input: WhatsAppInvoiceInput,
): string {
  const recipient = String(input.clientName || "Pelanggan").trim();
  const tenant = String(input.tenantName || "").trim();
  const senderSuffix = tenant ? ` dari ${tenant}` : "";
  const mode = input.invoiceMode || "service";
  const status = String(input.status || "").toUpperCase();
  const totalAmount = Number(input.totalAmount) || 0;
  const paidAmount = Number(input.paidAmount) || 0;
  const remainingDue = Math.max(0, totalAmount - paidAmount);
  const contractTotal = Number(input.contractTotal) || 0;
  const previousBilled =
    input.previousBilled === undefined || input.previousBilled === null
      ? null
      : Number(input.previousBilled) || 0;
  const items = (input.items || []).filter(
    (it) => String(it?.title || "").trim() || String(it?.description || "").trim(),
  );
  const firstTitle = String(items[0]?.title || "").trim();
  const isReminder = Boolean(input.isReminder || status === "OVERDUE");

  const lines: string[] = [];

  if (mode === "project_milestone") {
    const stageLabel = detectProjectStageLabel(
      firstTitle,
      contractTotal,
      totalAmount,
      previousBilled,
    );
    const projectPart = input.projectName?.trim()
      ? ` proyek ${input.projectName.trim()}`
      : " proyek";

    if (isReminder) {
      const overdueNote =
        status === "OVERDUE" ? " yang telah melewati jatuh tempo" : "";
      lines.push(
        `Halo ${recipient}, mengingatkan kembali tagihan ${stageLabel} dari${projectPart} (${input.invoiceNumber})${senderSuffix}${overdueNote}.`,
      );
    } else {
      lines.push(
        `Halo ${recipient}, berikut tagihan ${stageLabel} dari${projectPart} (${input.invoiceNumber})${senderSuffix}.`,
      );
    }
  } else if (mode === "product") {
    if (isReminder) {
      const overdueNote =
        status === "OVERDUE" ? " yang telah melewati jatuh tempo" : "";
      lines.push(
        `Halo ${recipient}, mengingatkan kembali tagihan pembelian produk (${input.invoiceNumber})${senderSuffix}${overdueNote}.`,
      );
    } else {
      lines.push(
        `Halo ${recipient}, berikut tagihan pembelian produk (${input.invoiceNumber})${senderSuffix}.`,
      );
    }
  } else {
    if (isReminder) {
      const overdueNote =
        status === "OVERDUE" ? " yang telah melewati jatuh tempo" : "";
      lines.push(
        `Halo ${recipient}, mengingatkan kembali tagihan jasa (${input.invoiceNumber})${senderSuffix}${overdueNote}.`,
      );
    } else {
      lines.push(
        `Halo ${recipient}, berikut tagihan jasa (${input.invoiceNumber})${senderSuffix}.`,
      );
    }
  }

  const detailLines: string[] = [];

  if (items.length > 0) {
    const label =
      mode === "project_milestone"
        ? "Tahap"
        : mode === "product"
          ? "Produk"
          : "Layanan";

    if (items.length === 1) {
      const item = items[0];
      const title = String(item.title || "").trim();
      const desc = String(item.description || "").trim();
      const qty = Number(item.quantity) || 0;
      const unit = String(item.unit || "").trim();
      const qtySuffix =
        mode === "product" && qty > 0 && unit ? ` (${qty} ${unit})` : "";

      if (title) {
        detailLines.push(`${label}: ${title}${qtySuffix}`);
      }
      if (desc) {
        detailLines.push(`Deskripsi: ${desc}`);
      }
    } else {
      detailLines.push(`${label}:`);
      items.forEach((item, idx) => {
        const title = String(item.title || `Item ${idx + 1}`).trim();
        const desc = String(item.description || "").trim();
        const qty = Number(item.quantity) || 0;
        const unit = String(item.unit || "").trim();
        const qtySuffix =
          mode === "product" && qty > 0 && unit ? ` (${qty} ${unit})` : "";
        detailLines.push(`${idx + 1}. ${title}${qtySuffix}`);
        if (desc) {
          detailLines.push(`   Deskripsi: ${desc}`);
        }
      });
    }
  }

  detailLines.push(`Tagihan saat ini: ${formatRupiah(totalAmount)}`);

  if (status === "PARTIAL" && paidAmount > 0) {
    detailLines.push(`Sudah dibayar: ${formatRupiah(paidAmount)}`);
    detailLines.push(`Sisa tagihan: ${formatRupiah(remainingDue)}`);
  }

  if (mode === "project_milestone" && contractTotal > 0) {
    detailLines.push(`Total kontrak: ${formatRupiah(contractTotal)}`);
    if (previousBilled !== null) {
      const remainingContract = Math.max(
        0,
        contractTotal - (previousBilled + totalAmount),
      );
      const remainingSuffix = remainingContract === 0 ? " (Lunas 100%)" : "";
      detailLines.push(
        `Sisa kontrak setelah ini: ${formatRupiah(remainingContract)}${remainingSuffix}`,
      );
    }
  }

  const dueDateText = formatDueDate(input.dueDate);
  if (dueDateText) {
    detailLines.push(`Jatuh tempo: ${dueDateText}`);
  }

  if (detailLines.length > 0) {
    lines.push("");
    lines.push(...detailLines);
  }

  if (input.publicUrl) {
    lines.push("");
    lines.push("Lihat detail & unggah bukti bayar:");
    lines.push(input.publicUrl);
  } else {
    lines.push("");
    lines.push("Terima kasih.");
  }

  return lines.join("\n");
}

export function buildInvoiceWhatsAppUrl(
  input: WhatsAppInvoiceInput,
): string | null {
  const phone = normalizeWaPhone(input.phone);
  if (!phone) return null;
  const message = buildInvoiceWhatsAppMessage(input);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
