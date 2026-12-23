// src/app/(auth)/register/page.jsx
import { AuthShell } from "@/components/features/auth/auth-shell";

export const metadata = {
  title: "Daftar Akun Bisnis - InvoiceKu",
  description:
    "Daftar akun bisnis InvoiceKu Anda untuk mulai membuat invoice dan menerima pembayaran.",
};

export default function RegisterPage() {
  return <AuthShell activeTab="register" />;
}
