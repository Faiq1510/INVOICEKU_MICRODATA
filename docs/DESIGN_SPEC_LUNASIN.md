# 🎨 Design Specification & UI Requirements — InvoiceKu (Lunasin Design System)

> **Sumber Desain:** Stitch Project *Invoice Payment Lifecycle App* (`Lunasin — Design System`)  
> **Gaya Visual:** **Crisp Emerald** & **Pill & Pebble** (*Mobile-First Fluid Grid 390px–480px*)  
> **Acuan Fungsional:** `docs/PRD_SRS_INVOICEKU.md` (SRS v2.0)  

---

## 1. Prinsip Layout & Grid

- **Canvas Mobile-First:** Lebar acuan mobile `390px` (hingga `max-w-[480px]` pada frame terpusat), margin halaman `16px`, jarak antar-kartu `12px`, jarak antar-seksi `20px–24px`.
- **Safe Area Bawah:** `pb-24` (`96px`) agar konten tidak tertutup *Bottom Navigation Bar*.
- **Permukaan Tonal (Anti-Shadow Berat):** Menggunakan lapisan warna permukaan tonal (`surface`, `surface-container-lowest`, `surface-container-low`) dan border tipis `1px` (`outline-variant`), tanpa bayangan berat atau `backdrop-blur` berlebihan.

---

## 2. Design Tokens

### A. Palet Warna (Light Mode — Utama)
| Token | Hex | Penggunaan |
| :--- | :--- | :--- |
| `--color-primary` | `#00543A` | Tombol utama, tab aktif, header aksen, bar Lunas |
| `--color-primary-container` | `#0D6E4E` | Hover tombol utama, Hero Card |
| `--color-secondary` | `#466555` | Elemen sekunder |
| `--color-secondary-container` | `#C6E8D4` | Input chip, highlight lembut |
| `--color-tertiary` | `#793230` | Aksen sekunder hangat |
| `--color-background` / `--color-surface` | `#F7FAF5` | Latar kanvas utama |
| `--color-surface-container-lowest` | `#FFFFFF` | Permukaan kartu & input field |
| `--color-surface-container-low` | `#F1F5F0` | Permukaan grup/seksi lembut |
| `--color-surface-container` | `#EBEFEA` | Latar kontainer netral |
| `--color-on-surface` | `#181D1A` | Teks utama kontras tinggi |
| `--color-on-surface-variant` | `#3F4943` | Teks sekunder / deskripsi |
| `--color-outline` | `#6F7A73` | Placeholder & ikon netral |
| `--color-outline-variant` | `#BEC9C1` | Border `1px` kartu & input |

### B. Warna Semantik & Status Invoice
| Status | Background (`-container`) | Teks (`on-container`) | Solid |
| :--- | :--- | :--- | :--- |
| **Lunas (`PAID` / Success)** | `#D1FAE5` | `#064E3B` | `#0D6E4E` |
| **Dilihat (`VIEWED` / Info)** | `#E0F2FE` | `#0C4A6E` | `#0F5C6E` |
| **Jatuh Tempo / Rekonsiliasi (Warning)** | `#FEF3C7` | `#78350F` | `#B45309` |
| **Terlambat (`OVERDUE` / Error)** | `#FFDAD6` | `#410002` | `#BA1A1A` |

### C. Tipografi (3 Keluarga Font)
1. **Display / Headings — `Chivo`**
   - `display-lg`: `36px / 42px` (`700`, `-0.5px`)
   - `display-lg-mobile`: `28px / 34px` (`700`, `-0.4px`)
   - `headline-lg`: `24px / 30px` (`700`, `-0.3px`)
   - `headline-md`: `20px / 26px` (`600`, `-0.2px`)
2. **UI & Body — `Plus Jakarta Sans`**
   - `title-md`: `16px / 22px` (`600`, `-0.1px`)
   - `body-md`: `14px / 20px` (`400`)
   - `body-sm`: `12px / 16px` (`400`)
   - `label-lg`: `14px / 20px` (`600`, `0.1px`)
   - `label-sm`: `11px / 14px` (`600`, `0.3px`)
