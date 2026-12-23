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
  QrCode,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/Badge";
import { InvoiceApi, PaymentApi, type InvoiceRecord } from "@/lib/api";
import { formatRupiah, formatTanggal } from "@/lib/format";

const cardStyle: React.CSSProperties = {
  background:
    "linear-gradient(135deg, rgba(255, 255, 255, 0.74) 0%, rgba(255, 255, 255, 0.46) 52%, rgba(222, 247, 233, 0.56) 100%)",
  backdropFilter: "blur(22px) saturate(190%) contrast(1.03)",
  WebkitBackdropFilter: "blur(22px) saturate(190%) contrast(1.03)",
  border: "1px solid rgba(255, 255, 255, 0.94)",
  boxShadow:
    "inset 0 2px 1px rgba(255, 255, 255, 1), inset 0 -1px 2px rgba(0, 84, 58, 0.08), inset 1px 0 2px rgba(255, 255, 255, 0.76), 0 10px 28px -10px rgba(0, 84, 58, 0.14)",
};

const crystalInsetStyle: React.CSSProperties = {
  background:
    "linear-gradient(135deg, rgba(220, 252, 231, 0.56) 0%, rgba(255, 255, 255, 0.72) 100%)",
  backdropFilter: "blur(12px) saturate(165%)",
  WebkitBackdropFilter: "blur(12px) saturate(165%)",
  border: "1px solid rgba(167, 243, 208, 0.72)",
  boxShadow:
    "inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 2px 8px -4px rgba(0, 84, 58, 0.08)",
};

const crystalPillBtnStyle: React.CSSProperties = {
  background:
    "linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.58) 55%, rgba(226, 248, 236, 0.62) 100%)",
  backdropFilter: "blur(14px) saturate(175%)",
  WebkitBackdropFilter: "blur(14px) saturate(175%)",
  border: "1px solid rgba(219, 229, 221, 0.95)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 1), inset 0 -1px 0 rgba(0, 84, 58, 0.06), 0 2px 8px -2px rgba(0, 84, 58, 0.08)",
};

const primaryBtnStyle: React.CSSProperties = {
  background: "linear-gradient(165deg, #0D6E4E 0%, #00543A 100%)",
  border: "1px solid rgba(198, 232, 212, 0.28)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 0.32), 0 3px 0 #003322, 0 10px 18px -6px rgba(0, 84, 58, 0.38)",
};

