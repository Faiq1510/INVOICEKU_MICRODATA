import Link from "next/link";
import {
  ArrowRight,
  Share2,
  Zap,
  ShieldCheck,
  Sparkles,
  FileText,
  CreditCard,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function HomePage() {
  return (
    <div className="min-h-dvh flex flex-col bg-[#f4f6f8] selection:bg-[#00aeef] selection:text-white">
      {/* Top Navigation Bar - Kitabisa Style */}
      <header className="sticky top-0 z-40 bg-[#00aeef] text-white px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-white font-extrabold text-sm">
            IK
          </div>
          <span className="font-display font-extrabold text-lg tracking-tight">
            InvoiceKu
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/login">
            <button className="px-3.5 py-1.5 rounded-full text-xs font-bold text-white hover:bg-white/10 transition-colors">
              Masuk
            </button>
          </Link>
          <Link href="/dashboard">
            <button className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white text-[#00aeef] text-xs font-bold shadow-xs hover:bg-white/90 active:scale-95 transition-all">
              Buka Dasbor
              <ArrowRight size={13} />
            </button>
          </Link>
        </div>
      </header>

      {/* Hero Section — Kitabisa-style warm, thumb-friendly & high-contrast */}
      <section className="flex-1 max-w-2xl mx-auto px-4 sm:px-6 pt-8 pb-20 space-y-8 animate-slide-up">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-md shadow-slate-200/50 space-y-4 text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-xs font-bold text-[#00aeef]">
            <Sparkles size={13} />
            <span>SaaS Invoice Multi-Tenant Standar SRS v2.0</span>
          </div>

          <h1 className="font-display font-extrabold text-2xl sm:text-4xl text-slate-900 tracking-tight leading-tight">
            Tagihan Cepat, Terverifikasi Mandiri, <span className="text-[#00aeef]">Tanpa Biaya Admin</span>
          </h1>

          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-lg mx-auto">
            Platform invoice adaptif pertama untuk Freelancer, UMKM, dan Agensi Indonesia. Kirim via WhatsApp & Email, terima bukti transfer langsung ke MinIO, dan rekonsiliasi mutasi rekening dengan presisi desimal mutlak.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link href="/dashboard" className="w-full sm:w-auto">
              <button className="w-full sm:w-auto h-11 px-6 rounded-full bg-[#00aeef] hover:bg-[#0090cc] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#00aeef]/30 active:scale-95 transition-all inline-flex items-center justify-center gap-2">
                Mulai Kelola Tagihan
                <ArrowRight size={16} />
              </button>
            </Link>
            <Link href="/i/753ef3d5-927b-4c46-a86c-6af43aefcb08" className="w-full sm:w-auto">
              <button className="w-full sm:w-auto h-11 px-5 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-bold border border-slate-200 active:scale-95 transition-all">
                Coba Portal Klien (Demo)
              </button>
            </Link>
          </div>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-2xl bg-sky-50 text-[#00aeef] flex items-center justify-center font-bold">
              <Zap size={20} />
            </div>
            <h3 className="font-display font-bold text-sm text-slate-900">
              Adaptive Invoicing Engine
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              3 mode khusus: <b>Jasa</b> (tarif jam/hari), <b>Produk</b> (kuantitas & diskon item), dan <b>Proyek/Termin</b> (kalkulasi sisa kontrak otomatis).
            </p>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <Share2 size={20} />
            </div>
            <h3 className="font-display font-bold text-sm text-slate-900">
              WhatsApp & Email Portal
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Kirim via WhatsApp URL scheme & Gmail SMTP. Klien dapat membuka portal mandiri tanpa ribet login dan langsung unggah foto bukti transfer ke MinIO.
            </p>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <ShieldCheck size={20} />
            </div>
            <h3 className="font-display font-bold text-sm text-slate-900">
              Isolasi Multi-Tenant Ketat
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Pemisahan data mutlak per <code className="text-xs font-mono">tenant_id</code> pada PostgreSQL, presisi mata uang <code className="text-xs font-mono">NUMERIC(15,2)</code> tanpa floating point glitch.
            </p>
          </div>
        </div>

        {/* 6 Lifecycle Steps Preview Banner (SRS Bab 1.2) */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-4">
          <div className="text-center space-y-1">
            <h2 className="font-display font-extrabold text-base sm:text-lg text-slate-900">
              Siklus Lengkap Tagihan (6 Lifecycle Stages)
            </h2>
            <p className="text-xs text-slate-400">
              Standar resmi IEEE Std 29148-2018 PT Microdata Indonesia
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center text-xs">
            <div className="p-2.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
              <span className="font-mono text-[10px] font-bold text-[#00aeef]">1. CREATE</span>
              <p className="font-bold text-slate-800">Form Adaptif</p>
            </div>
            <div className="p-2.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
              <span className="font-mono text-[10px] font-bold text-emerald-600">2. SEND</span>
              <p className="font-bold text-slate-800">WA & Email</p>
            </div>
            <div className="p-2.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
              <span className="font-mono text-[10px] font-bold text-purple-600">3. TRACK</span>
              <p className="font-bold text-slate-800">Viewed / Audit</p>
            </div>
            <div className="p-2.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
              <span className="font-mono text-[10px] font-bold text-amber-600">4. COLLECT</span>
              <p className="font-bold text-slate-800">Portal & MinIO</p>
            </div>
            <div className="p-2.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
              <span className="font-mono text-[10px] font-bold text-sky-600">5. RECONCILE</span>
              <p className="font-bold text-slate-800">Verifikasi Mutasi</p>
            </div>
            <div className="p-2.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
              <span className="font-mono text-[10px] font-bold text-indigo-600">6. REPORT</span>
              <p className="font-bold text-slate-800">Laporan Keuangan</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-5 px-6 text-center text-xs text-slate-400">
        <p>© 2026 InvoiceKu — Sistem Invoice Multi-Tenant (SaaS). PT Microdata Indonesia.</p>
      </footer>
    </div>
  );
}
