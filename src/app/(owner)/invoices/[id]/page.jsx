// src/app/(owner)/invoices/[id]/page.jsx
"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  CreditCard,
  ExternalLink,
  FileDown,
  ImageIcon,
  Mail,
  MessageCircle,
  PlusCircle,
  Receipt,
  Send,
  XCircle,
} from "lucide-react";
import { InvoiceApi } from "@/lib/api";
import { StatusBadge } from "@/components/ui/Badge";
import { formatRupiah, formatTanggal, formatTanggalPendek } from "@/lib/format";

const cardStyle = {
  background:
    "linear-gradient(145deg, rgba(255, 255, 255, 0.88) 0%, rgba(245, 251, 247, 0.74) 55%, rgba(229, 242, 234, 0.68) 100%)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 1), inset 0 -1px 0 rgba(0, 84, 58, 0.08), 0 5px 0 rgba(206, 224, 213, 0.85), 0 16px 32px -10px rgba(0, 84, 58, 0.15)",
};

const heroStyle = {
  background:
    "linear-gradient(155deg, #09684A 0%, #00543A 55%, #00422D 100%)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 0.28), inset 0 -1px 0 rgba(0, 24, 16, 0.25), 0 5px 0 #003322, 0 16px 32px -10px rgba(0, 56, 38, 0.36)",
};

const primaryBtnStyle = {
  background: "linear-gradient(165deg, #0D6E4E 0%, #00543A 100%)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 0.32), 0 3px 0 #003322, 0 10px 18px -6px rgba(0, 84, 58, 0.38)",
};

const pillBtnStyle = {
  background:
    "linear-gradient(160deg, rgba(255, 255, 255, 0.96) 0%, rgba(241, 245, 242, 0.84) 100%)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 1), 0 2px 0 rgba(206, 224, 213, 0.85), 0 6px 12px -6px rgba(0, 84, 58, 0.12)",
};

function normalizeWaPhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

