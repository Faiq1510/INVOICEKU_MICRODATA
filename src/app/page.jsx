// src/app/page.jsx
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  PlusCircle,
  Users,
  Landmark,
  BarChart3,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  ChevronRight,
  FolderOpen,
  Package,
  Layers,
  MessageCircle,
} from "lucide-react";

// -------------------------------------------------------------
// DATA SIMULASI (Representasi skema PostgreSQL: Invoice & Tenant)
// -------------------------------------------------------------
const DUMMY_METRICS = {
  totalRevenue: 24500000,
  pendingReceivables: 12800000,
  overdueCount: 2,
};

const DUMMY_INVOICES = [
  {
    id: "inv-001",
    invoiceNumber: "INV/2026/02/001",
    clientName: "PT Maju Bersama Teknologi",
    projectName: "Pembuatan Website E-Commerce",
    amount: 8500000,
    dueDate: "28 Feb 2026",
    status: "PENDING_VERIFICATION",
    mode: "Jasa",
    phone: "6281234567890",
  },
  {
    id: "inv-002",
    invoiceNumber: "INV/2026/02/002",
    clientName: "CV Kreatif Nusantara",
    projectName: "Cetak Hardbox Custom 500 Pcs",
    amount: 7500000,
    dueDate: "02 Mar 2026",
    status: "SENT",
    mode: "Produk",
    phone: "6281298765432",
  },
  {
    id: "inv-003",
    invoiceNumber: "INV/2026/02/003",
    clientName: "Digital Media Corp",
    projectName: "Termin 1 (DP 30%) Revamp UI/UX Mobile App",
    amount: 18000000,
    dueDate: "20 Feb 2026",
    status: "PAID",
    mode: "Proyek",
    phone: "6281311223344",
  },
  {
    id: "inv-004",
    invoiceNumber: "INV/2026/01/015",
    clientName: "Studio Desain Sinergi",
    projectName: "UI/UX Redesign System Enterprise",
    amount: 4300000,
    dueDate: "15 Feb 2026 (Lewat 12 Hari)",
    status: "OVERDUE",
    mode: "Jasa",
    phone: "6285712345678",
  },
];

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("ALL");

  const filteredInvoices = DUMMY_INVOICES.filter((inv) => {
    if (activeTab === "ALL") return true;
    return inv.status === activeTab;
  });

  const formatRupiah = (val) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  // Helper Ikon Mode Invoice
  const getModeIcon = (mode, status) => {
    if (status === "OVERDUE") {
      return (
        <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
          <AlertCircle className="w-5 h-5" />
        </div>
      );
    }
    if (status === "PAID") {
      return (
        <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-5 h-5" />
        </div>
      );
    }
    if (mode === "Produk") {
      return (
        <div className="w-10 h-10 rounded-xl bg-sky-100 text-[#00658D] flex items-center justify-center shrink-0">
          <Package className="w-5 h-5" />
        </div>
      );
    }
    if (mode === "Proyek") {
      return (
        <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
          <Layers className="w-5 h-5" />
        </div>
      );
    }
    return (
      <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
        <FolderOpen className="w-5 h-5" />
      </div>
    );
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "PENDING_VERIFICATION":
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3 h-3" /> Verifikasi Bukti
          </span>
        );
      case "PAID":
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3" /> Lunas
          </span>
        );
      case "OVERDUE":
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <AlertCircle className="w-3 h-3" /> Lewat Tempo
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-[#00658D] border border-blue-200">
            <ArrowUpRight className="w-3 h-3" /> Belum Bayar
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* ======================================================== */}
      {/* 1. HERO CARDS (Top Row: Keuangan & Tren)                 */}
      {/* ======================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card Kiri: Dark Navy-Cyan Glass (Lebar 2 Kolom) */}
        <div className="md:col-span-2 hero-card-glass text-white rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                TOTAL ARUS KAS MASUK (LUNAS)
              </span>
              <span className="text-[11px] bg-white/10 backdrop-blur-md border border-white/20 text-slate-200 px-3 py-1 rounded-full font-medium">
                Bulan Ini (Februari 2026)
              </span>
            </div>

            <div className="flex items-baseline gap-3">
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                {formatRupiah(DUMMY_METRICS.totalRevenue)}
              </h1>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-500/30">
                +18.4% vs bulan lalu
              </span>
            </div>
          </div>

          {/* Subcard Piutang & Overdue */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-6 mt-4 border-t border-white/10">
            <div className="hero-subcard-glass rounded-2xl p-3.5 flex items-center justify-between">
              <div>
                <p className="text-slate-300 text-[11px] font-medium">
                  Piutang Berjalan
                </p>
                <p className="text-base font-bold text-white mt-0.5">
                  {formatRupiah(DUMMY_METRICS.pendingReceivables)}
                </p>
              </div>
            </div>

            <div className="hero-subcard-glass rounded-2xl p-3.5 flex items-center justify-between">
              <div>
                <p className="text-slate-300 text-[11px] font-medium">
                  Tagihan Overdue
                </p>
                <p className="text-base font-bold text-rose-300 mt-0.5">
                  {DUMMY_METRICS.overdueCount} Tagihan
                </p>
              </div>
              <button
                onClick={() => setActiveTab("OVERDUE")}
                className="px-3 py-1 bg-rose-500 hover:bg-rose-600 text-white rounded-full text-xs font-bold transition-colors cursor-pointer"
              >
                Tindak &gt;
              </button>
            </div>
          </div>
        </div>

        {/* Card Kanan: Tren Penerimaan Mingguan */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#111C2D]">
                Tren Arus Kas
              </h3>
              <span className="text-[11px] text-[#00658D] font-semibold bg-[#00AEF0]/10 px-2 py-0.5 rounded-full">
                4 Minggu Terakhir
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Penerimaan tagihan bulan ini
            </p>
          </div>

          {/* Simulasi Bar Chart Mini */}
          <div className="flex items-end justify-between gap-3 h-28 pt-4 px-2">
            {[
              { label: "M-1", height: "45%", val: "4.5 Jt" },
              { label: "M-2", height: "70%", val: "7.0 Jt" },
              { label: "M-3", height: "85%", val: "8.5 Jt" },
              { label: "M-4", height: "55%", val: "4.5 Jt" },
            ].map((bar, idx) => (
              <div
                key={idx}
                className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
              >
                <div
                  style={{ height: bar.height }}
                  className="w-full bg-[#00AEF0] rounded-t-lg transition-all hover:bg-[#00658D]"
                />
                <span className="text-[10px] font-semibold text-slate-500">
                  {bar.label}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">Total Masuk:</span>
            <span className="font-bold text-[#111C2D]">Rp 24.5 Jt</span>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. TOMBOL AKSI CEPAT (4 Grid)                            */}
      {/* ======================================================== */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4">
        {[
          {
            label: "+ Invoice",
            desc: "Buat tagihan instan",
            icon: PlusCircle,
            href: "/invoices/new",
            active: true,
          },
          {
            label: "Pelanggan",
            desc: "Kelola direktori klien",
            icon: Users,
            href: "/clients",
          },
          {
            label: "Rekening",
            desc: "Bank & saldo transfer",
            icon: Landmark,
            href: "/settings/bank",
          },
          {
            label: "Laporan",
            desc: "Laba rugi & pajak",
            icon: BarChart3,
            href: "/reports",
          },
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <Link
              key={idx}
              href={item.href}
              className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs hover:border-[#00AEF0]/40 hover:shadow-md transition-all group flex items-center gap-3.5"
            >
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
                  item.active
                    ? "bg-[#00AEF0]/15 text-[#00658D]"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#111C2D]">
                  {item.label}
                </h4>
                <p className="text-[10px] text-slate-400 mt-0.5">{item.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* ======================================================== */}
      {/* 3. SECTION TERPADU: DAFTAR TAGIHAN TERBARU (SIDEBAR-GLASS)*/}
      {/* ======================================================== */}
      <section className="sidebar-glass rounded-[28px] p-5 md:p-6 space-y-4">
        {/* Header Section */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm md:text-base font-bold text-[#111C2D]">
              Daftar Tagihan Terbaru
            </h2>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#00AEF0]/15 text-[#00658D]">
              {filteredInvoices.length} Aktif
            </span>
          </div>
          <Link
            href="/invoices"
            className="text-xs text-[#00658D] font-bold hover:underline flex items-center gap-0.5"
          >
            Lihat Semua <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Tab Filter Status */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
          {[
            { id: "ALL", label: "Semua (12)" },
            {
              id: "PENDING_VERIFICATION",
              label: "Perlu Verifikasi 1",
              dot: "bg-amber-400",
            },
            { id: "SENT", label: "Belum Bayar 3", dot: "bg-blue-400" },
            { id: "PAID", label: "Lunas 5", dot: "bg-emerald-400" },
            { id: "OVERDUE", label: "Lewat Tempo 2", dot: "bg-rose-500" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-full whitespace-nowrap font-bold text-xs transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === tab.id
                  ? "bg-[#111C2D] text-white shadow-sm"
                  : "bg-white/80 hover:bg-white text-slate-600 border border-white"
              }`}
            >
              {tab.dot && (
                <span className={`w-2 h-2 rounded-full ${tab.dot}`} />
              )}
              {tab.label}
            </button>
          ))}
        </div>

        {/* List Kartu Tagihan (Floating White Cards) */}
        <div className="space-y-3 pt-1">
          {filteredInvoices.map((inv) => (
            <div
              key={inv.id}
              className={`invoice-card-glass rounded-2xl p-4 md:p-5 border transition-all duration-200 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                inv.status === "OVERDUE"
                  ? "invoice-card-glass-overdue"
                  : ""
              }`}
            >
              {/* Kolom Kiri: Ikon, Info Klien & Proyek */}
              <div className="flex items-start gap-3.5 min-w-0">
                {getModeIcon(inv.mode, inv.status)}
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-slate-500">
                      {inv.invoiceNumber}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md">
                      {inv.mode}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm md:text-base text-[#111C2D] truncate">
                    {inv.clientName}
                  </h3>
                  <p className="text-xs text-slate-500 truncate">
                    {inv.projectName}
                  </p>
                  <p className="text-[11px] text-slate-400 pt-1">
                    Jatuh Tempo:{" "}
                    <span className="font-medium text-slate-600">
                      {inv.dueDate}
                    </span>
                  </p>
                </div>
              </div>

              {/* Kolom Kanan: Nominal & Tombol Aksi */}
              <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center gap-2.5 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                <div className="text-left md:text-right">
                  <p className="text-base md:text-lg font-extrabold text-[#111C2D]">
                    {formatRupiah(inv.amount)}
                  </p>
                  <div className="mt-1">{getStatusBadge(inv.status)}</div>
                </div>

                {/* Tombol Aksi Cepat (Ingatkan WA & Rincian) */}
                <div className="flex items-center gap-2">
                  {inv.status === "OVERDUE" && (
                    <a
                      href={`https://wa.me/${inv.phone}?text=Halo%20${encodeURIComponent(inv.clientName)},%20mengingatkan%20invoice%20${inv.invoiceNumber}%20telah%20jatuh%20tempo.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#25D366] hover:bg-[#20b858] text-white shadow-xs transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Ingatkan WA
                    </a>
                  )}

                  <Link
                    href={`/invoices/${inv.id}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-[#00AEF0] hover:bg-[#009bd6] text-white transition-colors"
                  >
                    Rincian &gt;
                  </Link>
                </div>
              </div>
            </div>
          ))}

          {filteredInvoices.length === 0 && (
            <div className="text-center py-12 bg-white/70 rounded-2xl border border-dashed border-slate-300">
              <FileText className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-xs text-slate-500 font-semibold">
                Tidak ada tagihan dengan status ini.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
