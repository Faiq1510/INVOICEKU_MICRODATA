// src/components/layouts/bottom-nav.jsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartColumn, PlusCircle, ReceiptText, Banknote } from "lucide-react";

const NAV_ITEMS = [
  { label: "Ringkasan", href: "/", icon: ChartColumn },
  { label: "Buat", href: "/invoices/new", icon: PlusCircle },
  { label: "Lacak", href: "/invoices", icon: ReceiptText },
  { label: "Bayar", href: "/payments", icon: Banknote },
];

export function BottomNav() {
  const pathname = usePathname();
  const [clickedIndex, setClickedIndex] = useState(null);

  const routeIndex = NAV_ITEMS.findIndex(({ href }) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname?.startsWith(`${href}/`),
  );

  useEffect(() => {
    const frame = requestAnimationFrame(() => setClickedIndex(null));
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  const activeIdx = clickedIndex !== null ? clickedIndex : routeIndex;
  const showPill = activeIdx !== -1;
  const pillTranslatePct = Math.max(0, activeIdx) * 100;

  return (
    <div className="fixed bottom-3 inset-x-0 z-50 max-w-[480px] mx-auto px-3 pointer-events-none">
      <nav
        aria-label="Navigasi utama"
        className="pointer-events-auto relative w-full h-[62px] rounded-full border border-white/88 flex items-center px-[5px] select-none"
        style={{
          background:
            "linear-gradient(135deg, rgba(255, 255, 255, 0.52) 0%, rgba(255, 255, 255, 0.24) 48%, rgba(226, 248, 236, 0.34) 100%)",
          backdropFilter: "blur(26px) saturate(210%) contrast(1.06)",
          WebkitBackdropFilter: "blur(26px) saturate(210%) contrast(1.06)",
          boxShadow:
            "inset 0 2px 1.5px rgba(255, 255, 255, 0.98), inset 0 -1.5px 3px rgba(0, 84, 58, 0.08), inset 1px 0 2px rgba(255, 255, 255, 0.7), 0 14px 34px -8px rgba(0, 54, 37, 0.2), 0 2px 6px rgba(21, 29, 25, 0.06)",
        }}
      >
        {/* Slide Indicator Pill (Hanya bergeser saat diklik, halus tanpa pantulan) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[5px] bottom-[5px] left-[5px] overflow-hidden rounded-full"
          style={{
            width: "calc((100% - 10px) / 4)",
            opacity: showPill ? 1 : 0,
            transform: `translateX(${pillTranslatePct}%)`,
            background: "linear-gradient(165deg, #0D6E4E 0%, #00543A 100%)",
            border: "1px solid rgba(198, 232, 212, 0.32)",
            boxShadow:
              "inset 0 1.5px 0 rgba(255, 255, 255, 0.28), 0 2px 0 #003322, 0 6px 14px -4px rgba(0, 84, 58, 0.36)",
            transition:
              "transform 240ms cubic-bezier(0.25, 1, 0.5, 1), opacity 180ms ease-out",
            willChange: "transform, opacity",
          }}
        >
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(115deg, rgba(255, 255, 255, 0.55) 0%, rgba(255, 255, 255, 0.08) 38%, transparent 56%, rgba(255, 255, 255, 0.2) 100%)",
            }}
          />
        </div>

        <div className="relative z-10 grid grid-cols-4 w-full h-full items-center">
          {NAV_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            const isActive = activeIdx === idx;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={item.label}
                aria-current={routeIndex === idx ? "page" : undefined}
                onClick={() => setClickedIndex(idx)}
                className="relative z-10 h-full min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#00543A]/40 focus-visible:ring-inset transition-colors duration-200 ease-out"
                style={{
                  color: isActive ? "#FFFFFF" : "#151D19",
                }}
              >
                <Icon
                  className="w-[20px] h-[20px]"
                  style={{
                    strokeWidth: isActive ? 2.1 : 1.75,
                  }}
                />
                <span
                  className={`text-[10px] leading-none tracking-tight ${
                    isActive ? "font-semibold" : "font-medium"
                  }`}
                >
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
