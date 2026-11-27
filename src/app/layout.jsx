// src/app/layout.jsx
import { Poppins } from "next/font/google";
import { AppShell } from "@/components/layouts/app-shell";
import "./globals.css";

// Konfigurasi font Poppins dari Google Fonts
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-poppins",
});

export const metadata = {
  title: "InvoiceKu - Sistem Invoice Multi-Tenant",
  description:
    "Platform invoicing modern mobile-first untuk UMKM, Freelancer, dan Agensi",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${poppins.variable} h-full antialiased`}>
      {/* Menerapkan poppins.className ke elemen <body> */}
      <body
        className={`${poppins.className} min-h-full flex flex-col bg-[#F8F9FF] text-[#111C2D]`}
      >
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
