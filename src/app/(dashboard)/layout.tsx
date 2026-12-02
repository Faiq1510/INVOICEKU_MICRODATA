import { Suspense, type ReactNode } from "react";
import { BottomNav } from "@/components/layouts/BottomNav";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-[#f4f6f8]">
      {/* Main content area (fluid Kitabisa-style layout with bottom nav clearance) */}
      <main className="flex-1 w-full pb-24">
        {children}
      </main>

      {/* Kitabisa Bottom Navigation Bar (Visible on all devices, centered) */}
      <Suspense fallback={<nav className="fixed bottom-0 inset-x-0 h-16 bg-white border-t border-slate-200" />}>
        <BottomNav />
      </Suspense>
    </div>
  );
}
