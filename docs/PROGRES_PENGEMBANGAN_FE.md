# Laporan Progres Pengembangan Frontend — InvoiceKu (Branch `FE`)

Dokumen ini merangkum seluruh pekerjaan implementasi antarmuka dan fitur frontend yang dikerjakan pada branch `FE` setelah sinkronisasi awal repositori hingga kondisi siap *push*.

---

## 1. Ringkasan Modul yang Diselesaikan

| Modul / Rute | File Utama | Status |
| :--- | :--- | :--- |
| **Shell & Navigasi Global** | `src/components/layouts/app-shell.jsx`, `auth-shell.jsx`, `bottom-nav.jsx`, `src/app/globals.css` | Selesai |
| **Masuk Akun (`/login`)** | `src/app/(auth)/login/page.jsx`, `src/components/forms/login-form.jsx` | Selesai (UI & validasi klien) |
| **Daftar Akun (`/register`)** | `src/app/(auth)/register/page.jsx`, `src/components/forms/register-form.jsx` | Selesai (UI & validasi klien) |
| **Laporan Keuangan (`/reports`)** | `src/app/reports/page.jsx`, `src/components/ui/reports-client.jsx` | Selesai (UI & interaksi klien) |
| **Data Pelanggan (`/clients`)** | `src/app/clients/page.jsx`, `src/components/ui/clients-client.jsx`, `src/components/forms/client-form.jsx` | Selesai (UI & CRUD klien) |
| **Rekening & QRIS (`/settings/bank`)** | `src/app/settings/bank/page.jsx`, `src/components/ui/bank-accounts-client.jsx`, `src/components/forms/bank-account-form.jsx` | Selesai (UI & CRUD klien) |
| **Tambah Invoice (`/invoices/new`)** | `src/app/invoices/new/page.jsx`, `src/components/forms/invoice-form.jsx` | Selesai (UI & kalkulasi klien) |

---

## 2. Rincian Implementasi per Bagian

### A. Shell, Gaya Global & Navigasi Bawah
- **`src/components/layouts/app-shell.jsx`**: Menambahkan deteksi rute minimal (`MINIMAL_SHELL_PREFIXES`: `/login`, `/register`, `/i/`) agar header dashboard dan `<BottomNav />` tidak tampil pada halaman autentikasi maupun portal publik.
- **`src/components/layouts/auth-shell.jsx`**: Shell bersama untuk `/login` dan `/register` agar logo `InvoiceKu`, badge `Portal Bisnis`, tab switch `Masuk` / `Daftar`, tipografi, dan footer trust badge (`TLS 1.3 & ISO 27001`) tampil seragam.
- **`src/components/layouts/bottom-nav.jsx`**: Memperbarui urutan 5 menu navigasi utama menjadi:
  1. **Beranda** (`/`)
  2. **Pelanggan** (`/clients`)
  3. **Tambah Invoice** (`/invoices/new` — tombol tengah *floating orb*)
  4. **Rekening** (`/settings/bank`)
  5. **Laporan** (`/reports`)
- **`src/app/globals.css`**: Menambahkan utilitas `.no-scrollbar` agar carousel dan baris filter horizontal tampil bersih tanpa scrollbar bawaan browser.

### B. Halaman Autentikasi (`/login` & `/register`)
- **`src/app/(auth)/login/page.jsx` & `src/components/forms/login-form.jsx`**:
  - Form login dengan input **Email Bisnis**, **Kata Sandi** + tombol toggle lihat/sembunyikan kata sandi, opsi **Ingat perangkat ini**, tombol **Lupa kata sandi?**, tombol **Masuk ke Akun**, serta tombol **Masuk dengan Google Workspace**.
- **`src/app/(auth)/register/page.jsx` & `src/components/forms/register-form.jsx`**:
  - Form pendaftaran tenant baru sesuai kebutuhan bisnis: **Nama Usaha / Perusahaan**, **Nama Lengkap Pemilik**, **Jenis Usaha** (*Freelancer*, *Digital Agency*, *UMKM*, *Kontraktor*, *Supplier*, *Konsultan*), **Email Bisnis**, **Kata Sandi** (minimal 8 karakter + toggle), info peran **Owner**, dan checkbox persetujuan **Syarat & Ketentuan / Kebijakan Privasi**.

