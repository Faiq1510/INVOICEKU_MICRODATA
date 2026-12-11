// src/app/(owner)/invoices/page.jsx
"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Plus,
  Receipt,
  ChevronRight,
  MessageCircle,
  ImageIcon,
  CheckCircle2,
  AlertTriangle,
  Clock3,
} from "lucide-react";
import { InvoiceApi, PaymentApi } from "@/lib/api";
import { StatusBadge } from "@/components/ui/Badge";
import { formatRupiah, formatTanggalPendek } from "@/lib/format";
import {
  getDaysOverdue,
  hasOutstanding,
  isDueToday,
} from "@/lib/invoice-tracking";

const STATUS_TABS = [
  { id: "ALL", label: "Semua" },
  { id: "OVERDUE", label: "Terlambat" },
  { id: "DUE_TODAY", label: "Jatuh Tempo" },
  { id: "VIEWED", label: "Dilihat" },
  { id: "SENT", label: "Terkirim" },
  { id: "PARTIAL", label: "Sebagian" },
  { id: "PAID", label: "Lunas" },
];

const ACTIVITY_LABELS = {
  CREATED: "Invoice dibuat",
  SENT: "Invoice dikirim",
  EMAIL_SENT: "Email dikirim",
  VIEWED: "Invoice dibuka klien",
  OVERDUE: "Jatuh tempo terlewat",
  PROOF_UPLOADED: "Bukti pembayaran diterima",
  PAYMENT_VERIFIED: "Pembayaran diverifikasi",
  PAYMENT_REJECTED: "Bukti pembayaran ditolak",
  MANUAL_PAYMENT: "Pembayaran dicatat",
};

const card3dStyle = {
  background:
    "linear-gradient(145deg, rgba(255, 255, 255, 0.88) 0%, rgba(245, 251, 247, 0.74) 55%, rgba(229, 242, 234, 0.68) 100%)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 1), inset 0 -1px 0 rgba(0, 84, 58, 0.08), 0 5px 0 rgba(206, 224, 213, 0.85), 0 16px 32px -10px rgba(0, 84, 58, 0.15)",
};

const pill3dStyle = {
  background:
    "linear-gradient(160deg, rgba(255, 255, 255, 0.95) 0%, rgba(241, 245, 242, 0.78) 100%)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 1), 0 2px 0 rgba(206, 224, 213, 0.85), 0 6px 12px -6px rgba(0, 84, 58, 0.12)",
};

const primary3dStyle = {
  background: "linear-gradient(165deg, #0D6E4E 0%, #00543A 100%)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 0.32), 0 3px 0 #003322, 0 10px 18px -6px rgba(0, 84, 58, 0.38)",
};

function getAvatarTone(status) {
  switch (status) {
    case "OVERDUE":
      return "bg-[#FEE2E2] text-[#B91C1C]";
    case "VIEWED":
      return "bg-[#EBF3FE] text-[#1D4ED8]";
    case "PENDING_VERIFICATION":
    case "PARTIAL":
      return "bg-[#FEF3C7] text-[#92400E]";
    case "PAID":
      return "bg-[#DCFCE7] text-[#15803D]";
    default:
      return "bg-[#F1F5F2] text-[#3F4943]";
  }
}

function formatRelativeTime(value) {
  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) return "";

  const minutes = Math.round((timestamp - Date.now()) / 60_000);
  const relativeTime = new Intl.RelativeTimeFormat("id-ID", {
    numeric: "auto",
  });

  if (Math.abs(minutes) < 60) return relativeTime.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return relativeTime.format(hours, "hour");
  const days = Math.round(hours / 24);
  if (Math.abs(days) < 30) return relativeTime.format(days, "day");

  return formatTanggalPendek(value);
}

