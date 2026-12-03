// src/components/features/clients/clients-client.jsx
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Users,
  Plus,
  Search,
  MessageCircle,
  FilePlus2,
  ChevronRight,
  Mail,
  Phone,
  MapPin,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  Wallet,
  Building2,
} from "lucide-react";
import { ClientForm } from "@/components/features/clients/client-form";
import { ClientApi } from "@/lib/api";

const STATUS_BADGE = {
  OVERDUE: {
    label: "Lewat Tempo",
    className: "bg-rose-50 text-rose-700 border border-rose-200/80",
    avatarClass: "bg-rose-100 text-rose-700",
  },
  ACTIVE: {
    label: "Ada Piutang",
    className: "bg-sky-50 text-[#00658D] border border-sky-200/80",
    avatarClass: "bg-sky-100 text-[#00658D]",
  },
  PAID: {
    label: "Lunas",
    className: "bg-emerald-50 text-emerald-700 border border-emerald-200/80",
    avatarClass: "bg-emerald-100 text-emerald-700",
  },
};

function formatRupiah(val) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(val);
}

function normalizeWaPhone(raw) {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

function getInitials(client) {
  const source = client.companyName || client.name;
  const words = source.trim().split(/\s+/).slice(0, 2);
  return words.map((w) => w[0]?.toUpperCase() || "").join("");
}

/**
 * Halaman master data pelanggan (Client) dengan pencarian, filter status piutang,
 * aksi cepat WhatsApp & Buat Invoice, serta Bottom Sheet Tambah/Edit/Detail.
 */
export function ClientsClient() {
  const toastTimerRef = useRef(null);

  const [clients, setClients] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [isDeletingClient, setIsDeletingClient] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [modalMode, setModalMode] = useState(null); // "create" | "edit" | "detail" | null
  const [selectedClient, setSelectedClient] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [toastType, setToastType] = useState("success");

  const loadClients = useCallback(async () => {
    try {
      setClients(await ClientApi.list());
      setLoadError(null);
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Gagal memuat data pelanggan.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isCurrent = true;
    ClientApi.list()
      .then((data) => {
        if (isCurrent) {
          setClients(data);
          setLoadError(null);
        }
      })
      .catch((error) => {
        if (isCurrent) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Gagal memuat data pelanggan.",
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

  const metrics = useMemo(() => {
    return clients.reduce(
      (acc, client) => {
        acc.totalClients += 1;
        acc.totalUnpaid += client.unpaidAmount;
        if (client.unpaidAmount > 0) acc.withReceivable += 1;
        if (client.status === "OVERDUE") acc.overdueCount += 1;
        if (client.status === "PAID") acc.paidCount += 1;
        return acc;
      },
      {
        totalClients: 0,
        totalUnpaid: 0,
        withReceivable: 0,
        overdueCount: 0,
        paidCount: 0,
      },
    );
  }, [clients]);

  const filteredClients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return clients.filter((client) => {
      const matchStatus =
        statusFilter === "ALL" ||
        (statusFilter === "RECEIVABLE" && client.unpaidAmount > 0) ||
        (statusFilter === "OVERDUE" && client.status === "OVERDUE") ||
        (statusFilter === "PAID" && client.status === "PAID");

      const matchQuery =
        !q ||
        client.name.toLowerCase().includes(q) ||
        (client.companyName || "").toLowerCase().includes(q) ||
        client.email.toLowerCase().includes(q) ||
        client.phone.includes(q);

      return matchStatus && matchQuery;
    });
  }, [clients, searchQuery, statusFilter]);

  function openCreateModal() {
    setSelectedClient(null);
    setModalMode("create");
  }

  function openDetailModal(client) {
    setSelectedClient(client);
    setModalMode("detail");
  }

  function openEditModal(client) {
    setSelectedClient(client);
    setModalMode("edit");
  }

  function closeModal() {
    setModalMode(null);
    setSelectedClient(null);
  }

  async function handleSaveClient(formData) {
    if (modalMode === "edit" && selectedClient) {
      const updatedClient = await ClientApi.update(selectedClient.id, formData);
      setClients((prev) =>
        prev.map((client) =>
          client.id === selectedClient.id
            ? { ...client, ...updatedClient }
            : client,
        ),
      );
      closeModal();
      showToast("Data pelanggan berhasil diperbarui.");
      return;
    }

    const newClient = await ClientApi.create(formData);
    setClients((prev) => [
      {
        ...newClient,
        companyName: newClient.companyName || null,
        address: newClient.address || null,
        invoiceCount: 0,
        totalBilled: 0,
        unpaidAmount: 0,
        status: "PAID",
      },
      ...prev,
    ]);
    closeModal();
    showToast("Pelanggan baru berhasil ditambahkan.");
  }

  function handleDeleteClient(client) {
    // Selaras dengan aturan skema Prisma (onDelete: Restrict pada Client -> Invoice)
    if (client.invoiceCount > 0) {
      showToast(
        "Pelanggan yang memiliki riwayat invoice tidak dapat dihapus.",
        "error",
      );
      return;
    }
    setIsDeletingClient(true);
    ClientApi.remove(client.id)
      .then(() => {
        setClients((prev) => prev.filter((item) => item.id !== client.id));
        closeModal();
        showToast("Data pelanggan berhasil dihapus.");
      })
      .catch((error) => {
        showToast(
          error instanceof Error ? error.message : "Gagal menghapus pelanggan.",
          "error",
        );
      })
      .finally(() => setIsDeletingClient(false));
  }

  const filterTabs = [
    { id: "ALL", label: `Semua (${metrics.totalClients})` },
    { id: "RECEIVABLE", label: `Ada Piutang (${metrics.withReceivable})` },
    { id: "OVERDUE", label: `Lewat Tempo (${metrics.overdueCount})` },
    { id: "PAID", label: `Lunas (${metrics.paidCount})` },
  ];

  return (
    <div className="flex flex-col w-full gap-4 pb-4">
      {/* Header Navy Terintegrasi */}
      <section className="-mx-4 -mt-3 rounded-b-[24px] bg-[#0a2540] px-4 pt-2 pb-5 text-white space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-[17px] font-semibold tracking-tight text-white">
              Data Pelanggan
            </h1>
            <p className="text-[11px] text-sky-100/75 truncate">
              Kelola kontak bisnis, piutang, dan penagihan klien
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#00AEF0] to-[#0082B3] hover:opacity-95 active:scale-95 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-[#00AEF0]/25 shrink-0 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah</span>
          </button>
        </div>

        {/* Ringkasan 2 Metrik Pelanggan */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-xl p-3">
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-sky-100/80">
              <Users className="w-3.5 h-3.5 text-[#00AEF0]" aria-hidden="true" />
              <span>Total Pelanggan</span>
            </div>
            <p className="text-lg font-bold text-white mt-1 tabular-nums">
              {metrics.totalClients}{" "}
              <span className="text-xs font-medium text-sky-100/70">Klien</span>
            </p>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-xl p-3">
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-sky-100/80">
              <Wallet className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
              <span>Total Piutang</span>
            </div>
            <p className="text-lg font-bold text-white mt-1 tabular-nums truncate">
              {formatRupiah(metrics.totalUnpaid)}
            </p>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search
            className="w-4 h-4 text-sky-100/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama klien, perusahaan, email, atau WA..."
            aria-label="Cari pelanggan"
            className="w-full min-h-[42px] rounded-xl bg-white/12 border border-white/15 pl-10 pr-3.5 py-2 text-xs sm:text-sm text-white placeholder:text-sky-100/55 focus:bg-white/18 focus:outline-none focus:border-[#00AEF0] transition-all"
          />
        </div>
      </section>

      {/* Tab Filter Status */}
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
              void loadClients();
            }}
            className="shrink-0 font-bold underline"
          >
            Coba lagi
          </button>
        </div>
      )}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-px-4 -mx-4 px-4">
        {filterTabs.map((tab) => {
          const isActive = statusFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`min-h-[36px] px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                isActive
                  ? "bg-[#00658D] text-white shadow-xs"
                  : "bg-white border border-slate-200/80 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Daftar Kartu Pelanggan */}
      {isLoading ? (
        <div
          role="status"
          className="rounded-2xl bg-white border border-slate-200/70 p-8 text-center text-sm text-slate-500"
        >
          Memuat data pelanggan...
        </div>
      ) : loadError ? null : filteredClients.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200/70 p-8 text-center space-y-2.5">
          <div className="w-11 h-11 rounded-full bg-sky-50 text-[#00658D] flex items-center justify-center mx-auto">
            <Users className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-sm font-bold text-[#111C2D]">
            Pelanggan tidak ditemukan
          </p>
          <p className="text-xs text-slate-500">
            Ubah kata kunci pencarian atau tambahkan pelanggan bisnis baru.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-1 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#00AEF0] text-white text-xs font-bold hover:opacity-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah Pelanggan Baru</span>
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filteredClients.map((client) => {
            const badge = STATUS_BADGE[client.status] || STATUS_BADGE.ACTIVE;
            const waPhone = normalizeWaPhone(client.phone);
            const waMsg = encodeURIComponent(
              `Halo ${client.name}${client.companyName ? ` (${client.companyName})` : ""}, kami dari tim admin ingin berkoordinasi terkait tagihan InvoiceKu.`,
            );

            return (
              <article
                key={client.id}
                className="rounded-2xl bg-white border border-slate-200/70 p-3.5 shadow-[0_4px_20px_rgba(0,101,141,0.05)] flex flex-col gap-3"
              >
                {/* Header Kartu */}
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${badge.avatarClass}`}
                    >
                      {getInitials(client)}
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-sm font-bold text-[#111C2D] truncate">
                        {client.companyName || client.name}
                      </h2>
                      <p className="text-[11px] text-slate-500 truncate">
                        {client.companyName ? `PIC: ${client.name} · ` : ""}
                        {client.phone}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                </div>

                {/* Ringkasan Nilai Finansial */}
                <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50/90 border border-slate-100 p-2.5">
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 uppercase block">
                      Total Ditagih ({client.invoiceCount} Inv)
                    </span>
                    <span className="text-xs font-bold text-[#111C2D] tabular-nums">
                      {formatRupiah(client.totalBilled)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase block">
                      Sisa Piutang
                    </span>
                    <span
                      className={`text-xs font-bold tabular-nums ${
                        client.unpaidAmount > 0
                          ? client.status === "OVERDUE"
                            ? "text-rose-600"
                            : "text-[#00658D]"
                          : "text-emerald-600"
                      }`}
                    >
                      {formatRupiah(client.unpaidAmount)}
                    </span>
                  </div>
                </div>

                {/* Bar Aksi Cepat */}
                <div className="flex items-center gap-2">
                  <a
                    href={`https://wa.me/${waPhone}?text=${waMsg}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] flex-1 px-2.5 py-2 rounded-xl bg-[#ecfdf5] text-[#059669] border border-[#a7f3d0]/80 hover:bg-[#d1fae5] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>

                  <Link
                    href={`/invoices/new?clientId=${client.id}`}
                    className="min-h-[40px] flex-1 px-2.5 py-2 rounded-xl bg-sky-50 text-[#00658D] border border-sky-200/80 hover:bg-sky-100 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <FilePlus2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Buat Invoice</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => openDetailModal(client)}
                    aria-label={`Detail ${client.companyName || client.name}`}
                    className="min-h-[40px] px-3 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200/80 text-xs font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  >
                    <span>Detail</span>
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Bottom Sheet: Detail / Tambah / Edit Pelanggan */}
      {modalMode && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-[480px] bg-white rounded-t-3xl p-5 shadow-[0_-10px_40px_rgba(0,0,0,0.15)] max-h-[88vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-1.5 rounded-full bg-slate-200 mx-auto mb-4" />

            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[#111C2D]">
                {modalMode === "create"
                  ? "Tambah Pelanggan Baru"
                  : modalMode === "edit"
                    ? "Ubah Data Pelanggan"
                    : "Detail Pelanggan"}
              </h3>
              <button
                type="button"
                aria-label="Tutup modal"
                onClick={closeModal}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {modalMode === "detail" && selectedClient ? (
              <div className="space-y-4">
                <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-4 space-y-2.5">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                        (STATUS_BADGE[selectedClient.status] || STATUS_BADGE.ACTIVE)
                          .avatarClass
                      }`}
                    >
                      {getInitials(selectedClient)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#111C2D] truncate">
                        {selectedClient.companyName || selectedClient.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        PIC: {selectedClient.name}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200/70 space-y-2 text-xs text-slate-700">
                    {selectedClient.companyName && (
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                        <span>{selectedClient.companyName}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                      <a
                        href={`mailto:${selectedClient.email}`}
                        className="text-[#00658D] hover:underline break-all"
                      >
                        {selectedClient.email}
                      </a>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                      <span>{selectedClient.phone}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                      <span className="text-slate-600">
                        {selectedClient.address || "Alamat belum diisi"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => openEditModal(selectedClient)}
                    className="min-h-[44px] rounded-xl bg-sky-50 text-[#00658D] border border-sky-200 hover:bg-sky-100 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Edit Data</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteClient(selectedClient)}
                    disabled={isDeletingClient}
                    className="min-h-[44px] rounded-xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Hapus Klien</span>
                  </button>
                </div>

                <Link
                  href={`/invoices/new?clientId=${selectedClient.id}`}
                  className="w-full min-h-[46px] rounded-xl bg-gradient-to-r from-[#00AEF0] to-[#00658D] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-md"
                >
                  <FilePlus2 className="w-4 h-4" aria-hidden="true" />
                  <span>Buat Invoice untuk Klien Ini</span>
                </Link>
              </div>
            ) : (
              <ClientForm
                key={selectedClient?.id || "new"}
                initialData={modalMode === "edit" ? selectedClient : null}
                onSubmit={handleSaveClient}
                onCancel={closeModal}
              />
            )}
          </div>
        </div>
      )}

      {/* Toast Feedback */}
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
