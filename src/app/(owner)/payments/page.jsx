"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ChevronRight,
  CreditCard,
  ImageIcon,
  Search,
  X,
} from "lucide-react";
import { InvoiceApi, PaymentApi } from "@/lib/api";
import { StatusBadge } from "@/components/ui/Badge";
import { formatRupiah, formatTanggalPendek } from "@/lib/format";
import { BayarSkeleton } from "@/components/layouts/page-skeletons";

const cardStyle = {
  background:
    "linear-gradient(145deg, rgba(255, 255, 255, 0.88) 0%, rgba(245, 251, 247, 0.74) 55%, rgba(229, 242, 234, 0.68) 100%)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 1), inset 0 -1px 0 rgba(0, 84, 58, 0.08), 0 5px 0 rgba(206, 224, 213, 0.85), 0 16px 32px -10px rgba(0, 84, 58, 0.15)",
};

const primaryStyle = {
  background: "linear-gradient(165deg, #0D6E4E 0%, #00543A 100%)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 0.32), 0 3px 0 #003322, 0 10px 18px -6px rgba(0, 84, 58, 0.38)",
};

const pillStyle = {
  background:
    "linear-gradient(160deg, rgba(255, 255, 255, 0.96) 0%, rgba(241, 245, 242, 0.84) 100%)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 1), 0 2px 0 rgba(206, 224, 213, 0.85), 0 6px 12px -6px rgba(0, 84, 58, 0.12)",
};

const segmentedTrackStyle = {
  background:
    "linear-gradient(135deg, rgba(255, 255, 255, 0.7) 0%, rgba(226, 248, 236, 0.5) 100%)",
  backdropFilter: "blur(14px) saturate(170%)",
  WebkitBackdropFilter: "blur(14px) saturate(170%)",
  border: "1px solid rgba(219, 229, 221, 0.95)",
  boxShadow: "inset 0 1px 2px rgba(0, 84, 58, 0.06)",
};

const slidePillStyle = {
  background: "linear-gradient(165deg, #0D6E4E 0%, #00543A 100%)",
  border: "1px solid rgba(198, 232, 212, 0.28)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 0.32), 0 2px 0 #003322, 0 8px 16px -6px rgba(0, 84, 58, 0.35)",
  transition: "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)",
};

const crystalInputStyle = {
  background:
    "linear-gradient(145deg, rgba(255, 255, 255, 0.9) 0%, rgba(226, 245, 234, 0.65) 58%, rgba(210, 238, 221, 0.52) 100%)",
  backdropFilter: "blur(14px) saturate(175%)",
  WebkitBackdropFilter: "blur(14px) saturate(175%)",
  border: "1px solid rgba(172, 212, 188, 0.85)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255, 255, 255, 1), inset 0 -1px 0 rgba(0, 84, 58, 0.08), inset 0 2px 5px rgba(0, 84, 58, 0.05), 0 4px 10px -4px rgba(0, 84, 58, 0.1)",
};

function getTodayDateInput() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

