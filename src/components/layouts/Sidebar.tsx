"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Users,
  CreditCard,
  Settings,
  LogOut,
  Plus,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard",           icon: LayoutDashboard, label: "Beranda" },
  { href: "/dashboard/invoices",  icon: FileText,         label: "Invoice" },
  { href: "/dashboard/clients",   icon: Users,            label: "Klien" },
  { href: "/dashboard/payments",  icon: CreditCard,       label: "Pembayaran" },
  { href: "/dashboard/settings",  icon: Settings,         label: "Setelan" },
];

interface UserProfile {
  name: string;
  email: string;
  role: string;
}

export function Sidebar() {
  const path = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => {
        if (res.ok) return res.json();
        return null;
      })
      .then((data) => {
        if (data?.user) {
          setUser({
            name: data.user.name,
            email: data.user.email,
            role: data.user.role,
          });
        }
      })
      .catch(() => {});
  }, []);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch {
      window.location.href = "/login";
    }
  }

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : "I";

  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col bg-white border-r border-[var(--color-border)] z-40">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-6 py-5 border-b border-[var(--color-border)]">
        <div className="w-8 h-8 rounded-lg bg-[var(--color-brand)] flex items-center justify-center shrink-0">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M3 12L8 4L13 12H3Z" fill="white" />
          </svg>
        </div>
        <span className="font-display font-extrabold text-lg tracking-tight text-[var(--color-ink)]">
          InvoiceKu
        </span>
      </div>

      {/* New Invoice CTA */}
      <div className="px-4 py-4">
        <Link
          href="/dashboard/invoices/new"
          className="flex items-center justify-center gap-2 w-full h-11 rounded-xl bg-[var(--color-brand)] text-white font-semibold text-sm hover:bg-[var(--color-brand-dark)] active:scale-[0.98] transition-transform shadow-xs"
        >
          <Plus size={16} strokeWidth={2.5} />
          Buat Invoice
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-2 overflow-y-auto">
        <ul className="space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const isActive = item.href === "/dashboard"
              ? path === item.href
              : path.startsWith(item.href);
            const Icon = item.icon;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[var(--color-brand-light)] text-[var(--color-brand)]"
                      : "text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-sunken)] hover:text-[var(--color-ink)]"
                  }`}
                >
                  <Icon size={18} className="shrink-0" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer / Profile */}
      <div className="px-3 py-4 border-t border-[var(--color-border)]">
        <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-[var(--color-surface-raised)] border border-[var(--color-border)]">
          <div className="w-8 h-8 rounded-full bg-[var(--color-brand-light)] flex items-center justify-center shrink-0">
            <span className="text-xs font-bold text-[var(--color-brand)]">{initial}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[var(--color-ink)] truncate">
              {user ? user.name : "Pengguna"}
            </p>
            <p className="text-xs text-[var(--color-ink-faint)] truncate">
              {user ? `${user.role} • ${user.email}` : "Terhubung"}
            </p>
          </div>
          <button
            onClick={handleLogout}
            title="Keluar"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
