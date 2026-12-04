# 📘 Panduan Pengembangan & Progres Kode Tim — InvoiceKu

> **Proyek:** InvoiceKu (Multi-Tenant B2B Invoicing SaaS)  
> **Status:** Tahap 1–6 selesai. Seluruh frontend dan backend telah terintegrasi dengan PostgreSQL, MinIO S3, PDF Generator (`@react-pdf/renderer`), Email SMTP, dan konfigurasi PWA.  
> **Target Pengguna:** Pemilik Bisnis, Freelancer, Agensi, & Tim Pengelola Keuangan UMKM

---

## 1. Ringkasan Eksekutif & Filosofi Desain

Proyek **InvoiceKu** dirancang sebagai platform pembuatan dan pengelolaan invoice multi-tenant yang ringan, modern, dan sangat cepat diakses dari perangkat bergerak (mobile-first).

### Prinsip Utama yang Telah Diterapkan:

1. **Centered Mobile-First App Shell (Gaya Kitabisa / Fintech Modern)**  
   Aplikasi dirancang terpusat dengan lebar maksimal `max-w-[480px]` di desktop dengan background outer neutral (`bg-slate-200/70`) dan bayangan lembut (`shadow-2xl`). Di layar ponsel, aplikasi mengisi layar secara native.
2. **Crystal-Clear Glassmorphism & Soft Pastel Tokens**  
   Menggunakan kombinasi transparansi tinggi (`backdrop-blur-[20px]`, `backdrop-saturate-[190%]`), border tipis elegan (`border-white/75`), dan tombol aksi bernuansa pastel lembut yang ramah di mata (anti-cluttered).
3. **Typography Bersih (Google Poppins)**  
   Hierarki tipografi menggunakan font modern **Poppins** dengan bobot konsisten dari Light (300) hingga ExtraBold (800).
4. **Direct WhatsApp Action (`wa.me`)**  
   Tombol aksi tagih instan yang langsung membuka WhatsApp dengan draft template pesan resmi mencakup nomor invoice, nama klien, tautan portal publik, dan jumlah tagihan.

---

## 2. Struktur Direktori Proyek

Proyek mengikuti standar modular Next.js (App Router) yang memisahkan tanggung jawab kode secara tegas:

```
invoiceku/
├── docs/
│   ├── PANDUAN_DAN_PROGRES_TIM.md
│   ├── PRD_SRS_INVOICEKU.md
│   └── dinoprogres.md
├── prisma/
│   ├── schema.prisma
│   └── seed.js
├── public/
│   ├── icon.svg
│   ├── manifest.json
│   └── sw.js                           # Service Worker PWA
├── src/
│   ├── app/                            # Rute halaman dan API Next.js
│   │   ├── (auth)/                     # Halaman login dan registrasi
│   │   ├── (owner)/                    # Area pemilik usaha + AppShell
│   │   │   ├── admin/                  # Panel monitoring tenant (Super Admin)
│   │   │   ├── clients/                # Master data pelanggan
│   │   │   ├── invoices/               # Daftar, buat, detail, verifikasi, & kuitansi
│   │   │   ├── reports/                # Laporan keuangan & aging piutang
│   │   │   └── settings/               # Profil usaha, katalog, & rekening bank
│   │   ├── (public)/i/[token]/         # Portal invoice publik klien (tanpa login)
│   │   ├── api/                        # Route Handlers HTTP
│   │   ├── globals.css
│   │   └── layout.jsx                  # Root HTML, metadata PWA, & font Poppins
│   ├── components/
│   │   ├── features/                   # UI per fitur: auth, clients, invoices, reports, dll.
│   │   ├── layouts/                    # AppShell, BottomNav, & PwaRegister
│   │   └── ui/                         # Komponen visual generik
│   ├── lib/                            # Utilitas lintas fitur (api.ts, auth.ts, format.ts)
│   ├── proxy.ts                        # Middleware proteksi sesi JWT & rute publik
│   └── server/                         # Backend: actions, database, services
│       ├── actions/
│       ├── db/prisma.ts
│       └── services/                   # email.ts, invoice-helpers.ts, minio.ts, pdf.tsx
```

---

## 3. Bedah File & Fungsi Rinci Tiap Kode

Berikut adalah penjelasan menyeluruh mengenai peran dan fungsi teknis dari setiap berkas yang telah dikembangkan:

---

### A. Root & Konfigurasi Global

#### 1. `src/app/globals.css`

