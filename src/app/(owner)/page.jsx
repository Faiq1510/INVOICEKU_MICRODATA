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
import { RingkasanSkeleton } from "@/components/layouts/page-skeletons";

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

function formatCompactRupiah(value) {
  const num = Number(value) || 0;
  if (num === 0) return "0";
  if (num >= 1_000_000_000)
    return `${(num / 1_000_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (num >= 1_000_000)
    return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, "")}jt`;
  if (num >= 1_000) return `${Math.round(num / 1_000)}rb`;
  return String(num);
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
function EmptyActionsState() {
  return (
    <div
      className="flex flex-col items-center justify-center gap-2.5 rounded-[20px] border border-white/90 px-4 py-6 text-center backdrop-blur-md"
      style={{
        background:
          "linear-gradient(145deg, rgba(255, 255, 255, 0.88) 0%, rgba(245, 251, 247, 0.74) 55%, rgba(229, 242, 234, 0.68) 100%)",
        boxShadow:
          "inset 0 1.5px 0 rgba(255, 255, 255, 1), inset 0 -1px 0 rgba(0, 84, 58, 0.08), 0 5px 0 rgba(206, 224, 213, 0.85), 0 16px 32px -10px rgba(0, 84, 58, 0.15)",
      }}
    >
      <div className="flex h-28 w-28 items-center justify-center">
        <svg
          viewBox="0 0 160 160"
          className="h-full w-full"
          role="img"
          aria-label="Ilustrasi tidak ada tagihan perlu tindakan"
        >
          <circle cx="80" cy="80" r="60" fill="#DFF5EA" />
          <g transform="rotate(-8 82 76)">
            <rect
              x="42"
              y="38"
              width="74"
              height="86"
              rx="10"
              fill="#EDF5F0"
              stroke="#00543A"
              strokeWidth="2"
            />
          </g>
          <rect x="48" y="44" width="74" height="86" rx="10" fill="#00543A" />
          <rect
            x="48.75"
            y="44.75"
            width="72.5"
            height="84.5"
            rx="9.25"
            fill="none"
            stroke="#187D5B"
            strokeWidth="1.5"
          />
          <rect x="60" y="59" width="34" height="5" rx="2.5" fill="#A7F3D0" />
          <rect
            x="60"
            y="72"
            width="46"
            height="4"
            rx="2"
            fill="#A7F3D0"
            fillOpacity="0.55"
          />
          <rect
            x="60"
            y="82"
            width="38"
            height="4"
            rx="2"
            fill="#A7F3D0"
            fillOpacity="0.55"
          />
          <rect
            x="60"
            y="96"
            width="26"
            height="4"
            rx="2"
            fill="#A7F3D0"
            fillOpacity="0.8"
          />
          <circle
            cx="112"
            cy="106"
            r="18"
            fill="#A7F3D0"
            stroke="#00543A"
            strokeWidth="3"
          />
          <path
            d="M104 106l5 5 10-10"
            fill="none"
            stroke="#00543A"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div className="flex max-w-xs flex-col items-center gap-1">
        <h3 className="text-sm font-bold text-[#172820] text-balance">
          Semua tagihan aman
        </h3>
        <p className="max-w-xs text-xs leading-relaxed text-[#466555] text-pretty">
          Tidak ada tagihan jatuh tempo atau pembayaran yang perlu
          ditindaklanjuti saat ini.
        </p>
      </div>
    </div>
  );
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

  if (isLoading) {
    return <RingkasanSkeleton />;
  }

  return (
    <div className="flex flex-col gap-4 pb-4">
      <section
        className="flex flex-col gap-3 rounded-[22px] border border-white/90 p-3 backdrop-blur-md"
        style={{
          background:
            "linear-gradient(145deg, rgba(255, 255, 255, 0.88) 0%, rgba(245, 251, 247, 0.74) 55%, rgba(229, 242, 234, 0.68) 100%)",
          boxShadow:
            "inset 0 1.5px 0 rgba(255, 255, 255, 1), inset 0 -1px 0 rgba(0, 84, 58, 0.08), 0 5px 0 rgba(206, 224, 213, 0.85), 0 16px 32px -10px rgba(0, 84, 58, 0.15)",
        }}
      >
        <div className="flex items-center justify-between gap-3 px-1">
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-[#172820]">
              Ringkasan Kas
            </h1>
            <div className="mt-1 inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#d9e2dc] bg-white px-2.5 py-0.5">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#00563f]"
              />
              <p className="truncate text-[11px] font-medium text-slate-600">
                {profile?.tenantName || "Bisnis Anda"}
                {monthLabel && ` · ${monthLabel}`}
              </p>
            </div>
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
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-emerald-200/30 px-4 text-sm font-semibold text-white transition-transform active:translate-y-[1px]"
              style={{
                background: "linear-gradient(165deg, #0D6E4E 0%, #00543A 100%)",
                boxShadow:
                  "inset 0 1.5px 0 rgba(255, 255, 255, 0.32), 0 3px 0 #003322, 0 10px 18px -6px rgba(0, 84, 58, 0.38)",
              }}
            >
              <Plus className="h-4 w-4" />
              Buat
            </Link>
          </div>
        </div>

        <nav
          aria-label="Ringkasan status invoice"
          className="grid grid-cols-4 gap-1.5"
        >
          {statusCounts.map((item) => {
            const glassStyles = {
              SENT: {
                background:
                  "linear-gradient(160deg, rgba(240, 249, 255, 0.95) 0%, rgba(224, 242, 254, 0.72) 100%)",
                boxShadow:
                  "inset 0 1.5px 0 rgba(255, 255, 255, 1), 0 3px 0 #CFE6F7, 0 8px 16px -8px rgba(7, 89, 133, 0.14)",
              },
              VIEWED: {
                background:
                  "linear-gradient(160deg, rgba(239, 246, 255, 0.95) 0%, rgba(219, 234, 254, 0.72) 100%)",
                boxShadow:
                  "inset 0 1.5px 0 rgba(255, 255, 255, 1), 0 3px 0 #CADCFB, 0 8px 16px -8px rgba(30, 64, 175, 0.14)",
              },
              OVERDUE: {
                background:
                  "linear-gradient(160deg, rgba(255, 251, 235, 0.96) 0%, rgba(254, 243, 199, 0.82) 100%)",
                boxShadow:
                  "inset 0 1.5px 0 rgba(255, 255, 255, 1), 0 3px 0 #F5DC9B, 0 8px 16px -8px rgba(146, 64, 14, 0.18)",
              },
              PAID: {
                background:
                  "linear-gradient(160deg, rgba(236, 253, 245, 0.95) 0%, rgba(209, 250, 229, 0.72) 100%)",
                boxShadow:
                  "inset 0 1.5px 0 rgba(255, 255, 255, 1), 0 3px 0 #BCE8D1, 0 8px 16px -8px rgba(0, 84, 58, 0.14)",
              },
            }[item.status];

            return (
              <Link
                key={item.status}
                href={`/invoices?status=${item.status}`}
                className={`flex min-h-[58px] flex-col items-center justify-center rounded-2xl border border-white/85 px-1 backdrop-blur-sm transition-transform active:translate-y-[1px] ${item.color}`}
                style={glassStyles}
              >
                <span className="text-sm font-bold">{item.count}</span>
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </section>

      <section
        aria-labelledby="revenue-heading"
        className="relative overflow-hidden rounded-[22px] border border-emerald-200/20 p-5 text-white"
        style={{
          background:
            "linear-gradient(155deg, #09684A 0%, #00543A 55%, #00422D 100%)",
          boxShadow:
            "inset 0 1.5px 0 rgba(255, 255, 255, 0.28), inset 0 -1px 0 rgba(0, 24, 16, 0.25), 0 5px 0 #003322, 0 16px 32px -10px rgba(0, 56, 38, 0.36)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-7 -left-5 -right-5 h-28 blur-xl"
          style={{
            background:
              "radial-gradient(65% 85% at 22% 70%, rgba(198, 232, 212, 0.28) 0%, transparent 70%), radial-gradient(60% 85% at 82% 65%, rgba(37, 160, 119, 0.36) 0%, transparent 72%)",
          }}
        />

        <div className="relative z-10 flex items-center justify-between gap-2">
          <h2 id="revenue-heading" className="text-sm font-semibold">
            Pendapatan Terverifikasi
          </h2>
          <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold">
            {stats.activeInvoices} invoice aktif
          </span>
        </div>

        <p className="relative z-10 mt-3 text-2xl font-bold tracking-tight">
          {formatRupiah(stats.verifiedRevenue)}
        </p>
        <p className="relative z-10 mt-1 text-[11px] text-emerald-100">
          Total pembayaran yang sudah diverifikasi
        </p>

        <div
          className="relative z-10 mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-white/25 p-3.5 backdrop-blur-md"
          style={{
            background:
              "linear-gradient(135deg, rgba(255, 255, 255, 0.16) 0%, rgba(198, 232, 212, 0.08) 55%, rgba(13, 110, 78, 0.22) 100%)",
            boxShadow:
              "inset 0 1px 0 rgba(255, 255, 255, 0.34), inset 0 -1px 0 rgba(0, 33, 20, 0.18), 0 10px 22px -8px rgba(0, 22, 14, 0.48)",
          }}
        >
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
        className="relative overflow-hidden rounded-[22px] border border-white/90 p-4 backdrop-blur-md"
        style={{
          background:
            "radial-gradient(55% 65% at 18% 25%, rgba(198, 232, 212, 0.35) 0%, transparent 70%), radial-gradient(50% 65% at 85% 75%, rgba(180, 83, 9, 0.1) 0%, transparent 72%), linear-gradient(145deg, rgba(255, 255, 255, 0.88) 0%, rgba(245, 251, 247, 0.74) 55%, rgba(229, 242, 234, 0.68) 100%)",
          boxShadow:
            "inset 0 1.5px 0 rgba(255, 255, 255, 1), inset 0 -1px 0 rgba(0, 84, 58, 0.08), 0 5px 0 rgba(206, 224, 213, 0.85), 0 16px 32px -10px rgba(0, 84, 58, 0.15)",
        }}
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
              Pendapatan per bulan · piutang terbuka saat ini menurut jatuh
              tempo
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
              Piutang saat ini
            </span>
          </div>
        </div>

        <div
          role="img"
          aria-label="Pendapatan terverifikasi per bulan dan piutang terbuka saat ini, dikelompokkan menurut bulan jatuh tempo"
          className="mt-4 flex h-36 select-none"
        >
          {/* Label Sumbu Y (Nominal) */}
          <div className="flex flex-col justify-between pb-5 pr-2 text-right text-[9px] font-medium text-slate-400">
            <span>{formatCompactRupiah(chartMaxAmount)}</span>
            <span>{formatCompactRupiah(chartMaxAmount * 0.66)}</span>
            <span>{formatCompactRupiah(chartMaxAmount * 0.33)}</span>
            <span>0</span>
          </div>

          {/* Area Plot Utama (Garis Axis + Gridlines + Batang Ramping) */}
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="relative flex flex-1 items-end justify-between border-b border-l border-slate-300 px-2">
              {/* Garis Gridlines Horizontal Putus-Putus */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex flex-col justify-between"
              >
                <div className="w-full border-t border-dashed border-slate-200" />
                <div className="w-full border-t border-dashed border-slate-200" />
                <div className="w-full border-t border-dashed border-slate-200" />
                <div className="w-full" />
              </div>

              {/* Batang Pendapatan & Piutang per Bulan */}
              {chartMonths.map((month) => {
                const revenueHeight =
                  month.amount > 0
                    ? Math.max(6, (month.amount / chartMaxAmount) * 100)
                    : 0;
                const receivableHeight =
                  month.receivables > 0
                    ? Math.max(6, (month.receivables / chartMaxAmount) * 100)
                    : 0;

                return (
                  <div
                    key={month.id}
                    className="relative z-10 flex h-full min-w-0 flex-1 items-end justify-center gap-[3px]"
                  >
                    <div
                      aria-hidden="true"
                      title={`${month.month} ${month.year} · Pendapatan ${formatRupiah(month.amount)}`}
                      className="w-[6px] rounded-t-full bg-[#087a51] transition-all duration-300"
                      style={{ height: `${revenueHeight}%` }}
                    />
                    <div
                      aria-hidden="true"
                      title={`${month.month} ${month.year} · Piutang terbuka saat ini ${formatRupiah(month.receivables)}`}
                      className="w-[6px] rounded-t-full bg-[#c45a00] transition-all duration-300"
                      style={{ height: `${receivableHeight}%` }}
                    />
                  </div>
                );
              })}
            </div>

            {/* Label Sumbu X (Nama Bulan) */}
            <div className="flex h-5 items-center justify-between px-2 pt-1 text-[9px] font-medium text-slate-500">
              {chartMonths.map((month) => (
                <span key={month.id} className="flex-1 text-center">
                  {month.month}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="actions-heading"
        className="flex flex-col gap-3"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2
              id="actions-heading"
              className="text-base font-bold text-[#172820]"
            >
              Perlu Tindakan
            </h2>
            <span
              className={`rounded-full px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${
                actionInvoices.length > 0
                  ? "bg-[#FEE2E2] text-[#B91C1C]"
                  : "bg-[#DFF5EA] text-[#00543A]"
              }`}
            >
              {actionInvoices.length}
            </span>
          </div>

          <Link
            href="/invoices"
            className="inline-flex items-center gap-1 rounded-full border border-[#DBE5DD] bg-white px-3 py-1 text-[11px] font-semibold text-[#00543A] transition-colors hover:bg-[#F1F5F2]"
          >
            <span>Lihat semua</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
        {loadError && (
          <p
            role="alert"
            className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"
          >
            {loadError}
          </p>
        )}
        {isLoading ? (
          <div className="h-28 animate-pulse rounded-[20px] bg-slate-100" />
        ) : actionInvoices.length > 0 ? (
          <div className="flex flex-col gap-3">
            {actionInvoices.map((invoice) => {
              const needsVerification =
                invoice.status === "PENDING_VERIFICATION";
              const reminderHref = getReminderHref(invoice);
              const initial = (invoice.clientName || "?")
                .trim()
                .charAt(0)
                .toUpperCase();

              return (
                <article
                  key={invoice.id}
                  className="flex flex-col gap-3 rounded-[20px] border border-white/90 p-3 backdrop-blur-md"
                  style={{
                    background:
                      "linear-gradient(145deg, rgba(255, 255, 255, 0.88) 0%, rgba(245, 251, 247, 0.74) 55%, rgba(229, 242, 234, 0.68) 100%)",
                    boxShadow:
                      "inset 0 1.5px 0 rgba(255, 255, 255, 1), inset 0 -1px 0 rgba(0, 84, 58, 0.08), 0 5px 0 rgba(206, 224, 213, 0.85), 0 16px 32px -10px rgba(0, 84, 58, 0.15)",
                  }}
                >
                  <header className="flex items-center gap-2.5">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] text-base font-bold ${
                        needsVerification
                          ? "bg-[#FEF3C7] text-[#92400E]"
                          : "bg-[#FEE2E2] text-[#B91C1C]"
                      }`}
                    >
                      {initial}
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="truncate text-[15px] font-semibold leading-5 text-[#172820]">
                          {invoice.clientName}
                        </h3>
                        <span
                          role="status"
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            needsVerification
                              ? "bg-[#FEF3C7] text-[#92400E]"
                              : "bg-[#FEE2E2] text-[#B91C1C]"
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 rounded-full ${
                              needsVerification
                                ? "bg-[#92400E]"
                                : "bg-[#B91C1C]"
                            }`}
                          />
                          {needsVerification ? "Rekonsiliasi" : "Terlambat"}
                        </span>
                      </div>
                      <p className="text-xs text-[#466555]">
                        {invoice.invoiceNumber} · {invoice.statusText}
                      </p>
                    </div>
                  </header>

                  <footer className="flex items-center justify-between gap-2 rounded-[14px] border border-[#DBE5DD] bg-[#F7FAF5]/80 px-3 py-2">
                    <div className="flex min-w-0 flex-col">
                      <span className="text-[11px] font-medium text-[#466555]">
                        Nominal Tagihan
                      </span>
                      <span className="whitespace-nowrap font-mono text-[15px] font-semibold leading-5 tracking-[-0.2px] text-[#172820] tabular-nums">
                        {formatRupiah(invoice.amount)}
                      </span>
                    </div>

                    {needsVerification ? (
                      <Link
                        href={`/invoices/${invoice.id}/verify`}
                        className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-full border border-emerald-200/30 px-3.5 py-1.5 text-[13px] font-semibold text-white transition-transform active:translate-y-[1px]"
                        style={{
                          background:
                            "linear-gradient(165deg, #0D6E4E 0%, #00543A 100%)",
                          boxShadow:
                            "inset 0 1.5px 0 rgba(255, 255, 255, 0.32), 0 3px 0 #003322, 0 10px 18px -6px rgba(0, 84, 58, 0.38)",
                        }}
                      >
                        <CheckCircle2
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        <span>Cocokkan</span>
                      </Link>
                    ) : reminderHref ? (
                      <a
                        href={reminderHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-full border border-emerald-200/30 px-3.5 py-1.5 text-[13px] font-semibold text-white transition-transform active:translate-y-[1px]"
                        style={{
                          background:
                            "linear-gradient(165deg, #0D6E4E 0%, #00543A 100%)",
                          boxShadow:
                            "inset 0 1.5px 0 rgba(255, 255, 255, 0.32), 0 3px 0 #003322, 0 10px 18px -6px rgba(0, 84, 58, 0.38)",
                        }}
                      >
                        <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Kirim Pengingat</span>
                      </a>
                    ) : (
                      <Link
                        href={`/invoices/${invoice.id}`}
                        className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#DBE5DD] bg-white px-3.5 py-1.5 text-[13px] font-semibold text-[#172820] transition-colors hover:bg-[#F1F5F2]"
                      >
                        <CircleAlert
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        <span>Lihat Tagihan</span>
                      </Link>
                    )}
                  </footer>
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyActionsState />
        )}
      </section>
    </div>
  );
}
