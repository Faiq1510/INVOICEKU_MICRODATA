// src/components/features/settings/catalog-manager.jsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Briefcase,
  CheckCircle2,
  Layers,
  Package,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { CatalogApi } from "@/lib/api";
import { formatRupiah } from "@/lib/format";

const CATALOG_SEGMENTS = [
  {
    id: "service",
    invoiceMode: "service",
    label: "Jasa",
    listTitle: "Daftar Jasa",
    addAria: "Tambah Jasa",
    formTitle: "Tambah Jasa Baru",
    nameLabel: "Nama Jasa",
    namePlaceholder: "Contoh: Desain UI/UX Aplikasi",
    priceLabel: "Tarif (Rp)",
    pricePlaceholder: "1500000",
    unitLabel: "Satuan",
    defaultUnit: "paket",
    unitPlaceholder: "paket / jam / bulan",
    submitLabel: "Simpan Jasa ke Katalog",
    icon: Briefcase,
  },
  {
    id: "product",
    invoiceMode: "product",
    label: "Produk",
    listTitle: "Daftar Produk",
    addAria: "Tambah Produk",
    formTitle: "Tambah Produk / Item Baru",
    nameLabel: "Nama Produk / Item",
    namePlaceholder: "Contoh: Lisensi Tema Pro",
    priceLabel: "Harga Satuan (Rp)",
    pricePlaceholder: "450000",
    unitLabel: "Satuan",
    defaultUnit: "pcs",
    unitPlaceholder: "pcs / unit / box",
    submitLabel: "Simpan Produk ke Katalog",
    icon: Package,
  },
  {
    id: "project",
    invoiceMode: "project_milestone",
    label: "Proyek",
    listTitle: "Daftar Proyek",
    addAria: "Tambah Proyek",
    formTitle: "Tambah Template Proyek Baru",
    nameLabel: "Nama Proyek",
    namePlaceholder: "Contoh: Pengembangan Sistem ERP",
    priceLabel: "Nilai Kontrak (Rp)",
    pricePlaceholder: "15000000",
    unitLabel: "Target Termin",
    defaultUnit: "3 termin",
    unitPlaceholder: "3 termin / milestone",
    submitLabel: "Simpan Proyek ke Katalog",
    icon: Layers,
  },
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

const insetGlassStyle = {
  background:
    "linear-gradient(135deg, rgba(255, 255, 255, 0.78) 0%, rgba(232, 248, 239, 0.58) 100%)",
  backdropFilter: "blur(14px) saturate(175%)",
  WebkitBackdropFilter: "blur(14px) saturate(175%)",
  border: "1px solid rgba(255, 255, 255, 0.92)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 1), inset 0 -1px 0 rgba(0, 84, 58, 0.06)",
};

const primary3dStyle = {
  background: "linear-gradient(165deg, #0D6E4E 0%, #00543A 100%)",
  border: "1px solid rgba(198, 232, 212, 0.28)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 0.32), 0 3px 0 #003322, 0 10px 18px -6px rgba(0, 84, 58, 0.38)",
};

const activeSegmentPillStyle = {
  background:
    "linear-gradient(135deg, rgba(255, 255, 255, 0.85) 0%, rgba(167, 243, 208, 0.44) 48%, rgba(198, 232, 212, 0.56) 100%)",
  border: "1px solid rgba(167, 243, 208, 0.9)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 1), inset 0 -1px 0 rgba(0, 84, 58, 0.12), 0 4px 12px -4px rgba(0, 84, 58, 0.16)",
};

const LABEL_CLASS =
  "block text-[11px] font-semibold text-[#00543A] uppercase tracking-wider";
const INPUT_CLASS =
  "w-full min-h-[44px] px-4 py-2 bg-white/90 border border-[#DBE5DD] rounded-full text-sm text-[#151D19] placeholder:text-[#466555]/60 focus:outline-none focus:border-[#00543A] focus:ring-[3px] focus:ring-[#00543A]/15 font-medium transition-all";

function resolveCatalogSegment(item) {
  const raw = String(
    item?.invoiceMode || item?.type || item?.category || item?.mode || "",
  ).toLowerCase();
  if (raw === "product" || raw === "produk") return "product";
  if (raw === "project_milestone" || raw === "project" || raw === "proyek")
    return "project";

  const unit = String(item?.unit || "").toLowerCase();
  if (unit.includes("termin") || unit.includes("milestone")) return "project";
  if (["pcs", "unit", "box", "lisensi", "buah", "kg", "lusin"].includes(unit))
    return "product";

  return "service";
}

export function CatalogManager() {
  const catNameInputRef = useRef(null);

  const [catalog, setCatalog] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  const [activeSegment, setActiveSegment] = useState("service");
  const [isCatalogFormOpen, setIsCatalogFormOpen] = useState(false);
  const [isSavingCatalog, setIsSavingCatalog] = useState(false);
  const [catalogForm, setCatalogForm] = useState({
    title: "",
    unitPrice: "",
    unit: "paket",
  });

  const activeSegmentIndex = Math.max(
    0,
    CATALOG_SEGMENTS.findIndex((seg) => seg.id === activeSegment),
  );
  const currentSegment =
    CATALOG_SEGMENTS[activeSegmentIndex] || CATALOG_SEGMENTS[0];

  const segmentItems = useMemo(
    () =>
      catalog.filter((item) => resolveCatalogSegment(item) === activeSegment),
    [catalog, activeSegment],
  );

  useEffect(() => {
    let active = true;
    CatalogApi.list()
      .then((catalogList) => {
        if (!active) return;
        setCatalog(Array.isArray(catalogList) ? catalogList : []);
      })
      .catch((err) => {
        if (active) {
          setNotice({
            type: "error",
            text:
              err instanceof Error
                ? err.message
                : "Gagal memuat daftar katalog.",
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

  function handleSelectSegment(seg) {
    setActiveSegment(seg.id);
    setCatalogForm((prev) => ({
      ...prev,
      unit: seg.defaultUnit,
    }));
  }

  function handleToggleCatalogForm() {
    setIsCatalogFormOpen((prev) => {
      const next = !prev;
      if (next) {
        setTimeout(() => catNameInputRef.current?.focus(), 40);
      }
      return next;
    });
  }

  async function handleAddCatalogItem(e) {
    e.preventDefault();
    const title = catalogForm.title.trim();
    const unitPrice = Number(catalogForm.unitPrice) || 0;
    const unit = catalogForm.unit.trim() || currentSegment.defaultUnit;

    if (!title || unitPrice <= 0) {
      catNameInputRef.current?.focus();
      return;
    }

    setIsSavingCatalog(true);
    setNotice(null);

    try {
      let createdItem = {
        id: `local-${Date.now()}`,
        title,
        unitPrice,
        unit,
        invoiceMode: currentSegment.invoiceMode,
        type: activeSegment,
      };

      if (typeof CatalogApi.create === "function") {
        const res = await CatalogApi.create({
          title,
          unitPrice,
          unit,
          invoiceMode: currentSegment.invoiceMode,
        });
        if (res && res.id) {
          createdItem = {
            ...res,
            invoiceMode: res.invoiceMode || currentSegment.invoiceMode,
          };
        }
      }

      setCatalog((prev) => [createdItem, ...prev]);
      setCatalogForm({
        title: "",
        unitPrice: "",
        unit: currentSegment.defaultUnit,
      });
      setIsCatalogFormOpen(false);
      setNotice({
        type: "success",
        text: `${currentSegment.label} "${title}" berhasil ditambahkan ke katalog.`,
      });
    } catch (err) {
      setNotice({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Gagal menambahkan item ke katalog.",
      });
    } finally {
      setIsSavingCatalog(false);
    }
  }

  async function handleDeleteCatalog(id) {
    try {
      await CatalogApi.remove(id);
      setCatalog((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setNotice({
        type: "error",
        text:
          err instanceof Error ? err.message : "Gagal menghapus item katalog.",
      });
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
          <BookOpen className="h-5 w-5 text-white" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h1 className="text-[20px] font-bold tracking-tight text-white leading-tight">
            Katalog Item &amp; Jasa
          </h1>
          <p className="mt-0.5 truncate text-xs text-[#C6E8D4] tabular-nums">
            {catalog.length} template tersimpan untuk pembuatan invoice cepat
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

      {/* Katalog 3 Segmen */}
      <section
        className="flex flex-col gap-3.5 rounded-[22px] p-4"
        style={card3dStyle}
      >
        {/* 3-Segment Control: Jasa | Produk | Proyek */}
        <div className="relative grid grid-cols-3 gap-1 rounded-full border border-[#DBE5DD] bg-[#F7FAF5] p-1">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1 left-1 top-1 z-0 w-[calc((100%-8px)/3)] rounded-full transition-transform duration-300 ease-out"
            style={{
              ...activeSegmentPillStyle,
              transform: `translateX(${activeSegmentIndex * 100}%)`,
            }}
          />
          {CATALOG_SEGMENTS.map((seg) => {
            const Icon = seg.icon;
            const isActive = activeSegment === seg.id;
            return (
              <button
                key={seg.id}
                type="button"
                onClick={() => handleSelectSegment(seg)}
                className={`relative z-10 flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  isActive ? "text-[#00543A]" : "text-[#151D19]"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{seg.label}</span>
              </button>
            );
          })}
        </div>

        {/* Header Daftar per Segmen + Tombol Plus Direct */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <h2 className="text-[15px] font-semibold text-[#151D19]">
            {currentSegment.listTitle}{" "}
            <span className="text-[#00543A] tabular-nums">
              ({segmentItems.length})
            </span>
          </h2>
          <button
            type="button"
            onClick={handleToggleCatalogForm}
            aria-expanded={isCatalogFormOpen}
            aria-label={currentSegment.addAria}
            style={primary3dStyle}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-white transition-transform active:translate-y-[1px]"
          >
            {isCatalogFormOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Plus className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Form Tambah Katalog */}
        {isCatalogFormOpen && (
          <form
            onSubmit={handleAddCatalogItem}
            className="flex flex-col gap-3 rounded-[18px] p-3.5"
            style={insetGlassStyle}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#00543A]">
                {currentSegment.formTitle}
              </h3>
              <button
                type="button"
                onClick={() => setIsCatalogFormOpen(false)}
                aria-label="Tutup form tambah"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#DBE5DD] bg-white/80 text-[#466555]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className={LABEL_CLASS} htmlFor="cat-name">
                {currentSegment.nameLabel}
              </label>
              <input
                ref={catNameInputRef}
                id="cat-name"
                type="text"
                required
                value={catalogForm.title}
                onChange={(e) =>
                  setCatalogForm((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder={currentSegment.namePlaceholder}
                className={INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                <label className={LABEL_CLASS} htmlFor="cat-price">
                  {currentSegment.priceLabel}
                </label>
                <input
                  id="cat-price"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  required
                  value={catalogForm.unitPrice}
                  onChange={(e) =>
                    setCatalogForm((prev) => ({
                      ...prev,
                      unitPrice: e.target.value,
                    }))
                  }
                  placeholder={currentSegment.pricePlaceholder}
                  className={`${INPUT_CLASS} text-xs tabular-nums`}
                />
              </div>

              <div className="space-y-1.5">
                <label className={LABEL_CLASS} htmlFor="cat-unit">
                  {currentSegment.unitLabel}
                </label>
                <input
                  id="cat-unit"
                  type="text"
                  value={catalogForm.unit}
                  onChange={(e) =>
                    setCatalogForm((prev) => ({
                      ...prev,
                      unit: e.target.value,
                    }))
                  }
                  placeholder={currentSegment.unitPlaceholder}
                  className={`${INPUT_CLASS} text-xs`}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSavingCatalog}
              style={primary3dStyle}
              className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 text-xs font-semibold text-white transition-transform active:translate-y-[1px] disabled:opacity-50"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>
                {isSavingCatalog ? "Menyimpan..." : currentSegment.submitLabel}
              </span>
            </button>
          </form>
        )}

        {/* Daftar Item Khusus Segmen Aktif */}
        {isLoading ? (
          <div className="h-28 animate-pulse rounded-[16px] bg-white/60" />
        ) : segmentItems.length === 0 ? (
          <p className="rounded-[14px] border border-[#DBE5DD] bg-[#F7FAF5]/80 px-3.5 py-3 text-xs text-[#466555]">
            Belum ada {currentSegment.label.toLowerCase()} tersimpan. Tekan
            tombol <strong className="text-[#00543A]">+</strong> di atas untuk
            menambahkan.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {segmentItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-[14px] border border-[#DBE5DD] bg-[#F7FAF5]/85 px-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#151D19]">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#466555] tabular-nums">
                    {formatRupiah(item.unitPrice)} / {item.unit}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteCatalog(item.id)}
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#B91C1C] transition-colors hover:bg-[#FEE2E2]"
                  title="Hapus item katalog"
                  aria-label={`Hapus ${item.title}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
