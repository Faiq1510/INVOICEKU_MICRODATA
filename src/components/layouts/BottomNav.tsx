"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  FileText,
  Users,
  CreditCard,
  User,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard",          icon: Home,       label: "Beranda" },
  { href: "/dashboard/invoices", icon: FileText,   label: "Tagihan" },
  { href: "/dashboard/clients",  icon: Users,      label: "Klien" },
  { href: "/dashboard/payments", icon: CreditCard, label: "Rekonsiliasi" },
  { href: "/dashboard/settings", icon: User,       label: "Akun" },
];

export function BottomNav() {
  const path = usePathname();

  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-50 bg-white border-t border-slate-200/90 shadow-[0_-4px_16px_rgba(0,0,0,0.04)]"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-center justify-around h-16 max-w-md mx-auto px-1">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === "/dashboard"
              ? path === "/dashboard"
              : path.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex-1 flex flex-col items-center justify-center py-1 transition-all active:scale-95 group"
            >
              {isActive ? (
                <div className="w-8 h-8 rounded-full bg-[#00aeef] text-white flex items-center justify-center shadow-xs transition-transform">
                  <Icon size={17} strokeWidth={2.5} className="text-white" />
                </div>
              ) : (
                <div className="w-8 h-8 flex items-center justify-center text-[#8c94a0] group-hover:text-slate-600 transition-colors">
                  <Icon size={20} strokeWidth={1.8} className="text-[#8c94a0]" />
                </div>
              )}
              <span
                className={`text-[11px] tracking-tight mt-0.5 transition-colors ${
                  isActive
                    ? "font-bold text-[#00aeef]"
                    : "font-medium text-[#8c94a0] group-hover:text-slate-600"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
