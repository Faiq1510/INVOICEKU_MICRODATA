# 📋 Product Requirements Document (PRD) & SRS — InvoiceKu

> **Nama Produk:** InvoiceKu — Sistem Invoice Multi-Tenant (SaaS)  
> **Versi Dokumen:** v2.0 (Resmi / Disetujui)  
> **Tanggal Rilis SRS:** 24 November 2026  
> **Organisasi:** PT Microdata Indonesia  
> **Standar Acuan:** IEEE Std 29148-2018  
> **Sumber Resmi:** `SRS_InvoiceKu_MultiTenant_v2.pdf`  

---

## 1. Pendahuluan & Visi Produk

### 1.1 Tujuan
Dokumen ini menjadi acuan resmi kebutuhan produk (*Product Requirements Document*) dan spesifikasi perangkat lunak (*Software Requirements Specification*) untuk **InvoiceKu**, platform *Software-as-a-Service (SaaS)* multi-tenant yang mengelola siklus penagihan lengkap (*Invoice-to-Payment Lifecycle*).

### 1.2 Ruang Lingkup Produk

#### Termasuk dalam Ruang Lingkup (*In-Scope*):
- **Multi-Tenant SaaS:** Isolasi ketat berbasis `tenant_id` pada basis data PostgreSQL bersama.
- **Siklus Penagihan 6 Tahap Penuh:**
  1. *Create Invoice* (Adaptive Form)
  2. *Send Invoice* (Email, WhatsApp URL Scheme, Tautan Publik)
  3. *Track Invoice* (`VIEWED` & `OVERDUE`)
  4. *Collect Payment* (Portal Web Klien & MinIO)
  5. *Reconcile Payment* (Verifikasi Manual Pemilik Usaha)
  6. *Financial Reporting* (Metrik, Aging Piutang, Ekspor)
- **Arsitektur Full-Stack Modern:** Next.js PWA (*Progressive Web App*), PostgreSQL, dan MinIO Object Storage.
- **Desain Fluid Responsive Mobile-First:** Antarmuka intuitif ala Kitabisa.com yang nyaman di ponsel dan produktif di desktop.
- **Portal Web Publik Klien:** Akses tanpa login berbasis token acak (`UUID v4`) untuk pratinjau invoice dan unggah bukti transfer.

#### Di Luar Ruang Lingkup (*Out-of-Scope Versi Awal*):
- Integrasi Payment Gateway pihak ketiga (Midtrans, Xendit, dll.) — pembayaran murni transfer rekening manual.
- WhatsApp Bot otomatisasi dua arah berbayar (digantikan oleh URL Scheme resmi `https://wa.me/...`).
- Pembukuan akuntansi umum (Buku Besar, Jurnal Umum, Neraca Saldo).
- Aplikasi mobile native (Android Java/Kotlin atau iOS Swift).

---

## 2. Target Pengguna & Model 3 Aktor

Target pasar utama meliputi **Freelancer, Konsultan, IT Developer, UMKM, Supplier, Retailer, Digital Agency, dan Kontraktor**.

| Peran | Ruang Lingkup | Hak Akses & Tanggung Jawab Utama |
| :--- | :--- | :--- |
| **Super Admin** | Platform Luas (PT Microdata) | Memantau seluruh tenant yang mendaftar, mengaktifkan/menangguhkan akun, dan mengatur kuota paket langganan SaaS. Tidak membuka data keuangan tenant. |
| **Pemilik Usaha** | 1 Organisasi / Bisnis Miliknya | Memegang kendali penuh operasional: mengatur profil usaha, mendaftarkan rekening bank tujuan, membuat & mengirim invoice, merekonsiliasi bukti transfer secara manual, dan melihat laporan keuangan. |
| **Pelanggan (Klien)** | 1 Lembar Invoice Terkait | Membuka tagihan via portal web publik aman (`/i/[token]`) tanpa login, mengunduh PDF resmi, melihat instruksi rekening bank, dan mengunggah foto bukti transfer. |

