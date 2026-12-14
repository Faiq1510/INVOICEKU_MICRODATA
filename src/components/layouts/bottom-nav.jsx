// src/components/layouts/bottom-nav.jsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, PlusCircle, Receipt, WalletCards } from "lucide-react";

export function BottomNav() {
  const pathname = usePathname();

  const navItems = [
    {
      label: "Ringkasan",
      href: "/",
      icon: Home,
      isActive: pathname === "/",
    },
    {
      label: "Buat",
      href: "/invoices/new",
      icon: PlusCircle,
      isActive: pathname === "/invoices/new",
    },
    {
      label: "Lacak",
      href: "/invoices",
      icon: Receipt,
      isActive:
        pathname?.startsWith("/invoices") && pathname !== "/invoices/new",
    },
    {
      label: "Bayar",
      href: "/payments",
      icon: WalletCards,
      isActive: pathname?.startsWith("/payments"),
    },
  ];

  return (
    <div className="fixed bottom-3 inset-x-0 z-50 max-w-[480px] mx-auto px-3 pointer-events-none">
      <nav
        aria-label="Navigasi utama"
        className="pointer-events-auto w-full h-[62px] rounded-full bg-white/90 backdrop-blur-xl border border-white/95 px-2 flex items-center shadow-[0_12px_32px_-8px_rgba(0,84,58,0.2),0_4px_12px_-2px_rgba(15,23,42,0.06),inset_0_1.5px_0_rgba(255,255,255,1)]"
      >
        <div className="grid grid-cols-4 w-full items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.isActive ? "page" : undefined}
                className="group min-h-[48px] flex flex-col items-center justify-center gap-0.5 active:scale-90 transition-transform duration-150"
              >
                <span
                  key={item.isActive ? "active" : "idle"}
                  className={`flex items-center justify-center w-11 h-7 rounded-full transition-all duration-250 ease-out ${
                    item.isActive
                      ? "bg-[#E5F2EA] text-[#00543A] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] animate-nav-pop"
                      : "text-slate-500 group-hover:bg-slate-100/80 group-hover:text-[#172820]"
                  }`}
                >
                  <Icon
                    className={`w-[18px] h-[18px] transition-transform duration-200 group-hover:-translate-y-0.5 ${
                      item.isActive ? "stroke-[2.3]" : "stroke-[1.9]"
                    }`}
                    aria-hidden="true"
                  />
                </span>

                <span
                  className={`text-[10px] leading-none tracking-tight transition-colors truncate max-w-full px-0.5 ${
                    item.isActive
                      ? "font-bold text-[#00543A]"
                      : "font-medium text-slate-500 group-hover:text-[#172820]"
                  }`}
                >
                  {item.label}
                </span>

                <span
                  aria-hidden="true"
                  className={`h-1 rounded-full bg-[#00543A] transition-all duration-300 ${
                    item.isActive ? "w-4 opacity-100" : "w-0 opacity-0"
                  }`}
                />
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
