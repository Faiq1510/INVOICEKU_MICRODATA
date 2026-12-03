// src/app/(owner)/page.jsx
"use client";

import { HeroBalance } from "@/components/features/dashboard/hero-balance";
import { SectionCarousel } from "@/components/features/dashboard/section-carousel";
import { InvoiceCard } from "@/components/features/dashboard/invoice-card";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Hourglass,
  Receipt,
} from "lucide-react";

const DUMMY_METRICS = {
  totalRevenue: 24500000,
  pendingReceivables: 12800000,
};

const INVOICE_SECTIONS = {
  OVERDUE: [
    {
      id: "inv-015",
      invoiceNumber: "INV/2026/01/015",
      category: "Jasa",
      clientName: "Studio Desain Sinergi",
      projectName: "UI/UX Redesign System Enterprise",
      lateLabel: "12 HARI TERLAMBAT",
      date: "15 Feb 2026",
      amount: 4300000,
      phone: "6285712345678",
    },
    {
      id: "inv-012",
      invoiceNumber: "INV/2026/01/012",
      category: "Langganan",
      clientName: "PT Global Nusantara",
      projectName: "Cloud Server Maintenance & Dedicated Backup",
      lateLabel: "17 HARI TERLAMBAT",
      date: "10 Feb 2026",
      amount: 8500000,
      phone: "6281399887766",
    },
  ],
  PENDING_VERIFICATION: [
    {
      id: "inv-001",
      invoiceNumber: "INV/2026/02/001",
      category: "Website",
      clientName: "PT Maju Bersama Teknologi",
      projectName: "Pembuatan Website E-Commerce & Integrasi Payment",
      subLabel: "BUKTI MASUK",
      date: "Hari Ini, 10:24 WIB",
      amount: 8500000,
    },
    {
      id: "inv-006",
      invoiceNumber: "INV/2026/02/006",
      category: "Logistik",
      clientName: "PT Indah Logistik",
      projectName: "Pengiriman Kargo Domestik Express Surabaya",
      subLabel: "BUKTI MASUK",
      date: "Hari Ini, 09:15 WIB",
      amount: 3200000,
    },
  ],
  SENT: [
    {
      id: "inv-002",
      invoiceNumber: "INV/2026/02/002",
      category: "Produksi",
      clientName: "CV Kreatif Nusantara",
      projectName: "Cetak Hardbox Custom 500 Pcs Premium",
      subLabel: "JATUH TEMPO",
      date: "02 Mar 2026",
      amount: 7500000,
      phone: "6281298765432",
    },
    {
      id: "inv-004",
      invoiceNumber: "INV/2026/02/004",
      category: "IT Service",
      clientName: "PT Sinar Abadi",
      projectName: "Maintenance Aplikasi Tahunan & SLA Support",
      subLabel: "JATUH TEMPO",
      date: "10 Mar 2026",
      amount: 5300000,
      phone: "6281377665544",
    },
  ],
  PAID: [
    {
      id: "inv-003",
      invoiceNumber: "INV/2026/02/003",
      category: "Marketing",
      clientName: "Digital Media Corp",
      projectName: "Proyek Kampanye Digital Q1 & Performance Ads",
      subLabel: "TERBAYAR",
      date: "16 Feb 2026 · BCA VA",
      amount: 18000000,
    },
    {
      id: "inv-005",
      invoiceNumber: "INV/2026/02/005",
      category: "Konstruksi",
      clientName: "CV Bintang Bersama",
      projectName: "Renovasi Kantor Cabang & Partisi Akustik",
      subLabel: "TERBAYAR",
      date: "15 Feb 2026 · Mandiri VA",
      amount: 12500000,
    },
  ],
};

const totalInvoiceCount = Object.values(INVOICE_SECTIONS).reduce(
  (total, invoices) => total + invoices.length,
  0,
);

export default function HomePage() {
  return (
    <div className="flex w-full flex-col gap-y-4">
      <div className="-mx-4 -mt-3 flex flex-col gap-4 rounded-b-[24px] bg-[#0a2540] px-4 pt-3 pb-5">
        <section className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="truncate text-[17px] font-semibold tracking-tight text-white">
              Halo, Bagas Pratama 👋
            </h1>
            <p className="truncate text-[10px] text-sky-100/70">
              PT Solusi Digital Kreatif <span aria-hidden="true">·</span>{" "}
              <span className="font-medium text-sky-200">Owner</span>
            </p>
          </div>
        </section>

        <HeroBalance
          revenue={DUMMY_METRICS.totalRevenue}
          receivables={DUMMY_METRICS.pendingReceivables}
        />
      </div>

      <div className="-mx-4 mt-1 rounded-t-[24px] bg-gradient-to-b from-sky-100 via-sky-50/80 to-[#f8f9ff] px-4 pt-1 pb-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base font-semibold tracking-tight text-[#111c2d]">
              Daftar Tagihan
            </h2>
            <p className="text-[11px] text-slate-500">
              Pantau dan kelola seluruh status invoice bisnis Anda
            </p>
          </div>
          <span
            aria-label={`${totalInvoiceCount} total tagihan`}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[10px] font-medium text-slate-700"
          >
            <Receipt className="h-3 w-3 text-sky-700" />
            {totalInvoiceCount} Total
          </span>
        </div>

        {/* 2. Daftar 4 Seksi Tagihan */}
        <div className="mt-4 flex w-full flex-col gap-4">
          <SectionCarousel
            icon={AlertCircle}
            iconColor="text-rose-600"
            iconBackground="bg-rose-100"
            title="Lewat Tempo"
            count={INVOICE_SECTIONS.OVERDUE.length}
            href="/invoices?status=OVERDUE"
          >
            {INVOICE_SECTIONS.OVERDUE.map((inv) => (
              <InvoiceCard key={inv.id} type="OVERDUE" inv={inv} />
            ))}
          </SectionCarousel>

          <SectionCarousel
            icon={Clock}
            iconColor="text-amber-700"
            iconBackground="bg-amber-100"
            title="Perlu Verifikasi"
            count={INVOICE_SECTIONS.PENDING_VERIFICATION.length}
            href="/invoices?status=PENDING_VERIFICATION"
          >
            {INVOICE_SECTIONS.PENDING_VERIFICATION.map((inv) => (
              <InvoiceCard key={inv.id} type="PENDING_VERIFICATION" inv={inv} />
            ))}
          </SectionCarousel>

          <SectionCarousel
            icon={Hourglass}
            iconColor="text-sky-600"
            iconBackground="bg-sky-100"
            title="Belum Bayar"
            count={INVOICE_SECTIONS.SENT.length}
            href="/invoices?status=SENT"
          >
            {INVOICE_SECTIONS.SENT.map((inv) => (
              <InvoiceCard key={inv.id} type="SENT" inv={inv} />
            ))}
          </SectionCarousel>

          <SectionCarousel
            icon={CheckCircle2}
            iconColor="text-emerald-600"
            iconBackground="bg-emerald-100"
            title="Lunas Terverifikasi"
            count={INVOICE_SECTIONS.PAID.length}
            href="/invoices?status=PAID"
          >
            {INVOICE_SECTIONS.PAID.map((inv) => (
              <InvoiceCard key={inv.id} type="PAID" inv={inv} />
            ))}
          </SectionCarousel>
        </div>
      </div>
    </div>
  );
}
