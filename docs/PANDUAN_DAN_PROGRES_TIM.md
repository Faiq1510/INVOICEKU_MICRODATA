# 📘 Panduan Pengembangan & Progres Kode Tim — InvoiceKu

> **Proyek:** InvoiceKu (Multi-Tenant B2B Invoicing SaaS)  
> **Status per 8 Desember 2026:** Implementasi Tahap 1–5 tersedia dan build/lint lulus; verifikasi end-to-end penuh belum diulang. Mayoritas Tahap 6 sudah tersedia. Sisa utama: penjadwalan cron produksi, kuota Super Admin, dan verifikasi konfigurasi deployment.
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
│   │   ├── (super-admin)/              # Portal khusus Super Admin (terpisah dari AppShell)
│   │   ├── (public)/                   # Portal invoice publik
│   │   ├── api/                        # Route Handlers HTTP
│   │   ├── globals.css
│   │   └── layout.jsx                  # Root HTML, metadata, dan font
│   ├── components/
│   │   ├── features/                   # UI per fitur: auth, clients, invoices, dll.
│   │   ├── layouts/                    # Shell dan navigasi bersama
│   │   └── ui/                         # Komponen visual generik
│   ├── lib/                            # Utilitas lintas fitur
│   ├── proxy.ts                        # Middleware proteksi sesi JWT & isolasi rute/API Super Admin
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
  - Mengambil profil sesi, statistik, dan daftar invoice melalui API; data dashboard bukan lagi mock.
  - Mengatur susunan tampilan:
    1. **Greeting Bar:** Menampilkan identitas pengguna dan tenant dari sesi.
    2. **Hero Financial Card:** Menampilkan pendapatan terverifikasi dan piutang dari statistik API.
    3. **4 Carousel Lifecycle:** Mengelompokkan invoice riil menurut statusnya.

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

Berikut ringkasan status implementasi terhadap kebutuhan utama:

| ID Kebutuhan SRS | Cakupan                                                 | Status                                                                     |
| :--------------- | :------------------------------------------------------ | :------------------------------------------------------------------------- |
| **FR-01–FR-04**  | Auth, profil tenant, rekening, dan isolasi tenant       | **Tersedia**                                                               |
| **FR-05–FR-07**  | Pelanggan, katalog, dan pelanggan ad-hoc                | **Tersedia**                                                               |
| **FR-08–FR-17**  | Pembuatan, pengiriman, dan lifecycle invoice            | **Tersedia**                                                               |
| **FR-18–FR-20**  | Status `VIEWED`/`OVERDUE` dan audit trail               | **Endpoint diuji manual di lokal; jadwal cron staging belum dikonfigurasi** |
| **FR-21–FR-29**  | Portal publik, unggah bukti, rekonsiliasi, dan kuitansi | **Tersedia**                                                               |
| **FR-30**        | Pencatatan pembayaran manual                            | **Tersedia**                                                               |
| **FR-31–FR-33**  | Statistik, aging, filter, dan ekspor laporan            | **API, filter, CSV, dan unduhan PDF tersedia; validasi runtime menunggu staging** |
| **Bab 2.4**      | Sesi Super Admin, monitoring, dan aktivasi tenant        | **Sebagian; akses sesi belum sesuai SRS dan kuota/paket belum tersedia**   |

---

## 5. Panduan Tim & Progres Pengembangan

Status implementasi berdasarkan pemeriksaan kode dan uji lokal per **9 Desember 2026**:

| Tahap | Cakupan                                                                 | Status                                                                     |
| :---- | :---------------------------------------------------------------------- | :------------------------------------------------------------------------- |
| **1** | Isolasi tenant pada API privat                                          | **Selesai**                                                                |
| **2** | AppShell, halaman auth/portal, dan konfigurasi PWA                      | **Selesai; skor Lighthouse dan instalasi di perangkat belum diverifikasi** |
| **3** | Validasi dan penyimpanan bukti pembayaran di MinIO                      | **Selesai; bukan pemindaian malware**                                      |
| **4** | Integrasi Auth, pelanggan, dan rekening                                 | **Selesai**                                                                |
| **5** | Integrasi dashboard, invoice, laporan, portal publik, dan halaman owner | **Selesai; ekspor PDF laporan sudah dibuat, uji runtime menunggu staging** |
| **6** | Fitur SRS lanjutan                                                      | **Sebagian besar selesai; lihat pekerjaan tersisa**                        |

> Status "Selesai" pada tabel berarti implementasi ditemukan di source; bukan sign-off seluruh alur runtime atau konfigurasi produksi.

### Implementasi yang sudah tersedia

- **Auth dan sesi:** Login/register terhubung ke API; nama usaha, nama pemilik, jenis usaha, dan slug otomatis ditangani. `JWT_SECRET` wajib tersedia; aplikasi gagal tertutup jika variabelnya tidak ada.
- **Isolasi dan data owner:** API privat menggunakan tenant dari sesi; dashboard, pelanggan, rekening, invoice, verifikasi, kuitansi, pengaturan profil, dan laporan menggunakan API.
- **Portal publik:** Menggunakan invoice/token dan API pembayaran nyata; fallback `mockPublicInvoice` sudah tidak ada.
- **Fitur SRS Tahap 6:** `Prisma.Decimal`, penomoran invoice di server, PDF invoice/kuitansi, endpoint overdue, `AuditLog`, katalog, pembayaran manual, dan monitoring tenant tersedia.
- **PWA:** AppShell hanya diterapkan pada grup route owner. Manifest memakai `start_url: "/"`; root layout memuat metadata manifest dan mendaftarkan Service Worker.
- **Laporan:** Data dan filter terhubung ke API. Ekspor CSV dan PDF mengunduh berkas; PDF memakai data periode laporan dan filter daftar tagihan yang aktif.
- **Super Admin:** Dipisahkan pada grup rute terpisah `src/app/(super-admin)/admin/page.jsx` dengan layout tersendiri (`(super-admin)/layout.jsx`, tanpa `AppShell` milik tenant). `src/proxy.ts` membatasi sesi `SUPER_ADMIN` agar hanya mengakses `/admin`, `/api/admin/*`, dan `/api/auth/*`, serta menolak akses ke halaman dan API bisnis tenant (`403 Forbidden`). Pengaturan paket langganan (`FREE`/`PRO`/`ENTERPRISE`) dan kuota invoice bulanan (`monthlyInvoiceQuota`) juga telah diterapkan bersama akun khusus `superadmin@microdata.id`.

