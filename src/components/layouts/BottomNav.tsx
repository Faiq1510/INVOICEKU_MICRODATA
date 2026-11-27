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
  { href: "/dashboard/invoices", icon: FileText,   label: "Invoice" },
  { href: "/dashboard/clients",  icon: Users,      label: "Klien" },
  { href: "/dashboard/payments", icon: CreditCard, label: "Pembayaran" },
  { href: "/dashboard/settings", icon: User,       label: "Akun" },
];

export function BottomNav() {
  const path = usePathname();

  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t border-[var(--color-border)] shadow-lg"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-1">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === "/dashboard"
              ? path === item.href
              : path.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex-1 flex flex-col items-center justify-center py-1 transition-all active:scale-90"
            >
              <div
                className={`relative flex items-center justify-center w-8 h-8 rounded-full transition-all ${
                  isActive
                    ? "text-[#00aeef]"
                    : "text-zinc-400 hover:text-zinc-600"
                }`}
              >
                <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span
                className={`text-[10px] tracking-tight font-medium mt-0.5 transition-colors ${
                  isActive
                    ? "font-bold text-[#00aeef]"
                    : "text-zinc-400"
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
