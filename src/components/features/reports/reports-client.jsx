// src/components/features/reports/reports-client.jsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  ChevronRight,
  SlidersHorizontal,
  X,
  BadgeCheck,
  TrendingUp,
  Clock,
  AlertTriangle,
  ArrowRight,
  LineChart,
  Info,
  MessageCircle,
  FileSpreadsheet,
  FileText,
  Search,
  CheckCircle2,
  Landmark,
} from "lucide-react";
import { ReportsApi } from "@/lib/api";
import { formatTanggalPendek } from "@/lib/format";

const PERIOD_PRESETS = [
  { id: "month", shortLabel: "Bulan Ini", label: "Bulan Ini" },
  { id: "2months", shortLabel: "2 Bulan", label: "2 Bulan Terakhir" },
  { id: "q1", shortLabel: "3 Bulan", label: "3 Bulan Terakhir" },
  { id: "all", shortLabel: "6 Bulan", label: "6 Bulan Terakhir" },
];

const INVOICE_MODES = [
  { id: "service", label: "Jasa" },
  { id: "product", label: "Produk" },
  { id: "project_milestone", label: "Proyek / Termin" },
];

const BUCKET_VISUAL = {
  current: {
    barClass: "bg-emerald-500",
    badgeClass: "bg-emerald-100 text-emerald-800",
    titleClass: "text-[#111C2D]",
    noteClass: "text-slate-500",
  },
  "1_30": {
    barClass: "bg-amber-400",
    badgeClass: "bg-amber-100 text-amber-900",
    titleClass: "text-[#111C2D]",
    noteClass: "text-slate-500",
  },
  "31_60": {
    barClass: "bg-orange-500",
    badgeClass: "bg-orange-100 text-orange-900",
    titleClass: "text-[#111C2D]",
    noteClass: "text-slate-500",
  },
  gt_60: {
    barClass: "bg-rose-600",
    badgeClass: "bg-rose-100 text-rose-800",
    titleClass: "text-rose-700",
    noteClass: "text-rose-600",
  },
};

const INVOICE_VISUAL = {
  current: {
    stripeClass: "bg-emerald-500",
    badgeClass: "bg-sky-50 text-[#00658D]",
    dotClass: "bg-[#00AEF0]",
    amountClass: "text-[#111C2D]",
  },
  "1_30": {
    stripeClass: "bg-amber-400",
    badgeClass: "bg-amber-50 text-amber-800",
    dotClass: "bg-amber-500",
    amountClass: "text-[#111C2D]",
  },
  "31_60": {
    stripeClass: "bg-orange-500",
    badgeClass: "bg-orange-50 text-orange-800",
    dotClass: "bg-orange-500",
    amountClass: "text-[#111C2D]",
  },
  gt_60: {
    stripeClass: "bg-rose-600",
    badgeClass: "bg-rose-50 text-rose-800",
    dotClass: "bg-rose-600",
    amountClass: "text-rose-700",
  },
};

function formatRupiah(val) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(val || 0);
}

function normalizeWaPhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

