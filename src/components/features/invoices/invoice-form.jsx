// src/components/features/invoices/invoice-form.jsx
"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Briefcase,
  Package,
  Layers,
  Plus,
  Trash2,
  Calendar,
  Landmark,
  Users,
  Save,
  Eye,
  MessageCircle,
  CheckCircle2,
  X,
  Percent,
  Copy,
  Check,
  Mail,
  BookmarkPlus,
  BookOpen,
  RefreshCw,
  RotateCcw,
  ExternalLink,
  QrCode,
  Link2,
  FolderKanban,
  ChevronDown,
} from "lucide-react";
import { BuatSkeleton } from "@/components/layouts/page-skeletons";
import {
  AuthApi,
  BankApi,
  CatalogApi,
  ClientApi,
  InvoiceApi,
  ProjectApi,
} from "@/lib/api";
import { formatRupiah } from "@/lib/format";
import { buildInvoiceWhatsAppUrl } from "@/lib/whatsapp";
const INVOICE_MODES = [
  {
    id: "service",
    label: "Jasa",
    icon: Briefcase,
    defaultUnit: "paket",
    sectionTitle: "Daftar Jasa",
    addButtonLabel: "Tambah Jasa",
    rowLabel: "Jasa",
    titleLabel: "Nama Jasa",
    titlePlaceholder: "contoh: Pembuatan Website Company Profile",
    descPlaceholder: "Rincian lingkup jasa (opsional)",
    qtyLabel: "Durasi / Jml",
    priceLabel: "Tarif / Harga Jasa",
    pricePlaceholder: "2500000",
    unitOptions: ["paket", "jam", "hari", "bulan"],
    showDiscount: false,
    catalogPlaceholder: "Sisipkan Jasa dari Katalog",
    emptyCatalogText: "Belum ada jasa tersimpan di katalog.",
  },
  {
    id: "product",
    label: "Produk",
    icon: Package,
    defaultUnit: "pcs",
    sectionTitle: "Daftar Produk",
    addButtonLabel: "Tambah Produk",
    rowLabel: "Produk",
    titleLabel: "Nama Produk",
    titlePlaceholder: "contoh: Hardbox Packaging Custom 500 Pcs",
    descPlaceholder: "SKU / spesifikasi produk (opsional)",
    qtyLabel: "Qty",
    priceLabel: "Harga Satuan",
    pricePlaceholder: "150000",
    unitOptions: ["pcs", "box", "kg", "lusin", "unit"],
    showDiscount: true,
    catalogPlaceholder: "Sisipkan Produk dari Katalog",
    emptyCatalogText: "Belum ada produk tersimpan di katalog.",
  },
  {
    id: "project_milestone",
    label: "Proyek / Termin",
    icon: Layers,
    defaultUnit: "termin",
    sectionTitle: "Daftar Termin Proyek",
    addButtonLabel: "Tambah Termin",
    rowLabel: "Termin",
    titleLabel: "Nama Tahap / Termin",
    titlePlaceholder: "contoh: Termin 1 — Down Payment (DP 30%)",
    descPlaceholder: "Deliverable / catatan termin (opsional)",
    qtyLabel: "Jumlah",
    priceLabel: "Nominal Termin",
    pricePlaceholder: "18000000",
    unitOptions: ["termin", "paket"],
    showDiscount: false,
    catalogPlaceholder: "Sisipkan Paket Proyek dari Katalog",
    emptyCatalogText: "Belum ada paket proyek tersimpan di katalog.",
  },
];
const TEMPO_PRESETS = [
  { label: "Hari Ini", days: 0 },
  { label: "+7 Hari", days: 7 },
  { label: "+14 Hari", days: 14 },
  { label: "+30 Hari", days: 30 },
];
const MILESTONE_PRESETS = [
  { label: "DP 30%", percent: 30, title: "Termin 1 — Down Payment (30%)" },
  { label: "Termin 50%", percent: 50, title: "Termin Progres Pekerjaan (50%)" },
  { label: "Pelunasan 100%", percent: 100, title: "Pelunasan Kontrak (100%)" },
];
const TAX_PRESETS = [
  { label: "PPN 11%", rate: 11 },
  { label: "PPN 12%", rate: 12 },
  { label: "PPh 23 (-2%)", rate: -2 },
  { label: "0%", rate: 0 },
];
const crystalCardStyle = {
  background:
    "linear-gradient(135deg, rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0.44) 52%, rgba(222, 247, 233, 0.54) 100%)",
  backdropFilter: "blur(22px) saturate(190%) contrast(1.03)",
  WebkitBackdropFilter: "blur(22px) saturate(190%) contrast(1.03)",
  borderColor: "rgba(255, 255, 255, 0.94)",
  boxShadow:
    "inset 0 2px 1px rgba(255, 255, 255, 1), inset 0 -1px 2px rgba(0, 84, 58, 0.08), inset 1px 0 2px rgba(255, 255, 255, 0.76), 0 10px 28px -10px rgba(0, 84, 58, 0.14)",
};
const crystalInsetStyle = {
  background:
    "linear-gradient(135deg, rgba(255, 255, 255, 0.72) 0%, rgba(232, 248, 239, 0.52) 100%)",
  backdropFilter: "blur(14px) saturate(175%)",
  WebkitBackdropFilter: "blur(14px) saturate(175%)",
  borderColor: "rgba(255, 255, 255, 0.9)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 1), inset 0 -1px 0 rgba(0, 84, 58, 0.06)",
};
const crystalPillStyle = {
  background:
    "linear-gradient(135deg, rgba(255, 255, 255, 0.82) 0%, rgba(255, 255, 255, 0.5) 55%, rgba(226, 248, 236, 0.56) 100%)",
  backdropFilter: "blur(14px) saturate(175%)",
  WebkitBackdropFilter: "blur(14px) saturate(175%)",
  borderColor: "rgba(255, 255, 255, 0.92)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 1), inset 0 -1px 0 rgba(0, 84, 58, 0.08), 0 2px 8px -2px rgba(0, 84, 58, 0.08)",
};
const crystalActivePillStyle = {
  backgroundColor: "#00543A",
  backgroundImage:
    "linear-gradient(135deg, rgba(255, 255, 255, 0.22) 0%, rgba(13, 110, 78, 0.1) 48%, rgba(0, 56, 38, 0.25) 100%)",
  borderColor: "rgba(198, 232, 212, 0.45)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 0.38), inset 0 -1px 0 rgba(0, 33, 20, 0.25), 0 4px 12px -4px rgba(0, 84, 58, 0.32)",
};
const crystalMintIndicatorStyle = {
  background:
    "linear-gradient(135deg, rgba(255, 255, 255, 0.85) 0%, rgba(167, 243, 208, 0.46) 48%, rgba(198, 232, 212, 0.62) 100%)",
  backdropFilter: "blur(12px) saturate(180%)",
  WebkitBackdropFilter: "blur(12px) saturate(180%)",
  borderColor: "rgba(167, 243, 208, 0.92)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 1), inset 0 -1px 0 rgba(0, 84, 58, 0.12), 0 4px 12px -4px rgba(0, 84, 58, 0.16)",
};
const bottomNavSlidePillStyle = {
  background: "linear-gradient(165deg, #0D6E4E 0%, #00543A 100%)",
  borderColor: "rgba(198, 232, 212, 0.32)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 0.28), 0 2px 0 #003322, 0 6px 14px -4px rgba(0, 84, 58, 0.36)",
  overflow: "hidden",
};
const bottomNavSlideSheenStyle = {
  background:
    "linear-gradient(115deg, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0.06) 38%, transparent 56%, rgba(255, 255, 255, 0.18) 100%)",
};
const crystalDropdownMenuStyle = {
  background: "#ffffff",
  borderColor: "rgba(219, 229, 221, 0.95)",
  boxShadow:
    "0 20px 44px -10px rgba(0, 54, 37, 0.28), 0 6px 16px -4px rgba(21, 29, 25, 0.12)",
};
const heroStyle = {
  background: "linear-gradient(155deg, #09684A 0%, #00543A 55%, #00422D 100%)",
  border: "1px solid rgba(198, 232, 212, 0.22)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 0.28), inset 0 -1px 0 rgba(0, 24, 16, 0.25), 0 5px 0 #003322, 0 16px 32px -10px rgba(0, 56, 38, 0.36)",
};
const primaryBtnStyle = {
  backgroundColor: "#00543A",
  background: "linear-gradient(165deg, #0D6E4E 0%, #00543A 100%)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 0.32), 0 3px 0 #003322, 0 10px 18px -6px rgba(0, 84, 58, 0.38)",
};
const LABEL_CLASS =
  "block text-[11px] font-semibold uppercase tracking-wider text-[#00543A]";
const INPUT_CLASS =
  "w-full min-h-[42px] px-4 py-2 border rounded-full text-sm text-[#151D19] placeholder-slate-400 focus:outline-none focus:border-[#00543A] focus:ring-2 focus:ring-[#00543A]/15 font-medium tabular-nums transition-all";
