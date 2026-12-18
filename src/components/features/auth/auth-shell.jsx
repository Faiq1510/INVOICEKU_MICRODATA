// src/components/features/auth/auth-shell.jsx
import Link from "next/link";
import { FileCheck2 } from "lucide-react";

const TABS = [
  { id: "login", label: "Masuk", href: "/login" },
  { id: "register", label: "Daftar", href: "/register" },
];

/**
 * Shell bersama halaman autentikasi (Login & Register) agar header, ilustrasi, dan box konsisten.
 */
export function AuthShell({
  activeTab,
  title,
  subtitle,
  footerPrompt,
  afterCard,
  heroImageSrc = "/ilustrasi_invoice_login.jpeg",
  children,
}) {
  return (
    <div className="min-h-screen bg-[#EDF3EE] text-[#141D18] flex justify-center antialiased">
      <div className="w-full max-w-[448px] min-h-screen bg-[#F7FAF5] px-5 pt-6 pb-8 flex flex-col gap-4">
        {/* Top Brand Header (tanpa pill Portal Bisnis) */}
        <header className="flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#00543A] text-white flex items-center justify-center shrink-0">
              <FileCheck2 className="w-4 h-4" aria-hidden="true" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-[#141D18]">
              Invoice<span className="text-[#00543A]">Ku</span>
            </span>
          </Link>
        </header>

        <main className="flex flex-col gap-3">
          {/* Ilustrasi Invoice dengan Latar Lingkaran Mint Halus */}
          <div className="relative w-full h-56 flex items-center justify-center overflow-hidden -mt-2">
            <div
              aria-hidden="true"
              className="absolute w-48 h-48 rounded-full pointer-events-none"
              style={{
                background:
                  "radial-gradient(circle at 40% 35%, rgba(235, 247, 240, 0.95) 0%, rgba(198, 232, 212, 0.55) 68%, rgba(198, 232, 212, 0) 100%)",
              }}
            />
            <img
              src={heroImageSrc}
              alt="Ilustrasi invoice dan arus kas"
              className="relative z-10 w-full h-56 object-contain scale-125 mix-blend-multiply"
              style={{
                filter: "brightness(1.08) contrast(1.1)",
                WebkitMaskImage:
                  "radial-gradient(ellipse 64% 68% at center, black 42%, transparent 84%)",
                maskImage:
                  "radial-gradient(ellipse 64% 68% at center, black 42%, transparent 84%)",
              }}
            />
          </div>

          {/* Box Login / Register Lebih Lebar & Clean (Glass Crystal 3D) */}
          <section
            className="w-full rounded-2xl px-6 py-7 flex flex-col gap-5 border border-[#00543A]/10"
            style={{
              background:
                "linear-gradient(155deg, rgba(255, 255, 255, 0.98) 0%, rgba(238, 247, 241, 0.92) 100%)",
              boxShadow:
                "inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 14px 30px -10px rgba(0, 84, 58, 0.14), 0 2px 6px -1px rgba(0, 84, 58, 0.06)",
            }}
          >
            {/* Segmented Mode Switch (Masuk | Daftar) */}
            <nav
              role="tablist"
              aria-label="Autentikasi akun"
              className="relative rounded-full p-1 grid grid-cols-2 items-center bg-[#E3F1E8]/80 border border-[#00543A]/10"
              style={{
                boxShadow: "inset 0 1px 3px rgba(0, 84, 58, 0.08)",
              }}
            >
              {TABS.map((tab) => {
                const isActive = tab.id === activeTab;
                return isActive ? (
                  <span
                    key={tab.id}
                    role="tab"
                    aria-selected="true"
                    className="py-1.5 rounded-full text-xs font-bold text-[#141D18] text-center bg-white border border-[#00543A]/10 shadow-sm flex items-center justify-center"
                  >
                    {tab.label}
                  </span>
                ) : (
                  <Link
                    key={tab.id}
                    href={tab.href}
                    role="tab"
                    aria-selected="false"
                    className="py-1.5 rounded-full text-xs font-semibold text-[#4A5D52] hover:text-[#141D18] text-center transition-colors flex items-center justify-center"
                  >
                    {tab.label}
                  </Link>
                );
              })}
            </nav>

            {/* Centered Greeting */}
            <div className="flex flex-col gap-1 text-center">
              <h1 className="text-2xl font-bold text-[#141D18] tracking-tight">
                {title}
              </h1>
              <p className="text-xs text-[#4A5D52] leading-relaxed">
                {subtitle}
              </p>
            </div>

            {children}
          </section>

          {/* Ajakan Daftar / Masuk & Tombol Google Sejajar dengan Lebar Box */}
          <div className="w-full flex flex-col gap-3 pt-1">
            <p className="text-center text-xs text-[#4A5D52]">
              {footerPrompt.text}{" "}
              <Link
                href={footerPrompt.linkHref}
                className="font-bold text-[#00543A] hover:underline ml-0.5"
              >
                {footerPrompt.linkLabel}
              </Link>
            </p>

            {afterCard}
          </div>
        </main>
      </div>
    </div>
  );
}
