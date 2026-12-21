// src/app/(super-admin)/admin/page.jsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Layers,
  LogOut,
  MapPin,
  Phone,
  Power,
  RefreshCw,
  Search,
  ShieldAlert,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { AdminApi, AuthApi } from "@/lib/api";
import { formatTanggalPendek } from "@/lib/format";

const CONDITION_CHIPS = [
  { id: "ALL", label: "Semua" },
  { id: "ACTIVE", label: "Aktif" },
  { id: "ATTENTION", label: "Perlu Perhatian" },
  { id: "SUSPENDED", label: "Ditangguhkan" },
];

const MINT_GLASS_STYLE = {
  background:
    "linear-gradient(145deg, rgba(255,255,255,0.92) 0%, rgba(245,251,247,0.82) 55%, rgba(229,242,234,0.74) 100%)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255,255,255,1), inset 0 -1px 0 rgba(0,84,58,0.08), 0 5px 0 rgba(206,224,213,0.85), 0 16px 32px -10px rgba(0,84,58,0.14)",
};

const EMERALD_HERO_STYLE = {
  background: "linear-gradient(155deg, #09684A 0%, #00543A 55%, #00422D 100%)",
  boxShadow: "0 5px 0 #003322, 0 16px 30px -10px rgba(0,84,58,0.38)",
};

const PRIMARY_PILL_STYLE = {
  background: "linear-gradient(165deg, #0D6E4E 0%, #00543A 100%)",
  boxShadow: "0 3px 0 #003322, 0 10px 18px -6px rgba(0,84,58,0.36)",
};

function formatRelativeTime(isoDate, referenceMs) {
  if (!isoDate) return "-";
  if (!referenceMs) return formatTanggalPendek(isoDate);
  const targetMs = new Date(isoDate).getTime();
  if (Number.isNaN(targetMs)) return "-";
  const diffMin = Math.max(0, Math.floor((referenceMs - targetMs) / 60000));
  if (diffMin < 1) return "Baru saja";
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} jam lalu`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} hari lalu`;
  return formatTanggalPendek(isoDate);
}

