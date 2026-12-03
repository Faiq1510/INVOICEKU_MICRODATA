# 📘 Panduan Pengembangan & Progres Kode Tim — InvoiceKu

> **Proyek:** InvoiceKu (Multi-Tenant B2B Invoicing SaaS)  
> **Status:** UI prototype dan fondasi backend tersedia; beberapa layar masih memakai data mock dan belum terhubung ke API.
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
* **Fungsi Utama:** Menyediakan styling dasar aplikasi berbasis **Tailwind CSS v4** dan mendefinisikan keyframe animasi visual.
* **Fitur Penting:**
  - `@import "tailwindcss";`: Mengaktifkan compiler engine Tailwind v4.
  - `@keyframes currency-float`, `currency-drift`, `currency-pulse`: Animasi aksen ornamen visual rupiah/dolar transparan pada Hero Card agar dashboard tampil dinamis namun tetap profesional.
  - Custom utility classes untuk scrollbar tersembunyi (`no-scrollbar`) agar carousel kartu tagihan dapat digeser halus di mobile tanpa garis scrollbar yang mengganggu.

#### 2. `src/app/layout.jsx`
* **Fungsi Utama:** Root layout Next.js yang membungkus seluruh halaman aplikasi.
* **Peran Teknis:**
  - **Injeksi Font Poppins:** Menggunakan `next/font/google` dengan bobot `300, 400, 500, 600, 700, 800` dan variabel CSS `--font-poppins`.
  - **Root Layout:** Membungkus halaman dengan elemen `<html>` dan `<body>`, serta memuat font dan CSS global.
  - **Owner Layout:** `src/app/(owner)/layout.jsx` menerapkan `<AppShell>` pada halaman pemilik usaha saja.

---

### B. Layout Components (`src/components/layouts/`)

#### 3. `src/components/layouts/app-shell.jsx`
* **Fungsi Utama:** Frame induk (Shell) aplikasi berkonsep *Centered Mobile Screen*.
* **Fitur & Logika Kode:**
  - `max-w-[480px] min-h-screen bg-[#F8F9FF]`: Mengunci lebar aplikasi di 480px di tengah layar desktop dengan latar belakang lembut slate.
  - **Sticky Top Header:**
    - Logo / Brand tenant `InvoiceKu`.
    - Ikon Notifikasi (Bell) dengan indikator titik merah untuk peringatan bukti bayar baru.
    - Ikon Pengaturan (Settings) yang langsung mengarah ke `/settings`.
  - Mengintegrasikan `<BottomNav />` di layer paling bawah.

#### 4. `src/components/layouts/bottom-nav.jsx`
* **Fungsi Utama:** Dock navigasi melayang (*floating bottom dock*) dengan desain kaca kristal (*crystal glass*).
* **Fitur & Logika Kode:**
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
* **Fungsi Utama:** Menampilkan metrik eksekutif keuangan bisnis dalam format kartu gelap (*Dark Navy Glass*).
* **Parameter Props:**
  - `revenue` (number): Total pendapatan riil lunas terverifikasi.
  - `receivables` (number): Total piutang berjalan yang belum lunas.
  - `growth` (string): Persentase pertumbuhan dibanding bulan sebelumnya (contoh: `+18.4%`).
* **Fitur & Logika Kode:**
  - **Format Rupiah Standar:** Memanfaatkan `Intl.NumberFormat("id-ID")` untuk format mata uang lokal tanpa desimal.
  - **Informasi Transparan:** Dilengkapi badge periode (contoh: *Februari 2026*) dan perbandingan langsung antara uang yang sudah masuk vs uang yang masih di luar.

#### 6. `src/components/features/dashboard/section-carousel.jsx`
* **Fungsi Utama:** Komponen wadah (*container*) horizontal carousel untuk mengelompokkan invoice berdasarkan statusnya.
* **Parameter Props:**
  - `title` (string): Judul kategori (misal: "Lewat Tempo", "Perlu Verifikasi").
  - `count` (number): Jumlah tagihan di kategori tersebut.
  - `dotColor` (string): Warna titik status (rose, amber, sky, emerald).
  - `viewAllHref` (string): Link untuk membuka daftar lengkap.
  - `children` (ReactNode): Daftar kartu `<InvoiceCard />`.
* **Fitur & Logika Kode:**
  - **Carousel Snap Scroll:** Menerapkan CSS `snap-x snap-mandatory` dan `overflow-x-auto` yang memungkinkan swipe kartu yang mulus dan pas (*magnetik*) di layar sentuh.
  - **Navigasi Tombol Geser (`<` dan `>`):** Menggunakan `useRef` untuk mengontrol scroll programatik via tombol panah di desktop.

#### 7. `src/components/features/dashboard/invoice-card.jsx`
* **Fungsi Utama:** Kartu tagihan modular yang fleksibel untuk menampilkan 4 tahapan lifecycle invoice.
* **Parameter Props:**
  - `type`: `"OVERDUE"` | `"PENDING_VERIFICATION"` | `"SENT"` | `"PAID"`
  - `inv`: Objek data invoice (nomor, kategori, nama klien, proyek, tanggal, nominal, nomor telepon).