export function ReportsClient() {
  const scrollerRef = useRef(null);
  const toastTimerRef = useRef(null);

  const [report, setReport] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [activeSlide, setActiveSlide] = useState(0);
  const [selectedPeriod, setSelectedPeriod] = useState("2months");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [selectedModes, setSelectedModes] = useState([]);
  const [selectedBanks, setSelectedBanks] = useState([]);
  const [clientQuery, setClientQuery] = useState("");
  const [activeBucket, setActiveBucket] = useState(null);
  const [activeMonthId, setActiveMonthId] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let active = true;
    ReportsApi.overview({
      period: selectedPeriod,
      ...(customFrom ? { from: customFrom } : {}),
      ...(customTo ? { to: customTo } : {}),
    })
      .then((data) => {
        if (!active) return;
        setReport(data);
        setLoadError(null);
        if (data.monthlyRevenue?.length) {
          setActiveMonthId((prev) =>
            prev && data.monthlyRevenue.some((m) => m.id === prev)
              ? prev
              : data.monthlyRevenue[data.monthlyRevenue.length - 1].id,
          );
        }
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : "Gagal memuat laporan.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedPeriod, customFrom, customTo]);

  function showToast(msg) {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 2600);
  }

  function handleCarouselScroll() {
    const el = scrollerRef.current;
    if (!el || !el.firstElementChild) return;
    const cardWidth = el.firstElementChild.getBoundingClientRect().width + 12;
    const index = Math.round(el.scrollLeft / cardWidth);
    setActiveSlide(Math.max(0, Math.min(2, index)));
  }

  function scrollToCard(index) {
    const el = scrollerRef.current;
    if (!el || !el.firstElementChild) return;
    const cardWidth = el.firstElementChild.getBoundingClientRect().width + 12;
    el.scrollTo({ left: index * cardWidth, behavior: "smooth" });
    setActiveSlide(index);
  }

  function toggleArrayValue(setter, value) {
    setter((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value],
    );
  }

  function resetAllFilters() {
    setSelectedPeriod("2months");
    setCustomFrom("");
    setCustomTo("");
    setSelectedModes([]);
    setSelectedBanks([]);
    setClientQuery("");
    setActiveBucket(null);
    setIsFilterOpen(false);
    showToast("Filter laporan dikembalikan ke bawaan.");
  }

  const summary = report?.summary || {
    verifiedRevenue: 0,
    paidInvoicesCount: 0,
    activeReceivables: 0,
    activeInvoicesCount: 0,
    pendingVerificationCount: 0,
    overdueAmount: 0,
    overdueCount: 0,
    avgMonthlyRevenue: 0,
  };
  const monthlyRevenue = report?.monthlyRevenue || [];
  const bankBreakdown = report?.bankBreakdown || [];
  const agingBuckets = report?.agingBuckets || [];
  const allPending = useMemo(() => report?.pendingInvoices || [], [report]);

  const selectedMonth =
    monthlyRevenue.find((m) => m.id === activeMonthId) ||
    monthlyRevenue[monthlyRevenue.length - 1] ||
    null;

  const filteredInvoices = useMemo(() => {
    return allPending.filter((inv) => {
      const matchBucket = !activeBucket || inv.bucket === activeBucket;
      const matchMode =
        selectedModes.length === 0 || selectedModes.includes(inv.mode);
      const matchBank =
        selectedBanks.length === 0 || selectedBanks.includes(inv.bankId);
      const q = clientQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        inv.clientName.toLowerCase().includes(q) ||
        inv.invoiceNumber.toLowerCase().includes(q);
      return matchBucket && matchMode && matchBank && matchQuery;
    });
  }, [allPending, activeBucket, selectedModes, selectedBanks, clientQuery]);

  const activeFilterCount =
    selectedModes.length +
    selectedBanks.length +
    (clientQuery.trim() ? 1 : 0) +
    (activeBucket ? 1 : 0) +
    (customFrom || customTo ? 1 : 0);

  const rangeText = report?.range
    ? `${formatTanggalPendek(report.range.start)} - ${formatTanggalPendek(report.range.end)}`
    : "Memuat periode...";

  const maxMonthlyNum = Math.max(0, ...monthlyRevenue.map((m) => m.amount));

  function handleExportCsv() {
    const headers = [
      "Nomor Invoice",
      "Klien",
      "Mode",
      "Rekening Tujuan",
      "Status",
      "Sisa Tagihan (IDR)",
      "Jatuh Tempo",
    ];
    const rows = filteredInvoices.map((inv) => [
      inv.invoiceNumber,
      `"${inv.clientName.replace(/"/g, '""')}"`,
      inv.modeLabel,
      `"${inv.bankLabel.replace(/"/g, '""')}"`,
      `"${inv.statusText}"`,
      inv.amount,
      formatTanggalPendek(inv.dueDate),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `laporan-keuangan-${selectedPeriod}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("Laporan keuangan (.csv) berhasil diunduh.");
  }

  async function handleExportPdf() {
    if (!report || isExportingPdf) return;

    setIsExportingPdf(true);
    try {
      const [{ pdf }, { ReportsPdfDocument }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("./reports-pdf-document"),
      ]);
      const blob = await pdf(
        <ReportsPdfDocument report={report} invoices={filteredInvoices} />,
      ).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `laporan-keuangan-${report.range.start.slice(0, 10)}-${report.range.end.slice(0, 10)}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("Laporan keuangan (.pdf) berhasil diunduh.");
    } catch (error) {
      console.error("[REPORT_PDF_EXPORT]", error);
      showToast("Gagal membuat PDF laporan. Silakan coba lagi.");
    } finally {
      setIsExportingPdf(false);
    }
  }

  return (
    <div className="flex flex-col w-full gap-4">
      <section className="-mx-4 -mt-3 rounded-b-[24px] bg-[#0a2540] px-4 pt-2 pb-5 text-white space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-[17px] font-semibold tracking-tight text-white">
              Laporan Keuangan
            </h1>
            <p className="text-[11px] text-sky-100/75 flex items-center gap-1.5 mt-0.5">
              <Calendar className="w-3 h-3 text-[#00AEF0]" aria-hidden="true" />
              <span>{rangeText}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsFilterOpen(true)}
            className="min-h-[38px] px-3 py-1.5 rounded-full bg-white/12 hover:bg-white/20 border border-white/15 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#00AEF0]" aria-hidden="true" />
            <span>Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {PERIOD_PRESETS.map((preset) => {
            const isSelected = selectedPeriod === preset.id && !customFrom && !customTo;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setCustomFrom("");
                  setCustomTo("");
                  setSelectedPeriod(preset.id);
                }}
                className={`min-h-[34px] px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#00AEF0] text-white shadow-sm shadow-[#00AEF0]/30"
                    : "bg-white/10 text-sky-100/80 hover:bg-white/15"
                }`}
              >
                {preset.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Carousel 3 Kartu Metrik Utama */}
        <div>
          <div
            ref={scrollerRef}
            onScroll={handleCarouselScroll}
            className="flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-px-4 no-scrollbar -mx-4 px-4 pb-1"
          >
            {/* Card 1: Pendapatan Terverifikasi */}
            <div className="snap-start shrink-0 w-[86%] max-w-[330px] rounded-[20px] p-4 border border-white/15 bg-white/10 backdrop-blur-xl text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-full bg-white/12 flex items-center justify-center shrink-0">
                    <BadgeCheck className="w-4 h-4 text-[#00AEF0]" aria-hidden="true" />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-200 truncate">
                    Pendapatan Terverifikasi
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold flex items-center gap-0.5 shrink-0">
                  <TrendingUp className="w-3 h-3" aria-hidden="true" />
                  Live
                </span>
              </div>

              <div className="mb-3">
                <span className="text-[10px] uppercase tracking-wider text-sky-100/70 font-semibold block">
                  Total Kas Masuk (Terverifikasi)
                </span>
                <p className="text-[24px] font-bold text-white tracking-tight tabular-nums leading-tight mt-0.5">
                  {formatRupiah(summary.verifiedRevenue)}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/10 text-[11px] text-sky-100/80">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  {summary.paidInvoicesCount} Invoice Lunas
                </span>
                <Link
                  href="/invoices?status=PAID"
                  className="font-semibold text-[#83CFFF] hover:underline flex items-center gap-0.5"
                >
                  Rincian <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Card 2: Total Piutang Aktif */}
            <div className="snap-start shrink-0 w-[86%] max-w-[330px] rounded-[20px] p-4 bg-white text-[#111C2D] shadow-lg flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-full bg-sky-100 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4 text-[#00658D]" aria-hidden="true" />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-600 truncate">
                    Piutang Berjalan
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-sky-100 text-[#00658D] text-[10px] font-bold shrink-0">
                  {summary.activeInvoicesCount} Aktif
                </span>
              </div>

              <div className="mb-3">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">
                  Menunggu Pelunasan
                </span>
                <p className="text-[24px] font-bold text-[#111C2D] tracking-tight tabular-nums leading-tight mt-0.5">
                  {formatRupiah(summary.activeReceivables)}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-600">
                <span className="text-amber-700 font-medium">
                  {summary.pendingVerificationCount} menunggu verifikasi bukti
                </span>
                <Link
                  href="/invoices?status=SENT"
                  className="font-semibold text-[#00658D] hover:underline flex items-center gap-0.5"
                >
                  Kelola <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Card 3: Lewat Jatuh Tempo */}
            <div className="snap-start shrink-0 w-[86%] max-w-[330px] rounded-[20px] p-4 bg-white text-[#111C2D] shadow-lg border border-rose-100 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-full bg-rose-100 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-4 h-4 text-rose-600" aria-hidden="true" />
                  </div>
                  <span className="text-[11px] font-semibold text-rose-700 truncate">
                    Lewat Jatuh Tempo
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold shrink-0">
                  {summary.overdueCount} Tagihan
                </span>
              </div>

              <div className="mb-3">
                <span className="text-[10px] uppercase tracking-wider text-rose-500 font-semibold block">
                  Perlu Penagihan Segera
                </span>
                <p className="text-[24px] font-bold text-rose-700 tracking-tight tabular-nums leading-tight mt-0.5">
                  {formatRupiah(summary.overdueAmount)}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-rose-50 text-[11px] text-slate-600">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-600" />
                  Follow-up via WhatsApp
                </span>
                <a
                  href="#daftar-tagihan-tertunda"
                  className="font-semibold text-rose-700 hover:underline flex items-center gap-0.5"
                >
                  Tagih <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <div className="flex justify-center items-center gap-1.5 mt-2">
            {[0, 1, 2].map((idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Kartu metrik ${idx + 1}`}
                onClick={() => scrollToCard(idx)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  activeSlide === idx
                    ? "w-5 bg-[#00AEF0]"
                    : "w-1.5 bg-white/30 hover:bg-white/50"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {loadError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
          {loadError}
        </div>
      )}

      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {selectedModes.map((modeId) => {
            const label = INVOICE_MODES.find((m) => m.id === modeId)?.label;
            return (
              <button
                key={modeId}
                type="button"
                onClick={() => toggleArrayValue(setSelectedModes, modeId)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-100 text-[#00658D] text-[11px] font-semibold cursor-pointer"
              >
                <span>Mode: {label}</span>
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            );
          })}
          {selectedBanks.map((bankId) => {
            const label = bankBreakdown.find((b) => b.id === bankId)?.bank || "Bank";
            return (
              <button
                key={bankId}
                type="button"
                onClick={() => toggleArrayValue(setSelectedBanks, bankId)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-100 text-[#00658D] text-[11px] font-semibold cursor-pointer"
              >
                <span>{label}</span>
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            );
          })}
          {activeBucket && (
            <button
              type="button"
              onClick={() => setActiveBucket(null)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-[11px] font-semibold cursor-pointer"
            >
              <span>
                {agingBuckets.find((b) => b.id === activeBucket)?.label}
              </span>
              <X className="w-3 h-3" aria-hidden="true" />
            </button>
          )}
          {clientQuery.trim() && (
            <button
              type="button"
              onClick={() => setClientQuery("")}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer"
            >
              <span>Cari: {clientQuery}</span>
              <X className="w-3 h-3" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={resetAllFilters}
            className="text-[11px] font-bold text-[#00658D] hover:underline px-1 cursor-pointer"
          >
            Reset
          </button>
        </div>
      )}

      {/* Tren Pendapatan Bulanan */}
      <section className="rounded-2xl bg-white border border-slate-200/70 p-4 shadow-[0_4px_20px_rgba(0,101,141,0.05)]">
        <div className="flex items-start justify-between gap-2 mb-4">
          <div>
            <h2 className="text-sm font-bold text-[#111C2D]">
              Tren Pendapatan Bulanan
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              6 Bulan Terakhir (Ketuk batang untuk detail)
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-sky-50 text-[#00658D] text-[11px] font-bold flex items-center gap-1 whitespace-nowrap shrink-0">
            <LineChart className="w-3.5 h-3.5" aria-hidden="true" />
            6 Bln
          </span>
        </div>

        {isLoading && monthlyRevenue.length === 0 ? (
          <div className="h-36 rounded-xl bg-slate-50 animate-pulse" />
        ) : (
          <>
            <div className="flex gap-2">
              <div className="flex-1 flex flex-col">
                <div className="relative h-36 flex items-end justify-between gap-1.5 border-b border-slate-200 px-1">
                  <div className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-slate-100" />
                  <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-slate-100" />

                  {monthlyRevenue.map((item) => {
                    const isSelected = selectedMonth?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveMonthId(item.id)}
                        className="relative z-10 flex-1 h-full flex flex-col justify-end items-center group cursor-pointer focus:outline-none"
                      >
                        <span
                          className={`text-[9.5px] mb-1 whitespace-nowrap tabular-nums transition-colors ${
                            isSelected
                              ? "font-bold text-[#00658D]"
                              : "font-medium text-slate-400 group-hover:text-slate-600"
                          }`}
                        >
                          {item.shortLabel}
                        </span>
                        <div className="w-full flex justify-center items-end h-[108px]">
                          <div
                            style={{ height: `${item.heightPct}%` }}
                            className={`w-5 sm:w-6 rounded-t-md transition-all ${
                              isSelected
                                ? "bg-gradient-to-t from-[#00658D] to-[#00AEF0] shadow-sm shadow-[#00AEF0]/30"
                                : "bg-sky-100 group-hover:bg-sky-200"
                            }`}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between gap-1.5 px-1 pt-2">
                  {monthlyRevenue.map((item) => {
                    const isSelected = selectedMonth?.id === item.id;
                    return (
                      <span
                        key={item.id}
                        className={`flex-1 text-center text-[10px] ${
                          isSelected
                            ? "font-bold text-[#00658D]"
                            : "font-medium text-slate-500"
                        }`}
                      >
                        {item.month}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="w-11 h-36 flex flex-col justify-between text-right text-[9.5px] font-medium text-slate-400 shrink-0 select-none pb-0.5">
                <span>{maxMonthlyNum >= 1_000_000 ? `${Math.round(maxMonthlyNum / 1_000_000)} Jt` : formatRupiah(maxMonthlyNum)}</span>
                <span>{maxMonthlyNum >= 1_000_000 ? `${Math.round(maxMonthlyNum / 2_000_000)} Jt` : ""}</span>
                <span>0</span>
              </div>
            </div>

            {selectedMonth && (
              <div className="flex flex-wrap items-center justify-between gap-2 mt-3 bg-slate-50 rounded-xl px-3 py-2">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#00658D] shrink-0" />
                  <span className="text-[11px] text-slate-700 font-semibold">
                    {selectedMonth.month} {selectedMonth.year}: {formatRupiah(selectedMonth.amount)}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[#00658D]">
                  <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="text-[11px] font-semibold">
                    Rata-rata: {formatRupiah(summary.avgMonthlyRevenue)}/bln
                  </span>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* Rekening Penerimaan */}
      <section className="rounded-2xl bg-white border border-slate-200/70 p-4 shadow-[0_4px_20px_rgba(0,101,141,0.05)]">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Landmark className="w-4 h-4 text-[#00658D]" aria-hidden="true" />
            <h2 className="text-sm font-bold text-[#111C2D]">
              Masuk per Rekening &amp; QRIS
            </h2>
          </div>
          <Link
            href="/settings/bank"
            className="text-[11px] font-bold text-[#00AEF0] hover:text-[#00658D]"
          >
            Atur Rekening
          </Link>
        </div>

        {bankBreakdown.length === 0 ? (
          <p className="text-xs text-slate-500">
            Belum ada rekening bank terdaftar.
          </p>
        ) : (
          <div className="space-y-2.5">
            {bankBreakdown.map((bank) => (
              <div key={bank.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#111C2D]">
                    {bank.bank}{" "}
                    <span className="text-[11px] font-normal text-slate-400">
                      · {bank.account}
                    </span>
                  </span>
                  <span className="font-bold text-[#111C2D] tabular-nums">
                    {formatRupiah(bank.amount)}
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#00AEF0] to-[#00658D]"
                    style={{ width: `${bank.share}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Aging Piutang (4 Kategori) */}
      <section className="rounded-2xl bg-white border border-slate-200/70 p-4 shadow-[0_4px_20px_rgba(0,101,141,0.05)]">
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-4 rounded-full bg-[#00658D]" />
            <h2 className="text-sm font-bold text-[#111C2D]">
              Aging Piutang (4 Kategori)
            </h2>
          </div>
          <span className="text-[11px] font-bold text-slate-500">
            Total {formatRupiah(summary.activeReceivables)}
          </span>
        </div>

        <p className="text-[11px] text-slate-500 mb-3">
          Ketuk kategori untuk menyaring daftar tagihan tertunda.
        </p>

        <div className="w-full h-2.5 rounded-full bg-slate-100 flex overflow-hidden mb-3">
          {agingBuckets.map((bucket) => {
            const style = BUCKET_VISUAL[bucket.id] || BUCKET_VISUAL.current;
            return (
              <div
                key={bucket.id}
                className={`h-full ${style.barClass}`}
                style={{ width: `${bucket.percent}%` }}
                title={bucket.label}
              />
            );
          })}
        </div>

        <div className="space-y-2">
          {agingBuckets.map((bucket) => {
            const style = BUCKET_VISUAL[bucket.id] || BUCKET_VISUAL.current;
            const isSelected = activeBucket === bucket.id;
            return (
              <button
                key={bucket.id}
                type="button"
                onClick={() =>
                  setActiveBucket((prev) =>
                    prev === bucket.id ? null : bucket.id,
                  )
                }
                className={`w-full text-left p-2.5 rounded-xl transition-all cursor-pointer border ${
                  isSelected
                    ? "border-[#00AEF0] bg-sky-50/70 ring-2 ring-[#00AEF0]/20"
                    : "border-slate-100 bg-slate-50/70 hover:bg-slate-100/80"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${style.barClass}`}
                    />
                    <span className={`text-xs font-semibold truncate ${style.titleClass}`}>
                      {bucket.label}
                    </span>
                  </div>
                  <span className={`text-xs sm:text-sm font-bold tabular-nums shrink-0 ${style.titleClass}`}>
                    {formatRupiah(bucket.amount)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-1 pl-4">
                  <span className={`text-[11px] truncate ${style.noteClass}`}>
                    {bucket.percent}% · {bucket.note}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${style.badgeClass}`}
                  >
                    {bucket.count} Invoice
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Daftar Tagihan Tertunda */}
      <section id="daftar-tagihan-tertunda">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-[#111C2D]">
              Daftar Tagihan Tertunda
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-slate-200/80 text-slate-700 text-[10px] font-bold">
              {filteredInvoices.length}
            </span>
          </div>
          <Link
            href="/invoices?status=OVERDUE"
            className="text-[11px] font-bold text-[#00AEF0] hover:text-[#00658D] flex items-center"
          >
            Semua <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        {filteredInvoices.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200/70 p-6 text-center">
            <p className="text-xs font-semibold text-slate-600">
              {allPending.length === 0
                ? "Tidak ada tagihan tertunda saat ini."
                : "Tidak ada tagihan yang cocok dengan filter saat ini."}
            </p>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-2 text-xs font-bold text-[#00658D] hover:underline cursor-pointer"
              >
                Reset Filter
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {filteredInvoices.map((inv) => {
              const vis = INVOICE_VISUAL[inv.bucket] || INVOICE_VISUAL.current;
              const waPhone = normalizeWaPhone(inv.phone);
              const waText = encodeURIComponent(
                `Halo ${inv.clientName}, mengingatkan tagihan ${inv.invoiceNumber} (${inv.modeLabel}) sebesar ${formatRupiah(inv.amount)} dengan jatuh tempo ${formatTanggalPendek(inv.dueDate)}. Terima kasih.`,
              );
              return (
                <div
                  key={inv.id}
                  className="p-3.5 rounded-2xl bg-white border border-slate-200/70 shadow-[0_4px_20px_rgba(0,101,141,0.05)] relative overflow-hidden flex flex-col gap-2"
                >
                  <div
                    className={`w-1.5 absolute inset-y-0 left-0 ${vis.stripeClass}`}
                  />

                  <div className="flex items-start justify-between gap-2 pl-2">
                    <div className="min-w-0">
                      <span className="text-[10.5px] font-medium text-slate-500 block truncate">
                        {inv.invoiceNumber} · {inv.modeLabel} · {inv.bankLabel}
                      </span>
                      <h3 className="text-sm font-semibold text-[#111C2D] truncate">
                        {inv.clientName}
                      </h3>
                    </div>
                    <span
                      className={`text-sm font-bold tabular-nums shrink-0 ${vis.amountClass}`}
                    >
                      {formatRupiah(inv.amount)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pl-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold inline-flex items-center gap-1.5 ${vis.badgeClass}`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${vis.dotClass}`}
                      />
                      {inv.statusText}
                    </span>
                    <span className="text-[10.5px] text-slate-400">
                      Tempo: {formatTanggalPendek(inv.dueDate)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pl-2 pt-1">
                    {inv.status === "PENDING_VERIFICATION" ? (
                      <Link
                        href={`/invoices/${inv.id}/verify`}
                        className="min-h-[40px] flex-1 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <span>Verifikasi Bukti</span>
                      </Link>
                    ) : waPhone ? (
                      <a
                        href={`https://wa.me/${waPhone}?text=${waText}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[40px] flex-1 px-3 py-2 rounded-xl bg-[#ecfdf5] text-[#059669] border border-[#a7f3d0]/80 hover:bg-[#d1fae5] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Tagih WA</span>
                      </a>
                    ) : null}
                    <Link
                      href={`/invoices/${inv.id}`}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200/80 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                    >
                      <span>Rincian</span>
                      <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Bar Ekspor */}
      <section className="pt-1 pb-4">
        <div className="rounded-2xl p-2 bg-white border border-slate-200/80 shadow-[0_8px_24px_rgba(0,101,141,0.08)] flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="min-h-[44px] flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-xs font-bold flex items-center justify-center gap-2 px-3 py-2 transition-all cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
            <span>Unduh Excel</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={!report || isExportingPdf}
            aria-busy={isExportingPdf}
            className="min-h-[44px] flex-1 rounded-xl bg-gradient-to-r from-[#00AEF0] to-[#00658D] hover:opacity-95 active:scale-[0.98] text-white text-xs font-bold flex items-center justify-center gap-2 px-3 py-2 transition-all cursor-pointer disabled:cursor-wait disabled:opacity-60"
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>{isExportingPdf ? "Membuat PDF..." : "Unduh PDF"}</span>
          </button>
        </div>
      </section>

      {/* Filter Bottom Sheet Modal */}
      {isFilterOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="filter-sheet-title"
          onClick={() => setIsFilterOpen(false)}
        >
          <div
            className="w-full max-w-[480px] bg-white rounded-t-3xl p-5 shadow-[0_-10px_40px_rgba(0,0,0,0.15)] max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-1.5 rounded-full bg-slate-200 mx-auto mb-4" />

            <div className="flex items-center justify-between mb-4">
              <h3 id="filter-sheet-title" className="text-base font-bold text-[#111C2D]">
                Filter Laporan Keuangan
              </h3>
              <button
                type="button"
                aria-label="Tutup filter"
                onClick={() => setIsFilterOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Rentang Periode + Kustom Tanggal */}
            <div className="mb-4 space-y-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block">
                Rentang Periode
              </span>
              <div className="grid grid-cols-2 gap-2">
                {PERIOD_PRESETS.map((preset) => {
                  const active = selectedPeriod === preset.id && !customFrom && !customTo;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setCustomFrom("");
                        setCustomTo("");
                        setSelectedPeriod(preset.id);
                      }}
                      className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold transition-all text-left cursor-pointer ${
                        active
                          ? "bg-[#00658D] text-white shadow-sm"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200/70"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 block mb-1">
                    Dari Tanggal
                  </span>
                  <input
                    type="date"
                    value={customFrom}
                    onChange={(e) => setCustomFrom(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-xl bg-slate-100 text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#00AEF0]"
                  />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 block mb-1">
                    Sampai Tanggal
                  </span>
                  <input
                    type="date"
                    value={customTo}
                    onChange={(e) => setCustomTo(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-xl bg-slate-100 text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#00AEF0]"
                  />
                </div>
              </div>
            </div>

            {/* Pencarian Klien */}
            <div className="mb-4">
              <label
                htmlFor="filter-client-search"
                className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-2"
              >
                Cari Pelanggan / No. Invoice
              </label>
              <div className="relative">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5"
                  aria-hidden="true"
                />
                <input
                  id="filter-client-search"
                  type="text"
                  value={clientQuery}
                  onChange={(e) => setClientQuery(e.target.value)}
                  placeholder="Contoh: Sinergi atau INV/2026..."
                  className="w-full min-h-[44px] rounded-xl bg-slate-100 pl-10 pr-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00AEF0]"
                />
              </div>
            </div>

            {/* Mode Invoice */}
            <div className="mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-2">
                Mode Invoice
              </span>
              <div className="flex flex-wrap gap-2">
                {INVOICE_MODES.map((mode) => {
                  const active = selectedModes.includes(mode.id);
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => toggleArrayValue(setSelectedModes, mode.id)}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                        active
                          ? "bg-[#00AEF0]/15 border-[#00AEF0] text-[#00658D]"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Rekening Tujuan */}
            {bankBreakdown.length > 0 && (
              <div className="mb-5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-2">
                  Rekening Pembayaran
                </span>
                <div className="flex flex-col gap-2">
                  {bankBreakdown.map((bank) => {
                    const checked = selectedBanks.includes(bank.id);
                    return (
                      <label
                        key={bank.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/60 cursor-pointer"
                      >
                        <span className="text-xs font-medium text-slate-700">
                          {bank.bank} ({bank.account})
                        </span>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleArrayValue(setSelectedBanks, bank.id)}
                          className="w-4 h-4 accent-[#00658D] rounded shrink-0 cursor-pointer"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={resetAllFilters}
                className="min-h-[46px] px-5 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold hover:bg-slate-200 active:scale-95 transition-all cursor-pointer"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsFilterOpen(false);
                  showToast("Filter laporan berhasil diterapkan.");
                }}
                className="min-h-[46px] flex-1 rounded-xl bg-gradient-to-r from-[#00AEF0] to-[#00658D] text-white text-sm font-bold active:scale-95 transition-all shadow-md cursor-pointer"
              >
                Terapkan Filter
              </button>
            </div>
          </div>
        </div>
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-16 inset-x-4 z-50 pointer-events-none flex justify-center"
        >
          <div className="max-w-sm rounded-xl px-3.5 py-2.5 bg-[#111C2D] text-white shadow-xl flex items-center gap-2 text-xs font-medium">
            <CheckCircle2
              className="w-4 h-4 text-emerald-400 shrink-0"
              aria-hidden="true"
            />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}
    </div>
  );
}
