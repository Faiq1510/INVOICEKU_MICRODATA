// src/app/(owner)/reports/page.jsx
import { ReportsClient } from "@/components/features/reports/reports-client";

export const metadata = {
  title: "Laporan Keuangan - InvoiceKu",
  description:
    "Pantau pendapatan terverifikasi, tren bulanan, aging piutang, dan daftar tagihan tertunda.",
};

export default function ReportsPage() {
  return <ReportsClient />;
}