### Progres Development (lokal)

**Sudah dilakukan**

- [x] Uji manual `POST /api/cron/overdue` berhasil merespons HTTP 200 di lingkungan lokal. Ini menguji endpoint, bukan jadwal otomatis.
- [x] Audit source konfigurasi JWT, SMTP, dan MinIO/CORS. `JWT_SECRET` kini divalidasi minimal 32 byte; kode tidak dapat memastikan tingkat keacakannya. Temuan lain: SMTP dapat memakai mode simulasi; MinIO memiliki default development; konfigurasi CORS MinIO belum tersedia di repo. Nilai rahasia `.env` tidak diperiksa atau dicatat.
- [x] Pisahkan halaman/layout Super Admin ke `src/app/(super-admin)/admin/` dan isolasi akses halaman serta API tenant bagi sesi `SUPER_ADMIN` di `src/proxy.ts` sesuai SRS Bab 2.4.
- [x] Lengkapi fitur Super Admin untuk pengaturan paket langganan (`FREE` / `PRO` / `ENTERPRISE`) dan batas kuota invoice bulanan (`monthlyInvoiceQuota`) yang ditegakkan pada `POST /api/invoices`, beserta akun seed khusus `superadmin@microdata.id`.
- [x] Implementasi unduhan PDF laporan menggunakan React PDF; lint, type-check, dan build berhasil.

**Masih perlu dikerjakan sebelum staging**

- [x] Validasi `JWT_SECRET` yang kosong/kurang dari 32 byte ditolak; isi dengan nilai acak hasil generator sebelum staging.
- [ ] Tegaskan konfigurasi production: SMTP wajib tersedia (bukan simulasi) dan kredensial MinIO tidak memakai default development.

### Checklist Staging (setelah aplikasi di-deploy)

- [ ] Pasang environment variables di secret/config store host, bukan di repository: `JWT_SECRET` acak kuat, `NEXT_PUBLIC_APP_URL`, SMTP, MinIO, dan `CRON_SECRET` baru. Jangan gunakan kredensial development.
- [ ] Verifikasi email sungguhan terkirim ke penerima dan tautan invoice mengarah ke domain staging.
- [ ] Pastikan endpoint MinIO dapat dijangkau browser melalui HTTPS; atur CORS bucket hanya untuk origin staging yang benar, lalu uji upload bukti dan akses presigned URL.
- [ ] Konfigurasikan scheduler harian untuk `POST /api/cron/overdue` dengan header `x-cron-secret`; jalankan uji manual dan periksa log serta `updatedCount`.
- [ ] Verifikasi sesi Super Admin tidak dapat membuka data pelanggan, invoice, atau keuangan tenant.
- [ ] Verifikasi unduhan PDF dari browser staging, termasuk isi, periode, filter, dan berkas multi-halaman.
- [ ] Uji instalasi PWA, responsivitas, dan target Lighthouse PWA (>90) sesuai NFR-05.

> **Catatan keamanan upload:** validasi tipe/signature dan batas ukuran bukan pemindaian malware. Deployment juga bergantung pada endpoint MinIO dan aturan CORS yang dapat diakses browser.

### Pembersihan Server Actions lama

- Per **8 Desember 2026**, `src/server/actions/invoice.ts` dan `src/server/actions/payment.ts` sudah dihapus dari working tree dan tidak ditemukan lagi di `src/server/actions/`.
- Sebelum dihapus, kedua modul tersebut tidak memiliki pemanggil di `src/` dan memiliki kekurangan otorisasi tenant, presisi uang, serta pencatatan audit. Kekurangan itu tidak berlaku pada alur aktif yang memakai Route Handlers.
- Jika Server Actions dibuat kembali, gunakan pemeriksaan sesi/tenant, validasi input dan bukti, kalkulasi presisi, serta audit trail sebelum menghubungkannya ke UI.

### Verifikasi

- `npm run lint` **lulus** pada pemeriksaan 8 Desember 2026.
- `npm run build` **lulus** pada pemeriksaan 8 Desember 2026; seluruh 34 rute berhasil dikompilasi.
- `npx tsc --noEmit` dan pengujian runtime pernah dicatat lulus pada verifikasi sebelumnya; keduanya tidak dijalankan ulang saat pembaruan dokumen ini.

> 💡 **Standar Koding Tim:**
>
> - Selalu gunakan `components/ui/` untuk komponen visual murni.
> - Hindari membuat folder sembarangan seperti `dashboard/` atau `views/` di luar standar folder yang disepakati.
> - Pertahankan estetika Kitabisa mobile-first dengan kontras tinggi dan hindari penggunaan simbol mata uang asing.
