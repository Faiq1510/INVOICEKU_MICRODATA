// src/app/layout.jsx
import { Poppins } from "next/font/google";
import { PwaRegister } from "@/components/layouts/pwa-register";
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
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "InvoiceKu",
  },
};

export const viewport = {
  themeColor: "#0a2540",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${poppins.variable} h-full antialiased`}>
      <body
        className={`${poppins.className} min-h-full flex flex-col bg-[#F8F9FF] text-[#111C2D]`}
      >
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
