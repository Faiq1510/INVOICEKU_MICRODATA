// src/app/(auth)/login/page.jsx
import { AuthShell } from "@/components/features/auth/auth-shell";

export const metadata = {
  title: "Masuk ke Akun Bisnis - InvoiceKu",
  description:
    "Masuk ke akun bisnis InvoiceKu Anda untuk memantau arus kas dan penagihan.",
};

export default function LoginPage() {
  return <AuthShell activeTab="login" />;
}
