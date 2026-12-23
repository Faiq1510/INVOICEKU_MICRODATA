// src/app/(owner)/invoices/[id]/verify/page.jsx
"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  FileText,
  ImageOff,
  Landmark,
  Receipt,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { InvoiceApi, PaymentApi } from "@/lib/api";
import { StatusBadge } from "@/components/ui/Badge";
import { formatRupiah, formatTanggal } from "@/lib/format";

const REJECT_PRESETS = [
  "Mutasi belum masuk ke rekening",
  "Nominal transfer tidak sesuai tagihan",
  "Foto bukti buram / terpotong",
];

const cardStyle = {
  background:
    "linear-gradient(145deg, rgba(255, 255, 255, 0.88) 0%, rgba(245, 251, 247, 0.74) 55%, rgba(229, 242, 234, 0.68) 100%)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 1), inset 0 -1px 0 rgba(0, 84, 58, 0.08), 0 5px 0 rgba(206, 224, 213, 0.85), 0 16px 32px -10px rgba(0, 84, 58, 0.15)",
};

const heroStyle = {
  background:
    "linear-gradient(155deg, #09684A 0%, #00543A 55%, #00422D 100%)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 0.28), inset 0 -1px 0 rgba(0, 24, 16, 0.25), 0 5px 0 #003322, 0 16px 32px -10px rgba(0, 56, 38, 0.36)",
};

const primaryBtnStyle = {
  background: "linear-gradient(165deg, #0D6E4E 0%, #00543A 100%)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 0.32), 0 3px 0 #003322, 0 10px 18px -6px rgba(0, 84, 58, 0.38)",
};

const pillBtnStyle = {
  background:
    "linear-gradient(160deg, rgba(255, 255, 255, 0.96) 0%, rgba(241, 245, 242, 0.84) 100%)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 1), 0 2px 0 rgba(206, 224, 213, 0.85), 0 6px 12px -6px rgba(0, 84, 58, 0.12)",
};

