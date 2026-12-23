// src/app/(super-admin)/layout.jsx
import { ShieldCheck, Eye } from "lucide-react";

export const metadata = {
  title: "Console Monitoring Super Admin — InvoiceKu",
  description:
    "Portal khusus Super Admin PT Microdata Indonesia untuk monitoring aktivitas tenant, jejak audit non-finansial, dan kontrol status akun.",
};

export default function SuperAdminLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-200/70 text-[#111C2D] flex justify-center antialiased">
      <div className="w-full max-w-[480px] min-h-screen bg-[#F8F9FF] shadow-2xl border-x border-slate-200/80 flex flex-col relative rounded-t-[24px] overflow-x-clip">
        {/* Sticky White Header matching mobile AppShell */}
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 py-3 rounded-t-[24px]">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#00543A] text-white flex items-center justify-center shrink-0 shadow-xs">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm tracking-tight text-[#172820]">
                    Super Admin
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F5FBF7] border border-[#d9e2dc] text-[#00543A] text-[10px] font-bold tracking-wider uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00563f]" />
                    Monitoring
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 truncate">
                  Platform Monitoring Console · PT Microdata
                </p>
              </div>
            </div>

            <div
              title="Mode Monitoring Non-Finansial Aktif (SRS Bab 2.4)"
              className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center relative shrink-0 text-[#00543A]"
            >
              <Eye className="w-4 h-4" />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#D95D1E] ring-2 ring-white" />
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-4 pb-[96px]">{children}</main>
      </div>
    </div>
  );
}
