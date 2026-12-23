// src/components/features/bank-accounts/bank-accounts-client.jsx
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Landmark,
  Plus,
  Copy,
  QrCode,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Power,
} from "lucide-react";
import { BankAccountForm } from "@/components/features/bank-accounts/bank-account-form";
import { BankApi } from "@/lib/api";

const BANK_STYLES = {
  BCA: "bg-[#EBF3FE] text-[#1D4ED8] border-blue-200/80",
  Mandiri: "bg-[#FEF3C7] text-[#92400E] border-amber-200/80",
  BRI: "bg-[#EBF3FE] text-[#1D4ED8] border-sky-200/80",
  BNI: "bg-orange-50 text-orange-700 border-orange-200/80",
  BSI: "bg-[#DCFCE7] text-[#00543A] border-emerald-200/80",
};

const CRYSTAL_CARD_CLASS =
  "relative rounded-[20px] border border-white/95 bg-[linear-gradient(135deg,rgba(255,255,255,0.78)_0%,rgba(255,255,255,0.48)_52%,rgba(222,247,233,0.58)_100%)] backdrop-blur-xl shadow-[inset_0_2px_1px_rgba(255,255,255,1),inset_0_-1px_2px_rgba(0,84,58,0.08),0_10px_28px_-10px_rgba(0,84,58,0.14)]";

const CRYSTAL_PILL_BTN_CLASS =
  "rounded-full border border-[#DBE5DD] bg-[linear-gradient(135deg,rgba(255,255,255,0.9)_0%,rgba(255,255,255,0.58)_55%,rgba(226,248,236,0.62)_100%)] backdrop-blur-md shadow-[inset_0_1.5px_0_rgba(255,255,255,1),0_2px_8px_-2px_rgba(0,84,58,0.08)] active:translate-y-px transition-all cursor-pointer";

const PRIMARY_3D_BTN_CLASS =
  "rounded-full border border-[#C6E8D4]/30 bg-[linear-gradient(165deg,#0D6E4E_0%,#00543A_100%)] text-white shadow-[inset_0_1.5px_0_rgba(255,255,255,0.32),0_3px_0_#003322,0_10px_18px_-6px_rgba(0,84,58,0.38)] active:translate-y-[2px] active:shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_1px_0_#003322,0_4px_10px_-4px_rgba(0,84,58,0.3)] transition-all cursor-pointer";

/**
 * Halaman pengaturan Rekening Bank Pembayaran Manual & QRIS Statis.
 */
