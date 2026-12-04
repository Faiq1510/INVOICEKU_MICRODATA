"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams } from "next/navigation";
import {
  CreditCard,
  UploadCloud,
  CheckCircle2,
  FileCheck,
  Copy,
  Check,
  ShieldCheck,
  FileDown,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { StatusBadge } from "@/components/ui/Badge";
import { InvoiceApi, PaymentApi, type InvoiceRecord } from "@/lib/api";
import { formatRupiah, formatTanggal } from "@/lib/format";

function ClientPublicInvoiceContent() {
  const params = useParams();
  const token = typeof params?.token === "string" ? params.token : "";

  const [inv, setInv] = useState<InvoiceRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [copiedBank, setCopiedBank] = useState(false);

  // Form State Konfirmasi Bukti Transfer (SRS FR-22)
  const [senderBank, setSenderBank] = useState("");
  const [senderName, setSenderName] = useState("");
  const [transferAmount, setTransferAmount] = useState<number>(0);
  const [transferDate, setTransferDate] = useState("");
  const [fileUploaded, setFileUploaded] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let active = true;
    const todayIso = new Date().toISOString().slice(0, 10);
    InvoiceApi.getByToken(token)
      .then((data) => {
        if (!active) return;
        setInv(data);
        const total = Number(data.totalAmount) || 0;
        const paid = Number(data.paidAmount) || 0;
        setTransferAmount(Math.max(0, total - paid) || total);
        setTransferDate((prev) => prev || todayIso);
        setLoadError(null);
      })
      .catch((err) => {
        if (!active) return;
        setInv(null);
        setLoadError(
          err instanceof Error ? err.message : "Tautan invoice tidak ditemukan.",
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  if (isLoading) {
    return (
      <div className="min-h-dvh bg-[#F8F9FF] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-slate-200/80 text-center space-y-2 shadow-sm">
          <div className="w-8 h-8 rounded-full border-2 border-[#00AEF0] border-t-transparent animate-spin mx-auto" />
          <p className="text-xs font-medium text-slate-500">Memuat tagihan resmi...</p>
        </div>
      </div>
    );
  }

  if (loadError || !inv) {
    return (
      <div className="min-h-dvh bg-[#F8F9FF] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-rose-200 text-center space-y-3 shadow-sm">
          <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto" />
          <h1 className="text-base font-bold text-[#111C2D]">
            Invoice Tidak Ditemukan
          </h1>
          <p className="text-xs text-slate-500">
            {loadError || "Tautan tagihan sudah tidak valid atau telah dihapus."}
          </p>
        </div>
      </div>
    );
  }

  const totalAmount = Number(inv.totalAmount) || 0;
  const paidAmount = Number(inv.paidAmount) || 0;
  const remainingAmount = Math.max(0, totalAmount - paidAmount);
  const discountAmount = Number(inv.discountAmount) || 0;
  const taxRate = Number(inv.taxRate) || 0;
  const taxAmount = Number(inv.taxAmount) || 0;
  const latestRejected = inv.payments?.find(
    (p) => p.verificationStatus === "REJECTED",
  );
  const isPaidOrVoid = inv.status === "PAID" || inv.status === "VOID";

  const handleCopyAccount = () => {
    if (!inv.bankAccount?.accountNumber) return;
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
      const uploadData = (await urlRes.json()) as {
        message?: string;
        uploadUrl?: string;
        fields?: Record<string, string>;
        objectPath?: string;
      };
      if (!urlRes.ok || !uploadData.uploadUrl || !uploadData.fields || !uploadData.objectPath) {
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

      await PaymentApi.submitProof({
        invoiceId: inv.id,
        publicToken: token,
        amount: transferAmount,
        paymentDate: transferDate,
        senderBankName: senderBank || "Bank Transfer",
        senderAccountName: senderName || "Pengirim",
        proofMinioPath: uploadData.objectPath,
      });

      setSubmittedSuccess(true);
      setInv((prev) => (prev ? { ...prev, status: "PENDING_VERIFICATION" } : prev));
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
    <div className="min-h-dvh bg-[#F8F9FF] py-6 px-3 sm:px-6">
      <div className="max-w-xl mx-auto space-y-5 animate-slide-up">
        {/* Header Portal Resmi */}
        <div className="rounded-3xl bg-white border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="bg-[#0a2540] text-white p-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-[#00AEF0] flex items-center justify-center text-white font-extrabold text-base shrink-0">
                {(inv.tenant?.name || "IK").slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="font-bold text-base truncate">
                  {inv.tenant?.name || "InvoiceKu"}
                </p>
                <p className="text-[11px] text-sky-200">Portal Tagihan Resmi Klien</p>
              </div>
            </div>
            <StatusBadge status={inv.status} />
          </div>

          <div className="p-5 space-y-4">
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-slate-400">Nomor Tagihan</p>
                <p className="font-mono font-bold text-sm text-[#111C2D] mt-0.5">
                  {inv.invoiceNumber}
                </p>
              </div>
              <div className="text-right">
                <p className="text-slate-400">Jatuh Tempo</p>
                <p className="font-semibold text-rose-600 mt-0.5">
                  {formatTanggal(inv.dueDate)}
                </p>
              </div>
            </div>

            <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200/70 p-3 rounded-2xl">
              <span className="font-bold text-[#111C2D]">Ditujukan kepada: </span>
              {inv.client.companyName
                ? `${inv.client.companyName} (${inv.client.name})`
                : inv.client.name}
              {inv.client.address ? ` · ${inv.client.address}` : ""}
            </div>

            <div className="flex items-center gap-2">
              <a
                href={`/api/public/invoices/${token}/pdf`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 h-10 rounded-xl bg-sky-50 border border-sky-200 text-[#00658D] hover:bg-sky-100 text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <FileDown className="w-4 h-4" />
                <span>Unduh PDF Invoice</span>
              </a>
              {inv.status === "PAID" && (
                <a
                  href={`/api/public/invoices/${token}/pdf?type=receipt`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <FileDown className="w-4 h-4" />
                  <span>Unduh Kuitansi</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Rincian Tagihan */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-4">
          <h2 className="font-bold text-sm text-[#111C2D]">
            Rincian Pembayaran
          </h2>

          <div className="space-y-3">
            {inv.items.map((it) => (
              <div
                key={it.id}
                className="flex justify-between items-start gap-4 pb-3 border-b border-slate-100"
              >
                <div>
                  <p className="text-sm font-semibold text-[#111C2D]">{it.title}</p>
                  {it.description && (
                    <p className="text-xs text-slate-500">{it.description}</p>
                  )}
                  <p className="text-xs text-slate-400 mt-1 font-mono">
                    {Number(it.quantity)} {it.unit} × {formatRupiah(it.unitPrice)}
                    {Number(it.discountPercent) > 0
                      ? ` (-${Number(it.discountPercent)}%)`
                      : ""}
                  </p>
                </div>
                <div className="text-right font-bold text-sm text-[#111C2D] tabular-nums">
                  {formatRupiah(it.amount)}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-1 space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-mono">{formatRupiah(inv.subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-rose-600">
                <span>Diskon</span>
                <span className="font-mono">− {formatRupiah(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Pajak ({inv.taxEnabled ? `${taxRate}%` : "0%"})</span>
              <span className="font-mono">{formatRupiah(taxAmount)}</span>
            </div>
            <div className="flex justify-between items-baseline pt-3 border-t border-slate-200">
              <span className="font-bold text-base text-[#111C2D]">
                Total Tagihan
              </span>
              <span className="font-extrabold text-2xl text-[#00658D] tabular-nums">
                {formatRupiah(totalAmount)}
              </span>
            </div>
            {paidAmount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold pt-1">
                <span>Sudah Dibayar ({remainingAmount > 0 ? `Sisa: ${formatRupiah(remainingAmount)}` : "Lunas"})</span>
                <span className="font-mono">{formatRupiah(paidAmount)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Instruksi Transfer Bank */}
        {inv.bankAccount && !isPaidOrVoid && (
          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3.5">
            <div className="flex items-center gap-2 font-bold text-sm text-[#111C2D]">
              <CreditCard size={18} className="text-[#00AEF0]" />
              <span>Instruksi Pembayaran Manual</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Silakan transfer sejumlah total tagihan ke rekening resmi berikut:
            </p>

            <div className="bg-sky-50/70 rounded-2xl p-4 border border-sky-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#00658D]">
                  {inv.bankAccount.bankName}
                </span>
                <span className="text-[10px] bg-white text-[#00658D] border border-sky-200 font-semibold px-2.5 py-0.5 rounded-full">
                  Transfer Manual
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-extrabold text-xl text-[#111C2D] tracking-wider">
                  {inv.bankAccount.accountNumber}
                </span>
                <button
                  type="button"
                  onClick={handleCopyAccount}
                  className="flex items-center gap-1 px-3 py-1.5 bg-white border border-sky-200 rounded-xl text-xs font-semibold text-[#00658D] hover:bg-sky-50 active:scale-95 transition-all cursor-pointer"
                >
                  {copiedBank ? <Check size={13} /> : <Copy size={13} />}
                  {copiedBank ? "Tersalin" : "Salin"}
                </button>
              </div>

              <p className="text-xs text-slate-600">
                Atas Nama: <b className="text-[#111C2D]">{inv.bankAccount.accountHolder}</b>
              </p>
            </div>
          </div>
        )}

        {/* Unggah Bukti Transfer */}
        {!isPaidOrVoid && (
          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center gap-2 font-bold text-base text-[#111C2D]">
              <UploadCloud size={20} className="text-[#00AEF0]" />
              <span>Konfirmasi &amp; Unggah Bukti Transfer</span>
            </div>

            {latestRejected && !submittedSuccess && inv.status !== "PENDING_VERIFICATION" && (
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-800 space-y-1">
                <p className="font-bold">Bukti sebelumnya ditolak oleh pemilik usaha:</p>
                <p>{latestRejected.rejectionReason || "Silakan unggah ulang bukti transfer yang valid."}</p>
              </div>
            )}

            {submittedSuccess || inv.status === "PENDING_VERIFICATION" ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-center space-y-3 animate-slide-up">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 size={24} />
                </div>
                <h3 className="font-bold text-base text-emerald-900">
                  Bukti Transfer Sedang Diverifikasi
                </h3>
                <p className="text-xs text-emerald-700 leading-relaxed max-w-md mx-auto">
                  Bukti transfer Anda telah diterima dan sedang dicek mutasinya oleh {inv.tenant?.name || "pemilik usaha"}.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitProof} className="space-y-4">
                <p className="text-xs text-slate-500">
                  Setelah mentransfer, isi data berikut dan sertakan foto/PDF bukti pembayaran.
                </p>
                {uploadError && (
                  <p role="alert" className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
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

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Foto / PDF Bukti Transfer (Maks 5 MB)
                  </label>
                  <div className="border-2 border-dashed border-slate-300 hover:border-[#00AEF0] rounded-2xl p-6 text-center cursor-pointer transition-colors bg-slate-50 relative">
                    <input
                      type="file"
                      accept="image/png, image/jpeg, application/pdf"
                      onChange={handleFileUpload}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                      required
                    />
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-10 h-10 rounded-xl bg-sky-100 text-[#00658D] flex items-center justify-center">
                        <FileCheck size={20} />
                      </div>
                      {fileUploaded ? (
                        <p className="text-xs font-semibold text-[#00658D]">
                          {fileUploaded.name} ({(fileUploaded.size / 1024).toFixed(0)} KB)
                        </p>
                      ) : (
                        <>
                          <p className="text-xs font-semibold text-[#111C2D]">
                            Klik atau pilih screenshot bukti transfer
                          </p>
                          <p className="text-[11px] text-slate-400">
                            Format JPG, PNG, atau PDF (maks. 5 MB)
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
                >
                  Konfirmasi &amp; Kirim Bukti Transfer
                </Button>
              </form>
            )}
          </div>
        )}

        <div className="text-center text-xs text-slate-400 flex items-center justify-center gap-1.5 py-4">
          <ShieldCheck size={14} className="text-emerald-600" />
          <span>Transaksi terenkripsi &amp; diproteksi oleh sistem InvoiceKu</span>
        </div>
      </div>
    </div>
  );
}

export default function ClientPublicInvoicePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh flex items-center justify-center text-sm text-slate-500">
          Memuat tagihan resmi...
        </div>
      }
    >
      <ClientPublicInvoiceContent />
    </Suspense>
  );
}
