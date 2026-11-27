"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  FileText,
  Users,
  CreditCard,
  User,
  LogOut,
  Plus,
  Sparkles,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard",          icon: Home,       label: "Beranda" },
  { href: "/dashboard/invoices", icon: FileText,   label: "Daftar Tagihan" },
  { href: "/dashboard/clients",  icon: Users,      label: "Master Klien" },
  { href: "/dashboard/payments", icon: CreditCard, label: "Rekonsiliasi" },
  { href: "/dashboard/settings", icon: User,       label: "Setelan & Akun" },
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
      .then((res) => (res.ok ? res.json() : null))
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
    <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col bg-white border-r border-[var(--color-border)] z-40 shadow-xs">
      {/* Brand - Kitabisa Header Style */}
      <div className="flex items-center gap-3 px-6 py-5 bg-[#00aeef] text-white">
        <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center font-extrabold text-base shadow-xs text-white">
          IK
        </div>
        <div>
          <span className="font-display font-extrabold text-lg tracking-tight leading-none block">
            InvoiceKu
          </span>
          <span className="text-[10px] text-white/80 font-medium tracking-wide">
            Multi-Tenant SaaS
          </span>
        </div>
      </div>

      {/* New Invoice CTA - Kitabisa Pill Action */}
      <div className="px-4 py-4">
        <Link
          href="/dashboard/invoices/new"
          className="flex items-center justify-center gap-2 w-full h-11 rounded-full bg-[#00aeef] hover:bg-[#0090cc] text-white font-bold text-sm active:scale-[0.98] transition-all shadow-md shadow-[#00aeef]/25"
        >
          <Plus size={18} strokeWidth={2.5} />
          Buat Tagihan Baru
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-2 overflow-y-auto">
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/dashboard"
                ? path === item.href
                : path.startsWith(item.href);
            const Icon = item.icon;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? "bg-[#e6f7fd] text-[#00aeef]"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon size={19} className="shrink-0" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer / Profile */}
      <div className="px-3 py-4 border-t border-[var(--color-border)]">
        <div className="flex items-center gap-3 px-3 py-2 rounded-2xl bg-[var(--color-surface-raised)] border border-[var(--color-border)]">
          <div className="w-9 h-9 rounded-full bg-[#00aeef] text-white flex items-center justify-center shrink-0 font-bold text-sm shadow-xs">
            {initial}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-[var(--color-ink)] truncate">
              {user ? user.name : "Pengguna"}
            </p>
            <p className="text-[11px] text-[var(--color-ink-faint)] truncate">
              {user ? user.email : "Terhubung"}
            </p>
          </div>
          <button
            onClick={handleLogout}
            title="Keluar"
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