3. **Angka Finansial, Nomor Invoice & Persentase — `Geist Mono` (`tabular-nums`)**
   - `mono-lg`: `22px / 28px` (`600`, `-0.3px`)
   - `mono-md`: `14px / 20px` (`500`)
   - `mono-sm`: `12px / 16px` (`500`)

### D. Border Radius & Motion
- **Radius:** `sm` `8px`, `default` `12px` (input), `md` `16px`, `lg` `20px` (kartu utama), `xl` `24px`, `full` `9999px` (tombol, chip filter, badge).
- **Motion:** State change `120ms ease-out`, Surface enter `220ms cubic-bezier(0.2, 0, 0, 1)`, Surface exit `150ms cubic-bezier(0.3, 0, 1, 1)`.

---

## 3. Spesifikasi Komponen UI Global

- **Button:** `rounded-full`, Primary (`bg-[#00543A] text-white hover:bg-[#0D6E4E] active:scale-95`), Secondary (`bg-white text-[#00543A] border border-[#BEC9C1]`), Icon (`w-10 h-10 rounded-full border`).
- **Badge:** Pill `rounded-full` warna semantik (`Lunas`, `Dilihat`, `Jatuh Tempo`, `Terlambat`, `Rekonsiliasi`) serta badge angka notifikasi (`bg-[#BA1A1A] text-white font-mono`).
- **Card:** `rounded-[20px] bg-white border border-[#BEC9C1] p-4`.
- **Chip:** Filter aktif (`bg-[#00543A] text-white rounded-full`), tidak aktif (`bg-white text-[#3F4943] border border-[#BEC9C1] rounded-full`).
- **Input Field:** `rounded-[12px] bg-white border border-[#BEC9C1] px-3 py-2 focus:border-[#00543A] focus:ring-1 focus:ring-[#00543A]`.

---

## 4. Shell Global & Navigasi Utama (4 Tab)

- **Top Header (`banner`)** *(tampil pada 4 halaman utama, disembunyikan pada `/login`, `/register`, `/i/[token]`)*:
  - Kiri: Logo kotak membulat `#00543A` + Nama Brand + Nama Workspace Tenant aktif (contoh: `Studio Senja & Mitra`).
  - Kanan: Tombol ikon **Notifikasi tagihan** dengan titik indikator merah aktivitas baru.
- **Bottom Navigation Bar (4 Tab Utama):**
  1. **Ringkasan** (`/`) — Dashboard & Laporan Kas
  2. **Buat** (`/invoices/new`) — Buat & Kirim Invoice
  3. **Lacak** (`/invoices`) — Daftar & Pelacakan Invoice
  4. **Bayar** (`/payments`) — Terima, Rekonsiliasi & Catat Manual

---

## 5. Spesifikasi Fitur Per Halaman (10 Layar)

### Halaman 1: Dashboard & Laporan Kas (`/`)
- **Pemetaan SRS:** `FR-04`, `FR-15`, `FR-25`, `FR-31`, `FR-32`
- **Fitur & Elemen UI:**
  1. **Page Header:** Judul `Ringkasan Kas`, subjudul siklus aktif (misal `Siklus penagihan Des 2026`), tombol cepat `+ Buat` (ke `/invoices/new`).
  2. **Strip Status Siklus Invoice (4 Kartu Ringkas):**
     - `Terkirim` (angka mono netral)
     - `Dilihat` (angka mono biru info)
     - `Jatuh Tempo` (angka mono amber warning)
     - `Lunas` (angka mono hijau success)
  3. **Hero KPI Card (`bg-[#00543A]`):**
     - Label `Pendapatan Terkumpul` + pill badge persentase pertumbuhan (misal `+18,4%`).
     - Nominal utama besar `Geist Mono` (misal `Rp 48.250.000`) + keterangan jumlah invoice lunas bulan ini.
     - 2 sub-metrik di bawahnya: `Total Piutang` (`Rp ...`) dan `Performa Tagih` (`...% Tepat Waktu`).
  4. **Grafik Batang `Pendapatan vs Piutang`:**
     - Subjudul `6 bulan terakhir (juta Rp)` + legenda `Lunas` (`#00543A`) & `Piutang` (`#B45309`).
     - Grouped bar chart 6 bulan (`Jul`–`Des`), bulan berjalan di-highlight tebal.
  5. **Seksi `Perlu Tindakan`** (dengan link `Lihat semua` ke `/invoices`):
     - Kartu tagihan **Terlambat:** Nama klien, nomor `INV` + jumlah hari terlambat, badge `Terlambat`, nominal, dan tombol `Kirim Pengingat` (`wa.me`).
     - Kartu **Perlu Rekonsiliasi:** Nama klien, info transfer masuk, badge `Rekonsiliasi`, nominal, dan tombol `Cocokkan` (ke `/payments`).

