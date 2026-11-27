import Link from "next/link";
import {
  ArrowRight,
  Share2,
  Zap,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function HomePage() {
  return (
    <div className="min-h-dvh flex flex-col bg-[var(--color-surface-raised)] selection:bg-[var(--color-brand)] selection:text-white">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-[var(--color-border)] px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[var(--color-brand)] flex items-center justify-center text-white font-extrabold text-sm shadow-sm shadow-[var(--color-brand)]/20">
            IK
          </div>
          <span className="font-display font-extrabold text-lg tracking-tight text-[var(--color-ink)]">
            InvoiceKu
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/login">
            <Button variant="ghost" size="sm">
              Masuk
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button variant="primary" size="sm">
              Buka Dasbor
              <ArrowRight size={14} />
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section — Kitabisa-style warm, thumb-friendly & high-contrast */}
      <section className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 pt-12 pb-20 space-y-12 animate-slide-up">
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100/80 border border-orange-200 text-xs font-semibold text-[var(--color-brand)]">
            <Sparkles size={13} />
            <span>SaaS Invoice Multi-Tenant Standar SRS v2.0</span>
          </div>

          <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-[var(--color-ink)] tracking-tight leading-tight">
            Tagihan Cepat, Terverifikasi Mandiri, <span className="text-[var(--color-brand)]">Tanpa Biaya Admin</span>
          </h1>

          <p className="text-sm sm:text-base text-[var(--color-ink-muted)] leading-relaxed">
            Platform invoice adaptif pertama untuk Freelancer, UMKM, dan Agensi Indonesia. Kirim via WhatsApp instan, terima bukti bayar via portal klien mandiri, dan rekonsiliasi mutasi rekening dengan presisi desimal mutlak.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link href="/dashboard" className="w-full sm:w-auto">
              <Button variant="primary" size="lg" fullWidth className="shadow-lg shadow-[var(--color-brand)]/25">
                Mulai Kelola Tagihan
                <ArrowRight size={16} />
              </Button>
            </Link>
            <Link href="/i/a4f89d30-b19e-4e6a-93f5-7c3902f8319e" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" fullWidth>
                Coba Portal Klien (Demo)
              </Button>
            </Link>
          </div>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
          <div className="bg-white p-5 rounded-3xl border border-[var(--color-border)] shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-100 text-[var(--color-brand)] flex items-center justify-center font-bold">
              <Zap size={20} />
            </div>
            <h3 className="font-display font-bold text-base text-[var(--color-ink)]">
              Adaptive Invoicing Engine
            </h3>
            <p className="text-xs text-[var(--color-ink-muted)] leading-relaxed">
              3 mode khusus: <b>Jasa</b> (tarif jam/hari), <b>Produk</b> (kuantitas & diskon item), dan <b>Proyek/Termin</b> (kalkulasi sisa kontrak otomatis).
            </p>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-[var(--color-border)] shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
              <Share2 size={20} />
            </div>
            <h3 className="font-display font-bold text-base text-[var(--color-ink)]">
              WhatsApp & Public Portal
            </h3>
            <p className="text-xs text-[var(--color-ink-muted)] leading-relaxed">
              Kirim tautan tagihan resmi via WhatsApp URL scheme. Klien dapat membuka portal tanpa ribet login dan langsung unggah foto bukti transfer ke MinIO.
            </p>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-[var(--color-border)] shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
              <ShieldCheck size={20} />
            </div>
            <h3 className="font-display font-bold text-base text-[var(--color-ink)]">
              Isolasi Multi-Tenant Ketat
            </h3>
            <p className="text-xs text-[var(--color-ink-muted)] leading-relaxed">
              Pemisahan data mutlak per <code className="text-xs font-mono">tenant_id</code> pada PostgreSQL, presisi mata uang <code className="text-xs font-mono">NUMERIC(15,2)</code> tanpa floating point glitch.
            </p>
          </div>
        </div>

        {/* 6 Lifecycle Steps Preview Banner (SRS Bab 1.2) */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[var(--color-border)] shadow-xs space-y-6">
          <div className="text-center space-y-1">
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[var(--color-ink)]">
              Siklus Lengkap Tagihan (6 Lifecycle Stages)
            </h2>
            <p className="text-xs text-[var(--color-ink-faint)]">
              Dirancang sesuai spesifikasi resmi IEEE Std 29148-2018 PT Microdata Indonesia
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 text-center text-xs">
            <div className="p-3 bg-[var(--color-surface-raised)] rounded-2xl border border-[var(--color-border)] space-y-1.5">
              <span className="font-mono text-[10px] font-bold text-[var(--color-brand)]">1. CREATE</span>
              <p className="font-bold text-[var(--color-ink)]">Form Adaptif</p>
            </div>
            <div className="p-3 bg-[var(--color-surface-raised)] rounded-2xl border border-[var(--color-border)] space-y-1.5">
              <span className="font-mono text-[10px] font-bold text-blue-600">2. SEND</span>
              <p className="font-bold text-[var(--color-ink)]">WA & Tautan</p>
            </div>
            <div className="p-3 bg-[var(--color-surface-raised)] rounded-2xl border border-[var(--color-border)] space-y-1.5">
              <span className="font-mono text-[10px] font-bold text-violet-600">3. TRACK</span>
              <p className="font-bold text-[var(--color-ink)]">Viewed / Overdue</p>
            </div>
            <div className="p-3 bg-[var(--color-surface-raised)] rounded-2xl border border-[var(--color-border)] space-y-1.5">
              <span className="font-mono text-[10px] font-bold text-amber-600">4. COLLECT</span>
              <p className="font-bold text-[var(--color-ink)]">Portal & MinIO</p>
            </div>
            <div className="p-3 bg-[var(--color-surface-raised)] rounded-2xl border border-[var(--color-border)] space-y-1.5">
              <span className="font-mono text-[10px] font-bold text-emerald-600">5. RECONCILE</span>
              <p className="font-bold text-[var(--color-ink)]">Verifikasi Mutasi</p>
            </div>
            <div className="p-3 bg-[var(--color-surface-raised)] rounded-2xl border border-[var(--color-border)] space-y-1.5">
              <span className="font-mono text-[10px] font-bold text-cyan-600">6. REPORT</span>
              <p className="font-bold text-[var(--color-ink)]">Laporan Finansial</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-[var(--color-border)] bg-white py-6 px-6 text-center text-xs text-[var(--color-ink-faint)]">
        <p>© 2026 InvoiceKu — Sistem Invoice Multi-Tenant (SaaS). PT Microdata Indonesia.</p>
      </footer>
    </div>
  );
}
