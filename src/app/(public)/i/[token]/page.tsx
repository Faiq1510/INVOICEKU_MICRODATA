"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams } from "next/navigation";
import {
  Building2,
  Calendar,
  CreditCard,
  UploadCloud,
  CheckCircle2,
  FileCheck,
  AlertCircle,
  Copy,
  Check,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { StatusBadge } from "@/components/ui/Badge";
import { formatRupiah, formatTanggal } from "@/lib/format";

// Mock public invoice retrieved by random token
const mockPublicInvoice = {
  invoiceNumber: "INV/2026/11/012",
  status: "VIEWED", // Changed to VIEWED when client opens (SRS FR-18)
  issueDate: "2026-11-20",
  dueDate: "2026-11-30",
  businessName: "PT Microdata Indonesia",
  businessAddress: "Jl. Diponegoro No. 45, Bandung, Jawa Barat",
  businessPhone: "+62 811-2233-4455",
  clientName: "Studio Kreatif Bali (Ahmad Fauzi)",
  clientAddress: "Jl. Sunset Road No. 88, Kuta, Bali",
  items: [
    {
      title: "Desain UI/UX & High-Fidelity Prototype",
      desc: "Pengerjaan 12 Halaman User Flow Mobile & Desktop",
      qty: 1,
      unit: "paket",
      price: 4500000,
      total: 4500000,
    },
  ],
  subtotal: 4500000,
  tax: 0,
  totalAmount: 4500000,
  bankAccount: {
    bankName: "Bank Central Asia (BCA)",
    accountNumber: "8410294821",
    accountHolder: "PT MICRODATA INDONESIA",
  },
};

function ClientPublicInvoiceContent() {
  const params = useParams();
  const token = params?.token as string;

  const [inv, setInv] = useState({ ...mockPublicInvoice, id: "" });
  const [copiedBank, setCopiedBank] = useState(false);

  // Form State Konfirmasi Bukti Transfer (SRS FR-22)
  const [senderBank, setSenderBank] = useState("");
  const [senderName, setSenderName] = useState("");
  const [transferAmount, setTransferAmount] = useState<number>(inv.totalAmount);
  const [transferDate, setTransferDate] = useState("2026-11-26");
  const [fileUploaded, setFileUploaded] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    fetch(`/api/public/invoices/${token}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setInv({
            ...data,
            invoiceNumber: data.invoiceNumber,
            status: data.status,
            issueDate: data.issueDate ? data.issueDate.slice(0, 10) : "2026-11-20",
            dueDate: data.dueDate ? data.dueDate.slice(0, 10) : "2026-11-30",
            businessName: data.tenant?.name || "PT Microdata Indonesia",
            businessAddress: "Jl. Diponegoro No. 45, Bandung, Jawa Barat",
            businessPhone: "+62 811-2233-4455",
            clientName: `${data.client?.companyName || data.client?.name || ""} (${data.client?.name || ""})`,
            clientAddress: data.client?.address || "Indonesia",
            items: data.items?.map((it: any) => ({
              title: it.title,
              desc: it.description || "",
              qty: Number(it.quantity),
              unit: it.unit,
              price: Number(it.unitPrice),
              total: Number(it.amount),
            })) || [],
            subtotal: Number(data.subtotal),
            tax: Number(data.taxAmount),
            totalAmount: Number(data.totalAmount),
            bankAccount: {
              bankName: data.bankAccount?.bankName || "Bank Central Asia (BCA)",
              accountNumber: data.bankAccount?.accountNumber || "8410294821",
              accountHolder: data.bankAccount?.accountHolder || "PT MICRODATA INDONESIA",
            },
          });
          setTransferAmount(Number(data.totalAmount));
        }
      })
      .catch(() => {});
  }, [token]);

  const handleCopyAccount = () => {
    navigator.clipboard.writeText(inv.bankAccount.accountNumber);
    setCopiedBank(true);
    setTimeout(() => setCopiedBank(false), 2000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "application/pdf"].includes(file.type)) {
      setFileUploaded(null);
      setUploadError("Pilih file JPG, PNG, atau PDF.");
      e.target.value = "";
      return;
    }
    if (file.size < 1 || file.size > 5 * 1024 * 1024) {
      setFileUploaded(null);
      setUploadError("Ukuran file harus lebih dari 0 dan maksimal 5 MB.");
      e.target.value = "";
      return;
    }

    setUploadError(null);
    setFileUploaded(file);
  };

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setUploadError(null);

    try {
      if (!token || !inv.id || !fileUploaded) {
        throw new Error("Invoice atau berkas bukti pembayaran tidak tersedia.");
      }

      const urlRes = await fetch("/api/upload/proof-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceId: inv.id,
          publicToken: token,
          contentType: fileUploaded.type,
          size: fileUploaded.size,
        }),
      });
      const uploadData = await urlRes.json();
      if (!urlRes.ok) {
        throw new Error(uploadData.message || "Gagal menyiapkan unggahan bukti.");
      }

      const uploadForm = new FormData();
      Object.entries(uploadData.fields).forEach(([key, value]) => {
        uploadForm.append(key, String(value));
      });
      uploadForm.append("file", fileUploaded);

      const uploadRes = await fetch(uploadData.uploadUrl, {
        method: "POST",
        body: uploadForm,
      });
      if (!uploadRes.ok) {
        throw new Error("MinIO menolak unggahan bukti pembayaran.");
      }

      const paymentRes = await fetch("/api/public/payments/proof", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceId: inv.id,
          publicToken: token,
          amount: transferAmount,
          paymentDate: transferDate,
          senderBankName: senderBank || "Bank Transfer",
          senderAccountName: senderName || "Pengirim",
          proofMinioPath: uploadData.objectPath,
        }),
      });
      const paymentData = await paymentRes.json();
      if (!paymentRes.ok) {
        throw new Error(paymentData.message || "Gagal mengirim bukti pembayaran.");
      }

      setSubmittedSuccess(true);
      setInv((prev) => ({ ...prev, status: "PENDING_VERIFICATION" }));
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat mengirim bukti pembayaran.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[var(--color-surface-raised)] py-6 px-3 sm:px-6">
      <div className="max-w-2xl mx-auto space-y-6 animate-slide-up">
        {/* Kitabisa Header: Clean Brand & Security Badge */}
        <div className="bg-white rounded-3xl p-6 border border-[var(--color-border)] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[var(--color-brand)] flex items-center justify-center text-white font-extrabold text-lg">
                IK
              </div>
              <div>
                <p className="font-display font-extrabold text-base text-[var(--color-ink)]">
                  {inv.businessName}
                </p>
                <p className="text-xs text-[var(--color-ink-faint)]">Portal Tagihan Resmi Klien</p>
              </div>
            </div>
            <StatusBadge status={inv.status} />
          </div>

          {/* Nomor & Tanggal */}
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <p className="text-[var(--color-ink-faint)]">Nomor Tagihan</p>
              <p className="font-mono font-bold text-sm text-[var(--color-ink)] mt-0.5">
                {inv.invoiceNumber}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[var(--color-ink-faint)]">Jatuh Tempo</p>
              <p className="font-semibold text-red-600 mt-0.5">
                {formatTanggal(inv.dueDate)}
              </p>
            </div>
          </div>

          <div className="pt-2 text-xs text-[var(--color-ink-muted)] bg-[var(--color-surface-sunken)] p-3 rounded-2xl">
            <span className="font-medium text-[var(--color-ink)]">Ditujukan kepada: </span>
            {inv.clientName} • {inv.clientAddress}
          </div>
        </div>

        {/* Rincian Tagihan */}
        <div className="bg-white rounded-3xl p-6 border border-[var(--color-border)] shadow-xs space-y-4">
          <h2 className="font-display font-bold text-sm text-[var(--color-ink)]">
            Rincian Pembayaran
          </h2>

          <div className="space-y-3">
            {inv.items.map((it, i) => (
              <div key={i} className="flex justify-between items-start gap-4 pb-3 border-b border-[var(--color-border)]">
                <div>
                  <p className="text-sm font-semibold text-[var(--color-ink)]">{it.title}</p>
                  <p className="text-xs text-[var(--color-ink-muted)]">{it.desc}</p>
                  <p className="text-xs text-[var(--color-ink-faint)] mt-1 font-mono">
                    {it.qty} {it.unit} × {formatRupiah(it.price)}
                  </p>
                </div>
                <div className="text-right font-display font-bold text-sm text-[var(--color-ink)]">
                  {formatRupiah(it.total)}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 space-y-1.5 text-xs">
            <div className="flex justify-between text-[var(--color-ink-muted)]">
              <span>Subtotal</span>
              <span className="font-mono">{formatRupiah(inv.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[var(--color-ink-muted)]">
              <span>Pajak (0%)</span>
              <span className="font-mono">Rp 0</span>
            </div>
            <div className="flex justify-between items-baseline pt-3 border-t border-[var(--color-border)]">
              <span className="font-display font-bold text-base text-[var(--color-ink)]">
                Total Tagihan
              </span>
              <span className="font-display font-extrabold text-2xl text-[var(--color-brand)]">
                {formatRupiah(inv.totalAmount)}
              </span>
            </div>
          </div>
        </div>

        {/* Instruksi Transfer Bank (Kitabisa-style copyable card) */}
        <div className="bg-white rounded-3xl p-6 border border-[var(--color-border)] shadow-xs space-y-4">
          <div className="flex items-center gap-2 font-display font-bold text-sm text-[var(--color-ink)]">
            <CreditCard size={18} className="text-[var(--color-brand)]" />
            Instruksi Pembayaran Manual
          </div>
          <p className="text-xs text-[var(--color-ink-muted)] leading-relaxed">
            Silakan transfer tepat sejumlah total tagihan ke rekening bank resmi pemilik usaha berikut:
          </p>

          <div className="bg-gradient-to-r from-orange-50 to-amber-50 rounded-2xl p-4 border border-orange-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--color-brand-dark)]">
                {inv.bankAccount.bankName}
              </span>
              <span className="text-[10px] bg-orange-100 text-[var(--color-brand)] font-semibold px-2 py-0.5 rounded-full">
                Manual Transfer
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="font-mono font-extrabold text-xl text-[var(--color-ink)] tracking-wider">
                {inv.bankAccount.accountNumber}
              </span>
              <button
                type="button"
                onClick={handleCopyAccount}
                className="flex items-center gap-1 px-3 py-1.5 bg-white border border-orange-200 rounded-xl text-xs font-semibold text-[var(--color-brand)] hover:bg-orange-50 active:scale-95 transition-all"
              >
                {copiedBank ? <Check size={13} /> : <Copy size={13} />}
                {copiedBank ? "Tersalin" : "Salin"}
              </button>
            </div>

            <p className="text-xs text-[var(--color-ink-muted)]">
              Atas Nama: <b className="text-[var(--color-ink)]">{inv.bankAccount.accountHolder}</b>
            </p>
          </div>
        </div>

        {/* Siklus 4: Formulir Unggah Bukti Bayar Klien (Collect Payment & MinIO) */}
        <div className="bg-white rounded-3xl p-6 border border-[var(--color-border)] shadow-xs space-y-4">
          <div className="flex items-center gap-2 font-display font-bold text-base text-[var(--color-ink)]">
            <UploadCloud size={20} className="text-[var(--color-brand)]" />
            Konfirmasi & Unggah Bukti Transfer (Siklus 4)
          </div>

          {submittedSuccess ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-center space-y-3 animate-slide-up">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 size={24} />
              </div>
              <h3 className="font-display font-bold text-base text-emerald-900">
                Bukti Transfer Berhasil Dikirim!
              </h3>
              <p className="text-xs text-emerald-700 leading-relaxed max-w-md mx-auto">
                Status invoice telah otomatis diperbarui menjadi <b>PENDING_VERIFICATION</b>. Pemilik usaha sedang memverifikasi dana Anda. Kuitansi PDF resmi akan otomatis diterbitkan setelah dana dicocokkan.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmitProof} className="space-y-4">
              <p className="text-xs text-[var(--color-ink-muted)]">
                Setelah mentransfer, isi data singkat berikut dan sertakan foto bukti pembayaran agar pemilik usaha dapat segera merekonsiliasi.
              </p>
              {uploadError && (
                <p role="alert" className="text-sm text-rose-700">
                  {uploadError}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Bank Pengirim"
                  placeholder="Cth: BCA, Mandiri, BRI"
                  value={senderBank}
                  onChange={(e) => setSenderBank(e.target.value)}
                  required
                />
                <Input
                  label="Nama Pemilik Rekening Pengirim"
                  placeholder="Cth: Ahmad Fauzi"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Nominal Ditransfer (Rp)"
                  type="number"
                  value={transferAmount}
                  onChange={(e) => setTransferAmount(Number(e.target.value))}
                  required
                  prefix="Rp"
                />
                <Input
                  label="Tanggal Transfer"
                  type="date"
                  value={transferDate}
                  onChange={(e) => setTransferDate(e.target.value)}
                  required
                />
              </div>

              {/* Upload Box (Direct to MinIO) */}
              <div className="space-y-1">
                <label className="text-sm font-medium text-[var(--color-ink)]">
                  Foto Bukti Transfer (Maks 5 MB - JPG/PNG/PDF)
                </label>
                <div className="border-2 border-dashed border-[var(--color-border-strong)] hover:border-[var(--color-brand)] rounded-2xl p-6 text-center cursor-pointer transition-colors bg-[var(--color-surface-raised)] relative">
                  <input
                    type="file"
                    accept="image/png, image/jpeg, application/pdf"
                    onChange={handleFileUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    required
                  />
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-10 h-10 rounded-xl bg-orange-100 text-[var(--color-brand)] flex items-center justify-center">
                      <FileCheck size={20} />
                    </div>
                    {fileUploaded ? (
                      <p className="text-xs font-semibold text-[var(--color-brand)]">
                        {fileUploaded.name} ({(fileUploaded.size / 1024).toFixed(0)} KB)
                      </p>
                    ) : (
                      <>
                        <p className="text-xs font-semibold text-[var(--color-ink)]">
                          Klik atau seret foto screenshot bukti transfer ke sini
                        </p>
                        <p className="text-[11px] text-[var(--color-ink-faint)]">
                          Format JPG, PNG, atau PDF (NFR-06: maks. 5MB)
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                fullWidth
                size="lg"
                loading={isSubmitting}
                className="mt-2"
              >
                Konfirmasi & Kirim Bukti Transfer
              </Button>
            </form>
          )}
        </div>

        {/* Footer Security */}
        <div className="text-center text-xs text-[var(--color-ink-faint)] flex items-center justify-center gap-1.5 py-4">
          <ShieldCheck size={14} className="text-emerald-600" />
          <span>Transaksi terenkripsi & diproteksi resmi oleh sistem InvoiceKu Multi-Tenant</span>
        </div>
      </div>
    </div>
  );
}

export default function ClientPublicInvoicePage() {
  return (
    <Suspense fallback={<div className="min-h-dvh flex items-center justify-center text-sm text-[var(--color-ink-faint)]">Memuat tagihan resmi...</div>}>
      <ClientPublicInvoiceContent />
    </Suspense>
  );
}