---

### Halaman 2: Buat & Kirim Invoice (`/invoices/new`)
- **Pemetaan SRS:** `FR-07`, `FR-08`, `FR-09`, `FR-10`, `FR-11`, `FR-12`, `FR-14`, `FR-15`, `FR-16`, `FR-17`
- **Fitur & Elemen UI:**
  1. **Header Dokumen:** Judul `Buat Invoice`, nomor `INV-...` & tanggal jatuh tempo otomatis, badge status `Draf Baru`.
  2. **Seksi Pelanggan:**
     - Link aksi `+ Pelanggan baru` (ke `/clients/new`).
     - Dropdown/combobox `Tagih kepada` (daftar pelanggan terdaftar milik tenant + opsi pelanggan *Ad-hoc* sesuai `FR-07`).
  3. **Seksi Item Tagihan (Adaptive Engine):**
     - Chip pemilih mode: `Jasa` | `Produk` | `Proyek` (menyesuaikan kolom item & opsi proyek/termin).
     - Daftar item yang ditambahkan (nama item, qty/satuan/deskripsi, subtotal baris).
     - Link aksi `+ Tambah Produk / Jasa / Proyek` (ke `/catalog/new` atau tambah baris).
     - Ringkasan kalkulasi otomatis: `Subtotal`, `PPN (11%)` / pajak dinamis (toggle On/Off), dan `Total Tagihan` (`Geist Mono` tebal).
  4. **Seksi Kirim Invoice Melalui:**
     - Chip pilihan kanal: `WhatsApp` | `Email` | `Tautan`.
     - Kotak info tujuan pengiriman (misal nomor WA / email klien terpilih + tautan portal `/i/[token]`).
  5. **Footer Actions:** Tombol `Simpan Draf` (secondary, status `DRAFT`) dan tombol utama `Kirim via WA` / `Kirim Email` / `Salin Tautan` (mengubah status ke `SENT`).

---

### Halaman 3: Daftar & Pelacakan Invoice (`/invoices`)
- **Pemetaan SRS:** `FR-15`, `FR-18`, `FR-19`, `FR-20`
- **Fitur & Elemen UI:**
  1. **Header:** Judul `Lacak Invoice`, subjudul `Pantau status terkirim hingga lunas`, badge jumlah total invoice.
  2. **Pencarian & Filter Status:**
     - Search bar: `Cari nomor INV atau nama pelanggan...`
     - Chip filter horizontal: `Semua` | `Terlambat` | `Jatuh Tempo` | `Dilihat` | `Terkirim` (+ `Lunas`).
  3. **Daftar Kartu Invoice:**
     - Nama pelanggan, nomor `INV` & tanggal jatuh tempo, badge status semantik, nominal `Geist Mono`, dan keterangan aktivitas terakhir (misal `Dilihat 2 hari lalu`, `Dibuka 14 mnt lalu`, `Via Email & Tautan`).
     - **Mini Timeline Status (`FR-20`):** `Terkirim ➔ Dilihat ➔ Lewat X hr / Lunas`.
     - Tombol aksi cepat pada kartu prioritas (misal `Tagih via WA`) dan akses ke detail `/invoices/[id]`.