### C. Halaman Laporan Keuangan (`/reports`)
- **`src/app/reports/page.jsx` & `src/components/ui/reports-client.jsx`**:
  - Header navy terintegrasi dengan pilihan periode cepat (*Bulan Ini*, *2 Bulan*, *Kuartal 1*, *6 Bulan*) dan **Bottom Sheet Filter** (rentang periode, pencarian klien/nomor invoice, **Mode Invoice**, serta **Rekening Pembayaran**).
  - Carousel 3 kartu metrik (*Pendapatan Terverifikasi*, *Piutang Berjalan*, *Lewat Jatuh Tempo*) dengan `scroll-px-4` dan indikator slide interaktif.
  - Grafik batang **Tren Pendapatan Bulanan** (Sep–Feb) dengan sumbu Y terpisah di sisi kanan serta detail nominal saat batang diketuk.
  - Ringkasan **Masuk per Rekening & QRIS** (*Bank BCA*, *Bank Mandiri*, *QRIS Statis*) sesuai model `BankAccount`.
  - **Aging Piutang (4 Kategori)** yang dapat diketuk untuk menyaring **Daftar Tagihan Tertunda**.
  - Kartu tagihan tertunda dengan aksi langsung **Tagih WA** (`wa.me`) atau **Verifikasi Bukti**, serta bar ekspor **Unduh Excel** (mengunduh file `.csv`) dan **Unduh PDF** (`window.print()`).

### D. Halaman Data Pelanggan (`/clients`)
- **`src/app/clients/page.jsx`, `src/components/ui/clients-client.jsx`, & `src/components/forms/client-form.jsx`**:
  - Ringkasan **Total Pelanggan** & **Total Piutang**, pencarian instan (nama, perusahaan, email, nomor WhatsApp), dan filter status (*Semua*, *Ada Piutang*, *Lewat Tempo*, *Lunas*).
  - Kartu klien menampilkan inisial, PIC, badge status, total ditagih vs sisa piutang, dan 3 aksi cepat (**WhatsApp** via `wa.me`, **Buat Invoice** ke `/invoices/new?clientId=...`, serta **Detail**).
  - Bottom Sheet untuk **Tambah**, **Edit**, **Detail**, dan **Hapus** pelanggan sesuai field model `Client` di `prisma/schema.prisma`, disertai proteksi penghapusan jika pelanggan sudah memiliki riwayat invoice (`onDelete: Restrict`).

### E. Halaman Rekening & Pembayaran (`/settings/bank`)
- **`src/app/settings/bank/page.jsx`, `src/components/ui/bank-accounts-client.jsx`, & `src/components/forms/bank-account-form.jsx`**:
  - Ringkasan **Rekening Aktif** & **QRIS Statis Terpasang** untuk tujuan transfer manual.
  - Kartu rekening bank (`BCA`, `Mandiri`, `BRI`, dll.) dengan salin nomor rekening 1-tap, toggle status **Aktif / Nonaktif**, pratinjau gambar **QRIS Statis**, serta Bottom Sheet **Tambah / Edit / Hapus** rekening sesuai model `BankAccount`.

### F. Halaman Tambah Invoice Adaptif (`/invoices/new`)
- **`src/app/invoices/new/page.jsx` & `src/components/forms/invoice-form.jsx`**:
  - Selector 3 mode adaptif (**Jasa**, **Produk**, **Proyek / Termin**) yang menyesuaikan satuan default dan menampilkan panel **Detail Proyek & Nilai Kontrak** (*Nama Proyek*, *Total Kontrak*, persentase porsi tagihan) khusus mode Proyek.
  - Pemilihan klien (mendukung `?clientId=...`), tanggal terbit & jatuh tempo dengan preset cepat (`+7 Hari`, `+14 Hari`, `+30 Hari`), serta pilihan rekening tujuan.
  - Baris item dinamis (`InvoiceItem`: nama, deskripsi opsional, qty, satuan, diskon %, harga satuan), diskon nominal tambahan, serta switch pajak (**PPN 11%**, **PPN 12%**, **PPh 23 -2%**, atau tarif kustom).
  - Estimasi total tagihan real-time, modal **Pratinjau**, simpan **Draf** / **Terbitkan Invoice**, dan tombol kirim ringkasan via **WhatsApp**.

---

## 3. Verifikasi & Batasan Saat Ini

