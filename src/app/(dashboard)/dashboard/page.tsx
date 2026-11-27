"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  ChevronRight,
  Clock,
  Sparkles,
  FileText,
  Package,
  Layers,
  UserPlus,
  CreditCard,
  CheckCircle2,
  Percent,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/Badge";
import { formatRupiah } from "@/lib/format";

interface InvoiceItemDisplay {
  id: string;
  invoiceNumber: string;
  clientName: string;
  amount: number;
  paidAmount: number;
  status: string;
  dueDate: string;
  mode: string;
}

export default function DashboardPage() {
  const [businessName, setBusinessName] = useState("Bisnis Anda");
  const [searchQuery, setSearchQuery] = useState("");
  const [stats, setStats] = useState({
    activeInvoices: 0,
    totalAR: 0,
    verifiedRevenue: 0,
    totalClients: 0,
  });
  const [invoicesList, setInvoicesList] = useState<InvoiceItemDisplay[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Ambil data user aktif
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user?.name) {
          setBusinessName(data.user.name);
        }
      })
      .catch(() => {});

    // Ambil ringkasan statistik
    fetch("/api/stats")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setStats({
            activeInvoices: data.activeInvoices ?? 0,
            totalAR: data.totalAR ?? 0,
            verifiedRevenue: data.verifiedRevenue ?? 0,
            totalClients: data.totalClients ?? 0,
          });
        }
      })
      .catch(() => {});

    // Ambil daftar invoice
    fetch("/api/invoices")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) {
          setInvoicesList(
            data.map((inv: any) => ({
              id: inv.id,
              invoiceNumber: inv.invoiceNumber,
              clientName:
                inv.client?.companyName || inv.client?.name || "Klien",
              amount: Number(inv.totalAmount) || 0,
              paidAmount: Number(inv.paidAmount) || 0,
              status: inv.status,
              dueDate: inv.dueDate ? inv.dueDate.slice(0, 10) : "-",
              mode: inv.invoiceMode || "service",
            }))
          );
        } else {
          setInvoicesList([]);
        }
      })
      .catch(() => setInvoicesList([]))
      .finally(() => setLoading(false));
  }, []);

  const filteredInvoices = invoicesList.filter(
    (inv) =>
      inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.clientName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full">
      {/* 1. Kitabisa Iconic Top Bar (#00aeef) */}
      <header className="bg-[#00aeef] text-white pt-4 pb-14 px-4 sm:px-6 shadow-xs">
        <div className="max-w-2xl mx-auto space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center font-extrabold text-sm text-white">
                IK
              </div>
              <div>
                <h1 className="font-display font-extrabold text-base tracking-tight leading-tight">
                  {businessName}
                </h1>
                <p className="text-[11px] text-white/85">
                  Platform Tagihan Mandiri Kitabisa Style
                </p>
              </div>
            </div>

            <Link
              href="/dashboard/invoices/new"
              className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full bg-white text-[#00aeef] text-xs font-bold shadow-xs hover:bg-white/90 active:scale-95 transition-all"
            >
              <Plus size={14} strokeWidth={2.5} />
              Buat Tagihan
            </Link>
          </div>

          {/* Kitabisa Search Pill */}
          <div className="relative">
            <div className="flex items-center h-10 px-4 bg-white/20 backdrop-blur-md rounded-full text-white placeholder-white/70 focus-within:bg-white focus-within:text-slate-800 transition-all border border-white/20">
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nomor invoice, klien, atau status..."
                className="w-full bg-transparent text-xs outline-none placeholder:text-white/75 focus:placeholder:text-slate-400"
              />
              <Search size={16} className="shrink-0 text-white/80 group-focus-within:text-slate-400" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Wrapper (Centered Max-W for authentic Kitabisa mobile-first feel) */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 -mt-8 space-y-6">
        {/* 2. Floating Kitabisa Hero Banner Card ("Find Your Good Spark" Style) */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-md shadow-slate-200/50 space-y-4 animate-slide-up relative overflow-hidden">
          {/* Playful top badge banner */}
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-50 text-[#00aeef] text-[11px] font-bold">
              <Sparkles size={12} />
              InvoiceKu Experience
            </span>
            <span className="text-[11px] text-slate-400 font-medium">
              SaaS Multi-Tenant
            </span>
          </div>

          <div className="space-y-1.5">
            <h2 className="font-display font-extrabold text-lg sm:text-xl text-slate-900 tracking-tight">
              Kelola Tagihan Cepat, Terverifikasi Mandiri
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              Kirim tagihan profesional via WhatsApp & Email, terima bukti transfer langsung ke MinIO, dan rekonsiliasi mutasi rekening tanpa biaya admin.
            </p>
          </div>

          <Link
            href="/dashboard/invoices/new"
            className="flex items-center justify-between w-full h-11 px-5 rounded-full bg-[#00aeef] hover:bg-[#0090cc] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#00aeef]/30 active:scale-[0.99] transition-all"
          >
            <span>Mulai Buat Tagihan Sekarang</span>
            <ChevronRight size={18} />
          </Link>
        </div>

        {/* 3. Kitabisa 8-Icon Grid ("Mau berbuat apa hari ini?" Style) */}
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm space-y-4 animate-slide-up delay-1">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-sm text-slate-900">
              Mau kelola apa hari ini?
            </h3>
            <span className="text-[11px] text-slate-400 font-medium">
              Menu Cepat
            </span>
          </div>

          <div className="grid grid-cols-4 gap-y-4 gap-x-2">
            {/* 1. Tagihan Jasa */}
            <Link
              href="/dashboard/invoices/new"
              className="flex flex-col items-center text-center group active:scale-95 transition-transform"
            >
              <div className="w-12 h-12 rounded-2xl bg-sky-50 text-[#00aeef] flex items-center justify-center group-hover:scale-105 transition-transform shadow-xs">
                <FileText size={22} />
              </div>
              <span className="text-[11px] font-medium text-slate-700 mt-1.5 leading-tight">
                Jasa
              </span>
            </Link>

            {/* 2. Tagihan Produk */}
            <Link
              href="/dashboard/invoices/new"
              className="flex flex-col items-center text-center group active:scale-95 transition-transform"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center group-hover:scale-105 transition-transform shadow-xs">
                <Package size={22} />
              </div>
              <span className="text-[11px] font-medium text-slate-700 mt-1.5 leading-tight">
                Produk Fisik
              </span>
            </Link>

            {/* 3. Termin Proyek */}
            <Link
              href="/dashboard/invoices/new"
              className="flex flex-col items-center text-center group active:scale-95 transition-transform"
            >
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center group-hover:scale-105 transition-transform shadow-xs">
                <Layers size={22} />
              </div>
              <span className="text-[11px] font-medium text-slate-700 mt-1.5 leading-tight">
                Termin / DP
              </span>
            </Link>

            {/* 4. Klien Baru */}
            <Link
              href="/dashboard/clients"
              className="flex flex-col items-center text-center group active:scale-95 transition-transform"
            >
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-500 flex items-center justify-center group-hover:scale-105 transition-transform shadow-xs">
                <UserPlus size={22} />
              </div>
              <span className="text-[11px] font-medium text-slate-700 mt-1.5 leading-tight">
                Klien Baru
              </span>
            </Link>

            {/* 5. Rekening Bank */}
            <Link
              href="/dashboard/settings"
              className="flex flex-col items-center text-center group active:scale-95 transition-transform"
            >
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-105 transition-transform shadow-xs">
                <CreditCard size={22} />
              </div>
              <span className="text-[11px] font-medium text-slate-700 mt-1.5 leading-tight">
                Rekening
              </span>
            </Link>

            {/* 6. Verifikasi Bukti (With red "BARU" badge!) */}
            <Link
              href="/dashboard/payments"
              className="flex flex-col items-center text-center group active:scale-95 transition-transform relative"
            >
              <span className="absolute -top-1.5 right-1 px-1.5 py-0.2 rounded-full bg-red-500 text-white font-extrabold text-[8px] tracking-wider uppercase shadow-xs">
                BARU
              </span>
              <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center group-hover:scale-105 transition-transform shadow-xs">
                <CheckCircle2 size={22} />
              </div>
              <span className="text-[11px] font-medium text-slate-700 mt-1.5 leading-tight">
                Verifikasi
              </span>
            </Link>

            {/* 7. Pajak & PPN */}
            <Link
              href="/dashboard/settings"
              className="flex flex-col items-center text-center group active:scale-95 transition-transform"
            >
              <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center group-hover:scale-105 transition-transform shadow-xs">
                <Percent size={22} />
              </div>
              <span className="text-[11px] font-medium text-slate-700 mt-1.5 leading-tight">
                Pajak PPN
              </span>
            </Link>

            {/* 8. Laporan Finansial */}
            <Link
              href="/dashboard/invoices"
              className="flex flex-col items-center text-center group active:scale-95 transition-transform"
            >
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-105 transition-transform shadow-xs">
                <TrendingUp size={22} />
              </div>
              <span className="text-[11px] font-medium text-slate-700 mt-1.5 leading-tight">
                Laporan
              </span>
            </Link>
          </div>
        </div>

        {/* 4. Financial Summary Cards (Piutang & Pendapatan Riil) */}
        <div className="grid grid-cols-2 gap-3 animate-slide-up delay-2">
          <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs">
            <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider block">
              Menunggu Bayar (Piutang)
            </span>
            <p className="font-display font-extrabold text-base sm:text-lg text-slate-900 mt-1">
              {formatRupiah(stats.totalAR)}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {stats.activeInvoices} tagihan aktif
            </p>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs">
            <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider block">
              Lunas Terverifikasi
            </span>
            <p className="font-display font-extrabold text-base sm:text-lg text-slate-900 mt-1">
              {formatRupiah(stats.verifiedRevenue)}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {stats.totalClients} pelanggan terdaftar
            </p>
          </div>
        </div>

        {/* 5. Invoices Campaign-Style Feed */}
        <div className="space-y-3 animate-slide-up delay-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-sm text-slate-900">
              Daftar Tagihan Terbaru
            </h3>
            {filteredInvoices.length > 0 && (
              <Link
                href="/dashboard/invoices"
                className="text-xs text-[#00aeef] font-semibold hover:underline flex items-center gap-0.5"
              >
                Lihat Semua <ChevronRight size={14} />
              </Link>
            )}
          </div>

          {loading ? (
            <div className="bg-white rounded-3xl p-8 text-center text-xs text-slate-400 border border-slate-100">
              Memuat data tagihan...
            </div>
          ) : filteredInvoices.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 sm:p-10 text-center border border-slate-100 shadow-xs space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-sky-50 text-[#00aeef] flex items-center justify-center">
                <FileText size={26} />
              </div>
              <div className="space-y-1">
                <h4 className="font-display font-bold text-base text-slate-900">
                  Belum Ada Tagihan
                </h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Buat tagihan pertama Anda untuk mulai mengirim invoice profesional ke klien.
                </p>
              </div>
              <Link href="/dashboard/invoices/new" className="inline-block pt-1">
                <button className="h-10 px-5 rounded-full bg-[#00aeef] text-white text-xs font-bold shadow-xs active:scale-95 transition-all">
                  + Buat Tagihan Pertama
                </button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredInvoices.map((inv) => {
                const percentPaid =
                  inv.amount > 0 ? Math.min(100, (inv.paidAmount / inv.amount) * 100) : 0;

                return (
                  <Link
                    key={inv.id}
                    href={`/dashboard/invoices/${inv.id}`}
                    className="block bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 shadow-xs hover:border-[#00aeef] transition-all group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs text-slate-400 font-medium">
                            {inv.invoiceNumber}
                          </span>
                          <StatusBadge status={inv.status} size="sm" />
                        </div>
                        <h4 className="font-display font-bold text-sm text-slate-900 truncate">
                          {inv.clientName}
                        </h4>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                          <Clock size={11} />
                          <span>Jatuh tempo: {inv.dueDate}</span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-[10px] text-slate-400 font-medium block">
                          Total Tagihan
                        </span>
                        <p className="font-display font-extrabold text-base text-slate-900">
                          {formatRupiah(inv.amount)}
                        </p>
                      </div>
                    </div>

                    {/* Progress Bar (Kitabisa Campaign Style) */}
                    <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 flex-1 mr-4">
                        <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              inv.status === "PAID"
                                ? "bg-emerald-500"
                                : inv.status === "PARTIAL"
                                ? "bg-sky-500"
                                : "bg-amber-400"
                            }`}
                            style={{ width: `${inv.status === "PAID" ? 100 : percentPaid || 8}%` }}
                          />
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold text-[#00aeef] group-hover:translate-x-1 transition-transform flex items-center gap-0.5">
                        Lihat <ChevronRight size={13} />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
