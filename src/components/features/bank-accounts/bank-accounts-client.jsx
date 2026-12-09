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
  BCA: "bg-blue-50 text-blue-700 border-blue-200/80",
  Mandiri: "bg-amber-50 text-amber-800 border-amber-200/80",
  BRI: "bg-sky-50 text-[#00658D] border-sky-200/80",
  BNI: "bg-orange-50 text-orange-700 border-orange-200/80",
  BSI: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
};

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
        error instanceof Error ? error.message : "Gagal mengubah status rekening.",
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
        prev.map((item) => (item.id === selectedAccount.id ? updatedAccount : item)),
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
    <div className="flex flex-col w-full gap-4 pb-4">
      {/* Header Navy Terintegrasi */}
      <section className="-mx-4 -mt-3 rounded-b-[24px] bg-[#0a2540] px-4 pt-2 pb-5 text-white space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-[17px] font-semibold tracking-tight text-white">
              Rekening &amp; Pembayaran
            </h1>
            <p className="text-[11px] text-sky-100/75 truncate">
              Tujuan transfer manual &amp; QRIS statis untuk tagihan klien
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedAccount(null);
              setModalMode("create");
            }}
            className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#00AEF0] to-[#0082B3] hover:opacity-95 active:scale-95 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-[#00AEF0]/25 shrink-0 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-xl p-3">
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-sky-100/80">
              <Landmark className="w-3.5 h-3.5 text-[#00AEF0]" aria-hidden="true" />
              <span>Rekening Aktif</span>
            </div>
            <p className="text-lg font-bold text-white mt-1 tabular-nums">
              {summary.active}{" "}
              <span className="text-xs font-medium text-sky-100/70">
                dari {accounts.length} Bank
              </span>
            </p>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-xl p-3">
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-sky-100/80">
              <QrCode className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
              <span>QRIS Statis</span>
            </div>
            <p className="text-lg font-bold text-white mt-1 tabular-nums">
              {summary.withQris}{" "}
              <span className="text-xs font-medium text-sky-100/70">
                Terpasang
              </span>
            </p>
          </div>
        </div>
      </section>

      {loadError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-700 flex items-center justify-between gap-3"
        >
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => {
              setIsLoading(true);
              setLoadError(null);
              void loadAccounts();
            }}
            className="shrink-0 font-bold underline"
          >
            Coba lagi
          </button>
        </div>
      )}

      {/* Info Portal Pembayaran */}
      <div className="rounded-2xl bg-sky-50/90 border border-sky-200/70 p-3 flex items-start gap-2.5">
        <ShieldCheck
          className="w-4 h-4 text-[#00658D] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <p className="text-[11px] text-[#00658D] leading-relaxed">
          Rekening berstatus <strong>Aktif</strong> dapat dipilih saat membuat
          invoice baru dan otomatis ditampilkan kepada klien pada portal tagihan.
        </p>
      </div>

      {/* Daftar Rekening Bank */}
      {isLoading ? (
        <div
          role="status"
          className="rounded-2xl bg-white border border-slate-200/70 p-8 text-center text-sm text-slate-500"
        >
          Memuat rekening bank...
        </div>
      ) : loadError ? null : accounts.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200/70 p-8 text-center space-y-2.5">
          <div className="w-11 h-11 rounded-full bg-sky-50 text-[#00658D] flex items-center justify-center mx-auto">
            <Landmark className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-sm font-bold text-[#111C2D]">
            Belum ada rekening tujuan
          </p>
          <p className="text-xs text-slate-500">
            Tambahkan rekening bank atau QRIS agar klien bisa melakukan transfer
            pembayaran.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedAccount(null);
              setModalMode("create");
            }}
            className="mt-1 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#00AEF0] text-white text-xs font-bold hover:opacity-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah Rekening</span>
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {accounts.map((account) => {
            const bankBadgeStyle =
              BANK_STYLES[account.bankName] ||
              "bg-slate-100 text-slate-700 border-slate-200";

            return (
              <article
                key={account.id}
                className={`rounded-2xl bg-white border p-4 shadow-[0_4px_20px_rgba(0,101,141,0.05)] flex flex-col gap-3 transition-opacity ${
                  account.isActive
                    ? "border-slate-200/80"
                    : "border-slate-200/60 opacity-75"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border ${bankBadgeStyle}`}
                    >
                      {account.bankName}
                    </span>
                    {account.qrisImageUrl && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[10px] font-bold inline-flex items-center gap-1">
                        <QrCode className="w-3 h-3" aria-hidden="true" />
                        QRIS
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleActive(account)}
                    disabled={busyAccountId === account.id}
                    className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                      account.isActive
                        ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200/80"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    <Power className="w-3 h-3" aria-hidden="true" />
                    <span>{account.isActive ? "Aktif" : "Nonaktif"}</span>
                  </button>
                </div>

                <div className="rounded-xl bg-slate-50/90 border border-slate-100 p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 block">
                      Nomor Rekening
                    </span>
                    <p className="text-base font-bold text-[#111C2D] tracking-wide tabular-nums truncate">
                      {account.accountNumber}
                    </p>
                    <p className="text-xs text-slate-600 font-medium truncate mt-0.5">
                      a.n. {account.accountHolder}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyAccountNumber(account)}
                    aria-label={`Salin nomor rekening ${account.bankName}`}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-[#00AEF0] text-[#00658D] text-xs font-semibold flex items-center gap-1.5 shrink-0 shadow-2xs active:scale-95 transition-all cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Salin</span>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-[11px] text-slate-400">
                    {account.linkedInvoices > 0
                      ? `Digunakan di ${account.linkedInvoices} invoice`
                      : "Belum digunakan di invoice"}
                  </span>

                  <div className="flex items-center gap-1.5">
                    {account.qrisImageUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedAccount(account);
                          setModalMode("qris");
                        }}
                        className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-sky-50 text-[#00658D] hover:bg-sky-100 text-xs font-semibold flex items-center gap-1 cursor-pointer"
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
                      className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteAccount(account)}
                      disabled={busyAccountId === account.id}
                      aria-label={`Hapus rekening ${account.bankName}`}
                      className="min-h-[36px] min-w-[36px] rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Bottom Sheet Modal: Tambah / Edit / Pratinjau QRIS */}
      {modalMode && (
        <div
          className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-xs flex items-end justify-center pb-[calc(68px+env(safe-area-inset-bottom))]"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalMode(null)}
        >
          <div
            className="w-full max-w-[480px] bg-white rounded-t-3xl p-5 shadow-[0_-10px_40px_rgba(0,0,0,0.15)] max-h-[88vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-1.5 rounded-full bg-slate-200 mx-auto mb-4" />

            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[#111C2D]">
                {modalMode === "create"
                  ? "Tambah Rekening Bank"
                  : modalMode === "edit"
                    ? "Ubah Rekening Bank"
                    : `QRIS Statis — ${selectedAccount?.bankName}`}
              </h3>
              <button
                type="button"
                aria-label="Tutup modal"
                onClick={() => setModalMode(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {modalMode === "qris" && selectedAccount ? (
              <div className="space-y-4 text-center">
                <div className="mx-auto w-56 h-56 rounded-2xl border border-slate-200 bg-slate-50 p-4 flex items-center justify-center overflow-hidden">
                  {selectedAccount.qrisImageUrl === "BUILTIN_SAMPLE_QRIS" ? (
                    <div className="flex flex-col items-center gap-2 text-[#0a2540]">
                      <QrCode className="w-36 h-36 stroke-[1.4]" aria-hidden="true" />
                      <span className="text-[10px] font-bold tracking-widest uppercase text-slate-500">
                        QRIS Contoh Tenant
                      </span>
                    </div>
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={selectedAccount.qrisImageUrl}
                      alt={`QRIS ${selectedAccount.accountHolder}`}
                      className="w-full h-full object-contain"
                    />
                  )}
                </div>
                <div>
                  <p className="text-sm font-bold text-[#111C2D]">
                    {selectedAccount.accountHolder}
                  </p>
                  <p className="text-xs text-slate-500">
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
            className={`max-w-sm rounded-xl px-3.5 py-2.5 text-white shadow-xl flex items-center gap-2 text-xs font-medium ${
              toastType === "error" ? "bg-rose-800" : "bg-[#111C2D]"
            }`}
          >
            {toastType === "error" ? (
              <AlertCircle
                className="w-4 h-4 text-rose-200 shrink-0"
                aria-hidden="true"
              />
            ) : (
              <CheckCircle2
                className="w-4 h-4 text-emerald-400 shrink-0"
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
