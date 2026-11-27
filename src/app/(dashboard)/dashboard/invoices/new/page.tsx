"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Building2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { formatRupiah } from "@/lib/format";

type InvoiceMode = "service" | "product" | "project_milestone";

interface ItemRow {
  id: string;
  title: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  discountPercent: number;
  amount: number;
}

interface ClientOption {
  id: string;
  name: string;
  companyName: string | null;
  email: string;
  phone: string;
}

interface BankOption {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export default function NewInvoicePage() {
  const router = useRouter();

  // Mode: Jasa, Produk, Proyek/Termin
  const [mode, setMode] = useState<InvoiceMode>("service");

  // Dynamic Clients & Banks from Database
  const [clients, setClients] = useState<ClientOption[]>([]);
  const [banks, setBanks] = useState<BankOption[]>([]);

  // Client Selection (Existing vs Ad-hoc)
  const [clientType, setClientType] = useState<"registered" | "adhoc">("adhoc");
  const [selectedClientId, setSelectedClientId] = useState("");
  const [adhocName, setAdhocName] = useState("");
  const [adhocEmail, setAdhocEmail] = useState("");
  const [adhocPhone, setAdhocPhone] = useState("");
  const [adhocCompany, setAdhocCompany] = useState("");

  // Invoice Details
  const [invoiceNumber, setInvoiceNumber] = useState("INV/2026/11/001");
  const [issueDate, setIssueDate] = useState("2026-11-27");
  const [dueDate, setDueDate] = useState("2026-12-04");
  const [selectedBank, setSelectedBank] = useState("");

  // Project / Termin Mode specific fields
  const [projectName, setProjectName] = useState("");
  const [contractTotal, setContractTotal] = useState<number>(50000000);
  const [milestoneStage, setMilestoneStage] = useState("DP 30%");

  // Tax Toggle
  const [taxEnabled, setTaxEnabled] = useState(false);
  const [taxType, setTaxType] = useState<"11" | "12" | "2" | "custom">("11");
  const [customTaxRate] = useState<number>(10);

  // Items
  const [items, setItems] = useState<ItemRow[]>([
    {
      id: "item-1",
      title: "Jasa Konsultasi / Layanan Profesional",
      description: "Pengerjaan layanan sesuai kesepakatan",
      quantity: 1,
      unit: "paket",
      unitPrice: 1500000,
      discountPercent: 0,
      amount: 1500000,
    },
  ]);

  // Overall Discount
  const [overallDiscount, setOverallDiscount] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load clients and banks
  useEffect(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const rand = Math.floor(100 + Math.random() * 900);
    setInvoiceNumber(`INV/${year}/${month}/${rand}`);
    setIssueDate(now.toISOString().slice(0, 10));
    setDueDate(new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));

