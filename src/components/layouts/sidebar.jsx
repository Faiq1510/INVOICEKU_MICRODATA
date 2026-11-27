// src/components/layouts/sidebar.jsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  FileText,
  Users,
  Landmark,
  BarChart3,
  Settings,
  PlusCircle,
  HelpCircle,
  Wallet,
} from "lucide-react";

export function Sidebar() {
  const pathname = usePathname();

  const menuItems = [
    { label: "Beranda", href: "/", icon: Home },
    { label: "Daftar Tagihan", href: "/invoices", icon: FileText },
    { label: "Data Pelanggan", href: "/clients", icon: Users },
    { label: "Rekening Bank", href: "/settings/bank", icon: Landmark },
    { label: "Laporan Keuangan", href: "/reports", icon: BarChart3 },
    { label: "Pengaturan Profil", href: "/settings", icon: Settings },
  ];

  return (
    <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-3 md:left-3 z-40 sidebar-glass rounded-[28px] overflow-hidden">
      {/* Brand Header */}
      <div className="p-5 pb-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#00AEF0] to-[#00658D] flex items-center justify-center font-extrabold text-white text-base shadow-sm shadow-[#00AEF0]/30">
            IK
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="font-bold text-sm tracking-tight text-[#111C2D]">
                InvoiceKu
              </h1>
              <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-md bg-[#00AEF0]/15 text-[#00658D]">
                PRO
              </span>
            </div>
            <p className="text-[10px] text-slate-500 font-medium">
              SaaS Multi-Tenant
            </p>
          </div>
        </div>
      </div>

      {/* Quick Action Button (+ Buat Invoice Baru) */}
      <div className="px-4 py-2">
        <Link
          href="/invoices/new"
          className="w-full flex items-center justify-center gap-2 bg-[#00AEF0] hover:bg-[#009bd6] text-white py-2.5 px-4 rounded-full text-xs font-bold shadow-md shadow-[#00AEF0]/30 transition-all active:scale-[0.98]"
        >
          <PlusCircle className="w-4 h-4" />
          <span>+ Buat Invoice Baru</span>
        </Link>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 px-3 py-3 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                isActive
                  ? "bg-white text-[#00658D] shadow-xs shadow-[#00AEF0]/10 border border-white/80"
                  : "text-slate-600 hover:text-[#111C2D] hover:bg-white/50"
              }`}
            >
              <Icon
                className={`w-4 h-4 ${isActive ? "text-[#00AEF0]" : "text-slate-500"}`}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Bottom Sidebar Widgets */}
      <div className="p-4 space-y-2 border-t border-white/50">
        {/* Ringkasan Saldo/Penerimaan */}
        <div className="bg-white/80 backdrop-blur-md rounded-2xl p-3 border border-white flex items-center justify-between shadow-2xs">
          <div>
            <p className="text-[10px] text-slate-400 font-medium">
              SALDO TERSEDIA
            </p>
            <p className="text-xs font-bold text-[#111C2D]">Rp 48.250.000</p>
          </div>
          <div className="w-7 h-7 rounded-lg bg-[#00AEF0]/10 flex items-center justify-center text-[#00AEF0]">
            <Wallet className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Bantuan & Panduan */}
        <Link
          href="/help"
          className="flex items-center gap-2 px-3 py-2 text-[11px] font-medium text-slate-500 hover:text-slate-800 transition-colors"
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Pusat Bantuan & Panduan</span>
        </Link>
      </div>
    </aside>
  );
}
