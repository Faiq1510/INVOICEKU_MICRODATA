"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Users,
  Settings,
  Plus,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard",          icon: LayoutDashboard, label: "Beranda" },
  { href: "/dashboard/invoices", icon: FileText,         label: "Invoice" },
  { href: "/dashboard/clients",  icon: Users,            label: "Klien" },
  { href: "/dashboard/settings", icon: Settings,         label: "Setelan" },
];

export function BottomNav() {
  const path = usePathname();

  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-white border-t border-[var(--color-border)] safe-area-pb"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-center justify-around h-16">
        {NAV_ITEMS.map((item, i) => {
          const isActive = i === 0
            ? path === item.href
            : path.startsWith(item.href);
          const Icon = item.icon;

          /* Insert FAB-like Create button in the middle */
          const isMiddle = i === 2;

          return (
            <div key={item.href} className="relative flex flex-col items-center">
              {isMiddle && (
                <Link
                  href="/dashboard/invoices/new"
                  className="absolute -top-7 w-14 h-14 rounded-2xl bg-[var(--color-brand)] flex items-center justify-center shadow-lg shadow-[var(--color-brand)]/30 active:scale-95 transition-transform"
                  aria-label="Buat Invoice"
                >
                  <Plus size={24} color="white" strokeWidth={2.5} />
                </Link>
              )}
              {!isMiddle && (
                <Link
                  href={item.href}
                  className="flex flex-col items-center gap-0.5 min-w-[52px] py-1 group"
                >
                  <span
                    className={`w-10 h-10 flex items-center justify-center rounded-xl transition-colors ${
                      isActive
                        ? "bg-[var(--color-brand-light)] text-[var(--color-brand)]"
                        : "text-[var(--color-ink-faint)] group-active:bg-[var(--color-surface-sunken)]"
                    }`}
                  >
                    <Icon size={20} />
                  </span>
                  <span
                    className={`text-[10px] font-medium ${
                      isActive ? "text-[var(--color-brand)]" : "text-[var(--color-ink-faint)]"
                    }`}
                  >
                    {item.label}
                  </span>
                </Link>
              )}
              {isMiddle && (
                <Link
                  href={item.href}
                  className="flex flex-col items-center gap-0.5 min-w-[52px] py-1 mt-7"
                >
                  <span
                    className={`text-[10px] font-medium ${
                      isActive ? "text-[var(--color-brand)]" : "text-[var(--color-ink-faint)]"
                    }`}
                  >
                    {item.label}
                  </span>
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
