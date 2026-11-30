// src/components/layouts/bottom-nav.jsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Users, Landmark, Home, BarChart3, PlusCircle } from "lucide-react";

export function BottomNav() {
  const pathname = usePathname();

  const navItems = [
    { label: "Pelanggan", href: "/clients", icon: Users },
    { label: "Rekening", href: "/settings/bank", icon: Landmark },
    { label: "Beranda", href: "/", icon: Home, isCenter: true },
    { label: "Laporan", href: "/reports", icon: BarChart3 },
    {
      label: "+ Invoice",
      href: "/invoices/new",
      icon: PlusCircle,
      isAction: true,
    },
  ];

  return (
    // Wadah melayang lebih rapat ke bawah (bottom-2)
    <div className="fixed bottom-2 inset-x-0 z-50 max-w-[480px] mx-auto px-3 pointer-events-none">
      {/* Ketinggian dirapatkan menjadi h-[60px] */}
      <nav className="pointer-events-auto w-full h-[60px] rounded-full bg-white/40 backdrop-blur-[20px] backdrop-saturate-[190%] border border-white/75 shadow-[0_8px_30px_0_rgba(0,174,240,0.15),inset_0_1.5px_1px_0_rgba(255,255,255,0.95)] flex items-center px-1 transition-all">
        <div className="grid grid-cols-5 w-full items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            // 1. Tombol Beranda di Tengah (Ramping & Pas)
            if (item.isCenter) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex flex-col items-center justify-center -space-y-0.5 group active:scale-95 transition-transform"
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      isActive
                        ? "bg-gradient-to-tr from-[#00AEF0] to-[#00658D] text-white shadow-md shadow-[#00AEF0]/40 -translate-y-1 border border-white/60"
                        : "bg-white/50 backdrop-blur-md text-slate-700 hover:bg-white/80 hover:text-[#00658D] border border-white/60"
                    }`}
                  >
                    <Icon className="w-4.5 h-4.5 stroke-[2.2]" />
                  </div>
                  <span
                    className={`text-[9.5px] font-bold ${
                      isActive ? "text-[#00658D]" : "text-slate-600"
                    }`}
                  >
                    {item.label}
                  </span>
                </Link>
              );
            }

            // 2. Tombol Navigasi Lainnya
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-0.5 transition-all py-0.5 active:scale-95 ${
                  isActive
                    ? "text-[#00AEF0] font-bold"
                    : "text-slate-600 hover:text-[#111C2D] font-semibold"
                }`}
              >
                <div
                  className={`p-0.5 rounded-lg transition-colors ${
                    isActive
                      ? "bg-white/60 shadow-xs border border-white/80 text-[#00658D]"
                      : ""
                  }`}
                >
                  <Icon
                    className={`w-4.5 h-4.5 ${
                      item.isAction ? "text-[#00AEF0]" : ""
                    } ${isActive ? "stroke-[2.5]" : "stroke-[1.8]"}`}
                  />
                </div>
                <span className="text-[9.5px] leading-tight truncate px-0.5">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
