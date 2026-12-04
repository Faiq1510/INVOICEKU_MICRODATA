// src/app/(owner)/settings/page.jsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronRight,
  Landmark,
  LogOut,
  Save,
  Shield,
  Trash2,
} from "lucide-react";
import { AuthApi, CatalogApi, SettingsApi } from "@/lib/api";
import { formatRupiah } from "@/lib/format";

const BUSINESS_TYPES = [
  "Freelancer",
  "Digital Agency",
  "UMKM",
  "Kontraktor",
  "Supplier",
  "Konsultan",
];

const LABEL_CLASS =
  "block text-[11px] font-bold text-slate-700 uppercase tracking-wider";
const INPUT_CLASS =
  "w-full min-h-[44px] px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#00AEF0] focus:ring-2 focus:ring-[#00AEF0]/20 font-medium transition-all";

export default function SettingsPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    ownerName: "",
    businessType: "",
    address: "",
    phone: "",
    invoicePrefix: "INV",
    logoUrl: "",
  });
  const [role, setRole] = useState("OWNER");
  const [email, setEmail] = useState("");
  const [catalog, setCatalog] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      SettingsApi.get(),
      CatalogApi.list().catch(() => []),
    ])
      .then(([settings, catalogList]) => {
        if (!active) return;
        setForm({
          name: settings.name || "",
          ownerName: settings.ownerName || "",
          businessType: settings.businessType || "",
          address: settings.address || "",
          phone: settings.phone || "",
          invoicePrefix: settings.invoicePrefix || "INV",
          logoUrl: settings.logoUrl || "",
        });
        setRole(settings.role || "OWNER");
        setEmail(settings.email || "");
        setCatalog(Array.isArray(catalogList) ? catalogList : []);
      })
      .catch((err) => {
        if (active) {
          setNotice({
            type: "error",
            text: err instanceof Error ? err.message : "Gagal memuat profil usaha.",
          });
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setIsSaving(true);
    setNotice(null);
    try {
      const updated = await SettingsApi.update({
        name: form.name.trim(),
        ownerName: form.ownerName.trim() || undefined,
        businessType: form.businessType.trim() || null,
        address: form.address.trim() || null,
        phone: form.phone.trim() || null,
        invoicePrefix: form.invoicePrefix.trim() || "INV",
        logoUrl: form.logoUrl.trim() || null,
      });
      setForm((prev) => ({
        ...prev,
        invoicePrefix: updated.invoicePrefix || prev.invoicePrefix,
      }));
      setNotice({
        type: "success",
        text: "Profil usaha dan format penomoran invoice berhasil disimpan.",
      });
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menyimpan perubahan.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteCatalog(id) {
    try {
      await CatalogApi.remove(id);
      setCatalog((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menghapus item katalog.",
      });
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

  return (
    <div className="flex flex-col w-full gap-4 pb-6">
      <section className="-mx-4 -mt-3 rounded-b-[24px] bg-[#0a2540] px-4 pt-2 pb-5 text-white space-y-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center">
            <Building2 className="w-4 h-4 text-[#00AEF0]" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[17px] font-semibold tracking-tight text-white">
              Pengaturan Bisnis
            </h1>
            <p className="text-[11px] text-sky-100/75 truncate">
              {email || "Atur identitas usaha, format invoice, & rekening"}
            </p>
          </div>
        </div>
      </section>

      {notice && (
        <div
          className={`rounded-2xl border px-3.5 py-2.5 text-xs font-medium flex items-center gap-2 ${
            notice.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {notice.type === "success" && <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{notice.text}</span>
        </div>
      )}

      {/* Tautan Cepat Rekening & Admin */}
      <div className="space-y-2">
        <Link
          href="/settings/bank"
          className="rounded-2xl bg-white border border-slate-200/70 p-3.5 shadow-[0_4px_20px_rgba(0,101,141,0.04)] flex items-center justify-between hover:border-[#00AEF0] transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-sky-50 text-[#00658D] flex items-center justify-center">
              <Landmark className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#111C2D]">Rekening Bank &amp; QRIS</p>
              <p className="text-[11px] text-slate-500">
                Kelola rekening pembayaran manual pada invoice
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </Link>

        {role === "SUPER_ADMIN" && (
          <Link
            href="/admin"
            className="rounded-2xl bg-white border border-slate-200/70 p-3.5 shadow-[0_4px_20px_rgba(0,101,141,0.04)] flex items-center justify-between hover:border-[#00AEF0] transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                <Shield className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#111C2D]">Panel Super Admin</p>
                <p className="text-[11px] text-slate-500">
                  Pantau tenant terdaftar dan status keaktifan akun
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </Link>
        )}
      </div>

      {/* Form Profil Usaha (FR-02) */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white border border-slate-200/70 p-4 shadow-[0_4px_20px_rgba(0,101,141,0.05)] space-y-3.5"
      >
        <h2 className="text-sm font-bold text-[#111C2D]">
          Profil Usaha (Kop Invoice &amp; PDF)
        </h2>

        {isLoading ? (
          <div className="h-40 rounded-xl bg-slate-50 animate-pulse" />
        ) : (
          <>
            <div className="space-y-1.5">
              <label className={LABEL_CLASS} htmlFor="biz-name">
                Nama Usaha / Perusahaan *
              </label>
              <input
                id="biz-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                <label className={LABEL_CLASS} htmlFor="owner-name">
                  Nama Pemilik
                </label>
                <input
                  id="owner-name"
                  type="text"
                  value={form.ownerName}
                  onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                  className={`${INPUT_CLASS} text-xs`}
                />
              </div>

              <div className="space-y-1.5">
                <label className={LABEL_CLASS} htmlFor="biz-type">
                  Jenis Usaha
                </label>
                <select
                  id="biz-type"
                  value={form.businessType}
                  onChange={(e) => setForm({ ...form, businessType: e.target.value })}
                  className={`${INPUT_CLASS} text-xs cursor-pointer`}
                >
                  <option value="">Pilih jenis usaha</option>
                  {BUSINESS_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                <label className={LABEL_CLASS} htmlFor="biz-phone">
                  Telepon / WhatsApp
                </label>
                <input
                  id="biz-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+62 811..."
                  className={`${INPUT_CLASS} text-xs`}
                />
              </div>

              <div className="space-y-1.5">
                <label className={LABEL_CLASS} htmlFor="inv-prefix">
                  Prefix Nomor Invoice
                </label>
                <input
                  id="inv-prefix"
                  type="text"
                  required
                  value={form.invoicePrefix}
                  onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value.toUpperCase() })}
                  placeholder="INV"
                  className={`${INPUT_CLASS} text-xs font-mono uppercase`}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className={LABEL_CLASS} htmlFor="biz-address">
                Alamat Lengkap Usaha
              </label>
              <textarea
                id="biz-address"
                rows={2}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Jl. Merdeka No. 10, Bandung"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#00AEF0]"
              />
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full h-11 rounded-xl bg-gradient-to-r from-[#00AEF0] to-[#00658D] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? "Menyimpan..." : "Simpan Profil Usaha"}</span>
            </button>
          </>
        )}
      </form>

      {/* Katalog Item Tersimpan (FR-06) */}
      <section className="rounded-2xl bg-white border border-slate-200/70 p-4 shadow-[0_4px_20px_rgba(0,101,141,0.05)] space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#00658D]" />
          <h2 className="text-sm font-bold text-[#111C2D]">
            Katalog Item Tersimpan ({catalog.length})
          </h2>
        </div>

        {catalog.length === 0 ? (
          <p className="text-xs text-slate-500">
            Belum ada item katalog. Gunakan tombol ikon simpan pada form Buat Invoice untuk menambahkan item ke katalog.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {catalog.map((item) => (
              <div
                key={item.id}
                className="py-2.5 flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-bold text-[#111C2D] truncate">{item.title}</p>
                  <p className="text-[11px] text-slate-500">
                    {formatRupiah(item.unitPrice)} / {item.unit}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteCatalog(item.id)}
                  className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer shrink-0"
                  title="Hapus item katalog"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Logout */}
      <div className="rounded-2xl bg-white border border-slate-200/70 p-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-[#111C2D]">Sesi Akun Aktif</p>
          <p className="text-[11px] text-slate-500">Keluar dari perangkat ini dengan aman</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="h-9 px-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );
}
