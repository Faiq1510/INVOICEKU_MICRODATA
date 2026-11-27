"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  FileText,
  Users,
  DollarSign,
  TrendingUp,
  Plus,
  ChevronRight,
  Clock,
  Sparkles,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/Badge";
import { formatRupiah } from "@/lib/format";

interface InvoiceItemDisplay {
  id: string;
  invoiceNumber: string;
  clientName: string;
  amount: string;
  status: string;
  dueDate: string;
}

export default function DashboardPage() {
  const [greeting, setGreeting] = useState("Selamat datang");
  const [businessName, setBusinessName] = useState("Bisnis Anda");
  const [statsData, setStatsData] = useState([
    { label: "Invoice Aktif", value: "0", icon: FileText, color: "bg-blue-50 text-blue-500" },
    { label: "Menunggu Bayar", value: "Rp 0", icon: DollarSign, color: "bg-amber-50 text-amber-500" },
    { label: "Lunas (Verified)", value: "Rp 0", icon: TrendingUp, color: "bg-emerald-50 text-emerald-500" },
    { label: "Total Klien", value: "0", icon: Users, color: "bg-violet-50 text-violet-500" },
  ]);
  const [invoicesList, setInvoicesList] = useState<InvoiceItemDisplay[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const hour = new Date().getHours();
    setGreeting(
      hour < 11
        ? "Selamat pagi"
        : hour < 15
        ? "Selamat siang"
        : hour < 18
        ? "Selamat sore"
        : "Selamat malam"
    );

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
          setStatsData([
            {
              label: "Invoice Aktif",
              value: String(data.activeInvoices ?? 0),
              icon: FileText,
              color: "bg-blue-50 text-blue-500",
            },
            {
              label: "Menunggu Bayar",
              value: formatRupiah(data.totalAR ?? 0),
              icon: DollarSign,
              color: "bg-amber-50 text-amber-500",
            },
            {
              label: "Lunas (Verified)",
              value: formatRupiah(data.verifiedRevenue ?? 0),
              icon: TrendingUp,
              color: "bg-emerald-50 text-emerald-500",
            },
            {
              label: "Total Klien",
              value: String(data.totalClients ?? 0),
              icon: Users,
              color: "bg-violet-50 text-violet-500",
            },
          ]);
        }
      })
      .catch(() => {});

    // Ambil invoice terbaru
    fetch("/api/invoices")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) {
          setInvoicesList(
            data.slice(0, 5).map((inv: any) => ({
              id: inv.id,
              invoiceNumber: inv.invoiceNumber,
              clientName:
                inv.client?.companyName || inv.client?.name || "Klien",
              amount: formatRupiah(Number(inv.totalAmount) || 0),
              status: inv.status,
              dueDate: inv.dueDate ? inv.dueDate.slice(0, 10) : "-",
            }))
          );
        } else {
          setInvoicesList([]);
        }
      })
      .catch(() => {
        setInvoicesList([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 animate-slide-up">
        <div>
          <p className="text-sm text-[var(--color-ink-faint)]">{greeting} 👋</p>
          <h1 className="font-display font-extrabold text-2xl text-[var(--color-ink)] mt-0.5">
            {businessName}
          </h1>
        </div>
        <Link
          href="/dashboard/invoices/new"
          className="flex items-center gap-1.5 h-10 px-4 bg-[var(--color-brand)] text-white rounded-xl text-sm font-semibold shrink-0 active:scale-95 transition-transform shadow-xs"
        >
          <Plus size={15} strokeWidth={2.5} />
          Buat Invoice
        </Link>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 animate-slide-up delay-1">
        {statsData.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="bg-white rounded-2xl p-4 border border-[var(--color-border)] flex flex-col gap-3 shadow-xs"
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${s.color}`}>
                <Icon size={18} />
              </div>
              <div>
                <p className="font-display font-bold text-xl text-[var(--color-ink)] leading-none">
                  {s.value}
                </p>
                <p className="text-xs text-[var(--color-ink-faint)] mt-1">{s.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Invoices List / Empty State */}
      <div className="bg-white rounded-2xl border border-[var(--color-border)] overflow-hidden shadow-xs animate-slide-up delay-2">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--color-border)]">
          <h2 className="font-display font-bold text-base text-[var(--color-ink)]">
            Tagihan Terbaru
          </h2>
          {invoicesList.length > 0 && (
            <Link
              href="/dashboard/invoices"
              className="text-xs text-[var(--color-brand)] font-semibold hover:underline flex items-center gap-0.5"
            >
              Lihat semua <ChevronRight size={12} />
            </Link>
          )}
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-[var(--color-ink-faint)]">
            Memuat ringkasan tagihan...
          </div>
        ) : invoicesList.length === 0 ? (
          <div className="py-14 px-6 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center text-[var(--color-brand)]">
              <FileText size={26} />
            </div>
            <div className="max-w-sm mx-auto space-y-1">
              <h3 className="font-display font-bold text-base text-[var(--color-ink)]">
                Belum Ada Tagihan
              </h3>
              <p className="text-xs text-[var(--color-ink-muted)] leading-relaxed">
                Akun Anda masih baru dan belum memiliki data invoice. Buat invoice pertama Anda sekarang untuk mengirim tagihan ke klien.
              </p>
            </div>
            <Link href="/dashboard/invoices/new" className="inline-block">
              <button className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-[var(--color-brand)] text-white text-xs font-semibold hover:bg-[var(--color-brand-dark)] transition-colors active:scale-95 shadow-sm">
                <Plus size={15} strokeWidth={2.5} />
                Buat Tagihan Pertama
              </button>
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-[var(--color-border)]">
            {invoicesList.map((inv) => (
              <li key={inv.id}>
                <Link
                  href={`/dashboard/invoices/${inv.id}`}
                  className="flex items-center gap-3 px-5 py-3.5 hover:bg-[var(--color-surface-raised)] transition-colors group"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono text-[var(--color-ink-muted)]">
                        {inv.invoiceNumber}
                      </span>
                      <StatusBadge status={inv.status} size="sm" />
                    </div>
                    <p className="text-sm font-semibold text-[var(--color-ink)] mt-0.5 truncate">
                      {inv.clientName}
                    </p>
                    <div className="flex items-center gap-1 mt-0.5 text-xs text-[var(--color-ink-faint)]">
                      <Clock size={10} />
                      <span>Jatuh tempo {inv.dueDate}</span>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-display font-bold text-sm text-[var(--color-ink)]">
                      {inv.amount}
                    </p>
                    <ChevronRight
                      size={14}
                      className="text-[var(--color-ink-faint)] ml-auto mt-1 group-hover:translate-x-0.5 transition-transform"
                    />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3 animate-slide-up delay-3">
        <Link
          href="/dashboard/clients"
          className="bg-white rounded-2xl border border-[var(--color-border)] p-4 flex items-center gap-3 hover:border-[var(--color-brand)] hover:bg-[var(--color-brand-muted)] transition-colors group shadow-xs"
        >
          <div className="w-10 h-10 rounded-xl bg-[var(--color-brand-light)] flex items-center justify-center group-hover:bg-[var(--color-brand)] group-hover:text-white transition-colors text-[var(--color-brand)]">
            <Users size={18} />
          </div>
          <div>
            <p className="text-sm font-semibold text-[var(--color-ink)]">Kelola Klien</p>
            <p className="text-xs text-[var(--color-ink-faint)]">Tambah kontak pelanggan</p>
          </div>
        </Link>
        <Link
          href="/dashboard/settings"
          className="bg-white rounded-2xl border border-[var(--color-border)] p-4 flex items-center gap-3 hover:border-[var(--color-brand)] hover:bg-[var(--color-brand-muted)] transition-colors group shadow-xs"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center group-hover:bg-blue-500 group-hover:text-white transition-colors text-blue-500">
            <DollarSign size={18} />
          </div>
          <div>
            <p className="text-sm font-semibold text-[var(--color-ink)]">Rekening Bank</p>
            <p className="text-xs text-[var(--color-ink-faint)]">Atur nomor rekening & QRIS</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
