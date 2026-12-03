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

const PERIOD_PRESETS = [
  {
    id: "month",
    shortLabel: "Bulan Ini",
    label: "Bulan Ini (Feb 2026)",
    rangeText: "1 - 28 Feb 2026",
    multiplier: 0.55,
    growth: "+12.1%",
  },
  {
    id: "2months",
    shortLabel: "2 Bulan",
    label: "2 Bulan Terakhir",
    rangeText: "1 Jan - 28 Feb 2026",
    multiplier: 1,
    growth: "+18.4%",
  },
  {
    id: "q1",
    shortLabel: "Kuartal 1",
    label: "Kuartal 1 (Q1 2026)",
    rangeText: "1 Jan - 31 Mar 2026",
    multiplier: 1.25,
    growth: "+24.6%",
  },
  {
    id: "all",
    shortLabel: "6 Bulan",
    label: "6 Bulan Terakhir",
    rangeText: "1 Sep 2025 - 28 Feb 2026",
    multiplier: 1.8,
    growth: "+38.0%",
  },
];

const INVOICE_MODES = [
  { id: "service", label: "Jasa" },
  { id: "product", label: "Produk" },
  { id: "project_milestone", label: "Proyek / Termin" },
];

const BANK_ACCOUNTS = [
  { id: "bca", bank: "Bank BCA", account: "8820192831", amount: 82500000, share: 56 },
  { id: "mandiri", bank: "Bank Mandiri", account: "1140009812", amount: 48000000, share: 32 },
  { id: "qris", bank: "QRIS Statis", account: "NMID 936008", amount: 18000000, share: 12 },
];

const MONTHLY_REVENUE = [
  { id: "sep", month: "Sep", shortLabel: "68 Jt", amount: 68000000, heightPct: 45 },
  { id: "okt", month: "Okt", shortLabel: "82 Jt", amount: 82000000, heightPct: 55 },
  { id: "nov", month: "Nov", shortLabel: "95 Jt", amount: 95000000, heightPct: 63 },
  { id: "des", month: "Des", shortLabel: "110 Jt", amount: 110000000, heightPct: 73 },
  { id: "jan", month: "Jan", shortLabel: "125 Jt", amount: 125000000, heightPct: 83 },
  {
    id: "feb",
    month: "Feb",
    shortLabel: "148,5 Jt",
    amount: 148500000,
    heightPct: 99,
    isPeak: true,
  },
];

const AGING_BUCKETS = [
  {
    id: "current",
    label: "Belum Jatuh Tempo",
    amount: 25700000,
    percent: 60,
    note: "Menunggu pelunasan & verifikasi",
    countLabel: "7 Invoice",
    barClass: "bg-emerald-500",
    badgeClass: "bg-emerald-100 text-emerald-800",
    titleClass: "text-[#111C2D]",
    noteClass: "text-slate-500",
  },
  {
    id: "1_30",
    label: "1 - 30 Hari Terlambat",
    amount: 8600000,
    percent: 20,
    note: "Perlu pengingat WhatsApp",
    countLabel: "3 Invoice",
    barClass: "bg-amber-400",
    badgeClass: "bg-amber-100 text-amber-900",
    titleClass: "text-[#111C2D]",
    noteClass: "text-slate-500",
  },
  {
    id: "31_60",
    label: "31 - 60 Hari Terlambat",
    amount: 5500000,
    percent: 13,
    note: "Eskalasi penagihan",
    countLabel: "1 Invoice",
    barClass: "bg-orange-500",
    badgeClass: "bg-orange-100 text-orange-900",
    titleClass: "text-[#111C2D]",
    noteClass: "text-slate-500",
  },
  {
    id: "gt_60",
    label: "> 60 Hari Terlambat",
    amount: 3000000,
    percent: 7,
    note: "Risiko tinggi gagal bayar",
    countLabel: "1 Invoice",
    barClass: "bg-rose-600",
    badgeClass: "bg-rose-100 text-rose-800",
    titleClass: "text-rose-700",
    noteClass: "text-rose-600",
  },
];

