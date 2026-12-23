// src/components/layouts/app-shell.jsx
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { BottomNav } from "./bottom-nav";
import { AuthApi } from "@/lib/api";
import { SettingsDropdown } from "@/components/features/settings/settings-dropdown";

const floatingGlassBarStyle = {
  background:
    "linear-gradient(135deg, rgba(255, 255, 255, 0.84) 0%, rgba(245, 251, 247, 0.68) 55%, rgba(226, 248, 236, 0.72) 100%)",
  backdropFilter: "blur(22px) saturate(190%)",
  WebkitBackdropFilter: "blur(22px) saturate(190%)",
  border: "1px solid rgba(255, 255, 255, 0.94)",
  boxShadow:
    "inset 0 2px 1px rgba(255, 255, 255, 1), inset 0 -1px 2px rgba(0, 84, 58, 0.06), 0 10px 26px -10px rgba(0, 84, 58, 0.16)",
};

export function AppShell({ children }) {
  const [tenantName, setTenantName] = useState("Bisnis Anda");
  const [role, setRole] = useState(null);

  useEffect(() => {
    let active = true;

    AuthApi.me()
      .then(({ user }) => {
        if (!active) return;
        setTenantName(user?.tenantName || "Bisnis Anda");
        if (user?.role) setRole(user.role);
      })
      .catch((error) => {
        if (active) console.error("Gagal memuat nama tenant:", error);
      });

    return () => {
      active = false;
    };
  }, []);

  const businessLabel = tenantName || "Studio Senja & Mitra";

  return (
    <div className="min-h-screen bg-slate-200/70 text-[#111C2D] flex justify-center antialiased print:min-h-0 print:bg-white">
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
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }
        @keyframes lunasinReveal {
          0% {
            opacity: 0;
            transform: translateY(4px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes dotPop {
          0% {
            opacity: 0;
            transform: scale(0.3);
          }
          65% {
            opacity: 1;
            transform: scale(1.35);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }
        @keyframes dotLivingPulse {
          0%, 100% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.22);
            opacity: 0.85;
          }
        }
        @keyframes dotHaloRipple {
          0% {
            transform: scale(0.9);
            opacity: 0.55;
          }
          75%, 100% {
            transform: scale(2.6);
            opacity: 0;
          }
        }
        .lunasin-animate-word {
          animation: lunasinReveal 500ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .lunasin-dot-core {
          animation:
            dotPop 550ms cubic-bezier(0.34, 1.56, 0.64, 1) 140ms both,
            dotLivingPulse 2.6s ease-in-out 900ms infinite;
          transition: transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .lunasin-dot-halo {
          animation: dotHaloRipple 2.6s cubic-bezier(0.16, 1, 0.3, 1) 900ms infinite;
        }
        .brand-lockup:hover .lunasin-dot-core {
          transform: translateY(-2px) scale(1.25);
        }
        @media (prefers-reduced-motion: reduce) {
          .lunasin-word-gradient,
          .lunasin-animate-word,
          .lunasin-dot-core,
          .lunasin-dot-halo {
            animation: none !important;
          }
          .lunasin-dot-core {
            transition: none !important;
          }
        }
      `}</style>

      <div
        data-app-shell
        className="w-full max-w-[480px] min-h-screen bg-[#F7FAF5] shadow-2xl border-x border-slate-200/80 flex flex-col relative rounded-t-[24px] print:min-h-0 print:bg-white print:shadow-none print:border-0 print:rounded-none"
      >
        {/* Top Floating Glass Pill Header */}
        <div className="sticky top-0 z-40 px-4 pt-3 pb-1 pointer-events-none print:hidden">
          <header
            style={floatingGlassBarStyle}
            className="pointer-events-auto max-w-[480px] mx-auto rounded-full pl-5 pr-3.5 py-2 flex items-center justify-between gap-3"
          >
            {/* Kiri: Brand Mark Lunasin. Gradasi Beranimasi + Sapaan Nama Bisnis */}
            <Link
              href="/"
              className="brand-lockup flex flex-col items-start justify-center gap-0.5 min-w-0 select-none"
            >
              <span className="lunasin-animate-word text-[20px] font-extrabold leading-none tracking-[-0.03em] inline-flex items-baseline">
                <span className="lunasin-word-gradient">Lunasin</span>
                <span
                  aria-hidden="true"
                  className="relative inline-flex items-center justify-center w-[5px] h-[5px] ml-[1.5px]"
                >
                  <span className="lunasin-dot-halo absolute inset-0 rounded-full bg-[#129E6D]/45 pointer-events-none" />
                  <span className="lunasin-dot-core w-[5px] h-[5px] rounded-full bg-[#129E6D]" />
                </span>
              </span>
              <p className="text-[11px] font-medium leading-snug text-[#466555] max-w-full">
                Selamat datang,{" "}
                <strong className="font-semibold text-[#151D19]">
                  {businessLabel}
                </strong>
              </p>
            </Link>

            <Suspense fallback={<div className="w-10 h-10" />}>
              <SettingsDropdown role={role} />
            </Suspense>
          </header>
        </div>

        <main className="flex-1 px-4 pt-3 pb-[88px] space-y-4 print:p-0">
          {children}
        </main>

        <div className="print:hidden">
          <Suspense fallback={<div className="h-[68px]" />}>
            <BottomNav />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