* **Konfigurasi Otomatis Berdasarkan `type`:**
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

* **Fungsi Utama:** Berfungsi sebagai *Page Orchestrator* yang merakit seluruh komponen di atas menjadi satu kesatuan dashboard yang hidup.
* **Peran Teknis:**
  - Menyediakan struktur data mock yang mencerminkan skema database PostgreSQL riil (`DUMMY_METRICS` & `INVOICE_SECTIONS`).
  - Mengatur susunan tampilan:
    1. **Greeting Bar:** Menampilkan nama tenant dan role (*Halo, Bagas Pratama • PT Solusi Digital Kreatif*).
    2. **Hero Financial Card:** Memanggil `<HeroBalance />`.
    3. **Sub-header Daftar Tagihan:** Counter total invoice aktif.
    4. **4 Carousel Lifecycle:** Merender carousel untuk kategori *Lewat Tempo*, *Perlu Verifikasi*, *Belum Bayar*, dan *Lunas Terverifikasi*.

---

### E. Service Backend & Database (`src/server/`)

#### 8. `src/server/db/prisma.ts`
* **Fungsi Utama:** Menyediakan koneksi database PostgreSQL via Prisma ORM.
* **Fitur:** Menerapkan **Global Singleton Pattern** (`globalThis.prisma`) agar pada proses *Hot Module Replacement (HMR)* Next.js di mode development tidak terjadi kebocoran koneksi (*database connection exhaustion*).

#### 9. `src/server/services/minio.ts`
* **Fungsi Utama:** Klien integrasi Object Storage S3-compatible (MinIO).
* **Fitur:** Menyiapkan bucket `invoiceku-receipts` secara otomatis untuk penyimpanan bukti pembayaran dan logo perusahaan tenant secara terisolasi.

---

## 4. Pemetaan Kesesuaian SRS (Software Requirements Specification)

Berikut adalah bukti kesesuaian kode saat ini terhadap dokumen spesifikasi kebutuhan sistem:

| ID Kebutuhan SRS | Deskripsi Kebutuhan | Komponen Implementasi | Status |
| :--- | :--- | :--- | :--- |
| **FR-02 & FR-04** | Identitas tenant dan pemilik pada dashboard | `src/app/(owner)/page.jsx` (data statis) | Mock UI; belum terhubung ke sesi/tenant |
| **FR-17** | Pengingat invoice via WhatsApp Click-to-Chat | `src/components/features/dashboard/invoice-card.jsx` | UI tersedia; masih memakai invoice mock |
| **FR-21** | Lifecycle status invoice | `src/components/features/dashboard/invoice-card.jsx` | UI status tersedia; alur belum terhubung |
| **FR-28** | Antrean verifikasi pembayaran | Carousel *Perlu Verifikasi* | Mock UI; belum terhubung ke API |
| **FR-33** | Metrik pendapatan riil dan piutang | `src/components/features/dashboard/hero-balance.jsx` | Mock UI; belum terhubung ke statistik API |

---

## 5. Panduan Tim & Langkah Pengembangan Berikutnya (Roadmap)

Untuk developer atau anggota tim yang melanjutkan pengembangan, ikuti urutan modul berikut:

```mermaid
flowchart TD
    A["Tahap 1: Dashboard & UI Shell (SELESAI)"] --> B["Tahap 2: Form Buat Invoice Baru (/invoices/new)"]
    B --> C["Tahap 3: Portal Publik Klien (/i/:token) & Upload Bukti"]
    C --> D["Tahap 4: Halaman Verifikasi Pembayaran (/invoices/:id/verify)"]
    D --> E["Tahap 5: Laporan Keuangan & Mutasi Rekening (/reports)"]
```

### Prioritas Integrasi Selanjutnya:
1. **Integrasi Invoice Form (`src/app/(owner)/invoices/new/page.jsx`):**
   - Simpan invoice ke database melalui satu jalur API/server yang konsisten.
   - Pusatkan kalkulasi item, diskon, dan pajak agar presisi finansial bisa diuji.
2. **Integrasi Portal Publik (`src/app/(public)/i/[token]/page.tsx`):**
   - Ganti fallback data mock dengan respons API yang tervalidasi.
   - Pastikan unggah bukti pembayaran tersimpan dan tercatat pada invoice terkait.
3. **Payment Verification Page:**
   - Tampilkan antrean pembayaran dari API dan rekonsiliasi melalui aturan server bersama.
   - Uji alur lunas, pembayaran sebagian, dan penolakan.

---

> 💡 **Standar Koding Tim:**
> - Selalu gunakan `components/ui/` untuk komponen visual murni.
> - Hindari membuat folder sembarangan seperti `dashboard/` atau `views/` di luar standar folder yang disepakati.
> - Pertahankan estetika Kitabisa mobile-first dengan kontras tinggi dan hindari penggunaan simbol mata uang asing.
