// src/app/(owner)/page.jsx
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { HeroBalance } from "@/components/features/dashboard/hero-balance";
import { SectionCarousel } from "@/components/features/dashboard/section-carousel";
import { InvoiceCard } from "@/components/features/dashboard/invoice-card";
import { AuthApi, InvoiceApi, ReportsApi } from "@/lib/api";
import { formatTanggalPendek } from "@/lib/format";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Hourglass,
  Plus,
  Receipt,
} from "lucide-react";

const MODE_LABELS = {
  service: "Jasa",
  product: "Produk",
  project_milestone: "Proyek",
};

function mapInvoiceToCard(inv) {
  const dueDateObj = new Date(inv.dueDate);
  const now = new Date();
  const diffDays = Math.max(0, Math.floor((now.getTime() - dueDateObj.getTime()) / 86400000));
  const total = Number(inv.totalAmount) || 0;
  const paid = Number(inv.paidAmount) || 0;
  const remaining = Math.max(0, total - paid);
  const firstItem = inv.items?.[0]?.title || inv.projectName || "Tagihan Usaha";

  return {
    id: inv.id,
    invoiceNumber: inv.invoiceNumber,
    category: MODE_LABELS[inv.invoiceMode] || "Jasa",
    clientName: inv.client?.companyName || inv.client?.name || "Pelanggan",
    projectName: inv.projectName || firstItem,
    lateLabel:
      inv.status === "OVERDUE" && diffDays > 0
        ? `${diffDays} HARI TERLAMBAT`
        : undefined,
    subLabel:
      inv.status === "PENDING_VERIFICATION"
        ? "BUKTI MASUK"
        : inv.status === "PAID"
          ? "TERBAYAR"
          : inv.status === "PARTIAL"
            ? "SEBAGIAN LUNAS"
            : inv.status === "DRAFT"
              ? "DRAF"
              : "JATUH TEMPO",
    date:
      inv.status === "PAID"
        ? `${formatTanggalPendek(inv.updatedAt)}${inv.bankAccount?.bankName ? ` · ${inv.bankAccount.bankName}` : ""}`
        : formatTanggalPendek(inv.dueDate),
    amount: inv.status === "PAID" ? total : remaining || total,
    phone: inv.client?.phone || "",
  };
}