- **Build & Lint:** Sudah diverifikasi dengan `npm run lint` dan `npm run build` (lolos tanpa error; rute `/`, `/clients`, `/invoices/new`, `/login`, `/register`, `/reports`, dan `/settings/bank` berhasil di-build).
- **Status Integrasi Backend:** Seluruh form, filter, dan CRUD pada halaman di atas masih berjalan pada state sisi klien menggunakan data contoh statis dan belum dihubungkan ke PostgreSQL (Prisma Server Actions) maupun MinIO.
- **Tahap Pengembangan Berikutnya:**
  1. Menghubungkan Server Actions & query Prisma ke database PostgreSQL dan bucket MinIO.
  2. Membangun halaman lanjutan: Portal Publik Klien (`/i/[token]`), Verifikasi Pembayaran (`/invoices/[id]/verify`), Detail/Daftar Invoice (`/invoices`, `/invoices/[id]`), dan Pengaturan Profil (`/settings`).

---

## 4. Pembaruan Lanjutan — Penyelarasan UI Emerald Tactile & Penyempurnaan Fitur (Branch `main`, 14 Desember 2026)

Setelah penggabungan kode backend & frontend di branch `main` (tema **Lunasin — Emerald Tactile Glassmorphism** `#00543A` / `#0D6E4E`), dilakukan penyelarasan menyeluruh pada tampilan UI, posisi modal, tombol 3D, serta kelengkapan fungsi interaktif di halaman-halaman berikut:

### A. Perbaikan Awal & Verifikasi Dasar Branch `main`
- **`src/app/layout.jsx`**: Memperbaiki typo pada baris pertama (`lanjy//`) agar kompilasi `next build` berjalan normal.

### B. Penyeragaman Navigasi Bawah (`BottomNav`) & Animasi
- **`src/components/layouts/bottom-nav.jsx`**, **`src/components/layouts/app-shell.jsx`**, & **`src/app/globals.css`**:
  - Menyeragamkan seluruh tombol `BottomNav` (4 slot seimbang tanpa tombol bulat menonjol terpisah dan tanpa tombol `Menu`) dengan urutan: **Ringkasan** (`/`), **Buat** (`/invoices/new`), **Lacak** (`/invoices`), dan **Bayar** (`/payments`).
  - Menerapkan tema kaca emerald (`bg-white/90 backdrop-blur-xl`), pil aktif `#E5F2EA`, indikator garis aktif `#00543A`, efek tekan `active:scale-90`, serta keyframe **`animate-nav-pop`** (dengan dukungan `prefers-reduced-motion`).
  - Menyesuaikan ruang bawah konten `AppShell` menjadi `pb-[88px]`.

### C. Redesign & Pelengkapan Fitur Halaman Buat Invoice (`/invoices/new`)
- **`src/app/(owner)/invoices/new/page.jsx`** & **`src/components/features/invoices/invoice-form.jsx`**:
  - Menyelaraskan seluruh tampilan dari palet navy/biru ke tema **Emerald Tactile Glassmorphism** (`heroStyle`, `cardStyle`, `primaryBtnStyle`, `pillBtnStyle`).
  - Menambahkan/menyempurnakan fungsi interaktif:
    - Tombol **Auto** untuk mengambil nomor invoice berikutnya via `InvoiceApi.nextNumber()` serta tombol **Reset Form** (`RotateCcw`).
    - Ringkasan kontak klien terpilih (PIC, email, WhatsApp) dan dukungan input alamat pada mode **+ Klien Baru** (*ad-hoc*).
    - Indikator aktif pada preset tempo (**Hari Ini**, **+7 Hari**, **+14 Hari**, **+30 Hari**).
    - Opsi **Tanpa Rekening (Tunai / Lainnya)** dan badge indikator **QRIS Statis** pada rekening tujuan.
    - Progress bar porsi kontrak serta tombol isi cepat **DP 30%**, **Termin 50%**, dan **Pelunasan 100%** untuk mode **Proyek / Termin**.
    - Fitur **Duplikat Baris** (`Copy`), indikator simpan ke katalog (`CatalogApi.create`), diskon item (`%`) di seluruh mode, dan input nominal ber-prefix `Rp`.
    - **Toggle switch** pajak (`PPN 11%`, `PPN 12%`, `PPh 23 -2%`, `0%`, atau tarif kustom).
  - Memperbaiki modal **Pratinjau Invoice** & **Hasil Terbit** ke posisi rata tengah dengan **`z-[60]`** agar tidak tertutupi `BottomNav`, dilengkapi ringkasan dokumen tagihan, aksi langsung **Terbitkan Invoice**, **Salin Tautan**, **Portal Klien**, **Kirim Email + PDF**, **Kirim WhatsApp**, **Detail**, dan **Buat Lagi**.