function InvoiceDetailContent() {
  const params = useParams();
  const id = String(params?.id || "");

  const [invoice, setInvoice] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [actionNotice, setActionNotice] = useState(null);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const applyInvoiceData = useCallback((data) => {
    setInvoice(data);
    setLoadError(null);
  }, []);

  const loadInvoice = useCallback(async () => {
    if (!id) return;
    try {
      const data = await InvoiceApi.get(id);
      applyInvoiceData(data);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : "Invoice tidak ditemukan.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [id, applyInvoiceData]);

  useEffect(() => {
    if (!id) return;
    let active = true;
    InvoiceApi.get(id)
      .then((data) => {
        if (active) applyInvoiceData(data);
      })
      .catch((err) => {
        if (active) {
          setLoadError(
            err instanceof Error ? err.message : "Invoice tidak ditemukan.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, applyInvoiceData]);

  if (isLoading) {
    return (
      <div className="h-44 animate-pulse rounded-[22px] border border-white/90 bg-[#E5F2EA]/60 p-8 text-center text-xs font-medium text-[#466555]">
        Memuat rincian tagihan...
      </div>
    );
  }

  if (loadError || !invoice) {
    return (
      <div
        className="rounded-[22px] border border-rose-200 p-6 text-center space-y-3"
        style={cardStyle}
      >
        <p className="text-sm font-bold text-rose-700">
          {loadError || "Invoice tidak ditemukan"}
        </p>
        <Link
          href="/invoices"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#DBE5DD] text-xs font-bold text-[#172820]"
          style={pillBtnStyle}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Daftar
        </Link>
      </div>
    );
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const publicUrl = `${origin}/i/${invoice.publicToken}`;
  const totalAmount = Number(invoice.totalAmount) || 0;
  const paidAmount = Number(invoice.paidAmount) || 0;
  const remainingAmount = Math.max(0, totalAmount - paidAmount);
  const waPhone = normalizeWaPhone(invoice.client?.phone);
  const clientLabel =
    invoice.client?.companyName || invoice.client?.name || "Klien";

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }

  async function handleSendEmail() {
    setIsSendingEmail(true);
    setActionNotice(null);
    try {
      const res = await InvoiceApi.sendEmail(invoice.id);
      setActionNotice({ type: "success", text: res.message });
      await loadInvoice();
    } catch (err) {
      setActionNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal mengirim email.",
      });
    } finally {
      setIsSendingEmail(false);
    }
  }

  async function handleStatusChange(nextStatus) {
    setIsUpdatingStatus(true);
    setActionNotice(null);
    try {
      await InvoiceApi.updateStatus(invoice.id, nextStatus);
      setActionNotice({
        type: "success",
        text: `Status invoice diperbarui menjadi ${nextStatus}.`,
      });
      await loadInvoice();
    } catch (err) {
      setActionNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal mengubah status.",
      });
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  return (
    <div className="flex flex-col w-full gap-4 pb-6">
      {/* Header Emerald (serasi dengan Ringkasan Kas & Buat) */}
      <section
        className="relative overflow-hidden rounded-[22px] border border-emerald-200/20 p-4 text-white space-y-3.5"
        style={heroStyle}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 -left-6 -right-6 h-28 blur-xl"
          style={{
            background:
              "radial-gradient(65% 85% at 22% 70%, rgba(198, 232, 212, 0.25) 0%, transparent 70%), radial-gradient(60% 85% at 82% 65%, rgba(37, 160, 119, 0.32) 0%, transparent 72%)",
          }}
        />

        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/invoices"
              aria-label="Kembali ke daftar invoice"
              className="w-9 h-9 rounded-full bg-white/14 border border-white/20 flex items-center justify-center text-white hover:bg-white/22 shrink-0 transition-colors active:scale-95"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-mono text-sm font-bold text-white truncate">
                  {invoice.invoiceNumber}
                </h1>
                <StatusBadge status={invoice.status} size="sm" />
              </div>
              <p className="text-[11px] text-emerald-100/85 truncate mt-0.5">
                {clientLabel}
              </p>
            </div>
          </div>

          <a
            href={`/api/invoices/${invoice.id}/pdf`}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[36px] px-3 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-[11px] font-semibold text-white flex items-center gap-1.5 shrink-0 transition-colors active:scale-95"
          >
            <FileDown className="w-3.5 h-3.5 text-emerald-200" />
            <span>PDF</span>
          </a>
        </div>

        {/* Ringkasan Saldo Invoice */}
        <div
          className="relative z-10 rounded-2xl border border-white/25 p-3.5 backdrop-blur-md grid grid-cols-3 gap-2 text-center"
          style={{
            background:
              "linear-gradient(135deg, rgba(255, 255, 255, 0.16) 0%, rgba(198, 232, 212, 0.08) 55%, rgba(13, 110, 78, 0.22) 100%)",
            boxShadow:
              "inset 0 1px 0 rgba(255, 255, 255, 0.34), inset 0 -1px 0 rgba(0, 33, 20, 0.18)",
          }}
        >
          <div>
            <span className="text-[10px] text-emerald-100/80 uppercase font-semibold block">
              Total
            </span>
            <span className="text-xs sm:text-sm font-bold text-white tabular-nums">
              {formatRupiah(totalAmount)}
            </span>
          </div>
          <div className="border-x border-white/20">
            <span className="text-[10px] text-emerald-100/80 uppercase font-semibold block">
              Terbayar
            </span>
            <span className="text-xs sm:text-sm font-bold text-emerald-200 tabular-nums">
              {formatRupiah(paidAmount)}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-emerald-100/80 uppercase font-semibold block">
              Sisa
            </span>
            <span className="text-xs sm:text-sm font-bold text-amber-200 tabular-nums">
              {formatRupiah(remainingAmount)}
            </span>
          </div>
        </div>
      </section>

      {actionNotice && (
        <div
          role="status"
          className={`rounded-2xl border px-3.5 py-2.5 text-xs font-semibold ${
            actionNotice.type === "success"
              ? "border-[#BCE8D1] bg-[#ECFDF5] text-[#00543A]"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {actionNotice.text}
        </div>
      )}

      {/* Banner Verifikasi Bukti Jika Pending */}
      {invoice.status === "PENDING_VERIFICATION" && (
        <Link
          href="/payments"
          className="rounded-[22px] bg-[#FEF3C7]/90 border border-[#F5DC9B] p-4 flex items-center justify-between gap-3 shadow-xs hover:bg-[#FEF3C7] transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#D97706] text-white flex items-center justify-center shrink-0">
              <ImageIcon className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#78350F]">
                Ada Bukti Transfer Menunggu Verifikasi
              </p>
              <p className="text-[11px] text-[#92400E]">
                Ketuk untuk melihat foto struk dari MinIO &amp; rekonsiliasi
              </p>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-full bg-[#B45309] text-white text-[11px] font-bold shrink-0">
            Cek Bukti
          </span>
        </Link>
      )}

      {/* Aksi Pengiriman (Siklus 2) */}
      <section
        className="rounded-[22px] border border-white/90 p-4 backdrop-blur-md space-y-3"
        style={cardStyle}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#466555]">
            Kirim &amp; Bagikan Tagihan
          </h2>
          <Link
            href={`/i/${invoice.publicToken}`}
            target="_blank"
            className="text-[11px] font-bold text-[#00543A] flex items-center gap-1 hover:underline"
          >
            <span>Portal Klien</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {waPhone && (
            <a
              href={`https://wa.me/${waPhone}?text=${encodeURIComponent(
                `Halo ${invoice.client?.name || clientLabel}, berikut tagihan ${invoice.invoiceNumber} dari ${invoice.tenant?.name || "kami"} senilai ${formatRupiah(totalAmount)} (Jatuh tempo: ${formatTanggalPendek(invoice.dueDate)}). Silakan lihat & unggah bukti pembayaran melalui tautan: ${publicUrl}`,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                if (invoice.status === "DRAFT") handleStatusChange("SENT");
              }}
              className="min-h-[42px] rounded-full bg-[#25d366] hover:opacity-95 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-transform active:translate-y-[1px]"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Kirim WhatsApp</span>
            </a>
          )}

          <button
            type="button"
            disabled={isSendingEmail}
            onClick={handleSendEmail}
            className="min-h-[42px] rounded-full border border-emerald-200/30 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition-transform active:translate-y-[1px]"
            style={primaryBtnStyle}
          >
            <Mail className="w-4 h-4" />
            <span>{isSendingEmail ? "Mengirim..." : "Kirim Email + PDF"}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="min-h-[42px] rounded-full border border-[#DBE5DD] text-[#172820] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-transform active:translate-y-[1px]"
            style={pillBtnStyle}
          >
            {copied ? (
              <Check className="w-4 h-4 text-[#00543A]" />
            ) : (
              <Copy className="w-4 h-4 text-[#466555]" />
            )}
            <span>{copied ? "Tautan Disalin" : "Salin Tautan"}</span>
          </button>

          {invoice.status === "PAID" || invoice.status === "PARTIAL" ? (
            <Link
              href={`/invoices/${invoice.id}/receipt`}
              className="min-h-[42px] rounded-full bg-[#ECFDF5] border border-[#BCE8D1] text-[#00543A] hover:bg-[#D1FAE5] text-xs font-bold flex items-center justify-center gap-1.5 transition-transform active:translate-y-[1px]"
            >
              <Receipt className="w-4 h-4" />
              <span>Lihat Kuitansi</span>
            </Link>
          ) : (
            <Link
              href={
                invoice.status === "PENDING_VERIFICATION"
                  ? "/payments"
                  : `/payments?tab=manual&invoiceId=${encodeURIComponent(invoice.id)}`
              }
              aria-disabled={invoice.status === "VOID" || remainingAmount <= 0}
              tabIndex={
                invoice.status === "VOID" || remainingAmount <= 0
                  ? -1
                  : undefined
              }
              className={`min-h-[42px] rounded-full bg-[#E5F2EA] border border-[#BCE8D1] text-[#00543A] hover:bg-[#D1FAE5] text-xs font-bold flex items-center justify-center gap-1.5 transition-transform active:translate-y-[1px] ${
                invoice.status === "VOID" || remainingAmount <= 0
                  ? "pointer-events-none opacity-50"
                  : ""
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              <span>
                {invoice.status === "PENDING_VERIFICATION"
                  ? "Lihat Pembayaran"
                  : "Catat Bayar"}
              </span>
            </Link>
          )}
        </div>

        {invoice.status !== "PAID" && invoice.status !== "VOID" && (
          <div className="flex items-center gap-2 pt-2.5 border-t border-[#DBE5DD]">
            {invoice.status === "DRAFT" && (
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => handleStatusChange("SENT")}
                className="flex-1 min-h-[38px] rounded-full border border-[#BCE8D1] bg-[#ECFDF5] text-[#00543A] hover:bg-[#D1FAE5] text-xs font-bold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Tandai Terkirim (SENT)</span>
              </button>
            )}
            <button
              type="button"
              disabled={isUpdatingStatus}
              onClick={() => handleStatusChange("VOID")}
              className="flex-1 min-h-[38px] rounded-full border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Batalkan Invoice (VOID)</span>
            </button>
          </div>
        )}
      </section>

      {/* Rincian Item */}
      <section
        className="rounded-[22px] border border-white/90 p-4 backdrop-blur-md space-y-3"
        style={cardStyle}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#172820]">Rincian Tagihan</h2>
          <span className="text-[11px] text-[#466555] text-right">
            Terbit {formatTanggalPendek(invoice.issueDate)} · Tempo{" "}
            {formatTanggalPendek(invoice.dueDate)}
          </span>
        </div>

        {invoice.projectName && (
          <div className="rounded-xl bg-[#ECFDF5] border border-[#BCE8D1] px-3 py-2 text-xs text-[#00543A] font-semibold">
            Proyek: {invoice.projectName}
            {invoice.contractTotal
              ? ` (Nilai Kontrak: ${formatRupiah(invoice.contractTotal)})`
              : ""}
          </div>
        )}

        <div className="divide-y divide-[#DBE5DD]">
          {invoice.items?.map((item) => (
            <div
              key={item.id}
              className="py-2.5 flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#172820]">{item.title}</p>
                {item.description && (
                  <p className="text-[11px] text-[#466555] mt-0.5">
                    {item.description}
                  </p>
                )}
                <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                  {Number(item.quantity)} {item.unit} ×{" "}
                  {formatRupiah(item.unitPrice)}
                  {Number(item.discountPercent) > 0
                    ? ` (-${Number(item.discountPercent)}%)`
                    : ""}
                </p>
              </div>
              <p className="text-xs font-bold text-[#172820] tabular-nums shrink-0">
                {formatRupiah(item.amount)}
              </p>
            </div>
          ))}
        </div>

        <div className="pt-2.5 border-t border-[#DBE5DD] space-y-1 text-xs">
          <div className="flex justify-between text-[#466555]">
            <span>Subtotal</span>
            <span className="tabular-nums font-medium text-[#172820]">
              {formatRupiah(invoice.subtotal)}
            </span>
          </div>
          {Number(invoice.discountAmount) > 0 && (
            <div className="flex justify-between text-rose-600">
              <span>Diskon</span>
              <span className="tabular-nums">
                − {formatRupiah(invoice.discountAmount)}
              </span>
            </div>
          )}
          <div className="flex justify-between text-[#466555]">
            <span>
              Pajak ({invoice.taxEnabled ? `${Number(invoice.taxRate)}%` : "0%"})
            </span>
            <span className="tabular-nums font-medium text-[#172820]">
              {formatRupiah(invoice.taxAmount)}
            </span>
          </div>
          <div className="flex justify-between pt-2 border-t border-[#DBE5DD] text-sm font-bold text-[#172820]">
            <span>Total Tagihan</span>
            <span className="text-[#00543A] tabular-nums">
              {formatRupiah(totalAmount)}
            </span>
          </div>
        </div>

        {invoice.bankAccount && (
          <div className="rounded-xl bg-[#F7FAF5] border border-[#DBE5DD] p-3 flex items-center gap-2.5 text-xs">
            <CreditCard className="w-4 h-4 text-[#00543A] shrink-0" />
            <div>
              <p className="font-bold text-[#172820]">
                {invoice.bankAccount.bankName} ·{" "}
                {invoice.bankAccount.accountNumber}
              </p>
              <p className="text-[11px] text-[#466555]">
                a.n. {invoice.bankAccount.accountHolder}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Linimasa Aktivitas Audit (SRS FR-20 & NFR-07) */}
      <section
        className="rounded-[22px] border border-white/90 p-4 backdrop-blur-md space-y-3"
        style={cardStyle}
      >
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#00543A]" />
          <h2 className="text-sm font-bold text-[#172820]">
            Linimasa Status &amp; Audit
          </h2>
        </div>

        <div className="space-y-3 pl-2 border-l-2 border-[#BCE8D1]">
          {invoice.auditLogs && invoice.auditLogs.length > 0 ? (
            invoice.auditLogs.map((log) => (
              <div key={log.id} className="relative pl-3">
                <span className="w-2.5 h-2.5 rounded-full bg-[#00543A] border-2 border-white absolute -left-[7px] top-1" />
                <p className="text-xs font-semibold text-[#172820]">
                  {log.description}
                </p>
                <p className="text-[10.5px] text-[#466555]">
                  {formatTanggal(log.createdAt)} ·{" "}
                  {new Date(log.createdAt).toLocaleTimeString("id-ID", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            ))
          ) : (
            <div className="relative pl-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[#00543A] border-2 border-white absolute -left-[7px] top-1" />
              <p className="text-xs font-semibold text-[#172820]">
                Invoice {invoice.invoiceNumber} dibuat ({invoice.status})
              </p>
              <p className="text-[10.5px] text-[#466555]">
                {formatTanggal(invoice.createdAt)}
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default function InvoiceDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="h-44 animate-pulse rounded-[22px] border border-white/90 bg-[#E5F2EA]/60 p-8 text-center text-xs font-medium text-[#466555]">
          Memuat rincian tagihan...
        </div>
      }
    >
      <InvoiceDetailContent />
    </Suspense>
  );
}
