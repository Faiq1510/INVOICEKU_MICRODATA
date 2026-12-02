// src/app/reports/page.jsx
import { ReportsClient } from "@/components/ui/reports-client";

export const metadata = {
  title: "Laporan Keuangan - InvoiceKu",
  description:
    "Pantau pendapatan terverifikasi, tren bulanan, aging piutang, dan daftar tagihan tertunda.",
};

export default function ReportsPage() {
  return <ReportsClient />;
}
