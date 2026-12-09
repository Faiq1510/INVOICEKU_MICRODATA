# ⚙️ Progres & Dokumentasi Teknis Backend — InvoiceKu

> **Proyek:** InvoiceKu (Multi-Tenant B2B Invoicing SaaS)  
> **Branch Asal:** `origin/dino` (Digabungkan ke `fe-be`)  
> **Acuan Spesifikasi:** `SRS_InvoiceKu_MultiTenant_v2.pdf` (SRS Versi 2.0)  

---

## 1. Ringkasan Progres Backend

Tim backend telah membangun fondasi penuh sisi server (*Full-Stack Next.js Route Handlers & Server Actions*) dengan isolasi data multi-tenant (`tenantId`), autentikasi berbasis JWT HTTP-Only Cookie, database PostgreSQL melalui Prisma ORM, penyimpanan objek MinIO (S3-Compatible), serta layanan pengiriman email SMTP.

---

## 2. Database, Seeder & Infrastruktur Kontainer

### A. Skema Database (`prisma/schema.prisma`)
Menggunakan PostgreSQL dengan presisi finansial mutlak `@db.Decimal(15, 2)` (`NUMERIC(15, 2)`) dan isolasi `tenantId` pada seluruh entitas bisnis:

| Model | Nama Tabel | Fungsi & Catatan Teknis |
| :--- | :--- | :--- |
| `Tenant` | `tenants` | Data organisasi/bisnis (`id`, `name`, `slug`, `logoUrl`). |
| `User` | `users` | Akun pengguna terkait `tenantId`, password terenkripsi (`passwordHash`), `role` (`OWNER \| ADMIN \| STAFF`). |
| `BankAccount` | `bank_accounts` | Rekening bank manual & `qrisImageUrl` milik tenant (`isActive`). |
| `Client` | `clients` | Master data pelanggan tetap (`name`, `companyName`, `email`, `phone`, `address`) terikat `tenantId`. |
| `Invoice` | `invoices` | Data tagihan utama dengan `publicToken` (UUID unik), `invoiceMode` (`service \| product \| project_milestone`), `status` (`DRAFT`, `SENT`, `VIEWED`, `PENDING_VERIFICATION`, `PARTIAL`, `PAID`, `OVERDUE`, `VOID`), pajak dinamis (`taxEnabled`, `taxRate`, `taxAmount`), `projectName`, `contractTotal`, `pdfMinioPath`, dan `viewedAt`. |
| `InvoiceItem` | `invoice_items` | Rincian item baris pada setiap invoice. |
| `Payment` | `payments` | Catatan transaksi pembayaran dan path bukti transfer MinIO untuk proses rekonsiliasi. |

### B. Seeder & Kontainer
- **`prisma/seed.js`**: Seeder data awal untuk keperluan pengembangan dan pengujian (termasuk akun default `admin@microdata.id`).
- **`docker-compose.yml`**: Konfigurasi layanan kontainer lokal untuk **PostgreSQL** (`5432`) dan **MinIO** (`9000` API / `9001` Console).

---

## 3. Keamanan, Autentikasi & Middleware

- **`src/lib/auth.ts`**: Pengelolaan sesi JWT menggunakan library `jose` (`verifySession`, penandatanganan token sesi cookie `ik_session`).
- **`src/middleware.ts`**:
  - Membebaskan rute publik (`/`, `/login`, `/register`, `/i/`, `/api/auth/`, `/api/public/`).
  - Memverifikasi cookie JWT `ik_session` pada rute terproteksi dan mengarahkan ke `/login` jika tidak valid.
  - Menginjeksi header identitas sesi (`x-user-id`, `x-tenant-id`, `x-user-name`, `x-user-role`) ke request untuk dipakai API route handlers.

---

## 4. Daftar Endpoint API (`src/app/api/`)

### A. Autentikasi (`/api/auth/`)
| Method | Endpoint | File | Fungsi |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | `src/app/api/auth/register/route.ts` | Registrasi tenant baru dan user pemilik usaha (hash password `bcryptjs`). |
| `POST` | `/api/auth/login` | `src/app/api/auth/login/route.ts` | Verifikasi kredensial & set HTTP-Only JWT cookie `ik_session`. |
| `POST` | `/api/auth/logout` | `src/app/api/auth/logout/route.ts` | Menghapus sesi cookie `ik_session`. |
| `GET` | `/api/auth/me` | `src/app/api/auth/me/route.ts` | Mengambil data profil user & tenant yang sedang login. |

### B. Master Data & Statistik
| Method | Endpoint | File | Fungsi |
| :--- | :--- | :--- | :--- |
| `GET`, `POST` | `/api/banks` | `src/app/api/banks/route.ts` | Mengambil daftar dan menambah rekening bank pembayaran milik tenant. |
| `GET`, `POST` | `/api/clients` | `src/app/api/clients/route.ts` | Mengambil daftar dan menambah master data pelanggan milik tenant. |
| `GET` | `/api/stats` | `src/app/api/stats/route.ts` | Menghitung ringkasan metrik dasbor: `activeInvoices`, `totalAR` (piutang), `verifiedRevenue` (pendapatan terverifikasi), dan `totalClients`. |

