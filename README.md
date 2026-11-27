# InvoiceKu — Sistem Invoice Multi-Tenant (SaaS)

Platform penagihan invoice mandiri multi-tenant berbasis web yang dirancang khusus untuk memenuhi kebutuhan Freelancer, Digital Agency, UMKM, Kontraktor, Supplier, dan Konsultan di Indonesia. 

Mengadopsi filosofi antarmuka **Fluid Responsive Mobile-First ala Kitabisa.com** yang nyaman digunakan dengan satu tangan di layar ponsel (PWA) dan bertransformasi leluasa pada layar laptop/desktop.

---

## 🛠️ Spesifikasi Teknologi (Tech Stack)

Berdasarkan dokumen resmi **Software Requirements Specification (SRS) Versi 2.0**:

- **Frontend & App Engine:** [Next.js](https://nextjs.org/) (App Router, React 19, TypeScript, Tailwind CSS v4).
- **Mobile Experience:** Progressive Web App (PWA) dengan integrasi Service Worker & Web Manifest.
- **Backend Architecture:** Next.js Server Actions & Route Handlers (Modular Full-Stack dalam satu repositori).
- **Database Engine:** PostgreSQL dengan presisi finansial `NUMERIC(15, 2)` melalui [Prisma ORM](https://www.prisma.io/) (v6 LTS).
- **Object Storage:** [MinIO](https://min.io/) (S3-Compatible) untuk penyimpanan foto bukti transfer dan berkas PDF invoice via *Presigned URL*.
- **AI Agent Guidelines:** `.agents/skills/` (Ponytail, Anti-Slop Design, Web Design Guidelines, Caveman).

---

## 📁 Struktur Direktori Proyek

Proyek ini menerapkan **Modular Layered Architecture** untuk memisahkan area kerja tim secara tegas:

```
invoiceku/
├── .agents/
│   └── skills/                   # 🤖 Aturan kerja & standarisasi AI Agent
│       ├── ponytail/             # Pragmatic dev (anti over-engineering, YAGNI)
│       ├── anti-slop-design/     # Standar UI unik, anti-generik AI
│       ├── web-design-guidelines/# Audit aksesibilitas & UX Vercel
│       └── caveman/              # Mode respon padat & token-efficient
│
├── prisma/
│   └── schema.prisma             # 🗄️ Skema Database PostgreSQL (6 Model Resmi SRS)
│
├── public/                       # 🌐 Aset statis & ikon PWA
│
├── src/
│   ├── app/                      # 🛣️ Routing Halaman & Endpoint API
│   │   ├── (auth)/               # Login & Registrasi Tenant
│   │   ├── (dashboard)/          # Dashboard Pemilik Usaha
│   │   ├── i/[token]/            # Portal Publik Tagihan Klien (Tanpa Login)
│   │   ├── layout.tsx            # Root Layout (Shell Frame)
│   │   └── page.tsx              # Halaman Depan
│   │
│   ├── components/               # 🎨 [AREA FRONTEND]: Potongan Komponen UI Reusable
│   │   ├── forms/                # Form Adaptif (Jasa, Produk, Proyek/Termin)
│   │   ├── layouts/              # Bottom Nav (Mobile) & Sidebar (Desktop)
│   │   └── ui/                   # Komponen atomik (Button, Card, Modal, Input)
│   │
│   ├── server/                   # ⚙️ [AREA BACKEND]: Logika Server Terisolasi
│   │   ├── actions/              # Next.js Server Actions (Mutasi data)
│   │   ├── db/
│   │   │   └── prisma.ts         # Singleton Client PostgreSQL
│   │   └── services/
│   │       └── minio.ts          # Integrasi Storage & Presigned URL
│   │
│   └── lib/                      # 🧰 [SHARED]: Helper bersama (formatRupiah, tanggal)
│
├── .env                          # 🔑 Kredensial Database & MinIO (Private)
├── AGENTS.md                     # 📜 Instruksi direktif wajib bagi semua AI Agent
└── package.json                  # 📦 Dependensi Proyek
```

---

## 🚀 Panduan Inisiasi & Instalasi dari Awal (Step-by-Step)

Jika Anda baru melakukan *clone* atau menyiapkan proyek ini di komputer baru, ikuti tahapan berikut:

### 1. Prasyarat Sistem
- **Node.js:** Versi 20.x atau lebih baru (disarankan Node.js 22 LTS / 24).
- **Basis Data:** PostgreSQL (versi 15 atau lebih baru).
- **Object Storage:** MinIO Server berjalan lokal atau di server jaringan.

---

### 2. Tahap Inisiasi Proyek & Instalasi Dependensi

Jika menginisiasi dari awal menggunakan Next.js:

```bash
# 1. Masuk ke direktori kerja
cd "d:\BELAJAR\PROJEK-2\invoiceku"

# 2. Instal seluruh dependensi proyek yang ada di package.json
npm install
```

**Daftar paket dependensi utama yang dipasang:**
- Dependensi Aplikasi:
  ```bash
  npm install @prisma/client@^6 minio zod lucide-react
  ```
- Dependensi Pengembangan (*Dev Dependencies*):
  ```bash
  npm install -D prisma@^6 typescript @types/node @types/react
  ```

---

### 3. Konfigurasi Environment (`.env`)

Buat berkas **`.env`** di root folder `invoiceku/`, lalu isi dengan kredensial PostgreSQL dan MinIO Anda:

```env
# Koneksi Database PostgreSQL
DATABASE_URL="postgresql://postgres:password_anda@localhost:5432/invoiceku_db?schema=public"

# Konfigurasi MinIO Object Storage
MINIO_ENDPOINT="localhost"
MINIO_PORT=9000
MINIO_USE_SSL="false"
MINIO_ACCESS_KEY="minioadmin"
MINIO_SECRET_KEY="minioadmin"
MINIO_BUCKET_NAME="invoiceku"
```

Jika PostgreSQL berjalan di Podman Machine melalui WSL dan koneksi ke `localhost` atau `127.0.0.1` menghasilkan `P1001`, coba gunakan IPv6 loopback pada URL:

```env
DATABASE_URL="postgresql://postgres:password_anda@[::1]:5432/invoiceku_db?schema=public"
```

Ganti username dan password dengan kredensial PostgreSQL Anda.

---

### 4. Setup Database & Prisma Client

Pastikan PostgreSQL sudah berjalan dan database `invoiceku_db` sudah dibuat. Setelah `.env` disesuaikan, jalankan:

```bash
# Generate Prisma Client
npx prisma generate

# Buat dan terapkan migrasi pertama pada database development
npx prisma migrate dev --name init_db

# Periksa status migrasi
npx prisma migrate status
```

Setiap perubahan berikutnya pada `prisma/schema.prisma` dibuat sebagai migrasi baru dengan nama yang deskriptif, misalnya `npx prisma migrate dev --name nama_perubahan`. Simpan folder migrasi yang dihasilkan di `prisma/migrations/` ke version control. Untuk menerapkan migrasi yang sudah dibuat di production, gunakan `npx prisma migrate deploy`—jangan gunakan `migrate reset` pada database yang berisi data.

---

### 5. Menjalankan Server Pengembangan (Development)

Jalankan perintah berikut untuk menyalakan server lokal:

```bash
npm run dev
```

Buka peramban Anda di: **[http://localhost:3000](http://localhost:3000)**

---

## 🤖 Panduan Agent Skills (`.agents/skills/`)

Setiap AI Agent yang membantu pengembangan diwajibkan membaca direktif di **`AGENTS.md`**:
- **Backend & Logic (`ponytail`):** Menggunakan prinsip YAGNI (*You Aren't Gonna Need It*), perubahan diff seminimal mungkin, dan memanfaatkan fitur bawaan platform tanpa memasang pustaka berlebih.
- **Frontend & UI (`anti-slop-design`):** Mencegah desain generik AI, mengutamakan estetika berkarakter, dan tata letak *mobile-first fluid responsive*.
- **Standar Aksesibilitas (`web-design-guidelines`):** Memastikan ukuran target sentuh nyaman di layar HP (>44px) dan kontras warna yang ramah pembaca.

---

## 📖 Rujukan Spesifikasi Resmi
Dokumen lengkap analisis bisnis, model 3 pengguna, siklus 6 tahap penagihan, dan aturan teknis dapat dibaca pada berkas:
- 📄 `srs_invoiceku_v2.md`
- 📑 `SRS_InvoiceKu_MultiTenant_v2.pdf`