    fetch("/api/clients")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setClients(data);
          setSelectedClientId(data[0].id);
          setClientType("registered");
        } else {
          setClients([]);
          setClientType("adhoc");
        }
      })
      .catch(() => {});

    fetch("/api/banks")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setBanks(data);
          setSelectedBank(data[0].id);
        }
      })
      .catch(() => {});
  }, []);

  // Calculations
  const subtotal = items.reduce((acc, curr) => acc + (curr.amount || 0), 0);
  const afterDiscount = Math.max(0, subtotal - overallDiscount);

  const effectiveTaxRate = !taxEnabled
    ? 0
    : taxType === "11"
    ? 11
    : taxType === "12"
    ? 12
    : taxType === "2"
    ? 2
    : customTaxRate;

  const taxAmount = taxEnabled ? (afterDiscount * effectiveTaxRate) / 100 : 0;
  const grandTotal = afterDiscount + taxAmount;

  // Handler: Change Mode
  const handleModeChange = (newMode: InvoiceMode) => {
    setMode(newMode);
    if (newMode === "service") {
      setItems([
        {
          id: "item-1",
          title: "Jasa Layanan Profesional",
          description: "Rincian pengerjaan jasa",
          quantity: 1,
          unit: "paket",
          unitPrice: 2500000,
          discountPercent: 0,
          amount: 2500000,
        },
      ]);
    } else if (newMode === "product") {
      setItems([
        {
          id: "item-1",
          title: "Produk Fisik / Barang Dagangan",
          description: "Deskripsi barang",
          quantity: 10,
          unit: "pcs",
          unitPrice: 100000,
          discountPercent: 0,
          amount: 1000000,
        },
      ]);
    } else {
      const dpAmount = (contractTotal * 30) / 100;
      setItems([
        {
          id: "item-1",
          title: "Termin 1 (Uang Muka 30%)",
          description: "Kickoff proyek dan tahap awal",
          quantity: 1,
          unit: "termin",
          unitPrice: dpAmount,
          discountPercent: 0,
          amount: dpAmount,
        },
      ]);
    }
  };

  const updateItem = (id: string, field: keyof ItemRow, val: string | number) => {
    setItems((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        const updated = { ...row, [field]: val };
        const q = Number(updated.quantity) || 0;
        const p = Number(updated.unitPrice) || 0;
        const d = Number(updated.discountPercent) || 0;
        const base = q * p;
        updated.amount = Math.max(0, base - (base * d) / 100);
        return updated;
      })
    );
  };

  const addItem = () => {
    const newItem: ItemRow = {
      id: `item-${Date.now()}`,
      title: "",
      description: "",
      quantity: 1,
      unit: mode === "product" ? "pcs" : mode === "service" ? "jam" : "termin",
      unitPrice: 0,
      discountPercent: 0,
      amount: 0,
    };
    setItems((prev) => [...prev, newItem]);
  };

  const removeItem = (id: string) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleSave = async (targetStatus: "DRAFT" | "SENT") => {
    setIsSubmitting(true);
    try {
      let finalClientId = selectedClientId;

      // Jika ad-hoc client, daftarkan klien terlebih dahulu
      if (clientType === "adhoc") {
        if (!adhocName || !adhocEmail || !adhocPhone) {
          alert("Nama, email, dan nomor WhatsApp klien wajib diisi");
          setIsSubmitting(false);
          return;
        }

        const clientRes = await fetch("/api/clients", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: adhocName,
            email: adhocEmail,
            phone: adhocPhone,
            companyName: adhocCompany || null,
          }),
        });

        if (!clientRes.ok) {
          const err = await clientRes.json();
          alert(err.message || "Gagal mendaftarkan klien baru");
          setIsSubmitting(false);
          return;
        }

        const createdClient = await clientRes.json();
        finalClientId = createdClient.id;
      }

      if (!finalClientId) {
        alert("Pilih atau masukkan data pelanggan terlebih dahulu.");
        setIsSubmitting(false);
        return;
      }

      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: finalClientId,
          bankAccountId: selectedBank || null,
          invoiceNumber,
          invoiceMode: mode,
          issueDate,
          dueDate,
          taxEnabled,
          taxRate: effectiveTaxRate,
          discountAmount: overallDiscount,
          projectName: mode === "project_milestone" ? projectName : undefined,
          contractTotal: mode === "project_milestone" ? contractTotal : undefined,
          items: items.map((it) => ({
            title:
              it.title ||
              (mode === "service"
                ? "Jasa Profesional"
                : mode === "product"
                ? "Produk Fisik"
                : "Termin"),
            description: it.description,
            quantity: it.quantity,
            unit: it.unit,
            unitPrice: it.unitPrice,
            discountPercent: it.discountPercent,
          })),
        }),
      });

      const data = await res.json();
      if (res.ok && data.id) {
        if (targetStatus === "SENT") {
          await fetch(`/api/invoices/${data.id}/status`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: "SENT" }),
          });
        }
        router.push("/dashboard/invoices");
        router.refresh();
      } else {
        alert(data.message || "Gagal menyimpan invoice.");
      }
    } catch {
      alert("Terjadi kesalahan koneksi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 animate-slide-up">
      {/* Top Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/invoices"
            className="w-10 h-10 rounded-xl bg-white border border-[var(--color-border)] flex items-center justify-center text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-sunken)] active:scale-95 transition-transform"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="font-display font-bold text-xl md:text-2xl text-[var(--color-ink)]">
              Buat Tagihan Baru
            </h1>
            <p className="text-xs text-[var(--color-ink-faint)]">
              Siklus 1: Formulir Pembuatan Invoice Adaptif (SRS FR-06 - FR-12)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={isSubmitting}
            onClick={() => handleSave("DRAFT")}
          >
            Simpan Draft
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={isSubmitting}
            onClick={() => handleSave("SENT")}
          >
            Terbitkan & Kirim
          </Button>
        </div>
      </div>

      {/* Mode Selector Tabs */}
      <div className="bg-white p-2 rounded-2xl border border-[var(--color-border)] shadow-xs">
        <label className="text-xs font-semibold text-[var(--color-ink-muted)] px-2 mb-1.5 block">
          Pilih Kategori Sumber Tagihan (Adaptive Engine)
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => handleModeChange("service")}
            className={`py-3 px-3 rounded-xl text-xs md:text-sm font-semibold transition-all flex flex-col items-center justify-center gap-1 ${
              mode === "service"
                ? "bg-[var(--color-brand)] text-white shadow-md shadow-[var(--color-brand)]/20"
                : "text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-sunken)]"
            }`}
          >
            <span>✦ Jasa (Service)</span>
            <span className={`text-[10px] hidden md:inline font-normal ${mode === "service" ? "text-orange-100" : "text-[var(--color-ink-faint)]"}`}>
              Freelance, Konsultan, IT
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleModeChange("product")}
            className={`py-3 px-3 rounded-xl text-xs md:text-sm font-semibold transition-all flex flex-col items-center justify-center gap-1 ${
              mode === "product"
                ? "bg-[var(--color-brand)] text-white shadow-md shadow-[var(--color-brand)]/20"
                : "text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-sunken)]"
            }`}
          >
            <span>▣ Produk Fisik</span>
            <span className={`text-[10px] hidden md:inline font-normal ${mode === "product" ? "text-orange-100" : "text-[var(--color-ink-faint)]"}`}>
              UMKM, Supplier, Retail
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleModeChange("project_milestone")}
            className={`py-3 px-3 rounded-xl text-xs md:text-sm font-semibold transition-all flex flex-col items-center justify-center gap-1 ${
              mode === "project_milestone"
                ? "bg-[var(--color-brand)] text-white shadow-md shadow-[var(--color-brand)]/20"
                : "text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-sunken)]"
            }`}
          >
            <span>◈ Proyek / Termin</span>
            <span className={`text-[10px] hidden md:inline font-normal ${mode === "project_milestone" ? "text-orange-100" : "text-[var(--color-ink-faint)]"}`}>
              Agensi, Kontraktor, DP
            </span>
          </button>
        </div>
      </div>

      {/* Mode Special Info Banner */}
      {mode === "project_milestone" && (
        <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-[var(--color-brand)] font-semibold text-sm">
            <Sparkles size={16} />
            Mode Kontrak & Termin Aktif
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Input
              label="Nama Proyek / Kontrak"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="Cth: Pengembangan Aplikasi Mobile"
            />
            <Input
              label="Nilai Total Kontrak (Rp)"
              type="number"
              value={contractTotal}
              onChange={(e) => {
                const val = Number(e.target.value);
                setContractTotal(val);
                if (items[0]) {
                  updateItem(items[0].id, "unitPrice", (val * 30) / 100);
                }
              }}
            />
            <Select
              label="Tahap Termin Saat Ini"
              value={milestoneStage}
              onChange={(e) => {
                setMilestoneStage(e.target.value);
                if (e.target.value.includes("30%")) {
                  updateItem(items[0]?.id || "", "title", "Termin 1 (DP 30%)");
                  updateItem(items[0]?.id || "", "unitPrice", (contractTotal * 30) / 100);
                } else if (e.target.value.includes("50%")) {
                  updateItem(items[0]?.id || "", "title", "Termin 2 (Progress 50%)");
                  updateItem(items[0]?.id || "", "unitPrice", (contractTotal * 50) / 100);
                } else {
                  updateItem(items[0]?.id || "", "title", "Termin 3 (Pelunasan 20%)");
                  updateItem(items[0]?.id || "", "unitPrice", (contractTotal * 20) / 100);
                }
              }}
              options={[
                { value: "DP 30%", label: "Termin 1: Uang Muka (DP 30%)" },
                { value: "Progress 50%", label: "Termin 2: Progress (50%)" },
                { value: "Pelunasan 20%", label: "Termin 3: Pelunasan (20%)" },
              ]}
            />
          </div>
          <div className="text-xs text-[var(--color-ink-muted)] flex justify-between items-center bg-white/70 p-2.5 rounded-xl border border-orange-100">
            <span>Sisa Tagihan Setelah Termin Ini:</span>
            <span className="font-bold text-[var(--color-brand)] font-mono">
              {formatRupiah(Math.max(0, contractTotal - subtotal))}
            </span>
          </div>
        </div>
      )}

      {/* Invoice Meta Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Box Klien */}
        <div className="bg-white p-5 rounded-2xl border border-[var(--color-border)] shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-sm text-[var(--color-ink)] flex items-center gap-2">
              <Building2 size={16} className="text-[var(--color-brand)]" />
              Tujuan Tagihan (Pelanggan)
            </h2>
            <div className="flex gap-1 bg-[var(--color-surface-sunken)] p-1 rounded-xl text-xs">
              {clients.length > 0 && (
                <button
                  type="button"
                  onClick={() => setClientType("registered")}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                    clientType === "registered"
                      ? "bg-white text-[var(--color-ink)] shadow-xs"
                      : "text-[var(--color-ink-faint)]"
                  }`}
                >
                  Terdaftar
                </button>
              )}
              <button
                type="button"
                onClick={() => setClientType("adhoc")}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  clientType === "adhoc"
                    ? "bg-white text-[var(--color-ink)] shadow-xs"
                    : "text-[var(--color-ink-faint)]"
                }`}
              >
                + Klien Baru
              </button>
            </div>
          </div>

          {clientType === "registered" && clients.length > 0 ? (
            <div className="space-y-3">
              <Select
                label="Pilih Pelanggan Terdaftar"
                value={selectedClientId}
                onChange={(e) => setSelectedClientId(e.target.value)}
                options={clients.map((c) => ({
                  value: c.id,
                  label: `${c.companyName ? `${c.companyName} (${c.name})` : c.name} - ${c.phone}`,
                }))}
              />
            </div>
          ) : (
            <div className="space-y-3">
              <Input
                label="Nama Pelanggan / Kontak"
                placeholder="Cth: Budi Santoso"
                value={adhocName}
                onChange={(e) => setAdhocName(e.target.value)}
                required
              />
              <div className="grid grid-cols-2 gap-2">
                <Input
                  label="Email"
                  type="email"
                  placeholder="budi@email.com"
                  value={adhocEmail}
                  onChange={(e) => setAdhocEmail(e.target.value)}
                  required
                />
                <Input
                  label="WhatsApp / HP"
                  placeholder="08123456789"
                  value={adhocPhone}
                  onChange={(e) => setAdhocPhone(e.target.value)}
                  required
                />
              </div>
              <Input
                label="Nama Perusahaan / Bisnis Klien (Opsional)"
                placeholder="Cth: CV Berkah Alam"
                value={adhocCompany}
                onChange={(e) => setAdhocCompany(e.target.value)}
              />
            </div>
          )}
        </div>

        {/* Box Nomor & Rekening Bank */}
        <div className="bg-white p-5 rounded-2xl border border-[var(--color-border)] shadow-xs space-y-4">
          <h2 className="font-display font-bold text-sm text-[var(--color-ink)]">
            Informasi Tagihan & Rekening
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Nomor Tagihan"
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
              hint="Format invoice unik"
              required
            />
            {banks.length > 0 ? (
              <Select
                label="Rekening Bank Tujuan"
                value={selectedBank}
                onChange={(e) => setSelectedBank(e.target.value)}
                options={banks.map((b) => ({
                  value: b.id,
                  label: `${b.bankName} - ${b.accountNumber} (a.n. ${b.accountHolder})`,
                }))}
              />
            ) : (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[var(--color-ink-muted)]">
                  Rekening Bank Tujuan
                </label>
                <div className="p-2.5 rounded-xl bg-orange-50 border border-orange-200 text-xs text-orange-800">
                  Belum ada rekening. Atur di menu Setelan.
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Tanggal Terbit"
              type="date"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              required
            />
            <Input
              label="Jatuh Tempo"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              required
            />
          </div>
        </div>
      </div>

      {/* Adaptive Items Table */}
      <div className="bg-white rounded-2xl border border-[var(--color-border)] shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--color-border)] flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-base text-[var(--color-ink)]">
              Rincian Item ({mode === "service" ? "Jasa" : mode === "product" ? "Produk" : "Tahap Termin"})
            </h2>
            <p className="text-xs text-[var(--color-ink-faint)]">
              {mode === "service" && "Tarif per jam/hari/paket jasa (SRS FR-08)"}
              {mode === "product" && "Kuantitas, satuan, harga satuan, dan diskon item (%)"}
              {mode === "project_milestone" && "Tahap penagihan termin & sisa kontrak"}
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={addItem}>
            <Plus size={14} />
            Tambah Baris
          </Button>
        </div>

        <div className="divide-y divide-[var(--color-border)] p-2">
          {items.map((row, idx) => (
            <div key={row.id} className="p-3 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <span className="w-6 h-6 rounded-lg bg-[var(--color-surface-sunken)] flex items-center justify-center text-xs font-mono font-bold text-[var(--color-ink-muted)]">
                  {idx + 1}
                </span>
                <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-3">
                  {/* Judul & Deskripsi */}
                  <div className={mode === "service" ? "md:col-span-6" : mode === "product" ? "md:col-span-5" : "md:col-span-7"}>
                    <Input
                      placeholder={
                        mode === "service"
                          ? "Deskripsi Jasa / Layanan..."
                          : mode === "product"
                          ? "Nama Barang / SKU..."
                          : "Nama Termin..."
                      }
                      value={row.title}
                      onChange={(e) => updateItem(row.id, "title", e.target.value)}
                    />
                    <textarea
                      placeholder="Catatan / spesifikasi detail item..."
                      value={row.description}
                      onChange={(e) => updateItem(row.id, "description", e.target.value)}
                      rows={1}
                      className="w-full mt-1.5 px-3 py-1.5 bg-[var(--color-surface-raised)] border border-[var(--color-border)] rounded-lg text-xs text-[var(--color-ink)] outline-none resize-none"
                    />
                  </div>

                  {/* Kuantitas & Satuan */}
                  <div className="md:col-span-2 flex gap-1">
                    <Input
                      type="number"
                      placeholder="Qty"
                      value={row.quantity}
                      onChange={(e) => updateItem(row.id, "quantity", Number(e.target.value))}
                    />
                    <input
                      value={row.unit}
                      onChange={(e) => updateItem(row.id, "unit", e.target.value)}
                      className="w-16 h-11 px-2 text-center text-xs bg-[var(--color-surface-raised)] border border-[var(--color-border)] rounded-xl outline-none"
                      title="Satuan (jam, pcs, paket, dll)"
                    />
                  </div>

                  {/* Harga Satuan */}
                  <div className={mode === "product" ? "md:col-span-2" : "md:col-span-3"}>
                    <Input
                      type="number"
                      placeholder="Harga Satuan"
                      value={row.unitPrice}
                      onChange={(e) => updateItem(row.id, "unitPrice", Number(e.target.value))}
                      prefix="Rp"
                    />
                  </div>

                  {/* Diskon Item (%) */}
                  {mode === "product" && (
                    <div className="md:col-span-1">
                      <Input
                        type="number"
                        placeholder="0%"
                        value={row.discountPercent}
                        onChange={(e) => updateItem(row.id, "discountPercent", Number(e.target.value))}
                        suffix="%"
                      />
                    </div>
                  )}

                  {/* Total Baris */}
                  <div className="md:col-span-1 flex flex-col justify-center text-right">
                    <span className="text-[10px] text-[var(--color-ink-faint)]">Subtotal</span>
                    <span className="font-display font-bold text-xs text-[var(--color-ink)]">
                      {formatRupiah(row.amount)}
                    </span>
                  </div>
                </div>

                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem(row.id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors ml-1"
                    title="Hapus baris"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dynamic Tax & Summary Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Fitur Pajak Dinamis */}
        <div className="bg-white p-5 rounded-2xl border border-[var(--color-border)] shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display font-bold text-sm text-[var(--color-ink)]">
                Pajak Transaksi (Dynamic Tax Toggle)
              </h3>
              <p className="text-xs text-[var(--color-ink-faint)]">
                {taxEnabled ? "Pajak dihitung otomatis" : "Non-PKP / Freelancer (Pajak Rp 0)"}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={taxEnabled}
              onClick={() => setTaxEnabled(!taxEnabled)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                taxEnabled ? "bg-[var(--color-brand)]" : "bg-zinc-300"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  taxEnabled ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {taxEnabled && (
            <div className="p-3 bg-[var(--color-brand-muted)] border border-orange-200 rounded-xl space-y-3 animate-slide-up">
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setTaxType("11")}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold border ${
                    taxType === "11"
                      ? "bg-white border-[var(--color-brand)] text-[var(--color-brand)] shadow-xs"
                      : "bg-white/50 border-transparent text-[var(--color-ink-muted)]"
                  }`}
                >
                  PPN 11%
                </button>
                <button
                  type="button"
                  onClick={() => setTaxType("12")}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold border ${
                    taxType === "12"
                      ? "bg-white border-[var(--color-brand)] text-[var(--color-brand)] shadow-xs"
                      : "bg-white/50 border-transparent text-[var(--color-ink-muted)]"
                  }`}
                >
                  PPN 12%
                </button>
                <button
                  type="button"
                  onClick={() => setTaxType("2")}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold border ${
                    taxType === "2"
                      ? "bg-white border-[var(--color-brand)] text-[var(--color-brand)] shadow-xs"
                      : "bg-white/50 border-transparent text-[var(--color-ink-muted)]"
                  }`}
                >
                  PPh 23 (2%)
                </button>
              </div>

              <div className="text-xs text-[var(--color-ink-muted)] flex justify-between">
                <span>Tarif Diterapkan: <b>{effectiveTaxRate}%</b></span>
                <span>Nilai Pajak: <b>{formatRupiah(taxAmount)}</b></span>
              </div>
            </div>
          )}

          {/* Potongan / Diskon Tambahan */}
          <div className="pt-2 border-t border-[var(--color-border)]">
            <Input
              label="Diskon Tambahan Faktur (Rp)"
              type="number"
              placeholder="0"
              value={overallDiscount}
              onChange={(e) => setOverallDiscount(Number(e.target.value))}
              prefix="Rp"
            />
          </div>
        </div>

        {/* Ringkasan Biaya Final */}
        <div className="bg-white p-5 rounded-2xl border border-[var(--color-border)] shadow-xs space-y-4 flex flex-col justify-between">
          <h3 className="font-display font-bold text-sm text-[var(--color-ink)]">
            Ringkasan Pembayaran
          </h3>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-[var(--color-ink-muted)]">
              <span>Subtotal Item</span>
              <span className="font-mono">{formatRupiah(subtotal)}</span>
            </div>

            {overallDiscount > 0 && (
              <div className="flex justify-between text-emerald-600 font-medium">
                <span>Diskon Keseluruhan</span>
                <span className="font-mono">- {formatRupiah(overallDiscount)}</span>
              </div>
            )}

            <div className="flex justify-between text-[var(--color-ink-muted)]">
              <span>Pajak ({taxEnabled ? `${effectiveTaxRate}%` : "Non-PKP 0%"})</span>
              <span className="font-mono">{formatRupiah(taxAmount)}</span>
            </div>

            <div className="border-t border-[var(--color-border)] pt-3 flex justify-between items-baseline">
              <span className="font-display font-bold text-base text-[var(--color-ink)]">
                Total Tagihan
              </span>
              <span className="font-display font-extrabold text-2xl text-[var(--color-brand)]">
                {formatRupiah(grandTotal)}
              </span>
            </div>
          </div>

          <div className="pt-2">
            <Button
              variant="primary"
              fullWidth
              size="lg"
              loading={isSubmitting}
              onClick={() => handleSave("SENT")}
            >
              Simpan & Terbitkan Invoice
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
