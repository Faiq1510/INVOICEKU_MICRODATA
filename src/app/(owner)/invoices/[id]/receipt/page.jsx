// src/app/(owner)/invoices/[id]/receipt/page.jsx
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCheck, FileDown, Printer } from "lucide-react";
import { InvoiceApi } from "@/lib/api";
import { formatRupiah, formatTanggal } from "@/lib/format";

const cardStyle = {
  background:
    "linear-gradient(135deg, rgba(255, 255, 255, 0.74) 0%, rgba(255, 255, 255, 0.46) 52%, rgba(222, 247, 233, 0.56) 100%)",
  backdropFilter: "blur(22px) saturate(190%) contrast(1.03)",
  WebkitBackdropFilter: "blur(22px) saturate(190%) contrast(1.03)",
  border: "1px solid rgba(255, 255, 255, 0.94)",
  boxShadow:
    "inset 0 2px 1px rgba(255, 255, 255, 1), inset 0 -1px 2px rgba(0, 84, 58, 0.08), inset 1px 0 2px rgba(255, 255, 255, 0.76), 0 10px 28px -10px rgba(0, 84, 58, 0.14)",
};

const crystalPillBtnStyle = {
  background:
    "linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.58) 55%, rgba(226, 248, 236, 0.62) 100%)",
  backdropFilter: "blur(14px) saturate(175%)",
  WebkitBackdropFilter: "blur(14px) saturate(175%)",
  border: "1px solid rgba(219, 229, 221, 0.95)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 1), inset 0 -1px 0 rgba(0, 84, 58, 0.06), 0 2px 8px -2px rgba(0, 84, 58, 0.08)",
};

