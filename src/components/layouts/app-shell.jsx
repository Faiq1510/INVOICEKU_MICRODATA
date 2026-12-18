// src/components/layouts/app-shell.jsx
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { BottomNav } from "./bottom-nav";
import { Bell, CheckSquare } from "lucide-react";
import { AuthApi } from "@/lib/api";

export function AppShell({ children }) {
  const [tenantName, setTenantName] = useState("Bisnis Anda");
  useEffect(() => {
    let active = true;

    AuthApi.me()
      .then(({ user }) => {
        if (active) setTenantName(user.tenantName || "Bisnis Anda");
      })
      .catch((error) => {
        if (active) console.error("Gagal memuat nama tenant:", error);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-200/70 text-[#111C2D] flex justify-center antialiased print:min-h-0 print:bg-white">
      <div
        data-app-shell
        className="w-full max-w-[480px] min-h-screen bg-[#F8F9FF] shadow-2xl border-x border-slate-200/80 flex flex-col relative rounded-t-[24px] print:min-h-0 print:bg-white print:shadow-none print:border-0 print:rounded-none"
      >
        <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200/80 px-4 py-3 print:hidden">
          <div className="max-w-[480px] mx-auto flex items-center justify-between gap-3">
            {/* Kiri: Lingkaran Ikon Hijau + Nama Brand & Nama Bisnis Tenant */}
            <Link href="/" className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 shrink-0 rounded-full bg-[#00543A] text-white flex items-center justify-center shadow-xs">
                <CheckSquare className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div className="min-w-0 leading-tight">
                <div className="text-[15px] font-bold tracking-tight text-[#111C2D] truncate">
                  Lunasin
                </div>
                <p className="text-xs text-slate-500 truncate mt-0.5">
                  {tenantName || "Studio Senja & Mitra"}
                </p>
              </div>
            </Link>

            {/* Kanan: Tombol Notifikasi Lingkaran Putih */}
            <button
              type="button"
              aria-label="Notifikasi"
              className="relative w-10 h-10 shrink-0 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[#111C2D] hover:bg-slate-50 active:scale-95 transition-all"
            >
              <Bell className="w-4.5 h-4.5 stroke-[2]" />
              {/* Titik indikator notifikasi */}
              <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-[#D95D1E] ring-2 ring-white" />
            </button>
          </div>
        </header>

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
