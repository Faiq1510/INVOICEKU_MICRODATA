"use client";

import { useState, useEffect } from "react";
import { Building2, CreditCard, Plus, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface BankItem {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  isActive: boolean;
}

export default function SettingsPage() {
  const [bizName, setBizName] = useState("");
  const [bizEmail, setBizEmail] = useState("");
  const [bizPhone, setBizPhone] = useState("+62 811-2233-4455");
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Bank Accounts state
  const [banks, setBanks] = useState<BankItem[]>([]);
  const [loadingBanks, setLoadingBanks] = useState(true);
  const [showAddBank, setShowAddBank] = useState(false);
  const [newBankName, setNewBankName] = useState("Bank Central Asia (BCA)");
  const [newAccNumber, setNewAccNumber] = useState("");
  const [newAccHolder, setNewAccHolder] = useState("");
  const [savingBank, setSavingBank] = useState(false);

  // Load user profile & bank accounts
  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          setBizName(data.user.name || "Bisnis Anda");
          setBizEmail(data.user.email || "");
          setNewAccHolder(data.user.name || "");
        }
      })
      .catch(() => {});

    fetchBanks();
  }, []);

  const fetchBanks = () => {
    fetch("/api/banks")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) {
          setBanks(data);
        }
      })
      .catch(() => setBanks([]))
      .finally(() => setLoadingBanks(false));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleAddBank = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBank(true);
    try {
      const res = await fetch("/api/banks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bankName: newBankName,
          accountNumber: newAccNumber,
          accountHolder: newAccHolder,
        }),
      });

      if (res.ok) {
        fetchBanks();
        setShowAddBank(false);
        setNewAccNumber("");
      } else {
        const err = await res.json();
        alert(err.message || "Gagal menyimpan rekening bank");
      }
    } catch {
      alert("Terjadi kesalahan jaringan");
    } finally {
      setSavingBank(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20 px-4 pt-6 animate-slide-up">
      <div>
        <h1 className="font-display font-extrabold text-2xl text-[var(--color-ink)]">
          Setelan Profil Usaha & Rekening Bank
        </h1>
        <p className="text-xs text-[var(--color-ink-faint)] mt-0.5">
          Atur identitas bisnis dan rekening tujuan transfer pembayaran invoice (SRS FR-02 & FR-03)
        </p>
      </div>

      {/* Profil Usaha */}
      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-[var(--color-border)] p-6 shadow-xs space-y-4">
        <h2 className="font-display font-bold text-base text-[var(--color-ink)] flex items-center gap-2">
          <Building2 size={16} className="text-[var(--color-brand)]" />
          Profil Usaha (Kop Tagihan)
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Nama Usaha / Bisnis"
            value={bizName}
            onChange={(e) => setBizName(e.target.value)}
            required
          />
          <Input
            label="Email Resmi Usaha"
            type="email"
            value={bizEmail}
            onChange={(e) => setBizEmail(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="No. WhatsApp / Telepon"
            value={bizPhone}
            onChange={(e) => setBizPhone(e.target.value)}
            required
          />
          <Input
            label="Format Penomoran Invoice"
            defaultValue="INV/{YYYY}/{MM}/{SEQ}"
            hint="Template standar otomatis berurut"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <Button type="submit" variant="primary" size="sm">
            {savedSuccess ? "Tersimpan!" : "Simpan Profil"}
          </Button>
        </div>
      </form>

      {/* Rekening Bank Pembayaran (SRS FR-03) */}
      <div className="bg-white rounded-2xl border border-[var(--color-border)] p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-base text-[var(--color-ink)] flex items-center gap-2">
            <CreditCard size={16} className="text-[var(--color-brand)]" />
            Daftar Rekening Bank & QRIS
          </h2>
          <Button variant="secondary" size="sm" onClick={() => setShowAddBank(true)}>
            <Plus size={14} />
            Tambah Rekening
          </Button>
        </div>

        {loadingBanks ? (
          <div className="py-6 text-center text-xs text-[var(--color-ink-faint)] flex items-center justify-center gap-2">
            <Loader2 className="animate-spin" size={15} />
            <span>Memuat rekening bank...</span>
          </div>
        ) : banks.length === 0 ? (
          <div className="p-8 text-center bg-[var(--color-surface-raised)] rounded-2xl border border-[var(--color-border)] space-y-2">
            <p className="text-xs text-[var(--color-ink-faint)]">
              Belum ada rekening bank yang didaftarkan untuk bisnis ini.
            </p>
            <Button variant="outline" size="sm" onClick={() => setShowAddBank(true)}>
              <Plus size={13} />
              Daftarkan Rekening Pertama
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {banks.map((b, idx) => (
              <div
                key={b.id}
                className="p-4 bg-[var(--color-surface-raised)] rounded-2xl border border-[var(--color-border)] flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-bold text-[var(--color-brand-dark)]">
                    {b.bankName}
                  </p>
                  <p className="font-mono font-extrabold text-base text-[var(--color-ink)] mt-0.5">
                    {b.accountNumber}
                  </p>
                  <p className="text-xs text-[var(--color-ink-faint)]">
                    a.n. {b.accountHolder}
                  </p>
                </div>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded-full">
                  {idx === 0 ? "Utama (Aktif)" : "Aktif"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Tambah Rekening */}
      {showAddBank && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-xl animate-slide-up">
            <h3 className="font-display font-bold text-base text-[var(--color-ink)]">
              Tambah Rekening Pembayaran
            </h3>
            <form onSubmit={handleAddBank} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[var(--color-ink-muted)] mb-1 block">
                  Nama Bank / Saluran
                </label>
                <select
                  value={newBankName}
                  onChange={(e) => setNewBankName(e.target.value)}
                  className="w-full h-11 px-3 bg-[var(--color-surface-raised)] border border-[var(--color-border)] rounded-xl text-xs outline-none"
                >
                  <option value="Bank Central Asia (BCA)">Bank Central Asia (BCA)</option>
                  <option value="Bank Mandiri">Bank Mandiri</option>
                  <option value="Bank Rakyat Indonesia (BRI)">Bank Rakyat Indonesia (BRI)</option>
                  <option value="Bank Negara Indonesia (BNI)">Bank Negara Indonesia (BNI)</option>
                  <option value="Bank Syariah Indonesia (BSI)">Bank Syariah Indonesia (BSI)</option>
                  <option value="Bank Jago">Bank Jago</option>
                  <option value="QRIS Statis All Payment">QRIS Statis All Payment</option>
                </select>
              </div>

              <Input
                label="Nomor Rekening"
                placeholder="Cth: 8410294821"
                value={newAccNumber}
                onChange={(e) => setNewAccNumber(e.target.value)}
                required
              />

              <Input
                label="Atas Nama (Pemilik Rekening)"
                placeholder="Cth: PT Solusi Kreatif"
                value={newAccHolder}
                onChange={(e) => setNewAccHolder(e.target.value)}
                required
              />

              <div className="flex gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  fullWidth
                  onClick={() => setShowAddBank(false)}
                >
                  Batal
                </Button>
                <Button type="submit" variant="primary" fullWidth loading={savingBank}>
                  Simpan
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Logout / Keluar Akun */}
      <div className="bg-white rounded-2xl border border-[var(--color-border)] p-6 shadow-xs flex items-center justify-between">
        <div>
          <h3 className="font-display font-bold text-sm text-[var(--color-ink)]">
            Sesi Akun Pengguna
          </h3>
          <p className="text-xs text-[var(--color-ink-faint)]">
            Keluar dari sistem InvoiceKu di perangkat ini
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="text-red-600 border-red-200 hover:bg-red-50"
          onClick={async () => {
            await fetch("/api/auth/logout", { method: "POST" });
            window.location.href = "/login";
          }}
        >
          Keluar
        </Button>
      </div>
    </div>
  );
}
