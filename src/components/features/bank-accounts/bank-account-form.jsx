// src/components/features/bank-accounts/bank-account-form.jsx
"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Landmark,
  QrCode,
  Upload,
  X,
  ChevronDown,
  Check,
  Power,
} from "lucide-react";

const BANK_PRESETS = [
  "BCA",
  "Mandiri",
  "BRI",
  "BNI",
  "BSI",
  "CIMB Niaga",
  "Lainnya",
];

const LABEL_CLASS =
  "block text-[11px] font-bold text-[#00543A] uppercase tracking-wider";

const INPUT_CLASS =
  "w-full min-h-[44px] px-4 py-2 rounded-full border border-white/95 bg-white/92 backdrop-blur-md text-sm text-[#151D19] placeholder-[#466555]/55 shadow-[inset_0_1.5px_0_rgba(255,255,255,1),0_4px_12px_-3px_rgba(0,54,37,0.1)] focus:outline-none focus:border-[#00543A] focus:ring-2 focus:ring-[#00543A]/20 font-medium transition-all";

const CRYSTAL_SELECT_BTN_CLASS =
  "rounded-full border border-white/90 bg-[linear-gradient(135deg,rgba(255,255,255,0.92)_0%,rgba(226,245,234,0.78)_100%)] backdrop-blur-md shadow-[inset_0_1.5px_0_rgba(255,255,255,1),0_4px_12px_-3px_rgba(0,54,37,0.1)] active:translate-y-px transition-all cursor-pointer";

const CRYSTAL_PILL_BTN_CLASS =
  "rounded-full border border-white/90 bg-[linear-gradient(135deg,rgba(255,255,255,0.88)_0%,rgba(226,244,234,0.68)_100%)] backdrop-blur-md shadow-[inset_0_1.5px_0_rgba(255,255,255,1),0_4px_12px_-3px_rgba(0,54,37,0.1)] hover:bg-white/95 active:translate-y-px transition-all cursor-pointer";

const PRIMARY_3D_BTN_CLASS =
  "rounded-full border border-[#C6E8D4]/30 bg-[linear-gradient(165deg,#0D6E4E_0%,#00543A_100%)] text-white shadow-[inset_0_1.5px_0_rgba(255,255,255,0.32),0_3px_0_#003322,0_10px_18px_-6px_rgba(0,84,58,0.4)] active:translate-y-[2px] active:shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_1px_0_#003322,0_4px_10px_-4px_rgba(0,84,58,0.3)] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed";