---

### Halaman 4: Terima & Rekonsiliasi Pembayaran (`/payments`)
- **Pemetaan SRS:** `FR-25`, `FR-26`, `FR-27`, `FR-28`, `FR-29`, `FR-30`
- **Fitur & Elemen UI:**
  1. **Header & Tab Mode:** Judul `Pembayaran`, subjudul `Terima dana & hubungkan ke invoice`, serta tab `Rekonsiliasi (N)` dan `Catat Manual` (ke `/payments/manual`).
  2. **Banner Informasi Metode Penerimaan:**
     > **Penyesuaian SRS v2.0:** Mockup Stitch menampilkan *"Pembayaran Online Aktif (Otomatis)"*. Sesuai **SRS Bab 1.2 (Out-of-Scope Payment Gateway)**, bagian ini menampilkan status **Transfer Rekening Bank & QRIS Statis Aktif** yang menerima bukti transfer manual klien dari portal `/i/[token]`.
  3. **Daftar Antrean Rekonsiliasi Bukti Masuk:**
     - Nama metode/bank pengirim, waktu konfirmasi, nominal (`+Rp ...`), badge kecocokan, nama klien & nomor `INV`.
     - Tombol lihat foto bukti dari MinIO (`/api/files/view-url`) serta aksi **Setujui Lunas (`PAID`)**, **Setujui Sebagian (`PARTIAL`)**, atau **Tolak (`REJECTED`)** dengan alasan.

---

### Halaman 5: Tambah Pelanggan — Bisnis / UMKM (`/clients/new`)
- **Pemetaan SRS:** `FR-05`
- **Fitur & Elemen UI:**
  1. **Header:** Tombol kembali + judul `Tambah Pelanggan`, subjudul `Data akan tersimpan di buku kontak`.
  2. **Toggle Tipe Pelanggan:** `Bisnis / UMKM` (aktif) | `Perorangan` (beralih ke form Perorangan).
  3. **Card 1 — Informasi Utama:**
     - `Nama Bisnis / Instansi`
     - `Nama Kontak (PIC)`
     - `Nomor WhatsApp` (dengan hint untuk pengiriman tagihan WA)
     - `Email Penagihan`
  4. **Card 2 — Penagihan & Pajak:**
     - `NPWP (Opsional)`
     - `Alamat Lengkap`
     - Chip `Termin Pembayaran Default`: `Net 7` | `Net 14` | `Net 30` | `Langsung`
  5. **Footer Actions:** `Batal` (secondary) & `Simpan Pelanggan` (primary).

---

### Halaman 6: Tambah Pelanggan — Perorangan (`/clients/new?type=personal`)
- **Pemetaan SRS:** `FR-05`
- **Fitur & Elemen UI:**
  1. **Header & Switcher:** Judul `Pelanggan Perorangan`, subjudul `Data pribadi untuk tagihan langsung`, toggle `Bisnis / UMKM` | `Perorangan` (aktif).
  2. **Card 1 — Data Pribadi:**
     - `Nama Lengkap`
     - `Nomor WhatsApp`
     - `Email (Opsional)`
  3. **Card 2 — Alamat & Termin:**
     - `NIK / NPWP Pribadi (Opsional)`
     - `Alamat Domisili`
     - Chip `Termin Pembayaran Default`: `Langsung` | `Net 7` | `Net 14` | `Net 30`
  4. **Footer Actions:** `Batal` & `Simpan Pelanggan`.

---

