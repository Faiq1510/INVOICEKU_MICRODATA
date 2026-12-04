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
  Send,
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
} from "lucide-react";
import {
  AuthApi,
  BankApi,
  CatalogApi,
  ClientApi,
  InvoiceApi,
} from "@/lib/api";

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

const TAX_PRESETS = [
  { label: "PPN 11%", rate: 11 },
  { label: "PPN 12%", rate: 12 },
  { label: "PPh 23 (-2%)", rate: -2 },
];

const LABEL_CLASS =
  "block text-[11px] font-bold text-slate-700 uppercase tracking-wider";
const INPUT_CLASS =
  "w-full min-h-[44px] px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#00AEF0] focus:ring-2 focus:ring-[#00AEF0]/20 font-medium transition-all";

function formatRupiah(val) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(val);
}

function addDaysToIso(baseIso, days) {
  const date = new Date(baseIso);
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

  const [clientMode, setClientMode] = useState("registered"); // "registered" | "adhoc"
  const [clientId, setClientId] = useState("");
  const [adhocName, setAdhocName] = useState("");
  const [adhocCompany, setAdhocCompany] = useState("");
  const [adhocEmail, setAdhocEmail] = useState("");
  const [adhocPhone, setAdhocPhone] = useState("");

  const [invoiceMode, setInvoiceMode] = useState("service");
  const [invoiceNumber, setInvoiceNumber] = useState("INV/2026/12/001");
  const [bankAccountId, setBankAccountId] = useState("");
  const [issueDate, setIssueDate] = useState("2026-12-04");
  const [dueDate, setDueDate] = useState("2026-12-18");

  // Khusus mode Proyek / Termin
  const [projectName, setProjectName] = useState("");
  const [contractTotal, setContractTotal] = useState("");

  // Line items dinamis
  const [items, setItems] = useState([createEmptyItem("paket", "item-1")]);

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
  const [emailFeedback, setEmailFeedback] = useState(null);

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
  }, [clientMode, clients, clientId, adhocName, adhocCompany, adhocPhone, adhocEmail]);

  const selectedBank = useMemo(() => {
    const found = banks.find((b) => b.id === bankAccountId);
    if (!found) return null;
    return `${found.bankName} · ${found.accountNumber} (${found.accountHolder})`;
  }, [banks, bankAccountId]);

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
  }

  async function handleSaveToCatalog(item) {
    if (!item.title.trim() || (Number(item.unitPrice) || 0) <= 0) {
      setNotice({
        type: "error",
        text: "Isi nama item dan harga satuan sebelum menyimpan ke katalog.",
      });
      return;
    }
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
        text: error instanceof Error ? error.message : "Gagal menyimpan katalog.",
      });
    }
  }

  function handleRemoveItem(id) {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  async function handleSubmit(targetStatus) {
    setNotice(null);
    setEmailFeedback(null);

    if (!invoiceNumber.trim()) {
      setNotice({ type: "error", text: "Nomor invoice wajib diisi." });
      return;
    }

    if (clientMode === "registered" && !clientId) {
      setNotice({ type: "error", text: "Pilih pelanggan terdaftar terlebih dahulu." });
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

    if (invoiceMode === "project_milestone" && !projectName.trim()) {
      setNotice({
        type: "error",
        text: "Nama proyek wajib diisi untuk mode Proyek / Termin.",
      });
      return;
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
        });
        resolvedClientId = createdClient.id;
        resolvedClientInfo = {
          name: createdClient.companyName || createdClient.name,
          pic: createdClient.name,
          phone: createdClient.phone,
          email: createdClient.email,
        };
      }

      const createdInvoice = await InvoiceApi.create({
        clientId: resolvedClientId,
        bankAccountId: bankAccountId || null,
        invoiceNumber: invoiceNumber.trim(),
        invoiceMode,
        status: targetStatus,
        issueDate,
        dueDate,
        taxEnabled,
        taxRate: taxEnabled ? Number(taxRate) || 0 : 0,
        discountAmount: Number(discountAmount) || 0,
        projectName: invoiceMode === "project_milestone" ? projectName.trim() : undefined,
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

      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const publicUrl = `${origin}/i/${createdInvoice.publicToken}`;

      setSubmittedResult({
        id: createdInvoice.id,
        status: createdInvoice.status,
        invoiceNumber: createdInvoice.invoiceNumber,
        publicUrl,
        client: resolvedClientInfo,
        totalAmount: Number(createdInvoice.totalAmount) || totals.totalAmount,
        dueDate,
        modeLabel: activeModeMeta.label,
      });
    } catch (error) {
      setNotice({
        type: "error",
        text: error instanceof Error ? error.message : "Gagal menyimpan invoice.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCopyPublicLink() {
    if (!submittedResult?.publicUrl) return;
    try {
      await navigator.clipboard.writeText(submittedResult.publicUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore clipboard fallback
    }
  }

  async function handleSendEmailAfterCreate() {
    if (!submittedResult?.id) return;
    setIsSendingEmail(true);
    setEmailFeedback(null);
    try {
      const res = await InvoiceApi.sendEmail(submittedResult.id);
      setEmailFeedback({ type: "success", text: res.message });
    } catch (error) {
      setEmailFeedback({
        type: "error",
        text: error instanceof Error ? error.message : "Gagal mengirim email.",
      });
    } finally {
      setIsSendingEmail(false);
    }
  }

  const contractTotalNum = Number(contractTotal) || 0;
  const contractProgressPct =
    contractTotalNum > 0
      ? Math.min(100, Math.round((totals.totalAmount / contractTotalNum) * 100))
      : 0;

  return (
    <div className="flex flex-col w-full gap-4 pb-6">
      {/* Header Navy Terintegrasi + Mode Switcher + Live Total */}
      <section className="-mx-4 -mt-3 rounded-b-[24px] bg-[#0a2540] px-4 pt-2 pb-5 text-white space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="text-[17px] font-semibold tracking-tight text-white">
              Buat Invoice Baru
            </h1>
            <p className="text-[11px] text-sky-100/75 truncate">
              Form adaptif Jasa, Produk, dan Proyek / Termin
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="min-h-[36px] px-3 py-1.5 rounded-full bg-white/12 hover:bg-white/20 border border-white/15 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-[#00AEF0]" aria-hidden="true" />
            <span>Pratinjau</span>
          </button>
        </div>

        {/* Live Total Strip */}
        <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-xl p-3.5 flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-sky-100/75 font-semibold block">
              Estimasi Total Tagihan ({items.length} Item)
            </span>
            <p className="text-2xl font-bold text-white tracking-tight tabular-nums mt-0.5">
              {formatRupiah(totals.totalAmount)}
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#00AEF0]/20 border border-[#00AEF0]/40 text-[#83CFFF] text-[10.5px] font-bold shrink-0">
            {activeModeMeta.label}
          </span>
        </div>

        {/* Selector Mode Invoice */}
        <div
          role="tablist"
          aria-label="Mode Invoice"
          className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-white/10"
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
                className={`min-h-[38px] px-2 py-1.5 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  active
                    ? "bg-white text-[#0a2540] shadow-sm font-bold"
                    : "text-sky-100/80 hover:text-white"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{mode.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {notice && (
        <div
          role="alert"
          className={`rounded-2xl border px-3.5 py-2.5 text-xs font-medium ${
            notice.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-sky-200 bg-sky-50 text-[#00658D]"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* 1. Data Utama Invoice: Nomor, Pelanggan (Terdaftar / Ad-hoc FR-07), Tanggal, Rekening */}
      <section className="rounded-2xl bg-white border border-slate-200/70 p-4 shadow-[0_4px_20px_rgba(0,101,141,0.05)] space-y-3.5">
        <h2 className="text-sm font-bold text-[#111C2D]">
          Informasi Penagihan
        </h2>

        <div className="space-y-1.5">
          <label className={LABEL_CLASS} htmlFor="invoice-number">
            Nomor Invoice
          </label>
          <input
            id="invoice-number"
            type="text"
            value={invoiceNumber}
            onChange={(e) => setInvoiceNumber(e.target.value)}
            placeholder="INV/2026/12/001"
            className={INPUT_CLASS}
          />
        </div>

        {/* Pelanggan Terdaftar vs Klien Baru Ad-hoc (FR-07) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label className={LABEL_CLASS} htmlFor="invoice-client">
              Pelanggan / Klien
            </label>
            <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-full text-[11px] font-bold">
              {clients.length > 0 && (
                <button
                  type="button"
                  onClick={() => setClientMode("registered")}
                  className={`px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                    clientMode === "registered"
                      ? "bg-white text-[#0a2540] shadow-xs"
                      : "text-slate-500"
                  }`}
                >
                  Terdaftar
                </button>
              )}
              <button
                type="button"
                onClick={() => setClientMode("adhoc")}
                className={`px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                  clientMode === "adhoc"
                    ? "bg-white text-[#0a2540] shadow-xs"
                    : "text-slate-500"
                }`}
              >
                + Klien Baru
              </button>
            </div>
          </div>

          {clientMode === "registered" && clients.length > 0 ? (
            <div className="relative">
              <Users
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <select
                id="invoice-client"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                disabled={isLoadingMeta}
                className={`${INPUT_CLASS} pl-9 cursor-pointer`}
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.companyName ? `${c.companyName} (${c.name})` : c.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="rounded-xl bg-slate-50/90 border border-slate-200/80 p-3 space-y-2.5">
              <input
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
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1.5">
            <label className={LABEL_CLASS} htmlFor="issue-date">
              Tanggal Terbit
            </label>
            <div className="relative">
              <Calendar
                className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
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
                className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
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
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-slate-500 font-medium mr-1">
            Tempo:
          </span>
          {[7, 14, 30].map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => setDueDate(addDaysToIso(issueDate, days))}
              className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-sky-50 hover:text-[#00658D] text-[11px] font-semibold text-slate-600 transition-colors cursor-pointer"
            >
              +{days} Hari
            </button>
          ))}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className={LABEL_CLASS} htmlFor="bank-account">
              Rekening Tujuan Pembayaran
            </label>
            <Link
              href="/settings/bank"
              className="text-[11px] font-bold text-[#00AEF0] hover:text-[#00658D]"
            >
              Atur Rekening
            </Link>
          </div>
          {banks.length > 0 ? (
            <div className="relative">
              <Landmark
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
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
                    {bank.bankName} · {bank.accountNumber} ({bank.accountHolder})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2.5 text-xs text-amber-800 flex items-center justify-between gap-2">
              <span>Belum ada rekening bank aktif.</span>
              <Link href="/settings/bank" className="font-bold underline shrink-0">
                Tambah Rekening
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 2. Khusus Mode Proyek / Termin */}
      {invoiceMode === "project_milestone" && (
        <section className="rounded-2xl bg-sky-50/70 border border-sky-200/80 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#00658D]">
              Detail Proyek &amp; Nilai Kontrak
            </h2>
            {contractTotalNum > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-white text-[#00658D] text-[10px] font-bold border border-sky-200">
                Porsi: {contractProgressPct}%
              </span>
            )}
          </div>

          <div className="space-y-1.5">
            <label className={LABEL_CLASS} htmlFor="project-name">
              Nama Proyek / Pekerjaan <span className="text-rose-500">*</span>
            </label>
            <input
              id="project-name"
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="contoh: Pengembangan Sistem ERP Gudang"
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label className={LABEL_CLASS} htmlFor="contract-total">
              Total Nilai Kontrak (Rp)
            </label>
            <input
              id="contract-total"
              type="number"
              min="0"
              value={contractTotal}
              onChange={(e) => setContractTotal(e.target.value)}
              placeholder="contoh: 50000000"
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>
        </section>
      )}

      {/* 3. Rincian Item Tagihan Dinamis + Katalog FR-06 */}
      <section className="rounded-2xl bg-white border border-slate-200/70 p-4 shadow-[0_4px_20px_rgba(0,101,141,0.05)] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#111C2D]">
            Rincian Item ({items.length})
          </h2>
          <button
            type="button"
            onClick={handleAddItem}
            className="min-h-[34px] px-3 py-1 rounded-full bg-sky-50 text-[#00658D] border border-sky-200 hover:bg-sky-100 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tambah Baris</span>
          </button>
        </div>

        {catalogItems.length > 0 && (
          <div className="flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-200/70 px-3 py-2">
            <BookOpen className="w-3.5 h-3.5 text-[#00658D] shrink-0" />
            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  handlePickCatalogItem(e.target.value);
                  e.target.value = "";
                }
              }}
              aria-label="Pilih dari katalog tersimpan"
              className="flex-1 bg-transparent text-xs font-semibold text-slate-700 outline-none cursor-pointer"
            >
              <option value="">+ Sisipkan dari Katalog Tersimpan ({catalogItems.length})</option>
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
            return (
              <div
                key={item.id}
                className="rounded-xl bg-slate-50/90 border border-slate-200/70 p-3 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-slate-500">
                    Item #{idx + 1}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-[#00658D] tabular-nums mr-1">
                      {formatRupiah(lineTotal)}
                    </span>
                    <button
                      type="button"
                      title="Simpan item ke katalog"
                      onClick={() => handleSaveToCatalog(item)}
                      className="w-7 h-7 rounded-lg bg-sky-50 text-[#00658D] hover:bg-sky-100 flex items-center justify-center cursor-pointer"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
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
                  className="w-full min-h-[38px] px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:border-[#00AEF0]"
                />

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <span className="text-[10px] font-semibold text-slate-500 block mb-1">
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
                    <span className="text-[10px] font-semibold text-slate-500 block mb-1">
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

                  {invoiceMode === "product" ? (
                    <div>
                      <span className="text-[10px] font-semibold text-slate-500 block mb-1">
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
                  ) : (
                    <div>
                      <span className="text-[10px] font-semibold text-slate-500 block mb-1">
                        Subtotal
                      </span>
                      <div className="min-h-[44px] px-2.5 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-end text-xs font-bold text-[#111C2D] tabular-nums truncate">
                        {formatRupiah(lineTotal)}
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <span className="text-[10px] font-semibold text-slate-500 block mb-1">
                    Harga Satuan (Rp)
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={item.unitPrice}
                    onChange={(e) =>
                      handleItemChange(item.id, "unitPrice", e.target.value)
                    }
                    placeholder="contoh: 2500000"
                    className={`${INPUT_CLASS} tabular-nums`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Diskon & Pajak On/Off */}
      <section className="rounded-2xl bg-white border border-slate-200/70 p-4 shadow-[0_4px_20px_rgba(0,101,141,0.05)] space-y-3.5">
        <div className="space-y-1.5">
          <label className={LABEL_CLASS} htmlFor="invoice-discount">
            Diskon Tambahan (Rp)
          </label>
          <input
            id="invoice-discount"
            type="number"
            min="0"
            value={discountAmount}
            onChange={(e) => setDiscountAmount(e.target.value)}
            placeholder="0"
            className={`${INPUT_CLASS} tabular-nums`}
          />
        </div>

        <div className="pt-1 border-t border-slate-100 space-y-2.5">
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <p className="text-xs font-bold text-[#111C2D]">
                Aktifkan Pajak (PPN / PPh)
              </p>
              <p className="text-[11px] text-slate-500">
                Hitung pajak otomatis sesuai tarif yang dipilih
              </p>
            </div>
            <input
              type="checkbox"
              checked={taxEnabled}
              onChange={(e) => setTaxEnabled(e.target.checked)}
              className="w-4 h-4 accent-[#00AEF0] rounded cursor-pointer"
            />
          </label>

          {taxEnabled && (
            <div className="space-y-2 rounded-xl bg-slate-50 p-3 border border-slate-200/70">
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
                          ? "bg-[#00658D] border-[#00658D] text-white"
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div className="relative">
                <Percent
                  className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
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

      {/* 5. Ringkasan Kalkulasi & Tombol Aksi */}
      <section className="rounded-2xl bg-white border border-slate-200/70 p-4 shadow-[0_4px_20px_rgba(0,101,141,0.05)] space-y-3">
        <div className="space-y-1.5 text-xs">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span className="font-semibold tabular-nums">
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
            <div className="flex justify-between text-slate-600">
              <span>Pajak ({totals.taxRate}%)</span>
              <span className="font-semibold tabular-nums">
                {totals.taxAmount < 0 ? "− " : "+ "}
                {formatRupiah(Math.abs(totals.taxAmount))}
              </span>
            </div>
          )}
          <div className="flex justify-between pt-2 border-t border-slate-100 text-sm font-bold text-[#111C2D]">
            <span>Total Tagihan</span>
            <span className="text-[#00658D] tabular-nums">
              {formatRupiah(totals.totalAmount)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSubmit("DRAFT")}
            className="min-h-[46px] px-4 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>Simpan Draf</span>
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSubmit("SENT")}
            className="min-h-[46px] flex-1 rounded-xl bg-gradient-to-r from-[#00AEF0] to-[#00658D] text-white text-xs sm:text-sm font-bold shadow-[0_8px_20px_-3px_rgba(0,174,240,0.35)] hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>{isSubmitting ? "Menyimpan..." : "Terbitkan Invoice"}</span>
          </button>
        </div>
      </section>

      {/* Modal Pratinjau atau Konfirmasi Terbit */}
      {(previewOpen || submittedResult) && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          onClick={() => {
            setPreviewOpen(false);
            setSubmittedResult(null);
          }}
        >
          <div
            className="w-full max-w-[480px] bg-white rounded-t-3xl p-5 shadow-[0_-10px_40px_rgba(0,0,0,0.15)] max-h-[85vh] overflow-y-auto space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-1.5 rounded-full bg-slate-200 mx-auto" />

            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#111C2D]">
                {submittedResult
                  ? submittedResult.status === "DRAFT"
                    ? "Draf Invoice Disimpan"
                    : "Invoice Berhasil Diterbitkan"
                  : "Pratinjau Ringkas Invoice"}
              </h3>
              <button
                type="button"
                aria-label="Tutup modal"
                onClick={() => {
                  setPreviewOpen(false);
                  setSubmittedResult(null);
                }}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {submittedResult ? (
              <div className="space-y-3">
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3">
                  <CheckCircle2
                    className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="text-xs text-emerald-900 space-y-1">
                    <p className="font-bold">
                      {submittedResult.invoiceNumber} ({submittedResult.modeLabel})
                    </p>
                    <p>
                      Ditagihkan kepada{" "}
                      <strong>{submittedResult.client.name}</strong> senilai{" "}
                      <strong>{formatRupiah(submittedResult.totalAmount)}</strong>.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyPublicLink}
                    className="min-h-[42px] flex-1 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedLink ? "Tautan Disalin" : "Salin Tautan Klien"}</span>
                  </button>

                  {submittedResult.client.email && (
                    <button
                      type="button"
                      disabled={isSendingEmail}
                      onClick={handleSendEmailAfterCreate}
                      className="min-h-[42px] flex-1 rounded-xl bg-[#00658D] hover:bg-[#0a2540] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Mail className="w-4 h-4" />
                      <span>{isSendingEmail ? "Mengirim..." : "Kirim Email + PDF"}</span>
                    </button>
                  )}
                </div>

                {emailFeedback && (
                  <p
                    className={`text-xs rounded-xl px-3 py-2 border ${
                      emailFeedback.type === "success"
                        ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                        : "bg-rose-50 border-rose-200 text-rose-700"
                    }`}
                  >
                    {emailFeedback.text}
                  </p>
                )}

                <div className="flex items-center gap-2">
                  {normalizeWaPhone(submittedResult.client.phone) && (
                    <a
                      href={`https://wa.me/${normalizeWaPhone(submittedResult.client.phone)}?text=${encodeURIComponent(
                        `Halo ${submittedResult.client.pic}, berikut tagihan ${submittedResult.invoiceNumber} dari ${tenantName} senilai ${formatRupiah(submittedResult.totalAmount)} (Jatuh tempo: ${submittedResult.dueDate}). Lihat detail & unggah bukti bayar di: ${submittedResult.publicUrl}`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] flex-1 rounded-xl bg-[#25d366] hover:opacity-95 text-white text-xs font-bold flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Kirim WhatsApp</span>
                    </a>
                  )}
                  <Link
                    href={`/invoices/${submittedResult.id}`}
                    className="min-h-[44px] px-4 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-bold flex items-center justify-center"
                  >
                    Detail Invoice
                  </Link>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3 text-xs">
                <div className="flex justify-between items-start border-b border-slate-200 pb-2.5">
                  <div>
                    <p className="font-extrabold text-sm text-[#111C2D]">
                      {invoiceNumber}
                    </p>
                    <p className="text-slate-500">Mode: {activeModeMeta.label}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-[#111C2D]">
                      {selectedClient.name}
                    </p>
                    <p className="text-slate-500">Tempo: {dueDate}</p>
                  </div>
                </div>

                {invoiceMode === "project_milestone" && projectName && (
                  <p className="text-[#00658D] font-semibold">
                    Proyek: {projectName}
                  </p>
                )}

                <div className="space-y-1.5">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between gap-2 text-slate-700"
                    >
                      <span className="truncate">
                        {item.title || "(Item belum diisi)"} ({item.quantity}{" "}
                        {item.unit})
                      </span>
                      <span className="font-semibold tabular-nums shrink-0">
                        {formatRupiah(calcItemAmount(item))}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-sm text-[#111C2D]">
                  <span>Total Bayar</span>
                  <span className="text-[#00658D] tabular-nums">
                    {formatRupiah(totals.totalAmount)}
                  </span>
                </div>

                {selectedBank && (
                  <p className="text-[11px] text-slate-500">
                    Transfer ke: <strong>{selectedBank}</strong>
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