const REPORT_INVOICES = [
  {
    id: "inv-015",
    invoiceNumber: "INV/2026/01/015",
    clientName: "Studio Desain Sinergi",
    mode: "service",
    modeLabel: "Jasa",
    bankId: "bca",
    bankLabel: "BCA",
    status: "OVERDUE",
    statusText: "13 Hari Terlambat",
    amount: 4300000,
    dueDate: "15 Feb 2026",
    bucket: "1_30",
    phone: "6285712345678",
    stripeClass: "bg-amber-400",
    badgeClass: "bg-amber-50 text-amber-800",
    dotClass: "bg-amber-500",
    amountClass: "text-[#111C2D]",
  },
  {
    id: "inv-089",
    invoiceNumber: "INV/2025/12/089",
    clientName: "PT Nusantara Digital Kreasindo",
    mode: "project_milestone",
    modeLabel: "Proyek / Termin",
    bankId: "mandiri",
    bankLabel: "Mandiri",
    status: "OVERDUE",
    statusText: "68 Hari Terlambat",
    amount: 3000000,
    dueDate: "22 Des 2025",
    bucket: "gt_60",
    phone: "6281399887766",
    stripeClass: "bg-rose-600",
    badgeClass: "bg-rose-50 text-rose-800",
    dotClass: "bg-rose-600",
    amountClass: "text-rose-700",
  },
  {
    id: "inv-003",
    invoiceNumber: "INV/2026/01/003",
    clientName: "CV Mitra Berkah Konstruksi",
    mode: "project_milestone",
    modeLabel: "Proyek / Termin",
    bankId: "bca",
    bankLabel: "BCA",
    status: "OVERDUE",
    statusText: "38 Hari Terlambat",
    amount: 5500000,
    dueDate: "20 Jan 2026",
    bucket: "31_60",
    phone: "6281298765432",
    stripeClass: "bg-orange-500",
    badgeClass: "bg-orange-50 text-orange-800",
    dotClass: "bg-orange-500",
    amountClass: "text-[#111C2D]",
  },
  {
    id: "inv-001",
    invoiceNumber: "INV/2026/02/001",
    clientName: "PT Maju Bersama Teknologi",
    mode: "product",
    modeLabel: "Produk",
    bankId: "qris",
    bankLabel: "QRIS",
    status: "PENDING_VERIFICATION",
    statusText: "Menunggu Verifikasi",
    amount: 8500000,
    dueDate: "28 Feb 2026",
    bucket: "current",
    phone: "6281377665544",
    stripeClass: "bg-emerald-500",
    badgeClass: "bg-sky-50 text-[#00658D]",
    dotClass: "bg-[#00AEF0]",
    amountClass: "text-[#111C2D]",
  },
];

function formatRupiah(val) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(val);
}

/**
 * Halaman Laporan Keuangan InvoiceKu: ringkasan arus kas, tren omset, aging piutang,
 * penerimaan per rekening manual/QRIS, dan tindak lanjut tagihan tertunda.
 */
