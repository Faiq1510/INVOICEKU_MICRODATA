// src/components/features/dashboard/invoice-card.jsx
import Link from "next/link";
import { MessageCircle, ChevronRight, Receipt, ImageIcon } from "lucide-react";

function normalizeWaPhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

export function InvoiceCard({ type = "OVERDUE", inv }) {
  const formatRupiah = (val) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);

  const waPhone = normalizeWaPhone(inv.phone);
  const waHref = waPhone
    ? `https://wa.me/${waPhone}?text=${encodeURIComponent(
        type === "OVERDUE"
          ? `Halo ${inv.clientName}, mengingatkan invoice ${inv.invoiceNumber} sebesar ${formatRupiah(inv.amount)} telah jatuh tempo. Terima kasih.`
          : `Halo ${inv.clientName}, berikut pengingat tagihan ${inv.invoiceNumber} sebesar ${formatRupiah(inv.amount)}. Terima kasih.`,
      )}`
    : null;

  const config = {
    OVERDUE: {
      accent: "border-rose-200 border-l-rose-500 from-white to-rose-50/30",
      labelColor: "text-rose-500",
      amountColor: "text-[#111c2d]",
      dividerColor: "border-rose-100",
      primaryBtn: waHref ? (
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 h-9 rounded-lg bg-[#ecfdf5] text-[#059669] border border-[#a7f3d0]/80 hover:bg-[#d1fae5] flex items-center justify-center gap-1.5 text-xs font-semibold transition-all"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>Tagih WA</span>
        </a>
      ) : null,
      detailButton: "bg-rose-50 text-rose-600 border-rose-100 hover:bg-rose-100",
    },
    PENDING_VERIFICATION: {
      accent: "border-amber-200 border-l-amber-500 from-white to-amber-50/30",
      labelColor: "text-amber-600",
      amountColor: "text-[#111c2d]",
      dividerColor: "border-amber-100",
      primaryBtn: (
        <Link
          href={`/invoices/${inv.id}/verify`}
          className="flex-1 h-9 rounded-lg bg-amber-500 text-white border border-amber-500 hover:bg-amber-600 flex items-center justify-center gap-1.5 text-xs font-semibold transition-all"
        >
          <ImageIcon className="w-3.5 h-3.5" />
          <span>Cek Bukti</span>
        </Link>
      ),
      detailButton: "bg-amber-50 text-amber-700 border-amber-100 hover:bg-amber-100",
    },
    SENT: {
      accent: "border-sky-200 border-l-sky-500 from-white to-sky-50/30",
      labelColor: "text-slate-500",
      amountColor: "text-[#111c2d]",
      dividerColor: "border-sky-100",
      primaryBtn: waHref ? (
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 h-9 rounded-lg bg-[#ecfdf5] text-[#059669] border border-[#a7f3d0]/80 hover:bg-[#d1fae5] flex items-center justify-center gap-1.5 text-xs font-semibold transition-all"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>Ingatkan WA</span>
        </a>
      ) : null,
      detailButton: "bg-sky-50 text-sky-700 border-sky-100 hover:bg-sky-100",
    },
    PAID: {
      accent: "border-emerald-200 border-l-emerald-500 from-white to-emerald-50/30",
      labelColor: "text-emerald-600",
      amountColor: "text-[#059669]",
      dividerColor: "border-emerald-100",
      fullBtn: (
        <Link
          href={`/invoices/${inv.id}/receipt`}
          className="w-full h-9 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 flex items-center justify-center gap-1.5 text-xs font-semibold transition-all"
        >
          <Receipt className="w-3.5 h-3.5" />
          <span>Lihat Kuitansi</span>
        </Link>
      ),
    },
  }[type];

  return (
    <div
      className={`w-[min(230px,100%)] min-w-0 max-w-full min-[480px]:w-[calc(50%_-_5px)] shrink-0 snap-start rounded-2xl border border-l-4 bg-gradient-to-b p-2.5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between gap-2 transition-all ${config.accent}`}
    >
      <div>
        <span className="text-[11px] font-medium text-slate-500">
          {inv.invoiceNumber} • {inv.category}
        </span>
      </div>

      <div>
        <h3 className="text-[14px] font-semibold text-[#111c2d] tracking-tight leading-snug truncate">
          {inv.clientName}
        </h3>
        <p className="text-[11px] text-slate-400 mt-0.5 font-medium truncate">
          {inv.projectName}
        </p>
      </div>

      <div className={`flex items-end justify-between border-t pt-2 ${config.dividerColor}`}>
        <div>
          <p className={`text-[10px] font-semibold tracking-wide ${config.labelColor}`}>
            {inv.lateLabel || inv.subLabel}
          </p>
          <p className="text-[11px] font-medium text-slate-400 mt-0.5">
            {inv.date}
          </p>
        </div>
        <div className="text-right">
          <p className={`text-[15px] font-semibold tracking-tight ${config.amountColor}`}>
            {formatRupiah(inv.amount)}
          </p>
        </div>
      </div>

      <div className="pt-1">
        {config.fullBtn ? (
          config.fullBtn
        ) : (
          <div className="flex items-center gap-2">
            {config.primaryBtn}
            <Link
              href={`/invoices/${inv.id}`}
              className={`flex-1 h-9 rounded-lg border flex items-center justify-center gap-1 text-xs font-semibold transition-all ${config.detailButton}`}
            >
              <span>Rincian</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