---

## 3. Fitur Utama Produk

### 3.1 Adaptive Invoicing Engine (3 Mode Tagihan)
| Mode Tagihan | Target Pengguna | Karakteristik & Kolom Input | Contoh Kasus |
| :--- | :--- | :--- | :--- |
| **Jasa (Service)** | Freelancer, Konsultan, IT Developer | Deskripsi Layanan, Satuan (`Jam`/`Hari`/`Paket`), Tarif/Rate, Total. Kolom diskon dan stok disembunyikan. | Jasa Pembuatan Website Penjualan (`1 Paket @ Rp 8.000.000`) |
| **Produk (Product)** | UMKM, Supplier, Retailer | Nama Barang/SKU, Kuantitas, Satuan (`Pcs`/`Box`), Harga Satuan, Diskon Item (`%`). | Box Packaging Hardbox (`500 Pcs @ Rp 15.000`) |
| **Proyek / Termin** | Digital Agency, Kontraktor | Nama Proyek, Nilai Total Kontrak, Tahap Termin (`DP`/`Progress`/`Pelunasan`), Bobot (`%`), dan Sisa Kontrak. | Termin 1 (DP 30%) Aplikasi Mobile (`Rp 18.000.000` dari Kontrak `Rp 60.000.000`) |

### 3.2 Dynamic Tax Toggle (Pajak Dinamis Per Invoice)
- **Toggle OFF (Default):** Nilai Pajak = `Rp 0`. `Total = Subtotal - Diskon` (untuk Freelancer & UMKM non-PKP).
- **Toggle ON:** Pilihan **PPN 11% / 12%**, **PPh 23 (2% jasa)**, atau tarif kustom. Dihitung otomatis: `(Subtotal - Diskon) × Tarif`.

### 3.3 Prinsip Desain Antarmuka (*Fluid Responsive Mobile-First*)
- **Mobile (Smartphone / PWA):** *Bottom Navigation Bar* untuk navigasi satu tangan, kartu invoice vertikal ringkas, form 1 kolom dengan *sticky bottom button*, dan *slide-up bottom sheet* untuk pemilihan rekening serta unggah bukti transfer.
- **Desktop / Laptop:** Sidebar navigasi di sebelah kiri, form pembuatan invoice 2 kolom (*input* + *Live Preview*), tabel data interaktif (*Data Grid*), dan *Split-View* pada halaman rekonsiliasi bukti transfer.

---

## 4. Spesifikasi Teknologi & Arsitektur

| Layer | Teknologi | Peran |
| :--- | :--- | :--- |
| **Frontend** | Next.js (App Router) + React + Tailwind CSS | Dasbor pemilik usaha dan portal publik klien. |
| **Mobile PWA** | Service Worker + Web Manifest | Instalasi langsung di home screen ponsel. |
| **Backend / Server** | Next.js Route Handlers & Server Actions (Node.js) | Logika bisnis, autentikasi sesi, dan isolasi `tenant_id`. |
| **Basis Data** | PostgreSQL (`NUMERIC(15, 2)`) + Prisma ORM | Integritas ACID dan akurasi finansial tanpa galat floating-point. |
| **Object Storage** | MinIO (S3-Compatible) | Penyimpanan mandiri berkas PDF invoice, kuitansi, dan bukti transfer via *Presigned URL*. |
| **Pembuatan PDF** | `@react-pdf/renderer` | Generasi dinamis PDF invoice dan kuitansi resmi. |
| **Layanan Email** | Nodemailer / Resend (SMTP) | Pengiriman email transaksi berisi tautan portal & lampiran PDF. |

---

## 5. Kebutuhan Fungsional (*Functional Requirements*)