### Halaman 7: Tambah Item Katalog — Jasa (`/catalog/new?type=service`)
- **Pemetaan SRS:** `FR-06`, `FR-08`, `FR-10`
- **Fitur & Elemen UI:**
  1. **Header & Switcher:** Judul `Tambah Item`, subjudul `Produk, jasa, atau paket proyek`, chip kategori `Jasa` (aktif) | `Produk` | `Proyek`.
  2. **Card 1 — Rincian Item:** `Nama Jasa`, `Kode SKU / Referensi (Opsional)`, `Deskripsi di Invoice`.
  3. **Card 2 — Harga & Pajak:** `Harga Satuan (Rp)`, dropdown `Satuan` (`Paket`, `Jam`, `Hari`, `Bulan`, `Pcs / Unit`), chip `Pajak Default` (`PPN 11%`, `PPh 23 (2%)`, `Bebas Pajak`).
  4. **Footer Actions:** `Batal` & `Simpan Item`.

---

### Halaman 8: Tambah Item Katalog — Produk (`/catalog/new?type=product`)
- **Pemetaan SRS:** `FR-06`, `FR-08`, `FR-10`
- **Fitur & Elemen UI:**
  1. **Header & Switcher:** Judul `Tambah Produk`, subjudul `Barang fisik, stok & harga jual`, chip kategori `Jasa` | `Produk` (aktif) | `Proyek`.
  2. **Card 1 — Informasi Produk:** `Nama Produk`, `Kode SKU`, `Stok Awal`, `Deskripsi Produk`.
  3. **Card 2 — Harga Jual & Pajak:** `Harga Satuan (Rp)`, dropdown `Satuan` (`Pcs / Bungkus`, `Kg`, `Box`, `Lusin`), chip `Pajak Default` (`PPN 11%`, `Bebas Pajak`).
  4. **Footer Actions:** `Batal` & `Simpan Produk`.

---

### Halaman 9: Tambah Item Katalog — Proyek (`/catalog/new?type=project`)
- **Pemetaan SRS:** `FR-06`, `FR-08`, `FR-09`, `FR-10`
- **Fitur & Elemen UI:**
  1. **Header & Switcher:** Judul `Tambah Proyek`, subjudul `Paket pekerjaan, termin & nilai kontrak`, chip kategori `Jasa` | `Produk` | `Proyek` (aktif).
  2. **Card 1 — Informasi Proyek:** `Nama Proyek`, `Kode Proyek`, `Estimasi Durasi`, `Ruang Lingkup / Deliverable`.
  3. **Card 2 — Nilai Kontrak & Skema:** `Nilai Proyek (Rp)`, chip `Skema Penagihan` (`Termin / DP`, `Sekali Bayar`, `Bulanan`), chip `Pajak Default` (`PPN 11%`, `PPh 23 (2%)`, `Bebas Pajak`).
  4. **Footer Actions:** `Batal` & `Simpan Proyek`.

---

### Halaman 10: Catat Pembayaran Manual (`/payments/manual`)
- **Pemetaan SRS:** `FR-28`, `FR-30`, `NFR-04`, `NFR-06`
- **Fitur & Elemen UI:**
  1. **Header:** Tombol kembali ke `/payments`, judul `Catat Pembayaran`, subjudul `Rekam pembayaran lunas atau cicilan`.
  2. **Card 1 — Tagihan & Nominal:**
     - Badge status tagihan (`Belum Lunas`), dropdown `Pilih Invoice` (menampilkan nomor `INV`, nama klien, & total tagihan).
     - Toggle tipe bayar: `Lunas Penuh` | `Cicilan / DP`.
     - Input `Nominal Diterima (Rp)` + helper text real-time `Sisa tagihan setelah dicatat: Rp ...`.
  3. **Card 2 — Metode & Bukti:**
     - Chip `Metode Pembayaran`: `Transfer Bank` | `Tunai` | `QRIS` | `E-Wallet`.
     - Input `Tanggal Bayar` & dropdown `Masuk ke Akun` (rekening bank milik tenant / Kas Tunai).
     - Input `Nomor Referensi / Catatan` & tombol `Lampirkan Bukti Transfer (Opsional)` (upload ke MinIO).
  4. **Footer Actions:** `Batal` & `Simpan Pembayaran`.
