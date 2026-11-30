"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Share2,
  Send,
  Copy,
  ExternalLink,
  Check,
  CheckCircle2,
  Clock,
  Building2,
  CreditCard,
  FileDown,
  AlertCircle,
  Eye,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { formatRupiah, formatTanggal, formatTanggalPendek } from "@/lib/format";

// Mock Invoice data (representing what Prisma returns for /dashboard/invoices/[id])
const mockInvoice = {
  id: "1",
  invoiceNumber: "INV/2026/11/012",
  publicToken: "a4f89d30-b19e-4e6a-93f5-7c3902f8319e",
  status: "SENT",
  invoiceMode: "service",
  issueDate: "2026-11-20",
  dueDate: "2026-11-30",
  subtotal: 4500000,
  taxEnabled: false,
  taxRate: 0,
  taxAmount: 0,
  discountAmount: 0,
  totalAmount: 4500000,
  paidAmount: 0,
  client: {
    name: "Ahmad Fauzi",
    companyName: "Studio Kreatif Bali",
    email: "ahmad@studiokreatif.id",
    phone: "6281234567890",
    address: "Jl. Sunset Road No. 88, Kuta, Bali",
  },
  bankAccount: {
    bankName: "Bank Central Asia (BCA)",
    accountNumber: "8410294821",
    accountHolder: "PT Microdata Indonesia",
  },
  items: [
    {
      id: "it-1",
      title: "Desain UI/UX & High-Fidelity Prototype",
      description: "Pengerjaan 12 Halaman User Flow Mobile & Desktop",
      quantity: 1,
      unit: "paket",
      unitPrice: 4500000,
      amount: 4500000,
    },
  ],
  payments: [
    // no payment verified yet
  ],
  timeline: [
    { event: "Invoice dibuat sebagai DRAFT", time: "20 Nov 2026, 14:00" },
    { event: "Status diperbarui menjadi SENT (Terkirim)", time: "20 Nov 2026, 14:05" },
  ],
};

