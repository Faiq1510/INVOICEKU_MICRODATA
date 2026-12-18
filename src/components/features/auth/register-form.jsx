// src/components/features/auth/register-form.jsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthApi } from "@/lib/api";
import {
  Building2,
  User,
  Briefcase,
  ChevronDown,
  AtSign,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
} from "lucide-react";

const BUSINESS_TYPES = [
  { value: "freelancer", label: "Freelancer" },
  { value: "digital-agency", label: "Digital Agency" },
  { value: "umkm", label: "UMKM" },
  { value: "kontraktor", label: "Kontraktor" },
  { value: "supplier", label: "Supplier" },
  { value: "konsultan", label: "Konsultan" },
];

const LABEL_CLASS = "text-xs font-semibold text-[#141D18]";
const INPUT_CLASS =
  "w-full min-h-11 pl-10 pr-3.5 py-2 bg-white/95 border border-[#00543A]/15 rounded-md text-sm text-[#141D18] placeholder:text-[#4A5D52]/55 focus:outline-none focus:border-[#00543A] focus:ring-2 focus:ring-[#00543A]/15 transition-all";

/**
 * Form pendaftaran akun bisnis (tenant) baru dengan tema Glass Crystal selaras halaman Login.
 */
export function RegisterForm() {
  const router = useRouter();
  const [companyName, setCompanyName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setNotice(null);

    if (
      !companyName.trim() ||
      !ownerName.trim() ||
      !businessType ||
      !email.trim()
    ) {
      setNotice({
        type: "error",
        text: "Mohon lengkapi seluruh data usaha dan akun Anda.",
      });
      return;
    }

    if (password.length < 8) {
      setNotice({
        type: "error",
        text: "Kata sandi minimal terdiri dari 8 karakter.",
      });
      return;
    }

    if (!termsAccepted) {
      setNotice({
        type: "error",
        text: "Anda perlu menyetujui Syarat & Ketentuan serta Kebijakan Privasi.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await AuthApi.register({
        companyName: companyName.trim(),
        ownerName: ownerName.trim(),
        businessType: businessType.trim(),
        email: email.trim(),
        password,
      });
      router.replace("/");
    } catch (error) {
      setNotice({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Gagal membuat akun. Silakan coba lagi.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function handlePolicyNotice(label) {
    setNotice({
      type: "info",
      text: `Dokumen ${label} InvoiceKu akan ditautkan pada halaman legal resmi.`,
    });
  }

  return (
    <div className="space-y-4">
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-md border px-3 py-2 text-xs font-medium ${
            notice.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-[#00543A]/20 bg-[#EBF7F0] text-[#00543A]"
          }`}
        >
          {notice.text}
        </div>
      )}

      <form className="flex flex-col gap-3.5" onSubmit={handleSubmit}>
        <label className="flex flex-col gap-1" htmlFor="company-name">
          <span className={LABEL_CLASS}>Nama Usaha / Perusahaan</span>
          <div className="relative flex items-center">
            <span className="absolute left-3.5 pointer-events-none text-[#4A5D52]/70">
              <Building2 className="w-4 h-4" aria-hidden="true" />
            </span>
            <input
              id="company-name"
              name="company_name"
              type="text"
              autoComplete="organization"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="PT Solusi Digital Kreatif"
              className={INPUT_CLASS}
            />
          </div>
        </label>

        <label className="flex flex-col gap-1" htmlFor="owner-name">
          <span className={LABEL_CLASS}>Nama Lengkap Pemilik</span>
          <div className="relative flex items-center">
            <span className="absolute left-3.5 pointer-events-none text-[#4A5D52]/70">
              <User className="w-4 h-4" aria-hidden="true" />
            </span>
            <input
              id="owner-name"
              name="owner_name"
              type="text"
              autoComplete="name"
              required
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="Bagas Pratama"
              className={INPUT_CLASS}
            />
          </div>
        </label>

        <label className="flex flex-col gap-1" htmlFor="business-type">
          <span className={LABEL_CLASS}>Jenis Usaha</span>
          <div className="relative flex items-center">
            <span className="absolute left-3.5 pointer-events-none text-[#4A5D52]/70">
              <Briefcase className="w-4 h-4" aria-hidden="true" />
            </span>
            <select
              id="business-type"
              name="business_type"
              required
              value={businessType}
              onChange={(e) => setBusinessType(e.target.value)}
              className={`w-full min-h-11 pl-10 pr-10 py-2 bg-white/95 border border-[#00543A]/15 rounded-md text-sm focus:outline-none focus:border-[#00543A] focus:ring-2 focus:ring-[#00543A]/15 transition-all appearance-none cursor-pointer ${
                businessType ? "text-[#141D18]" : "text-[#4A5D52]/55"
              }`}
            >
              <option value="" disabled>
                Pilih Kategori Usaha
              </option>
              {BUSINESS_TYPES.map((type) => (
                <option
                  key={type.value}
                  value={type.value}
                  className="text-[#141D18]"
                >
                  {type.label}
                </option>
              ))}
            </select>
            <span className="absolute right-3.5 pointer-events-none text-[#4A5D52]/70">
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
        </label>

        <label className="flex flex-col gap-1" htmlFor="business-email">
          <span className={LABEL_CLASS}>Email Bisnis</span>
          <div className="relative flex items-center">
            <span className="absolute left-3.5 pointer-events-none text-[#4A5D52]/70">
              <AtSign className="w-4 h-4" aria-hidden="true" />
            </span>
            <input
              id="business-email"
              name="business_email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@perusahaan.com"
              className={INPUT_CLASS}
            />
          </div>
        </label>

        <label className="flex flex-col gap-1" htmlFor="register-password">
          <span className={LABEL_CLASS}>Kata Sandi</span>
          <div className="relative flex items-center">
            <span className="absolute left-3.5 pointer-events-none text-[#4A5D52]/70">
              <Lock className="w-4 h-4" aria-hidden="true" />
            </span>
            <input
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              minLength={8}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="w-full min-h-11 pl-10 pr-10 py-2 bg-white/95 border border-[#00543A]/15 rounded-md text-sm text-[#141D18] placeholder:text-[#4A5D52]/55 focus:outline-none focus:border-[#00543A] focus:ring-2 focus:ring-[#00543A]/15 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"
              }
              aria-pressed={showPassword}
              className="absolute right-2 w-8 h-8 rounded-full flex items-center justify-center text-[#4A5D52] hover:text-[#141D18] cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Eye className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </label>

        <div className="p-3 bg-[#EBF7F0]/90 border border-[#00543A]/15 rounded-md flex items-start gap-2.5">
          <div className="mt-0.5 shrink-0 text-[#00543A]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          </div>
          <p className="text-[11px] leading-relaxed text-[#2D4A3B]">
            <strong className="font-semibold text-[#141D18]">
              Peran Penting:
            </strong>{" "}
            Anda otomatis menjadi Pemilik Usaha (Owner) dengan akses kendali
            penuh.
          </p>
        </div>

        <div className="flex items-start gap-2.5 pt-0.5">
          <input
            id="terms-checkbox"
            type="checkbox"
            required
            checked={termsAccepted}
            onChange={(e) => setTermsAccepted(e.target.checked)}
            className="w-4 h-4 mt-0.5 rounded border-[#00543A]/30 accent-[#00543A] cursor-pointer"
          />
          <label
            htmlFor="terms-checkbox"
            className="text-xs text-[#4A5D52] leading-snug cursor-pointer"
          >
            Saya menyetujui{" "}
            <button
              type="button"
              onClick={() => handlePolicyNotice("Syarat & Ketentuan")}
              className="font-semibold text-[#00543A] hover:underline cursor-pointer"
            >
              Syarat &amp; Ketentuan
            </button>{" "}
            serta{" "}
            <button
              type="button"
              onClick={() => handlePolicyNotice("Kebijakan Privasi")}
              className="font-semibold text-[#00543A] hover:underline cursor-pointer"
            >
              Kebijakan Privasi
            </button>{" "}
            InvoiceKu.
          </label>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full min-h-11 mt-1 rounded-md px-5 py-2.5 text-sm font-semibold text-white flex items-center justify-center transition-all active:translate-y-0.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          style={{
            background: "linear-gradient(165deg, #0D6E4E 0%, #00543A 100%)",
            border: "1px solid rgba(198, 232, 212, 0.28)",
            boxShadow:
              "inset 0 1.5px 0 rgba(255, 255, 255, 0.32), 0 3px 0 #003322, 0 10px 18px -6px rgba(0, 84, 58, 0.38)",
          }}
        >
          {isSubmitting ? "Memproses..." : "Daftar Sekarang"}
        </button>
      </form>
    </div>
  );
}
