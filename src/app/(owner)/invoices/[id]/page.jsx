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
import { buildInvoiceWhatsAppUrl } from "@/lib/whatsapp";

const cardStyle = {
  background:
    "linear-gradient(135deg, rgba(255, 255, 255, 0.74) 0%, rgba(255, 255, 255, 0.46) 52%, rgba(222, 247, 233, 0.56) 100%)",
  backdropFilter: "blur(22px) saturate(190%) contrast(1.03)",
  WebkitBackdropFilter: "blur(22px) saturate(190%) contrast(1.03)",
  border: "1px solid rgba(255, 255, 255, 0.94)",
  boxShadow:
    "inset 0 2px 1px rgba(255, 255, 255, 1), inset 0 -1px 2px rgba(0, 84, 58, 0.08), inset 1px 0 2px rgba(255, 255, 255, 0.76), 0 10px 28px -10px rgba(0, 84, 58, 0.14)",
};

const crystalInsetStyle = {
  background:
    "linear-gradient(135deg, rgba(220, 252, 231, 0.56) 0%, rgba(255, 255, 255, 0.72) 100%)",
  backdropFilter: "blur(12px) saturate(165%)",
  WebkitBackdropFilter: "blur(12px) saturate(165%)",
  border: "1px solid rgba(167, 243, 208, 0.72)",
  boxShadow:
    "inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 2px 8px -4px rgba(0, 84, 58, 0.08)",
};

