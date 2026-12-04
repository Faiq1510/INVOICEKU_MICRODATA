// src/components/layouts/app-shell.jsx
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { BottomNav } from "./bottom-nav";
import { Bell, Settings } from "lucide-react";
import { ReportsApi } from "@/lib/api";

export function AppShell({ children }) {
  const [alertCount, setAlertCount] = useState(0);
  const [hasPendingVerify, setHasPendingVerify] = useState(false);

  useEffect(() => {
    let active = true;
    ReportsApi.stats()
      .then((stats) => {
        if (!active) return;
        const pending = stats.pendingVerificationCount || 0;
        const overdue = stats.overdueCount || 0;
        setHasPendingVerify(pending > 0);
        setAlertCount(pending + overdue);
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-200/70 text-[#111C2D] flex justify-center antialiased">
      <div className="w-full max-w-[480px] min-h-screen bg-[#F8F9FF] shadow-2xl border-x border-slate-200/80 flex flex-col relative rounded-t-[24px]">
        <header className="h-14 shrink-0 rounded-t-[24px] bg-[#0a2540] px-4 py-3 flex items-center justify-between">
          <Link href="/" className="font-extrabold text-sm tracking-tight text-white">
            Invoice<span className="text-[#00AEF0]">Ku</span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href={hasPendingVerify ? "/invoices?status=PENDING_VERIFICATION" : "/invoices"}
              title={
                alertCount > 0
                  ? `${alertCount} tagihan butuh perhatian`
                  : "Lihat semua tagihan"
              }
              className="relative w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-slate-200 hover:bg-white/20 transition-colors"
            >
              <Bell className="w-4 h-4" />
              {alertCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-[#0a2540]" />
              )}
            </Link>

            <Link
              href="/settings"
              title="Pengaturan Profil Usaha"
              className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-slate-200 hover:text-white hover:bg-white/20 transition-colors"
            >
              <Settings className="w-4 h-4" />
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 pt-3 pb-[72px] space-y-4">
          {children}
        </main>

        <Suspense fallback={<div className="h-[68px]" />}>
          <BottomNav />
        </Suspense>
      </div>
    </div>
  );
}
