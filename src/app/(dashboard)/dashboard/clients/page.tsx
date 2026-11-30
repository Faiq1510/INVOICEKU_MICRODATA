"use client";

import { useState, useEffect } from "react";
import { Plus, Users, Search, Phone, Mail, Building } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface ClientItem {
  id: string;
  name: string;
  companyName: string;
  email: string;
  phone: string;
  address: string;
  totalInvoices: number;
}

export default function ClientsPage() {
  const [clients, setClients] = useState<ClientItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchClients = () => {
    fetch("/api/clients")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) {
          setClients(
            data.map((c: any) => ({
              id: c.id,
              name: c.name,
              companyName: c.companyName || "",
              email: c.email,
              phone: c.phone,
              address: c.address || "",
              totalInvoices: c._count?.invoices ?? 0,
            }))
          );
        } else {
          setClients([]);
        }
      })
      .catch(() => setClients([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          companyName: company || null,
          email,
          phone,
          address,
        }),
      });

      if (res.ok) {
        fetchClients();
        setShowAddModal(false);
        setName("");
        setCompany("");
        setEmail("");
        setPhone("");
        setAddress("");
      } else {
        const err = await res.json();
        alert(err.message || "Gagal menambah klien");
      }
    } catch {
      alert("Terjadi kesalahan jaringan");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredClients = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 px-4 pt-6 animate-slide-up">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-2xl text-[var(--color-ink)]">
            Master Data Pelanggan
          </h1>
          <p className="text-xs text-[var(--color-ink-faint)] mt-0.5">
            Kelola kontak klien tetap untuk pembuatan invoice instan (SRS FR-05)
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setShowAddModal(true)}>
          <Plus size={15} />
          Tambah Klien
        </Button>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 h-11 px-4 bg-white border border-[var(--color-border)] rounded-full focus-within:ring-2 focus-within:ring-[var(--color-brand)] focus-within:border-[var(--color-brand)] transition-all">
        <Search size={16} className="text-[var(--color-ink-faint)]" />
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari nama, perusahaan, atau email klien…"
          className="flex-1 bg-transparent text-sm text-[var(--color-ink)] outline-none"
        />
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-[var(--color-ink-faint)]">
          Memuat daftar klien...
        </div>
      ) : filteredClients.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[var(--color-border)] space-y-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#e6f7fd] border border-[#b8e8f8] flex items-center justify-center text-[#00aeef]">
            <Users size={24} />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-[var(--color-ink)]">
              Belum Ada Klien
            </h3>
            <p className="text-xs text-[var(--color-ink-faint)] mt-1 max-w-sm mx-auto">
              Daftarkan pelanggan atau klien Anda untuk memudahkan pengiriman tagihan berikutnya.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={() => setShowAddModal(true)}>
            <Plus size={15} />
            Tambah Klien Sekarang
          </Button>
        </div>
      ) : (
        /* Grid of clients */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredClients.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-2xl border border-[var(--color-border)] p-5 shadow-xs space-y-3 hover:border-[var(--color-brand)] transition-colors"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-display font-bold text-base text-[var(--color-ink)]">
                    {c.companyName || c.name}
                  </h3>
                  {c.companyName && (
                    <p className="text-xs text-[var(--color-ink-muted)]">Kontak: {c.name}</p>
                  )}
                </div>
                <span className="text-[10px] bg-[var(--color-brand-light)] text-[var(--color-brand)] font-semibold px-2 py-0.5 rounded-full">
                  {c.totalInvoices} Invoice
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-[var(--color-ink-muted)] pt-1">
                <div className="flex items-center gap-2">
                  <Phone size={13} className="text-[var(--color-ink-faint)] shrink-0" />
                  <span>+{c.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail size={13} className="text-[var(--color-ink-faint)] shrink-0" />
                  <span>{c.email}</span>
                </div>
                {c.address && (
                  <div className="flex items-center gap-2">
                    <Building size={13} className="text-[var(--color-ink-faint)] shrink-0" />
                    <span className="truncate">{c.address}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Tambah Klien */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-xl animate-slide-up">
            <h3 className="font-display font-bold text-base text-[var(--color-ink)]">
              Tambah Klien Baru
            </h3>
            <form onSubmit={handleAddClient} className="space-y-3">
              <Input
                label="Nama Kontak Utama"
                placeholder="Cth: Budi Pratama"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                label="Nama Perusahaan (Opsional)"
                placeholder="Cth: PT Solusi Kreatif"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-2">
                <Input
                  label="Email"
                  type="email"
                  placeholder="budi@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Input
                  label="WhatsApp / Telepon"
                  placeholder="08123456789"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
              <Input
                label="Alamat Lengkap"
                placeholder="Kota / Alamat Bisnis"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />

              <div className="flex gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  fullWidth
                  onClick={() => setShowAddModal(false)}
                >
                  Batal
                </Button>
                <Button type="submit" variant="primary" fullWidth loading={isSubmitting}>
                  Simpan Klien
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