### 5.1 Manajemen Tenant, Profil & Rekening Bank
- **FR-01:** Pengguna dapat mendaftar sebagai tenant baru dan otomatis menjadi Pemilik Usaha akun tersebut.
- **FR-02:** Pemilik Usaha dapat mengatur profil usaha: Nama, Logo, Alamat, No. Telepon, dan Format Penomoran Invoice.
- **FR-03:** Pemilik Usaha dapat mendaftarkan satu atau beberapa Rekening Bank Pembayaran (Bank, No. Rekening, Atas Nama, QRIS statis).
- **FR-04:** Sistem mengisolasi seluruh operasi basis data (CRUD) menggunakan `tenant_id` dari sesi login Pemilik Usaha.

### 5.2 Master Data Pelanggan
- **FR-05:** Pemilik Usaha dapat mengelola data pelanggan tetap: Nama Kontak, Perusahaan, Email, No. WhatsApp, dan Alamat.
- **FR-06:** Pemilik Usaha dapat menyimpan katalog item tersimpan (opsional) untuk produk dan jasa.

### 5.3 Siklus 1 — Create Invoice
- **FR-07:** Pemilik Usaha dapat membuat invoice dengan memilih Pelanggan Terdaftar atau menginput data Pelanggan *Ad-hoc* (langsung di tempat).
- **FR-08:** Sistem menyediakan pemilih Mode Invoice (`Jasa`, `Produk`, `Proyek/Termin`) yang menyesuaikan kolom secara adaptif.
- **FR-09:** Pada mode `Proyek/Termin`, sistem menyediakan input Nama Proyek, Total Nilai Kontrak, dan pencatatan sisa kontrak.
- **FR-10:** Sistem menyediakan *Toggle Switch* Pajak (`On`/`Off`). Jika `On`, persentase pajak dihitung otomatis.
- **FR-11:** Pemilik Usaha dapat memilih rekening bank tujuan yang dicantumkan pada instruksi pembayaran invoice.
- **FR-12:** Sistem menghasilkan nomor invoice unik per tenant dan *Secure Random Public Token* untuk tautan publik.
- **FR-13:** Sistem men-generate berkas PDF invoice resmi berlogo dan menyimpannya di MinIO.

### 5.4 Siklus 2 — Send Invoice
- **FR-14:** Sistem menyediakan fitur Kirim Email Otomatis ke email pelanggan dengan lampiran PDF dan tautan portal web.
- **FR-15:** Sistem menyediakan tombol Kirim via WhatsApp berbasis URL Scheme (`https://wa.me/...`) dengan draf pesan otomatis.
- **FR-16:** Sistem menyediakan tombol Salin Tautan Publik untuk dibagikan secara manual.
- **FR-17:** Status invoice otomatis berubah menjadi `SENT` setelah aksi pengiriman pertama kali dilakukan.

### 5.5 Siklus 3 — Track Invoice
- **FR-18:** Sistem otomatis mengubah status invoice menjadi `VIEWED` saat klien membuka tautan portal web pertama kali.
- **FR-19:** Sistem menjalankan scheduler harian untuk mengubah status menjadi `OVERDUE` jika melewati tanggal jatuh tempo dan belum lunas.
- **FR-20:** Dasbor menampilkan linimasa status tagihan secara kronologis dan transparan.

### 5.6 Siklus 4 — Collect Payment (Portal Web Klien & MinIO)
- **FR-21:** Klien dapat mengakses Portal Web Invoice menggunakan tautan publik tanpa registrasi/login.
- **FR-22:** Portal Web menampilkan instruksi transfer bank dan formulir unggah bukti transfer (nominal, tanggal, nama pengirim, foto berkas).
- **FR-23:** Berkas bukti transfer dialirkan langsung ke MinIO via *Presigned URL* dan tercatat pada tabel `payments`.
- **FR-24:** Status invoice otomatis berubah menjadi `PENDING_VERIFICATION` setelah bukti transfer berhasil diunggah klien.

