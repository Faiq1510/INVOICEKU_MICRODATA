// src/app/(owner)/invoices/new/page.jsx
import { Suspense } from "react";
import { InvoiceForm } from "@/components/features/invoices/invoice-form";

export const metadata = {
  title: "Buat Invoice Baru - Lunasin",
  description:
    "Buat tagihan invoice adaptif untuk Jasa, Produk, atau Proyek/Termin lengkap dengan pajak otomatis.",
};

export default function NewInvoicePage() {
  return (
    <Suspense
      fallback={
        <div className="h-40 animate-pulse rounded-[22px] border border-white/90 bg-[#E5F2EA]/60 p-6 text-center text-xs font-medium text-[#466555]">
          Memuat form pembuatan invoice...
        </div>
      }
    >
      <InvoiceForm />
    </Suspense>
  );
}
