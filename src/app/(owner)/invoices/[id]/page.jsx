// src/app/(owner)/invoices/[id]/page.jsx
"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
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
  X,
  XCircle,
} from "lucide-react";
import { InvoiceApi } from "@/lib/api";
import { StatusBadge } from "@/components/ui/Badge";
import { formatRupiah, formatTanggal, formatTanggalPendek } from "@/lib/format";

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

  // Modal catat bayar manual (FR-30)
  const [showManualModal, setShowManualModal] = useState(false);
  const [manualAmount, setManualAmount] = useState("");
  const [manualDate, setManualDate] = useState("");
  const [manualBank, setManualBank] = useState("Transfer Bank / Tunai");
  const [manualSender, setManualSender] = useState("");
  const [manualNotes, setManualNotes] = useState("");
  const [isSavingManual, setIsSavingManual] = useState(false);

  const applyInvoiceData = useCallback((data) => {
    setInvoice(data);
    const remaining = Math.max(
      0,
      (Number(data.totalAmount) || 0) - (Number(data.paidAmount) || 0),
    );
    setManualAmount(String(remaining));
    setManualDate(new Date().toISOString().slice(0, 10));
    setManualSender(data.client?.name || "");
    setLoadError(null);
  }, []);

  const loadInvoice = useCallback(async () => {
    if (!id) return;
    try {
      const data = await InvoiceApi.get(id);
      applyInvoiceData(data);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Invoice tidak ditemukan.");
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
          setLoadError(err instanceof Error ? err.message : "Invoice tidak ditemukan.");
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
      <div className="rounded-2xl bg-white border border-slate-200/70 p-8 text-center text-xs text-slate-500">
        Memuat rincian tagihan...
      </div>
    );
  }

  if (loadError || !invoice) {
    return (
      <div className="rounded-2xl bg-white border border-rose-200 p-6 text-center space-y-3">
        <p className="text-sm font-bold text-rose-700">
          {loadError || "Invoice tidak ditemukan"}
        </p>
        <Link
          href="/invoices"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-100 text-xs font-bold text-slate-700"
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
  const clientLabel = invoice.client?.companyName || invoice.client?.name || "Klien";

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

  async function handleRecordManualPayment(e) {
    e.preventDefault();
    const amountNum = Number(manualAmount);
    const remaining = Math.max(0, remainingAmount);
    if (!Number.isFinite(amountNum) || amountNum <= 0 || amountNum > remaining) {
      setActionNotice({
        type: "error",
        text: `Nominal harus lebih dari 0 dan tidak melebihi sisa tagihan ${formatRupiah(remaining)}.`,
      });
      return;
    }

    setIsSavingManual(true);
    setActionNotice(null);
    try {
      await InvoiceApi.recordManualPayment(invoice.id, {
        amount: amountNum,
        paymentDate: manualDate,
        senderBankName: manualBank,
        senderAccountName: manualSender,
        notes: manualNotes,
        settlementType: amountNum >= remainingAmount ? "PAID" : "PARTIAL",
      });
      setShowManualModal(false);
      setActionNotice({
        type: "success",
        text: `Pembayaran manual ${formatRupiah(amountNum)} berhasil dicatat.`,
      });
      await loadInvoice();
    } catch (err) {
      setActionNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal mencatat pembayaran.",
      });
    } finally {
      setIsSavingManual(false);
    }
  }

  return (
    <div className="flex flex-col w-full gap-4 pb-6">
      {/* Header Navy */}
      <section className="-mx-4 -mt-3 rounded-b-[24px] bg-[#0a2540] px-4 pt-2 pb-5 text-white space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/invoices"
              className="w-8 h-8 rounded-full bg-white/12 flex items-center justify-center text-white hover:bg-white/20 shrink-0"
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
              <p className="text-[11px] text-sky-100/75 truncate">
                {clientLabel}
              </p>
            </div>
          </div>

          <a
            href={`/api/invoices/${invoice.id}/pdf`}
            target="_blank"
            rel="noopener noreferrer"
            className="h-8 px-3 rounded-full bg-white/12 hover:bg-white/20 border border-white/15 text-[11px] font-semibold text-white flex items-center gap-1 shrink-0"
          >
            <FileDown className="w-3.5 h-3.5 text-[#00AEF0]" />
            <span>PDF</span>
          </a>
        </div>

        {/* Ringkasan Saldo Invoice */}
        <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-xl p-3.5 grid grid-cols-3 gap-2 text-center">
          <div>
            <span className="text-[10px] text-sky-100/70 uppercase block">Total</span>
            <span className="text-xs sm:text-sm font-bold text-white tabular-nums">
              {formatRupiah(totalAmount)}
            </span>
          </div>
          <div className="border-x border-white/15">
            <span className="text-[10px] text-sky-100/70 uppercase block">Terbayar</span>
            <span className="text-xs sm:text-sm font-bold text-emerald-300 tabular-nums">
              {formatRupiah(paidAmount)}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-sky-100/70 uppercase block">Sisa</span>
            <span className="text-xs sm:text-sm font-bold text-amber-300 tabular-nums">
              {formatRupiah(remainingAmount)}
            </span>
          </div>
        </div>
      </section>

      {actionNotice && (
        <div
          className={`rounded-2xl border px-3.5 py-2.5 text-xs font-medium ${
            actionNotice.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {actionNotice.text}
        </div>
      )}

      {/* Banner Verifikasi Bukti Jika Pending */}
      {invoice.status === "PENDING_VERIFICATION" && (
        <Link
          href={`/invoices/${invoice.id}/verify`}
          className="rounded-2xl bg-amber-50 border border-amber-300 p-4 flex items-center justify-between gap-3 shadow-xs hover:bg-amber-100/70 transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
              <ImageIcon className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-amber-950">
                Ada Bukti Transfer Menunggu Verifikasi
              </p>
              <p className="text-[11px] text-amber-800">
                Ketuk untuk melihat foto struk dari MinIO &amp; rekonsiliasi
              </p>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-full bg-amber-600 text-white text-[11px] font-bold shrink-0">
            Cek Bukti
          </span>
        </Link>
      )}

      {/* Aksi Pengiriman (Siklus 2) */}
      <section className="rounded-2xl bg-white border border-slate-200/70 p-4 shadow-[0_4px_20px_rgba(0,101,141,0.05)] space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Kirim &amp; Bagikan Tagihan
          </h2>
          <Link
            href={`/i/${invoice.publicToken}`}
            target="_blank"
            className="text-[11px] font-bold text-[#00AEF0] flex items-center gap-1 hover:underline"
          >
            <span>Portal Klien</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2">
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
              className="h-10 rounded-xl bg-[#25d366] hover:opacity-95 text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Kirim WhatsApp</span>
            </a>
          )}

          <button
            type="button"
            disabled={isSendingEmail}
            onClick={handleSendEmail}
            className="h-10 rounded-xl bg-[#00AEF0] hover:bg-[#0090cc] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Mail className="w-4 h-4" />
            <span>{isSendingEmail ? "Mengirim..." : "Kirim Email + PDF"}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="h-10 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? "Tautan Disalin" : "Salin Tautan"}</span>
          </button>

          {invoice.status === "PAID" || invoice.status === "PARTIAL" ? (
            <Link
              href={`/invoices/${invoice.id}/receipt`}
              className="h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Receipt className="w-4 h-4" />
              <span>Lihat Kuitansi</span>
            </Link>
          ) : (
            <button
              type="button"
              disabled={invoice.status === "VOID" || remainingAmount <= 0}
              onClick={() => setShowManualModal(true)}
              className="h-10 rounded-xl bg-sky-50 border border-sky-200 text-[#00658D] hover:bg-sky-100 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Catat Bayar</span>
            </button>
          )}
        </div>

        {invoice.status !== "PAID" && invoice.status !== "VOID" && (
          <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
            {invoice.status === "DRAFT" && (
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => handleStatusChange("SENT")}
                className="flex-1 h-9 rounded-xl border border-sky-200 bg-sky-50 text-[#00658D] text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Tandai Terkirim (SENT)</span>
              </button>
            )}
            <button
              type="button"
              disabled={isUpdatingStatus}
              onClick={() => handleStatusChange("VOID")}
              className="flex-1 h-9 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Batalkan Invoice (VOID)</span>
            </button>
          </div>
        )}
      </section>

      {/* Rincian Item */}
      <section className="rounded-2xl bg-white border border-slate-200/70 p-4 shadow-[0_4px_20px_rgba(0,101,141,0.05)] space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#111C2D]">Rincian Tagihan</h2>
          <span className="text-[11px] text-slate-500">
            Terbit {formatTanggalPendek(invoice.issueDate)} · Tempo{" "}
            {formatTanggalPendek(invoice.dueDate)}
          </span>
        </div>

        {invoice.projectName && (
          <div className="rounded-xl bg-sky-50/70 border border-sky-100 px-3 py-2 text-xs text-[#00658D] font-semibold">
            Proyek: {invoice.projectName}
            {invoice.contractTotal
              ? ` (Nilai Kontrak: ${formatRupiah(invoice.contractTotal)})`
              : ""}
          </div>
        )}

        <div className="divide-y divide-slate-100">
          {invoice.items?.map((item) => (
            <div key={item.id} className="py-2.5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#111C2D]">{item.title}</p>
                {item.description && (
                  <p className="text-[11px] text-slate-500 mt-0.5">{item.description}</p>
                )}
                <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                  {Number(item.quantity)} {item.unit} × {formatRupiah(item.unitPrice)}
                  {Number(item.discountPercent) > 0
                    ? ` (-${Number(item.discountPercent)}%)`
                    : ""}
                </p>
              </div>
              <p className="text-xs font-bold text-[#111C2D] tabular-nums shrink-0">
                {formatRupiah(item.amount)}
              </p>
            </div>
          ))}
        </div>

        <div className="pt-2.5 border-t border-slate-200 space-y-1 text-xs">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span className="tabular-nums font-medium">{formatRupiah(invoice.subtotal)}</span>
          </div>
          {Number(invoice.discountAmount) > 0 && (
            <div className="flex justify-between text-rose-600">
              <span>Diskon</span>
              <span className="tabular-nums">− {formatRupiah(invoice.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between text-slate-600">
            <span>Pajak ({invoice.taxEnabled ? `${Number(invoice.taxRate)}%` : "0%"})</span>
            <span className="tabular-nums font-medium">{formatRupiah(invoice.taxAmount)}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-100 text-sm font-bold text-[#111C2D]">
            <span>Total Tagihan</span>
            <span className="text-[#00658D] tabular-nums">{formatRupiah(totalAmount)}</span>
          </div>
        </div>

        {invoice.bankAccount && (
          <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3 flex items-center gap-2.5 text-xs">
            <CreditCard className="w-4 h-4 text-[#00658D] shrink-0" />
            <div>
              <p className="font-bold text-[#111C2D]">
                {invoice.bankAccount.bankName} · {invoice.bankAccount.accountNumber}
              </p>
              <p className="text-[11px] text-slate-500">
                a.n. {invoice.bankAccount.accountHolder}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Linimasa Aktivitas Audit (SRS FR-20 & NFR-07) */}
      <section className="rounded-2xl bg-white border border-slate-200/70 p-4 shadow-[0_4px_20px_rgba(0,101,141,0.05)] space-y-3">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#00658D]" />
          <h2 className="text-sm font-bold text-[#111C2D]">
            Linimasa Status &amp; Audit
          </h2>
        </div>

        <div className="space-y-3 pl-2 border-l-2 border-sky-200">
          {invoice.auditLogs && invoice.auditLogs.length > 0 ? (
            invoice.auditLogs.map((log) => (
              <div key={log.id} className="relative pl-3">
                <span className="w-2.5 h-2.5 rounded-full bg-[#00AEF0] border-2 border-white absolute -left-[7px] top-1" />
                <p className="text-xs font-semibold text-[#111C2D]">
                  {log.description}
                </p>
                <p className="text-[10.5px] text-slate-400">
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
              <span className="w-2.5 h-2.5 rounded-full bg-[#00AEF0] border-2 border-white absolute -left-[7px] top-1" />
              <p className="text-xs font-semibold text-[#111C2D]">
                Invoice {invoice.invoiceNumber} dibuat ({invoice.status})
              </p>
              <p className="text-[10.5px] text-slate-400">
                {formatTanggal(invoice.createdAt)}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Modal Catat Pembayaran Manual (FR-30) */}
      {showManualModal && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowManualModal(false)}
        >
          <div
            className="w-full max-w-[480px] bg-white rounded-t-3xl p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#111C2D]">
                Catat Pembayaran Manual
              </h3>
              <button
                type="button"
                onClick={() => setShowManualModal(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRecordManualPayment} className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-slate-600 uppercase block mb-1">
                  Nominal Diterima (Rp)
                </label>
                <input
                  type="number"
                  min="0.01"
                  max={remainingAmount}
                  step="0.01"
                  required
                  value={manualAmount}
                  onChange={(e) => setManualAmount(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-bold text-[#111C2D] outline-none focus:border-[#00AEF0]"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Sisa tagihan: {formatRupiah(remainingAmount)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 uppercase block mb-1">
                    Tanggal Bayar
                  </label>
                  <input
                    type="date"
                    required
                    value={manualDate}
                    onChange={(e) => setManualDate(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#00AEF0]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 uppercase block mb-1">
                    Metode / Bank
                  </label>
                  <input
                    type="text"
                    value={manualBank}
                    onChange={(e) => setManualBank(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#00AEF0]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 uppercase block mb-1">
                  Nama Pengirim / Keterangan
                </label>
                <input
                  type="text"
                  value={manualSender}
                  onChange={(e) => setManualSender(e.target.value)}
                  placeholder="Nama pengirim atau catatan"
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#00AEF0]"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 uppercase block mb-1">
                  Catatan Tambahan
                </label>
                <input
                  type="text"
                  value={manualNotes}
                  onChange={(e) => setManualNotes(e.target.value)}
                  placeholder="Cth: Bayar DP termin 1 via transfer BCA"
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#00AEF0]"
                />
              </div>

              <button
                type="submit"
                disabled={isSavingManual}
                className="w-full h-11 rounded-xl bg-gradient-to-r from-[#00AEF0] to-[#00658D] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isSavingManual ? "Menyimpan..." : "Simpan Pembayaran"}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function InvoiceDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl bg-white border border-slate-200/70 p-8 text-center text-xs text-slate-500">
          Memuat rincian tagihan...
        </div>
      }
    >
      <InvoiceDetailContent />
    </Suspense>
  );
}
