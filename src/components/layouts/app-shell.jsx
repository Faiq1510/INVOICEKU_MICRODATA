// src/components/layouts/app-shell.jsx
"use client";

import { Sidebar } from "./sidebar";
import { BottomNav } from "./bottom-nav";
import { Search, Bell, HelpCircle } from "lucide-react";

export function AppShell({ children }) {
  return (
    <div className="min-h-screen bg-[#F8F9FF] text-[#111C2D] flex flex-col md:flex-row antialiased">
      {/* 1. Floating Sidebar Desktop */}
      <Sidebar />

      {/* 2. Area Konten Utama */}
      <div className="flex-1 md:pl-72 flex flex-col min-h-screen">
        {/* Top Header Khusus Desktop (Sticky Top Bar) */}
        <header className="hidden md:flex h-16 bg-white/70 backdrop-blur-md border-b border-slate-200/60 sticky top-0 z-30 px-6 items-center justify-between">
          {/* Search Bar Input */}
          <div className="relative w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari tagihan, pelanggan, atau transaksi..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50/80 border border-slate-200 rounded-full text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#00AEF0] focus:ring-2 focus:ring-[#00AEF0]/20 transition-all"
            />
          </div>

          {/* Right Header: Notifikasi & Profil Tenant */}
          <div className="flex items-center gap-4">
            <button className="relative w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500" />
            </button>

            <button className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer">
              <HelpCircle className="w-4 h-4" />
            </button>

            <div className="h-6 w-[1px] bg-slate-200" />

            {/* Profil Tenant Aktif */}
            <div className="flex items-center gap-2.5">
              <div className="text-right">
                <p className="text-xs font-bold text-[#111C2D]">
                  PT Solusi Digital
                </p>
                <p className="text-[10px] text-slate-400 font-medium">
                  Pemilik Usaha
                </p>
              </div>
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#00AEF0] to-[#00658D] text-white font-bold text-xs flex items-center justify-center shadow-xs">
                SD
              </div>
            </div>
          </div>
        </header>

        {/* Header Ringkas Khusus Ponsel */}
        <header className="h-14 bg-white/90 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-4 sticky top-0 z-30 md:hidden">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-[#00AEF0] flex items-center justify-center font-bold text-white text-xs">
              IK
            </div>
            <span className="font-bold text-sm tracking-tight">InvoiceKu</span>
          </div>
          <span className="text-[11px] font-semibold bg-[#00AEF0]/10 text-[#00658D] px-2 py-0.5 rounded-full">
            PT Solusi Digital
          </span>
        </header>

        {/* Konten Halaman Dinamis */}
        <main className="flex-1 pb-20 md:pb-8 p-4 md:p-6 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* 3. Bottom Nav Ponsel */}
      <BottomNav />
    </div>
  );
}
