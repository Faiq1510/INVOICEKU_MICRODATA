// src/components/features/auth/auth-shell.jsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const TABS = [
  { id: "login", label: "Masuk", href: "/login" },
  { id: "register", label: "Daftar", href: "/register" },
];

// Menyimpan tab terakhir agar slide indicator tetap meluncur mulus saat pindah route /login <-> /register
let lastAuthTab = null;

/**
 * Shell bersama halaman autentikasi (Login & Register) agar tampilan Lunasin konsisten.
 */
export function AuthShell({
  activeTab,
  title,
  subtitle,
  footerPrompt,
  afterCard,
  children,
}) {
  const router = useRouter();
  const [visualTab, setVisualTab] = useState(() => lastAuthTab ?? activeTab);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setVisualTab(activeTab);
      lastAuthTab = activeTab;
    });
    return () => cancelAnimationFrame(raf);
  }, [activeTab]);

  const activeIndex = visualTab === "register" ? 1 : 0;

  function handleSwitchTab(e, tabId, href) {
    if (tabId === activeTab) return;
    e.preventDefault();
    setVisualTab(tabId);
    router.push(href);
  }

  return (
    <div className="min-h-screen bg-[#EDF3EE] text-[#141D18] flex justify-center antialiased">
      <style>{`
        .lunasin-word-gradient {
          background: linear-gradient(
            100deg,
            #003D2A 0%,
            #00543A 25%,
            #0E8A63 55%,
            #18B37C 80%,
            #00543A 100%
          );
          background-size: 200% auto;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: lunasinGradientFlow 6s ease-in-out infinite;
        }
        @keyframes lunasinGradientFlow {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        @keyframes lunasinReveal {
          0% { opacity: 0; transform: translateY(4px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes dotPop {
          0% { opacity: 0; transform: scale(0.3); }
          65% { opacity: 1; transform: scale(1.35); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes dotLivingPulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.22); opacity: 0.85; }
        }
        @keyframes dotHaloRipple {
          0% { transform: scale(0.9); opacity: 0.55; }
          75%, 100% { transform: scale(2.6); opacity: 0; }
        }
        @keyframes authPanelEnter {
          0% { opacity: 0; transform: translateY(6px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .lunasin-animate-word {
          animation: lunasinReveal 500ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .lunasin-dot-core {
          animation:
            dotPop 550ms cubic-bezier(0.34, 1.56, 0.64, 1) 140ms both,
            dotLivingPulse 2.6s ease-in-out 900ms infinite;
        }
        .lunasin-dot-halo {
          animation: dotHaloRipple 2.6s cubic-bezier(0.16, 1, 0.3, 1) 900ms infinite;
        }
        .auth-panel-enter {
          animation: authPanelEnter 280ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @media (prefers-reduced-motion: reduce) {
          .lunasin-word-gradient,
          .lunasin-animate-word,
          .lunasin-dot-core,
          .lunasin-dot-halo,
          .auth-panel-enter {
            animation: none !important;
          }
          .auth-slide-pill {
            transition: none !important;
          }
        }
      `}</style>

      <div className="w-full max-w-[448px] min-h-screen bg-[#F7FAF5] px-5 pt-6 pb-8 flex flex-col">
        <main className="flex-1 flex flex-col justify-center gap-6 py-4">
          {/* Centered Brand Logo */}
          <div className="flex flex-col items-center text-center gap-1.5 select-none">
            <Link
              href="/"
              prefetch={false}
              className="lunasin-animate-word inline-flex items-baseline text-[42px] font-extrabold leading-[1.08] tracking-[-0.035em]"
            >
              <span className="lunasin-word-gradient">Lunasin</span>
              <span
                aria-hidden="true"
                className="relative inline-flex items-center justify-center w-2 h-2 ml-[2.5px] align-baseline"
              >
                <span className="lunasin-dot-halo absolute inset-0 rounded-full bg-[#129E6D]/45 pointer-events-none" />
                <span className="lunasin-dot-core w-2 h-2 rounded-full bg-[#129E6D]" />
              </span>
            </Link>
            <p className="text-xs text-[#4A5D52] leading-relaxed max-w-[260px]">
              Kelola invoice &amp; arus kas bisnis Anda lebih cepat
            </p>
          </div>

          {/* Box Login / Register (Glass Crystal 3D) */}
          <section
            className="w-full rounded-2xl px-6 py-7 flex flex-col gap-5 border border-white/95"
            style={{
              background:
                "linear-gradient(135deg, rgba(255, 255, 255, 0.74) 0%, rgba(255, 255, 255, 0.46) 52%, rgba(222, 247, 233, 0.56) 100%)",
              backdropFilter: "blur(22px) saturate(190%) contrast(1.03)",
              WebkitBackdropFilter: "blur(22px) saturate(190%) contrast(1.03)",
              boxShadow:
                "inset 0 2px 1px rgba(255, 255, 255, 1), inset 0 -1px 2px rgba(0, 84, 58, 0.08), inset 1px 0 2px rgba(255, 255, 255, 0.76), 0 10px 28px -10px rgba(0, 84, 58, 0.14)",
            }}
          >
            {/* Segmented Mode Switch dengan Sliding Pill Indicator */}
            <nav
              role="tablist"
              aria-label="Autentikasi akun"
              className="relative rounded-full p-1 grid grid-cols-2 items-center border border-[#DBE5DD]/95"
              style={{
                background:
                  "linear-gradient(135deg, rgba(255, 255, 255, 0.62) 0%, rgba(226, 248, 236, 0.45) 100%)",
                boxShadow: "inset 0 1px 2px rgba(0, 84, 58, 0.05)",
              }}
            >
              {/* Sliding Pill */}
              <div
                aria-hidden="true"
                className="auth-slide-pill absolute top-1 bottom-1 left-1 w-[calc((100%-8px)/2)] rounded-full pointer-events-none border border-white/95"
                style={{
                  transform: `translateX(${activeIndex * 100}%)`,
                  transition: "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)",
                  background:
                    "linear-gradient(128deg, rgba(255, 255, 255, 0.96) 0%, rgba(241, 249, 244, 0.92) 100%)",
                  boxShadow:
                    "inset 0 1px 0 rgba(255, 255, 255, 1), 0 2px 8px -2px rgba(0, 84, 58, 0.12)",
                }}
              />

              {TABS.map((tab) => {
                const isActive = tab.id === visualTab;
                return (
                  <Link
                    key={tab.id}
                    href={tab.href}
                    role="tab"
                    aria-selected={isActive}
                    onClick={(e) => handleSwitchTab(e, tab.id, tab.href)}
                    className={`relative z-10 py-1.5 rounded-full text-xs text-center flex items-center justify-center transition-colors duration-200 ${
                      isActive
                        ? "font-bold text-[#141D18]"
                        : "font-semibold text-[#4A5D52] hover:text-[#141D18]"
                    }`}
                  >
                    {tab.label}
                  </Link>
                );
              })}
            </nav>

            {/* Konten Greeting & Form dengan Smooth Motion saat berpindah tab */}
            <div
              key={activeTab}
              className="auth-panel-enter flex flex-col gap-5"
            >
              <div className="flex flex-col gap-1 text-center">
                <h1 className="text-2xl font-bold text-[#141D18] tracking-tight">
                  {title}
                </h1>
                <p className="text-xs text-[#4A5D52] leading-relaxed">
                  {subtitle}
                </p>
              </div>

              {children}
            </div>
          </section>

          {/* Ajakan Daftar / Masuk & Tombol Google Sejajar dengan Lebar Box */}
          <div className="w-full flex flex-col gap-3 pt-1">
            <p className="text-center text-xs text-[#4A5D52]">
              {footerPrompt.text}{" "}
              <Link
                href={footerPrompt.linkHref}
                onClick={(e) =>
                  handleSwitchTab(
                    e,
                    activeTab === "login" ? "register" : "login",
                    footerPrompt.linkHref,
                  )
                }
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