### D. Penyelarasan Halaman Rincian Invoice (`/invoices/[id]`)
- **`src/app/(owner)/invoices/[id]/page.jsx`**:
  - Mengubah header hero saldo (*Total*, *Terbayar*, *Sisa*), kartu **Kirim & Bagikan Tagihan**, banner verifikasi, rincian item, info rekening tujuan, serta garis dan titik **Linimasa Status & Audit** menjadi tema **Emerald Tactile Glassmorphism** dengan tombol pill 3D seragam.

### E. Perbaikan Tombol Timbul & Modal di Halaman Bayar (`/payments`)
- **`src/app/(owner)/payments/page.jsx`**:
  - Menambahkan **`pillStyle`** 3D timbul pada tab yang sedang tidak aktif (**Rekonsiliasi** / **Catat Manual**) dan tombol **Rincian** agar tidak tampak rata/menyatu dengan latar belakang.
  - Memperbaiki modal **Catat Pembayaran Manual** ke posisi rata tengah dengan **`z-[60]`** agar tombol **Batal** dan **Simpan Pembayaran** tampil penuh di atas `BottomNav`, menyelaraskan gaya input (`#DBE5DD`, `#F7FAF5`, prefix `Rp`), serta menambahkan tombol cepat **`DP 50%`** dan **`Lunas`**.

### F. Penyelarasan & Peningkatan Halaman Verifikasi Bukti Bayar (`/invoices/[id]/verify`)
- **`src/app/(owner)/invoices/[id]/verify/page.jsx`**:
  - Mengubah tampilan halaman verifikasi ke **Emerald Hero Card**, kartu 3D glass, dan tombol pill 3D (**Setujui Lunas**, **Setujui DP**, **Tolak Bukti Pembayaran**).
  - Menambahkan panel **Tujuan Transfer Seharusnya** (rekening penerima), tampilan catatan pengirim (`notes`), penanganan fallback gambar rusak (`onError`) saat MinIO tidak aktif/gambar gagal dimuat, preset cepat alasan penolakan, serta daftar **Riwayat Verifikasi** sebelumnya.

### G. Status Verifikasi Terakhir (14 Desember 2026)
- **`npm run lint`**: Lolos dengan `0 errors` (6 warning *unused vars* bawaan pada `src/components/layouts/app-shell.jsx`).
- **`npm run build`**: Lolos (`exit code 0`), seluruh 35 rute halaman dan API Next.js berhasil dibangun.

---

## 5. Pembaruan Lanjutan — Integrasi Supabase, Super Admin Monitoring, Perbaikan Auth & Deploy Vercel (Branch `main`, 23 Desember 2026)

### A. Migrasi Database PostgreSQL & Object Storage ke Supabase
- **`prisma/schema.prisma`**, **`package.json`**, & **`.env.example`**:
  - Menambahkan `directUrl = env("DIRECT_URL")` untuk sinkronisasi skema lewat port `5432` sementara runtime memakai Transaction Pooler (`6543` dengan `pgbouncer=true&connection_limit=5&connect_timeout=30&pool_timeout=30`).
  - Menyelaraskan skema `Tenant` dan model `Project` (`projects` + `invoices.projectId`) ke database Supabase via `npx prisma db push` tanpa menghapus data existing.
  - Menambahkan `"postinstall": "prisma generate"` pada `package.json` untuk build otomatis di Vercel.