### 5.7 Siklus 5 — Reconcile Payment (Verifikasi Pemilik Usaha)
- **FR-25:** Dasbor Pemilik Usaha menampilkan antrean verifikasi bukti bayar yang masuk.
- **FR-26:** Pemilik Usaha dapat mempratinjau foto bukti dari MinIO dan mencocokkannya secara manual dengan mutasi rekening bank riil.
- **FR-27:** Jika disetujui lunas: status menjadi `PAID` dan sistem menerbitkan Kuitansi Pembayaran Resmi (*PDF Receipt*).
- **FR-28:** Jika disetujui sebagian/DP: status menjadi `PARTIAL` dan sistem menghitung sisa tagihan secara otomatis.
- **FR-29:** Jika ditolak: Pemilik Usaha menyertakan alasan penolakan, status invoice kembali agar klien dapat mengunggah ulang.
- **FR-30:** Pemilik Usaha dapat mencatat pembayaran manual secara langsung dari dasbor tanpa melalui web portal klien.

### 5.8 Siklus 6 — Financial Reporting
- **FR-31:** Dasbor menyajikan metrik: Total Pendapatan Riil (*Verified*), Total Piutang Aktif (*AR*), dan Total *Overdue*.
- **FR-32:** Laporan *Aging Piutang* (Belum Jatuh Tempo, 1–30 hari, 31–60 hari, >60 hari).
- **FR-33:** Laporan keuangan dapat difilter berdasarkan rentang tanggal dan diekspor ke format Excel/CSV atau PDF.

---

## 6. Kebutuhan Non-Fungsional (*Non-Functional Requirements*)

| ID | Kategori | Standar Pemenuhan |
| :--- | :--- | :--- |
| **NFR-01** | Isolasi Data Tenant | Filter `tenant_id` ditegakkan otomatis pada setiap kueri database; kebocoran data lintas tenant dicegah mutlak. |
| **NFR-02** | Presisi Nilai Finansial | Menggunakan tipe `NUMERIC(15, 2)` di PostgreSQL tanpa galat *floating point*. |
| **NFR-03** | Keamanan Tautan Publik | Tautan publik memakai token acak *non-enumerable* (`UUID v4` / 128-bit). |
| **NFR-04** | Penyimpanan Objek MinIO | Berkas dipisah dalam direktori per tenant (`bucket/tenant_id/invoices/` dan `bucket/tenant_id/proofs/`). |
| **NFR-05** | Standar Responsif PWA | Mendukung instalasi PWA, responsif `360px` hingga desktop 4K, skor Lighthouse PWA > 90. |
| **NFR-06** | Waktu Muat & Batas File | Halaman termuat `< 2 detik` pada koneksi 4G; berkas bukti transfer maksimal `5 MB` (`JPG`, `PNG`, `PDF`). |
| **NFR-07** | Jejak Audit Aktivitas | Pencatatan riwayat perubahan status invoice, persetujuan pembayaran, dan pembatalan lengkap dengan *timestamp*. |

---

## 7. Alur Status Invoice & Entitas Data

### 7.1 State Machine Siklus Status Invoice
```text
DRAFT ──► SENT ──► VIEWED ──► PENDING_VERIFICATION
                                      │
          ┌───────────────────────────┼───────────────────────────┐
          ▼                           ▼                           ▼
   PARTIAL (DP/Termin) ◄─────► PAID (Lunas Penuh)         OVERDUE / VOID
```

### 7.2 Entitas Relasional PostgreSQL
- **`tenants`**: `id` (UUID PK), `name`, `slug`, `logo_url`, `created_at`
- **`clients`**: `id` (UUID PK), `tenant_id` (FK), `name`, `email`, `phone`, `company`, `address`
- **`bank_accounts`**: `id` (UUID PK), `tenant_id` (FK), `bank_name`, `number`, `holder`, `qris_url`
- **`invoices`**: `id` (UUID PK), `tenant_id` (FK), `client_id` (FK), `invoice_number`, `status`, `total`, `paid`, `tax_enabled`
- **`invoice_items`**: `id` (UUID PK), `invoice_id` (FK), `title`, `desc`, `qty`, `unit`, `unit_price`, `amount`
- **`payments`**: `id` (UUID PK), `invoice_id` (FK), `amount`, `payment_date`, `proof_minio_path`, `status`
