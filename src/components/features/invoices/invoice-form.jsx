// src/components/features/invoices/invoice-form.jsx
"use client";

import { useEffect, useMemo, useState } from "react";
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

const INVOICE_MODES = [
  {
    id: "service",
    label: "Jasa",
    icon: Briefcase,
    defaultUnit: "paket",
    titlePlaceholder: "contoh: Pembuatan Website Company Profile",
  },
  {
    id: "product",
    label: "Produk",
    icon: Package,
    defaultUnit: "pcs",
    titlePlaceholder: "contoh: Hardbox Packaging Custom 500 Pcs",
  },
  {
    id: "project_milestone",
    label: "Proyek / Termin",
    icon: Layers,
    defaultUnit: "termin",
    titlePlaceholder: "contoh: Termin 1 — Down Payment (DP 30%)",
  },
];

const UNIT_OPTIONS = ["paket", "jam", "pcs", "box", "termin", "%"];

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

const cardStyle = { background: "#FFFFFF" };

const heroStyle = {
  background: "linear-gradient(155deg, #09684A 0%, #00543A 55%, #00422D 100%)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 0.28), inset 0 -1px 0 rgba(0, 24, 16, 0.25), 0 5px 0 #003322, 0 16px 32px -10px rgba(0, 56, 38, 0.36)",
};

const primaryBtnStyle = { background: "#00543A" };

const pillBtnStyle = { background: "#FFFFFF" };

const LABEL_CLASS =
  "block text-[11px] font-bold text-[#466555] uppercase tracking-wider";