function CrystalBankSelect({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 0 });
  const [pillStyle, setPillStyle] = useState({
    height: 40,
    y: 0,
  });

  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const optionRefs = useRef([]);

  const selectedIdx = BANK_PRESETS.indexOf(value);
  const activeIdx = hoveredIdx !== null ? hoveredIdx : selectedIdx;

  function syncMenuPosition() {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setMenuPos({
      top: rect.bottom + 8,
      left: rect.left,
      width: rect.width,
    });
  }

  useEffect(() => {
    if (!open) return;
    syncMenuPosition();

    const handleOutside = (e) => {
      if (
        triggerRef.current?.contains(e.target) ||
        menuRef.current?.contains(e.target)
      ) {
        return;
      }
      setOpen(false);
      setHoveredIdx(null);
    };

    const handleEsc = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        setHoveredIdx(null);
      }
    };

    window.addEventListener("scroll", syncMenuPosition, true);
    window.addEventListener("resize", syncMenuPosition);
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);

    return () => {
      window.removeEventListener("scroll", syncMenuPosition, true);
      window.removeEventListener("resize", syncMenuPosition);
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  useEffect(() => {
    if (!open || activeIdx < 0) return;
    const rafId = window.requestAnimationFrame(() => {
      const el = optionRefs.current[activeIdx];
      if (el) {
        setPillStyle({
          height: el.offsetHeight,
          y: el.offsetTop,
        });
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [open, activeIdx]);

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => {
          setOpen((prev) => !prev);
          setHoveredIdx(null);
        }}
        className={`${CRYSTAL_SELECT_BTN_CLASS} w-full min-h-[44px] px-4 py-2 flex items-center justify-between gap-2 text-left`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <Landmark
            className="w-4 h-4 text-[#00543A] shrink-0"
            aria-hidden="true"
          />
          <span className="text-sm font-medium text-[#151D19] truncate">
            {value}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#466555] shrink-0 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            style={{
              position: "fixed",
              top: menuPos.top,
              left: menuPos.left,
              width: menuPos.width,
              zIndex: 9999,
              isolation: "isolate",
            }}
            onMouseLeave={() => setHoveredIdx(null)}
            className="rounded-[20px] border border-white/90 bg-[linear-gradient(145deg,rgba(255,255,255,0.94)_0%,rgba(235,247,240,0.9)_100%)] backdrop-blur-xl p-1.5 max-h-60 overflow-y-auto shadow-[inset_0_1.5px_0_rgba(255,255,255,1),0_20px_44px_-10px_rgba(0,54,37,0.28),0_6px_16px_-4px_rgba(21,29,25,0.12)]"
          >
            <div className="relative space-y-0.5">
              {/* Light Green Glass Crystal Sliding Indicator */}
              <div
                aria-hidden="true"
                style={{
                  opacity: open && activeIdx >= 0 ? 1 : 0,
                  height: pillStyle.height,
                  transform: `translateY(${pillStyle.y}px)`,
                }}
                className="pointer-events-none absolute left-0 right-0 top-0 rounded-full border border-[#A7F3D0]/90 bg-[linear-gradient(135deg,rgba(255,255,255,0.85)_0%,rgba(167,243,208,0.46)_48%,rgba(198,232,212,0.62)_100%)] backdrop-blur-md shadow-[inset_0_1.5px_0_rgba(255,255,255,1),inset_0_-1px_0_rgba(0,84,58,0.12),0_4px_12px_-4px_rgba(0,84,58,0.16)] transition-[transform,height,opacity] duration-200 ease-out"
              />

              {BANK_PRESETS.map((bank, idx) => {
                const isSelected = bank === value;
                const isHighlighted = idx === activeIdx;
                return (
                  <button
                    key={bank}
                    ref={(el) => {
                      optionRefs.current[idx] = el;
                    }}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onClick={() => {
                      onChange(bank);
                      setOpen(false);
                      setHoveredIdx(null);
                    }}
                    className={`relative z-10 w-full rounded-full px-3.5 py-2.5 text-left text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isHighlighted
                        ? "font-semibold text-[#00543A]"
                        : "font-medium text-[#151D19]"
                    }`}
                  >
                    <span className="truncate">{bank}</span>
                    {isSelected && (
                      <Check
                        className="w-4 h-4 text-[#00543A] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

/**
 * Form tambah atau ubah Rekening Bank Pembayaran Manual (selaras dengan model BankAccount Prisma).
 */
export function BankAccountForm({ initialData = null, onSubmit, onCancel }) {
  const initialPreset =
    initialData?.bankName && BANK_PRESETS.includes(initialData.bankName)
      ? initialData.bankName
      : initialData?.bankName
        ? "Lainnya"
        : "BRI";

  const [bankChoice, setBankChoice] = useState(initialPreset);
  const [customBankName, setCustomBankName] = useState(
    initialPreset === "Lainnya" ? (initialData?.bankName ?? "") : "",
  );
  const [accountNumber, setAccountNumber] = useState(
    initialData?.accountNumber ?? "",
  );
  const [accountHolder, setAccountHolder] = useState(
    initialData?.accountHolder ?? "",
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
          className="rounded-full border border-rose-200 bg-[#FEE2E2] px-4 py-2 text-xs font-medium text-[#B91C1C]"
        >
          {error}
        </div>
      )}

      <div className="space-y-1.5">
        <span className={LABEL_CLASS}>
          Nama Bank <span className="text-[#B91C1C]">*</span>
        </span>
        <CrystalBankSelect value={bankChoice} onChange={setBankChoice} />
      </div>

      {bankChoice === "Lainnya" && (
        <div className="space-y-1.5">
          <label className={LABEL_CLASS} htmlFor="custom-bank-name">
            Nama Bank / E-Wallet <span className="text-[#B91C1C]">*</span>
          </label>
          <input
            id="custom-bank-name"
            type="text"
            required
            value={customBankName}
            onChange={(e) => setCustomBankName(e.target.value)}
            placeholder="Contoh: Bank Jago / SeaBank"
            className={INPUT_CLASS}
          />
        </div>
      )}

      <div className="space-y-1.5">
        <label className={LABEL_CLASS} htmlFor="account-number">
          Nomor Rekening <span className="text-[#B91C1C]">*</span>
        </label>
        <input
          id="account-number"
          type="text"
          inputMode="numeric"
          required
          value={accountNumber}
          onChange={(e) => setAccountNumber(e.target.value)}
          placeholder="Contoh: 982828233"
          className={`${INPUT_CLASS} tabular-nums`}
        />
      </div>

      <div className="space-y-1.5">
        <label className={LABEL_CLASS} htmlFor="account-holder">
          Atas Nama (A.N.) <span className="text-[#B91C1C]">*</span>
        </label>
        <input
          id="account-holder"
          type="text"
          required
          value={accountHolder}
          onChange={(e) => setAccountHolder(e.target.value)}
          placeholder="Contoh: PT ALOG"
          className={INPUT_CLASS}
        />
      </div>

      {/* Baris Kapsul Minimalis: Lampirkan QRIS + Status Aktif */}
      <div className="flex items-center justify-between gap-2 pt-0.5">
        {qrisImageUrl ? (
          <div className="inline-flex items-center gap-2 rounded-full border border-[#A7F3D0] bg-white/80 pl-2.5 pr-1.5 py-1 text-xs font-semibold text-[#00543A] max-w-[65%]">
            <QrCode className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{qrisFileName || "QRIS Terlampir"}</span>
            <button
              type="button"
              onClick={() => {
                setQrisImageUrl("");
                setQrisFileName("");
              }}
              aria-label="Hapus gambar QRIS"
              className="w-5 h-5 rounded-full bg-[#FEE2E2] text-[#B91C1C] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <label
            className={`${CRYSTAL_PILL_BTN_CLASS} inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#00543A]`}
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>+ QRIS Statis</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleQrisFileChange}
              className="sr-only"
            />
          </label>
        )}

        <button
          type="button"
          role="switch"
          aria-checked={isActive}
          onClick={() => setIsActive((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border backdrop-blur-md shadow-[inset_0_1.5px_0_rgba(255,255,255,0.9),0_2px_8px_-2px_rgba(0,54,37,0.08)] transition-all cursor-pointer shrink-0 ${
            isActive
              ? "border-[#A7F3D0]/90 bg-[#DCFCE7]/80 text-[#00543A]"
              : "border-white/90 bg-white/70 text-[#466555]"
          }`}
        >
          <Power className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isActive ? "Aktif" : "Nonaktif"}</span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5 pt-1">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className={`${CRYSTAL_PILL_BTN_CLASS} min-h-[44px] px-4 text-[#151D19] text-sm font-semibold`}
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className={`${PRIMARY_3D_BTN_CLASS} min-h-[44px] px-4 text-sm font-bold flex items-center justify-center gap-2`}
        >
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
