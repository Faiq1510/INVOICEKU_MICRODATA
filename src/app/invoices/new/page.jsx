// src/app/invoices/new/page.jsx
import { Suspense } from "react";
import { InvoiceForm } from "@/components/forms/invoice-form";

export const metadata = {
  title: "Buat Invoice Baru - InvoiceKu",
  description:
    "Buat tagihan invoice adaptif untuk Jasa, Produk, atau Proyek/Termin lengkap dengan pajak otomatis.",
};

export default function NewInvoicePage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl bg-white border border-slate-200/70 p-6 text-center text-xs text-slate-500">
          Memuat form pembuatan invoice...
        </div>
      }
    >
      <InvoiceForm />
    </Suspense>
  );
}
