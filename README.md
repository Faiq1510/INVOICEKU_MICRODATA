# InvoiceKu — Sistem Invoice Multi-Tenant (SaaS)

Platform penagihan invoice mandiri multi-tenant berbasis web yang dirancang khusus untuk memenuhi kebutuhan Freelancer, Digital Agency, UMKM, Kontraktor, Supplier, dan Konsultan di Indonesia. Mengadopsi filosofi antarmuka **Fluid Responsive Mobile-First ala Kitabisa.com** yang nyaman digunakan dengan satu tangan di layar ponsel (PWA) dan bertransformasi leluasa pada layar laptop/desktop.

---

## 🛠️ Spesifikasi Teknologi (Tech Stack)

Berdasarkan dokumen resmi **Software Requirements Specification (SRS) Versi 2.0 (IEEE Std 29148-2018)**:

- **Frontend & App Framework:** [Next.js](https://nextjs.org/) 16 (App Router, React 19, TypeScript, Tailwind CSS v4, PWA).
- **Backend & Server Engine:** Next.js Route Handlers & Server Actions (Node.js) — *100% Full-Stack terpadu*.
- **Database Engine:** PostgreSQL 16 dengan isolasi ketat `tenantId` dan presisi mata uang desimal mutlak `NUMERIC(15, 2)` (Prisma 6 LTS).
- **Object Storage:** [MinIO](https://min.io/) (S3-Compatible) untuk bukti transfer foto dan berkas PDF via **Presigned PUT & GET URLs**.
- **Autentikasi & Keamanan:** Enkripsi password `bcryptjs`, sesi cookie HTTP-Only JWT (`jose`), dan proteksi Middleware.
- **Email Service:** Nodemailer dengan integrasi Gmail SMTP (Google App Password) & mode fallback simulasi pengembang.
- **Kontainerisasi:** Podman / Docker (PostgreSQL & MinIO).

---

## 🚀 6 Siklus Hidup Tagihan (Invoice Lifecycle)

InvoiceKu mengimplementasikan 6 siklus penagihan terintegrasi penuh:

1. **CREATE (Buat Tagihan Adaptif):**
   - **Mode Jasa (Service):** Tarif per jam/hari/paket, kolom diskon disembunyikan otomatis.
   - **Mode Produk Fisik:** Kuantitas, satuan (pcs, box, kg), harga satuan, dan diskon per item (%).
   - **Mode Proyek / Termin:** Kalkulasi nilai kontrak, uang muka (DP), termin bertahap, dan perhitungan sisa kontrak otomatis.
   - **Dynamic Tax Toggle:** Fitur tombol pajak (PPN 11%, PPN 12%, PPh 23 2%, atau Non-PKP / Freelancer Rp 0).
2. **SEND (Kirim Tagihan Resmi):**
   - **Kirim WhatsApp:** Integrasi URL Scheme `wa.me` langsung ke nomor WhatsApp klien dengan template pesan tagihan resmi.
   - **Kirim Email Resmi:** Pengiriman email HTML responsif langsung ke inbox klien melalui Gmail SMTP.
   - **Salin Tautan Publik:** Tautan unik mandiri (`/i/[token]`) yang dapat dibagikan langsung tanpa perlu login.
3. **TRACK (Lacak Status Real-Time):**
   - Status otomatis bergeser: `DRAFT` ➔ `SENT` ➔ `VIEWED` (saat klien membuka link) ➔ `PENDING_VERIFICATION` (saat klien lapor bayar) ➔ `PAID` / `PARTIAL` / `OVERDUE`.
   - Linimasa jejak audit (*Audit Trail*) mencatat riwayat interaksi tagihan.
4. **COLLECT (Portal Klien Mandiri & MinIO):**
   - Klien membuka portal `/i/[token]` tanpa registrasi.
   - Klien dapat menyalin nomor rekening transfer / scan QRIS statis.
   - Klien mengunggah foto bukti bayar langsung ke bucket `invoiceku` di MinIO via **Presigned PUT URL**.
5. **RECONCILE (Rekonsiliasi & Verifikasi Pembayaran):**
   - Pemilik usaha memeriksa antrean bukti transfer di menu `/dashboard/payments`.
   - Tombol **"Lihat Bukti Foto (MinIO)"** memuat **Presigned GET URL** untuk menampilkan bukti asli dari MinIO.
   - Tindakan persetujuan: **Setujui Lunas (PAID)**, **Setujui Sebagian (PARTIAL)**, atau **Tolak Bukti (REJECTED)** disertai alasan penolakan.
6. **REPORT (Laporan & Statistik Finansial):**
   - Dasbor menyajikan ringkasan real-time: Total Invoice Aktif, Total Piutang Berjalan (AR), Pendapatan Riil Terverifikasi, dan Jumlah Pelanggan dengan isolasi multi-tenant yang aman.

---

## 📁 Struktur Direktori Proyek

Proyek ini menerapkan **Modular Layered Architecture**:

```text
INVOICEKU_MICRODATA/
├── prisma/
│   ├── schema.prisma             # Skema Database PostgreSQL (Tenant, User, BankAccount, Client, Invoice, InvoiceItem, Payment)
│   └── seed.js                   # Seeder data awal & admin test account
│
├── public/                       # Aset statis & manifest PWA
│   ├── icon.svg
│   └── manifest.json
│
├── src/
│   ├── app/                      # Next.js App Router
│   │   ├── (auth)/               # Halaman Login & Registrasi
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── (dashboard)/          # Area Dasbor Pemilik Usaha
│   │   │   ├── dashboard/
│   │   │   │   ├── clients/      # Master data pelanggan
│   │   │   │   ├── invoices/     # Daftar & pembuatan invoice
│   │   │   │   │   ├── [id]/     # Detail, WhatsApp, & Kirim Email
│   │   │   │   │   └── new/      # Form invoice adaptif (Jasa/Produk/Termin)
│   │   │   │   ├── payments/     # Antrean rekonsiliasi & preview MinIO
│   │   │   │   └── settings/     # Profil usaha & rekening bank / QRIS
│   │   │   └── layout.tsx
│   │   ├── api/                  # Route Handlers (Backend API)
│   │   │   ├── auth/             # Login, register, logout, me
│   │   │   ├── banks/            # Kelola rekening bank tenant
│   │   │   ├── clients/          # Kelola pelanggan tenant
│   │   │   ├── files/view-url/   # MinIO Presigned GET URL
│   │   │   ├── invoices/         # List, create, detail, status, send-email
│   │   │   ├── payments/         # Pending queue & reconcile
│   │   │   ├── public/           # Endpoint publik portal klien (tanpa auth)
│   │   │   ├── stats/            # Statistik finansial dasbor
│   │   │   └── upload/proof-url/ # MinIO Presigned PUT URL
│   │   ├── i/[token]/            # Portal Publik Tagihan Klien (Tanpa Login)
│   │   ├── globals.css           # Design tokens & styling Kitabisa-style
│   │   └── page.tsx              # Landing page resmi
│   │
│   ├── components/               # Komponen antarmuka (UI Components)
│   │   ├── layouts/              # Sidebar (Desktop) & BottomNav (Mobile)
│   │   └── ui/                   # Button, Input, Badge, Select
│   │
│   ├── lib/                      # Utilitas aplikasi
│   │   ├── auth.ts               # JWT Session handler (jose)
│   │   ├── format.ts             # Format Rupiah, penomoran invoice, tanggal
│   │   └── api.ts                # Client API fetcher
│   │
│   ├── middleware.ts             # Proteksi rute dasbor & tenant injection
│   │
│   └── server/                   # Layanan backend & database
│       ├── db/prisma.ts          # Prisma Client singleton
│       └── services/
│           ├── email.ts          # Layanan email Nodemailer (HTML template)
│           └── minio.ts          # Layanan MinIO S3 (Presigned URLs)
│
├── docker-compose.yml            # Layanan kontainer PostgreSQL & MinIO
├── .env.example                  # Template variabel lingkungan
└── package.json
```

---

## ⚡ Panduan Instalasi & Menjalankan Lokal

### 1. Prasyarat
- **Node.js:** Versi >= 20.x (disarankan v22 LTS)
- **Podman** atau **Docker**
- **Git**

### 2. Kloning & Pengaturan Dependensi
```bash
git clone https://github.com/Faiq1510/INVOICEKU_MICRODATA.git
cd INVOICEKU_MICRODATA
npm install
```

### 3. Konfigurasi Variabel Lingkungan (`.env`)
Salin berkas `.env.example` menjadi `.env`:
```bash
cp .env.example .env
```
Sesuaikan konfigurasi di dalam `.env`:
```env
# Database PostgreSQL
DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5432/invoiceku?schema=public"

# URL Aplikasi
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# MinIO Object Storage
MINIO_ENDPOINT="127.0.0.1"
MINIO_PORT="9000"
MINIO_USE_SSL="false"
MINIO_ACCESS_KEY="minioadmin"
MINIO_SECRET_KEY="minioadmin"
MINIO_BUCKET_NAME="invoiceku"

# JWT Secret
JWT_SECRET="kunci-rahasia-jwt-produksi-invoiceku-2026"

# SMTP Email (Gmail App Password)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="email_anda@gmail.com"
SMTP_PASS="sandi_aplikasi_16_karakter"
SMTP_FROM="InvoiceKu <email_anda@gmail.com>"
```

Jika PostgreSQL berjalan di Podman Machine melalui WSL dan koneksi ke `localhost` atau `127.0.0.1` menghasilkan `P1001`, coba gunakan IPv6 loopback pada URL:

```env
DATABASE_URL="postgresql://postgres:password_anda@[::1]:5432/invoiceku_db?schema=public"
```

Ganti username dan password dengan kredensial PostgreSQL Anda.

---

### 4. Menjalankan Layanan Kontainer (PostgreSQL & MinIO)

Gunakan Podman atau Docker Compose:
```bash
# Menjalankan kontainer
podman compose up -d
# atau
docker compose up -d
```
Pastikan port berikut aktif:
- **PostgreSQL:** `5432`
- **MinIO API:** `9000`
- **MinIO Console:** `9001` (Akses via browser di `http://127.0.0.1:9001`, user/pass: `minioadmin` / `minioadmin`)

---

### 5. Setup Database, Migrasi & Seeding

Setelah `.env` disesuaikan, jalankan:

```bash
# Generate Prisma Client
npx prisma generate

# Sinkronisasi skema atau jalankan migrasi development
npx prisma migrate dev --name init_db
# atau push skema langsung:
npx prisma db push

# Periksa status migrasi
npx prisma migrate status

# Seed data awal
node prisma/seed.js
```
*Akun bawaan seeder:*
- **Email:** `admin@microdata.id`
- **Password:** `password123`

Setiap perubahan berikutnya pada `prisma/schema.prisma` dibuat sebagai migrasi baru dengan nama yang deskriptif, misalnya `npx prisma migrate dev --name nama_perubahan`. Simpan folder migrasi yang dihasilkan di `prisma/migrations/` ke version control. Untuk menerapkan migrasi yang sudah dibuat di production, gunakan `npx prisma migrate deploy`—jangan gunakan `migrate reset` pada database yang berisi data.

---

### 6. Menjalankan Server Pengembangan (Development)
```bash
npm run dev
```
Buka browser di **[http://localhost:3000](http://localhost:3000)**.

---

## 🔒 Keamanan & Isolasi Multi-Tenant

Setiap request ke route handler dasbor diverifikasi secara ketat melalui cookie sesi JWT (`ik_session`). Database query Prisma secara mutlak menyertakan filter `{ where: { tenantId } }` sehingga tidak ada kebocoran data antar pemilik usaha. Seluruh nilai finansial menggunakan tipe data `Decimal` / `NUMERIC(15, 2)` untuk menghindari galat pembulatan floating point pada transaksi keuangan.

---

## 📜 Lisensi & Pengembang

Dikembangkan oleh **Tim Pengembang InvoiceKu** di bawah naungan **PT Microdata Indonesia** sesuai spesifikasi resmi SRS v2.0.
