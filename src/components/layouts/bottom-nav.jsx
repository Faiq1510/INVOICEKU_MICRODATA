// src/components/layouts/bottom-nav.jsx
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChartColumn, PlusCircle, ReceiptText, Banknote } from "lucide-react";

const NAV_ITEMS = [
  { label: "Ringkasan", href: "/", icon: ChartColumn },
  { label: "Buat", href: "/invoices/new", icon: PlusCircle },
  { label: "Lacak", href: "/invoices", icon: ReceiptText },
  { label: "Bayar", href: "/payments", icon: Banknote },
];

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const navRef = useRef(null);

  const [hoverIndex, setHoverIndex] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragPct, setDragPct] = useState(0);

  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const hasDraggedRef = useRef(false);

  const routeIndex = NAV_ITEMS.findIndex(({ href }) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname?.startsWith(`${href}/`),
  );

  function getPillMetricsFromClientX(clientX) {
    const navEl = navRef.current;
    if (!navEl) return null;
    const navRect = navEl.getBoundingClientRect();
    const trackWidth = navRect.width - 10;
    const pillWidth = trackWidth / NAV_ITEMS.length;
    if (pillWidth <= 0) return null;

    const relX = clientX - navRect.left - 5;
    const maxPct = (NAV_ITEMS.length - 1) * 100;
    const pct = Math.max(
      0,
      Math.min(maxPct, ((relX - pillWidth / 2) / pillWidth) * 100),
    );
    const nearestIdx = Math.max(
      0,
      Math.min(NAV_ITEMS.length - 1, Math.floor(relX / pillWidth)),
    );
    return { pct, nearestIdx };
  }

  useEffect(() => {
    function handleWindowPointerUp(e) {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      setIsDragging(false);

      if (hasDraggedRef.current) {
        const metrics = getPillMetricsFromClientX(e.clientX);
        if (metrics) {
          const targetItem = NAV_ITEMS[metrics.nearestIdx];
          if (targetItem && pathname !== targetItem.href) {
            router.push(targetItem.href);
          }
        }
        setTimeout(() => {
          hasDraggedRef.current = false;
        }, 0);
      }
      setHoverIndex(null);
    }

    window.addEventListener("pointerup", handleWindowPointerUp);
    return () => window.removeEventListener("pointerup", handleWindowPointerUp);
  }, [pathname, router]);

  function handlePointerDown(e) {
    isDraggingRef.current = true;
    setIsDragging(true);
    hasDraggedRef.current = false;
    dragStartXRef.current = e.clientX;
    const metrics = getPillMetricsFromClientX(e.clientX);
    if (metrics) {
      setHoverIndex(metrics.nearestIdx);
      setDragPct(metrics.pct);
    }
  }

  function handlePointerMove(e) {
    if (
      isDraggingRef.current &&
      Math.abs(e.clientX - dragStartXRef.current) > 6
    ) {
      hasDraggedRef.current = true;
    }
    if (isDraggingRef.current) {
      const metrics = getPillMetricsFromClientX(e.clientX);
      if (metrics) {
        setHoverIndex(metrics.nearestIdx);
        setDragPct(metrics.pct);
      }
    }
  }

  const activeIdx =
    isDragging && hoverIndex !== null ? hoverIndex : Math.max(0, routeIndex);
  const pillTranslatePct = isDragging ? dragPct : activeIdx * 100;

  return (
    <div className="fixed bottom-3 inset-x-0 z-50 max-w-[480px] mx-auto px-3 pointer-events-none">
      <nav
        ref={navRef}
        aria-label="Navigasi utama"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        className="pointer-events-auto relative w-full h-[62px] rounded-full border border-white/88 flex items-center px-[5px] touch-pan-y select-none"
        style={{
          background:
            "linear-gradient(135deg, rgba(255, 255, 255, 0.52) 0%, rgba(255, 255, 255, 0.24) 48%, rgba(226, 248, 236, 0.34) 100%)",
          backdropFilter: "blur(26px) saturate(210%) contrast(1.06)",
          WebkitBackdropFilter: "blur(26px) saturate(210%) contrast(1.06)",
          boxShadow:
            "inset 0 2px 1.5px rgba(255, 255, 255, 0.98), inset 0 -1.5px 3px rgba(0, 84, 58, 0.08), inset 1px 0 2px rgba(255, 255, 255, 0.7), 0 14px 34px -8px rgba(0, 54, 37, 0.2), 0 2px 6px rgba(21, 29, 25, 0.06)",
        }}
      >
        {/* Active Tab Indicator Pill */}
        {routeIndex !== -1 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[5px] bottom-[5px] left-[5px] overflow-hidden rounded-full border border-white/90"
            style={{
              width: "calc((100% - 10px) / 4)",
              transform: `translateX(${pillTranslatePct}%)`,
              background:
                "linear-gradient(135deg, rgba(255, 255, 255, 0.65) 0%, rgba(167, 243, 208, 0.34) 45%, rgba(16, 185, 129, 0.16) 78%, rgba(255, 255, 255, 0.44) 100%)",
              boxShadow:
                "inset 0 1.5px 0 rgba(255, 255, 255, 1), inset 0 -1px 0 rgba(0, 84, 58, 0.14)",
              transition: isDragging
                ? "none"
                : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
              willChange: "transform",
            }}
          />
        )}

        <div className="relative z-10 grid grid-cols-4 w-full h-full items-center">
          {NAV_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            const isActive = activeIdx === idx && routeIndex !== -1;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={item.label}
                aria-current={routeIndex === idx ? "page" : undefined}
                onClick={(e) => {
                  if (hasDraggedRef.current) e.preventDefault();
                }}
                className="group relative z-10 h-full min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#00543A]/40 focus-visible:ring-inset active:scale-95 transition-transform"
                style={{
                  color: isActive ? "#00543A" : "#3F4943",
                }}
              >
                <Icon
                  className="w-[20px] h-[20px] transition-transform duration-200 ease-out"
                  style={{
                    transform: isActive
                      ? "translateY(-1px) scale(1.06)"
                      : "translateY(0px) scale(1)",
                    strokeWidth: isActive ? 2.1 : 1.75,
                  }}
                />
                <span
                  className={`text-[10px] leading-none tracking-tight transition-colors ${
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
