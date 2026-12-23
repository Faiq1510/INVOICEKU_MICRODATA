// src/components/features/settings/business-profile-form.jsx
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  LogOut,
  Save,
} from "lucide-react";
import { AuthApi, SettingsApi } from "@/lib/api";

const BUSINESS_TYPES = [
  "Freelancer",
  "Digital Agency",
  "UMKM",
  "Kontraktor",
  "Supplier",
  "Konsultan",
];

const hero3dStyle = {
  background: "linear-gradient(155deg, #09684A 0%, #00543A 55%, #00422D 100%)",
  border: "1px solid rgba(198, 232, 212, 0.22)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 0.28), inset 0 -1px 0 rgba(0, 24, 16, 0.25), 0 5px 0 #003322, 0 16px 32px -10px rgba(0, 56, 38, 0.36)",
};

const card3dStyle = {
  background:
    "linear-gradient(135deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.5) 52%, rgba(222, 247, 233, 0.56) 100%)",
  backdropFilter: "blur(22px) saturate(190%) contrast(1.03)",
  WebkitBackdropFilter: "blur(22px) saturate(190%) contrast(1.03)",
  border: "1px solid rgba(255, 255, 255, 0.94)",
  boxShadow:
    "inset 0 2px 1px rgba(255, 255, 255, 1), inset 0 -1px 2px rgba(0, 84, 58, 0.08), 0 10px 28px -10px rgba(0, 84, 58, 0.14)",
};

const primary3dStyle = {
  background: "linear-gradient(165deg, #0D6E4E 0%, #00543A 100%)",
  border: "1px solid rgba(198, 232, 212, 0.28)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 0.32), 0 3px 0 #003322, 0 10px 18px -6px rgba(0, 84, 58, 0.38)",
};

const dropdownMenuStyle = {
  background:
    "linear-gradient(145deg, rgba(255, 255, 255, 0.96) 0%, rgba(244, 251, 246, 0.92) 55%, rgba(226, 247, 235, 0.9) 100%)",
  backdropFilter: "blur(24px) saturate(190%)",
  WebkitBackdropFilter: "blur(24px) saturate(190%)",
  border: "1px solid rgba(255, 255, 255, 0.96)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 1), inset 0 -1px 0 rgba(0, 84, 58, 0.06), 0 20px 44px -10px rgba(0, 54, 37, 0.24), 0 6px 16px -4px rgba(21, 29, 25, 0.08)",
};

const dropdownSlidePillStyle = {
  background:
    "linear-gradient(180deg, rgba(255, 255, 255, 0.92) 0%, rgba(167, 243, 208, 0.48) 52%, rgba(198, 232, 212, 0.62) 100%)",
  backdropFilter: "blur(12px) saturate(180%)",
  WebkitBackdropFilter: "blur(12px) saturate(180%)",
  border: "1px solid rgba(167, 243, 208, 0.92)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 1), inset 0 -1px 0 rgba(0, 84, 58, 0.12), 0 4px 12px -4px rgba(0, 84, 58, 0.16)",
};

const LABEL_CLASS =
  "block text-[11px] font-semibold text-[#00543A] uppercase tracking-wider";
const INPUT_CLASS =
  "w-full min-h-[44px] px-4 py-2 bg-white/90 border border-[#DBE5DD] rounded-full text-sm text-[#151D19] placeholder:text-[#466555]/60 focus:outline-none focus:border-[#00543A] focus:ring-[3px] focus:ring-[#00543A]/15 font-medium transition-all";

