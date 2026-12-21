// src/components/features/auth/login-form.jsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AtSign, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import { AuthApi } from "@/lib/api";

/**
 * Form login akun bisnis InvoiceKu dengan toggle kata sandi dan validasi dasar.
 */
export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setNotice(null);

    if (!email.trim() || !password) {
      setNotice({
        type: "error",
        text: "Mohon isi email bisnis dan kata sandi Anda.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await AuthApi.login({
        email: email.trim(),
        password,
        rememberMe,
      });
      router.replace(res?.user?.role === "SUPER_ADMIN" ? "/admin" : "/");
      router.refresh();
    } catch (error) {
      setNotice({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Gagal masuk. Silakan coba lagi.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleInfoNotice(text) {
    setNotice({ type: "info", text });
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
          <label
            className="block text-xs font-bold text-slate-700 uppercase tracking-wider"
            htmlFor="business-email"
          >
            Email Bisnis
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <AtSign className="w-4 h-4" aria-hidden="true" />
            </div>
            <input
              id="business-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@perusahaan.com"
              className="w-full min-h-[48px] pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#00AEF0] focus:ring-2 focus:ring-[#00AEF0]/20 font-medium shadow-2xs transition-all"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            className="block text-xs font-bold text-slate-700 uppercase tracking-wider"
            htmlFor="business-password"
          >
            Kata Sandi
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Lock className="w-4 h-4" aria-hidden="true" />
            </div>
            <input
              id="business-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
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

        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-2 cursor-pointer select-none min-h-[36px]">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 accent-[#00AEF0] focus:ring-[#00AEF0] cursor-pointer"
            />
            <span className="text-xs text-slate-600 font-medium">
              Ingat perangkat ini
            </span>
          </label>
          <button
            type="button"
            onClick={() =>
              handleInfoNotice(
                "Fitur reset kata sandi akan tersedia setelah integrasi layanan email aktif.",
              )
            }
            className="text-xs font-semibold text-[#0284C7] hover:text-[#00658D] hover:underline transition cursor-pointer py-1"
          >
            Lupa kata sandi?
          </button>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full mt-2 h-12 rounded-xl bg-gradient-to-r from-[#00AEF0] to-[#00658D] text-white font-bold text-sm tracking-wide shadow-[0_8px_20px_-3px_rgba(0,174,240,0.35)] hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <span>{isSubmitting ? "Memproses..." : "Masuk ke Akun"}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200" />
        </div>
        <div className="relative flex justify-center text-[11px] uppercase">
          <span className="bg-[#F8F9FF] px-3 font-semibold text-slate-400 tracking-wider">
            atau masuk dengan
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={() =>
          handleInfoNotice(
            "Login Google Workspace SSO akan dihubungkan pada tahap autentikasi backend.",
          )
        }
        className="w-full h-11 bg-white border border-slate-200 hover:border-slate-300 rounded-xl px-4 flex items-center justify-center gap-3 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 transition active:scale-[0.99] cursor-pointer"
      >
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.65v3.03h3.88c2.27-2.09 3.66-5.17 3.66-9.12z"
            fill="#4285F4"
          />
          <path
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.03c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.13C3.26 21.36 7.36 24 12 24z"
            fill="#34A853"
          />
          <path
            d="M5.28 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.58H1.25C.45 8.18 0 10.03 0 12s.45 3.82 1.25 5.42l4.03-3.13z"
            fill="#FBBC05"
          />
          <path
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.36 0 3.26 2.64 1.25 6.58l4.03 3.13c.95-2.83 3.6-4.96 6.72-4.96z"
            fill="#EA4335"
          />
        </svg>
        <span>Masuk dengan Google Workspace</span>
      </button>
    </div>
  );
}