- **Fungsi Utama:** Menyediakan styling dasar aplikasi berbasis **Tailwind CSS v4** dan mendefinisikan keyframe animasi visual.
- **Fitur Penting:**
  - `@import "tailwindcss";`: Mengaktifkan compiler engine Tailwind v4.
  - `@keyframes currency-float`, `currency-drift`, `currency-pulse`: Animasi aksen ornamen visual rupiah/dolar transparan pada Hero Card agar dashboard tampil dinamis namun tetap profesional.
  - Custom utility classes untuk scrollbar tersembunyi (`no-scrollbar`) agar carousel kartu tagihan dapat digeser halus di mobile tanpa garis scrollbar yang mengganggu.

#### 2. `src/app/layout.jsx`

- **Fungsi Utama:** Root layout Next.js yang membungkus seluruh halaman aplikasi.
- **Peran Teknis:**
  - **Injeksi Font Poppins:** Menggunakan `next/font/google` dengan bobot `300, 400, 500, 600, 700, 800` dan variabel CSS `--font-poppins`.
  - **Root Layout:** Membungkus halaman dengan elemen `<html>` dan `<body>`, memuat font Poppins, CSS global, deklarasi PWA (`manifest: "/manifest.json"` + `viewport.themeColor`), serta `<PwaRegister />` untuk mendaftarkan Service Worker (`/sw.js`).
  - **Owner Layout:** `src/app/(owner)/layout.jsx` menerapkan `<AppShell>` pada halaman pemilik usaha saja, terisolasi dari `/login`, `/register`, dan portal publik `/i/[token]`.

---

### B. Layout Components (`src/components/layouts/`)

#### 3. `src/components/layouts/app-shell.jsx`

- **Fungsi Utama:** Frame induk (Shell) aplikasi berkonsep _Centered Mobile Screen_.
- **Fitur & Logika Kode:**
  - `max-w-[480px] min-h-screen bg-[#F8F9FF]`: Mengunci lebar aplikasi di 480px di tengah layar desktop dengan latar belakang lembut slate.
  - **Sticky Top Header:**
    - Logo / Brand tenant `InvoiceKu`.
    - Ikon Notifikasi (`Bell`) yang mengambil data real-time `/api/stats` (`pendingVerificationCount + overdueCount`) dan mengarah ke antrean verifikasi/tagihan.
    - Ikon Pengaturan (`Settings`) yang mengarah ke `/settings`.
  - Mengintegrasikan `<BottomNav />` (dibungkus `<Suspense>`) di layer paling bawah.

#### 4. `src/components/layouts/bottom-nav.jsx`

- **Fungsi Utama:** Dock navigasi melayang (_floating bottom dock_) dengan desain kaca kristal (_crystal glass_).
- **Fitur & Logika Kode:**
  - **Efek Kaca:** `bg-white/40 backdrop-blur-[20px] backdrop-saturate-[190%] border border-white/75 shadow-[0_8px_30px_0_rgba(0,174,240,0.15)]`.
  - **5 Rute Navigasi:**
    1. `Pelanggan` (`/clients`) — Ikon Users
    2. `Rekening` (`/settings/bank`) — Ikon Landmark
    3. `Beranda` (`/`) — Ikon Home bulat di tengah (Center Active Orb)
    4. `Laporan` (`/reports`) — Ikon BarChart3
    5. `+ Invoice` (`/invoices/new`) — Ikon PlusCircle untuk pembuatan tagihan cepat
  - **Active State Detection:** Menggunakan hook `usePathname()` dari Next.js untuk mendeteksi halaman aktif secara otomatis dan memberikan highlight warna biru gradien (`#00AEF0` ke `#00658D`).

---

### C. UI Feature Components (`src/components/features/`)

#### 5. `src/components/features/dashboard/hero-balance.jsx`

- **Fungsi Utama:** Menampilkan metrik eksekutif keuangan bisnis dalam format kartu gelap (_Dark Navy Glass_).
- **Parameter Props:**
  - `revenue` (number): Total pendapatan riil lunas terverifikasi dari `/api/stats`.
  - `receivables` (number): Total piutang berjalan yang belum lunas.
  - `growth` (string): Label ringkasan tagihan aktif.

#### 6. `src/components/features/dashboard/section-carousel.jsx`

- **Fungsi Utama:** Komponen wadah (_container_) horizontal carousel untuk mengelompokkan invoice berdasarkan statusnya.
- **Fitur & Logika Kode:**
  - **Carousel Snap Scroll:** Menerapkan CSS `snap-x snap-mandatory` dan `overflow-x-auto` untuk swipe kartu di layar sentuh serta tombol navigasi `<` dan `>` via `useRef`.

