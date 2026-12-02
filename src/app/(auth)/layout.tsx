import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh flex flex-col">
      {/* Brand bar */}
      <header className="shrink-0 px-6 py-4 flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-[var(--color-brand)] flex items-center justify-center">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M2 10L7 3L12 10H2Z" fill="white" />
          </svg>
        </div>
        <span className="font-display font-800 text-lg tracking-tight text-[var(--color-ink)]">
          InvoiceKu
        </span>
      </header>

      <div className="flex-1 flex items-center justify-center px-4 py-8">
        {children}
      </div>

      <footer className="shrink-0 text-center text-xs text-[var(--color-ink-faint)] py-4 px-6">
        © 2026 InvoiceKu — PT Microdata Indonesia
      </footer>
    </div>
  );
}
