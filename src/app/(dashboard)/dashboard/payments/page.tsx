"use client";

import { useState, useEffect } from "react";
import {
  CreditCard,
  CheckCircle2,
  XCircle,
  FileCheck,
  Eye,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatRupiah, formatTanggal } from "@/lib/format";

interface PaymentQueueItem {
  id: string;
  invoiceId: string;
  invoiceNumber: string;
  clientName: string;
  amount: number;
  paymentDate: string;
  senderBankName: string;
  senderAccountName: string;
  proofMinioPath: string;
  verificationStatus: string;
}

export default function PaymentsReconciliationPage() {
  const [payments, setPayments] = useState<PaymentQueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProof, setSelectedProof] = useState<string | null>(null);
  const [proofViewUrl, setProofViewUrl] = useState<string | null>(null);
  const [loadingProof, setLoadingProof] = useState(false);
  const [rejectionModalId, setRejectionModalId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const handleOpenProof = async (path: string) => {
    setSelectedProof(path);
    setProofViewUrl(null);
    setLoadingProof(true);
    try {
      const res = await fetch(`/api/files/view-url?path=${encodeURIComponent(path)}`);
      if (res.ok) {
        const data = await res.json();
        setProofViewUrl(data.viewUrl);
      }
    } catch {
      // fallback
    } finally {
      setLoadingProof(false);
    }
  };

  const fetchPayments = () => {
    fetch("/api/payments/pending")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) {
          setPayments(
            data.map((p: any) => ({
              id: p.id,
              invoiceId: p.invoiceId,
              invoiceNumber: p.invoice?.invoiceNumber || "INV-NEW",
              clientName:
                p.invoice?.client?.companyName ||
                p.invoice?.client?.name ||
                "Klien",
              amount: Number(p.amount) || 0,
              paymentDate: p.paymentDate?.slice(0, 10) || "2026-11-26",
              senderBankName: p.senderBankName || "Bank Transfer",
              senderAccountName: p.senderAccountName || "Pengirim",
              proofMinioPath: p.proofMinioPath || "proofs/default.jpg",
              verificationStatus: p.verificationStatus,
            }))
          );
        } else {
          setPayments([]);
        }
      })
      .catch(() => setPayments([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleVerify = async (id: string, type: "PAID" | "PARTIAL") => {
    try {
      await fetch(`/api/payments/${id}/reconcile`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "VERIFIED",
          settlement_type: type,
        }),
      });
      alert(
        `Pembayaran disetujui! Status invoice diperbarui menjadi ${type} dan Kuitansi PDF resmi diterbitkan (SRS FR-27).`
      );
      fetchPayments();
    } catch (err) {
      console.error(err);
    }
  };

  const handleReject = async () => {
    if (!rejectionModalId) return;
    try {
      await fetch(`/api/payments/${rejectionModalId}/reconcile`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "REJECTED",
          rejection_reason: rejectionReason,
        }),
      });
      alert(
        `Pembayaran ditolak dengan alasan: "${rejectionReason}". Invoice dikembalikan agar klien dapat mengunggah ulang (SRS FR-29).`
      );
      setRejectionModalId(null);
      setRejectionReason("");
      fetchPayments();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 px-4 pt-6 animate-slide-up">
      {/* Header */}
      <div>
        <h1 className="font-display font-extrabold text-2xl text-[var(--color-ink)]">
          Verifikasi Pembayaran & Rekonsiliasi
        </h1>
        <p className="text-xs text-[var(--color-ink-faint)] mt-1">
          Siklus 5: Pencocokan foto bukti transfer dari MinIO dengan mutasi rekening riil (SRS FR-25 - FR-30)
        </p>
      </div>

      {/* Queue Count Banner */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
            {payments.length}
          </div>
          <div>
            <p className="text-sm font-bold text-amber-900">
              Antrean Verifikasi Bukti Masuk
            </p>
            <p className="text-xs text-amber-700">
              Periksa kecocokan nama pengirim dan nominal mutasi sebelum menyetujui.
            </p>
          </div>
        </div>
      </div>

      {/* List of Pending Payments */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-12 text-center text-xs text-[var(--color-ink-faint)] flex items-center justify-center gap-2">
            <Loader2 className="animate-spin" size={16} />
            <span>Memuat antrean verifikasi...</span>
          </div>
        ) : payments.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[var(--color-border)] space-y-2">
            <CheckCircle2 size={40} className="text-emerald-500 mx-auto" />
            <h3 className="font-display font-bold text-base text-[var(--color-ink)]">
              Semua Pembayaran Telah Direkonsiliasi
            </h3>
            <p className="text-xs text-[var(--color-ink-faint)] max-w-sm mx-auto">
              Tidak ada bukti transfer tertunda saat ini. Tagihan baru yang dilaporkan oleh klien Anda akan muncul di sini.
            </p>
          </div>
        ) : (
          payments.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-2xl border border-[var(--color-border)] p-5 shadow-xs space-y-4"
            >
              <div className="flex items-start justify-between flex-wrap gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[var(--color-brand)]">
                      {p.invoiceNumber}
                    </span>
                    <span className="text-[10px] bg-amber-100 text-amber-700 font-semibold px-2 py-0.5 rounded-full">
                      Menunggu Verifikasi
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base text-[var(--color-ink)] mt-1">
                    {p.clientName}
                  </h3>
                  <p className="text-xs text-[var(--color-ink-faint)]">
                    Tanggal Transfer: {formatTanggal(p.paymentDate)}
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-xs text-[var(--color-ink-faint)]">Nominal Dilaporkan</span>
                  <p className="font-display font-extrabold text-xl text-[var(--color-brand)]">
                    {formatRupiah(p.amount)}
                  </p>
                </div>
              </div>

              {/* Data Pengirim & Tombol Pratinjau MinIO */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-[var(--color-surface-raised)] rounded-xl border border-[var(--color-border)] text-xs">
                <div>
                  <p className="text-[var(--color-ink-faint)]">Rekening Pengirim:</p>
                  <p className="font-semibold text-[var(--color-ink)] mt-0.5">
                    {p.senderBankName} — a.n. {p.senderAccountName}
                  </p>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenProof(p.proofMinioPath)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[var(--color-border)] rounded-xl text-xs font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-sunken)] active:scale-95 transition-all"
                  >
                    <Eye size={13} />
                    Lihat Bukti Foto (MinIO)
                  </button>
                </div>
              </div>

              {/* Action Buttons: Setujui Lunas, Setujui Sebagian, Tolak */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--color-border)] flex-wrap">
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setRejectionModalId(p.id)}
                >
                  <XCircle size={14} />
                  Tolak Bukti
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleVerify(p.id, "PARTIAL")}
                >
                  Setujui Sebagian (DP)
                </Button>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleVerify(p.id, "PAID")}
                >
                  <CheckCircle2 size={14} />
                  Setujui Lunas (Terbitkan Kuitansi)
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Proof Preview Modal with real MinIO signed URL */}
      {selectedProof && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-xl animate-slide-up">
            <div className="flex justify-between items-center">
              <h3 className="font-display font-bold text-sm text-[var(--color-ink)]">
                Bukti Transfer (MinIO Presigned URL)
              </h3>
              <button
                type="button"
                onClick={() => {
                  setSelectedProof(null);
                  setProofViewUrl(null);
                }}
                className="text-gray-400 hover:text-black font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <div className="min-h-48 max-h-80 rounded-2xl bg-zinc-50 border border-[var(--color-border)] flex flex-col items-center justify-center p-3 text-center overflow-hidden">
              {loadingProof ? (
                <div className="flex items-center gap-2 text-xs text-[var(--color-ink-faint)]">
                  <Loader2 className="animate-spin" size={16} />
                  <span>Mengambil berkas dari MinIO S3...</span>
                </div>
              ) : proofViewUrl ? (
                <div className="space-y-2 w-full">
                  <img
                    src={proofViewUrl}
                    alt="Bukti Transfer"
                    className="max-h-60 mx-auto rounded-lg object-contain shadow-xs"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = "none";
                    }}
                  />
                  <a
                    href={proofViewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-xs text-[var(--color-brand)] font-semibold hover:underline"
                  >
                    Buka Berkas Asli di Tab Baru ↗
                  </a>
                </div>
              ) : (
                <>
                  <FileCheck size={40} className="text-emerald-600 mb-2" />
                  <p className="text-xs font-semibold text-[var(--color-ink)]">
                    Objek Berkas di MinIO
                  </p>
                  <p className="text-[11px] text-[var(--color-ink-faint)] font-mono mt-1 break-all">
                    {selectedProof}
                  </p>
                </>
              )}
            </div>

            <Button
              fullWidth
              variant="outline"
              onClick={() => {
                setSelectedProof(null);
                setProofViewUrl(null);
              }}
            >
              Tutup
            </Button>
          </div>
        </div>
      )}

      {/* Modal Alasan Penolakan */}
      {rejectionModalId && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-xl animate-slide-up">
            <h3 className="font-display font-bold text-base text-red-600">
              Tolak Bukti Transfer
            </h3>
            <p className="text-xs text-[var(--color-ink-muted)]">
              Sertakan alasan penolakan agar pelanggan dapat memperbaiki dan mengunggah ulang bukti yang valid (SRS FR-29).
            </p>
            <textarea
              rows={3}
              placeholder="Cth: Foto buram atau mutasi tidak ditemukan di rekening..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full p-3 bg-[var(--color-surface-raised)] border border-[var(--color-border)] rounded-xl text-xs outline-none"
            />
            <div className="flex gap-2">
              <Button variant="outline" fullWidth onClick={() => setRejectionModalId(null)}>
                Batal
              </Button>
              <Button variant="danger" fullWidth onClick={handleReject}>
                Kirim Penolakan
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