export default function HomePage() {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({
    verifiedRevenue: 0,
    totalAR: 0,
    activeInvoices: 0,
    overdueCount: 0,
  });
  const [invoices, setInvoices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([AuthApi.me(), ReportsApi.stats(), InvoiceApi.list()])
      .then(([meRes, statsRes, invoicesRes]) => {
        if (!active) return;
        setProfile(meRes.user);
        setStats(statsRes);
        setInvoices(Array.isArray(invoicesRes) ? invoicesRes : []);
        setLoadError(null);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : "Gagal memuat data dasbor.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const sections = useMemo(() => {
    const grouped = {
      OVERDUE: [],
      PENDING_VERIFICATION: [],
      SENT: [],
      PAID: [],
    };

    for (const inv of invoices) {
      if (inv.status === "VOID") continue;
      if (inv.status === "OVERDUE") {
        grouped.OVERDUE.push(mapInvoiceToCard(inv));
      } else if (inv.status === "PENDING_VERIFICATION") {
        grouped.PENDING_VERIFICATION.push(mapInvoiceToCard(inv));
      } else if (inv.status === "PAID") {
        grouped.PAID.push(mapInvoiceToCard(inv));
      } else {
        grouped.SENT.push(mapInvoiceToCard(inv));
      }
    }

    return grouped;
  }, [invoices]);

  const totalInvoiceCount = invoices.filter((i) => i.status !== "VOID").length;
  const ownerName = profile?.name || "Pemilik Usaha";
  const tenantName = profile?.tenantName || "Bisnis Anda";
  const roleLabel = profile?.role === "SUPER_ADMIN" ? "Super Admin" : "Owner";

  return (
    <div className="flex w-full flex-col gap-y-4">
      <div className="-mx-4 -mt-3 flex flex-col gap-4 rounded-b-[24px] bg-[#0a2540] px-4 pt-3 pb-5">
        <section className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="truncate text-[17px] font-semibold tracking-tight text-white">
              Halo, {ownerName}
            </h1>
            <p className="truncate text-[10px] text-sky-100/70">
              {tenantName} <span aria-hidden="true">·</span>{" "}
              <span className="font-medium text-sky-200">{roleLabel}</span>
            </p>
          </div>

          {profile?.role === "SUPER_ADMIN" && (
            <Link
              href="/admin"
              className="px-2.5 py-1 rounded-full bg-white/15 text-[10px] font-semibold text-sky-200 hover:bg-white/25"
            >
              Panel Admin
            </Link>
          )}
        </section>

        <HeroBalance
          revenue={stats.verifiedRevenue}
          receivables={stats.totalAR}
          growth={
            stats.activeInvoices > 0
              ? `${stats.activeInvoices} Aktif`
              : "Siap Menagih"
          }
        />
      </div>

      <div className="-mx-4 mt-1 rounded-t-[24px] bg-gradient-to-b from-sky-100 via-sky-50/80 to-[#f8f9ff] px-4 pt-2 pb-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base font-semibold tracking-tight text-[#111c2d]">
              Daftar Tagihan
            </h2>
            <p className="text-[11px] text-slate-500">
              Pantau dan kelola seluruh status invoice bisnis Anda
            </p>
          </div>
          <Link
            href="/invoices"
            aria-label={`${totalInvoiceCount} total tagihan`}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[10px] font-medium text-slate-700 hover:bg-blue-100 transition-colors"
          >
            <Receipt className="h-3 w-3 text-sky-700" />
            {totalInvoiceCount} Total
          </Link>
        </div>

        {loadError && (
          <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {loadError}
          </div>
        )}

        {isLoading ? (
          <div className="mt-4 space-y-3">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-36 rounded-2xl bg-white/80 border border-slate-200/70 animate-pulse"
              />
            ))}
          </div>
        ) : totalInvoiceCount === 0 ? (
          <div className="mt-4 rounded-2xl bg-white border border-slate-200/70 p-6 text-center space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 text-[#00AEF0] flex items-center justify-center mx-auto">
              <Receipt className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#111c2d]">
                Belum Ada Tagihan Dibuat
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Buat invoice pertama Anda untuk dikirim via WhatsApp, Email, atau tautan pembayaran.
              </p>
            </div>
            <Link
              href="/invoices/new"
              className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-gradient-to-r from-[#00AEF0] to-[#00658D] text-white text-xs font-bold shadow-sm hover:opacity-95"
            >
              <Plus className="w-4 h-4" />
              Buat Invoice Pertama
            </Link>
          </div>
        ) : (
          <div className="mt-4 flex w-full flex-col gap-4">
            {sections.OVERDUE.length > 0 && (
              <SectionCarousel
                icon={AlertCircle}
                iconColor="text-rose-600"
                iconBackground="bg-rose-100"
                title="Lewat Tempo"
                count={sections.OVERDUE.length}
                href="/invoices?status=OVERDUE"
              >
                {sections.OVERDUE.map((inv) => (
                  <InvoiceCard key={inv.id} type="OVERDUE" inv={inv} />
                ))}
              </SectionCarousel>
            )}

            {sections.PENDING_VERIFICATION.length > 0 && (
              <SectionCarousel
                icon={Clock}
                iconColor="text-amber-700"
                iconBackground="bg-amber-100"
                title="Perlu Verifikasi"
                count={sections.PENDING_VERIFICATION.length}
                href="/invoices?status=PENDING_VERIFICATION"
              >
                {sections.PENDING_VERIFICATION.map((inv) => (
                  <InvoiceCard key={inv.id} type="PENDING_VERIFICATION" inv={inv} />
                ))}
              </SectionCarousel>
            )}

            {sections.SENT.length > 0 && (
              <SectionCarousel
                icon={Hourglass}
                iconColor="text-sky-600"
                iconBackground="bg-sky-100"
                title="Belum Bayar"
                count={sections.SENT.length}
                href="/invoices?status=SENT"
              >
                {sections.SENT.map((inv) => (
                  <InvoiceCard key={inv.id} type="SENT" inv={inv} />
                ))}
              </SectionCarousel>
            )}

            {sections.PAID.length > 0 && (
              <SectionCarousel
                icon={CheckCircle2}
                iconColor="text-emerald-600"
                iconBackground="bg-emerald-100"
                title="Lunas Terverifikasi"
                count={sections.PAID.length}
                href="/invoices?status=PAID"
              >
                {sections.PAID.map((inv) => (
                  <InvoiceCard key={inv.id} type="PAID" inv={inv} />
                ))}
              </SectionCarousel>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