function ManualPaymentDialog({ invoice, onClose, onSuccess }) {
  const remaining = Math.max(
    0,
    Number(invoice.totalAmount) - Number(invoice.paidAmount),
  );
  const [amount, setAmount] = useState(String(remaining));
  const [paymentDate, setPaymentDate] = useState(getTodayDateInput);
  const [bank, setBank] = useState("Transfer Bank / Tunai");
  const [sender, setSender] = useState(invoice.client?.name || "");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const numericAmount = Number(amount);
    if (
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      numericAmount > remaining
    ) {
      setError(
        `Nominal harus lebih dari 0 dan tidak melebihi sisa tagihan ${formatRupiah(remaining)}.`,
      );
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      const result = await InvoiceApi.recordManualPayment(invoice.id, {
        amount: numericAmount,
        paymentDate,
        senderBankName: bank,
        senderAccountName: sender,
        notes,
        settlementType: numericAmount >= remaining ? "PAID" : "PARTIAL",
      });
      onSuccess(result.invoice, numericAmount);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Gagal mencatat pembayaran.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="manual-payment-title"
      onClick={onClose}
    >
      <div
        className="max-h-[86vh] w-full max-w-[448px] space-y-4 overflow-y-auto rounded-[26px] border border-white/95 bg-white p-5 shadow-[0_24px_60px_-12px_rgba(0,84,58,0.32)] animate-nav-pop"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2
              id="manual-payment-title"
              className="text-base font-bold text-[#172820]"
            >
              Catat Pembayaran Manual
            </h2>
            <p className="mt-0.5 text-[11px] text-[#466555] font-mono">
              {invoice.invoiceNumber} ·{" "}
              {invoice.client?.companyName || invoice.client?.name}
            </p>
          </div>
          <button
            type="button"
            aria-label="Tutup form pembayaran"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DBE5DD] bg-[#F7FAF5] text-[#466555] hover:text-[#172820] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label
              htmlFor="manual-amount"
              className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#466555]"
            >
              Nominal diterima
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-xs font-bold text-[#466555]">
                Rp
              </span>
              <input
                id="manual-amount"
                type="number"
                min="0.01"
                max={remaining}
                step="0.01"
                required
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                className="h-11 w-full rounded-xl border border-[#DBE5DD] bg-[#F7FAF5]/70 pl-9 pr-3 text-sm font-bold text-[#172820] tabular-nums outline-none transition-colors focus:border-[#00543A] focus:bg-white"
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <p className="text-[11px] text-[#466555]">
                Sisa tagihan:{" "}
                <strong className="text-[#172820]">
                  {formatRupiah(remaining)}
                </strong>
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAmount(String(Math.round(remaining * 0.5)))}
                  className="rounded-full border border-[#DBE5DD] bg-[#F7FAF5] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#00543A] hover:bg-[#E5F2EA] cursor-pointer"
                >
                  DP 50%
                </button>
                <button
                  type="button"
                  onClick={() => setAmount(String(remaining))}
                  className="rounded-full border border-[#DBE5DD] bg-[#E5F2EA] px-2.5 py-0.5 text-[10.5px] font-bold text-[#00543A] hover:bg-[#D1FAE5] cursor-pointer"
                >
                  Lunas
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label
                htmlFor="manual-date"
                className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#466555]"
              >
                Tanggal bayar
              </label>
              <input
                id="manual-date"
                type="date"
                required
                value={paymentDate}
                onChange={(event) => setPaymentDate(event.target.value)}
                className="h-11 w-full rounded-xl border border-[#DBE5DD] bg-[#F7FAF5]/70 px-3 text-xs font-medium text-[#172820] outline-none transition-colors focus:border-[#00543A] focus:bg-white"
              />
            </div>
            <div>
              <label
                htmlFor="manual-bank"
                className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#466555]"
              >
                Metode / Bank
              </label>
              <input
                id="manual-bank"
                type="text"
                value={bank}
                onChange={(event) => setBank(event.target.value)}
                className="h-11 w-full rounded-xl border border-[#DBE5DD] bg-[#F7FAF5]/70 px-3 text-xs font-medium text-[#172820] outline-none transition-colors focus:border-[#00543A] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="manual-sender"
              className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#466555]"
            >
              Nama pengirim / keterangan
            </label>
            <input
              id="manual-sender"
              type="text"
              value={sender}
              onChange={(event) => setSender(event.target.value)}
              placeholder="Nama pengirim atau keterangan"
              className="h-11 w-full rounded-xl border border-[#DBE5DD] bg-[#F7FAF5]/70 px-3 text-xs font-medium text-[#172820] outline-none transition-colors focus:border-[#00543A] focus:bg-white"
            />
          </div>

          <div>
            <label
              htmlFor="manual-notes"
              className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#466555]"
            >
              Catatan tambahan
            </label>
            <input
              id="manual-notes"
              type="text"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Contoh: DP termin pertama"
              className="h-11 w-full rounded-xl border border-[#DBE5DD] bg-[#F7FAF5]/70 px-3 text-xs font-medium text-[#172820] outline-none transition-colors focus:border-[#00543A] focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 px-4 rounded-full border border-[#DBE5DD] text-xs font-bold text-[#172820] transition-transform active:translate-y-[1px] cursor-pointer"
              style={pillStyle}
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-emerald-200/30 text-xs font-bold text-white transition-transform active:translate-y-[1px] cursor-pointer disabled:opacity-50"
              style={primaryStyle}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {isSaving ? "Menyimpan..." : "Simpan Pembayaran"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EmptyReconcileState({ hasSearch, onGoManual }) {
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-10 text-center">
      <div className="flex h-40 w-40 items-center justify-center">
        <svg
          viewBox="0 0 180 180"
          className="h-full w-full"
          role="img"
          aria-label="Ilustrasi rekonsiliasi pembayaran kosong"
        >
          <circle cx="90" cy="90" r="68" fill="#DFF5EA" />
          <g transform="rotate(-10 92 84)">
            <rect
              x="46"
              y="42"
              width="84"
              height="98"
              rx="10"
              fill="#EDF5F0"
              stroke="#00543A"
              strokeWidth="2"
            />
            <line
              x1="60"
              y1="62"
              x2="104"
              y2="62"
              stroke="#00543A"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <line
              x1="60"
              y1="76"
              x2="96"
              y2="76"
              stroke="#A7F3D0"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
          <rect x="52" y="48" width="84" height="98" rx="10" fill="#00543A" />
          <rect
            x="52.75"
            y="48.75"
            width="82.5"
            height="96.5"
            rx="9.25"
            fill="none"
            stroke="#187D5B"
            strokeWidth="1.5"
          />
          <rect x="65" y="64" width="36" height="6" rx="3" fill="#A7F3D0" />
          <rect
            x="65"
            y="79"
            width="54"
            height="4"
            rx="2"
            fill="#A7F3D0"
            fillOpacity="0.55"
          />
          <rect
            x="65"
            y="89"
            width="44"
            height="4"
            rx="2"
            fill="#A7F3D0"
            fillOpacity="0.55"
          />
          <rect
            x="65"
            y="106"
            width="28"
            height="5"
            rx="2.5"
            fill="#A7F3D0"
            fillOpacity="0.85"
          />
          <circle
            cx="126"
            cy="118"
            r="20"
            fill="#A7F3D0"
            stroke="#00543A"
            strokeWidth="3"
          />
          <path
            d="M118 118l5.5 5.5 11-11"
            fill="none"
            stroke="#00543A"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div className="flex max-w-xs flex-col items-center gap-1.5">
        <h2 className="text-[19px] font-bold tracking-tight text-[#172820] text-balance">
          {hasSearch
            ? "Bukti pembayaran tidak ditemukan"
            : "Belum ada bukti menunggu"}
        </h2>
        <p className="text-xs leading-relaxed text-[#466555] text-pretty">
          {hasSearch
            ? "Coba ubah kata kunci pencarian nomor invoice atau nama pelanggan Anda."
            : "Tidak ada bukti pembayaran yang menunggu verifikasi saat ini."}
        </p>
      </div>

      {!hasSearch && (
        <button
          type="button"
          onClick={onGoManual}
          className="mt-1 inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-emerald-200/30 px-6 text-xs font-semibold text-white transition-transform active:translate-y-[1px] cursor-pointer"
          style={primaryStyle}
        >
          <CreditCard className="h-4 w-4" aria-hidden="true" />
          Catat Pembayaran Manual
        </button>
      )}
    </section>
  );
}

function EmptyManualState({ hasSearch }) {
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-10 text-center">
      <div className="flex h-40 w-40 items-center justify-center">
        <svg
          viewBox="0 0 180 180"
          className="h-full w-full"
          role="img"
          aria-label="Ilustrasi catat pembayaran manual kosong"
        >
          <circle cx="90" cy="90" r="68" fill="#DFF5EA" />
          <g transform="rotate(8 94 86)">
            <rect
              x="48"
              y="44"
              width="84"
              height="96"
              rx="10"
              fill="#EDF5F0"
              stroke="#00543A"
              strokeWidth="2"
            />
          </g>
          <rect x="44" y="50" width="84" height="96" rx="10" fill="#00543A" />
          <rect
            x="44.75"
            y="50.75"
            width="82.5"
            height="94.5"
            rx="9.25"
            fill="none"
            stroke="#187D5B"
            strokeWidth="1.5"
          />
          <rect x="57" y="65" width="42" height="6" rx="3" fill="#A7F3D0" />
          <rect
            x="57"
            y="81"
            width="56"
            height="4"
            rx="2"
            fill="#A7F3D0"
            fillOpacity="0.55"
          />
          <rect
            x="57"
            y="92"
            width="48"
            height="4"
            rx="2"
            fill="#A7F3D0"
            fillOpacity="0.55"
          />
          <rect
            x="57"
            y="103"
            width="38"
            height="4"
            rx="2"
            fill="#A7F3D0"
            fillOpacity="0.55"
          />
          <circle
            cx="122"
            cy="120"
            r="20"
            fill="#A7F3D0"
            stroke="#00543A"
            strokeWidth="3"
          />
          <path
            d="M122 112v16M114 120h16"
            fill="none"
            stroke="#00543A"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="flex max-w-xs flex-col items-center gap-1.5">
        <h2 className="text-[19px] font-bold tracking-tight text-[#172820] text-balance">
          {hasSearch ? "Tagihan tidak ditemukan" : "Belum ada tagihan terbuka"}
        </h2>
        <p className="text-xs leading-relaxed text-[#466555] text-pretty">
          {hasSearch
            ? "Coba ubah kata kunci pencarian nomor invoice atau nama pelanggan Anda."
            : "Tidak ada tagihan terbuka untuk dicatat pembayarannya secara manual saat ini."}
        </p>
      </div>
    </section>
  );
}

function PaymentsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab =
    searchParams.get("tab") === "manual" ? "MANUAL" : "RECONCILE";
  const [searchQuery, setSearchQuery] = useState("");
  const [pendingPayments, setPendingPayments] = useState([]);
  const [isLoadingPayments, setIsLoadingPayments] = useState(true);
  const [paymentError, setPaymentError] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [isLoadingInvoices, setIsLoadingInvoices] = useState(true);
  const [invoiceError, setInvoiceError] = useState(null);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let active = true;
    PaymentApi.pendingList()
      .then((data) => {
        if (active) {
          setPendingPayments(Array.isArray(data) ? data : []);
          setPaymentError(null);
        }
      })
      .catch((error) => {
        if (active) {
          setPaymentError(
            error instanceof Error
              ? error.message
              : "Gagal memuat antrean pembayaran.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoadingPayments(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    InvoiceApi.list()
      .then((data) => {
        if (active) {
          setInvoices(Array.isArray(data) ? data : []);
          setInvoiceError(null);
        }
      })
      .catch((error) => {
        if (active) {
          setInvoiceError(
            error instanceof Error ? error.message : "Gagal memuat invoice.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoadingInvoices(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const manualInvoices = useMemo(
    () =>
      invoices.filter((invoice) => {
        const remaining =
          (Number(invoice.totalAmount) || 0) -
          (Number(invoice.paidAmount) || 0);
        return (
          invoice.status !== "VOID" &&
          invoice.status !== "PAID" &&
          invoice.status !== "PENDING_VERIFICATION" &&
          remaining > 0
        );
      }),
    [invoices],
  );

  const filteredPayments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return pendingPayments.filter((payment) => {
      const invoice = payment.invoice;
      const clientLabel =
        `${invoice?.client?.companyName || ""} ${invoice?.client?.name || ""}`.toLowerCase();
      return (
        !query ||
        invoice?.invoiceNumber?.toLowerCase().includes(query) ||
        clientLabel.includes(query)
      );
    });
  }, [pendingPayments, searchQuery]);

  const filteredInvoices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return manualInvoices.filter((invoice) => {
      const clientLabel =
        `${invoice.client?.companyName || ""} ${invoice.client?.name || ""}`.toLowerCase();
      return (
        !query ||
        invoice.invoiceNumber.toLowerCase().includes(query) ||
        clientLabel.includes(query)
      );
    });
  }, [manualInvoices, searchQuery]);

  function startManualPayment(invoice) {
    setNotice(null);
    router.replace(
      `/payments?tab=manual&invoiceId=${encodeURIComponent(invoice.id)}`,
      { scroll: false },
    );
  }

  const requestedInvoiceId = searchParams.get("invoiceId");
  const selectedInvoice = manualInvoices.find(
    (invoice) => invoice.id === requestedInvoiceId,
  );
  const invalidInvoiceSelection =
    Boolean(requestedInvoiceId) && !isLoadingInvoices && !selectedInvoice;

  const isManualTab = activeTab === "MANUAL";
  const isLoading = isManualTab ? isLoadingInvoices : isLoadingPayments;
  const loadError = isManualTab ? invoiceError : paymentError;
  const resultCount = isManualTab
    ? filteredInvoices.length
    : filteredPayments.length;
  const hasSearch = Boolean(searchQuery.trim());

  if (isLoading) {
    return <BayarSkeleton />;
  }

  return (
    <div className="flex w-full flex-col gap-4 pb-4">
      <section
        className="flex flex-col gap-3 rounded-[22px] border border-white/90 p-3 backdrop-blur-md"
        style={cardStyle}
      >
        <div className="flex items-start justify-between gap-3 px-1">
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-[#172820]">
              Pembayaran
            </h1>
            <p className="mt-0.5 text-[11px] text-[#466555]">
              Rekonsiliasi bukti atau catat pembayaran manual
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-[#DBE5DD] bg-[#F7FAF5] px-2.5 py-1 font-mono text-[11px] font-medium text-[#466555] tabular-nums">
            {resultCount} {isManualTab ? "tagihan" : "pembayaran"}
          </span>
        </div>

        {/* Segmented Switcher dengan Slide Indicator */}
        <div
          role="tablist"
          aria-label="Jenis pembayaran"
          className="relative grid grid-cols-2 items-center rounded-full p-1"
          style={segmentedTrackStyle}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1 bottom-1 left-1 z-0 w-[calc((100%-8px)/2)] rounded-full"
            style={{
              ...slidePillStyle,
              transform: `translateX(${isManualTab ? "100%" : "0%"})`,
            }}
          />

          <button
            type="button"
            role="tab"
            aria-selected={!isManualTab}
            onClick={() => {
              router.replace("/payments", { scroll: false });
              setSearchQuery("");
            }}
            className={`relative z-10 min-h-10 rounded-full px-3 text-xs font-semibold transition-colors cursor-pointer ${
              !isManualTab
                ? "text-white"
                : "text-[#466555] hover:text-[#172820]"
            }`}
          >
            Rekonsiliasi ({pendingPayments.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isManualTab}
            onClick={() => {
              router.replace("/payments?tab=manual", { scroll: false });
              setSearchQuery("");
            }}
            className={`relative z-10 min-h-10 rounded-full px-3 text-xs font-semibold transition-colors cursor-pointer ${
              isManualTab ? "text-white" : "text-[#466555] hover:text-[#172820]"
            }`}
          >
            Catat Manual
          </button>
        </div>

        {/* Search Input Glass Crystal */}
        <div className="relative flex items-center">
          <Search
            className="pointer-events-none absolute left-3.5 z-10 h-4 w-4 text-[#466555]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Cari nomor invoice atau pelanggan..."
            aria-label="Cari invoice atau pelanggan pada pembayaran"
            style={crystalInputStyle}
            className="min-h-11 w-full rounded-full pl-10 pr-4 text-xs text-[#172820] placeholder:text-[#466555]/75 outline-none transition-all focus:border-[#00543A] focus:ring-[3px] focus:ring-[#00543A]/15"
          />
        </div>
      </section>

      {notice && (
        <div
          role={notice.type === "error" ? "alert" : "status"}
          className={`rounded-[18px] border px-3.5 py-2.5 text-xs font-medium ${
            notice.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {notice.text}
        </div>
      )}

      {invalidInvoiceSelection && (
        <div
          role="alert"
          className="rounded-[18px] border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
        >
          Tagihan tidak tersedia untuk pencatatan manual.
        </div>
      )}

      {loadError && (
        <div
          role="alert"
          className="rounded-[18px] border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
        >
          {loadError}
        </div>
      )}

      {isManualTab ? (
        filteredInvoices.length === 0 ? (
          <EmptyManualState hasSearch={hasSearch} />
        ) : (
          <div className="flex flex-col gap-3">
            {filteredInvoices.map((invoice) => {
              const clientLabel =
                invoice.client?.companyName || invoice.client?.name || "Klien";
              const remaining =
                Number(invoice.totalAmount) - Number(invoice.paidAmount);
              return (
                <article
                  key={invoice.id}
                  className="flex flex-col gap-3 rounded-[20px] border border-white/90 p-3.5"
                  style={cardStyle}
                >
                  <header className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="truncate text-[15px] font-semibold text-[#172820]">
                        {clientLabel}
                      </h2>
                      <p className="mt-0.5 font-mono text-[11px] text-[#466555]">
                        {invoice.invoiceNumber} · Tempo{" "}
                        {formatTanggalPendek(invoice.dueDate)}
                      </p>
                    </div>
                    <StatusBadge status={invoice.status} size="sm" />
                  </header>

                  <div className="grid grid-cols-2 gap-2 rounded-[14px] border border-[#DBE5DD] bg-[#F7FAF5]/80 px-3 py-2.5">
                    <div>
                      <span className="block text-[10px] text-[#466555]">
                        Total tagihan
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#172820]">
                        {formatRupiah(invoice.totalAmount)}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[10px] text-[#466555]">
                        Sisa tagihan
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#00543A]">
                        {formatRupiah(remaining)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => startManualPayment(invoice)}
                    className="flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-emerald-200/30 text-xs font-semibold text-white transition-transform active:translate-y-[1px] cursor-pointer"
                    style={primaryStyle}
                  >
                    <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                    Catat Manual
                  </button>
                </article>
              );
            })}
          </div>
        )
      ) : filteredPayments.length === 0 ? (
        <EmptyReconcileState
          hasSearch={hasSearch}
          onGoManual={() => {
            router.replace("/payments?tab=manual", { scroll: false });
            setSearchQuery("");
          }}
        />
      ) : (
        <div className="flex flex-col gap-3">
          {filteredPayments.map((payment) => {
            const invoice = payment.invoice;
            const clientLabel =
              invoice?.client?.companyName || invoice?.client?.name || "Klien";
            return (
              <article
                key={payment.id}
                className="flex flex-col gap-3 rounded-[20px] border border-white/90 p-3.5"
                style={cardStyle}
              >
                <header className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-[#FEF3C7] text-base font-bold text-[#92400E]">
                    {clientLabel.trim().charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="truncate text-[15px] font-semibold text-[#172820]">
                        {clientLabel}
                      </h2>
                      <StatusBadge status="PENDING_VERIFICATION" size="sm" />
                    </div>
                    <p className="mt-0.5 font-mono text-[11px] text-[#466555]">
                      {invoice?.invoiceNumber} ·{" "}
                      {payment.senderBankName || "Transfer"} ·{" "}
                      {formatTanggalPendek(payment.paymentDate)}
                    </p>
                    {payment.senderAccountName && (
                      <p className="text-[11px] text-[#466555]">
                        Pengirim: {payment.senderAccountName}
                      </p>
                    )}
                  </div>
                </header>

                <footer className="flex flex-col gap-2.5 rounded-[14px] border border-[#DBE5DD] bg-[#F7FAF5]/80 px-3 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-[#466555]">
                      Nominal transfer
                    </span>
                    <span className="font-mono text-[15px] font-semibold text-[#172820] tabular-nums">
                      {formatRupiah(payment.amount)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/invoices/${payment.invoiceId}/verify`}
                      className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-emerald-200/30 text-xs font-semibold text-white transition-transform active:translate-y-[1px]"
                      style={primaryStyle}
                    >
                      <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      Periksa Bukti
                    </Link>
                    <Link
                      href={`/invoices/${payment.invoiceId}`}
                      className="flex min-h-11 flex-1 items-center justify-center gap-1 rounded-full border border-[#DBE5DD] text-xs font-semibold text-[#172820] transition-transform active:translate-y-[1px]"
                      style={pillStyle}
                    >
                      Rincian
                      <ChevronRight
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </footer>
              </article>
            );
          })}
        </div>
      )}

      {selectedInvoice && (
        <ManualPaymentDialog
          key={selectedInvoice.id}
          invoice={selectedInvoice}
          onClose={() =>
            router.replace("/payments?tab=manual", { scroll: false })
          }
          onSuccess={(updatedInvoice, amount) => {
            setInvoices((current) =>
              current.map((invoice) =>
                invoice.id === updatedInvoice.id
                  ? { ...invoice, ...updatedInvoice }
                  : invoice,
              ),
            );
            setNotice({
              type: "success",
              text: `Pembayaran ${formatRupiah(amount)} untuk ${updatedInvoice.invoiceNumber} berhasil dicatat.`,
            });
            router.replace("/payments?tab=manual", { scroll: false });
          }}
        />
      )}
    </div>
  );
}

export default function PaymentsPage() {
  return (
    <Suspense fallback={<BayarSkeleton />}>
      <PaymentsContent />
    </Suspense>
  );
}
