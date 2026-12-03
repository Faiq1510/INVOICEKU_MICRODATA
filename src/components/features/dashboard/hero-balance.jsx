// src/components/features/dashboard/hero-balance.jsx
export function HeroBalance({
  revenue = 24500000,
  receivables = 12800000,
  growth = "+18.4%",
}) {
  const formatRupiah = (val) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);

  return (
    <section className="w-full relative">
      <div className="w-full rounded-[22px] border border-white/15 bg-white/10 p-5 text-white relative overflow-hidden backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
        <div
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          aria-hidden="true"
        >
          <div className="animate-currency-float absolute -bottom-3 right-4 text-[#00aef0]">
            <svg
              className="h-24 w-24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle
                cx="12"
                cy="12"
                r="10"
                strokeOpacity="0.35"
                fill="currentColor"
                fillOpacity="0.05"
              />
              <path d="M12 6v12M15 9.5a2.5 2.5 0 0 0-2.5-2.5H10a2.5 2.5 0 0 0 0 5h4a2.5 2.5 0 0 1 0 5h-4.5A2.5 2.5 0 0 1 7 14.5" />
            </svg>
          </div>
          <div
            className="animate-currency-drift absolute right-20 top-2 text-[#10b981]"
            style={{ animationDelay: "-2s" }}
          >
            <svg
              className="h-14 w-14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle
                cx="12"
                cy="12"
                r="10"
                strokeOpacity="0.3"
                fill="currentColor"
                fillOpacity="0.06"
              />
              <path d="M12 6v12M14.5 9.5a2.5 2.5 0 0 0-2-2H10a2.5 2.5 0 0 0 0 4h4a2.5 2.5 0 0 1 0 4h-4A2.5 2.5 0 0 1 8 13.5" />
            </svg>
          </div>
          <div
            className="animate-currency-pulse absolute right-6 top-3 text-[#00aef0]"
            style={{ animationDelay: "-3.5s" }}
          >
            <svg
              className="h-8 w-8"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            >
              <circle cx="12" cy="12" r="9" strokeOpacity="0.4" />
              <path d="M12 7v10M13.5 9.5a1.5 1.5 0 0 0-1.5-1.5H10.5a1.5 1.5 0 0 0 0 3h3a1.5 1.5 0 0 1 0 3H10a1.5 1.5 0 0 1-1.5-1.5" />
            </svg>
          </div>
        </div>

        {/* Balance Label */}
        <div className="relative z-10 mb-3.5">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10b981] opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#10b981]" />
            </span>
            <span className="text-[11px] uppercase tracking-wider text-slate-300 font-bold">
              TOTAL SALDO
            </span>
          </div>
        </div>

        {/* Main Balance Figure & Growth Label */}
        <div className="relative z-10 flex flex-wrap items-center justify-start gap-2">
          <h1 className="whitespace-nowrap text-[26px] font-semibold tracking-tight text-white leading-none">
            {formatRupiah(revenue)}
          </h1>
          <span className="shrink-0 translate-y-1 text-[11px] font-medium text-emerald-300">
            {growth}
          </span>
        </div>

        {/* Secondary Metric: Receivables / Outflow */}
        <div className="relative z-10 mt-2 flex items-center gap-1.5 text-slate-200">
          <span className="text-sm font-medium tracking-wide">
            − {formatRupiah(receivables)}
          </span>
        </div>
      </div>
    </section>
  );
}
