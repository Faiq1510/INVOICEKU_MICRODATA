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
} from "lucide-react";
import { InvoiceApi } from "@/lib/api";
import { StatusBadge } from "@/components/ui/Badge";
import { formatRupiah, formatTanggalPendek } from "@/lib/format";

const STATUS_TABS = [
  { id: "ALL", label: "Semua" },
  { id: "OVERDUE", label: "Lewat Tempo" },
  { id: "PENDING_VERIFICATION", label: "Verifikasi" },
  { id: "SENT", label: "Belum Bayar" },
  { id: "PARTIAL", label: "Sebagian" },
  { id: "PAID", label: "Lunas" },
  { id: "DRAFT", label: "Draf" },
];

function InvoicesListContent() {
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get("status") || "ALL";

  const [selectedStatus, setSelectedStatus] = useState(null);
  const statusFilter = selectedStatus ?? initialStatus;
  const [searchQuery, setSearchQuery] = useState("");
  const [invoices, setInvoices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    let active = true;
    InvoiceApi.list()
      .then((data) => {
        if (active) {
          setInvoices(Array.isArray(data) ? data : []);
          setLoadError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setLoadError(err instanceof Error ? err.message : "Gagal memuat invoice.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return invoices.filter((inv) => {
      const matchStatus =
        statusFilter === "ALL" ||
        (statusFilter === "SENT"
          ? inv.status === "SENT" || inv.status === "VIEWED"
          : inv.status === statusFilter);
      const clientLabel = `${inv.client?.companyName || ""} ${inv.client?.name || ""}`.toLowerCase();
      const matchQuery =
        !q ||
        inv.invoiceNumber.toLowerCase().includes(q) ||
        clientLabel.includes(q);
      return matchStatus && matchQuery;
    });
  }, [invoices, statusFilter, searchQuery]);

  return (
    <div className="flex flex-col w-full gap-4">
      <section className="-mx-4 -mt-3 rounded-b-[24px] bg-[#0a2540] px-4 pt-2 pb-5 text-white space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-[17px] font-semibold tracking-tight text-white">
              Daftar Tagihan
            </h1>
            <p className="text-[11px] text-sky-100/75">
              Kelola seluruh invoice, status bayar, dan tindak lanjut klien
            </p>
          </div>
          <Link
            href="/invoices/new"
            className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#00AEF0] hover:bg-[#0090cc] text-white text-xs font-bold flex items-center gap-1 shrink-0 shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Buat</span>
          </Link>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-sky-200/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nomor invoice atau nama klien..."
            className="w-full h-10 pl-10 pr-4 rounded-full bg-white/12 border border-white/15 text-xs text-white placeholder:text-sky-100/60 focus:bg-white focus:text-slate-900 focus:placeholder:text-slate-400 outline-none transition-all"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedStatus(tab.id)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  active
                    ? "bg-[#00AEF0] text-white shadow-xs"
                    : "bg-white/10 text-sky-100/80 hover:bg-white/15"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {loadError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
          {loadError}
        </div>
      )}

      {isLoading ? (
        <div className="space-y-2.5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-24 rounded-2xl bg-white border border-slate-200/70 animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200/70 p-8 text-center space-y-2.5">
          <div className="w-11 h-11 rounded-2xl bg-sky-50 text-[#00AEF0] flex items-center justify-center mx-auto">
            <Receipt className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold text-slate-700">
            Tidak ada invoice pada filter ini.
          </p>
          <Link
            href="/invoices/new"
            className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#00AEF0] text-white text-xs font-bold"
          >
            <Plus className="w-3.5 h-3.5" />
            Buat Invoice Baru
          </Link>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((inv) => {
            const clientLabel = inv.client?.companyName || inv.client?.name || "Klien";
            const total = Number(inv.totalAmount) || 0;
            const phoneDigits = String(inv.client?.phone || "").replace(/\D/g, "");
            const waPhone = phoneDigits.startsWith("0")
              ? `62${phoneDigits.slice(1)}`
              : phoneDigits.startsWith("8")
                ? `62${phoneDigits}`
                : phoneDigits;

            return (
              <div
                key={inv.id}
                className="rounded-2xl bg-white border border-slate-200/70 p-3.5 shadow-[0_4px_20px_rgba(0,101,141,0.04)] space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[11px] font-semibold text-slate-500">
                        {inv.invoiceNumber}
                      </span>
                      <StatusBadge status={inv.status} size="sm" />
                    </div>
                    <h3 className="text-sm font-bold text-[#111C2D] truncate mt-1">
                      {clientLabel}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Jatuh tempo: {formatTanggalPendek(inv.dueDate)}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-[#00658D] tabular-nums">
                      {formatRupiah(total)}
                    </p>
                    {Number(inv.paidAmount) > 0 && inv.status !== "PAID" && (
                      <p className="text-[10px] text-emerald-600 font-medium">
                        Masuk: {formatRupiah(inv.paidAmount)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1.5 border-t border-slate-100">
                  {inv.status === "PENDING_VERIFICATION" ? (
                    <Link
                      href={`/invoices/${inv.id}/verify`}
                      className="flex-1 h-9 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>Verifikasi Bukti</span>
                    </Link>
                  ) : inv.status === "PAID" ? (
                    <Link
                      href={`/invoices/${inv.id}/receipt`}
                      className="flex-1 h-9 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 text-xs font-semibold flex items-center justify-center gap-1.5"
                    >
                      <Receipt className="w-3.5 h-3.5" />
                      <span>Kuitansi</span>
                    </Link>
                  ) : waPhone ? (
                    <a
                      href={`https://wa.me/${waPhone}?text=${encodeURIComponent(
                        `Halo ${clientLabel}, mengingatkan tagihan ${inv.invoiceNumber} senilai ${formatRupiah(total)}. Terima kasih.`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 h-9 rounded-xl bg-[#ecfdf5] text-[#059669] border border-[#a7f3d0]/80 hover:bg-[#d1fae5] text-xs font-semibold flex items-center justify-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  ) : null}

                  <Link
                    href={`/invoices/${inv.id}`}
                    className="flex-1 h-9 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1"
                  >
                    <span>Rincian</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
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
        <div className="rounded-2xl bg-white border border-slate-200/70 p-6 text-center text-xs text-slate-500">
          Memuat daftar tagihan...
        </div>
      }
    >
      <InvoicesListContent />
    </Suspense>
  );
}