#### 7. `src/components/features/dashboard/invoice-card.jsx`

- **Fungsi Utama:** Kartu tagihan modular yang fleksibel untuk menampilkan 4 tahapan lifecycle invoice (`OVERDUE`, `PENDING_VERIFICATION`, `SENT`, `PAID`).
- **Konfigurasi Aksi:**
  - **OVERDUE / SENT:** Tombol **"Tagih WA" / "Ingatkan WA"** (menormalisasi nomor `wa.me` secara otomatis) & tombol **"Rincian"** (`/invoices/[id]`).
  - **PENDING_VERIFICATION:** Tombol **"Cek Bukti"** mengarah ke `/invoices/[id]/verify`.
  - **PAID:** Tombol **"Lihat Kuitansi"** mengarah ke `/invoices/[id]/receipt`.

---

### D. Halaman Utama / Dashboard (`src/app/(owner)/page.jsx`)

- **Fungsi Utama:** Berfungsi sebagai _Page Orchestrator_ yang mengambil data langsung dari API (`/api/auth/me`, `/api/stats`, dan `/api/invoices`) sesuai `tenantId` sesi login.
- **Peran Teknis:**
  - Menampilkan identitas pemilik usaha & nama tenant aktif pada Greeting Bar (serta pintasan `/admin` jika peran `SUPER_ADMIN`).
  - Mengirim metrik riil ke `<HeroBalance />`.
  - Mengelompokkan invoice ke dalam 4 carousel lifecycle (_Lewat Tempo_, _Perlu Verifikasi_, _Belum Bayar_, dan _Lunas Terverifikasi_) dengan empty-state saat belum ada tagihan.

---

### E. Service Backend & Database (`src/server/`)

#### 8. `src/server/db/prisma.ts`

- **Fungsi Utama:** Menyediakan koneksi database PostgreSQL via Prisma ORM.
- **Fitur:** Menerapkan **Global Singleton Pattern** (`globalThis.prisma`) agar pada proses _Hot Module Replacement (HMR)_ Next.js di mode development tidak terjadi kebocoran koneksi.

#### 9. `src/server/services/minio.ts`

- **Fungsi Utama:** Klien integrasi Object Storage S3-compatible (MinIO).
- **Fitur:** Menyiapkan bucket `invoiceku` secara otomatis (`ensureBucketExists`), menghasilkan presigned POST policy dengan batas 5 MB & validasi magic-byte (`JPG`, `PNG`, `PDF`), presigned GET URL untuk pratinjau admin, serta `uploadBufferToMinio` untuk menyimpan PDF invoice & kuitansi.

#### 10. `src/server/services/invoice-helpers.ts`, `pdf.tsx`, & `email.ts`

- **`invoice-helpers.ts`:** Kalkulasi finansial berbasis `Prisma.Decimal` (NFR-02), penomoran invoice otomatis per tenant per bulan (`generateNextInvoiceNumber`), sinkronisasi otomatis status `OVERDUE` (`markOverdueInvoices`), dan pencatatan `AuditLog`.
- **`pdf.tsx`:** Generasi dokumen PDF resmi Invoice & Kuitansi menggunakan `@react-pdf/renderer` dan unggah otomatis ke MinIO (`pdfMinioPath`).
- **`email.ts`:** Pengiriman email HTML via Nodemailer lengkap dengan lampiran berkas PDF resmi.

---

## 4. Pemetaan Kesesuaian SRS (Software Requirements Specification)