- **`src/server/services/minio.ts`**, **`src/app/api/upload/proof-url/route.ts`**, **`src/app/(public)/i/[token]/page.tsx`**, & **`src/app/(owner)/invoices/[id]/verify/page.jsx`**:
  - Memindahkan penyimpanan upload bukti pembayaran, validasi *magic bytes*, *Signed View URL*, upload PDF invoice/kuitansi, serta download buffer QRIS PDF ke **Supabase Storage REST API** (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET="invoiceku"`).
  - Mendukung format key modern (`sb_secret_...`) maupun legacy (`service_role`), dengan fallback MinIO lokal hanya untuk pengembangan saat key Supabase belum diisi.

### B. Konsol Monitoring Super Admin Terisolasi (`/admin`)
- **`src/app/(super-admin)/layout.jsx`**, **`src/app/(super-admin)/admin/page.jsx`**, **`src/app/api/admin/tenants/route.ts`**, **`src/lib/api.ts`**, **`src/proxy.ts`**, & **`prisma/seed.js`**:
  - Memisahkan halaman Super Admin ke route group `(super-admin)` bergaya mobile-first (`max-w-[480px]`, palet hijau emerald) dan menghapus rute lama `src/app/(owner)/admin/page.jsx`.
  - Menghadirkan dashboard monitoring non-finansial: ringkasan status dokumen per tenant (tanpa nominal Rupiah), indikator aktivitas terakhir & tenant yang perlu perhatian, detail informasi + daftar user tenant (*read-only*), linimasa `AuditLog` lintas platform, serta kontrol darurat aktif/tangguhkan akun beserta konfirmasi bottom-sheet.
  - Menambahkan proteksi role di `src/proxy.ts` (`SUPER_ADMIN` terisolasi ke `/admin` & `/api/admin/*`, `OWNER` tidak dapat mengakses `/admin` maupun `/api/admin/*`) dan seed akun `superadmin@microdata.id`.

### C. Perbaikan Redirect Auth, Link Email & Build Next.js 16
- **`src/components/features/auth/auth-shell.jsx`**, **`login-form.jsx`**, **`register-form.jsx`**, **`settings-dropdown.jsx`**, **`business-profile-form.jsx`**, & **`src/app/api/auth/logout/route.ts`**:
  - Menonaktifkan prefetch pada `<Link href="/" prefetch={false}>` di halaman auth agar Router Cache tidak menyimpan redirect `307 -> /login`.
  - Menggunakan `window.location.replace(...)` setelah login, registrasi, dan logout serta menyamakan atribut cookie `secure` / `sameSite` agar sesi `HttpOnly` langsung aktif tanpa tersangkut di halaman `/login`.
- **`src/app/api/invoices/[id]/send-email/route.ts`**: Menambahkan `resolvePublicOrigin(request)` agar tautan portal publik pada email selalu mengikuti host/domain yang aktif (termasuk URL production Vercel).
- **`src/components/layouts/app-shell.jsx`**: Membungkus `SettingsDropdown` dengan `<Suspense>` agar prerender Next.js 16 (`next build`) lolos pada rute dinamis seperti `/invoices/[id]`.

### D. Verifikasi & Status Deployment (23 Desember 2026)
- **`npx tsc --noEmit` & `npm run lint`**: Lolos (`0 errors`, 1 warning bawaan `jsx-a11y/alt-text` pada `src/server/services/pdf.tsx`).
- **`npm run build`**: Lolos (`exit code 0`), seluruh **38 rute/halaman** berhasil dikompilasi.
- **Uji Runtime & Production Vercel (`https://josjis-775f.vercel.app`)**: Aplikasi aktif di Vercel dan terhubung ke PostgreSQL & Storage Supabase; pengujian HTTP pada `/login`, `/api/auth/login`, `/api/stats`, `/api/invoices/[id]/pdf`, `/api/upload/proof-url`, `/admin`, dan `/api/admin/tenants` mengembalikan `200 OK`.

---

## 6. Perbaikan UI & Sinkronisasi Environment Lokal (Branch `main`, 23 Desember 2026)

### A. Sinkronisasi Environment Lokal ke Supabase
- **`.env`**: Memperbarui konfigurasi lokal dengan kredensial PostgreSQL Supabase (`DATABASE_URL`, `DIRECT_URL`), Supabase Storage (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET`), `JWT_SECRET`, serta `SMTP_*` sehingga registrasi/login lokal tidak lagi mengalami kesalahan server.
- **Verifikasi Koneksi**: `prisma.tenant.count()` terhubung ke Supabase (`Tenant count: 5`).

### B. Perbaikan Spacing Filter Pill Halaman Lacak Invoice (`/invoices`)
- **`src/app/globals.css`**: Memulihkan utilitas `.no-scrollbar` agar baris filter horizontal tampil bersih tanpa scrollbar bawaan yang mepet di bawah tombol.
- **`src/app/(owner)/invoices/page.jsx`**: Menyesuaikan padding pada deretan pill filter agar tidak terlalu rapat dengan garis pembatas bawah.

### C. Penyederhanaan Pilihan Satuan Mode Proyek / Termin (`/invoices/new`)
- **`src/components/features/invoices/invoice-form.jsx`**: Menghapus opsi `"%"` dari `unitOptions` pada mode `project_milestone`, sehingga pilihan **Satuan** menjadi `["termin", "paket"]`.

### D. Verifikasi Terakhir (23 Desember 2026)
- **`npx tsc --noEmit`**: Lolos tanpa error.
- **`npm run lint`**: Lolos dengan `0 errors` (1 warning bawaan `jsx-a11y/alt-text` pada `src/server/services/pdf.tsx` baris 596).
- **`npm run build`**: Lolos (`exit code 0`), seluruh **38/38** halaman statis & rute API berhasil dikompilasi.


