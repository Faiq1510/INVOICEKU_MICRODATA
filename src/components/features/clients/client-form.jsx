// src/components/features/clients/client-form.jsx
"use client";

import { useState } from "react";
import { User, Building2, Mail, Phone, MapPin, Save } from "lucide-react";

const LABEL_CLASS =
  "block text-xs font-bold text-slate-700 uppercase tracking-wider";
const INPUT_CLASS =
  "w-full min-h-[46px] pl-10 pr-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#00AEF0] focus:ring-2 focus:ring-[#00AEF0]/20 font-medium transition-all";

/**
 * Form tambah atau ubah data master pelanggan (selaras dengan model Client Prisma).
 */
export function ClientForm({ initialData = null, onSubmit, onCancel }) {
  const [name, setName] = useState(initialData?.name ?? "");
  const [companyName, setCompanyName] = useState(initialData?.companyName ?? "");
  const [email, setEmail] = useState(initialData?.email ?? "");
  const [phone, setPhone] = useState(initialData?.phone ?? "");
  const [address, setAddress] = useState(initialData?.address ?? "");
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim() || !phone.trim()) {
      setError("Nama kontak, email, dan nomor WhatsApp wajib diisi.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        companyName: companyName.trim() || null,
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim() || null,
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Gagal menyimpan data pelanggan.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="space-y-3.5" onSubmit={handleSubmit}>
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
        >
          {error}
        </div>
      )}

      <div className="space-y-1.5">
        <label className={LABEL_CLASS} htmlFor="client-name">
          Nama Kontak (PIC) <span className="text-rose-500">*</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <User className="w-4 h-4" aria-hidden="true" />
          </div>
          <input
            id="client-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="contoh: Raka Mahendra"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className={LABEL_CLASS} htmlFor="client-company">
          Nama Usaha / Perusahaan
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Building2 className="w-4 h-4" aria-hidden="true" />
          </div>
          <input
            id="client-company"
            type="text"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="contoh: Studio Desain Sinergi (opsional)"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className={LABEL_CLASS} htmlFor="client-email">
          Email Penagihan <span className="text-rose-500">*</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Mail className="w-4 h-4" aria-hidden="true" />
          </div>
          <input
            id="client-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="finance@perusahaan.id"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className={LABEL_CLASS} htmlFor="client-phone">
          Nomor WhatsApp <span className="text-rose-500">*</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Phone className="w-4 h-4" aria-hidden="true" />
          </div>
          <input
            id="client-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="081234567890"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className={LABEL_CLASS} htmlFor="client-address">
          Alamat Penagihan
        </label>
        <div className="relative">
          <div className="absolute top-3 left-3.5 pointer-events-none text-slate-400">
            <MapPin className="w-4 h-4" aria-hidden="true" />
          </div>
          <textarea
            id="client-address"
            rows={2}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Alamat lengkap kantor atau domisili klien (opsional)"
            className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#00AEF0] focus:ring-2 focus:ring-[#00AEF0]/20 font-medium transition-all resize-none"
          />
        </div>
      </div>

      <div className="flex items-center gap-2.5 pt-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="min-h-[46px] px-4 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold hover:bg-slate-200 transition-colors cursor-pointer"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="min-h-[46px] flex-1 rounded-xl bg-gradient-to-r from-[#00AEF0] to-[#00658D] text-white text-sm font-bold shadow-[0_8px_20px_-3px_rgba(0,174,240,0.35)] hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          <span>
            {isSubmitting
              ? "Menyimpan..."
              : initialData
                ? "Simpan Perubahan"
                : "Simpan Pelanggan"}
          </span>
        </button>
      </div>
    </form>
  );
}
