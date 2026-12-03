// src/components/features/bank-accounts/bank-account-form.jsx
"use client";

import { useState } from "react";
import {
  Landmark,
  Hash,
  UserCheck,
  QrCode,
  Upload,
  X,
  Save,
} from "lucide-react";

const BANK_PRESETS = ["BCA", "Mandiri", "BRI", "BNI", "BSI", "CIMB Niaga", "Lainnya"];

const LABEL_CLASS =
  "block text-xs font-bold text-slate-700 uppercase tracking-wider";
const INPUT_CLASS =
  "w-full min-h-[46px] pl-10 pr-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#00AEF0] focus:ring-2 focus:ring-[#00AEF0]/20 font-medium transition-all";

/**
 * Form tambah atau ubah Rekening Bank Pembayaran Manual (selaras dengan model BankAccount Prisma).
 */
export function BankAccountForm({ initialData = null, onSubmit, onCancel }) {
  const initialPreset =
    initialData?.bankName && BANK_PRESETS.includes(initialData.bankName)
      ? initialData.bankName
      : initialData?.bankName
        ? "Lainnya"
        : "BCA";

  const [bankChoice, setBankChoice] = useState(initialPreset);
  const [customBankName, setCustomBankName] = useState(
    initialPreset === "Lainnya" ? initialData?.bankName ?? "" : "",
  );
  const [accountNumber, setAccountNumber] = useState(
    initialData?.accountNumber ?? "",
  );
  const [accountHolder, setAccountHolder] = useState(
    initialData?.accountHolder ?? "PT Solusi Digital Kreatif",
  );
  const [qrisImageUrl, setQrisImageUrl] = useState(
    initialData?.qrisImageUrl ?? "",
  );
  const [qrisFileName, setQrisFileName] = useState("");
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleQrisFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Berkas QRIS harus berupa gambar (PNG, JPG, atau WEBP).");
      return;
    }

    setError(null);
    setQrisFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setQrisImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    const resolvedBankName =
      bankChoice === "Lainnya" ? customBankName.trim() : bankChoice;

    if (!resolvedBankName || !accountNumber.trim() || !accountHolder.trim()) {
      setError("Nama bank, nomor rekening, dan nama pemilik wajib diisi.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        bankName: resolvedBankName,
        accountNumber: accountNumber.replace(/\s+/g, ""),
        accountHolder: accountHolder.trim(),
        qrisImageUrl: qrisImageUrl || null,
        isActive,
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Gagal menyimpan rekening bank.",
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
        <span className={LABEL_CLASS}>
          Pilih Bank <span className="text-rose-500">*</span>
        </span>
        <div className="flex flex-wrap gap-1.5">
          {BANK_PRESETS.map((bank) => {
            const selected = bankChoice === bank;
            return (
              <button
                key={bank}
                type="button"
                onClick={() => setBankChoice(bank)}
                className={`min-h-[36px] px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                  selected
                    ? "bg-[#00658D] border-[#00658D] text-white shadow-xs"
                    : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {bank}
              </button>
            );
          })}
        </div>
      </div>

      {bankChoice === "Lainnya" && (
        <div className="space-y-1.5">
          <label className={LABEL_CLASS} htmlFor="custom-bank-name">
            Nama Bank / E-Wallet <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Landmark className="w-4 h-4" aria-hidden="true" />
            </div>
            <input
              id="custom-bank-name"
              type="text"
              required
              value={customBankName}
              onChange={(e) => setCustomBankName(e.target.value)}
              placeholder="contoh: Bank Jago / SeaBank"
              className={INPUT_CLASS}
            />
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        <label className={LABEL_CLASS} htmlFor="account-number">
          Nomor Rekening <span className="text-rose-500">*</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Hash className="w-4 h-4" aria-hidden="true" />
          </div>
          <input
            id="account-number"
            type="text"
            inputMode="numeric"
            required
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
            placeholder="contoh: 8820192831"
            className={`${INPUT_CLASS} tabular-nums`}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className={LABEL_CLASS} htmlFor="account-holder">
          Atas Nama (Pemilik Rekening) <span className="text-rose-500">*</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <UserCheck className="w-4 h-4" aria-hidden="true" />
          </div>
          <input
            id="account-holder"
            type="text"
            required
            value={accountHolder}
            onChange={(e) => setAccountHolder(e.target.value)}
            placeholder="contoh: PT Solusi Digital Kreatif"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      {/* Opsional: Unggah Gambar QRIS Statis */}
      <div className="space-y-1.5">
        <span className={LABEL_CLASS}>Gambar QRIS Statis (Opsional)</span>
        {qrisImageUrl ? (
          <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-white border border-sky-200 flex items-center justify-center shrink-0 overflow-hidden">
                {qrisImageUrl === "BUILTIN_SAMPLE_QRIS" ? (
                  <QrCode className="w-6 h-6 text-[#00658D]" aria-hidden="true" />
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={qrisImageUrl}
                    alt="Pratinjau QRIS Statis"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#00658D] truncate">
                  {qrisFileName || "QRIS Statis Terlampir"}
                </p>
                <p className="text-[10.5px] text-slate-500">
                  Siap ditampilkan pada invoice klien
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setQrisImageUrl("");
                setQrisFileName("");
              }}
              aria-label="Hapus gambar QRIS"
              className="min-h-[36px] min-w-[36px] rounded-lg bg-white text-rose-600 border border-rose-200 flex items-center justify-center hover:bg-rose-50 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <label className="flex items-center justify-center gap-2 min-h-[52px] rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100/80 px-4 py-3 text-xs font-semibold text-slate-600 cursor-pointer transition-colors">
            <Upload className="w-4 h-4 text-[#00658D]" aria-hidden="true" />
            <span>Unggah Foto QRIS Statis (PNG / JPG)</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleQrisFileChange}
              className="sr-only"
            />
          </label>
        )}
      </div>

      {/* Toggle Status Aktif */}
      <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/70 cursor-pointer">
        <div>
          <p className="text-xs font-bold text-[#111C2D]">
            Aktifkan Rekening Ini
          </p>
          <p className="text-[11px] text-slate-500">
            Tampilkan sebagai tujuan transfer pada invoice baru
          </p>
        </div>
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="w-4 h-4 accent-[#00AEF0] rounded cursor-pointer"
        />
      </label>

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
                : "Simpan Rekening"}
          </span>
        </button>
      </div>
    </form>
  );
}