function InvoiceDetailContent() {
  const params = useParams();
  const id = params?.id as string;

  const [invoice, setInvoice] = useState(mockInvoice);
  const [copied, setCopied] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailStatusMsg, setEmailStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/invoices/${id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setInvoice({
            ...data,
            subtotal: Number(data.subtotal),
            totalAmount: Number(data.totalAmount),
            paidAmount: Number(data.paidAmount),
            taxAmount: Number(data.taxAmount),
            discountAmount: Number(data.discountAmount),
            issueDate: data.issueDate?.slice(0, 10),
            dueDate: data.dueDate?.slice(0, 10),
            client: {
              name: data.client?.name || "Klien",
              companyName: data.client?.companyName || "",
              email: data.client?.email || "",
              phone: data.client?.phone || "",
              address: data.client?.address || "",
            },
            bankAccount: {
              bankName: data.bankAccount?.bankName || "Bank Central Asia (BCA)",
              accountNumber: data.bankAccount?.accountNumber || "8410294821",
              accountHolder: data.bankAccount?.accountHolder || "PT Microdata Indonesia",
            },
            items: data.items?.map((it: any) => ({
              id: it.id,
              title: it.title,
              description: it.description,
              quantity: Number(it.quantity),
              unit: it.unit,
              unitPrice: Number(it.unitPrice),
              amount: Number(it.amount),
            })) || [],
            payments: data.payments || [],
            timeline: [
              { event: "Invoice dibuat", time: data.createdAt?.slice(0, 10) || "20 Nov 2026" },
              ...(data.viewedAt ? [{ event: "Klien membuka portal tagihan (VIEWED)", time: data.viewedAt?.slice(0, 10) }] : []),
            ],
          });
        }
      })
      .catch(() => {});
  }, [id]);

  // Siklus 2 (FR-15 & FR-16): Buat URL wa.me resmi dan Tautan Publik Klien
  const publicUrl = typeof window !== "undefined"
    ? `${window.location.origin}/i/${invoice.publicToken}`
    : `https://invoiceku.id/i/${invoice.publicToken}`;

  const whatsappMessage = encodeURIComponent(
    `Halo ${invoice.client.name} (${invoice.client.companyName || "Pelanggan"}),\n\n` +
    `Berikut adalah rincian tagihan resmi *${invoice.invoiceNumber}* sebesar *${formatRupiah(invoice.totalAmount)}* dengan jatuh tempo *${formatTanggalPendek(invoice.dueDate)}*.\n\n` +
    `Anda dapat melihat rincian lengkap dan konfirmasi pembayaran melalui tautan portal resmi berikut:\n${publicUrl}\n\n` +
    `Terima kasih atas kerja samanya.\nSalam hangat,\n*InvoiceKu*`
  );

  const whatsappUrl = `https://wa.me/${invoice.client.phone.replace(/^0/, "62")}?text=${whatsappMessage}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleWhatsAppClick = async () => {
    if (invoice.status === "DRAFT") {
      try {
        await fetch(`/api/invoices/${id}/status`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "SENT" }),
        });
        setInvoice((prev) => ({ ...prev, status: "SENT" }));
      } catch {}
    }
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  const handleSendEmail = async () => {
    setIsSendingEmail(true);
    setEmailStatusMsg(null);

    try {
      const res = await fetch(`/api/invoices/${id}/send-email`, {
        method: "POST",
      });

      const data = await res.json();

      if (res.ok) {
        setEmailStatusMsg({
          type: "success",
          text: data.message || `Tagihan berhasil dikirim ke ${invoice.client.email}`,
        });
        setInvoice((prev) => ({
          ...prev,
          status: prev.status === "DRAFT" ? "SENT" : prev.status,
          timeline: [
            ...prev.timeline,
            {
              event: `Email resmi terkirim ke ${invoice.client.email}`,
              time: "Baru saja",
            },
          ],
        }));
      } else {
        setEmailStatusMsg({
          type: "error",
          text: data.message || "Gagal mengirim email tagihan.",
        });
      }
    } catch {
      setEmailStatusMsg({
        type: "error",
        text: "Terjadi kesalahan jaringan saat mengirim email.",
      });
    } finally {
      setIsSendingEmail(false);
      setTimeout(() => setEmailStatusMsg(null), 6000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-24 px-4 pt-6 animate-slide-up">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/invoices"
            className="w-10 h-10 rounded-xl bg-white border border-[var(--color-border)] flex items-center justify-center text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-sunken)] active:scale-95 transition-transform"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display font-extrabold text-xl md:text-2xl text-[var(--color-ink)]">
                {invoice.invoiceNumber}
              </h1>
              <StatusBadge status={invoice.status} />
            </div>
            <p className="text-xs text-[var(--color-ink-faint)]">
              Klien: {invoice.client.companyName || invoice.client.name}
            </p>
          </div>
        </div>

        {/* Action Buttons (Download PDF & Preview Public Portal) */}
        <div className="flex items-center gap-2">
          <Link
            href={`/i/${invoice.publicToken}`}
            target="_blank"
            className="flex items-center gap-1.5 h-10 px-3.5 bg-white border border-[var(--color-border)] rounded-xl text-xs font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-sunken)] active:scale-95 transition-all"
          >
            <Eye size={14} />
            Pratinjau Klien
          </Link>
          <Button variant="outline" size="sm" onClick={() => alert("Men-download berkas PDF resmi Invoice...")}>
            <FileDown size={14} />
            Unduh PDF
          </Button>
        </div>
      </div>

      {/* Siklus 2: Send Invoice Actions Card (Kitabisa-style action sheet) */}
      <div className="bg-gradient-to-r from-sky-50 via-white to-blue-50 rounded-2xl border border-sky-200 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[var(--color-brand)] font-bold text-sm">
            <Share2 size={18} />
            Siklus 2: Saluran Pengiriman Tagihan Resmi
          </div>
          <span className="text-[11px] text-[var(--color-brand-dark)] bg-sky-100 font-medium px-2.5 py-0.5 rounded-full">
            Terkirim via WhatsApp & Tautan
          </span>
        </div>

        <p className="text-xs text-[var(--color-ink-muted)] leading-relaxed">
          Bagikan invoice langsung ke nomor WhatsApp pelanggan menggunakan URL Scheme resmi, atau salin tautan unik publik tanpa perlu login.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          {/* WhatsApp Button (wa.me scheme) */}
          <button
            type="button"
            onClick={handleWhatsAppClick}
            className="flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-all shadow-sm active:scale-95"
          >
            <Send size={15} />
            Kirim WhatsApp
          </button>

          {/* Copy Public Link Button */}
          <button
            type="button"
            onClick={handleCopyLink}
            className="flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-white border border-[var(--color-border-strong)] hover:border-[var(--color-brand)] text-[var(--color-ink)] font-semibold text-xs transition-all active:scale-95"
          >
            {copied ? <Check size={15} className="text-emerald-600" /> : <Copy size={15} />}
            {copied ? "Tautan Disalin ke Papan Klip!" : "Salin Tautan Publik"}
          </button>

          {/* Real Email Dispatch */}
          <button
            type="button"
            disabled={isSendingEmail}
            onClick={handleSendEmail}
            className="flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-white border border-[var(--color-border-strong)] hover:border-blue-500 text-[var(--color-ink)] font-semibold text-xs transition-all active:scale-95 disabled:opacity-50"
          >
            {isSendingEmail ? (
              <span className="animate-spin text-blue-600">⏳</span>
            ) : (
              <ExternalLink size={15} className="text-blue-600" />
            )}
            {isSendingEmail ? "Mengirim Email..." : "Kirim Email Resmi"}
          </button>
        </div>

        {emailStatusMsg && (
          <div
            className={`p-3 rounded-xl text-xs flex items-center gap-2 animate-slide-up ${
              emailStatusMsg.type === "success"
                ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                : "bg-red-50 border border-red-200 text-red-800"
            }`}
          >
            {emailStatusMsg.type === "success" ? (
              <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle size={15} className="text-red-600 shrink-0" />
            )}
            <span>{emailStatusMsg.text}</span>
          </div>
        )}
      </div>

      {/* Main 2-column Grid (Detail Faktur & Info Klien) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): Invoice Items & Calculation */}
        <div className="md:col-span-2 space-y-6">
          {/* Items Card */}
          <div className="bg-white rounded-2xl border border-[var(--color-border)] shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--color-border)] flex items-center justify-between bg-[var(--color-surface-raised)]">
              <span className="font-display font-bold text-sm text-[var(--color-ink)]">
                Daftar Item & Layanan
              </span>
              <span className="text-xs text-[var(--color-ink-faint)]">
                Mode: Jasa (Service)
              </span>
            </div>

            <div className="p-5 space-y-4">
              {invoice.items.map((item, idx) => (
                <div key={item.id} className="flex justify-between items-start gap-4 pb-4 border-b border-[var(--color-border)] last:border-0 last:pb-0">
                  <div className="space-y-1">
                    <p className="font-semibold text-sm text-[var(--color-ink)]">{item.title}</p>
                    <p className="text-xs text-[var(--color-ink-muted)]">{item.description}</p>
                    <p className="text-xs text-[var(--color-ink-faint)] font-mono">
                      {item.quantity} {item.unit} × {formatRupiah(item.unitPrice)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-display font-bold text-sm text-[var(--color-ink)]">
                      {formatRupiah(item.amount)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Calculations Breakdown */}
            <div className="p-5 bg-[var(--color-surface-raised)] border-t border-[var(--color-border)] space-y-2 text-xs">
              <div className="flex justify-between text-[var(--color-ink-muted)]">
                <span>Subtotal</span>
                <span className="font-mono">{formatRupiah(invoice.subtotal)}</span>
              </div>
              <div className="flex justify-between text-[var(--color-ink-muted)]">
                <span>Pajak Transaksi (Non-PKP 0%)</span>
                <span className="font-mono">{formatRupiah(invoice.taxAmount)}</span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-[var(--color-border)]">
                <span className="font-display font-bold text-sm text-[var(--color-ink)]">Total Tagihan</span>
                <span className="font-display font-extrabold text-xl text-[var(--color-brand)]">
                  {formatRupiah(invoice.totalAmount)}
                </span>
              </div>
            </div>
          </div>

          {/* Siklus 3: Linimasa Status Tagihan (FR-20) */}
          <div className="bg-white rounded-2xl border border-[var(--color-border)] shadow-xs p-5 space-y-4">
            <h3 className="font-display font-bold text-sm text-[var(--color-ink)] flex items-center gap-2">
              <Clock size={16} className="text-[var(--color-brand)]" />
              Linimasa & Jejak Audit Status Tagihan (Siklus 3)
            </h3>

            <div className="space-y-3 pl-2">
              {invoice.timeline.map((t, idx) => (
                <div key={idx} className="relative pl-6 pb-2 border-l-2 border-orange-200 last:border-0 last:pb-0">
                  <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-[var(--color-brand)] ring-4 ring-orange-50" />
                  <p className="text-xs font-semibold text-[var(--color-ink)]">{t.event}</p>
                  <p className="text-[11px] text-[var(--color-ink-faint)] mt-0.5">{t.time}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (1 Col): Klien & Rekening Info */}
        <div className="space-y-6">
          {/* Info Klien */}
          <div className="bg-white rounded-2xl border border-[var(--color-border)] shadow-xs p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-ink-muted)] uppercase tracking-wide">
              <Building2 size={14} className="text-[var(--color-brand)]" />
              Penerima Tagihan
            </div>
            <div>
              <p className="font-display font-bold text-sm text-[var(--color-ink)]">
                {invoice.client.companyName}
              </p>
              <p className="text-xs text-[var(--color-ink-muted)] mt-0.5">
                Up: {invoice.client.name}
              </p>
              <p className="text-xs text-[var(--color-ink-faint)] mt-2">
                {invoice.client.address}
              </p>
              <div className="mt-3 pt-3 border-t border-[var(--color-border)] text-xs space-y-1">
                <p className="text-[var(--color-ink-muted)]">WhatsApp: +{invoice.client.phone}</p>
                <p className="text-[var(--color-ink-muted)]">Email: {invoice.client.email}</p>
              </div>
            </div>
          </div>

          {/* Rekening Tujuan */}
          <div className="bg-white rounded-2xl border border-[var(--color-border)] shadow-xs p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-ink-muted)] uppercase tracking-wide">
              <CreditCard size={14} className="text-[var(--color-brand)]" />
              Rekening Pembayaran
            </div>
            <div className="p-3 bg-[var(--color-surface-raised)] rounded-xl border border-[var(--color-border)] space-y-1">
              <p className="text-xs font-bold text-[var(--color-ink)]">
                {invoice.bankAccount.bankName}
              </p>
              <p className="font-mono text-sm font-extrabold text-[var(--color-brand)] tracking-wider">
                {invoice.bankAccount.accountNumber}
              </p>
              <p className="text-xs text-[var(--color-ink-faint)]">
                a.n. {invoice.bankAccount.accountHolder}
              </p>
            </div>
          </div>

          {/* Periode */}
          <div className="bg-white rounded-2xl border border-[var(--color-border)] shadow-xs p-5 space-y-3">
            <div className="flex justify-between text-xs">
              <span className="text-[var(--color-ink-faint)]">Tanggal Terbit</span>
              <span className="font-medium text-[var(--color-ink)]">{formatTanggal(invoice.issueDate)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-[var(--color-ink-faint)]">Jatuh Tempo</span>
              <span className="font-semibold text-red-600">{formatTanggal(invoice.dueDate)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function InvoiceDetailPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-[var(--color-ink-faint)]">Memuat rincian invoice...</div>}>
      <InvoiceDetailContent />
    </Suspense>
  );
}