const INPUT_CLASS =
  "w-full min-h-[44px] px-3 py-2 bg-white/95 border border-[#DBE5DD] rounded-xl text-sm text-[#172820] placeholder-slate-400 focus:outline-none focus:border-[#00543A] focus:ring-2 focus:ring-[#00543A]/15 font-medium transition-all";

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
  const phone = normalizeWaPhone(invoice.client.phone);
  const message = `Halo ${invoice.client.pic || invoice.client.name}, berikut tagihan ${invoice.invoiceNumber} dari ${tenantName} senilai ${formatRupiah(invoice.totalAmount)} (Jatuh tempo: ${invoice.dueDate}). Lihat detail & unggah bukti bayar di: ${invoice.publicUrl}`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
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

  // Line items dinamis
  const [items, setItems] = useState([createEmptyItem("paket", "item-1")]);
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

    let active = true;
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
        if (active) setIsLoadingProjects(false);
      });

    return () => {
      active = false;
    };
  }, [clientMode, clientId, projectReloadKey]);

  const activeModeMeta =
    INVOICE_MODES.find((m) => m.id === invoiceMode) || INVOICE_MODES[0];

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
    const nextMeta =
      INVOICE_MODES.find((m) => m.id === newMode) || INVOICE_MODES[0];
    setItems((prev) =>
      prev.map((item) =>
        !item.title.trim() && !item.unitPrice
          ? { ...item, unit: nextMeta.defaultUnit }
          : item,
      ),
    );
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
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    );
  }

  function handleAddItem() {
    itemSeq += 1;
    setItems((prev) => [
      ...prev,
      createEmptyItem(activeModeMeta.defaultUnit, `item-${itemSeq}`),
    ]);
  }

  function handleDuplicateItem(item) {
    itemSeq += 1;
    setItems((prev) => [
      ...prev,
      {
        ...item,
        id: `item-${itemSeq}`,
      },
    ]);
  }

  function handlePickCatalogItem(catalogId) {
    const picked = catalogItems.find((c) => c.id === catalogId);
    if (!picked) return;
    itemSeq += 1;
    const nextRow = {
      id: `item-${itemSeq}`,
      title: picked.title,
      description: picked.description || "",
      quantity: "1",
      unit: picked.unit || activeModeMeta.defaultUnit,
      unitPrice: String(picked.unitPrice || 0),
      discountPercent: "0",
    };
    setItems((prev) => {
      if (prev.length === 1 && !prev[0].title.trim() && !prev[0].unitPrice) {
        return [{ ...nextRow, id: prev[0].id }];
      }
      return [...prev, nextRow];
    });
    setNotice({
      type: "info",
      text: `"${picked.title}" ditambahkan dari katalog.`,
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
    setItems((prev) => prev.filter((item) => item.id !== id));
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
    setItems((prev) => {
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
      text: `Nilai ${preset.label} (${formatRupiah(calculatedPrice)}) diterapkan ke Item #1.`,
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
    setItems([createEmptyItem(activeModeMeta.defaultUnit, `item-${itemSeq}`)]);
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

      // Tangani master proyek: pakai projectId yang sudah dipilih atau buat baru sekali saja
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

        // Segera pertahankan proyek di state agar jika pembuatan invoice gagal,
        // percobaan ulang memakai projectId yang sama dan tidak membuat duplikat.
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
        publicUrl,
        client: resolvedClientInfo,
        totalAmount: Number(createdInvoice.totalAmount) || totals.totalAmount,
        dueDate,
        modeLabel: activeModeMeta.label,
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
          setProjectLoadError("Gagal memperbarui sisa kontrak. Coba muat ulang.");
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

  return (
    <div className="flex flex-col w-full gap-4 pb-6">
      <section
        className="rounded-[20px] border border-[#DBE5DD] p-4 space-y-3"
        style={cardStyle}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-[#172820]">
                Buat Invoice
              </h1>
              <span className="rounded-full bg-[#E5F2EA] px-2.5 py-1 text-[10px] font-bold text-[#00543A]">
                Draf Baru
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[#466555]">
              {tenantName} · Jatuh tempo {dueDate}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={handleResetForm}
              title="Bersihkan form"
              aria-label="Bersihkan form"
              className="min-h-[40px] min-w-[40px] rounded-full border border-[#DBE5DD] bg-white text-[#466555] flex items-center justify-center cursor-pointer"
              style={pillBtnStyle}
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="min-h-[40px] px-3 rounded-full border border-[#DBE5DD] bg-white text-xs font-semibold text-[#00543A] flex items-center gap-1.5 cursor-pointer"
              style={pillBtnStyle}
            >
              <Eye className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Pratinjau</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 border-t border-[#DBE5DD] pt-3">
          <label htmlFor="invoice-number" className="sr-only">
            Nomor Invoice
          </label>
          <input
            id="invoice-number"
            type="text"
            value={invoiceNumber}
            onChange={(e) => setInvoiceNumber(e.target.value)}
            placeholder="INV/2026/12/001"
            className="min-h-[42px] min-w-0 flex-1 rounded-xl border border-[#DBE5DD] bg-white px-3 font-mono text-sm font-semibold text-[#172820] focus:outline-none focus:border-[#00543A] focus:ring-2 focus:ring-[#00543A]/15"
          />
          <button
            type="button"
            onClick={handleRefreshInvoiceNumber}
            disabled={isRefreshingNumber}
            title="Buat nomor invoice otomatis berikutnya"
            className="min-h-[42px] px-3 rounded-xl border border-[#DBE5DD] bg-white text-xs font-semibold text-[#00543A] flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60"
            style={pillBtnStyle}
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshingNumber ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Auto
          </button>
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

      {/* Pelanggan dan detail tagihan */}
      <section
        className="rounded-[20px] border border-[#DBE5DD] p-4 space-y-3.5"
        style={cardStyle}
      >
        <h2 className="text-sm font-bold text-[#172820]">Pelanggan</h2>

        {/* Pelanggan Terdaftar vs Klien Baru Ad-hoc */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              className={LABEL_CLASS}
              htmlFor={
                clientMode === "registered"
                  ? "invoice-client"
                  : "adhoc-client-name"
              }
            >
              Tagih kepada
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
                className="min-h-[40px] px-3 rounded-full border border-[#DBE5DD] bg-white text-[11px] font-bold text-[#00543A] cursor-pointer"
                style={pillBtnStyle}
              >
                {clientMode === "registered"
                  ? "+ Pelanggan baru"
                  : "Pilih pelanggan"}
              </button>
            )}
          </div>

          {clientMode === "registered" && clients.length > 0 ? (
            <div className="space-y-2">
              <div className="relative">
                <Users
                  className="w-4 h-4 text-[#466555] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <select
                  id="invoice-client"
                  value={clientId}
                  onChange={(e) => {
                    if (e.target.value === "__adhoc__") {
                      clearProjectSelection();
                      setClientMode("adhoc");
                    } else {
                      clearProjectSelection();
                      setClientId(e.target.value);
                    }
                  }}
                  disabled={isLoadingMeta}
                  className={`${INPUT_CLASS} pl-9 cursor-pointer`}
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.companyName ? `${c.companyName} (${c.name})` : c.name}
                    </option>
                  ))}
                  <option value="__adhoc__">Pelanggan ad-hoc</option>
                </select>
              </div>
              <div className="rounded-xl border border-[#DBE5DD] bg-[#F7FAF5]/90 px-3 py-2 text-[11px] text-[#466555] flex flex-wrap items-center justify-between gap-1">
                <span>
                  PIC:{" "}
                  <strong className="text-[#172820]">
                    {selectedClient.pic}
                  </strong>
                </span>
                <span className="truncate">
                  {selectedClient.email || "-"} · {selectedClient.phone || "-"}
                </span>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#F7FAF5]/90 border border-[#DBE5DD] p-3 space-y-2.5">
              <input
                id="adhoc-client-name"
                type="text"
                value={adhocName}
                onChange={(e) => setAdhocName(e.target.value)}
                placeholder="Nama Kontak / PIC *"
                className={INPUT_CLASS}
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="email"
                  value={adhocEmail}
                  onChange={(e) => setAdhocEmail(e.target.value)}
                  placeholder="Email Klien *"
                  className={`${INPUT_CLASS} text-xs`}
                />
                <input
                  type="tel"
                  value={adhocPhone}
                  onChange={(e) => setAdhocPhone(e.target.value)}
                  placeholder="WhatsApp (0812...) *"
                  className={`${INPUT_CLASS} text-xs`}
                />
              </div>
              <input
                type="text"
                value={adhocCompany}
                onChange={(e) => setAdhocCompany(e.target.value)}
                placeholder="Nama Perusahaan / Bisnis (Opsional)"
                className={`${INPUT_CLASS} text-xs`}
              />
              <input
                type="text"
                value={adhocAddress}
                onChange={(e) => setAdhocAddress(e.target.value)}
                placeholder="Alamat Penagihan (Opsional)"
                className={`${INPUT_CLASS} text-xs`}
              />
            </div>
          )}
        </div>

        <div className="border-t border-[#DBE5DD] pt-3">
          <h3 className="mb-3 text-xs font-bold text-[#172820]">
            Detail Tagihan
          </h3>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1.5">
            <label className={LABEL_CLASS} htmlFor="issue-date">
              Tanggal Terbit
            </label>
            <div className="relative">
              <Calendar
                className="w-3.5 h-3.5 text-[#466555] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="issue-date"
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className={`${INPUT_CLASS} pl-8 text-xs`}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className={LABEL_CLASS} htmlFor="due-date">
              Jatuh Tempo
            </label>
            <div className="relative">
              <Calendar
                className="w-3.5 h-3.5 text-[#466555] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={`${INPUT_CLASS} pl-8 text-xs`}
              />
            </div>
          </div>
        </div>

        {/* Preset Jatuh Tempo Cepat */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-[#466555] font-semibold mr-1">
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
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                  active
                    ? "bg-[#00543A] border-[#00543A] text-white shadow-2xs"
                    : "bg-white border-[#DBE5DD] text-[#466555] hover:bg-[#E5F2EA] hover:text-[#00543A]"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className={LABEL_CLASS} htmlFor="bank-account">
              Rekening Tujuan Pembayaran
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
              <div className="relative">
                <Landmark
                  className="w-4 h-4 text-[#466555] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <select
                  id="bank-account"
                  value={bankAccountId}
                  onChange={(e) => setBankAccountId(e.target.value)}
                  className={`${INPUT_CLASS} pl-9 cursor-pointer`}
                >
                  {banks.map((bank) => (
                    <option key={bank.id} value={bank.id}>
                      {bank.bankName} · {bank.accountNumber} (
                      {bank.accountHolder})
                    </option>
                  ))}
                  <option value="">Tanpa Rekening (Tunai / Lainnya)</option>
                </select>
              </div>
              {selectedBankObj?.qrisImageUrl && (
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#00543A] bg-[#ECFDF5] border border-[#BCE8D1] rounded-full px-2.5 py-0.5">
                  <QrCode className="w-3 h-3" aria-hidden="true" />
                  <span>QRIS Statis tersedia pada rekening ini</span>
                </p>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2.5 text-xs text-amber-900 flex items-center justify-between gap-2">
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
      </section>

      {/* 2. Khusus Mode Proyek / Termin */}
      {invoiceMode === "project_milestone" && (
        <section
          className="rounded-[22px] border border-[#BCE8D1] p-4 space-y-3"
          style={cardStyle}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#00543A]">
              Detail Proyek &amp; Nilai Kontrak
            </h2>
            {contractTotalNum > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#00543A] text-white text-[10px] font-bold">
                Setelah invoice: {contractProgressPct}%
              </span>
            )}
          </div>

          {/* Pilihan Proyek Pelanggan Terdaftar */}
          {clientMode === "registered" && clientProjects.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className={LABEL_CLASS} htmlFor="project-select">
                  Proyek Pelanggan ({clientProjects.length})
                </label>
                <button
                  type="button"
                  onClick={() =>
                    handleSelectExistingProject(
                      projectSelectionMode === "existing"
                        ? "__new__"
                        : clientProjects[0].id,
                    )
                  }
                  className="text-[11px] font-bold text-[#00543A] hover:underline cursor-pointer"
                >
                  {projectSelectionMode === "existing"
                    ? "+ Proyek baru"
                    : "Pilih proyek tersimpan"}
                </button>
              </div>

              {projectSelectionMode === "existing" && (
                <div className="space-y-2">
                  <div className="relative">
                    <FolderKanban
                      className="w-4 h-4 text-[#00543A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <select
                      id="project-select"
                      value={selectedProjectId}
                      disabled={isLoadingProjects}
                      onChange={(e) =>
                        handleSelectExistingProject(e.target.value)
                      }
                      className={`${INPUT_CLASS} pl-9 cursor-pointer`}
                    >
                      {clientProjects.map((proj) => (
                        <option key={proj.id} value={proj.id}>
                          {proj.name} — Kontrak{" "}
                          {formatRupiah(proj.contractTotal)}
                        </option>
                      ))}
                      <option value="__new__">+ Buat Proyek Baru</option>
                    </select>
                  </div>

                  {selectedProjectObj && (
                    <div className="rounded-xl border border-[#BCE8D1] bg-[#ECFDF5]/80 px-3 py-2 text-[11px] text-[#172820] flex flex-wrap items-center justify-between gap-1.5">
                      <span>
                        Sudah ditagihkan:{" "}
                        <strong>
                          {formatRupiah(selectedProjectObj.invoicedAmount)}
                        </strong>
                      </span>
                      <span className="font-bold text-[#00543A] tabular-nums">
                        Sisa kontrak:{" "}
                        {formatRupiah(selectedProjectObj.remainingContract)}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {clientMode === "registered" && projectLoadError && (
            <div
              role="alert"
              className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
            >
              <span>{projectLoadError}</span>
              <button
                type="button"
                onClick={() => setProjectReloadKey((key) => key + 1)}
                className="shrink-0 font-bold underline"
              >
                Coba lagi
              </button>
            </div>
          )}

          <div className="space-y-1.5">
            <label className={LABEL_CLASS} htmlFor="project-name">
              Nama Proyek / Pekerjaan <span className="text-rose-500">*</span>
            </label>
            <input
              id="project-name"
              type="text"
              value={projectName}
              readOnly={projectSelectionMode === "existing"}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="contoh: Pengembangan Sistem ERP Gudang"
              className={`${INPUT_CLASS} ${
                projectSelectionMode === "existing"
                  ? "bg-[#F7FAF5] text-[#466555] cursor-not-allowed"
                  : ""
              }`}
            />
          </div>

          <div className="space-y-1.5">
            <label className={LABEL_CLASS} htmlFor="contract-total">
              Total Nilai Kontrak <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-bold text-[#466555] pointer-events-none">
                Rp
              </span>
              <input
                id="contract-total"
                type="number"
                min="0"
                value={contractTotal}
                readOnly={projectSelectionMode === "existing"}
                onChange={(e) => setContractTotal(e.target.value)}
                placeholder="50000000"
                className={`${INPUT_CLASS} pl-9 tabular-nums ${
                  projectSelectionMode === "existing"
                    ? "bg-[#F7FAF5] text-[#466555] cursor-not-allowed"
                    : ""
                }`}
              />
            </div>
          </div>

          {contractTotalNum > 0 && (
            <div className="space-y-2 pt-1">
              <div className="w-full h-2 rounded-full bg-[#DBE5DD] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#0D6E4E] to-[#00543A] transition-all duration-300"
                  style={{ width: `${contractProgressPct}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-[#466555] mr-1">
                  Isi cepat:
                </span>
                {MILESTONE_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handleApplyMilestonePreset(preset)}
                    className="px-2.5 py-1 rounded-full bg-white border border-[#DBE5DD] hover:border-[#00543A] text-[11px] font-semibold text-[#00543A] transition-colors cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 3. Rincian Item Tagihan Dinamis + Katalog FR-06 */}
      <section
        className="rounded-[20px] border border-[#DBE5DD] p-4 space-y-3"
        style={cardStyle}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#172820]">
            Item Tagihan{" "}
            <span className="text-[#466555]">({items.length})</span>
          </h2>
          <button
            type="button"
            onClick={handleAddItem}
            className="min-h-[34px] px-3 py-1 rounded-full border border-[#DBE5DD] text-[#00543A] text-xs font-bold flex items-center gap-1 transition-transform active:translate-y-[1px] cursor-pointer"
            style={pillBtnStyle}
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tambah Baris</span>
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Mode invoice"
          className="grid grid-cols-3 gap-1.5 rounded-2xl border border-[#DBE5DD] bg-[#F1F5F0] p-1"
        >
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
                className={`min-h-[42px] px-2 rounded-full text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? "bg-[#00543A] text-white"
                    : "text-[#466555] hover:bg-white"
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

        {catalogItems.length > 0 && (
          <div className="flex items-center gap-2 rounded-xl bg-[#F7FAF5] border border-[#DBE5DD] px-3 py-2">
            <BookOpen className="w-3.5 h-3.5 text-[#00543A] shrink-0" />
            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  handlePickCatalogItem(e.target.value);
                  e.target.value = "";
                }
              }}
              aria-label="Pilih dari katalog tersimpan"
              className="flex-1 bg-transparent text-xs font-semibold text-[#172820] outline-none cursor-pointer"
            >
              <option value="">
                + Sisipkan dari Katalog Tersimpan ({catalogItems.length})
              </option>
              {catalogItems.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} — {formatRupiah(c.unitPrice)}/{c.unit}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="space-y-3">
          {items.map((item, idx) => {
            const lineTotal = calcItemAmount(item);
            const isSavingCatalog = savingCatalogId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-[#F7FAF5]/90 border border-[#DBE5DD] p-3 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#466555]">
                    Item #{idx + 1}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-[#00543A] tabular-nums mr-1">
                      {formatRupiah(lineTotal)}
                    </span>
                    <button
                      type="button"
                      disabled={isSavingCatalog}
                      title="Simpan item ke katalog"
                      aria-label={`Simpan item ${idx + 1} ke katalog`}
                      onClick={() => handleSaveToCatalog(item)}
                      className="w-7 h-7 rounded-lg bg-[#E5F2EA] text-[#00543A] hover:bg-[#D1FAE5] flex items-center justify-center cursor-pointer disabled:opacity-50"
                    >
                      <BookmarkPlus
                        className="w-3.5 h-3.5"
                        aria-hidden="true"
                      />
                    </button>
                    <button
                      type="button"
                      title="Duplikat baris item"
                      aria-label={`Duplikat item ${idx + 1}`}
                      onClick={() => handleDuplicateItem(item)}
                      className="w-7 h-7 rounded-lg bg-white border border-[#DBE5DD] text-[#466555] hover:text-[#172820] flex items-center justify-center cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    {items.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Hapus item ${idx + 1}`}
                        onClick={() => handleRemoveItem(item.id)}
                        className="w-7 h-7 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                <input
                  type="text"
                  value={item.title}
                  onChange={(e) =>
                    handleItemChange(item.id, "title", e.target.value)
                  }
                  placeholder={activeModeMeta.titlePlaceholder}
                  aria-label={`Nama item ${idx + 1}`}
                  className={INPUT_CLASS}
                />

                <input
                  type="text"
                  value={item.description}
                  onChange={(e) =>
                    handleItemChange(item.id, "description", e.target.value)
                  }
                  placeholder="Deskripsi rincian pekerjaan / spesifikasi (opsional)"
                  aria-label={`Deskripsi item ${idx + 1}`}
                  className="w-full min-h-[38px] px-3 py-1.5 bg-white/95 border border-[#DBE5DD] rounded-xl text-xs text-[#172820] placeholder-slate-400 focus:outline-none focus:border-[#00543A]"
                />

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <span className="text-[10px] font-semibold text-[#466555] block mb-1">
                      Qty
                    </span>
                    <input
                      type="number"
                      min="0.01"
                      step="any"
                      value={item.quantity}
                      onChange={(e) =>
                        handleItemChange(item.id, "quantity", e.target.value)
                      }
                      className={`${INPUT_CLASS} text-xs tabular-nums`}
                    />
                  </div>

                  <div>
                    <span className="text-[10px] font-semibold text-[#466555] block mb-1">
                      Satuan
                    </span>
                    <select
                      value={item.unit}
                      onChange={(e) =>
                        handleItemChange(item.id, "unit", e.target.value)
                      }
                      className={`${INPUT_CLASS} text-xs cursor-pointer`}
                    >
                      {UNIT_OPTIONS.map((unit) => (
                        <option key={unit} value={unit}>
                          {unit}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <span className="text-[10px] font-semibold text-[#466555] block mb-1">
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
                      className={`${INPUT_CLASS} text-xs tabular-nums`}
                    />
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-semibold text-[#466555] block mb-1">
                    Harga Satuan
                  </span>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-bold text-[#466555] pointer-events-none">
                      Rp
                    </span>
                    <input
                      type="number"
                      min="0"
                      value={item.unitPrice}
                      onChange={(e) =>
                        handleItemChange(item.id, "unitPrice", e.target.value)
                      }
                      placeholder="2500000"
                      className={`${INPUT_CLASS} pl-9 tabular-nums`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="space-y-1.5 border-t border-[#DBE5DD] pt-3 text-xs">
          <div className="flex justify-between text-[#466555]">
            <span>Subtotal</span>
            <span className="font-semibold text-[#172820] tabular-nums">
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
              <span className="font-semibold text-[#172820] tabular-nums">
                {totals.taxAmount < 0 ? "− " : "+ "}
                {formatRupiah(Math.abs(totals.taxAmount))}
              </span>
            </div>
          )}
          <div className="flex justify-between border-t border-[#DBE5DD] pt-2.5 text-sm font-bold text-[#172820]">
            <span>Total Tagihan</span>
            <span className="text-[#00543A] text-base tabular-nums">
              {formatRupiah(totals.totalAmount)}
            </span>
          </div>
        </div>
      </section>

      {/* Pengaturan diskon dan pajak */}
      <section
        className="rounded-[20px] border border-[#DBE5DD] p-4 space-y-3.5"
        style={cardStyle}
      >
        <h2 className="text-sm font-bold text-[#172820]">Diskon &amp; Pajak</h2>
        <div className="space-y-1.5">
          <label className={LABEL_CLASS} htmlFor="invoice-discount">
            Diskon Tambahan
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-bold text-[#466555] pointer-events-none">
              Rp
            </span>
            <input
              id="invoice-discount"
              type="number"
              min="0"
              value={discountAmount}
              onChange={(e) => setDiscountAmount(e.target.value)}
              placeholder="0"
              className={`${INPUT_CLASS} pl-9 tabular-nums`}
            />
          </div>
        </div>

        <div className="pt-2 border-t border-[#DBE5DD] space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-[#172820]">
                Aktifkan Pajak (PPN / PPh)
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
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                taxEnabled ? "bg-[#00543A]" : "bg-slate-300"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                  taxEnabled ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {taxEnabled && (
            <div className="space-y-2 rounded-2xl bg-[#F7FAF5] p-3 border border-[#DBE5DD]">
              <div className="flex flex-wrap gap-1.5">
                {TAX_PRESETS.map((preset) => {
                  const active = Number(taxRate) === preset.rate;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setTaxRate(String(preset.rate))}
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                        active
                          ? "bg-[#00543A] border-[#00543A] text-white"
                          : "bg-white border-[#DBE5DD] text-[#466555] hover:bg-[#E5F2EA]"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div className="relative">
                <Percent
                  className="w-3.5 h-3.5 text-[#466555] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="number"
                  step="0.1"
                  value={taxRate}
                  onChange={(e) => setTaxRate(e.target.value)}
                  aria-label="Tarif pajak kustom (%)"
                  className={`${INPUT_CLASS} pl-8 text-xs tabular-nums`}
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Kanal pengiriman dan aksi */}
      <section
        className="rounded-[20px] border border-[#DBE5DD] p-4 space-y-3.5"
        style={cardStyle}
      >
        <div>
          <h2 className="text-sm font-bold text-[#172820]">
            Kirim Invoice Melalui
          </h2>
          <p className="mt-0.5 text-[11px] text-[#466555]">
            Pilih cara mengirim tagihan kepada pelanggan.
          </p>
        </div>

        <div
          role="group"
          aria-label="Pilih kanal pengiriman"
          className="grid grid-cols-3 gap-2"
        >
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
                className={`min-h-[48px] rounded-xl border px-2 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? "border-[#00543A] bg-[#E5F2EA] text-[#00543A]"
                    : "border-[#DBE5DD] bg-white text-[#466555] hover:bg-[#F7FAF5]"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="rounded-xl border border-[#DBE5DD] bg-[#F7FAF5] px-3 py-2.5 text-xs">
          <p className="font-bold text-[#172820]">
            {deliveryMethod === "whatsapp"
              ? "Nomor WhatsApp tujuan"
              : deliveryMethod === "email"
                ? "Email tujuan"
                : "Tautan portal klien"}
          </p>
          <p className="mt-0.5 break-all text-[#466555]">
            {deliveryMethod === "whatsapp"
              ? (clientMode === "adhoc" ? adhocPhone : selectedClient.phone) ||
                "Nomor WhatsApp belum diisi"
              : deliveryMethod === "email"
                ? (clientMode === "adhoc"
                    ? adhocEmail
                    : selectedClient.email) || "Email pelanggan belum diisi"
                : "Tautan publik dibuat setelah invoice tersimpan."}
          </p>
        </div>

        <div className="flex items-center gap-2.5 border-t border-[#DBE5DD] pt-3">
          <button
            type="button"
            disabled={isSubmitting || isProjectDataUnavailable}
            onClick={() => handleSubmit("DRAFT")}
            className="min-h-[46px] px-4 rounded-full border border-[#DBE5DD] text-[#172820] text-xs font-bold flex items-center justify-center gap-1.5 transition-transform active:translate-y-[1px] cursor-pointer disabled:opacity-50"
            style={pillBtnStyle}
          >
            <Save className="w-4 h-4 text-[#00543A]" aria-hidden="true" />
            <span>Simpan Draf</span>
          </button>

          <button
            type="button"
            disabled={isSubmitting || isProjectDataUnavailable}
            onClick={() => handleSubmit("SENT", deliveryMethod)}
            className="min-h-[46px] flex-1 rounded-full border border-emerald-200/30 text-white text-xs sm:text-sm font-bold transition-transform active:translate-y-[1px] flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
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
                <h3 className="text-base font-bold text-[#172820]">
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
                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-full bg-[#F7FAF5] border border-[#DBE5DD] text-[#466555] hover:text-[#172820] cursor-pointer"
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
                  <div className="text-xs text-[#172820] space-y-1">
                    <p className="font-bold text-[#00543A]">
                      {submittedResult.invoiceNumber} (
                      {submittedResult.modeLabel})
                    </p>
                    <p>
                      Ditagihkan kepada{" "}
                      <strong>{submittedResult.client.name}</strong> senilai{" "}
                      <strong>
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
                    className="min-h-[42px] rounded-full border border-[#DBE5DD] text-xs font-semibold text-[#172820] flex items-center justify-center gap-1.5 cursor-pointer transition-transform active:translate-y-[1px]"
                    style={pillBtnStyle}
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
                    className="min-h-[42px] rounded-full border border-[#DBE5DD] text-xs font-semibold text-[#00543A] flex items-center justify-center gap-1.5 transition-transform active:translate-y-[1px]"
                    style={pillBtnStyle}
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
                        className="min-h-[44px] flex-1 rounded-full bg-[#25d366] hover:opacity-95 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm"
                      >
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        <span>Kirim WhatsApp</span>
                      </button>
                    )}
                  <Link
                    href={`/invoices/${submittedResult.id}`}
                    className="min-h-[44px] px-4 rounded-full border border-[#DBE5DD] text-[#172820] text-xs font-bold flex items-center justify-center"
                    style={pillBtnStyle}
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
                {/* Mini Header Dokumen */}
                <div
                  className="rounded-2xl p-3.5 text-white flex items-start justify-between gap-3"
                  style={heroStyle}
                >
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase tracking-wider text-emerald-100/80 font-semibold block">
                      Nomor Tagihan
                    </span>
                    <p className="font-mono text-sm font-bold text-white truncate mt-0.5">
                      {invoiceNumber || "INV/DRAFT"}
                    </p>
                    <p className="text-[11px] text-emerald-100/85 mt-0.5">
                      Terbit {issueDate} · Tempo {dueDate}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-white/15 border border-white/25 text-[10px] font-bold shrink-0">
                    {activeModeMeta.label}
                  </span>
                </div>

                {/* Info Klien */}
                <div className="rounded-2xl border border-[#DBE5DD] bg-[#F7FAF5] p-3 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-[#466555] block">
                      Ditagihkan Kepada
                    </span>
                    <p className="text-xs font-bold text-[#172820] truncate mt-0.5">
                      {selectedClient.name}
                    </p>
                    <p className="text-[11px] text-[#466555] truncate">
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

                {/* Daftar Item */}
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
                          <p className="font-semibold text-[#172820] truncate">
                            {item.title || "(Item belum diisi)"}
                          </p>
                          {item.description && (
                            <p className="text-[11px] text-[#466555] truncate">
                              {item.description}
                            </p>
                          )}
                          <p className="text-[10.5px] text-slate-500 font-mono mt-0.5">
                            {item.quantity} {item.unit} ×{" "}
                            {formatRupiah(Number(item.unitPrice) || 0)}
                            {Number(item.discountPercent) > 0
                              ? ` (-${Number(item.discountPercent)}%)`
                              : ""}
                          </p>
                        </div>
                        <span className="font-bold text-[#172820] tabular-nums shrink-0">
                          {formatRupiah(calcItemAmount(item))}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Ringkasan Angka */}
                  <div className="pt-2.5 border-t border-[#DBE5DD] space-y-1 text-[11px] text-[#466555]">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-semibold text-[#172820] tabular-nums">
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
                        <span className="font-semibold text-[#172820] tabular-nums">
                          {totals.taxAmount < 0 ? "− " : "+ "}
                          {formatRupiah(Math.abs(totals.taxAmount))}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between pt-2 border-t border-[#DBE5DD] text-sm font-bold text-[#172820]">
                      <span>Total Tagihan</span>
                      <span className="text-[#00543A] tabular-nums">
                        {formatRupiah(totals.totalAmount)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Rekening Tujuan */}
                {selectedBankObj && (
                  <div className="rounded-xl border border-[#DBE5DD] bg-[#F7FAF5] px-3 py-2.5 flex items-center gap-2.5 text-[11px]">
                    <Landmark
                      className="w-4 h-4 text-[#00543A] shrink-0"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-[#172820] truncate">
                        {selectedBankObj.bankName} ·{" "}
                        {selectedBankObj.accountNumber}
                      </p>
                      <p className="text-[#466555] truncate">
                        a.n. {selectedBankObj.accountHolder}
                      </p>
                    </div>
                  </div>
                )}

                {/* Aksi Langsung dari Pratinjau */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setPreviewOpen(false)}
                    className="min-h-[42px] px-4 rounded-full border border-[#DBE5DD] text-xs font-bold text-[#172820] cursor-pointer transition-transform active:translate-y-[1px]"
                    style={pillBtnStyle}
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
