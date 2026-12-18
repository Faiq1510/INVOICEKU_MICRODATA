// src/app/(auth)/login/page.jsx
import { AuthShell } from "@/components/features/auth/auth-shell";
import { LoginForm } from "@/components/features/auth/login-form";

export const metadata = {
  title: "Masuk ke Akun Bisnis - InvoiceKu",
  description:
    "Masuk ke akun bisnis InvoiceKu Anda untuk memantau arus kas dan penagihan.",
};

export default function LoginPage() {
  return (
    <AuthShell
      activeTab="login"
      heroImageSrc="/ilustrasi_invoice_login.jpeg"
      title={
        <>
          Selamat Datang{" "}
          <span aria-hidden="true" className="inline-block">
            👋
          </span>
        </>
      }
      subtitle={
        <>
          Masuk ke akun bisnis{" "}
          <span className="font-medium text-slate-700">InvoiceKu</span> Anda
          untuk memantau arus kas &amp; penagihan.
        </>
      }
      footerPrompt={{
        text: "Belum punya akun bisnis?",
        linkLabel: "Daftar sekarang",
        linkHref: "/register",
      }}
    >
      <LoginForm />
    </AuthShell>
  );
}