const inputClassName =
  "w-full min-h-[44px] rounded-full bg-white/80 border border-[#DBE5DD] px-4 py-2 text-sm text-[#151D19] placeholder:text-[#505E56]/60 focus:outline-none focus:border-[#00543A] focus:ring-2 focus:ring-[#00543A]/15 transition-colors";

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
          err instanceof Error
            ? err.message
            : "Tautan invoice tidak ditemukan.",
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
      <div className="min-h-dvh bg-[#F7FAF5] flex items-center justify-center p-6">
        <div
          className="max-w-md w-full rounded-[22px] p-8 text-center space-y-2.5"
          style={cardStyle}
        >
          <div className="w-8 h-8 rounded-full border-2 border-[#00543A] border-t-transparent animate-spin mx-auto" />
          <p className="text-xs font-medium text-[#505E56]">
            Memuat tagihan resmi...
          </p>
        </div>
      </div>
    );
  }

  if (loadError || !inv) {
    return (
      <div className="min-h-dvh bg-[#F7FAF5] flex items-center justify-center p-6">
        <div
          className="max-w-md w-full rounded-[22px] p-8 text-center space-y-3"
          style={cardStyle}
        >
          <AlertTriangle className="w-10 h-10 text-rose-600 mx-auto" />
          <h1 className="text-base font-bold text-[#151D19]">
            Invoice Tidak Ditemukan
          </h1>
          <p className="text-xs text-[#505E56]">
            {loadError ||
              "Tautan tagihan sudah tidak valid atau telah dihapus."}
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
  const qrisImageUrl =
    (inv.bankAccount as { qrisImageUrl?: string | null } | null)
      ?.qrisImageUrl || null;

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
        method?: "PUT" | "POST";
        uploadUrl?: string;
        fields?: Record<string, string>;
        objectPath?: string;
      };
      if (!urlRes.ok || !uploadData.uploadUrl || !uploadData.objectPath) {
        throw new Error(
          uploadData.message || "Gagal menyiapkan unggahan bukti.",
        );
      }

      let uploadRes: Response;
      if (uploadData.method === "PUT") {
        uploadRes = await fetch(uploadData.uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": fileUploaded.type },
          body: fileUploaded,
        });
      } else {
        if (!uploadData.fields) {
          throw new Error("Parameter form unggahan storage tidak lengkap.");
        }
        const uploadForm = new FormData();
        Object.entries(uploadData.fields).forEach(([key, value]) => {
          uploadForm.append(key, String(value));
        });
        uploadForm.append("file", fileUploaded);

        uploadRes = await fetch(uploadData.uploadUrl, {
          method: "POST",
          body: uploadForm,
        });
      }

      if (!uploadRes.ok) {
        throw new Error("Storage menolak unggahan bukti pembayaran.");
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
      setInv((prev) =>
        prev ? { ...prev, status: "PENDING_VERIFICATION" } : prev,
      );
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
    <div className="min-h-dvh bg-[#F7FAF5] py-6 px-4 sm:px-6 text-[#151D19]">
      <div className="max-w-md mx-auto flex flex-col gap-4">
        {/* Card 1: Portal Header & Ringkasan Invoice */}
        <section className="rounded-[22px] p-5 space-y-4" style={cardStyle}>
          <div className="flex items-center justify-between gap-2 border-b border-[#DBE5DD] pb-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#00543A] flex items-center justify-center text-white font-bold text-sm shrink-0">
                {(inv.tenant?.name || "IK").slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h1 className="font-semibold text-[15px] text-[#151D19] truncate">
                  {inv.tenant?.name || "InvoiceKu"}
                </h1>
                <p className="text-xs text-[#505E56] truncate">
                  Portal Tagihan Resmi Klien
                </p>
              </div>
            </div>
            {inv.status !== "VIEWED" && <StatusBadge status={inv.status} />}
          </div>

          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-[#505E56]">Nomor Tagihan</p>
              <p className="font-semibold text-[15px] text-[#151D19] tabular-nums truncate mt-0.5">
                {inv.invoiceNumber}
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xs text-[#505E56]">Jatuh Tempo</p>
              <p className="font-semibold text-[13px] text-[#793230] tabular-nums mt-0.5">
                {formatTanggal(inv.dueDate)}
              </p>
            </div>
          </div>

          <div className="rounded-full bg-white/70 border border-[#DBE5DD]/80 px-4 py-2 text-xs text-[#505E56]">
            <span className="font-semibold text-[#151D19]">
              Ditujukan kepada:{" "}
            </span>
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
              className="flex-1 min-h-[44px] rounded-full px-4 py-2 text-[13px] font-semibold text-[#151D19] flex items-center justify-center gap-2 transition-transform active:translate-y-[1px]"
              style={crystalPillBtnStyle}
            >
              <FileDown className="w-4 h-4 text-[#00543A]" />
              <span>Unduh PDF Invoice</span>
            </a>
            {inv.status === "PAID" && (
              <a
                href={`/api/public/invoices/${token}/pdf?type=receipt`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[44px] rounded-full px-4 py-2 text-[13px] font-semibold text-[#00543A] flex items-center justify-center gap-2 transition-transform active:translate-y-[1px]"
                style={crystalInsetStyle}
              >
                <FileDown className="w-4 h-4" />
                <span>Unduh Kuitansi</span>
              </a>
            )}
          </div>
        </section>

        {/* Card 2: Rincian Pembayaran */}
        <section className="rounded-[22px] p-5 space-y-4" style={cardStyle}>
          <h2 className="font-semibold text-[15px] text-[#151D19]">
            Rincian Pembayaran
          </h2>

          <div className="divide-y divide-[#DBE5DD]/70">
            {inv.items.map((it) => (
              <div
                key={it.id}
                className="py-2.5 first:pt-0 last:pb-0 flex justify-between items-start gap-4"
              >
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold text-[#151D19]">
                    {it.title}
                  </p>
                  {it.description && (
                    <p className="text-xs text-[#505E56] mt-0.5">
                      {it.description}
                    </p>
                  )}
                  <p className="text-xs text-[#505E56] mt-0.5 tabular-nums">
                    {Number(it.quantity)} {it.unit} ×{" "}
                    {formatRupiah(it.unitPrice)}
                    {Number(it.discountPercent) > 0
                      ? ` (-${Number(it.discountPercent)}%)`
                      : ""}
                  </p>
                </div>
                <div className="text-right font-semibold text-[15px] text-[#151D19] tabular-nums shrink-0">
                  {formatRupiah(it.amount)}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-[#DBE5DD] pt-3 space-y-2 text-sm">
            <div className="flex justify-between text-[#505E56]">
              <span>Subtotal</span>
              <span className="text-[#151D19] tabular-nums">
                {formatRupiah(inv.subtotal)}
              </span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-rose-600">
                <span>Diskon</span>
                <span className="tabular-nums">
                  − {formatRupiah(discountAmount)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-[#505E56]">
              <span className="tabular-nums">
                Pajak ({inv.taxEnabled ? `${taxRate}%` : "0%"})
              </span>
              <span className="text-[#151D19] tabular-nums">
                {formatRupiah(taxAmount)}
              </span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-[#DBE5DD]/70">
              <span className="font-semibold text-[15px] text-[#151D19]">
                Total Tagihan
              </span>
              <span className="font-bold text-lg text-[#00543A] tabular-nums">
                {formatRupiah(totalAmount)}
              </span>
            </div>
            {paidAmount > 0 && (
              <div className="flex justify-between text-xs text-[#00543A] font-semibold pt-1">
                <span>
                  Sudah Dibayar (
                  {remainingAmount > 0
                    ? `Sisa: ${formatRupiah(remainingAmount)}`
                    : "Lunas"}
                  )
                </span>
                <span className="tabular-nums">{formatRupiah(paidAmount)}</span>
              </div>
            )}
          </div>
        </section>

        {/* Card 3: Instruksi Pembayaran Manual & QRIS Statis */}
        {inv.bankAccount && !isPaidOrVoid && (
          <section className="rounded-[22px] p-5 space-y-3.5" style={cardStyle}>
            <div className="flex items-center gap-2 font-semibold text-[15px] text-[#151D19]">
              <CreditCard size={18} className="text-[#00543A]" />
              <span>Instruksi Pembayaran Manual</span>
            </div>
            <p className="text-xs text-[#505E56] leading-relaxed">
              {qrisImageUrl
                ? "Silakan transfer sejumlah total tagihan ke rekening resmi berikut atau pindai kode QRIS di bawah:"
                : "Silakan transfer sejumlah total tagihan ke rekening resmi berikut:"}
            </p>

            <div
              className="rounded-2xl p-4 space-y-2.5"
              style={crystalInsetStyle}
            >
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-[#00543A]">
                  {inv.bankAccount.bankName}
                </span>
                <span className="text-[11px] bg-white/80 text-[#00543A] border border-[#DBE5DD] font-medium px-2.5 py-0.5 rounded-full">
                  Transfer Manual
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[22px] text-[#151D19] tabular-nums tracking-tight">
                  {inv.bankAccount.accountNumber}
                </span>
                <button
                  type="button"
                  onClick={handleCopyAccount}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-medium text-[#151D19] transition-transform active:translate-y-[1px] cursor-pointer shrink-0"
                  style={crystalPillBtnStyle}
                >
                  {copiedBank ? (
                    <Check size={13} className="text-[#00543A]" />
                  ) : (
                    <Copy size={13} className="text-[#00543A]" />
                  )}
                  <span>{copiedBank ? "Tersalin" : "Salin"}</span>
                </button>
              </div>

              <p className="text-xs text-[#505E56]">
                Atas Nama:{" "}
                <span className="font-semibold text-[#151D19]">
                  {inv.bankAccount.accountHolder}
                </span>
              </p>
            </div>

            {qrisImageUrl && (
              <div
                className="rounded-2xl p-3.5 space-y-2.5 text-center"
                style={crystalInsetStyle}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#00543A]">
                    <QrCode size={15} />
                    <span>Pembayaran via QRIS</span>
                  </span>
                  <span className="text-[11px] bg-white/80 text-[#00543A] border border-[#DBE5DD] font-medium px-2.5 py-0.5 rounded-full">
                    Scan QRIS
                  </span>
                </div>

                {qrisImageUrl === "BUILTIN_SAMPLE_QRIS" ? (
                  <div className="w-full rounded-xl border border-[#DBE5DD] bg-white py-6 flex flex-col items-center justify-center gap-2 text-[#00543A]">
                    <QrCode className="w-44 h-44 stroke-[1.4]" />
                    <span className="text-[11px] font-bold tracking-widest uppercase text-[#505E56]">
                      QRIS Contoh Tenant
                    </span>
                  </div>
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={qrisImageUrl}
                    alt={`QRIS ${inv.bankAccount.accountHolder || inv.bankAccount.bankName}`}
                    className="w-full h-auto max-h-[65vh] rounded-xl bg-white object-contain shadow-xs"
                  />
                )}

                <p className="text-[11px] text-[#505E56] leading-relaxed">
                  Pindai kode QRIS di atas melalui m-Banking atau e-Wallet
                  sesuai nominal tagihan.
                </p>
              </div>
            )}
          </section>
        )}

        {/* Card 4: Konfirmasi & Unggah Bukti Transfer */}
        {!isPaidOrVoid && (
          <section className="rounded-[22px] p-5 space-y-4" style={cardStyle}>
            <div className="flex items-center gap-2 font-semibold text-[15px] text-[#151D19]">
              <UploadCloud size={18} className="text-[#00543A]" />
              <span>Konfirmasi &amp; Unggah Bukti Transfer</span>
            </div>

            {latestRejected &&
              !submittedSuccess &&
              inv.status !== "PENDING_VERIFICATION" && (
                <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-800 space-y-1">
                  <p className="font-bold">
                    Bukti sebelumnya ditolak oleh pemilik usaha:
                  </p>
                  <p>
                    {latestRejected.rejectionReason ||
                      "Silakan unggah ulang bukti transfer yang valid."}
                  </p>
                </div>
              )}

            {submittedSuccess || inv.status === "PENDING_VERIFICATION" ? (
              <div
                className="rounded-2xl p-5 text-center space-y-3"
                style={crystalInsetStyle}
              >
                <div className="w-12 h-12 rounded-full bg-[#C6E8D4] text-[#00543A] flex items-center justify-center mx-auto">
                  <CheckCircle2 size={24} />
                </div>
                <h3 className="font-bold text-base text-[#151D19]">
                  Bukti Transfer Sedang Diverifikasi
                </h3>
                <p className="text-xs text-[#505E56] leading-relaxed max-w-md mx-auto">
                  Bukti transfer Anda telah diterima dan sedang dicek mutasinya
                  oleh {inv.tenant?.name || "pemilik usaha"}.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitProof} className="space-y-4">
                <p className="text-xs text-[#505E56]">
                  Setelah mentransfer, isi data berikut dan sertakan foto/PDF
                  bukti pembayaran.
                </p>
                {uploadError && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-2xl px-3.5 py-2.5"
                  >
                    {uploadError}
                  </p>
                )}

                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-semibold text-[#151D19]">
                    Bank Pengirim <span className="text-[#00543A]">*</span>
                  </span>
                  <input
                    type="text"
                    placeholder="Cth: BCA, Mandiri, BRI"
                    value={senderBank}
                    onChange={(e) => setSenderBank(e.target.value)}
                    required
                    className={inputClassName}
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-semibold text-[#151D19]">
                    Nama Pemilik Rekening Pengirim{" "}
                    <span className="text-[#00543A]">*</span>
                  </span>
                  <input
                    type="text"
                    placeholder="Cth: Ahmad Fauzi"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    required
                    className={inputClassName}
                  />
                </label>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="flex flex-col gap-1">
                    <span className="text-[13px] font-semibold text-[#151D19]">
                      Nominal (Rp) <span className="text-[#00543A]">*</span>
                    </span>
                    <div className="relative flex items-center">
                      <span className="absolute left-3.5 text-xs font-medium text-[#505E56]">
                        Rp
                      </span>
                      <input
                        type="number"
                        value={transferAmount}
                        onChange={(e) =>
                          setTransferAmount(Number(e.target.value))
                        }
                        required
                        className={`${inputClassName} pl-9 pr-3 tabular-nums`}
                      />
                    </div>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[13px] font-semibold text-[#151D19]">
                      Tanggal Transfer <span className="text-[#00543A]">*</span>
                    </span>
                    <input
                      type="date"
                      value={transferDate}
                      onChange={(e) => setTransferDate(e.target.value)}
                      required
                      className={`${inputClassName} px-3 text-xs tabular-nums`}
                    />
                  </label>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-[13px] font-semibold text-[#151D19]">
                    Foto / PDF Bukti Transfer (Maks 5 MB)
                  </span>
                  <label className="relative rounded-2xl border-2 border-dashed border-[#DBE5DD] hover:border-[#00543A] bg-white/60 p-6 flex flex-col items-center justify-center gap-2 text-center cursor-pointer transition-colors">
                    <input
                      type="file"
                      accept="image/png, image/jpeg, application/pdf"
                      onChange={handleFileUpload}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                      required
                    />
                    <div className="w-11 h-11 rounded-full bg-[#C6E8D4]/70 text-[#00543A] flex items-center justify-center">
                      <FileCheck size={20} />
                    </div>
                    {fileUploaded ? (
                      <p className="text-xs font-semibold text-[#00543A]">
                        {fileUploaded.name} (
                        {(fileUploaded.size / 1024).toFixed(0)} KB)
                      </p>
                    ) : (
                      <>
                        <p className="text-[13px] font-semibold text-[#151D19]">
                          Klik atau pilih screenshot bukti transfer
                        </p>
                        <p className="text-xs text-[#505E56]">
                          Format JPG, PNG, atau PDF (maks. 5 MB)
                        </p>
                      </>
                    )}
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full min-h-[48px] rounded-full px-5 py-3 text-[13px] font-semibold text-white flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 transition-transform active:translate-y-[1px]"
                  style={primaryBtnStyle}
                >
                  {isSubmitting
                    ? "Mengirim Bukti..."
                    : "Konfirmasi & Kirim Bukti Transfer"}
                </button>
              </form>
            )}
          </section>
        )}

        <footer className="pb-4 flex items-center justify-center gap-1.5 text-center text-xs text-[#505E56]">
          <ShieldCheck size={14} className="text-[#00543A] shrink-0" />
          <span>
            Transaksi terenkripsi &amp; diproteksi oleh sistem InvoiceKu
          </span>
        </footer>
      </div>
    </div>
  );
}

export default function ClientPublicInvoicePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh bg-[#F7FAF5] flex items-center justify-center text-sm text-[#505E56]">
          Memuat tagihan resmi...
        </div>
      }
    >
      <ClientPublicInvoiceContent />
    </Suspense>
  );
}
