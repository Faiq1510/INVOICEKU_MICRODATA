import Link from "next/link";
import { ShieldCheck } from "lucide-react";

const TABS = [
  { id: "login", label: "Masuk", href: "/login" },
  { id: "register", label: "Daftar", href: "/register" },
];

/**
 * Shell bersama halaman autentikasi (Login & Register) agar header, tab, dan footer konsisten.
 */
export function AuthShell({
  activeTab,
  title,
  subtitle,
  footerPrompt,
  children,
}) {
  return (
    <div className="min-h-screen bg-slate-200/70 text-[#111C2D] flex justify-center antialiased">
      <div className="w-full max-w-[480px] min-h-screen bg-[#F8F9FF] shadow-2xl border-x border-slate-200/80 flex flex-col">
        <header className="pt-6 pb-2 px-4 sm:px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <span className="text-2xl font-extrabold tracking-tight text-slate-900">
              Invoice<span className="text-[#00AEF0]">Ku</span>
            </span>
          </Link>

          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/90 border border-slate-200/80 rounded-full shadow-2xs">
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"
            />
            <span className="text-[11px] font-medium text-slate-600">
              Portal Bisnis
            </span>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 pt-4 pb-6 flex flex-col justify-between">
          <div>
            <nav
              role="tablist"
              aria-label="Autentikasi akun"
              className="p-1 bg-slate-200/70 rounded-xl flex items-center mb-6"
            >
              {TABS.map((tab) => {
                const isActive = tab.id === activeTab;
                return isActive ? (
                  <span
                    key={tab.id}
                    role="tab"
                    aria-selected="true"
                    className="w-1/2 min-h-[40px] py-2 text-center text-xs font-bold text-slate-900 bg-white rounded-lg shadow-sm flex items-center justify-center"
                  >
                    {tab.label}
                  </span>
                ) : (
                  <Link
                    key={tab.id}
                    href={tab.href}
                    role="tab"
                    aria-selected="false"
                    className="w-1/2 min-h-[40px] py-2 text-center text-xs font-semibold text-slate-500 hover:text-slate-700 rounded-lg transition-colors flex items-center justify-center"
                  >
                    {tab.label}
                  </Link>
                );
              })}
            </nav>

            <section className="mb-6">
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
                {title}
              </h1>
              <p className="text-[13px] text-slate-500 mt-1 leading-relaxed">
                {subtitle}
              </p>
            </section>

            {children}
          </div>

          <footer className="pt-8 space-y-4">
            <p className="text-center text-xs text-slate-500">
              {footerPrompt.text}{" "}
              <Link
                href={footerPrompt.linkHref}
                className="font-bold text-[#0284C7] hover:text-[#00658D] hover:underline"
              >
                {footerPrompt.linkLabel}
              </Link>
            </p>

            <div className="p-3 bg-white/70 border border-slate-200/70 rounded-xl flex items-center gap-2.5 shadow-2xs">
              <div className="p-1.5 bg-[#F0FAFF] text-[#0284C7] rounded-lg shrink-0">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              </div>
              <p className="text-[11px] text-slate-500 leading-tight">
                Terenkripsi standar perbankan{" "}
                <strong className="text-slate-700 font-semibold">
                  TLS 1.3
                </strong>{" "}
                &amp; pusat data lokal ISO 27001.
              </p>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