| ID Kebutuhan SRS     | Deskripsi Kebutuhan                          | Komponen Implementasi                                                      | Status                                          |
| :------------------- | :------------------------------------------- | :------------------------------------------------------------------------- | :---------------------------------------------- |
| **FR-01 – FR-04**    | Auth multi-tenant, profil usaha, & rekening  | `/login`, `/register`, `/settings`, `/settings/bank`, `/api/auth/*`, `/api/settings` | Selesai & terhubung ke PostgreSQL      |
| **FR-05 – FR-06**    | Master pelanggan & katalog item tersimpan    | `/clients`, `/api/clients/*`, `/api/catalog/*`, `InvoiceForm`              | Selesai & terhubung ke API/DB                   |
| **FR-07 – FR-13**    | Buat invoice adaptif, pajak, nomor, & PDF    | `/invoices/new`, `/api/invoices/*`, `pdf.tsx`, MinIO                       | Selesai (termasuk klien ad-hoc & PDF MinIO)     |
| **FR-14 – FR-17**    | Kirim email PDF, WhatsApp, salin tautan      | `/invoices/[id]`, `InvoiceForm`, `/api/invoices/[id]/send-email`           | Selesai & terhubung                             |
| **FR-18 – FR-20**    | Tracking `VIEWED`, `OVERDUE`, & AuditLog     | `/api/public/invoices/[token]`, `/api/cron/overdue`, `/invoices/[id]`      | Selesai (auto-overdue + linimasa audit)         |
| **FR-21 – FR-29**    | Portal publik, upload MinIO, & rekonsiliasi  | `/i/[token]`, `/invoices/[id]/verify`, `/invoices/[id]/receipt`, MinIO     | Selesai (JPG/PNG/PDF <= 5 MB + kuitansi PDF)    |
| **FR-30**            | Pencatatan pembayaran manual dari dasbor     | `/invoices/[id]`, `/api/invoices/[id]/payments`                            | Selesai                                         |
| **FR-31 – FR-33**    | Statistik dasbor, aging 4 kategori, & ekspor | `/`, `/reports`, `/api/stats`, `/api/reports`                              | Selesai (filter periode + ekspor CSV & PDF)     |
| **Bab 2.4**          | Monitoring tenant oleh Super Admin           | `/admin`, `/api/admin/tenants`                                             | Selesai (tanpa membuka data keuangan tenant)    |

---

## 5. Panduan Tim & Status Pengembangan (Selesai)

Status implementasi per **4 Desember 2026**:

| Tahap | Cakupan                                                                       | Status      |
| :---- | :---------------------------------------------------------------------------- | :---------- |
| **1** | Isolasi tenant pada API privat dengan `session.tenantId`                      | **Selesai** |
| **2** | Pengecualian `AppShell` untuk auth/portal publik dan konfigurasi PWA          | **Selesai** |
| **3** | Keamanan upload bukti pembayaran ke MinIO                                     | **Selesai** |
| **4** | Integrasi Auth, Pelanggan, dan Rekening antara frontend dan backend           | **Selesai** |
| **5** | Integrasi dashboard, invoice, laporan, portal publik, dan semua halaman owner | **Selesai** |
| **6** | Fitur SRS lanjutan (`Decimal`, PDF, `OVERDUE`, `AuditLog`, Katalog, Admin)    | **Selesai** |

### Detail pekerjaan yang sudah selesai

#### Tahap 1 — Isolasi tenant API privat

- Endpoint privat mewajibkan sesi dan memakai `session.tenantId`, bukan `tenant_id` dari query atau body.
- Pemeriksaan kepemilikan tenant diterapkan pada seluruh endpoint detail, aksi, katalog, pengaturan, laporan, dan PDF.

#### Tahap 2 — AppShell & PWA

- `AppShell` hanya membungkus grup rute `(owner)`; `/login`, `/register`, dan `/i/[token]` terpisah penuh (`AuthShell` mobile-first sudah diterapkan).
- `public/manifest.json` diperbarui (`start_url: "/"`, `theme_color: "#0a2540"`), `public/sw.js` ditambahkan beserta registrasinya di `src/app/layout.jsx`, dan `/sw.js` dibuka pada `src/proxy.ts`.

#### Tahap 3 — Keamanan upload bukti pembayaran

- Path objek MinIO menyertakan `tenantId` dan `invoiceId` (`${tenantId}/proofs/${invoiceId}/...`); upload hanya menerima JPG, PNG, atau PDF hingga 5 MB dengan validasi magic-byte.
- Endpoint bukti publik memvalidasi bukti di MinIO sebelum mencatat pembayaran dan mencatat `AuditLog` (`PROOF_UPLOADED`).

#### Tahap 4 — Integrasi Auth, Pelanggan, dan Rekening

- Form login dan registrasi terhubung ke API; `businessType` dari form registrasi kini disimpan langsung ke kolom `Tenant.businessType` dan akun `tenant.isActive = false` diblokir saat login.
- Halaman pelanggan dan rekening terhubung penuh ke API untuk CRUD dan toggle status aktif.

#### Tahap 5 — Integrasi Dashboard, Invoice, Laporan, Portal Publik, & Rute Owner

