"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Search, Filter, Loader2 } from "lucide-react";
import { StatusBadge } from "@/components/ui/Badge";
import { formatTanggalPendek } from "@/lib/format";

const modeLabels: Record<string, string> = {
  service: "Jasa",
  product: "Produk",
  project_milestone: "Proyek",
};

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/invoices")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) {
          setInvoices(
            data.map((inv: any) => ({
              id: inv.id,
              invoiceNumber: inv.invoiceNumber,
              clientName: inv.client?.companyName || inv.client?.name || "Pelanggan",
              mode: inv.invoiceMode,
              totalAmount: Number(inv.totalAmount),
              status: inv.status,
              dueDate: inv.dueDate ? new Date(inv.dueDate) : new Date(),
              issueDate: inv.issueDate ? new Date(inv.issueDate) : new Date(),
            }))
          );
        }
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const filteredInvoices = invoices.filter(
    (inv) =>
      inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.clientName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto space-y-5 px-4 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display font-extrabold text-2xl text-[var(--color-ink)]">Invoice</h1>
        <Link
          href="/dashboard/invoices/new"
          className="flex items-center gap-1.5 h-10 px-4 bg-[#00aeef] hover:bg-[#0090cc] text-white rounded-full text-sm font-semibold shrink-0 active:scale-95 transition-transform shadow-xs"
        >
          <Plus size={15} strokeWidth={2.5} />
          Baru
        </Link>
      </div>

      {/* Search + filter bar */}
      <div className="flex gap-2">
        <div className="flex-1 flex items-center gap-2 h-11 px-4 bg-white border border-[var(--color-border)] rounded-full focus-within:ring-2 focus-within:ring-[var(--color-brand)] focus-within:border-[var(--color-brand)] transition-all">
          <Search size={16} className="text-[var(--color-ink-faint)] shrink-0" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nomor invoice atau klien…"
            className="flex-1 bg-transparent text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-faint)] outline-none"
          />
        </div>
        <button className="w-11 h-11 flex items-center justify-center bg-white border border-[var(--color-border)] rounded-full text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-sunken)] transition-colors">
          <Filter size={16} />
        </button>
      </div>

      {/* Invoice list */}
      <div className="bg-white rounded-2xl border border-[var(--color-border)] overflow-hidden">
        {/* Desktop table header */}
        <div className="hidden md:grid md:grid-cols-[1fr_140px_120px_100px_80px] gap-4 px-5 py-3 border-b border-[var(--color-border)] bg-[var(--color-surface-raised)]">
          <span className="text-xs font-semibold text-[var(--color-ink-faint)] uppercase tracking-wide">Invoice</span>
          <span className="text-xs font-semibold text-[var(--color-ink-faint)] uppercase tracking-wide">Klien</span>
          <span className="text-xs font-semibold text-[var(--color-ink-faint)] uppercase tracking-wide text-right">Total</span>
          <span className="text-xs font-semibold text-[var(--color-ink-faint)] uppercase tracking-wide">Status</span>
          <span className="text-xs font-semibold text-[var(--color-ink-faint)] uppercase tracking-wide">Jatuh Tempo</span>
        </div>

        {isLoading ? (
          <div className="p-8 flex items-center justify-center text-[var(--color-ink-faint)] gap-2">
            <Loader2 className="animate-spin" size={18} />
            <span className="text-sm">Memuat data invoice...</span>
          </div>
        ) : filteredInvoices.length === 0 ? (
          <div className="p-8 text-center text-sm text-[var(--color-ink-faint)]">
            Belum ada invoice ditemukan.
          </div>
        ) : (
          <ul className="divide-y divide-[var(--color-border)]">
            {filteredInvoices.map((inv) => (
              <li key={inv.id}>
                <Link href={`/dashboard/invoices/${inv.id}`} className="block hover:bg-[var(--color-surface-raised)] transition-colors group">
                  {/* Mobile view */}
                  <div className="md:hidden flex items-center gap-3 px-5 py-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs text-[var(--color-ink-faint)]">{inv.invoiceNumber}</span>
                        <span className="text-[10px] px-1.5 py-0.5 bg-[var(--color-surface-sunken)] text-[var(--color-ink-muted)] rounded-md font-medium">
                          {modeLabels[inv.mode]}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-[var(--color-ink)] mt-0.5">{inv.clientName}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <StatusBadge status={inv.status} size="sm" />
                        <span className="text-xs text-[var(--color-ink-faint)]">{formatTanggalPendek(inv.dueDate)}</span>
                      </div>
                    </div>
                    <p className="font-display font-bold text-sm text-[var(--color-ink)] shrink-0">
                      {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(inv.totalAmount)}
                    </p>
                  </div>

                  {/* Desktop view */}
                  <div className="hidden md:grid md:grid-cols-[1fr_140px_120px_100px_80px] gap-4 items-center px-5 py-3.5">
                    <div>
                      <p className="font-mono text-xs text-[var(--color-ink-faint)]">{inv.invoiceNumber}</p>
                      <p className="text-sm font-semibold text-[var(--color-ink)] mt-0.5">{inv.clientName}</p>
                    </div>
                    <span className="text-xs text-[var(--color-ink-muted)]">{modeLabels[inv.mode]}</span>
                    <p className="font-display font-bold text-sm text-[var(--color-ink)] text-right">
                      {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(inv.totalAmount)}
                    </p>
                    <StatusBadge status={inv.status} size="sm" />
                    <p className="text-xs text-[var(--color-ink-faint)]">{formatTanggalPendek(inv.dueDate)}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
