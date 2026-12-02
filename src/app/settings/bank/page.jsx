// src/app/settings/bank/page.jsx
import { BankAccountsClient } from "@/components/ui/bank-accounts-client";

export const metadata = {
  title: "Rekening & Pembayaran - InvoiceKu",
  description:
    "Kelola rekening bank transfer manual dan gambar QRIS statis untuk pembayaran invoice klien.",
};

export default function BankSettingsPage() {
  return <BankAccountsClient />;
}
