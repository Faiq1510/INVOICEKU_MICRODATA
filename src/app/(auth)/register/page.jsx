// src/app/(auth)/register/page.jsx
import { AuthShell } from "@/components/features/auth/auth-shell";
import { RegisterForm } from "@/components/features/auth/register-form";

export const metadata = {
  title: "Daftar Akun Bisnis - InvoiceKu",
  description:
    "Daftar akun bisnis InvoiceKu Anda untuk mulai membuat invoice dan menerima pembayaran.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      activeTab="register"
      title="Daftar Akun Bisnis"
      subtitle={
        <>
          Buat akun bisnis{" "}
          <span className="font-medium text-slate-700">InvoiceKu</span> baru
          untuk otomasi invoice &amp; penagihan instan.
        </>
      }
      footerPrompt={{
        text: "Sudah punya akun bisnis?",
        linkLabel: "Masuk sekarang",
        linkHref: "/login",
      }}
    >
      <RegisterForm />
    </AuthShell>
  );
}