function resolveCatalogInvoiceMode(item) {
  const explicit = String(
    item?.invoiceMode || item?.type || item?.category || "",
  ).toLowerCase();
  if (explicit === "product" || explicit === "produk") return "product";
  if (
    explicit === "project_milestone" ||
    explicit === "project" ||
    explicit === "proyek"
  ) {
    return "project_milestone";
  }
  // Fallback untuk item lama yang terlanjur tersimpan dari Settings sebelum sinkronisasi invoiceMode
  const unit = String(item?.unit || "").toLowerCase();
  if (unit.includes("termin") || unit.includes("milestone")) {
    return "project_milestone";
  }
  if (["pcs", "unit", "box", "lisensi", "buah", "kg", "lusin"].includes(unit)) {
    return "product";
  }
  return "service";
}
function CrystalSelect({
  id,
  value,
  onChange,
  options,
  placeholder = "Pilih...",
  icon: Icon,
  disabled = false,
  ariaLabel,
  compact = false,
}) {
  const [open, setOpen] = useState(false);
  const [hoveredValue, setHoveredValue] = useState(null);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 200 });
  const [pillPos, setPillPos] = useState({ top: 0, height: 0, opacity: 0 });
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const optionRefs = useRef({});
  const selectedOption = options.find((opt) => opt.value === value) || null;
  const activeValue =
    hoveredValue !== null ? hoveredValue : (selectedOption?.value ?? null);
  function updateMenuPosition() {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const width = Math.max(rect.width, 130);
    const maxLeft = Math.max(8, window.innerWidth - width - 8);
    setMenuPos({
      top: rect.bottom + 8,
      left: Math.min(rect.left, maxLeft),
      width,
    });
  }
  useEffect(() => {
    if (!open) return;
    updateMenuPosition();
    function handleOutside(e) {
      if (
        !triggerRef.current?.contains(e.target) &&
        !menuRef.current?.contains(e.target)
      ) {
        setOpen(false);
        setHoveredValue(null);
      }
    }
    function handleEsc(e) {
      if (e.key === "Escape") {
        setOpen(false);
        setHoveredValue(null);
      }
    }
    window.addEventListener("scroll", updateMenuPosition, true);
    window.addEventListener("resize", updateMenuPosition);
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      window.removeEventListener("scroll", updateMenuPosition, true);
      window.removeEventListener("resize", updateMenuPosition);
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const targetEl =
      activeValue !== null ? optionRefs.current[activeValue] : null;
    if (targetEl) {
      setPillPos({
        top: targetEl.offsetTop,
        height: targetEl.offsetHeight,
        opacity: 1,
      });
    } else {
      setPillPos((prev) => ({ ...prev, opacity: 0 }));
    }
  }, [open, activeValue, options.length]);
  const menuPortal =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={menuRef}
            role="listbox"
            onMouseLeave={() => setHoveredValue(null)}
            style={{
              ...crystalDropdownMenuStyle,
              position: "fixed",
              top: `${menuPos.top}px`,
              left: `${menuPos.left}px`,
              width: `${menuPos.width}px`,
              zIndex: 9999,
              isolation: "isolate",
            }}
            className="rounded-[20px] border p-1.5 max-h-60 overflow-y-auto space-y-0.5"
          >
            <div
              aria-hidden="true"
              style={{
                ...crystalMintIndicatorStyle,
                position: "absolute",
                left: "6px",
                right: "6px",
                top: 0,
                height: `${pillPos.height}px`,
                transform: `translateY(${pillPos.top}px)`,
                opacity: pillPos.opacity,
                transition:
                  "transform 240ms cubic-bezier(0.22, 1, 0.36, 1), height 200ms ease, opacity 160ms ease",
                pointerEvents: "none",
                zIndex: 0,
              }}
              className="rounded-full border"
            />
            {options.map((opt) => {
              const isSelected = opt.value === value;
              const isHighlighted = opt.value === activeValue;
              return (
                <button
                  key={opt.value}
                  ref={(el) => {
                    if (el) optionRefs.current[opt.value] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHoveredValue(opt.value)}
                  onFocus={() => setHoveredValue(opt.value)}
                  onClick={(e) => {
                    e.stopPropagation();
                    onChange(opt.value);
                    setHoveredValue(null);
                    setOpen(false);
                  }}
                  className={`relative z-10 w-full rounded-full px-3.5 py-2.5 ${
                    compact ? "text-xs" : "text-sm"
                  } text-left flex items-center justify-between gap-2 transition-colors duration-150 cursor-pointer tabular-nums bg-transparent ${
                    isHighlighted || isSelected
                      ? "text-[#00543A] font-semibold"
                      : "text-[#151D19] font-medium"
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && (
                    <Check
                      className="w-4 h-4 text-[#00543A] shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>,
          document.body,
        )
      : null;
  return (
    <div className="relative">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={(e) => {
          e.stopPropagation();
          if (disabled) return;
          setOpen((prev) => {
            if (!prev) setHoveredValue(null);
            return !prev;
          });
        }}
        style={crystalPillStyle}
        className={`w-full min-h-[42px] ${
          compact ? "px-3 text-xs" : "px-4 text-sm"
        } py-2 border rounded-full text-[#151D19] font-medium flex items-center justify-between gap-2 text-left transition-all cursor-pointer disabled:opacity-60 ${
          open ? "border-[#00543A] ring-2 ring-[#00543A]/15" : ""
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          {Icon && (
            <Icon
              className="w-4 h-4 text-[#00543A] shrink-0"
              aria-hidden="true"
            />
          )}
          <span className="truncate tabular-nums">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#466555] shrink-0 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>
      {menuPortal}
    </div>
  );
}
function addDaysToIso(baseIso, days) {
  const date = new Date(baseIso);
  if (Number.isNaN(date.getTime())) return baseIso;
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}
function normalizeWaPhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}
function calcItemAmount(item) {
  const qty = Math.max(0, Number(item.quantity) || 0);
  const price = Math.max(0, Number(item.unitPrice) || 0);
  const disc = Math.min(100, Math.max(0, Number(item.discountPercent) || 0));
  return Math.round(qty * price * (1 - disc / 100));
}
function getWhatsAppUrl(invoice, tenantName) {
  return (
    buildInvoiceWhatsAppUrl({
      phone: invoice.client.phone,
      clientName: invoice.client.pic || invoice.client.name,
      tenantName,
      invoiceNumber: invoice.invoiceNumber,
      invoiceMode: invoice.invoiceMode,
      status: invoice.status,
      totalAmount: invoice.totalAmount,
      dueDate: invoice.dueDate,
      publicUrl: invoice.publicUrl,
      projectName: invoice.projectName,
      contractTotal: invoice.contractTotal,
      previousBilled: invoice.previousBilled,
      items: invoice.items,
    }) || "#"
  );
}
function createEmptyItem(unit, id) {
  return {
    id,
    title: "",
    description: "",
    quantity: "1",
    unit,
    unitPrice: "",
    discountPercent: "0",
  };
}
let itemSeq = 2;
export function InvoiceForm() {
  const searchParams = useSearchParams();
  const initialClientId = searchParams.get("clientId");
  const [tenantName, setTenantName] = useState("Bisnis Anda");
  const [clients, setClients] = useState([]);
  const [banks, setBanks] = useState([]);
  const [catalogItems, setCatalogItems] = useState([]);
  const [isLoadingMeta, setIsLoadingMeta] = useState(true);
  const [clientMode, setClientMode] = useState("registered");
  const [clientId, setClientId] = useState("");
  const [adhocName, setAdhocName] = useState("");
  const [adhocCompany, setAdhocCompany] = useState("");
  const [adhocEmail, setAdhocEmail] = useState("");
  const [adhocPhone, setAdhocPhone] = useState("");
  const [adhocAddress, setAdhocAddress] = useState("");
  const [invoiceMode, setInvoiceMode] = useState("service");
  const [invoiceNumber, setInvoiceNumber] = useState("INV/2026/12/001");
  const [isRefreshingNumber, setIsRefreshingNumber] = useState(false);
  const [bankAccountId, setBankAccountId] = useState("");
  const [issueDate, setIssueDate] = useState("2026-12-14");
  const [dueDate, setDueDate] = useState("2026-12-28");
  // Khusus mode Proyek / Termin (Master Proyek Berulang)
  const [clientProjects, setClientProjects] = useState([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(false);
  const [projectLoadError, setProjectLoadError] = useState("");
  const [projectReloadKey, setProjectReloadKey] = useState(0);
  const [projectSelectionMode, setProjectSelectionMode] = useState("new"); // "existing" | "new"
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [projectName, setProjectName] = useState("");
  const [contractTotal, setContractTotal] = useState("");
  // Line items terpisah per segmen agar data tidak tercampur saat pindah tab
  const [itemsByMode, setItemsByMode] = useState({
    service: [createEmptyItem("paket", "service-1")],
    product: [createEmptyItem("pcs", "product-1")],
    project_milestone: [createEmptyItem("termin", "project-1")],
  });
  const items = itemsByMode[invoiceMode];
  function updateActiveItems(updater) {
    setItemsByMode((prev) => ({
      ...prev,
      [invoiceMode]:
        typeof updater === "function" ? updater(prev[invoiceMode]) : updater,
    }));
  }
  const [savingCatalogId, setSavingCatalogId] = useState(null);
  // Diskon & Pajak On/Off
  const [discountAmount, setDiscountAmount] = useState("");
  const [taxEnabled, setTaxEnabled] = useState(false);
  const [taxRate, setTaxRate] = useState("11");
  // Status UI
  const [notice, setNotice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [submittedResult, setSubmittedResult] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState("whatsapp");
  const deliveryMethodIndex = ["whatsapp", "email", "link"].indexOf(
    deliveryMethod,
  );
  const [deliveryFeedback, setDeliveryFeedback] = useState(null);
  useEffect(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    let active = true;
    Promise.all([
      AuthApi.me().catch(() => null),
      ClientApi.list().catch(() => []),
      BankApi.list(false).catch(() => []),
      CatalogApi.list().catch(() => []),
      InvoiceApi.nextNumber().catch(() => null),
    ])
      .then(([meRes, clientList, bankList, catalogList, nextNumRes]) => {
        if (!active) return;
        setIssueDate(todayIso);
        setDueDate(addDaysToIso(todayIso, 14));
        if (meRes?.user?.tenantName) {
          setTenantName(meRes.user.tenantName);
        }
        if (nextNumRes?.invoiceNumber) {
          setInvoiceNumber(nextNumRes.invoiceNumber);
        }
        if (Array.isArray(clientList) && clientList.length > 0) {
          setClients(clientList);
          const matched = clientList.some((c) => c.id === initialClientId)
            ? initialClientId
            : clientList[0].id;
          setClientId(matched);
          setClientMode("registered");
        } else {
          setClients([]);
          setClientMode("adhoc");
        }
        if (Array.isArray(bankList) && bankList.length > 0) {
          setBanks(bankList);
          setBankAccountId(bankList[0].id);
        }
        if (Array.isArray(catalogList)) {
          setCatalogItems(catalogList);
        }
      })
      .finally(() => {
        if (active) setIsLoadingMeta(false);
      });
    return () => {
      active = false;
    };
  }, [initialClientId]);
  // Muat daftar proyek milik pelanggan yang sedang dipilih
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      if (clientMode !== "registered" || !clientId) {
        setClientProjects([]);
        setSelectedProjectId("");
        setProjectSelectionMode("new");
        setProjectName("");
        setContractTotal("");
        setProjectLoadError("");
        setIsLoadingProjects(false);
        return;
      }
      setIsLoadingProjects(true);
      setProjectLoadError("");
      setClientProjects([]);
      setSelectedProjectId("");
      setProjectSelectionMode("new");
      setProjectName("");
      setContractTotal("");
      ProjectApi.list(clientId)
        .then((list) => {
          if (!active) return;
          const safeList = Array.isArray(list) ? list : [];
          setClientProjects(safeList);
          if (safeList.length > 0) {
            setProjectSelectionMode("existing");
            setSelectedProjectId(safeList[0].id);
            setProjectName(safeList[0].name);
            setContractTotal(String(safeList[0].contractTotal || ""));
          } else {
            setProjectSelectionMode("new");
            setSelectedProjectId("");
            setProjectName("");
            setContractTotal("");
          }
        })
        .catch(() => {
          if (!active) return;
          setClientProjects([]);
          setProjectSelectionMode("new");
          setSelectedProjectId("");
          setProjectName("");
          setContractTotal("");
          setProjectLoadError("Gagal memuat daftar proyek. Coba muat ulang.");
        })
        .finally(() => {
          if (!active) return;
          setIsLoadingProjects(false);
        });
    });
    return () => {
      active = false;
    };
  }, [clientMode, clientId, projectReloadKey]);
  const activeModeMeta =
    INVOICE_MODES.find((m) => m.id === invoiceMode) || INVOICE_MODES[0];
  const activeModeIndex = Math.max(
    0,
    INVOICE_MODES.findIndex((m) => m.id === invoiceMode),
  );
  const filteredCatalogItems = useMemo(
    () =>
      catalogItems.filter((c) => resolveCatalogInvoiceMode(c) === invoiceMode),
    [catalogItems, invoiceMode],
  );
  const selectedClient = useMemo(() => {
    if (clientMode === "adhoc") {
      return {
        name: adhocCompany.trim() || adhocName.trim() || "Pelanggan Baru",
        pic: adhocName.trim() || "Pelanggan",
        phone: adhocPhone.trim(),
        email: adhocEmail.trim(),
      };
    }
    const found = clients.find((c) => c.id === clientId);
    if (!found) {
      return { name: "Pilih Pelanggan", pic: "-", phone: "", email: "" };
    }
    return {
      name: found.companyName || found.name,
      pic: found.name,
      phone: found.phone,
      email: found.email,
    };
  }, [
    clientMode,
    clients,
    clientId,
    adhocName,
    adhocCompany,
    adhocPhone,
    adhocEmail,
  ]);
  const selectedBankObj = useMemo(
    () => banks.find((b) => b.id === bankAccountId) || null,
    [banks, bankAccountId],
  );
  const selectedProjectObj = useMemo(
    () =>
      projectSelectionMode === "existing"
        ? clientProjects.find((p) => p.id === selectedProjectId) || null
        : null,
    [projectSelectionMode, clientProjects, selectedProjectId],
  );
  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + calcItemAmount(item), 0);
    const discount = Math.min(
      subtotal,
      Math.max(0, Number(discountAmount) || 0),
    );
    const taxableBase = Math.max(0, subtotal - discount);
    const parsedTaxRate = Number(taxRate) || 0;
    const taxAmount = taxEnabled
      ? Math.round(taxableBase * (parsedTaxRate / 100))
      : 0;
    const totalAmount = Math.max(0, taxableBase + taxAmount);
    return {
      subtotal,
      discount,
      taxRate: parsedTaxRate,
      taxAmount,
      totalAmount,
    };
  }, [items, discountAmount, taxEnabled, taxRate]);
  async function handleRefreshInvoiceNumber() {
    setIsRefreshingNumber(true);
    try {
      const res = await InvoiceApi.nextNumber();
      if (res?.invoiceNumber) {
        setInvoiceNumber(res.invoiceNumber);
        setNotice({
          type: "info",
          text: `Nomor invoice diperbarui: ${res.invoiceNumber}`,
        });
      }
    } catch {
      setNotice({
        type: "error",
        text: "Tidak dapat mengambil nomor otomatis baru dari server.",
      });
    } finally {
      setIsRefreshingNumber(false);
    }
  }
  function handleModeChange(newMode) {
    setInvoiceMode(newMode);
  }
  function handleSelectExistingProject(projId) {
    if (projId === "__new__") {
      setProjectSelectionMode("new");
      setSelectedProjectId("");
      setProjectName("");
      setContractTotal("");
      return;
    }
    const found = clientProjects.find((p) => p.id === projId);
    if (!found) return;
    setProjectSelectionMode("existing");
    setSelectedProjectId(found.id);
    setProjectName(found.name);
    setContractTotal(String(found.contractTotal || ""));
  }
  function clearProjectSelection() {
    setClientProjects([]);
    setSelectedProjectId("");
    setProjectSelectionMode("new");
    setProjectName("");
    setContractTotal("");
    setProjectLoadError("");
  }
  function handleItemChange(id, field, value) {
    updateActiveItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    );
  }
  function handleAddItem() {
    itemSeq += 1;
    updateActiveItems((prev) => [
      ...prev,
      createEmptyItem(activeModeMeta.defaultUnit, `${invoiceMode}-${itemSeq}`),
    ]);
  }
  function handleDuplicateItem(item) {
    itemSeq += 1;
    updateActiveItems((prev) => [
      ...prev,
      {
        ...item,
        id: `${invoiceMode}-${itemSeq}`,
      },
    ]);
  }
  function handlePickCatalogItem(catalogId) {
    const picked = filteredCatalogItems.find((c) => c.id === catalogId);
    if (!picked) return;
    // Khusus segmen Proyek: isi Nama Proyek, Nilai Kontrak, & Termin #1 otomatis dari template
    if (invoiceMode === "project_milestone") {
      const totalContract = Number(picked.unitPrice) || 0;
      const terminMatch = String(picked.unit || "").match(/^(\d+)\s*termin/i);
      const terminCount = terminMatch ? Math.max(1, Number(terminMatch[1])) : 1;
      const firstTerminAmount =
        terminCount > 1
          ? Math.round(totalContract / terminCount)
          : totalContract;
      setProjectSelectionMode("new");
      setSelectedProjectId("");
      setProjectName(picked.title);
      setContractTotal(String(totalContract));
      itemSeq += 1;
      const firstRow = {
        id: `${invoiceMode}-${itemSeq}`,
        title:
          terminCount > 1
            ? `Termin 1 dari ${terminCount} — ${picked.title}`
            : picked.title,
        description: picked.description || "",
        quantity: "1",
        unit: "termin",
        unitPrice: String(firstTerminAmount),
        discountPercent: "0",
      };
      updateActiveItems((prev) => {
        if (prev.length === 1 && !prev[0].title.trim() && !prev[0].unitPrice) {
          return [{ ...firstRow, id: prev[0].id }];
        }
        return [firstRow, ...prev];
      });
      setNotice({
        type: "info",
        text: `Template proyek "${picked.title}" (${formatRupiah(totalContract)}) diterapkan. Gunakan tombol Isi cepat jika ingin menyesuaikan porsi DP/termin.`,
      });
      return;
    }
    itemSeq += 1;
    const nextRow = {
      id: `${invoiceMode}-${itemSeq}`,
      title: picked.title,
      description: picked.description || "",
      quantity: "1",
      unit: picked.unit || activeModeMeta.defaultUnit,
      unitPrice: String(picked.unitPrice || 0),
      discountPercent: "0",
    };
    updateActiveItems((prev) => {
      if (prev.length === 1 && !prev[0].title.trim() && !prev[0].unitPrice) {
        return [{ ...nextRow, id: prev[0].id }];
      }
      return [...prev, nextRow];
    });
    setNotice({
      type: "info",
      text: `"${picked.title}" ditambahkan dari katalog ${activeModeMeta.label}.`,
    });
  }
  async function handleSaveToCatalog(item) {
    if (!item.title.trim() || (Number(item.unitPrice) || 0) <= 0) {
      setNotice({
        type: "error",
        text: "Isi nama item dan harga satuan sebelum menyimpan ke katalog.",
      });
      return;
    }
    setSavingCatalogId(item.id);
    try {
      const created = await CatalogApi.create({
        title: item.title.trim(),
        description: item.description.trim() || null,
        invoiceMode,
        unit: item.unit,
        unitPrice: Number(item.unitPrice) || 0,
      });
      setCatalogItems((prev) => [created, ...prev]);
      setNotice({
        type: "info",
        text: `"${created.title}" disimpan ke katalog item.`,
      });
    } catch (error) {
      setNotice({
        type: "error",
        text:
          error instanceof Error ? error.message : "Gagal menyimpan katalog.",
      });
    } finally {
      setSavingCatalogId(null);
    }
  }
  function handleRemoveItem(id) {
    if (items.length <= 1) return;
    updateActiveItems((prev) => prev.filter((item) => item.id !== id));
  }
  function handleApplyMilestonePreset(preset) {
    const totalNum = Number(contractTotal) || 0;
    if (totalNum <= 0) {
      setNotice({
        type: "error",
        text: "Isi Total Nilai Kontrak terlebih dahulu untuk menghitung porsi termin.",
      });
      return;
    }
    if (
      selectedProjectObj &&
      preset.percent === 100 &&
      selectedProjectObj.remainingContract <= 0
    ) {
      setNotice({
        type: "error",
        text: "Nilai kontrak proyek ini sudah seluruhnya ditagihkan.",
      });
      return;
    }
    const calculatedPrice =
      selectedProjectObj && preset.percent === 100
        ? selectedProjectObj.remainingContract
        : Math.round(totalNum * (preset.percent / 100));
    updateActiveItems((prev) => {
      const [first, ...rest] = prev;
      return [
        {
          ...first,
          title: first.title.trim() || preset.title,
          quantity: "1",
          unit: "termin",
          unitPrice: String(calculatedPrice),
          discountPercent: "0",
        },
        ...rest,
      ];
    });
    setNotice({
      type: "info",
      text: `Nilai ${preset.label} (${formatRupiah(calculatedPrice)}) diterapkan ke Termin #1.`,
    });
  }
  function handleResetForm() {
    const todayIso = new Date().toISOString().slice(0, 10);
    itemSeq += 1;
    setIssueDate(todayIso);
    setDueDate(addDaysToIso(todayIso, 14));
    if (clientProjects.length > 0) {
      setProjectSelectionMode("existing");
      setSelectedProjectId(clientProjects[0].id);
      setProjectName(clientProjects[0].name);
      setContractTotal(String(clientProjects[0].contractTotal || ""));
    } else {
      setProjectSelectionMode("new");
      setSelectedProjectId("");
      setProjectName("");
      setContractTotal("");
    }
    updateActiveItems([
      createEmptyItem(activeModeMeta.defaultUnit, `${invoiceMode}-${itemSeq}`),
    ]);
    setDiscountAmount("");
    setTaxEnabled(false);
    setTaxRate("11");
    setAdhocName("");
    setAdhocCompany("");
    setAdhocEmail("");
    setAdhocPhone("");
    setAdhocAddress("");
    setSubmittedResult(null);
    setCopiedLink(false);
    setDeliveryMethod("whatsapp");
    setDeliveryFeedback(null);
    setNotice({ type: "info", text: "Form berhasil dibersihkan." });
    handleRefreshInvoiceNumber();
  }
  async function openWhatsAppDelivery(invoice, popup) {
    if (!popup) {
      throw new Error(
        "Popup WhatsApp diblokir oleh browser. Izinkan pop-up lalu coba lagi.",
      );
    }
    if (invoice.status === "DRAFT") {
      await InvoiceApi.updateStatus(invoice.id, "SENT");
    }
    popup.opener = null;
    popup.location.href = getWhatsAppUrl(invoice, tenantName);
  }
  async function handleSubmit(targetStatus, selectedDeliveryMethod = null) {
    setNotice(null);
    setDeliveryFeedback(null);
    if (!invoiceNumber.trim()) {
      setNotice({ type: "error", text: "Nomor invoice wajib diisi." });
      return;
    }
    if (clientMode === "registered" && !clientId) {
      setNotice({
        type: "error",
        text: "Pilih pelanggan terdaftar terlebih dahulu.",
      });
      return;
    }
    if (
      clientMode === "adhoc" &&
      (!adhocName.trim() || !adhocEmail.trim() || !adhocPhone.trim())
    ) {
      setNotice({
        type: "error",
        text: "Nama kontak, email, dan nomor WhatsApp klien baru wajib diisi.",
      });
      return;
    }
    if (invoiceMode === "project_milestone") {
      if (clientMode === "registered" && isLoadingProjects) {
        setNotice({
          type: "error",
          text: "Tunggu sampai daftar proyek selesai dimuat.",
        });
        return;
      }
      if (clientMode === "registered" && projectLoadError) {
        setNotice({
          type: "error",
          text: "Daftar proyek belum berhasil dimuat. Coba muat ulang dahulu.",
        });
        return;
      }
      if (projectSelectionMode === "existing" && !selectedProjectObj) {
        setNotice({
          type: "error",
          text: "Pilih proyek tersimpan yang valid atau buat proyek baru.",
        });
        return;
      }
      if (!projectName.trim()) {
        setNotice({
          type: "error",
          text: "Nama proyek wajib diisi untuk mode Proyek / Termin.",
        });
        return;
      }
      if ((Number(contractTotal) || 0) <= 0) {
        setNotice({
          type: "error",
          text: "Total Nilai Kontrak proyek wajib diisi lebih dari 0.",
        });
        return;
      }
    }
    const hasInvalidItem = items.some(
      (item) =>
        !item.title.trim() ||
        (Number(item.quantity) || 0) <= 0 ||
        (Number(item.unitPrice) || 0) <= 0,
    );
    if (hasInvalidItem) {
      setNotice({
        type: "error",
        text: "Pastikan setiap item memiliki nama, jumlah (> 0), dan harga satuan (> 0).",
      });
      return;
    }
    if (invoiceMode === "project_milestone") {
      const remainingContract =
        selectedProjectObj?.remainingContract ?? Number(contractTotal);
      if (totals.totalAmount > remainingContract) {
        setNotice({
          type: "error",
          text: `Total invoice melebihi sisa kontrak (${formatRupiah(remainingContract)}).`,
        });
        return;
      }
    }
    const deliveryClient =
      clientMode === "adhoc"
        ? { email: adhocEmail, phone: adhocPhone }
        : selectedClient;
    if (selectedDeliveryMethod === "email" && !deliveryClient.email?.trim()) {
      setNotice({
        type: "error",
        text: "Pelanggan belum memiliki alamat email.",
      });
      return;
    }
    if (
      selectedDeliveryMethod === "whatsapp" &&
      !normalizeWaPhone(deliveryClient.phone)
    ) {
      setNotice({
        type: "error",
        text: "Pelanggan belum memiliki nomor WhatsApp yang valid.",
      });
      return;
    }
    let deliveryWindow = null;
    if (selectedDeliveryMethod === "whatsapp") {
      deliveryWindow = window.open("about:blank", "_blank");
      if (!deliveryWindow) {
        setNotice({
          type: "error",
          text: "Browser memblokir pop-up WhatsApp. Izinkan pop-up lalu coba lagi.",
        });
        return;
      }
    }
    setIsSubmitting(true);
    try {
      let resolvedClientId = clientId;
      let resolvedClientInfo = selectedClient;
      if (clientMode === "adhoc") {
        const createdClient = await ClientApi.create({
          name: adhocName.trim(),
          companyName: adhocCompany.trim() || null,
          email: adhocEmail.trim(),
          phone: adhocPhone.trim(),
          address: adhocAddress.trim() || null,
        });
        setClients((prev) => [createdClient, ...prev]);
        setClientId(createdClient.id);
        setClientMode("registered");
        resolvedClientId = createdClient.id;
        resolvedClientInfo = {
          name: createdClient.companyName || createdClient.name,
          pic: createdClient.name,
          phone: createdClient.phone,
          email: createdClient.email,
        };
      }
      let resolvedProjectId =
        invoiceMode === "project_milestone" &&
        projectSelectionMode === "existing" &&
        selectedProjectId
          ? selectedProjectId
          : null;
      if (invoiceMode === "project_milestone" && !resolvedProjectId) {
        const createdProject = await ProjectApi.create({
          clientId: resolvedClientId,
          name: projectName.trim(),
          contractTotal: Number(contractTotal) || 0,
        });
        resolvedProjectId = createdProject.id;
        setClientProjects((prev) => [createdProject, ...prev]);
        setProjectSelectionMode("existing");
        setSelectedProjectId(createdProject.id);
        setProjectName(createdProject.name);
        setContractTotal(String(createdProject.contractTotal || ""));
      }
      const createdInvoice = await InvoiceApi.create({
        clientId: resolvedClientId,
        bankAccountId: bankAccountId || null,
        projectId: resolvedProjectId,
        invoiceNumber: invoiceNumber.trim(),
        invoiceMode,
        status: selectedDeliveryMethod ? "DRAFT" : targetStatus,
        issueDate,
        dueDate,
        taxEnabled,
        taxRate: taxEnabled ? Number(taxRate) || 0 : 0,
        discountAmount: Number(discountAmount) || 0,
        projectName:
          invoiceMode === "project_milestone" ? projectName.trim() : undefined,
        contractTotal:
          invoiceMode === "project_milestone" && contractTotal
            ? Number(contractTotal)
            : undefined,
        items: items.map((item) => ({
          title: item.title.trim(),
          description: item.description.trim() || undefined,
          quantity: Number(item.quantity) || 1,
          unit: item.unit,
          unitPrice: Number(item.unitPrice) || 0,
          discountPercent: Number(item.discountPercent) || 0,
        })),
      });
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      const publicUrl = `${origin}/i/${createdInvoice.publicToken}`;
      const result = {
        id: createdInvoice.id,
        projectId: resolvedProjectId,
        publicToken: createdInvoice.publicToken,
        status: createdInvoice.status,
        invoiceNumber: createdInvoice.invoiceNumber,
        invoiceMode,
        publicUrl,
        client: resolvedClientInfo,
        totalAmount: Number(createdInvoice.totalAmount) || totals.totalAmount,
        dueDate,
        modeLabel: activeModeMeta.label,
        projectName:
          invoiceMode === "project_milestone" ? projectName.trim() : null,
        contractTotal:
          invoiceMode === "project_milestone"
            ? Number(contractTotal) || 0
            : null,
        previousBilled:
          invoiceMode === "project_milestone"
            ? selectedProjectObj
              ? Number(selectedProjectObj.billedAmount) || 0
              : 0
            : null,
        items: validItems.map((item) => ({
          title: item.title.trim(),
          description: item.description.trim() || null,
          quantity: Number(item.quantity) || 1,
          unit: item.unit,
        })),
      };
      let deliverySucceeded = false;
      if (selectedDeliveryMethod) {
        try {
          if (selectedDeliveryMethod === "email") {
            const response = await InvoiceApi.sendEmail(createdInvoice.id);
            setDeliveryFeedback({ type: "success", text: response.message });
          } else if (selectedDeliveryMethod === "link") {
            await navigator.clipboard.writeText(publicUrl);
            await InvoiceApi.updateStatus(createdInvoice.id, "SENT");
            setCopiedLink(true);
            setTimeout(() => setCopiedLink(false), 2000);
            setDeliveryFeedback({
              type: "success",
              text: "Tautan invoice disalin dan status diubah menjadi Terkirim.",
            });
          } else if (selectedDeliveryMethod === "whatsapp") {
            await openWhatsAppDelivery(result, deliveryWindow);
            setDeliveryFeedback({
              type: "success",
              text: "Invoice dibuka untuk dikirim melalui WhatsApp.",
            });
          }
          deliverySucceeded = true;
        } catch (error) {
          if (deliveryWindow && !deliveryWindow.closed) deliveryWindow.close();
          setDeliveryFeedback({
            type: "error",
            text:
              error instanceof Error
                ? error.message
                : "Invoice tersimpan sebagai draf, tetapi pengiriman gagal.",
          });
        }
      }
      if (resolvedProjectId && deliverySucceeded) {
        try {
          const updatedList = await ProjectApi.list(resolvedClientId);
          setClientProjects(updatedList);
        } catch {
          setProjectLoadError(
            "Gagal memperbarui sisa kontrak. Coba muat ulang.",
          );
          setDeliveryFeedback({
            type: "error",
            text: "Invoice terkirim, tetapi ringkasan proyek gagal diperbarui.",
          });
        }
      }
      setSubmittedResult(
        deliverySucceeded
          ? {
              ...result,
              status: "SENT",
              deliveredVia: selectedDeliveryMethod,
            }
          : result,
      );
    } catch (error) {
      if (deliveryWindow && !deliveryWindow.closed) deliveryWindow.close();
      setNotice({
        type: "error",
        text:
          error instanceof Error ? error.message : "Gagal menyimpan invoice.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }
  async function handleCopyPublicLink() {
    if (!submittedResult?.publicUrl) return;
    try {
      await navigator.clipboard.writeText(submittedResult.publicUrl);
      if (submittedResult.status === "DRAFT") {
        await InvoiceApi.updateStatus(submittedResult.id, "SENT");
        setSubmittedResult((current) =>
          current
            ? { ...current, status: "SENT", deliveredVia: "link" }
            : current,
        );
      }
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
      setDeliveryFeedback({
        type: "success",
        text: "Tautan invoice disalin.",
      });
    } catch (error) {
      setDeliveryFeedback({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Gagal menyalin tautan invoice.",
      });
    }
  }
  async function handleSendEmailAfterCreate() {
    if (!submittedResult?.id) return;
    setIsSendingEmail(true);
    setDeliveryFeedback(null);
    try {
      const res = await InvoiceApi.sendEmail(submittedResult.id);
      setSubmittedResult((current) =>
        current
          ? { ...current, status: "SENT", deliveredVia: "email" }
          : current,
      );
      setDeliveryFeedback({ type: "success", text: res.message });
    } catch (error) {
      setDeliveryFeedback({
        type: "error",
        text: error instanceof Error ? error.message : "Gagal mengirim email.",
      });
    } finally {
      setIsSendingEmail(false);
    }
  }
  async function handleSendWhatsAppAfterCreate() {
    if (!submittedResult?.id) return;
    const popup = window.open("about:blank", "_blank");
    if (!popup) {
      setDeliveryFeedback({
        type: "error",
        text: "Browser memblokir pop-up WhatsApp. Izinkan pop-up lalu coba lagi.",
      });
      return;
    }
    setDeliveryFeedback(null);
    try {
      await openWhatsAppDelivery(submittedResult, popup);
      setSubmittedResult((current) =>
        current
          ? { ...current, status: "SENT", deliveredVia: "whatsapp" }
          : current,
      );
      setDeliveryFeedback({
        type: "success",
        text: "Invoice dibuka untuk dikirim melalui WhatsApp.",
      });
    } catch (error) {
      if (!popup.closed) popup.close();
      setDeliveryFeedback({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Gagal membuka WhatsApp untuk mengirim invoice.",
      });
    }
  }
  const contractTotalNum = Number(contractTotal) || 0;
  const currentInvoiceAmountAlreadyCounted =
    submittedResult?.projectId === selectedProjectId &&
    submittedResult?.status !== "DRAFT";
  const projectedInvoicedAmount =
    (selectedProjectObj?.invoicedAmount || 0) +
    (currentInvoiceAmountAlreadyCounted ? 0 : totals.totalAmount);
  const contractProgressPct =
    contractTotalNum > 0
      ? Math.min(
          100,
          Math.round((projectedInvoicedAmount / contractTotalNum) * 100),
        )
      : 0;
  const isProjectDataUnavailable =
    invoiceMode === "project_milestone" &&
    clientMode === "registered" &&
    (isLoadingProjects || Boolean(projectLoadError));
  if (isLoadingMeta) {
    return <BuatSkeleton />;
  }
  const showProjectStep = invoiceMode === "project_milestone";
  return (
    <div className="flex flex-col w-full gap-4 pb-6">
      {/* Live Invoice Summary Glass Crystal Card */}
      <section
        className="relative rounded-[20px] border p-4 space-y-3.5"
        style={crystalCardStyle}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 space-y-1">
            <h1 className="text-lg font-bold tracking-tight text-[#151D19]">
              Buat Invoice
            </h1>
            <div className="flex items-center gap-1.5">
              <label htmlFor="invoice-number" className="sr-only">
                Nomor Invoice
              </label>
              <input
                id="invoice-number"
                type="text"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                placeholder="INV/2026/12/001"
                className="w-36 border-0 bg-transparent p-0 text-xs font-medium text-[#466555] placeholder-slate-400 tabular-nums focus:outline-none focus:ring-0"
              />
              <button
                type="button"
                onClick={handleRefreshInvoiceNumber}
                disabled={isRefreshingNumber}
                title="Buat nomor invoice otomatis berikutnya"
                className="inline-flex items-center gap-1 rounded-full bg-[#C6E8D4]/70 hover:bg-[#C6E8D4] px-2.5 py-0.5 text-[11px] font-semibold text-[#00543A] cursor-pointer disabled:opacity-60 transition-colors"
              >
                <RefreshCw
                  className={`w-3 h-3 ${isRefreshingNumber ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                <span>Auto</span>
              </button>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={handleResetForm}
              title="Bersihkan form"
              aria-label="Bersihkan form"
              className="w-9 h-9 rounded-full border text-[#00543A] flex items-center justify-center cursor-pointer transition-transform active:translate-y-[1px]"
              style={crystalPillStyle}
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="min-h-[36px] px-3.5 rounded-full border text-[#151D19] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-transform active:translate-y-[1px]"
              style={crystalPillStyle}
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Pratinjau</span>
            </button>
          </div>
        </div>
        <div className="space-y-0.5">
          <span className="block text-[11px] font-medium text-[#466555]">
            Estimasi Total Tagihan
          </span>
          <p className="text-[28px] leading-[34px] font-bold tracking-tight text-[#151D19] tabular-nums">
            {formatRupiah(totals.totalAmount)}
          </p>
        </div>
        <div
          className="rounded-[14px] border p-3 grid grid-cols-2 gap-3"
          style={crystalInsetStyle}
        >
          <div className="min-w-0">
            <span className="block text-[11px] font-medium text-[#466555]">
              Kepada
            </span>
            <p className="text-xs font-bold text-[#151D19] truncate mt-0.5">
              {selectedClient.name}
            </p>
          </div>
          <div className="min-w-0">
            <span className="block text-[11px] font-medium text-[#466555]">
              Jatuh Tempo
            </span>
            <p className="text-xs font-bold text-[#151D19] tabular-nums mt-0.5">
              {dueDate}
            </p>
          </div>
        </div>
      </section>
      {notice && (
        <div
          role="alert"
          className={`rounded-2xl border px-3.5 py-2.5 text-xs font-semibold flex items-center justify-between gap-2 ${
            notice.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-[#BCE8D1] bg-[#ECFDF5] text-[#00543A]"
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            aria-label="Tutup pesan"
            onClick={() => setNotice(null)}
            className="shrink-0 opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
      {/* Pelanggan & Detail Tagihan Card */}
      <section
        className="relative rounded-[20px] border p-4 space-y-3.5"
        style={crystalCardStyle}
      >
        <h2 className="text-sm font-bold text-[#151D19]">Pelanggan</h2>
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label className={LABEL_CLASS} htmlFor="invoice-client">
              TAGIH KEPADA
            </label>
            {clients.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  clearProjectSelection();
                  setClientMode((current) =>
                    current === "registered" ? "adhoc" : "registered",
                  );
                }}
                className="px-3 py-1 rounded-full border text-[11px] font-bold text-[#151D19] cursor-pointer transition-transform active:translate-y-[1px]"
                style={crystalPillStyle}
              >
                {clientMode === "registered"
                  ? "+ Pelanggan baru"
                  : "Pilih pelanggan"}
              </button>
            )}
          </div>
          {/* Pelanggan Terdaftar vs Klien Baru Ad-hoc */}
          {clientMode === "registered" && clients.length > 0 ? (
            <div className="space-y-2">
              <CrystalSelect
                id="invoice-client"
                icon={Users}
                value={clientId}
                disabled={isLoadingMeta}
                onChange={(val) => {
                  if (val === "__adhoc__") {
                    clearProjectSelection();
                    setClientMode("adhoc");
                  } else {
                    clearProjectSelection();
                    setClientId(val);
                  }
                }}
                options={[
                  ...clients.map((c) => ({
                    value: c.id,
                    label: c.companyName
                      ? `${c.companyName} (${c.name})`
                      : c.name,
                  })),
                  { value: "__adhoc__", label: "Pelanggan ad-hoc" },
                ]}
              />
              <div
                className="rounded-full border px-4 py-2 text-[11px] text-[#466555] flex items-center justify-between gap-2"
                style={crystalPillStyle}
              >
                <span className="shrink-0">
                  PIC:{" "}
                  <strong className="text-[#151D19]">
                    {selectedClient.pic}
                  </strong>
                </span>
                <span className="truncate text-right tabular-nums">
                  {selectedClient.email || "-"} · {selectedClient.phone || "-"}
                </span>
              </div>
            </div>
          ) : (
            <div
              className="rounded-2xl border p-3 space-y-2.5"
              style={crystalInsetStyle}
            >
              <input
                id="adhoc-client-name"
                type="text"
                value={adhocName}
                onChange={(e) => setAdhocName(e.target.value)}
                placeholder="Nama Kontak / PIC *"
                style={crystalPillStyle}
                className={INPUT_CLASS}
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="email"
                  value={adhocEmail}
                  onChange={(e) => setAdhocEmail(e.target.value)}
                  placeholder="Email Klien *"
                  style={crystalPillStyle}
                  className={`${INPUT_CLASS} text-xs`}
                />
                <input
                  type="tel"
                  value={adhocPhone}
                  onChange={(e) => setAdhocPhone(e.target.value)}
                  placeholder="WhatsApp (0812...) *"
                  style={crystalPillStyle}
                  className={`${INPUT_CLASS} text-xs`}
                />
              </div>
              <input
                type="text"
                value={adhocCompany}
                onChange={(e) => setAdhocCompany(e.target.value)}
                placeholder="Nama Perusahaan / Bisnis (Opsional)"
                style={crystalPillStyle}
                className={`${INPUT_CLASS} text-xs`}
              />
              <input
                type="text"
                value={adhocAddress}
                onChange={(e) => setAdhocAddress(e.target.value)}
                placeholder="Alamat Penagihan (Opsional)"
                style={crystalPillStyle}
                className={`${INPUT_CLASS} text-xs`}
              />
            </div>
          )}
        </div>
        <div className="space-y-3 pt-1">
          <h3 className="text-sm font-bold text-[#151D19]">Detail Tagihan</h3>
          {/* Tanggal Terbit & Jatuh Tempo */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label className={LABEL_CLASS} htmlFor="issue-date">
                TANGGAL TERBIT
              </label>
              <div className="relative">
                <Calendar
                  className="w-3.5 h-3.5 text-[#00543A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10"
                  aria-hidden="true"
                />
                <input
                  id="issue-date"
                  type="date"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  style={crystalPillStyle}
                  className={`${INPUT_CLASS} pl-9 text-xs`}
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className={LABEL_CLASS} htmlFor="due-date">
                JATUH TEMPO
              </label>
              <div className="relative">
                <Calendar
                  className="w-3.5 h-3.5 text-[#00543A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10"
                  aria-hidden="true"
                />
                <input
                  id="due-date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  style={crystalPillStyle}
                  className={`${INPUT_CLASS} pl-9 text-xs`}
                />
              </div>
            </div>
          </div>
          {/* Inline Tempo Selector */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-medium text-[#466555] mr-1">
              Tempo:
            </span>
            {TEMPO_PRESETS.map((preset) => {
              const targetDate = addDaysToIso(issueDate, preset.days);
              const active = dueDate === targetDate;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setDueDate(targetDate)}
                  style={active ? crystalActivePillStyle : crystalPillStyle}
                  className={`py-1 px-3 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                    active ? "text-white" : "text-[#151D19] hover:opacity-90"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
          {/* Rekening Tujuan Pembayaran */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className={LABEL_CLASS} htmlFor="bank-account">
                REKENING TUJUAN PEMBAYARAN
              </label>
              <Link
                href="/settings/bank"
                className="text-[11px] font-bold text-[#00543A] hover:underline"
              >
                Atur Rekening
              </Link>
            </div>
            {banks.length > 0 ? (
              <div className="space-y-1.5">
                <CrystalSelect
                  id="bank-account"
                  icon={Landmark}
                  value={bankAccountId}
                  onChange={(val) => setBankAccountId(val)}
                  options={[
                    ...banks.map((bank) => ({
                      value: bank.id,
                      label: `${bank.bankName} · ${bank.accountNumber} (${bank.accountHolder})`,
                    })),
                    { value: "", label: "Tanpa Rekening (Tunai / Lainnya)" },
                  ]}
                />
                {selectedBankObj?.qrisImageUrl && (
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#00543A] bg-[#ECFDF5] border border-[#BCE8D1] rounded-full px-2.5 py-0.5">
                    <QrCode className="w-3 h-3" aria-hidden="true" />
                    <span>QRIS Statis tersedia pada rekening ini</span>
                  </p>
                )}
              </div>
            ) : (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/80 px-3 py-2.5 text-xs text-amber-900 flex items-center justify-between gap-2">
                <span>Belum ada rekening bank aktif.</span>
                <Link
                  href="/settings/bank"
                  className="font-bold underline shrink-0"
                >
                  Tambah Rekening
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
      {/* Item Tagihan, Diskon & Pajak Card */}
      <section
        className="relative rounded-[20px] border p-4 space-y-3.5"
        style={crystalCardStyle}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#151D19]">
            {activeModeMeta.sectionTitle}{" "}
            <span className="text-[#00543A] tabular-nums">
              ({items.length})
            </span>
          </h2>
          <button
            type="button"
            onClick={handleAddItem}
            style={crystalPillStyle}
            className="px-3 py-1 rounded-full border text-[#00543A] text-[11px] font-bold flex items-center gap-1 transition-transform active:translate-y-[1px] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{activeModeMeta.addButtonLabel}</span>
          </button>
        </div>
        {/* Mode Segmented Control with Bottom Nav 3D Emerald Sliding Pill */}
        <div
          role="tablist"
          aria-label="Mode invoice"
          style={crystalInsetStyle}
          className="relative grid grid-cols-3 gap-1 rounded-full border p-1"
        >
          <div
            aria-hidden="true"
            style={{
              ...bottomNavSlidePillStyle,
              position: "absolute",
              top: "4px",
              bottom: "4px",
              left: "4px",
              width: "calc((100% - 8px) / 3)",
              transform: `translateX(${activeModeIndex * 100}%)`,
              transition: "transform 260ms cubic-bezier(0.25, 1, 0.5, 1)",
              pointerEvents: "none",
              zIndex: 0,
            }}
            className="rounded-full border"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={bottomNavSlideSheenStyle}
            />
          </div>
          {INVOICE_MODES.map((mode) => {
            const Icon = mode.icon;
            const active = invoiceMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleModeChange(mode.id)}
                className={`relative z-10 min-h-[38px] px-2 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors duration-200 cursor-pointer ${
                  active
                    ? "text-white font-bold"
                    : "text-[#151D19] hover:text-[#00543A]"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {mode.id === "project_milestone" ? "Proyek" : mode.label}
                </span>
              </button>
            );
          })}
        </div>
        {/* Sub-panel Detail Proyek & Nilai Kontrak (hanya tampil di segmen Proyek) */}
        {showProjectStep && (
          <div
            className="rounded-[16px] border p-3.5 space-y-3"
            style={crystalInsetStyle}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#00543A]">
                Detail Proyek &amp; Nilai Kontrak
              </h3>
              {contractTotalNum > 0 && (
                <span
                  style={crystalActivePillStyle}
                  className="inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-bold text-white tabular-nums shrink-0"
                >
                  Setelah invoice: {contractProgressPct}%
                </span>
              )}
            </div>
            {clientMode === "registered" && projectLoadError && (
              <div
                role="alert"
                className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
              >
                <span>{projectLoadError}</span>
                <button
                  type="button"
                  onClick={() => setProjectReloadKey((key) => key + 1)}
                  className="shrink-0 font-bold underline cursor-pointer"
                >
                  Coba lagi
                </button>
              </div>
            )}
            {clientMode === "registered" && isLoadingProjects ? (
              <div
                style={crystalPillStyle}
                className="rounded-2xl border px-4 py-3 text-xs font-medium text-[#466555]"
              >
                Memuat daftar proyek pelanggan...
              </div>
            ) : clientMode === "registered" &&
              clientProjects.length > 0 &&
              projectSelectionMode === "existing" ? (
              /* KONDISI 1: Pelanggan sudah punya proyek terdaftar -> tampilkan dropdown & ringkasan hanya jika sudah ada tagihan */
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className={LABEL_CLASS} htmlFor="project-select">
                    PROYEK PELANGGAN ({clientProjects.length})
                  </label>
                  <button
                    type="button"
                    onClick={() => handleSelectExistingProject("__new__")}
                    className="text-[11px] font-bold text-[#00543A] hover:underline cursor-pointer"
                  >
                    + Proyek baru
                  </button>
                </div>
                <CrystalSelect
                  id="project-select"
                  icon={FolderKanban}
                  value={selectedProjectId}
                  disabled={isLoadingProjects}
                  onChange={(val) => handleSelectExistingProject(val)}
                  options={[
                    ...clientProjects.map((proj) => ({
                      value: proj.id,
                      label: `${proj.name} — Kontrak ${formatRupiah(proj.contractTotal)}`,
                    })),
                    { value: "__new__", label: "+ Buat Proyek Baru" },
                  ]}
                />
                {selectedProjectObj &&
                  (Number(selectedProjectObj.invoicedAmount) || 0) > 0 && (
                    <div className="rounded-2xl border border-[#DBE5DD]/80 bg-[#DCFCE7]/50 px-4 py-2.5 flex flex-col gap-0.5 text-xs tabular-nums">
                      <span className="text-[#151D19]">
                        Sudah ditagihkan:{" "}
                        <strong>
                          {formatRupiah(selectedProjectObj.invoicedAmount)}
                        </strong>
                      </span>
                      <span className="text-[#00543A]">
                        Sisa kontrak:{" "}
                        <strong>
                          {formatRupiah(selectedProjectObj.remainingContract)}
                        </strong>
                      </span>
                    </div>
                  )}
              </div>
            ) : (
              /* KONDISI 2: Dropdown kosong / proyek tidak ditemukan / user klik "+ Proyek baru" */
              <div className="space-y-3">
                {clientMode === "registered" && clientProjects.length > 0 && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#466555]">
                      Membuat proyek baru
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleSelectExistingProject(clientProjects[0].id)
                      }
                      className="text-[11px] font-bold text-[#00543A] hover:underline cursor-pointer"
                    >
                      Pilih proyek tersimpan ({clientProjects.length})
                    </button>
                  </div>
                )}
                <div className="space-y-1">
                  <label className={LABEL_CLASS} htmlFor="project-name">
                    NAMA PROYEK / PEKERJAAN{" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="project-name"
                    type="text"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="Sistem ERP"
                    style={crystalPillStyle}
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="space-y-1">
                  <label className={LABEL_CLASS} htmlFor="contract-total">
                    TOTAL NILAI KONTRAK <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-xs font-bold text-[#00543A] pointer-events-none z-10">
                      Rp
                    </span>
                    <input
                      id="contract-total"
                      type="number"
                      min="0"
                      value={contractTotal}
                      onChange={(e) => setContractTotal(e.target.value)}
                      placeholder="50000000"
                      style={crystalPillStyle}
                      className={`${INPUT_CLASS} pl-10`}
                    />
                  </div>
                </div>
              </div>
            )}
            {contractTotalNum > 0 && (
              <>
                <div className="w-full h-1.5 rounded-full bg-[#DBE5DD] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0D6E4E] to-[#00543A] transition-all duration-300"
                    style={{ width: `${contractProgressPct}%` }}
                  />
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-medium text-[#466555] mr-1">
                    Isi cepat:
                  </span>
                  {MILESTONE_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => handleApplyMilestonePreset(preset)}
                      style={crystalPillStyle}
                      className="py-1 px-3 rounded-full border text-[11px] font-semibold text-[#151D19] hover:border-[#00543A] transition-colors cursor-pointer truncate"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
        {filteredCatalogItems.length > 0 ? (
          <CrystalSelect
            icon={BookOpen}
            value=""
            placeholder={`${activeModeMeta.catalogPlaceholder} (${filteredCatalogItems.length})`}
            ariaLabel={`Pilih ${activeModeMeta.rowLabel.toLowerCase()} dari katalog`}
            compact
            onChange={(val) => {
              if (val) handlePickCatalogItem(val);
            }}
            options={filteredCatalogItems.map((c) => ({
              value: c.id,
              label: `${c.title} — ${formatRupiah(c.unitPrice)}/${c.unit}`,
            }))}
          />
        ) : (
          <div
            style={crystalInsetStyle}
            className="rounded-full border px-3.5 py-2 text-[11px] text-[#505E56] flex items-center justify-between gap-2"
          >
            <span>{activeModeMeta.emptyCatalogText}</span>
            <Link
              href="/settings"
              className="font-bold text-[#00543A] hover:underline shrink-0"
            >
              Kelola di Pengaturan
            </Link>
          </div>
        )}
        {/* Daftar Item */}
        <div className="space-y-3">
          {items.map((item, idx) => {
            const lineTotal = calcItemAmount(item);
            const isSavingCatalog = savingCatalogId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-[16px] border p-3.5 space-y-2.5"
                style={crystalInsetStyle}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#151D19]">
                    {activeModeMeta.rowLabel} #{idx + 1}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-[#00543A] tabular-nums mr-1">
                      {formatRupiah(lineTotal)}
                    </span>
                    <button
                      type="button"
                      disabled={isSavingCatalog}
                      title={`Simpan ${activeModeMeta.rowLabel.toLowerCase()} ke katalog`}
                      aria-label={`Simpan ${activeModeMeta.rowLabel.toLowerCase()} ${idx + 1} ke katalog`}
                      onClick={() => handleSaveToCatalog(item)}
                      className="w-8 h-8 rounded-full bg-[#DCFCE7] text-[#00543A] hover:bg-[#C6E8D4] flex items-center justify-center cursor-pointer disabled:opacity-50"
                    >
                      <BookmarkPlus
                        className="w-3.5 h-3.5"
                        aria-hidden="true"
                      />
                    </button>
                    <button
                      type="button"
                      title={`Duplikat baris ${activeModeMeta.rowLabel.toLowerCase()}`}
                      aria-label={`Duplikat ${activeModeMeta.rowLabel.toLowerCase()} ${idx + 1}`}
                      onClick={() => handleDuplicateItem(item)}
                      style={crystalPillStyle}
                      className="w-8 h-8 rounded-full border text-[#466555] hover:text-[#151D19] flex items-center justify-center cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    {items.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Hapus ${activeModeMeta.rowLabel.toLowerCase()} ${idx + 1}`}
                        onClick={() => handleRemoveItem(item.id)}
                        className="w-8 h-8 rounded-full bg-rose-50 text-rose-600 hover:bg-rose-100 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
                <div>
                  <span className="text-[11px] font-medium text-[#466555] block mb-1">
                    {activeModeMeta.titleLabel}
                  </span>
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) =>
                      handleItemChange(item.id, "title", e.target.value)
                    }
                    placeholder={activeModeMeta.titlePlaceholder}
                    aria-label={`${activeModeMeta.titleLabel} ${idx + 1}`}
                    style={crystalPillStyle}
                    className={INPUT_CLASS}
                  />
                </div>
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) =>
                    handleItemChange(item.id, "description", e.target.value)
                  }
                  placeholder={activeModeMeta.descPlaceholder}
                  aria-label={`Deskripsi ${activeModeMeta.rowLabel.toLowerCase()} ${idx + 1}`}
                  style={crystalPillStyle}
                  className={`${INPUT_CLASS} min-h-[38px] text-xs`}
                />
                <div
                  className={`grid gap-2 ${
                    activeModeMeta.showDiscount ? "grid-cols-3" : "grid-cols-2"
                  }`}
                >
                  <div>
                    <span className="text-[11px] font-medium text-[#466555] block mb-1">
                      {activeModeMeta.qtyLabel}
                    </span>
                    <input
                      type="number"
                      min="0.01"
                      step="any"
                      value={item.quantity}
                      onChange={(e) =>
                        handleItemChange(item.id, "quantity", e.target.value)
                      }
                      style={crystalPillStyle}
                      className={`${INPUT_CLASS} px-3 text-xs`}
                    />
                  </div>
                  <div>
                    <span className="text-[11px] font-medium text-[#466555] block mb-1">
                      Satuan
                    </span>
                    <CrystalSelect
                      value={item.unit}
                      compact
                      ariaLabel={`Satuan ${activeModeMeta.rowLabel.toLowerCase()} ${idx + 1}`}
                      onChange={(val) => handleItemChange(item.id, "unit", val)}
                      options={(item.unit &&
                      !activeModeMeta.unitOptions.includes(item.unit)
                        ? [item.unit, ...activeModeMeta.unitOptions]
                        : activeModeMeta.unitOptions
                      ).map((unit) => ({
                        value: unit,
                        label: unit,
                      }))}
                    />
                  </div>
                  {activeModeMeta.showDiscount && (
                    <div>
                      <span className="text-[11px] font-medium text-[#466555] block mb-1">
                        Diskon (%)
                      </span>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={item.discountPercent}
                        onChange={(e) =>
                          handleItemChange(
                            item.id,
                            "discountPercent",
                            e.target.value,
                          )
                        }
                        style={crystalPillStyle}
                        className={`${INPUT_CLASS} px-3 text-xs`}
                      />
                    </div>
                  )}
                </div>
                <div>
                  <span className="text-[11px] font-medium text-[#466555] block mb-1">
                    {activeModeMeta.priceLabel}
                  </span>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-xs font-bold text-[#00543A] pointer-events-none z-10">
                      Rp
                    </span>
                    <input
                      type="number"
                      min="0"
                      value={item.unitPrice}
                      onChange={(e) =>
                        handleItemChange(item.id, "unitPrice", e.target.value)
                      }
                      placeholder={activeModeMeta.pricePlaceholder}
                      style={crystalPillStyle}
                      className={`${INPUT_CLASS} pl-10`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {/* Integrated Diskon, Pajak & Ringkasan Total (Flat Hairline-Divided) */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between gap-2">
            <label
              className="text-xs font-bold text-[#151D19]"
              htmlFor="invoice-discount"
            >
              Diskon Tambahan
            </label>
            <div className="relative w-40">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-[11px] font-bold text-[#00543A] pointer-events-none z-10">
                Rp
              </span>
              <input
                id="invoice-discount"
                type="number"
                min="0"
                value={discountAmount}
                onChange={(e) => setDiscountAmount(e.target.value)}
                placeholder="0"
                style={crystalPillStyle}
                className="w-full min-h-[36px] pl-9 pr-3.5 py-1 border rounded-full text-xs font-semibold text-right text-[#151D19] tabular-nums focus:outline-none focus:border-[#00543A]"
              />
            </div>
          </div>
          <div className="pt-3 border-t border-[#DBE5DD]/70 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#151D19]">
                  Pajak Otomatis (PPN / PPh)
                </p>
                <p className="text-[11px] text-[#466555]">
                  Hitung pajak otomatis sesuai tarif yang dipilih
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={taxEnabled}
                aria-label="Aktifkan Pajak"
                onClick={() => setTaxEnabled((prev) => !prev)}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  taxEnabled ? "bg-[#00543A]" : "bg-[#DBE5DD]"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                    taxEnabled ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
            {taxEnabled && (
              <div
                className="space-y-2 rounded-2xl border p-2.5"
                style={crystalInsetStyle}
              >
                <div className="flex flex-wrap gap-1.5">
                  {TAX_PRESETS.map((preset) => {
                    const active = Number(taxRate) === preset.rate;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setTaxRate(String(preset.rate))}
                        style={
                          active ? crystalActivePillStyle : crystalPillStyle
                        }
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                          active
                            ? "text-white"
                            : "text-[#466555] hover:opacity-90"
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
                <div className="relative">
                  <Percent
                    className="w-3.5 h-3.5 text-[#466555] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10"
                    aria-hidden="true"
                  />
                  <input
                    type="number"
                    step="0.1"
                    value={taxRate}
                    onChange={(e) => setTaxRate(e.target.value)}
                    aria-label="Tarif pajak kustom (%)"
                    style={crystalPillStyle}
                    className={`${INPUT_CLASS} pl-9 text-xs`}
                  />
                </div>
              </div>
            )}
          </div>
          <div className="space-y-1.5 border-t border-[#DBE5DD]/70 pt-3 text-xs">
            <div className="flex justify-between text-[#466555]">
              <span>Subtotal</span>
              <span className="font-semibold text-[#151D19] tabular-nums">
                {formatRupiah(totals.subtotal)}
              </span>
            </div>
            {totals.discount > 0 && (
              <div className="flex justify-between text-rose-600">
                <span>Diskon</span>
                <span className="font-semibold tabular-nums">
                  − {formatRupiah(totals.discount)}
                </span>
              </div>
            )}
            {taxEnabled && (
              <div className="flex justify-between text-[#466555]">
                <span>Pajak ({totals.taxRate}%)</span>
                <span className="font-semibold text-[#151D19] tabular-nums">
                  {totals.taxAmount < 0 ? "− " : "+ "}
                  {formatRupiah(Math.abs(totals.taxAmount))}
                </span>
              </div>
            )}
            <div className="flex justify-between items-center pt-1.5 text-sm font-bold text-[#151D19]">
              <span>Total Tagihan</span>
              <span className="text-[#00543A] text-base tabular-nums">
                {formatRupiah(totals.totalAmount)}
              </span>
            </div>
          </div>
        </div>
      </section>
      {/* Kirim Invoice Melalui Card */}
      <section
        className="relative rounded-[20px] border p-4 space-y-3.5"
        style={crystalCardStyle}
      >
        <div>
          <h2 className="text-sm font-bold text-[#151D19]">
            Kirim Invoice Melalui
          </h2>
          <p className="text-[11px] text-[#466555] mt-0.5">
            Pilih cara mengirim tagihan kepada pelanggan.
          </p>
        </div>
        <div
          role="group"
          aria-label="Pilih kanal pengiriman"
          className="relative grid grid-cols-3 gap-1 rounded-full border p-1"
          style={crystalInsetStyle}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1 left-1 top-1 z-0 rounded-full border"
            style={{
              ...bottomNavSlidePillStyle,
              width: "calc((100% - 16px) / 3)",
              transform: `translateX(calc(${
                deliveryMethodIndex * 100
              }% + ${deliveryMethodIndex * 4}px))`,
              transition: "transform 260ms cubic-bezier(0.25, 1, 0.5, 1)",
            }}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={bottomNavSlideSheenStyle}
            />
          </div>
          {[
            { id: "whatsapp", label: "WhatsApp", Icon: MessageCircle },
            { id: "email", label: "Email", Icon: Mail },
            { id: "link", label: "Tautan", Icon: Link2 },
          ].map(({ id, label, Icon }) => {
            const active = deliveryMethod === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setDeliveryMethod(id)}
                className={`relative z-10 min-h-[42px] rounded-full px-2 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors duration-200 cursor-pointer ${
                  active ? "text-white" : "text-[#151D19] hover:text-[#00543A]"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
        <div className="px-1 text-xs flex items-center justify-between gap-2">
          <span className="font-semibold text-[#466555] shrink-0">
            {deliveryMethod === "whatsapp"
              ? "Tujuan WhatsApp"
              : deliveryMethod === "email"
                ? "Tujuan Email"
                : "Tautan Klien"}
          </span>
          <span className="text-[11px] font-medium text-[#151D19] tabular-nums truncate">
            {deliveryMethod === "whatsapp"
              ? (clientMode === "adhoc" ? adhocPhone : selectedClient.phone) ||
                "Belum diisi"
              : deliveryMethod === "email"
                ? (clientMode === "adhoc"
                    ? adhocEmail
                    : selectedClient.email) || "Belum diisi"
                : "Dibuat setelah tersimpan"}
          </span>
        </div>
        <div className="grid grid-cols-5 gap-2">
          <button
            type="button"
            disabled={isSubmitting || isProjectDataUnavailable}
            onClick={() => handleSubmit("DRAFT")}
            style={crystalPillStyle}
            className="col-span-2 min-h-[46px] px-3 rounded-full border text-[#151D19] text-xs font-bold flex items-center justify-center gap-1.5 transition-transform active:translate-y-[1px] cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4 text-[#00543A]" aria-hidden="true" />
            <span>Simpan Draf</span>
          </button>
          <button
            type="button"
            disabled={isSubmitting || isProjectDataUnavailable}
            onClick={() => handleSubmit("SENT", deliveryMethod)}
            className="col-span-3 min-h-[46px] rounded-full border border-emerald-200/30 text-white text-xs sm:text-sm font-bold transition-transform active:translate-y-[1px] flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            style={primaryBtnStyle}
          >
            {deliveryMethod === "whatsapp" ? (
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
            ) : deliveryMethod === "email" ? (
              <Mail className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Link2 className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {isSubmitting
                ? "Memproses..."
                : deliveryMethod === "whatsapp"
                  ? "Kirim via WhatsApp"
                  : deliveryMethod === "email"
                    ? "Kirim Email"
                    : "Salin Tautan"}
            </span>
          </button>
        </div>
      </section>
      {/* Modal Pratinjau atau Konfirmasi Terbit */}
      {(previewOpen || submittedResult) && (
        <div
          className="fixed inset-0 z-[60] bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          role="dialog"
          aria-modal="true"
          onClick={() => {
            setPreviewOpen(false);
            setSubmittedResult(null);
          }}
        >
          <div
            className="w-full max-w-[448px] bg-white rounded-[26px] border border-white/95 p-5 shadow-[0_24px_60px_-12px_rgba(0,84,58,0.32)] max-h-[84vh] overflow-y-auto space-y-4 animate-nav-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[#151D19]">
                  {submittedResult
                    ? submittedResult.status === "DRAFT"
                      ? "Draf Invoice Disimpan"
                      : "Invoice Berhasil Diterbitkan"
                    : "Pratinjau Invoice"}
                </h3>
                <p className="text-[11px] text-[#466555]">
                  {submittedResult
                    ? submittedResult.deliveredVia
                      ? `Pengiriman diproses via ${
                          submittedResult.deliveredVia === "whatsapp"
                            ? "WhatsApp"
                            : submittedResult.deliveredVia === "email"
                              ? "Email"
                              : "tautan"
                        }`
                      : "Siap dibagikan ke klien Anda"
                    : `${tenantName} · Mode ${activeModeMeta.label}`}
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup modal"
                onClick={() => {
                  setPreviewOpen(false);
                  setSubmittedResult(null);
                }}
                style={crystalPillStyle}
                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-full border text-[#466555] hover:text-[#151D19] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            {submittedResult ? (
              <div className="space-y-3">
                <div className="rounded-2xl bg-[#ECFDF5] border border-[#BCE8D1] p-4 flex items-start gap-3">
                  <CheckCircle2
                    className="w-5 h-5 text-[#00543A] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="text-xs text-[#151D19] space-y-1">
                    <p className="font-bold text-[#00543A] tabular-nums">
                      {submittedResult.invoiceNumber} (
                      {submittedResult.modeLabel})
                    </p>
                    <p>
                      Ditagihkan kepada{" "}
                      <strong>{submittedResult.client.name}</strong> senilai{" "}
                      <strong className="tabular-nums">
                        {formatRupiah(submittedResult.totalAmount)}
                      </strong>
                      .
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleCopyPublicLink}
                    className="min-h-[42px] rounded-full border text-xs font-semibold text-[#151D19] flex items-center justify-center gap-1.5 cursor-pointer transition-transform active:translate-y-[1px]"
                    style={crystalPillStyle}
                  >
                    {copiedLink ? (
                      <Check className="w-4 h-4 text-[#00543A]" />
                    ) : (
                      <Copy className="w-4 h-4 text-[#466555]" />
                    )}
                    <span>
                      {copiedLink ? "Tautan Disalin" : "Salin Tautan"}
                    </span>
                  </button>
                  <Link
                    href={`/i/${submittedResult.publicToken}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[42px] rounded-full border text-xs font-semibold text-[#00543A] flex items-center justify-center gap-1.5 transition-transform active:translate-y-[1px]"
                    style={crystalPillStyle}
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Portal Klien</span>
                  </Link>
                </div>
                {submittedResult.client.email &&
                  submittedResult.deliveredVia !== "email" && (
                    <button
                      type="button"
                      disabled={isSendingEmail}
                      onClick={handleSendEmailAfterCreate}
                      className="w-full min-h-[44px] rounded-full text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition-transform active:translate-y-[1px]"
                      style={primaryBtnStyle}
                    >
                      <Mail className="w-4 h-4" />
                      <span>
                        {isSendingEmail ? "Mengirim..." : "Kirim Email + PDF"}
                      </span>
                    </button>
                  )}
                {deliveryFeedback && (
                  <p
                    role={
                      deliveryFeedback.type === "success" ? "status" : "alert"
                    }
                    className={`text-xs rounded-xl px-3 py-2 border ${
                      deliveryFeedback.type === "success"
                        ? "bg-[#ECFDF5] border-[#BCE8D1] text-[#00543A]"
                        : "bg-rose-50 border-rose-200 text-rose-700"
                    }`}
                  >
                    {deliveryFeedback.text}
                  </p>
                )}
                <div className="flex items-center gap-2 pt-1">
                  {normalizeWaPhone(submittedResult.client.phone) &&
                    submittedResult.deliveredVia !== "whatsapp" && (
                      <button
                        type="button"
                        onClick={handleSendWhatsAppAfterCreate}
                        className="min-h-[44px] flex-1 rounded-full bg-[#25d366] hover:opacity-95 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        <span>Kirim WhatsApp</span>
                      </button>
                    )}
                  <Link
                    href={`/invoices/${submittedResult.id}`}
                    className="min-h-[44px] px-4 rounded-full border text-[#151D19] text-xs font-bold flex items-center justify-center"
                    style={crystalPillStyle}
                  >
                    Detail
                  </Link>
                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="min-h-[44px] px-4 rounded-full border border-[#DBE5DD] bg-[#E5F2EA] text-[#00543A] hover:bg-[#D1FAE5] text-xs font-bold cursor-pointer"
                  >
                    Buat Lagi
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3.5 text-xs">
                <div
                  className="rounded-2xl p-3.5 text-white flex items-start justify-between gap-3"
                  style={heroStyle}
                >
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase tracking-wider text-emerald-100/80 font-semibold block">
                      Nomor Tagihan
                    </span>
                    <p className="text-sm font-bold text-white tabular-nums truncate mt-0.5">
                      {invoiceNumber || "INV/DRAFT"}
                    </p>
                    <p className="text-[11px] text-emerald-100/85 tabular-nums mt-0.5">
                      Terbit {issueDate} · Tempo {dueDate}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-white/15 border border-white/25 text-[10px] font-bold shrink-0">
                    {activeModeMeta.label}
                  </span>
                </div>
                <div className="rounded-2xl border border-[#DBE5DD] bg-[#F7FAF5] p-3 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-[#466555] block">
                      Ditagihkan Kepada
                    </span>
                    <p className="text-xs font-bold text-[#151D19] truncate mt-0.5">
                      {selectedClient.name}
                    </p>
                    <p className="text-[11px] text-[#466555] truncate tabular-nums">
                      PIC: {selectedClient.pic}
                      {selectedClient.phone ? ` · ${selectedClient.phone}` : ""}
                    </p>
                  </div>
                  {invoiceMode === "project_milestone" && projectName && (
                    <span className="px-2 py-0.5 rounded-full bg-[#E5F2EA] text-[#00543A] text-[10px] font-bold shrink-0 max-w-[45%] truncate">
                      {projectName}
                    </span>
                  )}
                </div>
                <div className="rounded-2xl border border-[#DBE5DD] bg-white p-3 space-y-2.5">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-[#466555] block">
                    Rincian Item ({items.length})
                  </span>
                  <div className="divide-y divide-[#DBE5DD]">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="py-2 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-[#151D19] truncate">
                            {item.title || "(Item belum diisi)"}
                          </p>
                          {item.description && (
                            <p className="text-[11px] text-[#466555] truncate">
                              {item.description}
                            </p>
                          )}
                          <p className="text-[10.5px] text-slate-500 tabular-nums mt-0.5">
                            {item.quantity} {item.unit} ×{" "}
                            {formatRupiah(Number(item.unitPrice) || 0)}
                            {Number(item.discountPercent) > 0
                              ? ` (-${Number(item.discountPercent)}%)`
                              : ""}
                          </p>
                        </div>
                        <span className="font-bold text-[#151D19] tabular-nums shrink-0">
                          {formatRupiah(calcItemAmount(item))}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2.5 border-t border-[#DBE5DD] space-y-1 text-[11px] text-[#466555]">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-semibold text-[#151D19] tabular-nums">
                        {formatRupiah(totals.subtotal)}
                      </span>
                    </div>
                    {totals.discount > 0 && (
                      <div className="flex justify-between text-rose-600">
                        <span>Diskon Tambahan</span>
                        <span className="font-semibold tabular-nums">
                          − {formatRupiah(totals.discount)}
                        </span>
                      </div>
                    )}
                    {taxEnabled && (
                      <div className="flex justify-between">
                        <span>Pajak ({totals.taxRate}%)</span>
                        <span className="font-semibold text-[#151D19] tabular-nums">
                          {totals.taxAmount < 0 ? "− " : "+ "}
                          {formatRupiah(Math.abs(totals.taxAmount))}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between pt-2 border-t border-[#DBE5DD] text-sm font-bold text-[#151D19]">
                      <span>Total Tagihan</span>
                      <span className="text-[#00543A] tabular-nums">
                        {formatRupiah(totals.totalAmount)}
                      </span>
                    </div>
                  </div>
                </div>
                {selectedBankObj && (
                  <div className="rounded-xl border border-[#DBE5DD] bg-[#F7FAF5] px-3 py-2.5 flex items-center gap-2.5 text-[11px]">
                    <Landmark
                      className="w-4 h-4 text-[#00543A] shrink-0"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-[#151D19] truncate tabular-nums">
                        {selectedBankObj.bankName} ·{" "}
                        {selectedBankObj.accountNumber}
                      </p>
                      <p className="text-[#466555] truncate">
                        a.n. {selectedBankObj.accountHolder}
                      </p>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setPreviewOpen(false)}
                    className="min-h-[42px] px-4 rounded-full border text-xs font-bold text-[#151D19] cursor-pointer transition-transform active:translate-y-[1px]"
                    style={crystalPillStyle}
                  >
                    Tutup
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting || isProjectDataUnavailable}
                    onClick={() => {
                      setPreviewOpen(false);
                      handleSubmit("SENT", deliveryMethod);
                    }}
                    className="min-h-[42px] flex-1 rounded-full text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition-transform active:translate-y-[1px]"
                    style={primaryBtnStyle}
                  >
                    {deliveryMethod === "whatsapp" ? (
                      <MessageCircle
                        className="w-3.5 h-3.5"
                        aria-hidden="true"
                      />
                    ) : deliveryMethod === "email" ? (
                      <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {deliveryMethod === "whatsapp"
                        ? "Kirim via WhatsApp"
                        : deliveryMethod === "email"
                          ? "Kirim Email"
                          : "Salin Tautan"}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
