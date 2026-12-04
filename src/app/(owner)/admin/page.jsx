// src/app/(owner)/admin/page.jsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Power, Shield } from "lucide-react";
import { AdminApi } from "@/lib/api";
import { formatTanggalPendek } from "@/lib/format";

export default function SuperAdminTenantsPage() {
  const [tenants, setTenants] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let active = true;
    AdminApi.listTenants()
      .then((data) => {
        if (active) {
          setTenants(Array.isArray(data) ? data : []);
          setErrorMsg(null);
        }
      })
      .catch((err) => {
        if (active) {
          setErrorMsg(
            err instanceof Error ? err.message : "Akses khusus Super Admin.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleToggle(tenant) {
    setBusyId(tenant.id);
    try {
      const updated = await AdminApi.toggleTenant(tenant.id, !tenant.isActive);
      setTenants((prev) =>
        prev.map((item) =>
          item.id === tenant.id ? { ...item, isActive: updated.isActive } : item,
        ),
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal mengubah status.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="flex flex-col w-full gap-4 pb-6">
      <section className="-mx-4 -mt-3 rounded-b-[24px] bg-[#0a2540] px-4 pt-2 pb-5 text-white space-y-2">
        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className="w-8 h-8 rounded-full bg-white/12 flex items-center justify-center text-white hover:bg-white/20"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-[17px] font-semibold text-white flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-[#00AEF0]" />
              <span>Manajemen Tenant (Super Admin)</span>
            </h1>
            <p className="text-[11px] text-sky-100/75">
              Monitoring status aktif tenant tanpa membuka data keuangan bisnis
            </p>
          </div>
        </div>
      </section>

      {errorMsg && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 font-medium">
          {errorMsg}
        </div>
      )}

      {isLoading ? (
        <div className="h-32 rounded-2xl bg-white border border-slate-200/70 animate-pulse" />
      ) : (
        <div className="space-y-2.5">
          {tenants.map((tenant) => (
            <div
              key={tenant.id}
              className="rounded-2xl bg-white border border-slate-200/70 p-4 shadow-xs space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-[#111C2D]">{tenant.name}</h2>
                  <p className="text-[11px] text-slate-500">
                    /{tenant.slug}
                    {tenant.businessType ? ` · ${tenant.businessType}` : ""} · Gabung{" "}
                    {formatTanggalPendek(tenant.createdAt)}
                  </p>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    tenant.isActive
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-rose-50 text-rose-700 border border-rose-200"
                  }`}
                >
                  {tenant.isActive ? "Aktif" : "Ditangguhkan"}
                </span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                <span className="text-slate-500">
                  {tenant._count.users} User · {tenant._count.clients} Klien ·{" "}
                  {tenant._count.invoices} Invoice
                </span>
                <button
                  type="button"
                  disabled={busyId === tenant.id}
                  onClick={() => handleToggle(tenant)}
                  className={`h-8 px-3 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50 ${
                    tenant.isActive
                      ? "bg-rose-50 text-rose-700 hover:bg-rose-100"
                      : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                  }`}
                >
                  <Power className="w-3 h-3" />
                  <span>{tenant.isActive ? "Tangguhkan" : "Aktifkan"}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