export function ReportsClient() {
  const scrollerRef = useRef(null);
  const toastTimerRef = useRef(null);

  const [activeSlide, setActiveSlide] = useState(0);
  const [selectedPeriod, setSelectedPeriod] = useState("2months");
  const [selectedModes, setSelectedModes] = useState([]);
  const [selectedBanks, setSelectedBanks] = useState([]);
  const [clientQuery, setClientQuery] = useState("");
  const [activeBucket, setActiveBucket] = useState(null);
  const [activeMonthId, setActiveMonthId] = useState("feb");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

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
    setSelectedModes([]);
    setSelectedBanks([]);
    setClientQuery("");
    setActiveBucket(null);
    setIsFilterOpen(false);
    showToast("Filter laporan dikembalikan ke bawaan.");
  }

  const currentPeriod =
    PERIOD_PRESETS.find((p) => p.id === selectedPeriod) || PERIOD_PRESETS[1];

  const selectedMonth =
    MONTHLY_REVENUE.find((m) => m.id === activeMonthId) || MONTHLY_REVENUE[5];

  const filteredInvoices = useMemo(() => {
    return REPORT_INVOICES.filter((inv) => {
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
  }, [activeBucket, selectedModes, selectedBanks, clientQuery]);

  const activeFilterCount =
    selectedModes.length +
    selectedBanks.length +
    (clientQuery.trim() ? 1 : 0) +
    (activeBucket ? 1 : 0);

  const verifiedRevenue = Math.round(148500000 * currentPeriod.multiplier);
  const activeReceivables = Math.round(42800000 * currentPeriod.multiplier);
  const overdueAmount = 12800000;

  function handleExportCsv() {
    const headers = [
      "Nomor Invoice",
      "Klien",
      "Mode",
      "Rekening Tujuan",
      "Status",
      "Nominal (IDR)",
      "Jatuh Tempo",
    ];
    const rows = filteredInvoices.map((inv) => [
      inv.invoiceNumber,
      `"${inv.clientName}"`,
      inv.modeLabel,
      inv.bankLabel,
      `"${inv.statusText}"`,
      inv.amount,
      inv.dueDate,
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

  return (
    <div className="flex flex-col w-full gap-4">
      {/* Header Navy Terintegrasi dengan AppShell (konsisten dengan Beranda) */}
      <section className="-mx-4 -mt-3 rounded-b-[24px] bg-[#0a2540] px-4 pt-2 pb-5 text-white space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-[17px] font-semibold tracking-tight text-white">
              Laporan Keuangan
            </h1>
            <p className="text-[11px] text-sky-100/75 flex items-center gap-1.5 mt-0.5">
              <Calendar className="w-3 h-3 text-[#00AEF0]" aria-hidden="true" />
              <span>{currentPeriod.rangeText}</span>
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

        {/* Quick Period Selector */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {PERIOD_PRESETS.map((preset) => {
            const isSelected = selectedPeriod === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setSelectedPeriod(preset.id)}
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
                  {currentPeriod.growth}
                </span>
              </div>

              <div className="mb-3">
                <span className="text-[10px] uppercase tracking-wider text-sky-100/70 font-semibold block">
                  Total Kas Masuk (Lunas)
                </span>
                <p className="text-[24px] font-bold text-white tracking-tight tabular-nums leading-tight mt-0.5">
                  {formatRupiah(verifiedRevenue)}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/10 text-[11px] text-sky-100/80">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  28 Invoice Lunas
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
                  12 Aktif
                </span>
              </div>

              <div className="mb-3">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">
                  Menunggu Pelunasan
                </span>
                <p className="text-[24px] font-bold text-[#111C2D] tracking-tight tabular-nums leading-tight mt-0.5">
                  {formatRupiah(activeReceivables)}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-600">
                <span className="text-amber-700 font-medium">
                  1 menunggu verifikasi bukti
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
                  3 Tagihan
                </span>
              </div>

              <div className="mb-3">
                <span className="text-[10px] uppercase tracking-wider text-rose-500 font-semibold block">
                  Perlu Penagihan Segera
                </span>
                <p className="text-[24px] font-bold text-rose-700 tracking-tight tabular-nums leading-tight mt-0.5">
                  {formatRupiah(overdueAmount)}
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

          {/* Indikator Slide */}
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

      {/* Active Filter Chips (hanya muncul jika filter aktif) */}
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
            const label = BANK_ACCOUNTS.find((b) => b.id === bankId)?.bank;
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
                {AGING_BUCKETS.find((b) => b.id === activeBucket)?.label}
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

      {/* Tren Pendapatan Bulanan (Grid Rapi Tanpa Overlap) */}
      <section className="rounded-2xl bg-white border border-slate-200/70 p-4 shadow-[0_4px_20px_rgba(0,101,141,0.05)]">
        <div className="flex items-start justify-between gap-2 mb-4">
          <div>
            <h2 className="text-sm font-bold text-[#111C2D]">
              Tren Pendapatan Bulanan
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Sep 2025 - Feb 2026 (Ketuk batang untuk detail)
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-sky-50 text-[#00658D] text-[11px] font-bold flex items-center gap-1 whitespace-nowrap shrink-0">
            <LineChart className="w-3.5 h-3.5" aria-hidden="true" />
            +38%
          </span>
        </div>

        <div className="flex gap-2">
          {/* Plot Area */}
          <div className="flex-1 flex flex-col">
            <div className="relative h-36 flex items-end justify-between gap-1.5 border-b border-slate-200 px-1">
              {/* Garis Referensi Grid */}
              <div className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-slate-100" />
              <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-slate-100" />

              {MONTHLY_REVENUE.map((item) => {
                const isSelected = activeMonthId === item.id;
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

            {/* Label Bulan di Bawah Garis */}
            <div className="flex items-center justify-between gap-1.5 px-1 pt-2">
              {MONTHLY_REVENUE.map((item) => {
                const isSelected = activeMonthId === item.id;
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

          {/* Sumbu Y Terpisah di Kanan */}
          <div className="w-9 h-36 flex flex-col justify-between text-right text-[9.5px] font-medium text-slate-400 shrink-0 select-none pb-0.5">
            <span>150 Jt</span>
            <span>75 Jt</span>
            <span>0</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 mt-3 bg-slate-50 rounded-xl px-3 py-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#00658D] shrink-0" />
            <span className="text-[11px] text-slate-700 font-semibold">
              {selectedMonth.month} 2026: {formatRupiah(selectedMonth.amount)}
            </span>
          </div>
          <div className="flex items-center gap-1 text-[#00658D]">
            <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="text-[11px] font-semibold">
              Rata-rata: Rp 104,7 Jt/bln
            </span>
          </div>
        </div>
      </section>

      {/* Rekening Penerimaan (Sesuai BankAccount di Prisma Schema) */}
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

        <div className="space-y-2.5">
          {BANK_ACCOUNTS.map((bank) => (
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
            Total Rp 42,8 Jt
          </span>
        </div>

        <p className="text-[11px] text-slate-500 mb-3">
          Ketuk kategori untuk menyaring daftar tagihan tertunda.
        </p>

        <div className="w-full h-2.5 rounded-full bg-slate-100 flex overflow-hidden mb-3">
          {AGING_BUCKETS.map((bucket) => (
            <div
              key={bucket.id}
              className={`h-full ${bucket.barClass}`}
              style={{ width: `${bucket.percent}%` }}
              title={bucket.label}
            />
          ))}
        </div>

        <div className="space-y-2">
          {AGING_BUCKETS.map((bucket) => {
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
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${bucket.barClass}`}
                    />
                    <span className={`text-xs font-semibold truncate ${bucket.titleClass}`}>
                      {bucket.label}
                    </span>
                  </div>
                  <span className={`text-xs sm:text-sm font-bold tabular-nums shrink-0 ${bucket.titleClass}`}>
                    {formatRupiah(bucket.amount)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-1 pl-4">
                  <span className={`text-[11px] truncate ${bucket.noteClass}`}>
                    {bucket.percent}% · {bucket.note}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${bucket.badgeClass}`}
                  >
                    {bucket.countLabel}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Daftar Tagihan Tertunda & Perlu Tindakan */}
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
              Tidak ada tagihan yang cocok dengan filter saat ini.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-2 text-xs font-bold text-[#00658D] hover:underline cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {filteredInvoices.map((inv) => {
              const waText = encodeURIComponent(
                `Halo ${inv.clientName}, mengingatkan tagihan ${inv.invoiceNumber} (${inv.modeLabel}) sebesar ${formatRupiah(inv.amount)} dengan jatuh tempo ${inv.dueDate}. Terima kasih.`,
              );
              return (
                <div
                  key={inv.id}
                  className="p-3.5 rounded-2xl bg-white border border-slate-200/70 shadow-[0_4px_20px_rgba(0,101,141,0.05)] relative overflow-hidden flex flex-col gap-2"
                >
                  <div
                    className={`w-1.5 absolute inset-y-0 left-0 ${inv.stripeClass}`}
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
                      className={`text-sm font-bold tabular-nums shrink-0 ${inv.amountClass}`}
                    >
                      {formatRupiah(inv.amount)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pl-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold inline-flex items-center gap-1.5 ${inv.badgeClass}`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${inv.dotClass}`}
                      />
                      {inv.statusText}
                    </span>
                    <span className="text-[10.5px] text-slate-400">
                      Tempo: {inv.dueDate}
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
                    ) : (
                      <a
                        href={`https://wa.me/${inv.phone}?text=${waText}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[40px] flex-1 px-3 py-2 rounded-xl bg-[#ecfdf5] text-[#059669] border border-[#a7f3d0]/80 hover:bg-[#d1fae5] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Tagih WA</span>
                      </a>
                    )}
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

      {/* Bar Ekspor di Bawah Konten (tidak menutupi kartu saat scroll) */}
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
            onClick={() => {
              showToast("Menyiapkan ringkasan dokumen PDF...");
              if (typeof window !== "undefined") window.print();
            }}
            className="min-h-[44px] flex-1 rounded-xl bg-gradient-to-r from-[#00AEF0] to-[#00658D] hover:opacity-95 active:scale-[0.98] text-white text-xs font-bold flex items-center justify-center gap-2 px-3 py-2 transition-all cursor-pointer"
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>Unduh PDF</span>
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

            {/* Rentang Periode */}
            <div className="mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-2">
                Rentang Periode
              </span>
              <div className="grid grid-cols-2 gap-2">
                {PERIOD_PRESETS.map((preset) => {
                  const active = selectedPeriod === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSelectedPeriod(preset.id)}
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

            {/* Mode Invoice (Sesuai SRS & schema.prisma) */}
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
            <div className="mb-5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-2">
                Rekening Pembayaran
              </span>
              <div className="flex flex-col gap-2">
                {BANK_ACCOUNTS.map((bank) => {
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

      {/* Toast Notification */}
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