const crystalPillBtnStyle = {
  background:
    "linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.58) 55%, rgba(226, 248, 236, 0.62) 100%)",
  backdropFilter: "blur(14px) saturate(175%)",
  WebkitBackdropFilter: "blur(14px) saturate(175%)",
  border: "1px solid rgba(219, 229, 221, 0.95)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 1), inset 0 -1px 0 rgba(0, 84, 58, 0.06), 0 2px 8px -2px rgba(0, 84, 58, 0.08)",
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
      <div
        className="h-44 animate-pulse rounded-[22px] p-8 text-center text-xs font-medium text-[#505E56]"
        style={cardStyle}
      >
        Memuat rincian tagihan...
      </div>
    );
  }

  if (loadError || !invoice) {
    return (
      <div
        className="rounded-[22px] p-6 text-center space-y-3"
        style={cardStyle}
      >
        <p className="text-sm font-bold text-rose-700">
          {loadError || "Invoice tidak ditemukan"}
        </p>
        <Link
          href="/invoices"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-[#151D19] transition-transform active:translate-y-[1px]"
          style={crystalPillBtnStyle}
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#00543A]" />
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
  const isPayDisabled = invoice.status === "VOID" || remainingAmount <= 0;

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
      {/* Top Invoice Summary Card (Clean Glass Crystal) */}
      <section
        className="rounded-[22px] p-4 text-[#151D19] space-y-3.5"
        style={cardStyle}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/invoices"
              aria-label="Kembali ke daftar invoice"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#151D19] shrink-0 transition-transform active:translate-y-[1px]"
              style={crystalPillBtnStyle}
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-[15px] font-bold tracking-tight text-[#151D19] tabular-nums truncate">
                  {invoice.invoiceNumber}
                </h1>
                <StatusBadge status={invoice.status} size="sm" />
              </div>
              <p className="text-xs text-[#505E56] truncate mt-0.5">
                {clientLabel}
              </p>
            </div>
          </div>

          <a
            href={`/api/invoices/${invoice.id}/pdf`}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[34px] px-3 rounded-full text-[11px] font-semibold text-[#151D19] flex items-center gap-1 shrink-0 transition-transform active:translate-y-[1px]"
            style={crystalPillBtnStyle}
          >
            <FileDown className="w-3.5 h-3.5 text-[#00543A]" />
            <span>PDF</span>
          </a>
        </div>

        {/* 3-Column Financial Totals */}
        <div className="rounded-2xl bg-white/65 border border-[#DBE5DD]/80 px-2 py-3 grid grid-cols-3 divide-x divide-[#DBE5DD] text-center">
          <div className="px-1 flex flex-col gap-0.5">
            <span className="text-[10px] text-[#505E56] uppercase font-semibold tracking-wider block">
              TOTAL
            </span>
            <span className="text-xs sm:text-sm font-bold text-[#151D19] tabular-nums">
              {formatRupiah(totalAmount)}
            </span>
          </div>
          <div className="px-1 flex flex-col gap-0.5">
            <span className="text-[10px] text-[#505E56] uppercase font-semibold tracking-wider block">
              TERBAYAR
            </span>
            <span className="text-xs sm:text-sm font-bold text-[#00543A] tabular-nums">
              {formatRupiah(paidAmount)}
            </span>
          </div>
          <div className="px-1 flex flex-col gap-0.5">
            <span className="text-[10px] text-[#505E56] uppercase font-semibold tracking-wider block">
              SISA
            </span>
            <span className="text-xs sm:text-sm font-bold text-[#151D19] tabular-nums">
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

      {/* Kirim & Bagikan Tagihan Card */}
      <section className="rounded-[22px] p-4 space-y-3" style={cardStyle}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#00543A]">
            Kirim &amp; Bagikan Tagihan
          </h2>
          <Link
            href={`/i/${invoice.publicToken}`}
            target="_blank"
            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#00543A] hover:underline shrink-0"
          >
            <span>Portal Klien</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {waPhone && (
            <a
              href={
                buildInvoiceWhatsAppUrl({
                  phone: waPhone,
                  clientName: invoice.client?.name || clientLabel,
                  tenantName: invoice.tenant?.name || "",
                  invoiceNumber: invoice.invoiceNumber,
                  invoiceMode: invoice.invoiceMode,
                  status: invoice.status,
                  totalAmount,
                  paidAmount,
                  dueDate: invoice.dueDate,
                  publicUrl,
                  projectName: invoice.projectName,
                  contractTotal: invoice.contractTotal,
                  items: invoice.items,
                }) || "#"
              }
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                if (invoice.status === "DRAFT") handleStatusChange("SENT");
              }}
              className="min-h-[44px] rounded-full px-3 py-2 text-xs font-semibold text-[#151D19] flex items-center justify-center gap-1.5 transition-transform active:translate-y-[1px]"
              style={crystalPillBtnStyle}
            >
              <MessageCircle className="w-4 h-4 text-[#00543A] shrink-0" />
              <span>Kirim WhatsApp</span>
            </a>
          )}

          <button
            type="button"
            disabled={isSendingEmail}
            onClick={handleSendEmail}
            className="min-h-[44px] rounded-full px-3 py-2 text-xs font-semibold text-[#151D19] flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed transition-transform active:translate-y-[1px]"
            style={crystalPillBtnStyle}
          >
            <Mail className="w-4 h-4 text-[#00543A] shrink-0" />
            <span>{isSendingEmail ? "Mengirim..." : "Kirim Email + PDF"}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="min-h-[44px] rounded-full px-3 py-2 text-xs font-semibold text-[#151D19] flex items-center justify-center gap-1.5 cursor-pointer transition-transform active:translate-y-[1px]"
            style={crystalPillBtnStyle}
          >
            {copied ? (
              <Check className="w-4 h-4 text-[#00543A] shrink-0" />
            ) : (
              <Copy className="w-4 h-4 text-[#00543A] shrink-0" />
            )}
            <span>{copied ? "Tersalin" : "Salin Tautan"}</span>
          </button>

          {invoice.status === "PAID" || invoice.status === "PARTIAL" ? (
            <Link
              href={`/invoices/${invoice.id}/receipt`}
              className="min-h-[44px] rounded-full px-3 py-2 text-xs font-semibold text-[#151D19] flex items-center justify-center gap-1.5 transition-transform active:translate-y-[1px]"
              style={crystalPillBtnStyle}
            >
              <Receipt className="w-4 h-4 text-[#00543A] shrink-0" />
              <span>Lihat Kuitansi</span>
            </Link>
          ) : (
            <Link
              href={
                invoice.status === "PENDING_VERIFICATION"
                  ? "/payments"
                  : `/payments?tab=manual&invoiceId=${encodeURIComponent(invoice.id)}`
              }
              aria-disabled={isPayDisabled}
              tabIndex={isPayDisabled ? -1 : undefined}
              className={`min-h-[44px] rounded-full px-3 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 transition-transform active:translate-y-[1px] ${
                isPayDisabled
                  ? "pointer-events-none opacity-60 cursor-not-allowed text-[#151D19]/55"
                  : "text-[#151D19]"
              }`}
              style={crystalPillBtnStyle}
            >
              <PlusCircle
                className={`w-4 h-4 shrink-0 ${
                  isPayDisabled ? "text-[#00543A]/60" : "text-[#00543A]"
                }`}
              />
              <span>
                {invoice.status === "PENDING_VERIFICATION"
                  ? "Lihat Pembayaran"
                  : "Catat Bayar"}
              </span>
            </Link>
          )}
        </div>

        {invoice.status !== "PAID" && invoice.status !== "VOID" && (
          <div className="flex items-center gap-2 pt-2.5 border-t border-[#E1EAE4]">
            {invoice.status === "DRAFT" && (
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => handleStatusChange("SENT")}
                className="flex-1 min-h-[38px] rounded-full border border-[#BCE8D1] bg-[#ECFDF5]/90 text-[#00543A] hover:bg-[#D1FAE5] text-xs font-bold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Tandai Terkirim (SENT)</span>
              </button>
            )}
            <button
              type="button"
              disabled={isUpdatingStatus}
              onClick={() => handleStatusChange("VOID")}
              className="flex-1 min-h-[38px] rounded-full border border-rose-200 bg-rose-50/90 text-rose-700 hover:bg-rose-100 text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50 transition-colors"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Batalkan Invoice (VOID)</span>
            </button>
          </div>
        )}
      </section>

      {/* Rincian Tagihan Card */}
      <section className="rounded-[22px] p-4 space-y-3" style={cardStyle}>
        <div className="flex items-baseline justify-between gap-2 flex-wrap">
          <h2 className="text-sm font-bold text-[#151D19]">Rincian Tagihan</h2>
          <span className="text-[11px] text-[#505E56] tabular-nums">
            Terbit {formatTanggalPendek(invoice.issueDate)} · Tempo{" "}
            {formatTanggalPendek(invoice.dueDate)}
          </span>
        </div>

        {invoice.projectName && (
          <div
            className="rounded-full px-4 py-2 text-xs font-semibold text-[#00543A] tabular-nums"
            style={crystalInsetStyle}
          >
            Proyek: {invoice.projectName}
            {invoice.contractTotal
              ? ` (Nilai Kontrak: ${formatRupiah(invoice.contractTotal)})`
              : ""}
          </div>
        )}

        <div className="divide-y divide-[#E1EAE4]">
          {invoice.items?.map((item) => (
            <div
              key={item.id}
              className="py-2.5 flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#151D19]">{item.title}</p>
                {item.description && (
                  <p className="text-[11px] text-[#505E56] mt-0.5">
                    {item.description}
                  </p>
                )}
                <p className="text-[11px] text-[#505E56] tabular-nums mt-0.5">
                  {Number(item.quantity)} {item.unit} ×{" "}
                  {formatRupiah(item.unitPrice)}
                  {Number(item.discountPercent) > 0
                    ? ` (-${Number(item.discountPercent)}%)`
                    : ""}
                </p>
              </div>
              <p className="text-sm font-bold text-[#151D19] tabular-nums shrink-0">
                {formatRupiah(item.amount)}
              </p>
            </div>
          ))}
        </div>

        <div className="pt-2.5 border-t border-[#DBE5DD] space-y-1.5 text-xs">
          <div className="flex justify-between text-[#505E56]">
            <span>Subtotal</span>
            <span className="tabular-nums font-medium text-[#151D19]">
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
          <div className="flex justify-between text-[#505E56]">
            <span className="tabular-nums">
              Pajak ({invoice.taxEnabled ? `${Number(invoice.taxRate)}%` : "0%"}
              )
            </span>
            <span className="tabular-nums font-medium text-[#151D19]">
              {formatRupiah(invoice.taxAmount)}
            </span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-[#DBE5DD]/70">
            <span className="text-sm font-bold text-[#151D19]">
              Total Tagihan
            </span>
            <span className="text-base font-bold text-[#00543A] tabular-nums">
              {formatRupiah(totalAmount)}
            </span>
          </div>
        </div>

        {invoice.bankAccount && (
          <div
            className="rounded-2xl p-3 flex items-center gap-2.5 text-xs"
            style={crystalInsetStyle}
          >
            <CreditCard className="w-4 h-4 text-[#00543A] shrink-0" />
            <div>
              <p className="font-bold text-[#151D19]">
                {invoice.bankAccount.bankName} ·{" "}
                {invoice.bankAccount.accountNumber}
              </p>
              <p className="text-[11px] text-[#505E56]">
                a.n. {invoice.bankAccount.accountHolder}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Linimasa Status & Audit Card */}
      <section className="rounded-[22px] p-4 space-y-3" style={cardStyle}>
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#00543A]" />
          <h2 className="text-sm font-bold text-[#151D19]">
            Linimasa Status &amp; Audit
          </h2>
        </div>

        <ol className="relative flex flex-col gap-3 pl-5">
          <span
            aria-hidden="true"
            className="absolute left-1 top-2 bottom-2 w-px bg-[#DBE5DD]"
          />

          {invoice.auditLogs && invoice.auditLogs.length > 0 ? (
            invoice.auditLogs.map((log, index) => {
              const isLast = index === invoice.auditLogs.length - 1;
              const isCancelledLog =
                log.description?.includes("CANCELLED") ||
                log.description?.includes("VOID");
              return (
                <li key={log.id} className="relative flex flex-col gap-0.5">
                  <span
                    aria-hidden="true"
                    className={`absolute -left-5 top-1.5 w-2.5 h-2.5 rounded-full ring-4 ring-white/80 ${
                      isLast && isCancelledLog ? "bg-[#4E5A53]" : "bg-[#00543A]"
                    }`}
                  />
                  <p className="text-xs font-semibold text-[#151D19]">
                    {log.description}
                  </p>
                  <p className="text-[11px] text-[#505E56] tabular-nums">
                    {formatTanggal(log.createdAt)} ·{" "}
                    {new Date(log.createdAt).toLocaleTimeString("id-ID", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </li>
              );
            })
          ) : (
            <li className="relative flex flex-col gap-0.5">
              <span
                aria-hidden="true"
                className="absolute -left-5 top-1.5 w-2.5 h-2.5 rounded-full bg-[#00543A] ring-4 ring-white/80"
              />
              <p className="text-xs font-semibold text-[#151D19]">
                Invoice {invoice.invoiceNumber} dibuat ({invoice.status})
              </p>
              <p className="text-[11px] text-[#505E56] tabular-nums">
                {formatTanggal(invoice.createdAt)}
              </p>
            </li>
          )}
        </ol>
      </section>
    </div>
  );
}

export default function InvoiceDetailPage() {
  return (
    <Suspense
      fallback={
        <div
          className="h-44 animate-pulse rounded-[22px] p-8 text-center text-xs font-medium text-[#505E56]"
          style={cardStyle}
        >
          Memuat rincian tagihan...
        </div>
      }
    >
      <InvoiceDetailContent />
    </Suspense>
  );
}
