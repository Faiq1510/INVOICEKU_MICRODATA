// src/components/features/dashboard/section-carousel.jsx
import Link from "next/link";
import { ChevronRight, ChevronLeft } from "lucide-react";

export function SectionCarousel({
  icon: Icon,
  iconColor,
  iconBackground,
  title,
  count,
  href,
  children,
}) {
  return (
    <section className="flex w-full flex-col gap-2">
      {/* Header Seksi */}
      <div className="flex items-center justify-between px-0.5">
        <div className="flex items-center gap-1.5">
          <span
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${iconBackground}`}
            aria-hidden="true"
          >
            <Icon className={`h-3 w-3 ${iconColor}`} />
          </span>
          <h2 className="text-[13px] font-bold text-[#111c2d] tracking-tight">
            {title}
          </h2>
          <span className="px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-500 text-[10px] font-extrabold">
            {count}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={href}
            className="text-[11px] font-bold text-[#00aef0] hover:text-[#00658d] transition-colors mr-1"
          >
            Semua
          </Link>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Slide sebelumnya"
              className="w-6 h-6 rounded-full bg-white text-slate-400 flex items-center justify-center border border-slate-100 hover:bg-slate-50 transition-all cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              aria-label="Slide berikutnya"
              className="w-6 h-6 rounded-full bg-white text-slate-600 flex items-center justify-center border border-slate-100 hover:bg-slate-50 transition-all cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Carousel */}
      <div className="flex flex-row overflow-x-auto gap-2.5 pb-1 -mx-4 px-4 snap-x snap-mandatory [scrollbar-width:none] [-webkit-overflow-scrolling:touch]">
        {children}
      </div>
    </section>
  );
}
