"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Plus,
} from "lucide-react";
import { AuthApi, InvoiceApi, ReportsApi } from "@/lib/api";

const initialStats = {
  verifiedRevenue: 0,
  totalAR: 0,
  activeInvoices: 0,
  overdueCount: 0,
  pendingVerificationCount: 0,
};

const statusItems = [
  { status: "SENT", label: "Terkirim", color: "text-sky-800", bg: "bg-sky-50" },
  {
    status: "VIEWED",
    label: "Dilihat",
    color: "text-blue-800",
    bg: "bg-blue-50",
  },
  {
    status: "OVERDUE",
    label: "Jatuh Tempo",
    color: "text-amber-900",
    bg: "bg-amber-50",
  },
  {
    status: "PAID",
    label: "Lunas",
    color: "text-emerald-900",
    bg: "bg-emerald-50",
  },
];

function formatRupiah(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function getReminderHref(invoice) {
  const digits = String(invoice.phone || "").replace(/\D/g, "");
  const phone = digits.startsWith("0")
    ? `62${digits.slice(1)}`
    : digits.startsWith("8")
      ? `62${digits}`
      : digits;

  if (!phone) return null;

  const message = `Halo ${invoice.clientName}, mengingatkan tagihan ${invoice.invoiceNumber} sebesar ${formatRupiah(invoice.amount)}. Terima kasih.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export default function HomePage() {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(initialStats);
  const [invoices, setInvoices] = useState([]);
  const [reports, setReports] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    let active = true;

    Promise.all([
      AuthApi.me(),
      ReportsApi.stats(),
      InvoiceApi.list(),
      ReportsApi.overview({ period: "all" }),
    ])
      .then(([meRes, statsRes, invoicesRes, reportsRes]) => {
        if (!active) return;
        setProfile(meRes.user);
        setStats(statsRes);
        setInvoices(Array.isArray(invoicesRes) ? invoicesRes : []);
        setReports(reportsRes);
        setLoadError(null);
      })
      .catch((error) => {
        if (!active) return;
        setLoadError(
          error instanceof Error ? error.message : "Gagal memuat data dasbor.",
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const statusCounts = useMemo(
    () =>
      statusItems.map((item) => ({
        ...item,
        count: invoices.filter((invoice) => invoice.status === item.status)
          .length,
      })),
    [invoices],
  );

  const actionInvoices = useMemo(
    () =>
      (reports?.pendingInvoices || [])
        .filter(
          (invoice) =>
            invoice.status === "PENDING_VERIFICATION" ||
            invoice.bucket !== "current",
        )
        .sort(
          (a, b) =>
            Number(b.status === "PENDING_VERIFICATION") -
              Number(a.status === "PENDING_VERIFICATION") ||
            new Date(a.dueDate) - new Date(b.dueDate),
        )
        .slice(0, 3),
    [reports],
  );

  const chartMonths = useMemo(() => {
    const receivablesByMonth = new Map(
      (reports?.monthlyReceivables || []).map((month) => [
        month.id,
        month.amount,
      ]),
    );

    return (reports?.monthlyRevenue || []).map((month) => ({
      ...month,
      receivables: receivablesByMonth.get(month.id) || 0,
    }));
  }, [reports]);

  const chartMaxAmount = Math.max(
    1,
    ...chartMonths.flatMap((month) => [month.amount, month.receivables]),
  );

  const latestReportMonth = reports?.monthlyRevenue?.slice(-1)[0];
  const monthLabel = latestReportMonth
    ? `${latestReportMonth.month} ${latestReportMonth.year}`
    : "";

  return (
    <div className="flex flex-col gap-4 pb-4">
      <section className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight text-[#172820]">
            Ringkasan Kas
          </h1>
          <p className="truncate text-xs text-slate-500">
            {profile?.tenantName || "Bisnis Anda"}
            {monthLabel && ` · ${monthLabel}`}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {profile?.role === "SUPER_ADMIN" && (
            <Link
              href="/admin"
              className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
            >
              Admin
            </Link>
          )}
          <Link
            href="/invoices/new"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#00563f] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#004632]"
          >
            <Plus className="h-4 w-4" />
            Buat
          </Link>
        </div>
      </section>

      <nav
        aria-label="Ringkasan status invoice"
        className="grid grid-cols-4 gap-2"
      >
        {statusCounts.map((item) => (
          <Link
            key={item.status}
            href={`/invoices?status=${item.status}`}
            className={`flex min-h-[58px] flex-col items-center justify-center rounded-2xl ${item.bg} ${item.color}`}
          >
            <span className="text-sm font-bold">{item.count}</span>
            <span className="text-[10px] font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>

      <section
        aria-labelledby="revenue-heading"
        className="rounded-[22px] bg-[#00563f] p-5 text-white"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 id="revenue-heading" className="text-sm font-semibold">
            Pendapatan Terverifikasi
          </h2>
          <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold">
            {stats.activeInvoices} invoice aktif
          </span>
        </div>

        <p className="mt-3 text-2xl font-bold tracking-tight">
          {formatRupiah(stats.verifiedRevenue)}
        </p>
        <p className="mt-1 text-[11px] text-emerald-100">
          Total pembayaran yang sudah diverifikasi
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/15 pt-3">
          <div>
            <p className="text-[10px] text-emerald-100">Total Piutang</p>
            <p className="mt-1 text-sm font-bold">
              {formatRupiah(stats.totalAR)}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-emerald-100">Lewat Tempo</p>
            <p className="mt-1 text-sm font-bold">
              {stats.overdueCount} invoice
            </p>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="chart-heading"
        className="rounded-[22px] border border-[#d9e2dc] bg-white p-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="chart-heading"
              className="text-sm font-semibold text-[#172820]"
            >
              Pendapatan vs Piutang
            </h2>
            <p className="text-[11px] text-slate-500">
              6 bulan terakhir · piutang dikelompokkan menurut jatuh tempo
            </p>
          </div>
          <div className="flex flex-col gap-1 text-[10px] text-slate-600">
            <span className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-[#087a51]"
              />
              Pendapatan
            </span>
            <span className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-[#c45a00]"
              />
              Piutang
            </span>
          </div>
        </div>

        <div
          role="img"
          aria-label="Pendapatan terverifikasi dan piutang terbuka per bulan"
          className="mt-4 flex h-32 items-end justify-between gap-2 border-b border-dashed border-slate-200 px-1"
        >
          {chartMonths.map((month) => {
            const revenueHeight =
              month.amount > 0
                ? Math.max(8, (month.amount / chartMaxAmount) * 96)
                : 0;
            const receivableHeight =
              month.receivables > 0
                ? Math.max(8, (month.receivables / chartMaxAmount) * 96)
                : 0;

            return (
              <div
                key={month.id}
                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
              >
                <div className="flex min-h-0 w-full flex-1 items-end justify-center gap-1">
                  <div
                    aria-hidden="true"
                    title={`${month.month} ${month.year} · Pendapatan ${formatRupiah(month.amount)}`}
                    className="w-full max-w-3 rounded-t-md bg-[#087a51]"
                    style={{ height: `${revenueHeight}%` }}
                  />
                  <div
                    aria-hidden="true"
                    title={`${month.month} ${month.year} · Piutang ${formatRupiah(month.receivables)}`}
                    className="w-full max-w-3 rounded-t-md bg-[#c45a00]"
                    style={{ height: `${receivableHeight}%` }}
                  />
                </div>
                <span className="pb-1 text-[9px] text-slate-500">
                  {month.month}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="actions-heading" className="space-y-2">
        <div className="flex items-center justify-between">
          <h2
            id="actions-heading"
            className="text-base font-bold text-[#172820]"
          >
            Perlu Tindakan
          </h2>
          <Link
            href="/invoices"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#006b50]"
          >
            Lihat semua <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loadError && (
          <p
            role="alert"
            className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700"
          >
            {loadError}
          </p>
        )}

        {isLoading ? (
          <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
        ) : actionInvoices.length > 0 ? (
          actionInvoices.map((invoice) => {
            const needsVerification = invoice.status === "PENDING_VERIFICATION";
            const reminderHref = getReminderHref(invoice);

            return (
              <article
                key={invoice.id}
                className="rounded-[20px] border border-[#d9e2dc] bg-white p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-[#172820]">
                      {invoice.clientName}
                    </h3>
                    <p className="text-[10px] text-slate-500">
                      {invoice.invoiceNumber} · {invoice.statusText}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-semibold ${
                      needsVerification
                        ? "bg-amber-100 text-amber-900"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {needsVerification ? "Rekonsiliasi" : "Terlambat"}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <p className="text-base font-bold tracking-tight text-[#172820]">
                    {formatRupiah(invoice.amount)}
                  </p>

                  {needsVerification ? (
                    <Link
                      href={`/invoices/${invoice.id}/verify`}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#00563f] px-3.5 text-xs font-semibold text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Cocokkan
                    </Link>
                  ) : reminderHref ? (
                    <a
                      href={reminderHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#00563f] px-3.5 text-xs font-semibold text-white"
                    >
                      <Clock3 className="h-3.5 w-3.5" />
                      Kirim Pengingat
                    </a>
                  ) : (
                    <Link
                      href={`/invoices/${invoice.id}`}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-slate-200 px-3.5 text-xs font-semibold text-slate-700"
                    >
                      <CircleAlert className="h-3.5 w-3.5" />
                      Lihat Tagihan
                    </Link>
                  )}
                </div>
              </article>
            );
          })
        ) : (
          <div className="rounded-[20px] border border-[#d9e2dc] bg-white px-4 py-5 text-center">
            <CheckCircle2 className="mx-auto h-5 w-5 text-emerald-700" />
            <p className="mt-2 text-sm font-semibold text-[#172820]">
              Tidak ada tindakan mendesak
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Tagihan yang perlu ditindaklanjuti akan muncul di sini.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
