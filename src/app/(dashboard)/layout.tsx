import { Suspense, type ReactNode } from "react";
import { BottomNav } from "@/components/layouts/BottomNav";
import { Sidebar } from "@/components/layouts/Sidebar";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh bg-[#f4f6f8]">
      {/* Desktop sidebar */}
      <Suspense fallback={<aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 bg-white border-r border-[var(--color-border)]" />}>
        <Sidebar />
      </Suspense>

      {/* Main content area */}
      <main className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <div className="flex-1 pb-20 lg:pb-8">
          {children}
        </div>
      </main>

      {/* Mobile bottom nav */}
      <Suspense fallback={<nav className="lg:hidden fixed bottom-0 inset-x-0 h-16 bg-white border-t border-[var(--color-border)]" />}>
        <BottomNav />
      </Suspense>
    </div>
  );
}
