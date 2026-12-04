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
  ShieldAlert,
  ArrowRight,
} from "lucide-react";

const BUSINESS_TYPES = [
  { value: "freelancer", label: "Freelancer" },
  { value: "digital-agency", label: "Digital Agency" },
  { value: "umkm", label: "UMKM" },
  { value: "kontraktor", label: "Kontraktor" },
  { value: "supplier", label: "Supplier" },
  { value: "konsultan", label: "Konsultan" },
];

const LABEL_CLASS =
  "block text-xs font-bold text-slate-700 uppercase tracking-wider";
const INPUT_CLASS =
  "w-full min-h-[48px] pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#00AEF0] focus:ring-2 focus:ring-[#00AEF0]/20 font-medium shadow-2xs transition-all";

/**
 * Form pendaftaran akun bisnis (tenant) baru InvoiceKu dengan gaya selaras halaman Login.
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
    <div className="space-y-5">
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
            notice.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-sky-200 bg-sky-50 text-[#00658D]"
          }`}
        >
          {notice.text}
        </div>
      )}

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-1.5">
          <label className={LABEL_CLASS} htmlFor="company-name">
            Nama Usaha / Perusahaan
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Building2 className="w-4 h-4" aria-hidden="true" />
            </div>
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
        </div>

        <div className="space-y-1.5">
          <label className={LABEL_CLASS} htmlFor="owner-name">
            Nama Lengkap Pemilik
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <User className="w-4 h-4" aria-hidden="true" />
            </div>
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
        </div>

        <div className="space-y-1.5">
          <label className={LABEL_CLASS} htmlFor="business-type">
            Jenis Usaha
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Briefcase className="w-4 h-4" aria-hidden="true" />
            </div>
            <select
              id="business-type"
              name="business_type"
              required
              value={businessType}
              onChange={(e) => setBusinessType(e.target.value)}
              className={`w-full min-h-[48px] pl-10 pr-10 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#00AEF0] focus:ring-2 focus:ring-[#00AEF0]/20 font-medium shadow-2xs transition-all appearance-none cursor-pointer ${
                businessType ? "text-slate-800" : "text-slate-400"
              }`}
            >
              <option value="" disabled>
                Pilih Kategori Usaha
              </option>
              {BUSINESS_TYPES.map((type) => (
                <option
                  key={type.value}
                  value={type.value}
                  className="text-slate-800"
                >
                  {type.label}
                </option>
              ))}
            </select>
            <span className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className={LABEL_CLASS} htmlFor="business-email">
            Email Bisnis
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <AtSign className="w-4 h-4" aria-hidden="true" />
            </div>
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
        </div>

        <div className="space-y-1.5">
          <label className={LABEL_CLASS} htmlFor="register-password">
            Kata Sandi
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Lock className="w-4 h-4" aria-hidden="true" />
            </div>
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
              className="w-full min-h-[48px] pl-10 pr-12 py-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#00AEF0] focus:ring-2 focus:ring-[#00AEF0]/20 font-medium tracking-wider shadow-2xs transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"
              }
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-0 w-11 flex items-center justify-center text-slate-400 hover:text-slate-600 focus:outline-none focus-visible:text-[#00658D] cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Eye className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <div className="p-3 bg-[#F0FAFF] border border-[#00AEF0]/25 rounded-xl flex items-start gap-2.5">
          <div className="mt-0.5 shrink-0 text-[#0284C7]">
            <ShieldAlert className="w-4 h-4" aria-hidden="true" />
          </div>
          <p className="text-[11px] leading-relaxed text-[#00658D]">
            <strong className="font-bold text-slate-800">Peran Penting:</strong>{" "}
            Anda otomatis menjadi Pemilik Usaha (Owner) dengan akses kendali
            penuh.
          </p>
        </div>

        <div className="flex items-start gap-2.5 pt-1">
          <input
            id="terms-checkbox"
            type="checkbox"
            required
            checked={termsAccepted}
            onChange={(e) => setTermsAccepted(e.target.checked)}
            className="w-4 h-4 mt-0.5 rounded border-slate-300 accent-[#00AEF0] focus:ring-[#00AEF0] cursor-pointer"
          />
          <label
            htmlFor="terms-checkbox"
            className="text-xs text-slate-600 leading-snug cursor-pointer"
          >
            Saya menyetujui{" "}
            <button
              type="button"
              onClick={() => handlePolicyNotice("Syarat & Ketentuan")}
              className="font-semibold text-[#0284C7] hover:text-[#00658D] hover:underline cursor-pointer"
            >
              Syarat &amp; Ketentuan
            </button>{" "}
            serta{" "}
            <button
              type="button"
              onClick={() => handlePolicyNotice("Kebijakan Privasi")}
              className="font-semibold text-[#0284C7] hover:text-[#00658D] hover:underline cursor-pointer"
            >
              Kebijakan Privasi
            </button>{" "}
            InvoiceKu.
          </label>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full mt-2 h-12 rounded-xl bg-gradient-to-r from-[#00AEF0] to-[#00658D] text-white font-bold text-sm tracking-wide shadow-[0_8px_20px_-3px_rgba(0,174,240,0.35)] hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <span>{isSubmitting ? "Memproses..." : "Daftar Sekarang"}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