export function BankAccountsClient() {
  const toastTimerRef = useRef(null);

  const [accounts, setAccounts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [busyAccountId, setBusyAccountId] = useState(null);
  const [modalMode, setModalMode] = useState(null); // "create" | "edit" | "qris" | null
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [toastType, setToastType] = useState("success");

  const loadAccounts = useCallback(async () => {
    try {
      setAccounts(await BankApi.list(true));
      setLoadError(null);
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Gagal memuat rekening bank.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isCurrent = true;
    BankApi.list(true)
      .then((data) => {
        if (isCurrent) {
          setAccounts(data);
          setLoadError(null);
        }
      })
      .catch((error) => {
        if (isCurrent) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Gagal memuat rekening bank.",
          );
        }
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  function showToast(msg, type = "success") {
    setToastMessage(msg);
    setToastType(type);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 2600);
  }

  const summary = useMemo(() => {
    return accounts.reduce(
      (acc, item) => {
        if (item.isActive) acc.active += 1;
        if (item.qrisImageUrl) acc.withQris += 1;
        return acc;
      },
      { active: 0, withQris: 0 },
    );
  }, [accounts]);

  async function handleCopyAccountNumber(account) {
    try {
      await navigator.clipboard.writeText(account.accountNumber);
      showToast(`Nomor rekening ${account.bankName} disalin.`);
    } catch {
      showToast(`No. Rekening: ${account.accountNumber}`);
    }
  }

  async function handleToggleActive(account) {
    setBusyAccountId(account.id);
    try {
      const updatedAccount = await BankApi.update(account.id, {
        isActive: !account.isActive,
      });
      setAccounts((prev) =>
        prev.map((item) => (item.id === account.id ? updatedAccount : item)),
      );
      showToast(
        account.isActive
          ? `Rekening ${account.bankName} dinonaktifkan.`
          : `Rekening ${account.bankName} diaktifkan.`,
      );
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : "Gagal mengubah status rekening.",
        "error",
      );
    } finally {
      setBusyAccountId(null);
    }
  }

  async function handleSaveAccount(formData) {
    if (modalMode === "edit" && selectedAccount) {
      const updatedAccount = await BankApi.update(selectedAccount.id, formData);
      setAccounts((prev) =>
        prev.map((item) =>
          item.id === selectedAccount.id ? updatedAccount : item,
        ),
      );
      setModalMode(null);
      setSelectedAccount(null);
      showToast("Data rekening berhasil diperbarui.");
      return;
    }

    const newAccount = await BankApi.create(formData);
    setAccounts((prev) => [newAccount, ...prev]);
    setModalMode(null);
    setSelectedAccount(null);
    showToast("Rekening bank baru berhasil ditambahkan.");
  }

  async function handleDeleteAccount(account) {
    setBusyAccountId(account.id);
    try {
      await BankApi.remove(account.id);
      setAccounts((prev) => prev.filter((item) => item.id !== account.id));
      showToast(`Rekening ${account.bankName} dihapus.`);
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Gagal menghapus rekening.",
        "error",
      );
    } finally {
      setBusyAccountId(null);
    }
  }

  return (
    <div className="flex flex-col w-full gap-4 pb-6">
      {/* Hero Summary Card (Emerald 3D + Glass Crystal Stat Panels) */}
      <section className="rounded-[20px] border border-[#C6E8D4]/25 bg-[linear-gradient(155deg,#09684A_0%,#00543A_55%,#00422D_100%)] p-4 text-white shadow-[inset_0_1.5px_0_rgba(255,255,255,0.28),inset_0_-1px_0_rgba(0,24,16,0.25),0_5px_0_#003322,0_16px_32px_-10px_rgba(0,56,38,0.36)] space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <h1 className="text-[20px] font-bold tracking-tight text-white leading-snug">
              Rekening &amp; Pembayaran
            </h1>
            <p className="text-xs text-white/85 leading-relaxed">
              Tujuan transfer manual &amp; QRIS statis untuk tagihan klien
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedAccount(null);
              setModalMode("create");
            }}
            className="min-h-[38px] px-3.5 py-1.5 rounded-full border border-white/95 bg-[linear-gradient(135deg,rgba(255,255,255,0.94)_0%,rgba(220,252,231,0.88)_100%)] text-[#00543A] text-xs font-bold flex items-center gap-1.5 shadow-[inset_0_1.5px_0_rgba(255,255,255,1),0_4px_14px_-4px_rgba(0,33,20,0.38)] active:translate-y-px shrink-0 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-[14px] border border-white/25 bg-[linear-gradient(135deg,rgba(255,255,255,0.16)_0%,rgba(198,232,212,0.08)_55%,rgba(13,110,78,0.22)_100%)] backdrop-blur-md p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.34),inset_0_-1px_0_rgba(0,33,20,0.18)]">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/90">
              <Landmark className="w-4 h-4 text-white/90" aria-hidden="true" />
              <span>Rekening Aktif</span>
            </div>
            <p className="text-[22px] font-bold text-white mt-1.5 tabular-nums leading-none">
              {summary.active}{" "}
              <span className="text-xs font-normal text-white/85">
                dari {accounts.length} Bank
              </span>
            </p>
          </div>

          <div className="rounded-[14px] border border-white/25 bg-[linear-gradient(135deg,rgba(255,255,255,0.16)_0%,rgba(198,232,212,0.08)_55%,rgba(13,110,78,0.22)_100%)] backdrop-blur-md p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.34),inset_0_-1px_0_rgba(0,33,20,0.18)]">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/90">
              <QrCode className="w-4 h-4 text-white/90" aria-hidden="true" />
              <span>QRIS Statis</span>
            </div>
            <p className="text-[22px] font-bold text-white mt-1.5 tabular-nums leading-none">
              {summary.withQris}{" "}
              <span className="text-xs font-normal text-white/85">
                Terpasang
              </span>
            </p>
          </div>
        </div>
      </section>

      {loadError && (
        <div
          role="alert"
          className="rounded-[20px] border border-rose-200 bg-[#FEE2E2] px-4 py-3 text-xs text-[#B91C1C] flex items-center justify-between gap-3"
        >
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => {
              setIsLoading(true);
              setLoadError(null);
              void loadAccounts();
            }}
            className="shrink-0 font-bold underline cursor-pointer"
          >
            Coba lagi
          </button>
        </div>
      )}

      {/* Info Portal Pembayaran (Glass Crystal) */}
      <div className={`${CRYSTAL_CARD_CLASS} px-4 py-3 flex items-start gap-3`}>
        <div className="w-8 h-8 rounded-full bg-[#DCFCE7] text-[#00543A] flex items-center justify-center shrink-0 mt-0.5">
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
        </div>
        <p className="text-xs text-[#151D19] leading-relaxed">
          Rekening berstatus{" "}
          <strong className="font-semibold text-[#00543A]">Aktif</strong> dapat
          dipilih saat membuat invoice baru dan otomatis ditampilkan kepada
          klien pada portal tagihan.
        </p>
      </div>

      {/* Daftar Rekening Bank */}
      {isLoading ? (
        <div
          role="status"
          className={`${CRYSTAL_CARD_CLASS} p-8 text-center text-sm text-[#466555]`}
        >
          Memuat rekening bank...
        </div>
      ) : loadError ? null : accounts.length === 0 ? (
        /* Empty State (Bersih & Terbuka Tanpa Kotak Pembungkus + Ilustrasi 2D) */
        <section className="px-4 py-8 flex flex-col items-center justify-center text-center gap-3">
          <div className="w-40 h-40 flex items-center justify-center">
            <svg
              viewBox="0 0 180 180"
              className="w-full h-full"
              role="img"
              aria-label="Ilustrasi kartu bank 2D"
            >
              <circle cx="90" cy="90" r="68" fill="#DFF5EA" />
              <g transform="rotate(-14 96 75)">
                <rect
                  x="44"
                  y="42"
                  width="104"
                  height="66"
                  rx="8"
                  fill="#EDF5F0"
                  stroke="#00543A"
                  strokeWidth="2"
                />
                <rect x="44" y="54" width="104" height="12" fill="#00543A" />
              </g>
              <rect
                x="36"
                y="68"
                width="104"
                height="66"
                rx="8"
                fill="#00543A"
              />
              <rect
                x="36.75"
                y="68.75"
                width="102.5"
                height="64.5"
                rx="7.25"
                fill="none"
                stroke="#187D5B"
                strokeWidth="1.5"
              />
              <rect
                x="48"
                y="92"
                width="16"
                height="12"
                rx="2.5"
                fill="#A7F3D0"
              />
              <path
                d="M48 96h5M48 100h5M59 96h5M59 100h5M53 92v12M59 92v12"
                stroke="#00543A"
                strokeWidth="1.1"
              />
              <circle
                cx="114"
                cy="84"
                r="7"
                fill="none"
                stroke="#A7F3D0"
                strokeWidth="1.6"
              />
              <circle cx="123" cy="84" r="7" fill="#A7F3D0" fillOpacity="0.9" />
            </svg>
          </div>

          <div className="space-y-1 max-w-xs">
            <p className="text-[18px] font-bold text-[#151D19] leading-snug">
              Belum ada rekening tujuan
            </p>
            <p className="text-sm text-[#466555] leading-relaxed">
              Tambahkan rekening bank atau QRIS agar klien bisa melakukan
              transfer pembayaran.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setSelectedAccount(null);
              setModalMode("create");
            }}
            className={`${PRIMARY_3D_BTN_CLASS} mt-1 px-6 py-3 text-[13px] font-semibold inline-flex items-center justify-center gap-1.5`}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah Rekening</span>
          </button>
        </section>
      ) : (
        <div className="flex flex-col gap-3">
          {accounts.map((account) => {
            const bankBadgeStyle =
              BANK_STYLES[account.bankName] ||
              "bg-[#F1F5F2] text-[#3F4943] border-[#DBE5DD]";

            return (
              <article
                key={account.id}
                className={`${CRYSTAL_CARD_CLASS} p-4 flex flex-col gap-3 transition-opacity ${
                  account.isActive ? "" : "opacity-75"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[13px] font-semibold border ${bankBadgeStyle}`}
                    >
                      <Landmark className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{account.bankName}</span>
                    </span>
                    {account.qrisImageUrl && (
                      <span className="px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#00543A] border border-emerald-200/80 text-[11px] font-semibold inline-flex items-center gap-1">
                        <QrCode className="w-3 h-3" aria-hidden="true" />
                        QRIS
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleActive(account)}
                    disabled={busyAccountId === account.id}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer ${
                      account.isActive
                        ? "border border-[#A7F3D0] bg-[linear-gradient(135deg,rgba(220,252,231,0.9)_0%,rgba(167,243,208,0.58)_100%)] text-[#00543A] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_8px_-2px_rgba(0,84,58,0.14)]"
                        : "border border-[#DBE5DD] bg-[#F1F5F2] text-[#3F4943] hover:bg-slate-200/70"
                    }`}
                  >
                    <Power className="w-3 h-3" aria-hidden="true" />
                    <span>{account.isActive ? "Aktif" : "Nonaktif"}</span>
                  </button>
                </div>

                <div className="rounded-[20px] border border-white/95 bg-[linear-gradient(135deg,rgba(255,255,255,0.78)_0%,rgba(232,248,239,0.58)_100%)] backdrop-blur-md p-3.5 shadow-[inset_0_1.5px_0_rgba(255,255,255,1),inset_0_-1px_0_rgba(0,84,58,0.06)] flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[11px] uppercase tracking-wider font-medium text-[#466555] block">
                      NOMOR REKENING
                    </span>
                    <p className="text-[22px] font-bold text-[#151D19] tracking-tight tabular-nums truncate mt-0.5">
                      {account.accountNumber}
                    </p>
                    <p className="text-xs text-[#466555] truncate mt-0.5">
                      a.n. {account.accountHolder}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyAccountNumber(account)}
                    aria-label={`Salin nomor rekening ${account.bankName}`}
                    className={`${CRYSTAL_PILL_BTN_CLASS} min-h-[38px] px-3.5 py-1.5 text-[#151D19] text-[13px] font-semibold flex items-center gap-1.5 shrink-0`}
                  >
                    <Copy
                      className="w-3.5 h-3.5 text-[#00543A]"
                      aria-hidden="true"
                    />
                    <span>Salin</span>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-xs text-[#466555]">
                    {account.linkedInvoices > 0
                      ? `Digunakan di ${account.linkedInvoices} invoice`
                      : "Belum digunakan di invoice"}
                  </span>

                  <div className="flex items-center gap-2 shrink-0">
                    {account.qrisImageUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedAccount(account);
                          setModalMode("qris");
                        }}
                        className={`${CRYSTAL_PILL_BTN_CLASS} min-h-[36px] px-3 py-1.5 text-[#00543A] text-[13px] font-semibold flex items-center gap-1.5`}
                      >
                        <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>QRIS</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedAccount(account);
                        setModalMode("edit");
                      }}
                      aria-label={`Edit rekening ${account.bankName}`}
                      className={`${CRYSTAL_PILL_BTN_CLASS} min-h-[36px] px-3 py-1.5 text-[#151D19] text-[13px] font-semibold flex items-center gap-1.5`}
                    >
                      <Pencil
                        className="w-3.5 h-3.5 text-[#00543A]"
                        aria-hidden="true"
                      />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteAccount(account)}
                      disabled={busyAccountId === account.id}
                      aria-label={`Hapus rekening ${account.bankName}`}
                      className="w-9 h-9 rounded-full bg-[#FEE2E2] text-[#B91C1C] hover:bg-rose-200/80 active:scale-95 flex items-center justify-center transition-all cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Floating Glass Modal: Tambah / Edit / Pratinjau QRIS */}
      {modalMode && (
        <div
          className="fixed inset-0 z-[60] bg-[#151D19]/35 backdrop-blur-sm flex items-center justify-center p-3 pb-[calc(76px+env(safe-area-inset-bottom))]"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalMode(null)}
        >
          <div
            className={`w-full ${
              modalMode === "qris" ? "max-w-[464px] p-3.5" : "max-w-[440px] p-5"
            } rounded-[26px] border border-white/80 bg-[linear-gradient(145deg,rgba(255,255,255,0.68)_0%,rgba(232,243,237,0.52)_55%,rgba(216,236,225,0.58)_100%)] backdrop-blur-2xl shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.92),inset_0_-1px_2px_rgba(0,84,58,0.08),0_20px_50px_-12px_rgba(0,38,25,0.34)] max-h-[85vh] overflow-y-auto`}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`flex items-center justify-between ${
                modalMode === "qris" ? "mb-3 px-1" : "mb-4"
              }`}
            >
              <h3 className="text-[18px] font-bold text-[#151D19] tracking-tight">
                {modalMode === "create"
                  ? "Tambah Rekening Bank"
                  : modalMode === "edit"
                    ? "Ubah Rekening Bank"
                    : `QRIS Statis `}
              </h3>
              <button
                type="button"
                aria-label="Tutup modal"
                onClick={() => setModalMode(null)}
                className="w-9 h-9 rounded-full border border-white/85 bg-white/75 backdrop-blur-md shadow-[inset_0_1.5px_0_rgba(255,255,255,0.95),0_2px_8px_rgba(0,54,37,0.12)] flex items-center justify-center text-[#466555] hover:bg-white/90 active:scale-95 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {modalMode === "qris" && selectedAccount ? (
              <div className="space-y-3 text-center">
                {selectedAccount.qrisImageUrl === "BUILTIN_SAMPLE_QRIS" ? (
                  <div className="w-full rounded-[18px] border border-[#DBE5DD] bg-white py-8 flex flex-col items-center justify-center gap-2 text-[#00543A] shadow-xs">
                    <QrCode
                      className="w-56 h-56 stroke-[1.4]"
                      aria-hidden="true"
                    />
                    <span className="text-[11px] font-bold tracking-widest uppercase text-[#466555]">
                      QRIS Contoh Tenant
                    </span>
                  </div>
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={selectedAccount.qrisImageUrl}
                    alt={`QRIS ${selectedAccount.accountHolder}`}
                    className="w-full h-auto max-h-[66vh] rounded-[18px] bg-white object-contain shadow-xs"
                  />
                )}
                <div>
                  <p className="text-sm font-bold text-[#151D19]">
                    {selectedAccount.accountHolder}
                  </p>
                  <p className="text-xs text-[#466555] tabular-nums">
                    {selectedAccount.bankName} · {selectedAccount.accountNumber}
                  </p>
                </div>
              </div>
            ) : (
              <BankAccountForm
                key={selectedAccount?.id || "new"}
                initialData={modalMode === "edit" ? selectedAccount : null}
                onSubmit={handleSaveAccount}
                onCancel={() => setModalMode(null)}
              />
            )}
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role={toastType === "error" ? "alert" : "status"}
          aria-live="polite"
          className="fixed top-16 inset-x-4 z-50 pointer-events-none flex justify-center"
        >
          <div
            className={`max-w-sm rounded-full px-4 py-2.5 text-white shadow-xl flex items-center gap-2 text-xs font-medium ${
              toastType === "error" ? "bg-[#793230]" : "bg-[#00543A]"
            }`}
          >
            {toastType === "error" ? (
              <AlertCircle
                className="w-4 h-4 text-rose-200 shrink-0"
                aria-hidden="true"
              />
            ) : (
              <CheckCircle2
                className="w-4 h-4 text-[#A7F3D0] shrink-0"
                aria-hidden="true"
              />
            )}
            <span>{toastMessage}</span>
          </div>
        </div>
      )}
    </div>
  );
}
