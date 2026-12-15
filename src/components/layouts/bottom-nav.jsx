// src/components/layouts/bottom-nav.jsx
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, PlusCircle, Receipt, WalletCards } from "lucide-react";

const NAV_ITEMS = [
  { label: "Ringkasan", href: "/", icon: Home },
  { label: "Buat", href: "/invoices/new", icon: PlusCircle },
  { label: "Lacak", href: "/invoices", icon: Receipt },
  { label: "Bayar", href: "/payments", icon: WalletCards },
];

function RingkasanSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      {/* 1. Unified Header + 4 Status Pills */}
      <div className="flex flex-col gap-3 rounded-[22px] border border-white/90 bg-white/80 p-3 shadow-sm">
        <div className="flex items-center justify-between gap-3 px-1">
          <div className="flex flex-1 flex-col gap-1.5">
            <div className="h-6 w-36 animate-pulse rounded-full bg-[#DBE5DD]" />
            <div className="h-4 w-28 animate-pulse rounded-full bg-[#E9F1EC]" />
          </div>
          <div className="h-10 w-20 shrink-0 animate-pulse rounded-full bg-[#C6E8D4]" />
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-[58px] animate-pulse rounded-2xl bg-[#E9F1EC]"
            />
          ))}
        </div>
      </div>

      {/* 2. Hero Card (Pendapatan Terverifikasi) */}
      <div
        className="flex flex-col gap-3 rounded-[22px] border border-emerald-200/20 p-5"
        style={{
          background:
            "linear-gradient(155deg, #09684A 0%, #00543A 55%, #00422D 100%)",
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="h-4 w-40 animate-pulse rounded-full bg-white/25" />
          <div className="h-5 w-24 animate-pulse rounded-full bg-white/20" />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="h-8 w-32 animate-pulse rounded-lg bg-white/30" />
          <div className="h-3 w-48 animate-pulse rounded-full bg-white/20" />
        </div>
        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-white/20 bg-white/10 p-3.5">
          <div className="flex flex-col gap-1.5">
            <div className="h-2.5 w-20 animate-pulse rounded-full bg-white/25" />
            <div className="h-4 w-28 animate-pulse rounded-full bg-white/35" />
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="h-2.5 w-20 animate-pulse rounded-full bg-white/25" />
            <div className="h-4 w-20 animate-pulse rounded-full bg-white/35" />
          </div>
        </div>
      </div>

      {/* 3. Chart Card (Pendapatan vs Piutang) */}
      <div className="flex flex-col gap-3 rounded-[22px] border border-white/90 bg-white/80 p-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-1 flex-col gap-1.5">
            <div className="h-4 w-40 animate-pulse rounded-full bg-[#DBE5DD]" />
            <div className="h-3 w-48 animate-pulse rounded-full bg-[#E9F1EC]" />
          </div>
          <div className="flex shrink-0 flex-col gap-1.5">
            <div className="h-2.5 w-16 animate-pulse rounded-full bg-[#DBE5DD]" />
            <div className="h-2.5 w-14 animate-pulse rounded-full bg-[#E9F1EC]" />
          </div>
        </div>
        <div className="flex h-28 items-end gap-2 pt-2">
          <div className="flex h-full flex-col justify-between pr-1">
            <div className="h-2.5 w-8 animate-pulse rounded-full bg-[#E9F1EC]" />
            <div className="h-2.5 w-7 animate-pulse rounded-full bg-[#E9F1EC]" />
            <div className="h-2.5 w-5 animate-pulse rounded-full bg-[#E9F1EC]" />
          </div>
          <div className="grid h-full flex-1 grid-cols-6 items-end gap-2 border-b border-l border-[#DBE5DD] px-2 pb-1">
            {[
              ["h-10", "h-6"],
              ["h-14", "h-8"],
              ["h-8", "h-5"],
              ["h-16", "h-10"],
              ["h-12", "h-7"],
              ["h-20", "h-12"],
            ].map(([revenueHeight, receivableHeight], i) => (
              <div
                key={i}
                className="flex h-full items-end justify-center gap-[3px]"
              >
                <div
                  className={`w-[6px] animate-pulse rounded-t-full bg-[#087a51] ${revenueHeight}`}
                />
                <div
                  className={`w-[6px] animate-pulse rounded-t-full bg-[#c45a00] ${receivableHeight}`}
                />
              </div>
            ))}
          </div>
        </div>
        <div className="ml-10 grid grid-cols-6 gap-2 px-2">
          {["h-2.5", "h-2.5", "h-2.5", "h-2.5", "h-2.5", "h-2.5"].map(
            (height, index) => (
              <div
                key={index}
                className={`${height} w-5 justify-self-center animate-pulse rounded-full bg-[#E9F1EC]`}
              />
            ),
          )}
        </div>
      </div>

      {/* 4. Perlu Tindakan */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <div className="h-5 w-32 animate-pulse rounded-full bg-[#DBE5DD]" />
          <div className="h-6 w-24 animate-pulse rounded-full bg-[#E9F1EC]" />
        </div>
        {[1, 2].map((n) => (
          <div
            key={n}
            className="flex flex-col gap-3 rounded-[20px] border border-white/90 bg-white/80 p-3 shadow-sm"
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`h-9 w-9 shrink-0 animate-pulse rounded-[12px] ${
                  n === 1 ? "bg-[#FEE2E2]" : "bg-[#FEF3C7]"
                }`}
              />
              <div className="flex flex-1 flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="h-4 w-24 animate-pulse rounded-full bg-[#DBE5DD]" />
                  <div
                    className={`h-5 w-20 animate-pulse rounded-full ${
                      n === 1 ? "bg-[#FEE2E2]" : "bg-[#FEF3C7]"
                    }`}
                  />
                </div>
                <div className="h-3 w-44 animate-pulse rounded-full bg-[#E9F1EC]" />
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-[14px] border border-[#DBE5DD] bg-[#F7FAF5]/80 px-3 py-2">
              <div className="flex flex-col gap-1">
                <div className="h-2.5 w-20 animate-pulse rounded-full bg-[#E9F1EC]" />
                <div className="h-4 w-28 animate-pulse rounded-full bg-[#DBE5DD]" />
              </div>
              <div className="h-9 w-32 shrink-0 animate-pulse rounded-full bg-[#C6E8D4]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BuatSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <section className="-mx-4 -mt-3 flex flex-col gap-3.5 rounded-b-[24px] bg-[#0a2540] px-4 pt-2 pb-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-col gap-1.5">
            <div className="h-5 w-40 animate-pulse rounded-full bg-white/30" />
            <div className="h-3 w-48 animate-pulse rounded-full bg-white/20" />
          </div>
          <div className="h-9 w-24 animate-pulse rounded-full bg-white/20" />
        </div>

        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/10 p-3.5">
          <div className="flex flex-col gap-2">
            <div className="h-2.5 w-36 animate-pulse rounded-full bg-white/25" />
            <div className="h-7 w-40 animate-pulse rounded-lg bg-white/30" />
          </div>
          <div className="h-6 w-20 animate-pulse rounded-full bg-[#00AEF0]/25" />
        </div>

        <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-white/10 p-1">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className={`h-[38px] animate-pulse rounded-xl ${
                item === 1 ? "bg-white/35" : "bg-white/15"
              }`}
            />
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3.5 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm">
        <div className="h-4 w-40 animate-pulse rounded-full bg-[#DBE5DD]" />
        <div className="h-11 w-full animate-pulse rounded-xl bg-[#E9F1EC]" />
        <div className="flex items-center justify-between gap-2">
          <div className="h-3 w-28 animate-pulse rounded-full bg-[#DBE5DD]" />
          <div className="h-7 w-32 animate-pulse rounded-full bg-[#E9F1EC]" />
        </div>
        <div className="h-11 w-full animate-pulse rounded-xl bg-[#E9F1EC]" />
        <div className="grid grid-cols-2 gap-2.5">
          <div className="h-11 animate-pulse rounded-xl bg-[#E9F1EC]" />
          <div className="h-11 animate-pulse rounded-xl bg-[#E9F1EC]" />
        </div>
        <div className="flex gap-2">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-7 w-16 animate-pulse rounded-full bg-[#E9F1EC]"
            />
          ))}
        </div>
        <div className="h-11 w-full animate-pulse rounded-xl bg-[#E9F1EC]" />
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="h-4 w-32 animate-pulse rounded-full bg-[#DBE5DD]" />
          <div className="h-8 w-28 animate-pulse rounded-full bg-[#E9F1EC]" />
        </div>
        <div className="h-10 w-full animate-pulse rounded-xl bg-[#E9F1EC]" />
        <div className="flex flex-col gap-2.5 rounded-xl border border-slate-200/70 bg-slate-50/90 p-3">
          <div className="flex items-center justify-between">
            <div className="h-3 w-16 animate-pulse rounded-full bg-[#DBE5DD]" />
            <div className="h-7 w-16 animate-pulse rounded-lg bg-[#E9F1EC]" />
          </div>
          <div className="h-11 w-full animate-pulse rounded-xl bg-white" />
          <div className="h-9 w-full animate-pulse rounded-xl bg-white" />
          <div className="grid grid-cols-3 gap-2">
            <div className="h-11 animate-pulse rounded-xl bg-white" />
            <div className="h-11 animate-pulse rounded-xl bg-white" />
            <div className="h-11 animate-pulse rounded-xl bg-[#E9F1EC]" />
          </div>
          <div className="h-11 w-full animate-pulse rounded-xl bg-white" />
        </div>
      </section>

      <section className="flex flex-col gap-3.5 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-1.5">
          <div className="h-3 w-32 animate-pulse rounded-full bg-[#DBE5DD]" />
          <div className="h-11 w-full animate-pulse rounded-xl bg-[#E9F1EC]" />
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-col gap-1.5">
            <div className="h-3 w-32 animate-pulse rounded-full bg-[#DBE5DD]" />
            <div className="h-3 w-44 animate-pulse rounded-full bg-[#E9F1EC]" />
          </div>
          <div className="h-5 w-5 shrink-0 animate-pulse rounded bg-[#C6E8D4]" />
        </div>
      </section>

      <section className="flex flex-col gap-3.5 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-2">
          {[1, 2].map((item) => (
            <div key={item} className="flex items-center justify-between">
              <div className="h-3 w-20 animate-pulse rounded-full bg-[#E9F1EC]" />
              <div className="h-3 w-28 animate-pulse rounded-full bg-[#DBE5DD]" />
            </div>
          ))}
          <div className="flex items-center justify-between border-t border-slate-100 pt-2">
            <div className="h-4 w-28 animate-pulse rounded-full bg-[#DBE5DD]" />
            <div className="h-5 w-32 animate-pulse rounded-full bg-[#C6E8D4]" />
          </div>
        </div>
        <div className="flex items-center gap-2 pt-1">
          <div className="h-[46px] w-28 animate-pulse rounded-xl bg-[#E9F1EC]" />
          <div className="h-[46px] flex-1 animate-pulse rounded-xl bg-[#C6E8D4]" />
        </div>
      </section>
    </div>
  );
}

function LacakSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-[22px] border border-white/90 bg-white/80 p-3 shadow-sm">
        <div className="flex items-start justify-between gap-3 px-1">
          <div className="flex flex-col gap-1.5">
            <div className="h-6 w-32 animate-pulse rounded-full bg-[#DBE5DD]" />
            <div className="h-3.5 w-48 animate-pulse rounded-full bg-[#E9F1EC]" />
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <div className="h-5 w-20 animate-pulse rounded-full bg-[#E9F1EC]" />
            <div className="h-9 w-20 animate-pulse rounded-full bg-[#C6E8D4]" />
          </div>
        </div>
        <div className="h-10 w-full animate-pulse rounded-full bg-[#E9F1EC]" />
        <div className="flex items-center gap-2 overflow-hidden">
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <div
              key={n}
              className={`h-8 w-20 shrink-0 animate-pulse rounded-full ${
                n === 1 ? "bg-[#C6E8D4]" : "bg-[#E9F1EC]"
              }`}
            />
          ))}
        </div>
      </div>

      {[1, 2, 3].map((n) => (
        <div
          key={n}
          className="flex flex-col gap-3 rounded-[20px] border border-white/90 bg-white/80 p-3.5 shadow-sm"
        >
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 shrink-0 animate-pulse rounded-[12px] bg-[#DBE5DD]" />
            <div className="flex flex-1 flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="h-4 w-32 animate-pulse rounded-full bg-[#DBE5DD]" />
                <div className="h-5 w-20 animate-pulse rounded-full bg-[#E9F1EC]" />
              </div>
              <div className="h-3 w-44 animate-pulse rounded-full bg-[#E9F1EC]" />
              <div className="h-3 w-36 animate-pulse rounded-full bg-[#E9F1EC]" />
            </div>
          </div>
          <div className="grid grid-cols-3 items-center gap-1 rounded-[14px] border border-[#DBE5DD] bg-[#F7FAF5]/80 px-2.5 py-2">
            {[1, 2, 3].map((step) => (
              <div
                key={step}
                className="h-3 animate-pulse rounded-full bg-[#DBE5DD]"
              />
            ))}
          </div>
          <div className="flex flex-col gap-2.5 rounded-[14px] border border-[#DBE5DD] bg-[#F7FAF5]/80 px-3 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-col gap-1">
                <div className="h-2.5 w-20 animate-pulse rounded-full bg-[#E9F1EC]" />
                <div className="h-4 w-28 animate-pulse rounded-full bg-[#DBE5DD]" />
              </div>
              <div className="h-5 w-24 animate-pulse rounded-full bg-[#C6E8D4]" />
            </div>
            <div className="flex items-center gap-2">
              <div className="h-9 flex-1 animate-pulse rounded-full bg-[#C6E8D4]" />
              <div className="h-9 flex-1 animate-pulse rounded-full bg-[#E9F1EC]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function BayarSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-[22px] border border-white/90 bg-white/80 p-3.5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-1.5">
            <div className="h-6 w-40 animate-pulse rounded-full bg-[#DBE5DD]" />
            <div className="h-3.5 w-48 animate-pulse rounded-full bg-[#E9F1EC]" />
          </div>
          <div className="h-6 w-24 animate-pulse rounded-full bg-[#E9F1EC]" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="h-11 animate-pulse rounded-full bg-[#C6E8D4]" />
          <div className="h-11 animate-pulse rounded-full bg-[#E9F1EC]" />
        </div>
        <div className="h-10 w-full animate-pulse rounded-full bg-[#E9F1EC]" />
      </div>

      {[1, 2].map((n) => (
        <div
          key={n}
          className="flex flex-col gap-3 rounded-[20px] border border-white/90 bg-white/80 p-3.5 shadow-sm"
        >
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 shrink-0 animate-pulse rounded-[12px] bg-[#FEF3C7]" />
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="h-4 w-32 animate-pulse rounded-full bg-[#DBE5DD]" />
                <div className="h-5 w-24 animate-pulse rounded-full bg-[#FEF3C7]" />
              </div>
              <div className="h-3 w-44 animate-pulse rounded-full bg-[#E9F1EC]" />
              {n === 1 && (
                <div className="h-3 w-32 animate-pulse rounded-full bg-[#E9F1EC]" />
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2.5 rounded-[14px] border border-[#DBE5DD] bg-[#F7FAF5]/80 px-3 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="h-3 w-24 animate-pulse rounded-full bg-[#E9F1EC]" />
              <div className="h-5 w-32 animate-pulse rounded-full bg-[#DBE5DD]" />
            </div>
            <div className="flex items-center gap-2">
              <div className="h-11 flex-1 animate-pulse rounded-full bg-[#C6E8D4]" />
              <div className="h-11 flex-1 animate-pulse rounded-full bg-[#E9F1EC]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function FeatureSkeleton({ href }) {
  switch (href) {
    case "/":
      return <RingkasanSkeleton />;
    case "/invoices/new":
      return <BuatSkeleton />;
    case "/invoices":
      return <LacakSkeleton />;
    case "/payments":
      return <BayarSkeleton />;
    default:
      return <RingkasanSkeleton />;
  }
}

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const navRef = useRef(null);
  const tabRefs = useRef([]);
  const [morph, setMorph] = useState(null);

  // Semua ikon mulai hitam (#151D19) hingga diklik/disorot
  const [committedIndex, setCommittedIndex] = useState(null);
  const [hoverIndex, setHoverIndex] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [pillState, setPillState] = useState({
    pct: 0,
    visible: false,
    mode: "snap", // "snap" | "glide" | "drag"
  });

  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const hasDraggedRef = useRef(false);
  const navigationTimerRef = useRef(null);
  const fallbackTimerRef = useRef(null);
  const animationFramesRef = useRef([]);

  const routeIndex = NAV_ITEMS.findIndex(({ href }) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname?.startsWith(`${href}/`),
  );

  useEffect(() => {
    return () => {
      if (navigationTimerRef.current) clearTimeout(navigationTimerRef.current);
      if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
      animationFramesRef.current.forEach((id) => cancelAnimationFrame(id));
    };
  }, []);

  useEffect(() => {
    if (!morph || morph.targetHref !== pathname) return;

    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }

    if (morph.phase === "expanded") {
      const fadeTimer = setTimeout(() => {
        setMorph((prev) =>
          prev?.targetHref === pathname ? { ...prev, phase: "fading" } : prev,
        );
      }, 80);
      return () => clearTimeout(fadeTimer);
    }

    if (morph.phase === "fading") {
      const clearTimer = setTimeout(() => {
        setMorph((prev) =>
          prev?.targetHref === pathname && prev.phase === "fading"
            ? null
            : prev,
        );
      }, 220);
      return () => clearTimeout(clearTimer);
    }
  }, [pathname, morph]);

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

  function triggerNavigation(item, originEl, idx) {
    setCommittedIndex(idx);
    setPillState({ pct: idx * 100, visible: true, mode: "snap" });

    if (pathname === item.href) return;

    if (navigationTimerRef.current) {
      clearTimeout(navigationTimerRef.current);
      navigationTimerRef.current = null;
    }
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    animationFramesRef.current.forEach((id) => cancelAnimationFrame(id));
    animationFramesRef.current = [];

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMorph(null);
      router.push(item.href);
      return;
    }

    const originRect = originEl.getBoundingClientRect();
    const shellEl = document.querySelector("[data-app-shell]");
    const shellRect = shellEl
      ? shellEl.getBoundingClientRect()
      : {
          left: Math.max(0, (window.innerWidth - 480) / 2),
          width: Math.min(480, window.innerWidth),
        };

    setMorph({
      phase: "start",
      targetHref: item.href,
      label: item.label,
      Icon: item.icon,
      origin: {
        top: originRect.top,
        left: originRect.left,
        width: originRect.width,
        height: originRect.height,
      },
      shell: {
        left: shellRect.left,
        width: shellRect.width,
      },
    });

    const firstFrame = requestAnimationFrame(() => {
      const secondFrame = requestAnimationFrame(() => {
        setMorph((prev) => (prev ? { ...prev, phase: "expanded" } : null));
      });
      animationFramesRef.current.push(secondFrame);
    });
    animationFramesRef.current.push(firstFrame);

    navigationTimerRef.current = setTimeout(() => {
      navigationTimerRef.current = null;
      router.push(item.href);
    }, 150);

    fallbackTimerRef.current = setTimeout(() => {
      fallbackTimerRef.current = null;
      setMorph(null);
    }, 900);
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
          const targetEl = tabRefs.current[metrics.nearestIdx];
          if (targetItem && targetEl) {
            triggerNavigation(targetItem, targetEl, metrics.nearestIdx);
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
  });

  function handlePointerDown(e) {
    isDraggingRef.current = true;
    setIsDragging(true);
    hasDraggedRef.current = false;
    dragStartXRef.current = e.clientX;
    const metrics = getPillMetricsFromClientX(e.clientX);
    if (metrics) {
      setHoverIndex(metrics.nearestIdx);
      setPillState({ pct: metrics.pct, visible: true, mode: "drag" });
    }
  }

  function handlePointerMove(e) {
    if (
      isDraggingRef.current &&
      Math.abs(e.clientX - dragStartXRef.current) > 6
    ) {
      hasDraggedRef.current = true;
    }
    if (isDraggingRef.current || e.pointerType === "mouse") {
      const metrics = getPillMetricsFromClientX(e.clientX);
      if (metrics) {
        setHoverIndex(metrics.nearestIdx);
        setPillState({
          pct: metrics.pct,
          visible: true,
          mode: isDraggingRef.current ? "drag" : "glide",
        });
      }
    }
  }

  function handlePointerLeave() {
    if (isDraggingRef.current) return;
    setHoverIndex(null);
    if (committedIndex !== null) {
      setPillState({ pct: committedIndex * 100, visible: true, mode: "snap" });
    } else {
      setPillState((prev) => ({ ...prev, visible: false, mode: "snap" }));
    }
  }

  function handleNavClick(e, item, idx) {
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.currentTarget.target === "_blank"
    ) {
      return;
    }
    e.preventDefault();
    if (hasDraggedRef.current) return;
    triggerNavigation(item, e.currentTarget, idx);
  }

  const pillTransition =
    pillState.mode === "drag"
      ? "opacity 160ms ease"
      : pillState.mode === "glide"
        ? "transform 90ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease"
        : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease";

  const committedHref =
    committedIndex === null ? null : NAV_ITEMS[committedIndex]?.href;
  const activeHighlightIndex =
    isDragging && hoverIndex !== null
      ? hoverIndex
      : committedHref &&
          (pathname === committedHref ||
            pathname?.startsWith(`${committedHref}/`) ||
            morph?.targetHref === committedHref)
        ? committedIndex
        : routeIndex;

  return (
    <>
      <div className="fixed bottom-3 inset-x-0 z-50 max-w-[480px] mx-auto px-3 pointer-events-none">
        <nav
          ref={navRef}
          aria-label="Navigasi utama"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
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
          {/* Active Tab Indicator Pill (Glass Crystal aksen hijau, tajam tanpa shadow blur) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[5px] bottom-[5px] left-[5px] overflow-hidden rounded-full border border-white/90"
            style={{
              width: "calc((100% - 10px) / 4)",
              transform: `translateX(${pillState.pct}%)`,
              opacity: pillState.visible ? 1 : 0,
              background:
                "linear-gradient(135deg, rgba(255, 255, 255, 0.65) 0%, rgba(167, 243, 208, 0.34) 45%, rgba(16, 185, 129, 0.16) 78%, rgba(255, 255, 255, 0.44) 100%)",
              boxShadow:
                "inset 0 1.5px 0 rgba(255, 255, 255, 1), inset 0 -1px 0 rgba(0, 84, 58, 0.14)",
              transition: pillTransition,
              willChange: "transform, opacity",
            }}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(115deg, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0.08) 38%, transparent 56%, rgba(255, 255, 255, 0.22) 100%)",
              }}
            />
          </div>

          <div className="relative z-10 grid grid-cols-4 w-full h-full items-center">
            {NAV_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              const isClickedActive =
                activeHighlightIndex === idx ||
                routeIndex === idx;
              const isHovered = hoverIndex === idx;
              const is3DPopped = isClickedActive || isHovered;

              return (
                <Link
                  key={item.href}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  href={item.href}
                  aria-label={item.label}
                  title={item.label}
                  aria-current={routeIndex === idx ? "page" : undefined}
                  onClick={(e) => handleNavClick(e, item, idx)}
                  className="group relative z-10 h-full min-h-[48px] flex flex-col items-center justify-center gap-0.5 outline-none active:scale-95 transition-transform"
                  style={{
                    perspective: "320px",
                    color: isClickedActive ? "#00543A" : "#151D19",
                  }}
                >
                  <Icon
                    className="w-[20px] h-[20px] transition-all duration-200 ease-out"
                    style={{
                      transformStyle: "preserve-3d",
                      transform: is3DPopped
                        ? "translateY(-3px) scale(1.2) perspective(240px) rotateX(10deg)"
                        : "translateY(0px) scale(1)",
                      filter: isClickedActive
                        ? "drop-shadow(0 1px 0 rgba(0, 56, 38, 0.85)) drop-shadow(0 2px 0 rgba(0, 40, 27, 0.55))"
                        : isHovered
                          ? "drop-shadow(0 1px 0 rgba(15, 22, 18, 0.5)) drop-shadow(0 2px 0 rgba(15, 22, 18, 0.28))"
                          : "none",
                      strokeWidth: isClickedActive ? 2.4 : 2.1,
                    }}
                  />
                  <span className="text-[10px] leading-none tracking-tight">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Tap-to-Grow Shared Element Morph Overlay with Feature-Specific Skeleton */}
      {morph && (
        <div
          aria-hidden="true"
          className="fixed z-30 pointer-events-none overflow-hidden border border-white/95 backdrop-blur-xl"
          style={{
            top: morph.phase === "start" ? `${morph.origin.top}px` : "0px",
            left:
              morph.phase === "start"
                ? `${morph.origin.left}px`
                : `${morph.shell.left}px`,
            width:
              morph.phase === "start"
                ? `${morph.origin.width}px`
                : `${morph.shell.width}px`,
            height:
              morph.phase === "start" ? `${morph.origin.height}px` : "100dvh",
            borderRadius: morph.phase === "start" ? "9999px" : "24px",
            opacity: morph.phase === "fading" ? 0 : 1,
            background:
              "linear-gradient(160deg, rgba(247, 250, 245, 0.98) 0%, rgba(235, 246, 239, 0.98) 100%)",
            boxShadow:
              "inset 0 1.5px 0 rgba(255, 255, 255, 0.9), 0 20px 44px -12px rgba(0, 84, 58, 0.25)",
            transition:
              "top 300ms cubic-bezier(0.22, 1, 0.36, 1), left 300ms cubic-bezier(0.22, 1, 0.36, 1), width 300ms cubic-bezier(0.22, 1, 0.36, 1), height 300ms cubic-bezier(0.22, 1, 0.36, 1), border-radius 300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease",
          }}
        >
          <div
            className={`flex h-full w-full flex-col gap-4 overflow-hidden px-4 ${
              morph.targetHref === "/invoices/new" ? "pt-[64px]" : "pt-[76px]"
            } pb-24`}
            style={{
              opacity: morph.phase === "expanded" ? 1 : 0,
              transform:
                morph.phase === "expanded" ? "scale(1)" : "scale(0.97)",
              transition: "opacity 180ms ease 80ms, transform 240ms ease 60ms",
            }}
          >
            <FeatureSkeleton href={morph.targetHref} />
          </div>
        </div>
      )}
    </>
  );
}