export function BusinessProfileForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    ownerName: "",
    businessType: "",
    address: "",
    phone: "",
    invoicePrefix: "INV",
    logoUrl: "",
  });
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  // State & refs untuk dropdown Jenis Usaha
  const [isTypeOpen, setIsTypeOpen] = useState(false);
  const [highlightedType, setHighlightedType] = useState(null);
  const [pillMetrics, setPillMetrics] = useState({
    top: 6,
    height: 36,
    visible: false,
  });
  const dropdownRef = useRef(null);
  const optionRefs = useRef({});

  useEffect(() => {
    let active = true;
    SettingsApi.get()
      .then((settings) => {
        if (!active) return;
        setForm({
          name: settings.name || "",
          ownerName: settings.ownerName || "",
          businessType: settings.businessType || "",
          address: settings.address || "",
          phone: settings.phone || "",
          invoicePrefix: settings.invoicePrefix || "INV",
          logoUrl: settings.logoUrl || "",
        });
        setEmail(settings.email || "");
      })
      .catch((err) => {
        if (active) {
          setNotice({
            type: "error",
            text:
              err instanceof Error ? err.message : "Gagal memuat profil usaha.",
          });
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Tutup dropdown saat klik di luar atau tekan Escape
  useEffect(() => {
    if (!isTypeOpen) return;

    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsTypeOpen(false);
      }
    }

    function handleKeyDown(e) {
      if (e.key === "Escape") setIsTypeOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isTypeOpen]);

  // Sinkronkan posisi & tinggi sliding pill ke opsi yang disorot / dipilih
  useEffect(() => {
    if (!isTypeOpen) return;
    const targetValue = highlightedType || form.businessType;
    const el = targetValue ? optionRefs.current[targetValue] : null;
    if (el) {
      setPillMetrics({
        top: el.offsetTop,
        height: el.offsetHeight,
        visible: true,
      });
    } else {
      setPillMetrics((prev) => ({ ...prev, visible: false }));
    }
  }, [isTypeOpen, highlightedType, form.businessType]);

  async function handleSubmit(e) {
    e.preventDefault();
    setIsSaving(true);
    setNotice(null);
    try {
      const updated = await SettingsApi.update({
        name: form.name.trim(),
        ownerName: form.ownerName.trim() || undefined,
        businessType: form.businessType.trim() || null,
        address: form.address.trim() || null,
        phone: form.phone.trim() || null,
        invoicePrefix: form.invoicePrefix.trim() || "INV",
        logoUrl: form.logoUrl.trim() || null,
      });
      setForm((prev) => ({
        ...prev,
        invoicePrefix: updated.invoicePrefix || prev.invoicePrefix,
      }));
      setNotice({
        type: "success",
        text: "Profil usaha dan format penomoran invoice berhasil disimpan.",
      });
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menyimpan perubahan.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleLogout() {
    try {
      await AuthApi.logout();
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  return (
    <div className="flex w-full flex-col gap-4 pb-6">
      {/* Hero Card */}
      <section
        className="flex items-center gap-3 rounded-[22px] p-4 text-white"
        style={hero3dStyle}
      >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border border-white/25 bg-white/15">
          <Building2 className="h-5 w-5 text-white" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h1 className="text-[20px] font-bold tracking-tight text-white leading-tight">
            Profil Usaha
          </h1>
          <p className="mt-0.5 truncate text-xs text-[#C6E8D4]">
            {email || "Atur identitas usaha & format penomoran invoice"}
          </p>
        </div>
      </section>

      {notice && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-[18px] border px-3.5 py-2.5 text-xs font-medium ${
            notice.type === "success"
              ? "border-[#A7F3D0] bg-[#DCFCE7] text-[#15803D]"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {notice.type === "success" && (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {/* Form Profil Usaha */}
      <form
        onSubmit={handleSubmit}
        className={`relative flex flex-col gap-3.5 rounded-[22px] p-4 ${
          isTypeOpen ? "z-30" : ""
        }`}
        style={card3dStyle}
      >
        <h2 className="text-[15px] font-semibold text-[#151D19]">
          Profil Usaha (Kop Invoice &amp; PDF)
        </h2>

        {isLoading ? (
          <div className="h-40 animate-pulse rounded-[16px] bg-white/60" />
        ) : (
          <>
            <div className="space-y-1.5">
              <label className={LABEL_CLASS} htmlFor="biz-name">
                Nama Usaha / Perusahaan *
              </label>
              <input
                id="biz-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                <label className={LABEL_CLASS} htmlFor="owner-name">
                  Nama Pemilik
                </label>
                <input
                  id="owner-name"
                  type="text"
                  value={form.ownerName}
                  onChange={(e) =>
                    setForm({ ...form, ownerName: e.target.value })
                  }
                  className={`${INPUT_CLASS} text-xs`}
                />
              </div>

              {/* Custom Glass Crystal Dropdown: Jenis Usaha */}
              <div className="space-y-1.5">
                <label className={LABEL_CLASS} htmlFor="biz-type-btn">
                  Jenis Usaha
                </label>
                <div
                  ref={dropdownRef}
                  className={`relative ${isTypeOpen ? "z-40" : ""}`}
                >
                  <button
                    id="biz-type-btn"
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={isTypeOpen}
                    onClick={() => {
                      setHighlightedType(
                        form.businessType || BUSINESS_TYPES[0],
                      );
                      setIsTypeOpen((prev) => !prev);
                    }}
                    className={`${INPUT_CLASS} flex cursor-pointer items-center justify-between gap-2 text-left text-xs`}
                  >
                    <span
                      className={`truncate ${
                        form.businessType
                          ? "text-[#151D19]"
                          : "text-[#466555]/65"
                      }`}
                    >
                      {form.businessType || "Pilih jenis usaha"}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#466555] transition-transform duration-200 ${
                        isTypeOpen ? "rotate-180 text-[#00543A]" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {/* Popover Glass Crystal dengan Sliding Pill Mint-Emerald */}
                  <div
                    role="listbox"
                    aria-label="Jenis Usaha"
                    onMouseLeave={() => setHighlightedType(form.businessType)}
                    style={{
                      ...dropdownMenuStyle,
                      transformOrigin: "top right",
                      transition:
                        "opacity 200ms cubic-bezier(0.22, 1, 0.36, 1), transform 240ms cubic-bezier(0.22, 1, 0.36, 1), visibility 240ms",
                    }}
                    className={`absolute right-0 top-full mt-2 w-full min-w-[200px] rounded-[18px] p-1.5 flex flex-col gap-0.5 ${
                      isTypeOpen
                        ? "visible translate-y-0 scale-100 opacity-100 pointer-events-auto"
                        : "invisible -translate-y-2 scale-[0.97] opacity-0 pointer-events-none"
                    }`}
                  >
                    {/* Sliding Pill Indicator */}
                    <div
                      aria-hidden="true"
                      style={{
                        ...dropdownSlidePillStyle,
                        transform: `translateY(${pillMetrics.top}px)`,
                        height: `${pillMetrics.height}px`,
                        opacity: pillMetrics.visible ? 1 : 0,
                        transition:
                          "transform 220ms cubic-bezier(0.25, 1, 0.5, 1), height 220ms cubic-bezier(0.25, 1, 0.5, 1), opacity 160ms ease",
                      }}
                      className="pointer-events-none absolute left-1.5 right-1.5 top-0 z-0 rounded-full"
                    />

                    {BUSINESS_TYPES.map((typeOption) => {
                      const isSelected = form.businessType === typeOption;
                      const isHighlighted =
                        (highlightedType || form.businessType) === typeOption;

                      return (
                        <button
                          key={typeOption}
                          ref={(el) => {
                            optionRefs.current[typeOption] = el;
                          }}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onMouseEnter={() => setHighlightedType(typeOption)}
                          onFocus={() => setHighlightedType(typeOption)}
                          onClick={() => {
                            setForm((prev) => ({
                              ...prev,
                              businessType: typeOption,
                            }));
                            setHighlightedType(typeOption);
                            setIsTypeOpen(false);
                          }}
                          className={`relative z-10 flex w-full cursor-pointer items-center justify-between gap-2 rounded-full px-3 py-2 text-left text-xs transition-colors duration-150 ${
                            isHighlighted
                              ? "font-semibold text-[#00543A]"
                              : "font-medium text-[#151D19]"
                          }`}
                        >
                          <span className="truncate">{typeOption}</span>
                          {isSelected && (
                            <Check
                              className="h-3.5 w-3.5 shrink-0 text-[#00543A]"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                <label className={LABEL_CLASS} htmlFor="biz-phone">
                  Telepon / WhatsApp
                </label>
                <input
                  id="biz-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+62 811..."
                  className={`${INPUT_CLASS} text-xs tabular-nums`}
                />
              </div>

              <div className="space-y-1.5">
                <label className={LABEL_CLASS} htmlFor="inv-prefix">
                  Prefix Nomor Invoice
                </label>
                <input
                  id="inv-prefix"
                  type="text"
                  required
                  value={form.invoicePrefix}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      invoicePrefix: e.target.value.toUpperCase(),
                    })
                  }
                  placeholder="INV"
                  className={`${INPUT_CLASS} font-sans text-xs uppercase`}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className={LABEL_CLASS} htmlFor="biz-address">
                Alamat Lengkap Usaha
              </label>
              <textarea
                id="biz-address"
                rows={2}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Jl. Merdeka No. 10, Bandung"
                className="w-full resize-none rounded-[18px] border border-[#DBE5DD] bg-white/90 px-4 py-2.5 text-xs font-medium text-[#151D19] placeholder:text-[#466555]/60 focus:border-[#00543A] focus:outline-none focus:ring-[3px] focus:ring-[#00543A]/15"
              />
            </div>

            <button
              type="submit"
              disabled={isSaving}
              style={primary3dStyle}
              className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 text-xs font-semibold text-white transition-transform active:translate-y-[1px] disabled:opacity-50"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{isSaving ? "Menyimpan..." : "Simpan Profil Usaha"}</span>
            </button>
          </>
        )}
      </form>

      {/* Sesi Akun & Keluar */}
      <div
        className="flex items-center justify-between gap-3 rounded-[20px] p-4"
        style={card3dStyle}
      >
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#151D19]">
            Sesi Akun Aktif
          </p>
          <p className="truncate text-xs text-[#466555]">
            {email
              ? `Masuk sebagai ${email}`
              : "Keluar dari perangkat ini dengan aman"}
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#FEE2E2] px-4 text-xs font-semibold text-[#B91C1C] transition-transform hover:bg-rose-200/70 active:translate-y-[1px]"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );
}
