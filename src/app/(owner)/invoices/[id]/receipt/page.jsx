// src/app/(owner)/invoices/[id]/receipt/page.jsx
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  FileDown,
  Printer,
} from "lucide-react";
import { InvoiceApi } from "@/lib/api";
import { formatRupiah, formatTanggal } from "@/lib/format";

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
          setLoadError(err instanceof Error ? err.message : "Kuitansi tidak ditemukan.");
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
      <div className="rounded-2xl bg-white border border-slate-200/70 p-8 text-center text-xs text-slate-500">
        Menyiapkan kuitansi pembayaran resmi...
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

  const verifiedPayments = (invoice.payments || []).filter(
    (p) => p.verificationStatus === "VERIFIED",
  );
  const totalAmount = Number(invoice.totalAmount) || 0;
  const paidAmount = Number(invoice.paidAmount) || 0;
  const isFullPaid = invoice.status === "PAID" || paidAmount >= totalAmount;

  return (
    <div className="flex flex-col w-full gap-4 pb-6">
      <div className="flex items-center justify-between gap-2 print:hidden">
        <Link
          href={`/invoices/${invoice.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#0a2540]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Rincian</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="h-9 px-3 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak</span>
          </button>
          <a
            href={`/api/invoices/${invoice.id}/pdf?type=receipt`}
            target="_blank"
            rel="noopener noreferrer"
            className="h-9 px-3.5 rounded-full bg-[#00AEF0] hover:bg-[#0090cc] text-white text-xs font-bold flex items-center gap-1.5"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Unduh PDF</span>
          </a>
        </div>
      </div>

      {/* Kartu Kuitansi Resmi */}
      <div className="rounded-3xl bg-white border border-slate-200/80 shadow-[0_8px_28px_rgba(10,37,64,0.06)] overflow-hidden">
        <div className="bg-[#0a2540] text-white p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-sky-200 font-bold">
              Kuitansi Pembayaran Resmi
            </p>
            <h1 className="text-lg font-extrabold mt-0.5">{invoice.tenant?.name}</h1>
            {invoice.tenant?.address && (
              <p className="text-[11px] text-sky-100/80 mt-0.5">{invoice.tenant.address}</p>
            )}
          </div>
          <span
            className={`px-3 py-1 rounded-full text-[11px] font-extrabold flex items-center gap-1 shrink-0 ${
              isFullPaid
                ? "bg-emerald-500 text-white"
                : "bg-sky-500 text-white"
            }`}
          >
            <BadgeCheck className="w-3.5 h-3.5" />
            {isFullPaid ? "LUNAS" : "SEBAGIAN"}
          </span>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 rounded-2xl p-3.5 border border-slate-200/70">
            <div>
              <span className="text-slate-400 text-[10px] uppercase font-bold block">
                Nomor Referensi
              </span>
              <span className="font-mono font-bold text-[#111C2D]">
                {invoice.invoiceNumber}
              </span>
            </div>
            <div className="text-right">
              <span className="text-slate-400 text-[10px] uppercase font-bold block">
                Diterima Dari
              </span>
              <span className="font-bold text-[#111C2D]">
                {invoice.client?.companyName || invoice.client?.name}
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4 text-center space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
              Total Pembayaran Diterima
            </span>
            <p className="text-2xl font-extrabold text-emerald-700 tabular-nums">
              {formatRupiah(paidAmount)}
            </p>
            {!isFullPaid && (
              <p className="text-[11px] text-slate-600">
                Dari total tagihan {formatRupiah(totalAmount)}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Rincian Item
            </h2>
            <div className="divide-y divide-slate-100 text-xs">
              {invoice.items?.map((it) => (
                <div key={it.id} className="py-2 flex justify-between gap-2">
                  <span className="text-slate-700">
                    {it.title} ({Number(it.quantity)} {it.unit})
                  </span>
                  <span className="font-bold text-[#111C2D] tabular-nums shrink-0">
                    {formatRupiah(it.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {verifiedPayments.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Riwayat Pembayaran Terverifikasi
              </h2>
              <div className="space-y-1.5">
                {verifiedPayments.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl bg-slate-50 px-3 py-2 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#111C2D]">
                        {p.senderBankName || "Transfer"} · {p.senderAccountName || "Klien"}
                      </p>
                      <p className="text-[10.5px] text-slate-500">
                        {formatTanggal(p.verifiedAt || p.paymentDate)}
                      </p>
                    </div>
                    <span className="font-bold text-emerald-700 tabular-nums">
                      {formatRupiah(p.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="text-[11px] text-center text-slate-400 pt-2 border-t border-slate-100">
            Kuitansi digital sah diterbitkan oleh {invoice.tenant?.name} via InvoiceKu.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function InvoiceReceiptPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl bg-white border border-slate-200/70 p-8 text-center text-xs text-slate-500">
          Menyiapkan kuitansi pembayaran resmi...
        </div>
      }
    >
      <InvoiceReceiptContent />
    </Suspense>
  );
}