### C. Manajemen Invoice (`/api/invoices/`)
| Method | Endpoint | File | Fungsi |
| :--- | :--- | :--- | :--- |
| `GET`, `POST` | `/api/invoices` | `src/app/api/invoices/route.ts` | Mengambil daftar invoice tenant & membuat invoice baru (3 mode adaptif + pajak). |
| `GET` | `/api/invoices/[id]` | `src/app/api/invoices/[id]/route.ts` | Mengambil detail lengkap satu invoice milik tenant. |
| `PATCH` | `/api/invoices/[id]/status` | `src/app/api/invoices/[id]/status/route.ts` | Memperbarui status invoice (misal `DRAFT` ➔ `SENT` / `VOID`). |
| `POST` | `/api/invoices/[id]/send-email` | `src/app/api/invoices/[id]/send-email/route.ts` | Mengirim email tagihan HTML ke klien via Nodemailer. |

### D. Portal Publik Klien & Rekonsiliasi Pembayaran
| Method | Endpoint | File | Fungsi |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/public/invoices/[token]` | `src/app/api/public/invoices/[token]/route.ts` | Mengambil data invoice publik tanpa login via `publicToken` & mencatat `VIEWED`. |
| `POST` | `/api/public/payments/proof` | `src/app/api/public/payments/proof/route.ts` | Menyimpan data konfirmasi transfer klien & mengubah status menjadi `PENDING_VERIFICATION`. |
| `GET` | `/api/payments/pending` | `src/app/api/payments/pending/route.ts` | Mengambil daftar antrean pembayaran yang menunggu verifikasi pemilik usaha. |
| `POST` | `/api/payments/[id]/reconcile` | `src/app/api/payments/[id]/reconcile/route.ts` | Memproses rekonsiliasi pembayaran (`PAID`, `PARTIAL`, atau `REJECTED`). |

### E. Object Storage MinIO (Presigned URLs)
| Method | Endpoint | File | Fungsi |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/upload/proof-url` | `src/app/api/upload/proof-url/route.ts` | Menghasilkan **Presigned PUT URL** agar klien dapat mengunggah bukti transfer langsung ke MinIO. |
| `GET` | `/api/files/view-url` | `src/app/api/files/view-url/route.ts` | Menghasilkan **Presigned GET URL** agar pemilik usaha dapat melihat foto bukti transfer dari MinIO. |

---

## 5. Layanan Server, Actions & Utilitas

- **Server Actions:**
  - `src/server/actions/invoice.ts`
  - `src/server/actions/payment.ts`
- **Server Services & DB:**
  - `src/server/db/prisma.js` — Prisma Client singleton.
  - `src/server/services/minio.js` — Klien MinIO S3-Compatible.
  - `src/server/services/email.ts` — Layanan pengiriman email HTML via Nodemailer.
- **Library Utilitas (`src/lib/`):**
  - `src/lib/auth.ts` — Helper sesi & JWT (`jose`).
  - `src/lib/format.ts` — Format mata uang Rupiah, tanggal, dan penomoran invoice.
  - `src/lib/api.ts` — Helper pemanggil API sisi klien.

---

## 6. Pemetaan & Gap Terhadap Dokumen SRS v2.0

### A. Sudah Terpenuhi di Backend
- Isolasi multi-tenant `tenantId` (`FR-04`, `NFR-01`) dan tipe finansial `NUMERIC(15, 2)` (`NFR-02`).
- Registrasi, login, rekening bank, dan master pelanggan (`FR-01`, `FR-03`, `FR-05`).
- Pembuatan invoice 3 mode + pajak dinamis + token publik acak (`FR-08`–`FR-12`, `NFR-03`).
- Pengiriman email & tracking status `SENT` / `VIEWED` (`FR-14`, `FR-17`, `FR-18`).
- Portal klien tanpa login, upload bukti ke MinIO via Presigned URL, dan rekonsiliasi `PAID` / `PARTIAL` / `REJECTED` (`FR-21`–`FR-26`, `FR-28`, `FR-29`).
- Ringkasan statistik dasar dasbor (`FR-31`).

### B. Belum Dikerjakan / Perlu Dilengkapi (Gap SRS v2.0)
1. **Generator PDF Invoice & Kuitansi (`FR-13`, `FR-14`, `FR-27`)**: Paket `@react-pdf/renderer` belum terpasang di `package.json` dan layanan pembuatan file PDF ke MinIO belum diimplementasikan (baru tersedia kolom `pdfMinioPath`).
2. **Pembaruan Status `OVERDUE` (`FR-19`)**: Invoice berstatus `SENT`, `VIEWED`, atau `PARTIAL` yang masih memiliki sisa tagihan menjadi `OVERDUE` mulai hari setelah tanggal jatuh tempo (bukan pada tanggal jatuh tempo). Sinkronisasi berjalan saat endpoint invoice, statistik, atau laporan dipanggil; endpoint `POST /api/cron/overdue` juga tersedia. Pemanggilan cron eksternal harian di deployment masih perlu dikonfigurasi/diverifikasi.
3. **Laporan Aging Piutang & Ekspor (`FR-32`, `FR-33`)**: Belum ada endpoint laporan aging (0–30, 31–60, >60 hari), filter rentang tanggal, maupun ekspor Excel/CSV/PDF.
4. **Katalog Item (`FR-06`) & Tabel Audit Log (`FR-20`, `NFR-07`)**: Belum tersedia tabel katalog produk/jasa dan tabel `AuditLog` di `prisma/schema.prisma`.
5. **Pengaturan Profil Usaha (`FR-02`), Bayar Manual (`FR-30`), & Peran Super Admin (`Bab 2.4`)**: Belum ada endpoint update profil usaha/logo/format nomor invoice, pencatatan bayar manual langsung dari dasbor, dan manajemen tenant untuk Super Admin.
