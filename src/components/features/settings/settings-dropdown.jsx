// src/components/features/settings/settings-dropdown.jsx
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Building2,
  ChevronRight,
  Landmark,
  LogOut,
  Settings,
  Shield,
} from "lucide-react";
import { AuthApi, SettingsApi } from "@/lib/api";

const crystalPillBtnStyle = {
  background:
    "linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(226, 248, 236, 0.62) 100%)",
  border: "1px solid rgba(219, 229, 221, 0.95)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 1), 0 2px 8px -2px rgba(0, 84, 58, 0.08)",
};

const dropdownPanelStyle = {
  background:
    "linear-gradient(145deg, rgba(255, 255, 255, 0.95) 0%, rgba(247, 250, 245, 0.92) 55%, rgba(232, 248, 239, 0.9) 100%)",
  backdropFilter: "blur(22px) saturate(190%)",
  WebkitBackdropFilter: "blur(22px) saturate(190%)",
  borderColor: "rgba(255, 255, 255, 0.96)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 1), 0 18px 38px -10px rgba(0, 54, 37, 0.18), 0 4px 12px -2px rgba(21, 29, 25, 0.06)",
};

const MENU_ITEMS = [
  {
    href: "/settings/profile",
    label: "Profil Usaha",
    icon: Building2,
  },
  {
    href: "/settings/catalog",
    label: "Katalog & Jasa",
    icon: BookOpen,
  },
  {
    href: "/settings/bank",
    label: "Rekening & QRIS",
    icon: Landmark,
  },
];

export function SettingsDropdown({ role: initialRole }) {
  const pathname = usePathname();
  const router = useRouter();
  const containerRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [fetchedRole, setFetchedRole] = useState(null);
  const role = initialRole || fetchedRole || "OWNER";

  useEffect(() => {
    if (initialRole) return;
    let active = true;
    SettingsApi.get()
      .then((settings) => {
        if (active && settings?.role) {
          setFetchedRole(settings.role);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [initialRole]);

  // Tutup dropdown otomatis saat berpindah halaman
  useEffect(() => {
    const frame = requestAnimationFrame(() => setOpen(false));
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  // Tutup dropdown saat klik di luar area menu atau menekan Escape
  useEffect(() => {
    if (!open) return;

    function handleOutside(e) {
      if (!containerRef.current?.contains(e.target)) {
        setOpen(false);
      }
    }

    function handleEsc(e) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  async function handleLogout() {
    setOpen(false);
    try {
      await AuthApi.logout();
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  const isSettingsActive =
    pathname?.startsWith("/settings") || pathname?.startsWith("/admin");

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Menu Pengaturan"
        style={open || isSettingsActive ? undefined : crystalPillBtnStyle}
        className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-all active:translate-y-[1px] ${
          open || isSettingsActive
            ? "border-[#00543A] bg-[#DCFCE7] text-[#00543A]"
            : "border-[#DBE5DD] text-[#172820]"
        }`}
      >
        <Settings
          className={`h-4 w-4 stroke-[2] transition-transform duration-200 ${
            open ? "rotate-45" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Menu Pengaturan"
          style={dropdownPanelStyle}
          className="absolute right-0 top-full z-50 mt-2 flex w-[236px] flex-col gap-0.5 rounded-[20px] border p-1.5"
        >
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                role="menuitem"
                className={`group flex items-center justify-between gap-2 rounded-[12px] px-3 py-2.5 text-[13px] font-semibold transition-all active:scale-[0.985] ${
                  active
                    ? "bg-[#DCFCE7]/85 text-[#00543A]"
                    : "text-[#151D19] hover:bg-[#DCFCE7]/70 hover:text-[#00543A]"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon
                    className="h-4 w-4 shrink-0 text-[#00543A]"
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                <ChevronRight
                  className={`h-3.5 w-3.5 shrink-0 transition-colors ${
                    active
                      ? "text-[#00543A]"
                      : "text-[#466555]/60 group-hover:text-[#00543A]"
                  }`}
                  aria-hidden="true"
                />
              </Link>
            );
          })}

          {role === "SUPER_ADMIN" && (
            <Link
              href="/admin"
              role="menuitem"
              className={`group flex items-center justify-between gap-2 rounded-[12px] px-3 py-2.5 text-[13px] font-semibold transition-all active:scale-[0.985] ${
                pathname === "/admin"
                  ? "bg-[#EBF3FE] text-[#1D4ED8]"
                  : "text-[#151D19] hover:bg-[#EBF3FE]/80 hover:text-[#1D4ED8]"
              }`}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <Shield
                  className="h-4 w-4 shrink-0 text-[#1D4ED8]"
                  aria-hidden="true"
                />
                <span className="truncate">Panel Super Admin</span>
              </span>
              <ChevronRight
                className="h-3.5 w-3.5 shrink-0 text-[#466555]/60 group-hover:text-[#1D4ED8]"
                aria-hidden="true"
              />
            </Link>
          )}

          <div className="my-1 border-t border-[#DBE5DD]/80" role="separator" />

          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-[12px] px-3 py-2.5 text-left text-[13px] font-semibold text-[#B91C1C] transition-all hover:bg-[#FEE2E2]/80 active:scale-[0.985]"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default SettingsDropdown;