function formatTimeStamp(isoDate) {
  if (!isoDate) return "-";
  const dt = new Date(isoDate);
  if (Number.isNaN(dt.getTime())) return "-";
  const timePart = dt.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${formatTanggalPendek(isoDate)} · ${timePart}`;
}

export default function SuperAdminPortalPage() {
  const router = useRouter();
  const [adminUser, setAdminUser] = useState(null);
  const [tenants, setTenants] = useState([]);
  const [activities, setActivities] = useState([]);
  const [referenceNow, setReferenceNow] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [isForbidden, setIsForbidden] = useState(false);
  const [notice, setNotice] = useState(null);

  // Navigasi view monitoring (Tenant vs Feed Aktivitas)
  const [activeTab, setActiveTab] = useState("tenants");

  // Filter tenant
  const [searchQuery, setSearchQuery] = useState("");
  const [conditionFilter, setConditionFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  // Filter feed aktivitas
  const [activityFilter, setActivityFilter] = useState("ALL");

  // Bottom sheet read-only detail tenant & konfirmasi kontrol darurat
  const [detailTenant, setDetailTenant] = useState(null);
  const [confirmToggleTenant, setConfirmToggleTenant] = useState(null);
  const [isToggling, setIsToggling] = useState(false);

  function applyPortalError(err) {
    const msg = err instanceof Error ? err.message : "Akses khusus Super Admin.";
    setErrorMsg(msg);
    if (msg.toLowerCase().includes("forbidden") || msg.toLowerCase().includes("super admin")) {
      setIsForbidden(true);
    }
  }

  async function loadPortalData() {
    setIsRefreshing(true);
    try {
      const [meRes, monitoring] = await Promise.all([
        AuthApi.me(),
        AdminApi.getMonitoring(),
      ]);
      setAdminUser(meRes.user);
      setTenants(Array.isArray(monitoring?.tenants) ? monitoring.tenants : []);
      setActivities(
        Array.isArray(monitoring?.recentActivities) ? monitoring.recentActivities : [],
      );
      setReferenceNow(Date.now());
      setErrorMsg(null);
      setIsForbidden(false);
    } catch (err) {
      applyPortalError(err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([AuthApi.me(), AdminApi.getMonitoring()])
      .then(([meRes, monitoring]) => {
        if (!active) return;
        setAdminUser(meRes.user);
        setTenants(Array.isArray(monitoring?.tenants) ? monitoring.tenants : []);
        setActivities(
          Array.isArray(monitoring?.recentActivities) ? monitoring.recentActivities : [],
        );
        setReferenceNow(Date.now());
        setErrorMsg(null);
        setIsForbidden(false);
      })
      .catch((err) => {
        if (active) applyPortalError(err);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const summary = useMemo(() => {
    const businessTenants = tenants.filter((t) => !t.isPlatformAdmin);
    const attentionList = businessTenants.filter((t) => t.needsAttention);
    const warningEvents = activities.filter((a) => a.isWarning).length;

    return {
      total: businessTenants.length,
      active: businessTenants.filter((t) => t.isActive).length,
      suspended: businessTenants.filter((t) => !t.isActive).length,
      attention: attentionList.length,
      attentionList,
      totalActivities: activities.length,
      warningEvents,
    };
  }, [tenants, activities]);

  const categoryOptions = useMemo(() => {
    const set = new Set();
    for (const t of tenants) {
      if (t.businessType && t.businessType.trim()) {
        set.add(t.businessType.trim());
      }
    }
    return ["ALL", ...Array.from(set)];
  }, [tenants]);

  const filteredTenants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tenants.filter((t) => {
      const matchCondition =
        conditionFilter === "ALL" ||
        (conditionFilter === "ACTIVE" && t.isActive) ||
        (conditionFilter === "SUSPENDED" && !t.isActive) ||
        (conditionFilter === "ATTENTION" && t.needsAttention);

      const matchCategory =
        categoryFilter === "ALL" || (t.businessType || "") === categoryFilter;

      const matchQuery =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.slug.toLowerCase().includes(q) ||
        (t.businessType || "").toLowerCase().includes(q) ||
        (t.phone || "").toLowerCase().includes(q);

      return matchCondition && matchCategory && matchQuery;
    });
  }, [tenants, searchQuery, conditionFilter, categoryFilter]);

  const filteredActivities = useMemo(() => {
    if (activityFilter === "WARNINGS") {
      return activities.filter((a) => a.isWarning);
    }
    return activities;
  }, [activities, activityFilter]);

  async function handleConfirmToggle() {
    if (!confirmToggleTenant) return;
    setIsToggling(true);
    setNotice(null);
    try {
      const nextStatus = !confirmToggleTenant.isActive;
      const updated = await AdminApi.toggleTenantStatus(confirmToggleTenant.id, nextStatus);
      setNotice({
        type: "success",
        text: updated.isActive
          ? `Akun tenant "${confirmToggleTenant.name}" berhasil diaktifkan kembali.`
          : `Akun tenant "${confirmToggleTenant.name}" berhasil ditangguhkan.`,
      });
      setConfirmToggleTenant(null);
      await loadPortalData();
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal mengubah status tenant.",
      });
    } finally {
      setIsToggling(false);
    }
  }

  async function handleLogout() {
    try {
      await AuthApi.logout();
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  if (isForbidden) {
    return (
      <div
        className="mt-6 rounded-[24px] border border-[#d9e2dc] p-6 text-center space-y-4"
        style={MINT_GLASS_STYLE}
      >
        <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-base font-extrabold text-[#172820]">
            Akses Khusus Super Admin
          </h1>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
            {errorMsg || "Halaman ini hanya tersedia untuk akun dengan peran SUPER_ADMIN."}
          </p>
        </div>
        <div className="flex flex-col gap-2 pt-1">
          <button
            type="button"
            onClick={handleLogout}
            style={PRIMARY_PILL_STYLE}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-full text-white text-xs font-bold cursor-pointer active:scale-[0.98] transition-transform"
          >
            Login Akun Super Admin
          </button>
          <button
            type="button"
            onClick={() => router.replace("/")}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-full bg-white border border-[#d9e2dc] text-[#172820] text-xs font-bold cursor-pointer"
          >
            Kembali ke Dasbor Bisnis
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {/* Hero Ringkasan Monitoring Platform (Non-Finansial) */}
        <section
          className="rounded-[24px] p-5 text-white space-y-4"
          style={EMERALD_HERO_STYLE}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/12 border border-white/20 text-[10px] font-bold uppercase tracking-wider text-emerald-100">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-300" />
                Monitoring Non-Finansial
              </span>
              <h1 className="text-lg font-extrabold tracking-tight mt-2">
                Pantauan Tenant &amp; Aktivitas
              </h1>
              <p className="text-[11px] text-emerald-100/90 truncate mt-0.5">
                {adminUser?.name || "Super Admin"} · {adminUser?.email || "superadmin@microdata.id"}
              </p>
            </div>
            <button
              type="button"
              onClick={loadPortalData}
              disabled={isRefreshing}
              aria-label="Muat ulang monitoring"
              className="w-11 h-11 rounded-full bg-white/12 border border-white/20 flex items-center justify-center text-white hover:bg-white/20 cursor-pointer disabled:opacity-50 shrink-0 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-white/10 border border-white/15 px-3.5 py-2.5">
              <div className="flex items-center justify-between text-emerald-100/80 text-[11px]">
                <span>Tenant Bisnis</span>
                <Building2 className="w-3.5 h-3.5" />
              </div>
              <p className="text-xl font-extrabold mt-0.5 tabular-nums">{summary.total}</p>
            </div>

            <div className="rounded-2xl bg-white/10 border border-white/15 px-3.5 py-2.5">
              <div className="flex items-center justify-between text-emerald-100/80 text-[11px]">
                <span>Akun Aktif</span>
                <UserCheck className="w-3.5 h-3.5" />
              </div>
              <p className="text-xl font-extrabold mt-0.5 tabular-nums">
                {summary.active}
                {summary.suspended > 0 && (
                  <span className="text-[11px] font-semibold text-amber-200 ml-1.5">
                    ({summary.suspended} nonaktif)
                  </span>
                )}
              </p>
            </div>

            <div className="rounded-2xl bg-white/10 border border-white/15 px-3.5 py-2.5">
              <div className="flex items-center justify-between text-emerald-100/80 text-[11px]">
                <span>Perlu Perhatian</span>
                <AlertTriangle className="w-3.5 h-3.5" />
              </div>
              <p className="text-xl font-extrabold mt-0.5 tabular-nums">{summary.attention}</p>
            </div>

            <div className="rounded-2xl bg-white/10 border border-white/15 px-3.5 py-2.5">
              <div className="flex items-center justify-between text-emerald-100/80 text-[11px]">
                <span>Jejak Aktivitas</span>
                <Activity className="w-3.5 h-3.5" />
              </div>
              <p className="text-xl font-extrabold mt-0.5 tabular-nums">
                {summary.totalActivities}
              </p>
            </div>
          </div>
        </section>

        {/* Notifikasi / Error Banner */}
        {notice && (
          <div
            className={`rounded-2xl border px-4 py-3 text-xs font-semibold flex items-center gap-2 ${
              notice.type === "success"
                ? "border-[#cfe4d7] bg-[#F5FBF7] text-[#00543A]"
                : "border-rose-200 bg-rose-50 text-rose-700"
            }`}
          >
            {notice.type === "success" && <CheckCircle2 className="w-4 h-4 shrink-0" />}
            <span>{notice.text}</span>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 font-semibold">
            {errorMsg}
          </div>
        )}

        {activeTab === "tenants" ? (
          <>
            {/* Kartu Filter & Pencarian Tenant (Soft Mint Glass) */}
            <section
              className="rounded-[24px] border border-white/90 p-4 space-y-3"
              style={MINT_GLASS_STYLE}
            >
              <div className="relative">
                <Search className="w-4 h-4 text-[#00543A]/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama bisnis, slug, kategori, telepon..."
                  className="w-full h-11 pl-10 pr-4 rounded-full bg-white border border-[#d9e2dc] text-xs font-medium text-[#172820] placeholder:text-slate-400 focus:border-[#00543A] outline-none transition-colors"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                {CONDITION_CHIPS.map((chip) => {
                  const active = conditionFilter === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setConditionFilter(chip.id)}
                      className={`min-h-[36px] px-3.5 rounded-full text-[11px] font-bold whitespace-nowrap cursor-pointer transition-all shrink-0 ${
                        active
                          ? "bg-[#00543A] text-white shadow-xs"
                          : "bg-white border border-[#d9e2dc] text-[#172820] hover:bg-[#F5FBF7]"
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>

              {categoryOptions.length > 2 && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                  {categoryOptions.map((cat) => {
                    const active = categoryFilter === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategoryFilter(cat)}
                        className={`min-h-[32px] px-3 rounded-full text-[10px] font-bold whitespace-nowrap cursor-pointer transition-all shrink-0 ${
                          active
                            ? "bg-[#172820] text-white"
                            : "bg-white/80 border border-[#d9e2dc] text-slate-600 hover:text-[#172820]"
                        }`}
                      >
                        {cat === "ALL" ? "Semua Kategori" : cat}
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Daftar Kartu Monitoring Tenant */}
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-44 rounded-[24px] bg-white border border-[#d9e2dc] animate-pulse"
                  />
                ))}
              </div>
            ) : filteredTenants.length === 0 ? (
              <div
                className="rounded-[24px] border border-white/90 p-8 text-center space-y-2"
                style={MINT_GLASS_STYLE}
              >
                <Layers className="w-8 h-8 text-[#00543A]/40 mx-auto" />
                <p className="text-xs font-semibold text-[#172820]">
                  Tidak ada tenant yang sesuai dengan filter monitoring.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredTenants.map((tenant) => {
                  const stats = tenant.invoiceStats || {
                    draft: 0,
                    activeSent: 0,
                    overdue: 0,
                    paid: 0,
                    pendingVerifications: 0,
                  };

                  return (
                    <article
                      key={tenant.id}
                      className="rounded-[24px] bg-white border border-[#d9e2dc]/90 p-4 shadow-[0_6px_20px_-8px_rgba(0,84,58,0.12)] space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h2 className="text-sm font-extrabold text-[#172820] truncate">
                              {tenant.name}
                            </h2>
                            {tenant.isPlatformAdmin && (
                              <span className="px-2 py-0.5 rounded-full bg-[#00543A] text-white text-[10px] font-bold">
                                Platform
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                            /{tenant.slug}
                            {tenant.businessType ? ` · ${tenant.businessType}` : ""}
                          </p>
                        </div>

                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                            tenant.isActive
                              ? "bg-[#F5FBF7] text-[#00543A] border-[#cfe4d7]"
                              : "bg-rose-50 text-rose-700 border-rose-200"
                          }`}
                        >
                          {tenant.isActive ? "Aktif" : "Ditangguhkan"}
                        </span>
                      </div>

                      {/* Indikator Last Activity & Peringatan Kondisi */}
                      <div className="flex items-center justify-between gap-2 text-[11px] flex-wrap">
                        <span className="inline-flex items-center gap-1 text-slate-600 font-medium">
                          <Clock className="w-3.5 h-3.5 text-[#00543A]" />
                          Aktif terakhir:{" "}
                          <strong className="text-[#172820]">
                            {formatRelativeTime(tenant.lastActivityAt, referenceNow)}
                          </strong>
                        </span>

                        <div className="flex items-center gap-1.5">
                          {stats.overdue > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-[#D95D1E] text-[10px] font-bold">
                              {stats.overdue} Overdue
                            </span>
                          )}
                          {stats.pendingVerifications > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold">
                              {stats.pendingVerifications} Bukti Pending
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Ringkasan Dokumen Non-Finansial (Jumlah Saja) */}
                      <div className="rounded-2xl bg-[#F5FBF7] border border-[#dcebe2] p-3 space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-slate-600">
                          <span className="font-semibold text-[#172820]">
                            {tenant._count.users} User · {tenant._count.clients} Klien
                          </span>
                          <span className="font-bold text-[#00543A]">
                            Total {tenant._count.invoices} Dokumen Invoice
                          </span>
                        </div>

                        <div className="grid grid-cols-4 gap-1.5 text-center">
                          <div className="rounded-xl bg-white border border-[#e3eee7] py-1.5 px-1">
                            <span className="block text-[10px] text-slate-500">Draft</span>
                            <span className="text-xs font-extrabold text-[#172820] tabular-nums">
                              {stats.draft}
                            </span>
                          </div>
                          <div className="rounded-xl bg-white border border-[#e3eee7] py-1.5 px-1">
                            <span className="block text-[10px] text-slate-500">Proses</span>
                            <span className="text-xs font-extrabold text-[#00543A] tabular-nums">
                              {stats.activeSent}
                            </span>
                          </div>
                          <div className="rounded-xl bg-white border border-[#e3eee7] py-1.5 px-1">
                            <span className="block text-[10px] text-slate-500">Overdue</span>
                            <span
                              className={`text-xs font-extrabold tabular-nums ${
                                stats.overdue > 0 ? "text-[#D95D1E]" : "text-[#172820]"
                              }`}
                            >
                              {stats.overdue}
                            </span>
                          </div>
                          <div className="rounded-xl bg-white border border-[#e3eee7] py-1.5 px-1">
                            <span className="block text-[10px] text-slate-500">Lunas</span>
                            <span className="text-xs font-extrabold text-[#00543A] tabular-nums">
                              {stats.paid}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Tombol Aksi: Detail Read-Only + Kontrol Darurat Aktif/Tangguh */}
                      <div className="flex items-center gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() => setDetailTenant(tenant)}
                          style={PRIMARY_PILL_STYLE}
                          className="flex-1 min-h-[44px] px-3.5 rounded-full text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-transform"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Detail Tenant</span>
                        </button>

                        {!tenant.isPlatformAdmin && (
                          <button
                            type="button"
                            onClick={() => setConfirmToggleTenant(tenant)}
                            className={`min-h-[44px] px-4 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                              tenant.isActive
                                ? "bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100"
                                : "bg-[#F5FBF7] border border-[#cfe4d7] text-[#00543A] hover:bg-[#e5f2ea]"
                            }`}
                          >
                            <Power className="w-3.5 h-3.5" />
                            <span>{tenant.isActive ? "Tangguhkan" : "Aktifkan"}</span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          /* TAB 2: Jejak Aktivitas Lintas Platform & Peringatan Sistem */
          <div className="space-y-4">
            {/* Panel Peringatan / Anomali Tenant */}
            <section
              className="rounded-[24px] border border-white/90 p-4 space-y-3"
              style={MINT_GLASS_STYLE}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-[#172820] flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-[#D95D1E]" />
                  <span>Tenant Perlu Perhatian</span>
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#d9e2dc] text-[11px] font-bold text-[#172820]">
                  {summary.attention} Tenant
                </span>
              </div>

              {summary.attentionList.length === 0 ? (
                <p className="text-xs text-slate-600">
                  Semua tenant bisnis berada dalam kondisi normal tanpa tunggakan dokumen atau
                  penangguhan.
                </p>
              ) : (
                <div className="space-y-2">
                  {summary.attentionList.map((tenant) => (
                    <div
                      key={tenant.id}
                      className="rounded-2xl bg-white border border-[#dcebe2] px-3.5 py-2.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-[#172820] truncate">
                          {tenant.name}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                          {!tenant.isActive ? "Akun ditangguhkan" : ""}
                          {!tenant.isActive &&
                          (tenant.invoiceStats.overdue > 0 ||
                            tenant.invoiceStats.pendingVerifications > 0)
                            ? " · "
                            : ""}
                          {tenant.invoiceStats.overdue > 0
                            ? `${tenant.invoiceStats.overdue} overdue`
                            : ""}
                          {tenant.invoiceStats.overdue > 0 &&
                          tenant.invoiceStats.pendingVerifications > 0
                            ? " · "
                            : ""}
                          {tenant.invoiceStats.pendingVerifications > 0
                            ? `${tenant.invoiceStats.pendingVerifications} bukti pending`
                            : ""}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDetailTenant(tenant)}
                        className="min-h-[36px] px-3 rounded-full bg-[#F5FBF7] border border-[#cfe4d7] text-[#00543A] text-[11px] font-bold cursor-pointer shrink-0"
                      >
                        Lihat
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Feed Jejak Aktivitas (AuditLog Non-Finansial) */}
            <section className="rounded-[24px] bg-white border border-[#d9e2dc]/90 p-4 space-y-3 shadow-[0_6px_20px_-8px_rgba(0,84,58,0.12)]">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-[#172820] flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-[#00543A]" />
                  <span>Linimasa Aktivitas Sistem</span>
                </h2>
                <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-full">
                  {[
                    { id: "ALL", label: "Semua" },
                    { id: "WARNINGS", label: "Peringatan" },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setActivityFilter(f.id)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-colors ${
                        activityFilter === f.id
                          ? "bg-[#00543A] text-white"
                          : "text-slate-600 hover:text-[#172820]"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredActivities.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">
                  Belum ada catatan aktivitas untuk filter saat ini.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {filteredActivities.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-[#F8FBF9] border border-[#e3eee7] px-3.5 py-2.5 flex items-start gap-2.5"
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${
                          item.isWarning ? "bg-[#D95D1E]" : "bg-[#00543A]"
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-[#172820] truncate">
                            {item.label}
                          </span>
                          <span className="text-[10px] text-slate-500 shrink-0">
                            {formatRelativeTime(item.createdAt, referenceNow)}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5 truncate">
                          {item.tenantName}
                          {item.invoiceNumber ? ` · Dokumen ${item.invoiceNumber}` : ""}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          {formatTimeStamp(item.createdAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      {/* Floating Glass Pill Bottom Dock */}
      <nav
        aria-label="Navigasi Monitoring Super Admin"
        className="fixed bottom-2 inset-x-0 z-40 max-w-[480px] mx-auto px-3 pointer-events-none"
      >
        <div className="pointer-events-auto h-[60px] px-2 rounded-full bg-white/40 backdrop-blur-[20px] backdrop-saturate-[190%] border border-white/75 shadow-[0_8px_30px_0_rgba(0,84,58,0.15),inset_0_1.5px_1px_0_rgba(255,255,255,0.95)] grid grid-cols-4 items-center">
          <button
            type="button"
            onClick={() => setActiveTab("tenants")}
            className="flex flex-col items-center justify-center gap-0.5 h-full cursor-pointer"
          >
            <span
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                activeTab === "tenants"
                  ? "bg-linear-to-br from-[#00875E] to-[#00543A] text-white shadow-[0_4px_12px_rgba(0,84,58,0.3)]"
                  : "text-slate-500 hover:text-[#00543A]"
              }`}
            >
              <Building2 className="w-4 h-4" />
            </span>
            <span
              className={`text-[10px] font-bold leading-none ${
                activeTab === "tenants" ? "text-[#00543A]" : "text-slate-500"
              }`}
            >
              Tenant
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("activity")}
            className="flex flex-col items-center justify-center gap-0.5 h-full cursor-pointer relative"
          >
            <span
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-all relative ${
                activeTab === "activity"
                  ? "bg-linear-to-br from-[#00875E] to-[#00543A] text-white shadow-[0_4px_12px_rgba(0,84,58,0.3)]"
                  : "text-slate-500 hover:text-[#00543A]"
              }`}
            >
              <Activity className="w-4 h-4" />
              {summary.warningEvents > 0 && activeTab !== "activity" && (
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#D95D1E] ring-2 ring-white" />
              )}
            </span>
            <span
              className={`text-[10px] font-bold leading-none ${
                activeTab === "activity" ? "text-[#00543A]" : "text-slate-500"
              }`}
            >
              Aktivitas
            </span>
          </button>

          <button
            type="button"
            onClick={loadPortalData}
            disabled={isRefreshing}
            className="flex flex-col items-center justify-center gap-0.5 h-full cursor-pointer disabled:opacity-50"
          >
            <span className="w-8 h-8 rounded-full flex items-center justify-center text-slate-600 hover:text-[#00543A]">
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
            </span>
            <span className="text-[10px] font-bold leading-none text-slate-600">
              Segarkan
            </span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="flex flex-col items-center justify-center gap-0.5 h-full cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full flex items-center justify-center text-[#D95D1E] hover:bg-orange-50">
              <LogOut className="w-4 h-4" />
            </span>
            <span className="text-[10px] font-bold leading-none text-[#D95D1E]">
              Keluar
            </span>
          </button>
        </div>
      </nav>

      {/* Bottom Sheet: Detail Monitoring Tenant (Read-Only) */}
      {detailTenant && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          onClick={() => setDetailTenant(null)}
        >
          <div
            className="w-full max-w-[480px] max-h-[85dvh] overflow-y-auto bg-white rounded-t-[28px] p-5 pb-7 space-y-4 shadow-2xl border-t border-[#d9e2dc]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-1.5 rounded-full bg-slate-200 mx-auto" />

            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-base font-extrabold text-[#172820] truncate">
                  {detailTenant.name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  /{detailTenant.slug}
                  {detailTenant.businessType ? ` · ${detailTenant.businessType}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailTenant(null)}
                aria-label="Tutup detail tenant"
                className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Info Kontak & Waktu */}
            <div className="rounded-2xl bg-[#F5FBF7] border border-[#dcebe2] p-3.5 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-[#172820]">
                <Phone className="w-3.5 h-3.5 text-[#00543A] shrink-0" />
                <span>{detailTenant.phone || "Nomor telepon belum diisi"}</span>
              </div>
              <div className="flex items-start gap-2 text-[#172820]">
                <MapPin className="w-3.5 h-3.5 text-[#00543A] shrink-0 mt-0.5" />
                <span>{detailTenant.address || "Alamat usaha belum diisi"}</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-[#dcebe2]">
                <span>Gabung {formatTanggalPendek(detailTenant.createdAt)}</span>
                <span>Aktif: {formatTimeStamp(detailTenant.lastActivityAt)}</span>
              </div>
            </div>

            {/* Rincian Dokumen Non-Finansial */}
            <div className="space-y-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#00543A]" />
                <span>Ringkasan Dokumen (Tanpa Nominal)</span>
              </h4>
              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  { label: "Total Invoice", val: detailTenant._count.invoices },
                  { label: "Klien Terdaftar", val: detailTenant._count.clients },
                  {
                    label: "Bukti Pending",
                    val: detailTenant.invoiceStats?.pendingVerifications || 0,
                  },
                  { label: "Draft", val: detailTenant.invoiceStats?.draft || 0 },
                  { label: "Overdue", val: detailTenant.invoiceStats?.overdue || 0 },
                  { label: "Lunas", val: detailTenant.invoiceStats?.paid || 0 },
                ].map((box) => (
                  <div
                    key={box.label}
                    className="rounded-2xl bg-slate-50 border border-slate-200/80 p-2.5"
                  >
                    <span className="block text-[10px] text-slate-500">{box.label}</span>
                    <span className="text-sm font-extrabold text-[#172820] tabular-nums">
                      {box.val}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Daftar Akun User Tenant */}
            <div className="space-y-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#00543A]" />
                <span>Akun Terdaftar ({detailTenant.users?.length || 0})</span>
              </h4>
              <div className="space-y-2">
                {(detailTenant.users || []).map((u) => (
                  <div
                    key={u.id}
                    className="rounded-2xl bg-white border border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#172820] truncate">{u.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{u.email}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-[#F5FBF7] border border-[#cfe4d7] text-[#00543A] text-[10px] font-bold shrink-0">
                      {u.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Sheet Konfirmasi Kontrol Darurat (Aktifkan / Tangguhkan) */}
      {confirmToggleTenant && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmToggleTenant(null)}
        >
          <div
            className="w-full max-w-[480px] bg-white rounded-t-[28px] p-5 pb-7 space-y-4 shadow-2xl border-t border-[#d9e2dc]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-1.5 rounded-full bg-slate-200 mx-auto" />

            <div className="flex items-start gap-3">
              <div
                className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                  confirmToggleTenant.isActive
                    ? "bg-rose-50 text-rose-600 border border-rose-200"
                    : "bg-[#F5FBF7] text-[#00543A] border border-[#cfe4d7]"
                }`}
              >
                <Power className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-extrabold text-[#172820]">
                  {confirmToggleTenant.isActive
                    ? "Tangguhkan Akun Tenant?"
                    : "Aktifkan Kembali Tenant?"}
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {confirmToggleTenant.isActive
                    ? `Akun "${confirmToggleTenant.name}" akan diblokir dari login dan pembuatan invoice baru sampai diaktifkan kembali.`
                    : `Akun "${confirmToggleTenant.name}" akan kembali diizinkan login dan menggunakan layanan InvoiceKu.`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmToggleTenant(null)}
                className="flex-1 min-h-[44px] rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isToggling}
                onClick={handleConfirmToggle}
                className={`flex-1 min-h-[44px] rounded-full text-white text-xs font-bold cursor-pointer disabled:opacity-50 ${
                  confirmToggleTenant.isActive
                    ? "bg-rose-600 hover:bg-rose-700"
                    : "bg-[#00543A] hover:bg-[#0D6E4E]"
                }`}
              >
                {isToggling
                  ? "Memproses..."
                  : confirmToggleTenant.isActive
                    ? "Ya, Tangguhkan"
                    : "Ya, Aktifkan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