function InvoiceReceiptContent() {
  const params = useParams();
  const id = String(params?.id || "");

  const [invoice, setInvoice] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    InvoiceApi.get(id)
      .then((data) => {
        if (active) {
          setInvoice(data);
          setLoadError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setLoadError(
            err instanceof Error ? err.message : "Kuitansi tidak ditemukan.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (isLoading) {
    return (
      <div
        className="h-44 animate-pulse rounded-[22px] p-8 text-center text-xs font-medium text-[#505E56]"
        style={cardStyle}
      >
        Menyiapkan kuitansi pembayaran resmi...
      </div>
    );
  }

  if (loadError || !invoice) {
    return (
      <div
        className="rounded-[22px] p-6 text-center space-y-3"
        style={cardStyle}
      >
        <p className="text-sm font-bold text-rose-700">
          {loadError || "Invoice tidak ditemukan"}
        </p>
        <Link
          href="/invoices"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-[#151D19] transition-transform active:translate-y-[1px]"
          style={crystalPillBtnStyle}
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#00543A]" />
          Kembali
        </Link>
      </div>
    );
  }

  const verifiedPayments = (invoice.payments || []).filter(
    (p) => p.verificationStatus === "VERIFIED",
  );
  const latestPayment = verifiedPayments[0] || null;
  const totalAmount = Number(invoice.totalAmount) || 0;
  const paidAmount = Number(invoice.paidAmount) || 0;
  const isFullPaid = invoice.status === "PAID" || paidAmount >= totalAmount;
  const receiptNumber =
    invoice.receiptNumber ||
    String(invoice.invoiceNumber || "").replace(/^INV/i, "KWT");
  const clientName =
    invoice.client?.companyName || invoice.client?.name || "Klien";

  return (
    <div className="flex flex-col w-full gap-4 pb-6">
      {/* Top Contextual Bar */}
      <div className="flex items-center justify-between gap-2 print:hidden">
        <Link
          href={`/invoices/${invoice.id}`}
          aria-label="Kembali ke Rincian"
          className="w-9 h-9 rounded-full flex items-center justify-center text-[#151D19] shrink-0 transition-transform active:translate-y-[1px]"
          style={crystalPillBtnStyle}
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <h1 className="text-[15px] font-semibold text-[#151D19] truncate">
          Kuitansi Pembayaran
        </h1>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            aria-label="Cetak kuitansi"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#151D19] shrink-0 cursor-pointer transition-transform active:translate-y-[1px]"
            style={crystalPillBtnStyle}
          >
            <Printer className="w-4 h-4 text-[#00543A]" />
          </button>

          <a
            href={`/api/invoices/${invoice.id}/pdf?type=receipt`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Unduh PDF"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#151D19] shrink-0 transition-transform active:translate-y-[1px]"
            style={crystalPillBtnStyle}
          >
            <FileDown className="w-4 h-4 text-[#00543A]" />
          </a>
        </div>
      </div>

      {/* Main Confirmation Receipt Card (Glass Crystal) */}
      <section
        className="rounded-[22px] p-6 flex flex-col items-center gap-5 print:shadow-none print:bg-white print:border print:border-slate-200"
        style={cardStyle}
      >
        {/* Glowing Double-Check Seal */}
        <div
          aria-hidden="true"
          className="w-20 h-20 rounded-full bg-[#C6E8D4]/70 flex items-center justify-center shadow-sm print:shadow-none print:bg-[#D1FAE5] print:border print:border-[#00543A]/30"
        >
          <div className="w-14 h-14 rounded-full bg-[#00543A] text-white flex items-center justify-center shadow-md print:shadow-none print:bg-white print:text-[#00543A] print:border-2 print:border-[#00543A]">
            <CheckCheck className="w-7 h-7" />
          </div>
        </div>

        {/* Confirmation Headline & Subtitle */}
        <div className="flex flex-col items-center gap-1 text-center">
          <h2 className="text-[22px] font-bold tracking-tight text-[#151D19]">
            {isFullPaid ? "Pembayaran Lunas!" : "Pembayaran Diterima"}
          </h2>
          <p className="text-xs text-[#505E56]">
            {isFullPaid
              ? "Kuitansi pembayaran resmi telah terverifikasi"
              : `Dari total tagihan ${formatRupiah(totalAmount)}`}
          </p>
        </div>

        {/* Key-Value Summary Box */}
        <div className="w-full rounded-2xl bg-white/70 border border-[#DBE5DD]/80 p-4 flex flex-col gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-[#505E56] shrink-0">
                Nomor Kuitansi
              </span>
              <span className="text-[13px] font-semibold text-[#151D19] tabular-nums text-right">
                {receiptNumber}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-[#505E56] shrink-0">
                Nomor Referensi
              </span>
              <span className="text-[13px] font-semibold text-[#151D19] tabular-nums text-right">
                {invoice.invoiceNumber}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-[#505E56] shrink-0">
                Diterima Dari
              </span>
              <span className="text-[13px] font-semibold text-[#151D19] text-right">
                {clientName}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-[#505E56] shrink-0">Penerbit</span>
              <span className="text-[13px] font-semibold text-[#151D19] text-right">
                {invoice.tenant?.name || "Lunasin"}
              </span>
            </div>

            {invoice.items?.map((it, idx) => (
              <div
                key={it.id}
                className="flex items-center justify-between gap-3"
              >
                <span className="text-xs text-[#505E56] shrink-0">
                  {idx === 0 ? "Rincian Item" : "Item Tambahan"}
                </span>
                <span className="text-[13px] font-semibold text-[#151D19] text-right">
                  {it.title} ({Number(it.quantity)} {it.unit})
                </span>
              </div>
            ))}

            {latestPayment && (
              <>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-[#505E56] shrink-0">
                    Metode Pembayaran
                  </span>
                  <span className="text-[13px] font-semibold text-[#151D19] text-right">
                    {latestPayment.senderBankName || "Transfer"} ·{" "}
                    {latestPayment.senderAccountName || "Klien"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-[#505E56] shrink-0">
                    Tanggal Verifikasi
                  </span>
                  <span className="text-[13px] font-semibold text-[#151D19] tabular-nums text-right">
                    {formatTanggal(
                      latestPayment.verifiedAt || latestPayment.paymentDate,
                    )}
                  </span>
                </div>
              </>
            )}

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-[#505E56] shrink-0">Status</span>
              <span className="text-[13px] font-semibold text-[#00543A] text-right">
                {isFullPaid ? "Lunas Terverifikasi" : "Terbayar Sebagian"}
              </span>
            </div>
          </div>

          {verifiedPayments.length > 1 && (
            <div className="pt-3 border-t border-[#DBE5DD] space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#505E56] block">
                Riwayat Pembayaran Terverifikasi
              </span>
              {verifiedPayments.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 text-xs"
                >
                  <span className="text-[#505E56]">
                    {p.senderBankName || "Transfer"} ·{" "}
                    {formatTanggal(p.verifiedAt || p.paymentDate)}
                  </span>
                  <span className="font-semibold text-[#00543A] tabular-nums shrink-0">
                    {formatRupiah(p.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-dashed border-[#DBE5DD] pt-3 flex items-center justify-between gap-3">
            <span className="text-[15px] font-semibold text-[#151D19]">
              Total Diterima
            </span>
            <span className="text-lg font-bold text-[#00543A] tabular-nums">
              {formatRupiah(paidAmount)}
            </span>
          </div>
        </div>

        {/* Official Digital Receipt Footer */}
        <p className="text-xs text-[#505E56] text-center">
          Kuitansi digital sah diterbitkan oleh {invoice.tenant?.name || "kami"}{" "}
          via Lunasin.
        </p>
      </section>
    </div>
  );
}

export default function InvoiceReceiptPage() {
  return (
    <Suspense
      fallback={
        <div
          className="h-44 animate-pulse rounded-[22px] p-8 text-center text-xs font-medium text-[#505E56]"
          style={cardStyle}
        >
          Menyiapkan kuitansi pembayaran resmi...
        </div>
      }
    >
      <InvoiceReceiptContent />
    </Suspense>
  );
}
