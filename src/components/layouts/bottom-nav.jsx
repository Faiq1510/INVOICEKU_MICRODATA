// src/components/layouts/bottom-nav.jsx
"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Home, PlusCircle, Receipt, WalletCards } from "lucide-react";

export function BottomNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const navItems = [
    { label: "Ringkasan", href: "/", icon: Home },
    {
      label: "Buat",
      href: "/invoices/new",
      icon: PlusCircle,
      isCenter: true,
    },
    { label: "Lacak", href: "/invoices", icon: Receipt },
    {
      label: "Bayar",
      href: "/invoices?status=PENDING_VERIFICATION",
      icon: WalletCards,
    },
  ];

  return (
    <div className="fixed bottom-2 inset-x-0 z-50 max-w-[480px] mx-auto px-3 pointer-events-none">
      <nav className="pointer-events-auto w-full h-[60px] rounded-full bg-white/40 backdrop-blur-[20px] backdrop-saturate-[190%] border border-white/75 shadow-[0_8px_30px_0_rgba(0,84,58,0.15),inset_0_1.5px_1px_0_rgba(255,255,255,0.95)] flex items-center px-1 transition-all">
        <div className="grid grid-cols-4 w-full items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isPaymentQueue =
              item.href === "/invoices?status=PENDING_VERIFICATION";
            const isActive = isPaymentQueue
              ? pathname === "/invoices" &&
                searchParams.get("status") === "PENDING_VERIFICATION"
              : pathname === item.href;

            if (item.isCenter) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex flex-col items-center justify-center -space-y-0.5 group active:scale-95 transition-transform"
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all bg-gradient-to-tr from-[#00875E] to-[#00543A] text-white shadow-md shadow-[#00543A]/40 -translate-y-1 border border-white/60 group-hover:brightness-105 ${
                      isActive ? "ring-2 ring-[#00543A]/40" : ""
                    }`}
                  >
                    <Icon className="w-4.5 h-4.5 stroke-[2.2]" />
                  </div>
                  <span className="text-[9.5px] font-bold text-[#00543A]">
                    {item.label}
                  </span>
                </Link>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-0.5 transition-all py-0.5 active:scale-95 ${
                  isActive
                    ? "text-[#00543A] font-bold"
                    : "text-slate-600 hover:text-[#111C2D] font-semibold"
                }`}
              >
                <div
                  className={`p-0.5 rounded-lg transition-colors ${
                    isActive
                      ? "bg-white/60 shadow-xs border border-white/80 text-[#00543A]"
                      : ""
                  }`}
                >
                  <Icon
                    className={`w-4.5 h-4.5 ${
                      isActive ? "stroke-[2.5]" : "stroke-[1.8]"
                    }`}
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