- **Beranda (`/`):** Terhubung ke `/api/auth/me`, `/api/stats`, dan `/api/invoices` (tanpa data dummy).
- **Form Invoice (`/invoices/new`):** Terhubung ke `ClientApi` (termasuk input klien baru *ad-hoc* FR-07), `BankApi`, `CatalogApi` (FR-06), `InvoiceApi.nextNumber()`, pembuatan invoice, WhatsApp, salin tautan, dan kirim email PDF.
- **Rute Owner Lengkap:**
  - `/invoices` — Daftar invoice dengan pencarian & filter status.
  - `/invoices/[id]` — Rincian tagihan, kirim email/WA, salin tautan, bayar manual (FR-30), ubah status `SENT`/`VOID`, unduh PDF, dan linimasa `AuditLog` (FR-20).
  - `/invoices/[id]/verify` — Pratinjau file bukti dari MinIO dan aksi rekonsiliasi (`PAID`, `PARTIAL`, atau `REJECTED` beserta alasan).
  - `/invoices/[id]/receipt` — Kuitansi pembayaran resmi + unduh PDF/cetak.
  - `/settings` — Pengaturan profil usaha (nama, pemilik, jenis usaha, alamat, telepon, prefix nomor invoice), katalog item, dan logout.
  - `/admin` — Panel monitoring tenant untuk peran `SUPER_ADMIN` (aktivasi/penangguhan akun tanpa menampilkan angka keuangan).
- **Laporan (`/reports`):** Terhubung ke `/api/reports` untuk ringkasan metrik, tren 6 bulan, breakdown per rekening, 4 bucket *aging piutang*, filter periode/tanggal kustom, serta ekspor CSV & PDF.
- **Portal Publik (`/i/[token]`):** Fallback `mockPublicInvoice` dihapus, menampilkan rincian pajak/diskon/penolakan riil, mendukung unduh PDF invoice/kuitansi publik, dan bebas error lint.

#### Tahap 6 — Fitur SRS Lanjutan & Kualitas Kode

- **Presisi Desimal (`NFR-02`):** `invoice-helpers.ts`, `/api/invoices`, `/api/payments/[id]/reconcile`, `/api/stats`, dan `/api/reports` menggunakan `Prisma.Decimal`.
- **PDF & Email (`FR-13`, `FR-14`, `FR-27`):** `@react-pdf/renderer` terpasang dan menghasilkan PDF Invoice & Kuitansi ke MinIO, sekaligus dilampirkan saat kirim email via `/api/invoices/[id]/send-email`.
- **Scheduler `OVERDUE` (`FR-19`):** Tersedia via `markOverdueInvoices` otomatis serta endpoint `POST /api/cron/overdue`.
- **Tabel Baru (`prisma/schema.prisma`):** `CatalogItem` (`catalog_items`) dan `AuditLog` (`audit_logs`) telah ditambahkan dan disinkronkan ke PostgreSQL.

### Verifikasi Terakhir (4 Desember 2026)

- `npx tsc --noEmit`: **Lulus (0 error)**.
- `npm run lint`: **Lulus (0 error, 0 warning)** pada seluruh file `src/` dan `prisma/seed.js`.
- `npm run build`: **Lulus (34/34 rute berhasil dikompilasi)**.
- `npx prisma db push`: **Skema tersinkronisasi dengan PostgreSQL**.
- **Tes runtime end-to-end (Next.js server + PostgreSQL + MinIO):** Lulus verifikasi batas `401`, register/login, pengaturan profil, CRUD rekening/pelanggan/katalog, pembuatan invoice & pajak desimal, portal publik `VIEWED`, generasi PDF Invoice & Kuitansi, unggah & verifikasi bukti MinIO (`PAID`), bayar manual, scheduler `OVERDUE`, laporan keuangan, dan isolasi antar tenant.

> ⚠️ **Catatan Operasional:**
> - Untuk menjalankan scheduler `OVERDUE` dari cron eksternal tanpa sesi login, atur `CRON_SECRET` di `.env` dan kirim pada header `x-cron-secret`.
> - Pengiriman email riil menggunakan kredensial `SMTP_HOST`, `SMTP_USER`, dan `SMTP_PASS` di `.env` (jika kosong otomatis masuk mode simulasi dev).

> 💡 **Standar Koding Tim:**
>
> - Selalu gunakan `components/ui/` untuk komponen visual murni.
> - Hindari membuat folder sembarangan seperti `dashboard/` atau `views/` di luar standar folder yang disepakati.
> - Pertahankan estetika Kitabisa mobile-first dengan kontras tinggi dan hindari penggunaan simbol mata uang asing.