function VerifyInvoicePaymentContent() {
  const params = useParams();
  const router = useRouter();
  const id = String(params?.id || "");

  const [invoice, setInvoice] = useState(null);
  const [proofUrls, setProofUrls] = useState({});
  const [brokenImages, setBrokenImages] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [busyPaymentId, setBusyPaymentId] = useState(null);
  const [rejectingId, setRejectingId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [notice, setNotice] = useState(null);

  const applyVerifyData = useCallback(async (inv) => {
    setInvoice(inv);
    setLoadError(null);
    setBrokenImages({});

    const paymentsWithProof = (inv.payments || []).filter(
      (p) => p.proofMinioPath && p.proofMinioPath !== "manual-dashboard-entry",
    );
    const entries = await Promise.all(
      paymentsWithProof.map(async (p) => {
        try {
          const res = await PaymentApi.viewUrl(p.proofMinioPath);
          return [p.id, res.viewUrl];
        } catch {
          return [p.id, null];
        }
      }),
    );
    setProofUrls(Object.fromEntries(entries));
  }, []);

  const loadData = useCallback(async () => {
    if (!id) return;
    try {
      const inv = await InvoiceApi.get(id);
      await applyVerifyData(inv);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : "Gagal memuat data verifikasi.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [id, applyVerifyData]);

  useEffect(() => {
    if (!id) return;
    let active = true;
    InvoiceApi.get(id)
      .then((inv) => (active ? applyVerifyData(inv) : undefined))
      .catch((err) => {
        if (active) {
          setLoadError(
            err instanceof Error
              ? err.message
              : "Gagal memuat data verifikasi.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, applyVerifyData]);

  async function handleApprove(paymentId, settlementType) {
    setBusyPaymentId(paymentId);
    setNotice(null);
    try {
      const res = await PaymentApi.reconcile(paymentId, {
        status: "VERIFIED",
        settlementType,
      });
      setNotice({
        type: "success",
        text:
          res.status === "PAID"
            ? "Pembayaran diverifikasi LUNAS. Kuitansi resmi siap diterbitkan."
            : "Pembayaran sebagian (DP) berhasil dicatat.",
      });
      await loadData();
      if (res.status === "PAID") {
        setTimeout(() => router.push(`/invoices/${id}/receipt`), 900);
      }
    } catch (err) {
      setNotice({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Gagal memverifikasi pembayaran.",
      });
    } finally {
      setBusyPaymentId(null);
    }
  }

  async function handleReject(paymentId) {
    if (!rejectionReason.trim()) {
      setNotice({ type: "error", text: "Mohon tulis alasan penolakan." });
      return;
    }
    setBusyPaymentId(paymentId);
    setNotice(null);
    try {
      await PaymentApi.reconcile(paymentId, {
        status: "REJECTED",
        rejectionReason: rejectionReason.trim(),
      });
      setRejectingId(null);
      setRejectionReason("");
      setNotice({
        type: "success",
        text: "Bukti ditolak. Status tagihan dikembalikan agar klien dapat mengunggah ulang.",
      });
      await loadData();
    } catch (err) {
      setNotice({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Gagal menolak bukti pembayaran.",
      });
    } finally {
      setBusyPaymentId(null);
    }
  }

  if (isLoading) {
    return (
      <div className="h-44 animate-pulse rounded-[22px] border border-white/90 bg-[#E5F2EA]/60 p-8 text-center text-xs font-medium text-[#466555]">
        Memuat bukti transfer dari MinIO...
      </div>
    );
  }

  if (loadError || !invoice) {
    return (
      <div
        className="rounded-[22px] border border-rose-200 p-6 text-center space-y-3"
        style={cardStyle}
      >
        <p className="text-sm font-bold text-rose-700">
          {loadError || "Invoice tidak ditemukan"}
        </p>
        <Link
          href="/invoices"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#DBE5DD] text-xs font-bold text-[#172820]"
          style={pillBtnStyle}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Kembali
        </Link>
      </div>
    );
  }

  const allPayments = invoice.payments || [];
  const pendingPayments = allPayments.filter(
    (p) => p.verificationStatus === "PENDING",
  );
  const pastPayments = allPayments.filter(
    (p) => p.verificationStatus !== "PENDING",
  );
  const totalAmount = Number(invoice.totalAmount) || 0;
  const paidAmount = Number(invoice.paidAmount) || 0;
  const remaining = Math.max(0, totalAmount - paidAmount);
  const clientLabel =
    invoice.client?.companyName || invoice.client?.name || "Klien";

  return (
    <div className="flex flex-col w-full gap-4 pb-6">
      {/* Header Emerald Hero */}
      <section
        className="relative overflow-hidden rounded-[22px] border border-emerald-200/20 p-4 text-white space-y-3.5"
        style={heroStyle}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 -left-6 -right-6 h-28 blur-xl"
          style={{
            background:
              "radial-gradient(65% 85% at 22% 70%, rgba(198, 232, 212, 0.25) 0%, transparent 70%), radial-gradient(60% 85% at 82% 65%, rgba(37, 160, 119, 0.32) 0%, transparent 72%)",
          }}
        />

        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href={`/invoices/${invoice.id}`}
              aria-label="Kembali ke rincian invoice"
              className="w-9 h-9 rounded-full bg-white/14 border border-white/20 flex items-center justify-center text-white hover:bg-white/22 shrink-0 transition-colors active:scale-95"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-[15px] font-bold text-white truncate">
                  Verifikasi Bukti Bayar
                </h1>
                <StatusBadge status={invoice.status} size="sm" />
              </div>
              <p className="text-[11px] text-emerald-100/85 truncate mt-0.5 font-mono">
                {invoice.invoiceNumber} · {clientLabel}
              </p>
            </div>
          </div>
        </div>

        <div
          className="relative z-10 rounded-2xl border border-white/25 p-3.5 backdrop-blur-md flex items-center justify-between gap-3 text-xs"
          style={{
            background:
              "linear-gradient(135deg, rgba(255, 255, 255, 0.16) 0%, rgba(198, 232, 212, 0.08) 55%, rgba(13, 110, 78, 0.22) 100%)",
            boxShadow:
              "inset 0 1px 0 rgba(255, 255, 255, 0.34), inset 0 -1px 0 rgba(0, 33, 20, 0.18)",
          }}
        >
          <div>
            <span className="text-emerald-100/80 text-[10px] uppercase font-semibold block">
              Total Tagihan
            </span>
            <span className="text-sm font-bold text-white tabular-nums">
              {formatRupiah(totalAmount)}
            </span>
          </div>
          <div className="text-right">
            <span className="text-emerald-100/80 text-[10px] uppercase font-semibold block">
              Sisa Belum Lunas
            </span>
            <span className="text-sm font-bold text-amber-200 tabular-nums">
              {formatRupiah(remaining)}
            </span>
          </div>
        </div>
      </section>

      {notice && (
        <div
          role={notice.type === "error" ? "alert" : "status"}
          className={`rounded-2xl border px-3.5 py-2.5 text-xs font-semibold ${
            notice.type === "success"
              ? "border-[#BCE8D1] bg-[#ECFDF5] text-[#00543A]"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Rekening Tujuan Pencocokan Mutasi */}
      {invoice.bankAccount && pendingPayments.length > 0 && (
        <div
          className="rounded-[20px] border border-white/90 px-3.5 py-2.5 flex items-center gap-2.5 text-xs"
          style={cardStyle}
        >
          <div className="w-8 h-8 rounded-xl bg-[#E5F2EA] text-[#00543A] flex items-center justify-center shrink-0">
            <Landmark className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider font-bold text-[#466555]">
              Tujuan Transfer Seharusnya
            </p>
            <p className="text-xs font-bold text-[#172820] truncate">
              {invoice.bankAccount.bankName} ·{" "}
              {invoice.bankAccount.accountNumber} (a.n.{" "}
              {invoice.bankAccount.accountHolder})
            </p>
          </div>
        </div>
      )}

      {pendingPayments.length === 0 ? (
        <div
          className="rounded-[22px] border border-white/90 p-6 text-center space-y-3"
          style={cardStyle}
        >
          <ShieldCheck className="w-10 h-10 text-[#00543A] mx-auto" />
          <p className="text-sm font-bold text-[#172820]">
            Tidak Ada Antrean Bukti Tertunda
          </p>
          <p className="text-xs text-[#466555]">
            Seluruh bukti transfer pada invoice ini sudah diverifikasi atau
            ditolak.
          </p>
          <div className="flex items-center justify-center gap-2 pt-1">
            {invoice.status === "PAID" && (
              <Link
                href={`/invoices/${invoice.id}/receipt`}
                className="min-h-10 px-4 py-2 rounded-full text-white text-xs font-bold inline-flex items-center gap-1.5 transition-transform active:translate-y-[1px]"
                style={primaryBtnStyle}
              >
                <Receipt className="w-3.5 h-3.5" />
                <span>Lihat Kuitansi</span>
              </Link>
            )}
            <Link
              href={`/invoices/${invoice.id}`}
              className="min-h-10 px-4 py-2 rounded-full border border-[#DBE5DD] text-[#172820] text-xs font-bold inline-flex items-center transition-transform active:translate-y-[1px]"
              style={pillBtnStyle}
            >
              Kembali ke Detail
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {pendingPayments.map((payment) => {
            const viewUrl = proofUrls[payment.id];
            const isBroken = Boolean(brokenImages[payment.id]);
            const isPdf = payment.proofMinioPath?.toLowerCase().endsWith(".pdf");
            const isBusy = busyPaymentId === payment.id;

            return (
              <div
                key={payment.id}
                className="rounded-[22px] border border-white/90 p-4 backdrop-blur-md space-y-3.5"
                style={cardStyle}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#92400E]" />
                      Menunggu Verifikasi Mutasi
                    </span>
                    <p className="text-sm font-bold text-[#172820] mt-1.5">
                      {payment.senderBankName || "Bank Transfer"} —{" "}
                      {payment.senderAccountName || "Pengirim"}
                    </p>
                    <p className="text-[11px] text-[#466555]">
                      Tanggal Transfer: {formatTanggal(payment.paymentDate)}
                    </p>
                    {payment.notes && (
                      <p className="mt-1 text-[11px] text-[#172820] bg-[#F7FAF5] border border-[#DBE5DD] rounded-lg px-2 py-1">
                        Catatan: {payment.notes}
                      </p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] text-[#466555] block">
                      Nominal
                    </span>
                    <span className="font-mono text-base font-extrabold text-[#00543A] tabular-nums">
                      {formatRupiah(payment.amount)}
                    </span>
                  </div>
                </div>

                {/* Preview File Bukti dari MinIO */}
                <div className="rounded-2xl border border-[#DBE5DD] bg-[#F7FAF5]/90 overflow-hidden p-2.5 space-y-2">
                  {viewUrl && !isBroken ? (
                    isPdf ? (
                      <div className="py-6 text-center space-y-2">
                        <FileText className="w-8 h-8 text-[#00543A] mx-auto" />
                        <p className="text-xs font-semibold text-[#172820]">
                          Berkas Bukti Transfer (PDF)
                        </p>
                        <a
                          href={viewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-white text-xs font-bold"
                          style={primaryBtnStyle}
                        >
                          <span>Buka PDF Bukti</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={viewUrl}
                          alt="Bukti Transfer Klien"
                          onError={() =>
                            setBrokenImages((prev) => ({
                              ...prev,
                              [payment.id]: true,
                            }))
                          }
                          className="w-full max-h-80 object-contain rounded-xl bg-white"
                        />
                        <div className="flex justify-end px-1">
                          <a
                            href={viewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] font-bold text-[#00543A] hover:underline inline-flex items-center gap-1"
                          >
                            <span>Buka Resolusi Penuh</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    )
                  ) : (
                    <div className="py-6 px-3 text-center space-y-1.5">
                      <ImageOff
                        className="w-6 h-6 text-[#466555]/70 mx-auto"
                        aria-hidden="true"
                      />
                      <p className="text-xs font-semibold text-[#172820]">
                        Pratinjau gambar tidak tersedia
                      </p>
                      <p className="text-[11px] text-[#466555] break-all">
                        Storage bukti transfer belum aktif atau berkas contoh (
                        {payment.proofMinioPath}).
                      </p>
                    </div>
                  )}
                </div>

                {rejectingId === payment.id ? (
                  <div className="rounded-2xl bg-rose-50/90 border border-rose-200 p-3 space-y-2.5">
                    <label
                      htmlFor={`reject-reason-${payment.id}`}
                      className="text-xs font-bold text-rose-800 block"
                    >
                      Alasan Penolakan Bukti Transfer
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {REJECT_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setRejectionReason(preset)}
                          className={`px-2.5 py-1 rounded-full text-[10.5px] font-semibold border transition-colors cursor-pointer ${
                            rejectionReason === preset
                              ? "bg-rose-600 border-rose-600 text-white"
                              : "bg-white border-rose-200 text-rose-700 hover:bg-rose-100/70"
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                    <input
                      id={`reject-reason-${payment.id}`}
                      type="text"
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="Atau tulis alasan khusus..."
                      className="w-full h-10 px-3 rounded-xl bg-white border border-rose-200 text-xs text-[#172820] outline-none focus:border-rose-500"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setRejectingId(null);
                          setRejectionReason("");
                        }}
                        className="min-h-10 px-4 rounded-full border border-[#DBE5DD] text-xs font-semibold text-[#172820] cursor-pointer"
                        style={pillBtnStyle}
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleReject(payment.id)}
                        className="flex-1 min-h-10 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                      >
                        {isBusy ? "Menolak..." : "Konfirmasi Tolak Bukti"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2.5 pt-1">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleApprove(payment.id, "PAID")}
                        className="flex-1 min-h-11 rounded-full border border-emerald-200/30 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition-transform active:translate-y-[1px]"
                        style={primaryBtnStyle}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{isBusy ? "Memproses..." : "Setujui Lunas"}</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleApprove(payment.id, "PARTIAL")}
                        className="min-h-11 px-4 rounded-full border border-[#DBE5DD] text-[#00543A] text-xs font-bold cursor-pointer disabled:opacity-50 transition-transform active:translate-y-[1px]"
                        style={pillBtnStyle}
                      >
                        Setujui DP
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setRejectingId(payment.id)}
                      className="w-full min-h-10 rounded-full bg-rose-50/90 border border-rose-200 text-rose-700 hover:bg-rose-100 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition-transform active:translate-y-[1px]"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Tolak Bukti Pembayaran</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Riwayat Pembayaran Sebelumnya */}
      {pastPayments.length > 0 && (
        <section
          className="rounded-[22px] border border-white/90 p-4 backdrop-blur-md space-y-2.5"
          style={cardStyle}
        >
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#466555]">
            Riwayat Verifikasi ({pastPayments.length})
          </h2>
          <div className="space-y-2">
            {pastPayments.map((payment) => {
              const isVerified = payment.verificationStatus === "VERIFIED";
              return (
                <div
                  key={payment.id}
                  className="rounded-xl border border-[#DBE5DD] bg-[#F7FAF5]/90 p-3 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#172820] truncate">
                      {payment.senderBankName || "Transfer"} ·{" "}
                      {formatRupiah(payment.amount)}
                    </p>
                    <p className="text-[11px] text-[#466555] truncate">
                      {formatTanggal(payment.paymentDate)}
                      {payment.rejectionReason
                        ? ` · Alasan: ${payment.rejectionReason}`
                        : ""}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                      isVerified
                        ? "bg-[#DCFCE7] text-[#15803D]"
                        : "bg-[#FEE2E2] text-[#B91C1C]"
                    }`}
                  >
                    {isVerified ? "Disetujui" : "Ditolak"}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

export default function VerifyInvoicePaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="h-44 animate-pulse rounded-[22px] border border-white/90 bg-[#E5F2EA]/60 p-8 text-center text-xs font-medium text-[#466555]">
          Memuat halaman verifikasi...
        </div>
      }
    >
      <VerifyInvoicePaymentContent />
    </Suspense>
  );
}
