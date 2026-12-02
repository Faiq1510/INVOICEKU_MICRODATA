// src/app/clients/page.jsx
import { ClientsClient } from "@/components/ui/clients-client";

export const metadata = {
  title: "Data Pelanggan - InvoiceKu",
  description:
    "Kelola daftar pelanggan bisnis, ringkasan piutang, dan kirim pengingat tagihan via WhatsApp.",
};

export default function ClientsPage() {
  return <ClientsClient />;
}
