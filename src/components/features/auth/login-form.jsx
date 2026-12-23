// src/components/features/auth/login-form.jsx
"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { AuthApi } from "@/lib/api";

/**
 * Form login akun bisnis dengan tampilan Glass Crystal, toggle kata sandi, dan validasi dasar.
 */
export function LoginForm() {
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
      // Hard navigation avoids stale unauthenticated Router Cache (partialPrefetching) on "/" or "/admin"
      window.location.replace(res?.user?.role === "SUPER_ADMIN" ? "/admin" : "/");
    } catch (error) {
      setNotice({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Gagal masuk. Silakan coba lagi.",
      });
      setIsSubmitting(false);
    }
  }

  function handleInfoNotice(text) {
    setNotice({ type: "info", text });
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

      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <label className="flex flex-col gap-1" htmlFor="business-email">
          <span className="text-xs font-semibold text-[#141D18]">Email</span>
          <input
            id="business-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@perusahaan.com"
            className="w-full min-h-11 rounded-md px-3.5 py-2 bg-white/95 border border-[#00543A]/15 text-sm text-[#141D18] placeholder:text-[#4A5D52]/55 focus:outline-none focus:border-[#00543A] focus:ring-2 focus:ring-[#00543A]/15 transition-all"
          />
        </label>

        <label className="flex flex-col gap-1" htmlFor="business-password">
          <span className="text-xs font-semibold text-[#141D18]">
            Kata Sandi
          </span>
          <div className="relative flex items-center">
            <input
              id="business-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
              className="w-full min-h-11 rounded-md pl-3.5 pr-10 py-2 bg-white/95 border border-[#00543A]/15 text-sm text-[#141D18] placeholder:text-[#4A5D52]/55 focus:outline-none focus:border-[#00543A] focus:ring-2 focus:ring-[#00543A]/15 transition-all"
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

        <div className="flex items-center justify-between text-xs">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-3.5 h-3.5 rounded border-[#00543A]/30 accent-[#00543A] cursor-pointer"
            />
            <span className="text-[#4A5D52] font-medium">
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
            className="font-semibold text-[#00543A] hover:underline cursor-pointer"
          >
            Lupa kata sandi?
          </button>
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
          {isSubmitting ? "Memproses..." : "Masuk"}
        </button>
      </form>
    </div>
  );
}

/**
 * Tombol Masuk dengan Google untuk dipasang di prop `afterCard` pada AuthShell.
 */
export function GoogleLoginButton({ onNotice }) {
  return (
    <button
      type="button"
      onClick={() =>
        onNotice?.(
          "Login Google Workspace SSO akan dihubungkan pada tahap autentikasi backend.",
        )
      }
      aria-label="Masuk dengan Google Workspace"
      className="w-full min-h-11 rounded-full px-5 py-2.5 flex items-center justify-center gap-2.5 text-sm font-semibold text-[#141D18] border border-[#00543A]/15 transition-transform active:scale-[0.99] cursor-pointer"
      style={{
        background:
          "linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(235, 247, 240, 0.88) 100%)",
        boxShadow:
          "inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 3px 8px -2px rgba(0, 84, 58, 0.08)",
      }}
    >
      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.48 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.13H1.02v3.14C3.03 21.15 7.21 24 12 24Z"
        />
        <path
          fill="#FBBC05"
          d="M5.03 14.02c-.25-.73-.39-1.51-.39-2.32s.14-1.59.39-2.32V6.24H1.02A11.98 11.98 0 0 0 0 11.7c0 1.93.46 3.76 1.02 5.46l4.01-3.14Z"
        />
        <path
          fill="#EA4335"
          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.36 0 3.26 2.64 1.02 6.58l4.01 3.14c.95-2.83 3.6-4.96 6.72-4.96Z"
        />
      </svg>
      <span>Masuk dengan Google</span>
    </button>
  );
}
