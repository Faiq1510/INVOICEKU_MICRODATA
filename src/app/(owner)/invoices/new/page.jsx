// src/app/(owner)/invoices/new/page.jsx
import { Suspense } from "react";
import { InvoiceForm } from "@/components/features/invoices/invoice-form";
import { BuatSkeleton } from "@/components/layouts/page-skeletons";

export const metadata = {
  title: "Buat Invoice Baru - Lunasin",
  description:
    "Buat tagihan invoice adaptif untuk Jasa, Produk, atau Proyek/Termin lengkap dengan pajak otomatis.",
};

export default function NewInvoicePage() {
  return (
    <Suspense
      fallback={<BuatSkeleton />}
    >
      <InvoiceForm />
    </Suspense>
  );
}