function getLastActivity(invoice) {
  const lastLog = invoice.auditLogs?.[invoice.auditLogs.length - 1];
  if (lastLog) {
    const label = ACTIVITY_LABELS[lastLog.action] || "Aktivitas invoice";
    return `${label} · ${formatRelativeTime(lastLog.createdAt)}`;
  }

  const activityDate = invoice.viewedAt || invoice.createdAt;
  const activityLabel = invoice.viewedAt ? "Dibuka klien" : "Invoice dibuat";
  return `${activityLabel} · ${formatRelativeTime(activityDate)}`;
}

function InvoicesListContent() {
  const searchParams = useSearchParams();
  const statusFilter = searchParams.get("status") || "ALL";
  const [searchQuery, setSearchQuery] = useState("");
  const [invoices, setInvoices] = useState([]);
  const [pendingPayments, setPendingPayments] = useState([]);
  const [loadedStatus, setLoadedStatus] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const isPaymentQueue = statusFilter === "PENDING_VERIFICATION";
  const isLoading = loadedStatus !== statusFilter;

  useEffect(() => {
    let active = true;

    const request = isPaymentQueue
      ? PaymentApi.pendingList().then((data) => {
          if (active) {
            setPendingPayments(Array.isArray(data) ? data : []);
            setInvoices([]);
            setLoadError(null);
          }
        })
      : InvoiceApi.list().then((data) => {
          if (active) {
            setInvoices(Array.isArray(data) ? data : []);
            setPendingPayments([]);
            setLoadError(null);
          }
        });

    request
      .catch((err) => {
        if (active) {
          setLoadError({
            status: statusFilter,
            message:
              err instanceof Error
                ? err.message
                : isPaymentQueue
                  ? "Gagal memuat antrean pembayaran."
                  : "Gagal memuat invoice.",
          });
        }
      })
      .finally(() => {
        if (active) setLoadedStatus(statusFilter);
      });

    return () => {
      active = false;
    };
  }, [statusFilter, isPaymentQueue]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return invoices.filter((inv) => {
      const matchStatus =
        statusFilter === "ALL" ||
        (statusFilter === "OVERDUE"
          ? inv.status === "OVERDUE" && hasOutstanding(inv)
          : statusFilter === "DUE_TODAY"
            ? isDueToday(inv)
            : statusFilter === "SENT"
              ? inv.status === "SENT"
              : inv.status === statusFilter);
      const clientLabel =
        `${inv.client?.companyName || ""} ${inv.client?.name || ""}`.toLowerCase();
      const matchQuery =
        !q ||
        inv.invoiceNumber.toLowerCase().includes(q) ||
        clientLabel.includes(q);
      return matchStatus && matchQuery;
    });
  }, [invoices, statusFilter, searchQuery]);

  const filteredPayments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return pendingPayments.filter((payment) => {
      const invoice = payment.invoice;
      const clientLabel =
        `${invoice?.client?.companyName || ""} ${invoice?.client?.name || ""}`.toLowerCase();
      return (
        !q ||
        invoice?.invoiceNumber?.toLowerCase().includes(q) ||
        clientLabel.includes(q)
      );
    });
  }, [pendingPayments, searchQuery]);

  return (
    <div className="flex w-full flex-col gap-4 pb-4">
      {/* Unified Header + Search + Filter Chips 3D Glass Card */}
      <section
        className="flex flex-col gap-3 rounded-[22px] border border-white/90 p-3 backdrop-blur-md"
        style={card3dStyle}
      >
        <div className="flex items-start justify-between gap-3 px-1">
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-[#172820]">
              {isPaymentQueue ? "Rekonsiliasi Pembayaran" : "Lacak Invoice"}
            </h1>
            <p className="mt-0.5 text-[11px] text-[#466555]">
              {isPaymentQueue
                ? "Periksa bukti pembayaran yang dikirim klien"
                : "Pantau status invoice dari terkirim hingga lunas"}
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-end gap-1.5">
            <span className="rounded-full border border-[#DBE5DD] bg-[#F7FAF5] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#466555] tabular-nums">
              {isPaymentQueue
                ? `${filteredPayments.length} pembayaran`
                : `${filtered.length} invoice`}
            </span>
            <Link
              href="/invoices/new"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-emerald-200/30 px-3.5 py-1.5 text-xs font-semibold text-white transition-transform active:translate-y-[1px]"
              style={primary3dStyle}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Buat</span>
            </Link>
          </div>
        </div>

        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#466555]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nomor INV atau nama pelanggan..."
            aria-label="Cari nomor invoice atau nama pelanggan"
            className="h-10 w-full rounded-full border border-[#DBE5DD] bg-[#F7FAF5]/80 pl-10 pr-4 text-xs text-[#172820] placeholder:text-[#466555]/80 outline-none transition-colors focus:border-[#00543A] focus:bg-white"
          />
        </div>

        <nav
          aria-label="Filter invoice berdasarkan status"
          className="no-scrollbar flex items-center gap-2 overflow-x-auto py-0.5"
        >
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <Link
                key={tab.id}
                href={
                  tab.id === "ALL" ? "/invoices" : `/invoices?status=${tab.id}`
                }
                className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-transform active:translate-y-[1px] ${
                  active
                    ? "border border-emerald-200/30 text-white"
                    : "border border-white/90 text-[#172820]"
                }`}
                style={active ? primary3dStyle : pill3dStyle}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </section>

      {loadError?.status === statusFilter && (
        <div
          role="alert"
          className="rounded-[20px] border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
        >
          {loadError.message}
        </div>
      )}

      {isLoading ? (
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-28 animate-pulse rounded-[20px] border border-white/90 backdrop-blur-md"
              style={card3dStyle}
            />
          ))}
        </div>
      ) : isPaymentQueue ? (
        filteredPayments.length === 0 ? (
          <div
            className="flex flex-col items-center gap-2.5 rounded-[20px] border border-white/90 p-8 text-center backdrop-blur-md"
            style={card3dStyle}
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#00543A]">
              <Receipt className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="text-xs font-semibold text-[#172820]">
              Tidak ada bukti pembayaran yang menunggu verifikasi.
            </p>
            <Link
              href="/invoices"
              className="inline-flex items-center gap-1 rounded-full border border-emerald-200/30 px-4 py-2 text-xs font-semibold text-white transition-transform active:translate-y-[1px]"
              style={primary3dStyle}
            >
              Lihat semua invoice
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredPayments.map((payment) => {
              const invoice = payment.invoice;
              const clientLabel =
                invoice?.client?.companyName ||
                invoice?.client?.name ||
                "Klien";
              const initial = clientLabel.trim().charAt(0).toUpperCase();

              return (
                <article
                  key={payment.id}
                  className="flex flex-col gap-3 rounded-[20px] border border-white/90 p-3.5 backdrop-blur-md"
                  style={card3dStyle}
                >
                  <header className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-[#FEF3C7] text-base font-bold text-[#92400E]">
                      {initial}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="truncate text-[15px] font-semibold leading-5 text-[#172820]">
                          {clientLabel}
                        </h2>
                        <StatusBadge status="PENDING_VERIFICATION" size="sm" />
                      </div>
                      <p className="font-mono text-[11px] text-[#466555]">
                        {invoice?.invoiceNumber} ·{" "}
                        {payment.senderBankName || "Transfer"} ·{" "}
                        {formatTanggalPendek(payment.paymentDate)}
                      </p>
                      {payment.senderAccountName && (
                        <p className="text-[11px] text-[#466555]">
                          Pengirim: {payment.senderAccountName}
                        </p>
                      )}
                    </div>
                  </header>

                  <footer className="flex flex-col gap-2.5 rounded-[14px] border border-[#DBE5DD] bg-[#F7FAF5]/80 px-3 py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-[#466555]">
                        Nominal Transfer
                      </span>
                      <span className="whitespace-nowrap font-mono text-[15px] font-semibold text-[#172820] tabular-nums">
                        {formatRupiah(payment.amount)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/invoices/${invoice.id}/verify`}
                        className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-emerald-200/30 text-xs font-semibold text-white transition-transform active:translate-y-[1px]"
                        style={primary3dStyle}
                      >
                        <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Periksa Bukti</span>
                      </Link>
                      <Link
                        href={`/invoices/${invoice.id}`}
                        className="flex h-9 flex-1 items-center justify-center gap-1 rounded-full border border-white/90 text-xs font-semibold text-[#172820] transition-transform active:translate-y-[1px]"
                        style={pill3dStyle}
                      >
                        <span>Rincian</span>
                        <ChevronRight
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </footer>
                </article>
              );
            })}
          </div>
        )
      ) : filtered.length === 0 ? (
        <div
          className="flex flex-col items-center gap-2.5 rounded-[20px] border border-white/90 p-8 text-center backdrop-blur-md"
          style={card3dStyle}
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#00543A]">
            <Receipt className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="text-xs font-semibold text-[#172820]">
            {statusFilter === "DUE_TODAY"
              ? "Tidak ada invoice yang jatuh tempo hari ini."
              : "Tidak ada invoice pada filter ini."}
          </p>
          <Link
            href="/invoices/new"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/30 px-4 py-2 text-xs font-semibold text-white transition-transform active:translate-y-[1px]"
            style={primary3dStyle}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Buat Invoice Baru</span>
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((inv) => {
            const clientLabel =
              inv.client?.companyName || inv.client?.name || "Klien";
            const initial = clientLabel.trim().charAt(0).toUpperCase();
            const total = Number(inv.totalAmount) || 0;
            const phoneDigits = String(inv.client?.phone || "").replace(
              /\D/g,
              "",
            );
            const waPhone = phoneDigits.startsWith("0")
              ? `62${phoneDigits.slice(1)}`
              : phoneDigits.startsWith("8")
                ? `62${phoneDigits}`
                : phoneDigits;
            const auditActions = (inv.auditLogs || []).map((log) => log.action);
            const hasBeenSent =
              auditActions.some((action) =>
                ["SENT", "EMAIL_SENT"].includes(action),
              ) ||
              [
                "SENT",
                "VIEWED",
                "OVERDUE",
                "PENDING_VERIFICATION",
                "PARTIAL",
                "PAID",
              ].includes(inv.status);
            const hasBeenViewed =
              Boolean(inv.viewedAt) || auditActions.includes("VIEWED");
            const finalTimelineLabel =
              inv.status === "OVERDUE"
                ? `Lewat ${getDaysOverdue(inv.dueDate)} hr`
                : inv.status === "PAID"
                  ? "Lunas"
                  : inv.status === "PARTIAL"
                    ? "Dibayar sebagian"
                    : inv.status === "PENDING_VERIFICATION"
                      ? "Menunggu verifikasi"
                      : inv.status === "VOID"
                        ? "Dibatalkan"
                        : null;

            return (
              <article
                key={inv.id}
                className="flex flex-col gap-3 rounded-[20px] border border-white/90 p-3.5 backdrop-blur-md"
                style={card3dStyle}
              >
                <header className="flex items-center gap-2.5">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] text-base font-bold ${getAvatarTone(inv.status)}`}
                  >
                    {initial}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="truncate text-[15px] font-semibold leading-5 text-[#172820]">
                        {clientLabel}
                      </h2>
                      <StatusBadge status={inv.status} size="sm" />
                    </div>
                    <p className="font-mono text-[11px] text-[#466555]">
                      {inv.invoiceNumber} · Tempo{" "}
                      {formatTanggalPendek(inv.dueDate)}
                    </p>
                    <p className="text-[11px] text-[#466555]/90">
                      {getLastActivity(inv)}
                    </p>
                  </div>
                </header>

                {(hasBeenSent || finalTimelineLabel) && (
                  <div
                    role="group"
                    aria-label={`Linimasa invoice ${inv.invoiceNumber}`}
                    className="grid grid-cols-3 items-center gap-1 rounded-[14px] border border-[#DBE5DD] bg-[#F7FAF5]/80 px-2.5 py-2 text-[11px] font-medium"
                  >
                    <div
                      className={`flex items-center justify-center gap-1 ${
                        hasBeenSent ? "text-[#00543A]" : "text-[#466555]/60"
                      }`}
                    >
                      <CheckCircle2
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Terkirim</span>
                    </div>

                    <div
                      className={`flex items-center justify-center gap-1 ${
                        hasBeenViewed ? "text-[#00543A]" : "text-[#466555]"
                      }`}
                    >
                      {hasBeenViewed ? (
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <Clock3
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span className="truncate">
                        {hasBeenViewed ? "Dilihat" : "Belum dibuka"}
                      </span>
                    </div>

                    <div
                      className={`flex items-center justify-center gap-1 ${
                        inv.status === "OVERDUE"
                          ? "text-[#B91C1C]"
                          : inv.status === "PAID"
                            ? "text-[#15803D]"
                            : "text-[#466555]"
                      }`}
                    >
                      {inv.status === "OVERDUE" ? (
                        <AlertTriangle
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                      ) : finalTimelineLabel ? (
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                      ) : null}
                      <span className="truncate">
                        {finalTimelineLabel || "Aktif"}
                      </span>
                    </div>
                  </div>
                )}

                <footer className="flex flex-col gap-2.5 rounded-[14px] border border-[#DBE5DD] bg-[#F7FAF5]/80 px-3 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-col">
                      <span className="text-[11px] font-medium text-[#466555]">
                        Total Tagihan
                      </span>
                      <span className="whitespace-nowrap font-mono text-[15px] font-semibold leading-5 text-[#172820] tabular-nums">
                        {formatRupiah(total)}
                      </span>
                    </div>

                    {Number(inv.paidAmount) > 0 && inv.status !== "PAID" && (
                      <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D] tabular-nums">
                        Masuk: {formatRupiah(inv.paidAmount)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {inv.status === "PENDING_VERIFICATION" ? (
                      <Link
                        href={`/invoices/${inv.id}/verify`}
                        className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-500 text-xs font-semibold text-white shadow-sm hover:bg-amber-600"
                      >
                        <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Verifikasi Bukti</span>
                      </Link>
                    ) : inv.status === "PAID" ? (
                      <Link
                        href={`/invoices/${inv.id}/receipt`}
                        className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-[#DBE5DD] bg-[#DCFCE7] text-xs font-semibold text-[#15803D] hover:bg-[#C6E8D4]"
                      >
                        <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Kuitansi</span>
                      </Link>
                    ) : waPhone ? (
                      <a
                        href={`https://wa.me/${waPhone}?text=${encodeURIComponent(
                          `Halo ${clientLabel}, mengingatkan tagihan ${inv.invoiceNumber} senilai ${formatRupiah(total)}. Terima kasih.`,
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-emerald-200/30 text-xs font-semibold text-white transition-transform active:translate-y-[1px]"
                        style={primary3dStyle}
                      >
                        <MessageCircle
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        <span>Tagih via WA</span>
                      </a>
                    ) : null}

                    <Link
                      href={`/invoices/${inv.id}`}
                      className="flex h-9 flex-1 items-center justify-center gap-1 rounded-full border border-white/90 text-xs font-semibold text-[#172820] transition-transform active:translate-y-[1px]"
                      style={pill3dStyle}
                    >
                      <span>Rincian</span>
                      <ChevronRight
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </footer>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function InvoicesPage() {
  return (
    <Suspense
      fallback={
        <div
          className="rounded-[20px] border border-white/90 p-6 text-center text-xs text-[#466555] backdrop-blur-md"
          style={card3dStyle}
        >
          Memuat daftar tagihan...
        </div>
      }
    >
      <InvoicesListContent />
    </Suspense>
  );
}
