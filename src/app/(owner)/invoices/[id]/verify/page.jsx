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
  Receipt,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { InvoiceApi, PaymentApi } from "@/lib/api";
import { StatusBadge } from "@/components/ui/Badge";
import { formatRupiah, formatTanggal } from "@/lib/format";

function VerifyInvoicePaymentContent() {
  const params = useParams();
  const router = useRouter();
  const id = String(params?.id || "");

  const [invoice, setInvoice] = useState(null);
  const [proofUrls, setProofUrls] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [busyPaymentId, setBusyPaymentId] = useState(null);
  const [rejectingId, setRejectingId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [notice, setNotice] = useState(null);

  const applyVerifyData = useCallback(async (inv) => {
    setInvoice(inv);
    setLoadError(null);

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
      setLoadError(err instanceof Error ? err.message : "Gagal memuat data verifikasi.");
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
          setLoadError(err instanceof Error ? err.message : "Gagal memuat data verifikasi.");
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
        text: err instanceof Error ? err.message : "Gagal memverifikasi pembayaran.",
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
        text: err instanceof Error ? err.message : "Gagal menolak bukti pembayaran.",
      });
    } finally {
      setBusyPaymentId(null);
    }
  }

  if (isLoading) {
    return (
      <div className="rounded-2xl bg-white border border-slate-200/70 p-8 text-center text-xs text-slate-500">
        Memuat bukti transfer dari MinIO...
      </div>
    );
  }

  if (loadError || !invoice) {
    return (
      <div className="rounded-2xl bg-white border border-rose-200 p-6 text-center space-y-3">
        <p className="text-sm font-bold text-rose-700">{loadError || "Invoice tidak ditemukan"}</p>
        <Link
          href="/invoices"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-100 text-xs font-bold text-slate-700"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Kembali
        </Link>
      </div>
    );
  }

  const pendingPayments = (invoice.payments || []).filter(
    (p) => p.verificationStatus === "PENDING",
  );
  const totalAmount = Number(invoice.totalAmount) || 0;
  const paidAmount = Number(invoice.paidAmount) || 0;
  const remaining = Math.max(0, totalAmount - paidAmount);

  return (
    <div className="flex flex-col w-full gap-4 pb-6">
      <section className="-mx-4 -mt-3 rounded-b-[24px] bg-[#0a2540] px-4 pt-2 pb-5 text-white space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href={`/invoices/${invoice.id}`}
              className="w-8 h-8 rounded-full bg-white/12 flex items-center justify-center text-white hover:bg-white/20 shrink-0"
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
              <p className="text-[11px] text-sky-100/75 truncate">
                {invoice.invoiceNumber} · {invoice.client?.companyName || invoice.client?.name}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-xl p-3 flex items-center justify-between text-xs">
          <div>
            <span className="text-sky-100/70 text-[10px] uppercase block">Total Tagihan</span>
            <span className="font-bold text-white tabular-nums">{formatRupiah(totalAmount)}</span>
          </div>
          <div className="text-right">
            <span className="text-sky-100/70 text-[10px] uppercase block">Sisa Belum Lunas</span>
            <span className="font-bold text-amber-300 tabular-nums">{formatRupiah(remaining)}</span>
          </div>
        </div>
      </section>

      {notice && (
        <div
          className={`rounded-2xl border px-3.5 py-2.5 text-xs font-medium ${
            notice.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {notice.text}
        </div>
      )}

      {pendingPayments.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200/70 p-6 text-center space-y-3">
          <ShieldCheck className="w-10 h-10 text-emerald-500 mx-auto" />
          <p className="text-sm font-bold text-[#111C2D]">
            Tidak Ada Antrean Bukti Tertunda
          </p>
          <p className="text-xs text-slate-500">
            Seluruh bukti transfer pada invoice ini sudah diverifikasi atau ditolak.
          </p>
          <div className="flex items-center justify-center gap-2">
            {invoice.status === "PAID" && (
              <Link
                href={`/invoices/${invoice.id}/receipt`}
                className="px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Receipt className="w-3.5 h-3.5" />
                <span>Lihat Kuitansi</span>
              </Link>
            )}
            <Link
              href={`/invoices/${invoice.id}`}
              className="px-4 py-2 rounded-full bg-slate-100 text-slate-700 text-xs font-bold"
            >
              Kembali ke Detail
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {pendingPayments.map((payment) => {
            const viewUrl = proofUrls[payment.id];
            const isPdf = payment.proofMinioPath?.toLowerCase().endsWith(".pdf");
            const isBusy = busyPaymentId === payment.id;

            return (
              <div
                key={payment.id}
                className="rounded-2xl bg-white border border-slate-200/70 p-4 shadow-[0_4px_20px_rgba(0,101,141,0.05)] space-y-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      Menunggu Verifikasi Mutasi
                    </span>
                    <p className="text-sm font-bold text-[#111C2D] mt-1.5">
                      {payment.senderBankName || "Bank Transfer"} —{" "}
                      {payment.senderAccountName || "Pengirim"}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Tanggal Transfer: {formatTanggal(payment.paymentDate)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block">Nominal</span>
                    <span className="text-base font-extrabold text-[#00658D] tabular-nums">
                      {formatRupiah(payment.amount)}
                    </span>
                  </div>
                </div>

                {/* Preview File Bukti dari MinIO */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden p-2 space-y-2">
                  {viewUrl ? (
                    isPdf ? (
                      <div className="py-6 text-center space-y-2">
                        <FileText className="w-8 h-8 text-[#00658D] mx-auto" />
                        <p className="text-xs font-semibold text-slate-700">
                          Berkas Bukti Transfer (PDF)
                        </p>
                        <a
                          href={viewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#00AEF0] text-white text-xs font-bold"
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
                          className="w-full max-h-80 object-contain rounded-xl bg-white"
                        />
                        <div className="flex justify-end px-1">
                          <a
                            href={viewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] font-semibold text-[#00658D] hover:underline inline-flex items-center gap-1"
                          >
                            <span>Buka Resolusi Penuh</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    )
                  ) : (
                    <p className="py-6 text-center text-xs text-slate-500">
                      Pratinjau file MinIO tidak tersedia ({payment.proofMinioPath}).
                    </p>
                  )}
                </div>

                {rejectingId === payment.id ? (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 space-y-2.5">
                    <label className="text-xs font-bold text-rose-800 block">
                      Alasan Penolakan Bukti Transfer
                    </label>
                    <input
                      type="text"
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="Cth: Mutasi belum masuk / nominal tidak sesuai"
                      className="w-full h-10 px-3 rounded-xl bg-white border border-rose-200 text-xs outline-none focus:border-rose-500"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setRejectingId(null);
                          setRejectionReason("");
                        }}
                        className="h-9 px-3 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleReject(payment.id)}
                        className="flex-1 h-9 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                      >
                        Konfirmasi Tolak Bukti
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleApprove(payment.id, "PAID")}
                        className="flex-1 h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Setujui Lunas</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleApprove(payment.id, "PARTIAL")}
                        className="h-11 px-3.5 rounded-xl bg-sky-50 border border-sky-200 text-[#00658D] hover:bg-sky-100 text-xs font-bold cursor-pointer disabled:opacity-50"
                      >
                        Setujui DP
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setRejectingId(payment.id)}
                      className="w-full h-9 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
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
    </div>
  );
}

export default function VerifyInvoicePaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl bg-white border border-slate-200/70 p-8 text-center text-xs text-slate-500">
          Memuat bukti transfer dari MinIO...
        </div>
      }
    >
      <VerifyInvoicePaymentContent />
    </Suspense>
  );
}
