# 📘 Panduan Pengembangan & Progres Kode Tim — InvoiceKu

> **Proyek:** InvoiceKu (Multi-Tenant B2B Invoicing SaaS)  
> **Status:** Tahap 1, 3, dan 4 selesai. Integrasi dashboard, invoice, laporan, PWA, serta beberapa halaman owner masih dalam progres.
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
   Tombol aksi tagih instan yang langsung membuka WhatsApp dengan draft template pesan resmi mencakup nomor invoice, nama klien, dan jumlah tagihan.

---

## 2. Struktur Direktori Proyek

Proyek mengikuti standar modular Next.js (App Router) yang memisahkan tanggung jawab kode secara tegas:

```
invoiceku/
├── docs/
│   └── PANDUAN_DAN_PROGRES_TIM.md
├── prisma/
│   └── schema.prisma
├── src/
│   ├── app/                            # Rute halaman dan API Next.js
│   │   ├── (auth)/                     # Halaman login dan registrasi
│   │   ├── (owner)/                    # Area pemilik usaha + layout aplikasi
│   │   ├── (public)/                   # Portal invoice publik
│   │   ├── api/                        # Route Handlers HTTP
│   │   ├── globals.css
│   │   └── layout.jsx                  # Root HTML, metadata, dan font
│   ├── components/
│   │   ├── features/                   # UI per fitur: auth, clients, invoices, dll.
│   │   ├── layouts/                    # Shell dan navigasi bersama
│   │   └── ui/                         # Komponen visual generik
│   ├── lib/                            # Utilitas lintas fitur
│   ├── middleware.ts
│   └── server/                         # Backend: actions, database, integrations
│       ├── actions/
│       ├── db/
│       └── services/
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
  - **Root Layout:** Membungkus halaman dengan elemen `<html>` dan `<body>`, serta memuat font dan CSS global.
  - **Owner Layout:** `src/app/(owner)/layout.jsx` menerapkan `<AppShell>` pada halaman pemilik usaha saja.

---

### B. Layout Components (`src/components/layouts/`)

#### 3. `src/components/layouts/app-shell.jsx`

- **Fungsi Utama:** Frame induk (Shell) aplikasi berkonsep _Centered Mobile Screen_.
- **Fitur & Logika Kode:**
  - `max-w-[480px] min-h-screen bg-[#F8F9FF]`: Mengunci lebar aplikasi di 480px di tengah layar desktop dengan latar belakang lembut slate.
  - **Sticky Top Header:**
    - Logo / Brand tenant `InvoiceKu`.
    - Ikon Notifikasi (Bell) dengan indikator titik merah untuk peringatan bukti bayar baru.
    - Ikon Pengaturan (Settings) yang langsung mengarah ke `/settings`.
  - Mengintegrasikan `<BottomNav />` di layer paling bawah.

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
  - `revenue` (number): Total pendapatan riil lunas terverifikasi.
  - `receivables` (number): Total piutang berjalan yang belum lunas.
  - `growth` (string): Persentase pertumbuhan dibanding bulan sebelumnya (contoh: `+18.4%`).
- **Fitur & Logika Kode:**
  - **Format Rupiah Standar:** Memanfaatkan `Intl.NumberFormat("id-ID")` untuk format mata uang lokal tanpa desimal.
  - **Informasi Transparan:** Dilengkapi badge periode (contoh: _Februari 2026_) dan perbandingan langsung antara uang yang sudah masuk vs uang yang masih di luar.

#### 6. `src/components/features/dashboard/section-carousel.jsx`

- **Fungsi Utama:** Komponen wadah (_container_) horizontal carousel untuk mengelompokkan invoice berdasarkan statusnya.
- **Parameter Props:**
  - `title` (string): Judul kategori (misal: "Lewat Tempo", "Perlu Verifikasi").
  - `count` (number): Jumlah tagihan di kategori tersebut.
  - `dotColor` (string): Warna titik status (rose, amber, sky, emerald).
  - `viewAllHref` (string): Link untuk membuka daftar lengkap.
  - `children` (ReactNode): Daftar kartu `<InvoiceCard />`.
- **Fitur & Logika Kode:**
  - **Carousel Snap Scroll:** Menerapkan CSS `snap-x snap-mandatory` dan `overflow-x-auto` yang memungkinkan swipe kartu yang mulus dan pas (_magnetik_) di layar sentuh.
  - **Navigasi Tombol Geser (`<` dan `>`):** Menggunakan `useRef` untuk mengontrol scroll programatik via tombol panah di desktop.

#### 7. `src/components/features/dashboard/invoice-card.jsx`

- **Fungsi Utama:** Kartu tagihan modular yang fleksibel untuk menampilkan 4 tahapan lifecycle invoice.
- **Parameter Props:**
  - `type`: `"OVERDUE"` | `"PENDING_VERIFICATION"` | `"SENT"` | `"PAID"`
  - `inv`: Objek data invoice (nomor, kategori, nama klien, proyek, tanggal, nominal, nomor telepon).
- **Konfigurasi Otomatis Berdasarkan `type`:**
  - **OVERDUE (Lewat Tempo):**
    - Aksen: Border merah rose (`border-l-rose-500`), teks terlambat merah tegas.
    - Tombol Aksi: Tombol hijau **"Tagih WA"** (link otomatis ke `wa.me` dengan nomor telepon klien) & tombol **"Rincian"**.
  - **PENDING_VERIFICATION (Perlu Verifikasi):**
    - Aksen: Border kuning amber (`border-l-amber-500`), label bukti masuk.
    - Tombol Aksi: Tombol kuning **"Cek Bukti"** (mengarahkan admin ke halaman validasi struk transfer).
  - **SENT (Belum Bayar / Menunggu Jatuh Tempo):**
    - Aksen: Border biru sky muda (`border-l-sky-500`).
    - Tombol Aksi: Tombol pastel **"Ingatkan WA"** & tombol rincian.
  - **PAID (Lunas Terverifikasi):**
    - Aksen: Border hijau emerald (`border-l-emerald-500`), nominal berwarna hijau segar.
    - Tombol Aksi: Tombol penuh selebar kartu **"Lihat Kuitansi"** untuk mencetak/melihat tanda terima resmi.

---

### D. Halaman Utama / Dashboard (`src/app/(owner)/page.jsx`)

- **Fungsi Utama:** Berfungsi sebagai _Page Orchestrator_ yang merakit seluruh komponen di atas menjadi satu kesatuan dashboard yang hidup.
- **Peran Teknis:**
  - Menyediakan struktur data mock yang mencerminkan skema database PostgreSQL riil (`DUMMY_METRICS` & `INVOICE_SECTIONS`).
  - Mengatur susunan tampilan:
    1. **Greeting Bar:** Menampilkan nama tenant dan role (_Halo, Bagas Pratama • PT Solusi Digital Kreatif_).
    2. **Hero Financial Card:** Memanggil `<HeroBalance />`.
    3. **Sub-header Daftar Tagihan:** Counter total invoice aktif.
    4. **4 Carousel Lifecycle:** Merender carousel untuk kategori _Lewat Tempo_, _Perlu Verifikasi_, _Belum Bayar_, dan _Lunas Terverifikasi_.

---

### E. Service Backend & Database (`src/server/`)

#### 8. `src/server/db/prisma.ts`

- **Fungsi Utama:** Menyediakan koneksi database PostgreSQL via Prisma ORM.
- **Fitur:** Menerapkan **Global Singleton Pattern** (`globalThis.prisma`) agar pada proses _Hot Module Replacement (HMR)_ Next.js di mode development tidak terjadi kebocoran koneksi (_database connection exhaustion_).

#### 9. `src/server/services/minio.ts`

- **Fungsi Utama:** Klien integrasi Object Storage S3-compatible (MinIO).
- **Fitur:** Menyiapkan bucket `invoiceku-receipts` secara otomatis untuk penyimpanan bukti pembayaran dan logo perusahaan tenant secara terisolasi.

---

## 4. Pemetaan Kesesuaian SRS (Software Requirements Specification)

Berikut adalah bukti kesesuaian kode saat ini terhadap dokumen spesifikasi kebutuhan sistem:

| ID Kebutuhan SRS  | Deskripsi Kebutuhan                          | Komponen Implementasi                                | Status                                    |
| :---------------- | :------------------------------------------- | :--------------------------------------------------- | :---------------------------------------- |
| **FR-02 & FR-04** | Identitas tenant dan pemilik pada dashboard  | `src/app/(owner)/page.jsx` (data statis)             | Mock UI; belum terhubung ke sesi/tenant   |
| **FR-17**         | Pengingat invoice via WhatsApp Click-to-Chat | `src/components/features/dashboard/invoice-card.jsx` | UI tersedia; masih memakai invoice mock   |
| **FR-21**         | Lifecycle status invoice                     | `src/components/features/dashboard/invoice-card.jsx` | UI status tersedia; alur belum terhubung  |
| **FR-28**         | Antrean verifikasi pembayaran                | Carousel _Perlu Verifikasi_                          | Mock UI; belum terhubung ke API           |
| **FR-33**         | Metrik pendapatan riil dan piutang           | `src/components/features/dashboard/hero-balance.jsx` | Mock UI; belum terhubung ke statistik API |

---

## 5. Panduan Tim & Langkah Pengembangan Berikutnya (Roadmap)

Status implementasi per **3 Desember 2026**:

| Tahap | Cakupan                                                                 | Status               |
| :---- | :---------------------------------------------------------------------- | :------------------- |
| **1** | Isolasi tenant pada API privat dengan `session.tenantId`                | **Selesai**          |
| **2** | Pengecualian `AppShell` untuk auth/portal publik dan konfigurasi PWA    | **Belum dikerjakan** |
| **3** | Keamanan upload bukti pembayaran ke MinIO                               | **Selesai**          |
| **4** | Integrasi Auth, Pelanggan, dan Rekening antara frontend dan backend     | **Selesai**          |
| **5** | Integrasi dashboard, invoice, laporan, portal publik, dan halaman owner | **Belum dikerjakan** |

### Detail pekerjaan yang sudah selesai

#### Tahap 1 — Isolasi tenant API privat

- Endpoint privat mewajibkan sesi dan memakai `session.tenantId`, bukan `tenant_id` dari query atau body.
- Pemeriksaan kepemilikan tenant diterapkan pada endpoint detail dan aksi.
- Route yang diperbarui: `/api/stats`, `/api/banks`, `/api/clients`, `/api/invoices`, `/api/invoices/[id]`, `/api/invoices/[id]/status`, `/api/invoices/[id]/send-email`, `/api/payments/pending`, `/api/payments/[id]/reconcile`, dan `/api/files/view-url`.

#### Tahap 3 — Keamanan upload bukti pembayaran

- Path objek MinIO menyertakan tenant dan invoice; upload hanya menerima JPG, PNG, atau PDF hingga 5 MB.
- Endpoint bukti publik memvalidasi bukti sebelum mencatat pembayaran dan tidak memakai bukti default.
- Portal publik invoice menggunakan data API, bukan mock invoice.

#### Tahap 4 — Integrasi Auth, Pelanggan, dan Rekening

- Form login dan registrasi terhubung ke API; registrasi memisahkan nama usaha dan nama pemilik serta membuat slug otomatis.
- Halaman pelanggan terhubung ke API untuk daftar, tambah, edit, dan hapus. Ringkasan tagihan dihitung dari invoice.
- Halaman rekening terhubung ke API untuk daftar, tambah, edit, hapus, dan mengubah status aktif. Pengaturan dapat melihat rekening nonaktif; daftar rekening default tetap hanya menampilkan rekening aktif.
- Endpoint edit/hapus membatasi akses menggunakan `session.tenantId`. Helper frontend bersama diperbarui di `src/lib/api.ts`.
- `businessType` dari form registrasi belum disimpan karena belum tersedia sebagai field pada schema Prisma.

### Sisa pekerjaan

1. **Tahap 2 — AppShell & PWA:** kecualikan shell owner dari `/login`, `/register`, dan portal publik; ubah `start_url` manifest ke `/`; tambahkan deklarasi manifest dan Service Worker.
2. **Tahap 5 — Integrasi data nyata:** hubungkan dashboard, form/daftar/detail invoice, dan laporan ke API; hapus fallback mock pada portal publik invoice.
3. **Tahap 5 — Halaman frontend yang belum tersedia:** `/invoices`, `/invoices/[id]`, `/invoices/[id]/verify`, `/invoices/[id]/receipt`, dan `/settings`.

### Verifikasi yang sudah dilakukan

- `npx tsc --noEmit` lulus.
- Lint terarah untuk route API dan komponen yang diubah lulus.
- Tes runtime database mencakup registrasi/login, CRUD pelanggan dan rekening, filter rekening aktif, isolasi tenant, serta respons `401` tanpa sesi. Fixture tes dibersihkan setelah pengujian.
- Tes runtime isolasi tenant Tahap 1 dan validasi upload MinIO Tahap 3 sebelumnya juga lulus.

---

Status Terkini
Sudah beres: JWT secret (fail-closed di src/lib/auth.ts + .env acak, tidak ter-track git), login/register terhubung API, slug auto-generate, /clients & /settings/bank terhubung API, isolasi AppShell via route group, kode perbaikan AuthShell mobile-first sudah disediakan (tinggal diterapkan).
Daftar yang Belum Dikerjakan
A. UI / Layout

1. Terapkan AuthShell mobile-first (src/components/features/auth/auth-shell.jsx) — kode sudah diberikan, belum di-apply.
2. Selaraskan theme_color PWA (sekarang #e8431a, UI memakai #00AEF0/#0a2540).
   B. PWA (NFR-05, FR-21)
3. public/manifest.json: start_url masih "/dashboard" → harus "/".
4. src/app/layout.jsx: belum ada manifest: "/manifest.json" di metadata.
5. Service Worker (public/sw.js) + registrasinya — belum ada, syarat instalasi PWA.
   C. Tahap 5 — Integrasi FE ⇄ BE & Rute
6. Dashboard (src/app/(owner)/page.jsx): masih DUMMY_METRICS & INVOICE_SECTIONS → sambungkan ke /api/stats, /api/invoices, /api/payments/pending.
7. Form Invoice (src/components/features/invoices/invoice-form.jsx): masih CLIENTS/ACTIVE_BANKS statis → sambungkan ClientApi/BankApi/InvoiceApi; belum ada input pelanggan ad-hoc (FR-07).
8. Laporan (src/components/features/reports/reports-client.jsx): masih PERIOD_PRESETS statis; belum ambil data riil & belum ekspor (FR-32, FR-33).
9. Portal Publik (src/app/(public)/i/[token]/page.tsx): hapus fallback mockPublicInvoice; integrasi InvoiceApi.getByToken + PaymentApi.submitProof; bersihkan any & unused imports.
10. Rute FE yang belum ada:

- /invoices (daftar + filter)
- /invoices/[id] (detail, kirim email/WA, salin tautan, linimasa status)
- /invoices/[id]/verify (rekonsiliasi / pratinjau bukti MinIO)
- /invoices/[id]/receipt (kuitansi lunas)
- /settings (profil usaha)
  D. Tahap 6 — Fitur SRS & Konsistensi

11. Presisi desimal (NFR-02): api/invoices/route.ts & reconcile/route.ts masih pakai Number() → ganti Prisma.Decimal/integer konsisten.
12. Penomoran invoice otomatis server (FR-12): belum ada; invoiceNumber masih wajib dari client.
13. Generator PDF Invoice & Kuitansi (FR-13, FR-14, FR-27): @react-pdf/renderer belum terpasang; upload PDF ke MinIO (pdfMinioPath) belum ada.
14. Scheduler harian OVERDUE (FR-19): belum ada cron/endpoint terjadwal.
15. Tabel AuditLog + linimasa status (FR-20, NFR-07): belum ada di Prisma.
16. Katalog item tersimpan (FR-06): belum ada tabel & API.
17. Pembayaran manual dari dasbor (FR-30): belum ada API & UI.
18. Profil usaha (FR-02): model Tenant baru name/slug/logoUrl; field alamat, telepon, format nomor invoice belum ada.
19. Manajemen tenant Super Admin (Bab 2.4): belum ada rute/API role SUPER_ADMIN.
20. Aging piutang & ekspor laporan (FR-32, FR-33): belum ada endpoint/UI.
    E. Kualitas Kode & Konfigurasi
21. ESLint: 28 error + 8 warning — no-explicit-any di src/lib/api.ts, route API, email.ts, (public)/i/[token]/page.tsx; require() + unused var di prisma/seed.js.
22. Register businessType: divalidasi di form tapi tidak dikirim/disimpan (model Tenant belum punya kolom).
23. SMTP .env: SMTP_USER/SMTP_PASS masih placeholder → send-email (FR-14) akan gagal sampai dikonfigurasi.5

> 💡 **Standar Koding Tim:**
>
> - Selalu gunakan `components/ui/` untuk komponen visual murni.
> - Hindari membuat folder sembarangan seperti `dashboard/` atau `views/` di luar standar folder yang disepakati.
> - Pertahankan estetika Kitabisa mobile-first dengan kontras tinggi dan hindari penggunaan simbol mata uang asing.
