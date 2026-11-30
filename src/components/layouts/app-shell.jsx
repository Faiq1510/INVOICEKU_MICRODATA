// src/components/layouts/app-shell.jsx
"use client";

import Link from "next/link";
import { BottomNav } from "./bottom-nav";
import { Bell, Settings } from "lucide-react";

export function AppShell({ children }) {
  return (
    // Latar belakang luar abu-abu netral di desktop (ala simulator Kitabisa)
    <div className="min-h-screen bg-slate-200/70 text-[#111C2D] flex justify-center antialiased">
      {/* Centered Mobile Frame (Lebar maksimal 480px dengan bayangan elegan) */}
      <div className="w-full max-w-[480px] min-h-screen bg-[#F8F9FF] shadow-2xl border-x border-slate-200/80 flex flex-col relative rounded-t-[24px]">
        {/* Sticky Top Header Mobile (Ramping & Bersih Tanpa Search Bar) */}
        <header className="sticky top-0 z-40 rounded-t-[24px] bg-[#0a2540] border-b border-white/10 px-4 py-3 flex items-center justify-between">
          {/* Sisi Kiri: Nama Brand */}
          <div>
            <span className="font-extrabold text-sm tracking-tight text-white">
              InvoiceKu
            </span>
          </div>

          {/* Sisi Kanan: Notifikasi & Tombol Pengaturan */}
          <div className="flex items-center gap-2">
            <button className="relative w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-slate-200 hover:bg-white/20 transition-colors cursor-pointer">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-rose-500" />
            </button>

            <Link
              href="/settings"
              title="Pengaturan Profil"
              className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-slate-200 hover:text-white hover:bg-white/20 transition-colors"
            >
              <Settings className="w-4 h-4" />
            </Link>
          </div>
        </header>

        {/* Konten Halaman Mobile */}
        <main className="flex-1 px-4 pt-3 pb-[72px] space-y-4">{children}</main>

        {/* Bottom Nav Terpusat */}
        <BottomNav />
      </div>
    </div>
  );
}
