# Sidebar Menu & Route Access Matrix

This document outlines the authoritative role-based access permissions for each menu item, group, and route in the **Zen Warehouse Management System (WHMS) & Backoffice** (`frontend\warehousemanagement`), synchronized with `src/components/layout/Sidebar.tsx` and `src/App.tsx`.

*Last Updated: 24 Desember 2026*

---

## 1. Role Reference (Role IDs 1 – 20)

| Role ID | System Role Code | Indonesian Role Title | WHM Access Status | Scope & Capabilities |
|:---:|:---|:---|:---:|:---|
| **1** | `admin_holding` | Admin Holding | ✅ Active | Holding Headquarters Administrator (Cross-outlet procurement & finance oversight) |
| **2** | `MASTER_HRD` | Master HRD | ✅ Active | Central HRD & User Management (Cross-outlet user management, Info Karyawan, TR Kategori, TR Variabel, Lap. Evaluasi, Master Faults, Report TR Faults, GR) |
| **3** | `laundry_admin` | Admin Laundry | ✅ Active | Laundry Hub Administrator (Linen & laundry cycle management) |
| **4** | `laundry_staff` | Staf Laundry | ✅ Active | Laundry Operational Staff (Laundry processing & tracking) |
| **5** | `finance` | Finance Holding | ✅ Active | Global / Holding Finance (Multi-outlet reports, transaction categories, cash flow, audit) |
| **6** | `outlet_admin` | Admin Cabang (Outlet) | ✅ Active | Branch Manager / Admin (Procurement, STO request/create, master data, outlet info, CRM, user approval) |
| **7** | `warehouse_staff`| Staf Gudang (Outlet) | ✅ Active | Branch Warehouse Staff (Stock Opname, Goods Receipt, STO Issue/Receipt, Internal Usage/Return, Production) |
| **8** | `SUPERUSER` | Superuser | ✅ Active | Full System Super Administrator (Unrestricted access to all modules, settings, and branches) |
| **9** | `UNASSIGNED` | Belum Ditugaskan | ❌ Blocked | Unapproved or unassigned user account (Login blocked from WHM) |
| **10** | `finance_outlet` | Finance Cabang | ✅ Active | Outlet Finance Officer (Branch procurement, STO invoicing/settlement, local cash transactions, CRM holding, POS Master Menu cabang sendiri) |
| **11** | `therapist` | Terapis | ✅ Terbatas | Spa / Reflexology Therapist (Akses WHMS terbatas hanya pada menu POS > Therapist Flow pada `kode_outlet` sendiri) |
| **12** | `operational_staff` | Staf Operasional | ❌ Blocked | General Operational Staff (Internal App PWA only, tidak memiliki akses menu WHM) |
| **13** | `role_13` | Supervisor / Direksi | ✅ Active | Executive Supervisor / Board of Directors (Multi-outlet report viewing, Web Data & CMS administration, POS GC List & Therapist Flow) |
| **14** | `role_14` | Auditor Internal | ✅ Active | Multi-Outlet Auditor (All-outlet report access, read-only analytics, POS GC List, Therapist Flow, dan CRM Guest Rating Report cabang sendiri) |
| **15** | `role_15` | Evaluator Cabang (ASTRA) | ✅ Active | Branch Evaluator (HRD Info Karyawan, Buat Evaluasi TR, TR Faults, Lap. Evaluasi, POS Therapist Flow & CRM Guest Rating Report cabang sendiri) |
| **16** | `role_16` | Trainer / HR Evaluator TR | ✅ Active | HR & Evaluator Terapis (Akses Kategori, Variabel, Pembuatan Evaluasi TR, TR Faults, POS > Therapist Flow pilih 1 outlet) |
| **17** | `member` | Pelanggan / Tamu | ❌ Blocked | Public Web Member (Public static website only, strictly blocked from WHM) |
| **18** | `web_admin` | Web Admin | ✅ Active | Digital Media & Content Administrator (Full access to Web Data CMS, CRM chats, POS Master Menu lintas cabang, and WHM modules) |
| **19** | `reception` | Resepsionis Cabang | ✅ Active | Branch Receptionist / Front Office (CRM Inbox Outlet, live reservation chats for assigned branch, POS GC List, POS Therapist Flow, dan pengelola penuh POS > Booking cabang) |
| **20** | `IT-SUPPORT` | IT Support | ✅ Active | IT Support & Operational Systems (Dashboard Utama, POS GC List, POS Therapist Flow, CRM Guest Rating Report, & HRD Performa TR multi-outlet) |

---

## 2. Multi-Outlet Scoping & Branch Selector Rules

1. **Multi-Outlet Privileged Roles (`[5, 8, 13, 14]` / `[5, 8, 13, 20]` pada POS GC List / `[5, 8, 13, 16, 20]` Single-Outlet pada POS Therapist Flow):**
   * Report and analysis pages display the **Outlet Dropdown Selector** allowing users to switch between `"ALL" / "SEMUA OUTLET"` or a specific branch (`kode_outlet` from `master_outlet` where `can_sto = true`, atau seluruh outlet aktif `master_outlet.active = true` pada modul POS GC List & Therapist Flow). Khusus **POS > Therapist Flow**, hanya diizinkan memilih **1 outlet spesifik** (default `101`, tanpa opsi `ALL`).
   * A4 Printouts (`printReportA4`) automatically format the header with `"ALL OUTLET"` or the specific branch details (address, phone, email) based on the selection.
2. **Single-Outlet Scoped Roles (`[6, 7, 10, 11, 15, 19]` & Role `14` pada modul tertentu):**
   * Navigation, data queries, and mutations are **strictly locked** to the user's assigned branch (`user.kode_outlet`).
   * No branch dropdown selector is shown; data filtering is enforced automatically at the application and query level.
3. **Superuser & Web Admin Auto-Bypass (`[8, 18]`):**
   * In `Sidebar.tsx`:
     ```typescript
     if (!(item as NavItem).strictRoles && (user.user_role === 8 || user.user_role === 18)) return true;
     ```
     Users with Role ID `8` or `18` automatically pass non-strict item-level sidebar role checks. Role 8 has full access to every system route, while Role 18 is dedicated to Web Data CMS, CRM Inbox, and operational interfaces.

---

## 3. Comprehensive Menu & Route Access Matrix

### 3.1. General & Dashboard
| Menu Item | Path / Route | Icon | Sidebar Allowed Roles | Route Guard (`App.tsx`) | Deskripsi & Batasan Akses |
|:---|:---|:---:|:---:|:---:|:---|
| **Dashboard Utama** | `/dashboard` | `Warehouse` | **3, 4, 5, 6, 7, 8, 10, 20** (18) | Authenticated | Halaman beranda utama WHMS menampilkan metrik inventaris, ringkasan transaksi, dan indikator status stok. |
| **Manajemen Pengguna** | `/users` | `Users` | **2, 6, 8** | `[2, 6, 8]` | Manajemen akun staf. Role 8 (Superuser) & Role 2 (Master HRD) dapat mengelola seluruh outlet & mengubah role (Role 2 tidak dapat menetapkan/mengubah akun Role 8). Role 6 (Admin Outlet) terbatas pada cabang sendiri untuk persetujuan akun operasional (Role 12). **Khusus Role 8 (SUPERUSER):** memiliki tombol **Reset Sandi** untuk mereset kata sandi akun Email & Kata Sandi melalui Edge Function `admin-reset-password` (tanpa SMTP) disertai pencabutan sesi aktif dan audit log `whm_password_reset_logs`. |
| **Pengumuman & Push** | `/admin/announcements` | `Megaphone` | **8** *(Strict)* | `[8]` (`strictRoles`) | Broadcast pengumuman modul baru & Web Push Notification latar belakang (Android/iOS PWA/Desktop) serta riwayat pengumuman & statistik perangkat aktif. Eksklusif SUPERUSER Role ID 8 (tidak dapat di-bypass Role 18). Lonceng notifikasi In-App (`NotificationBell`) di header dapat diakses semua role terautentikasi. |
| **POS Dashboard ▸ Email Laporan Outlet** | `/pos-dashboard/outlet-report-emails` | `Mail` | **8, 13** *(Strict)* | `[8, 13]` (`strictRoles`) | Pengelolaan daftar penerima email otomatis Laporan Harian POS per cabang (`public.automation_outlet_email_recipients`, dikirim oleh n8n setiap hari pukul **07:07 WIB** untuk data H-1, terpisah penuh dari `master_email` moderasi testimoni). Mendukung tambah/ubah/hapus, tipe `TO`/`CC`/`BCC`, filter cabang/status, dan toggle saklar `active`. **Akses terkunci ketat di UI, Route Guard, dan RLS PostgreSQL (`is_outlet_report_email_admin()`) hanya untuk Role 8 (`SUPERUSER`) dan Role 13 (`Supervisor / Direksi`).** |

---

### 3.1A. POS (Point of Sale)
**Grup Akses Sidebar:** Finance (5), Outlet Admin (6), SUPERUSER (8), Finance Cabang (10), Terapis (11), Supervisor / Direksi (13), Auditor / Manager Cabang (14), Evaluator Cabang (15), Trainer / HR (16), Web Admin (18), Resepsionis Cabang (19), IT Support (20) — *Strict Roles*
| Submenu | Path / Route | Icon | Sidebar Allowed Roles | Route Guard (`App.tsx`) | Deskripsi & Batasan Akses |
|:---|:---|:---:|:---:|:---:|:---|
| **GC List** | `/pos/gc-list` | `Gift` | **5, 6, 8, 13, 14, 19, 20** *(Strict)* | `[5, 6, 8, 13, 14, 19, 20]` (`strictRoles`) | Pemantauan & pelaporan daftar transaksi Gift Certificate (`ot_pos_gc_transaction`, paginasi server-side 50 baris/halaman, 4 kartu ringkasan jumlah & nilai Rp, preset tanggal cepat WIB, status pemakaian/kadaluarsa/aktif, filter lintas outlet dengan dropdown outlet aktif `master_outlet.active = true`, mode **Pencarian Global** `gc_number`/`gc_barcode`/`qrcode` di seluruh tabel `ot_pos_gc_transaction` tanpa filter apa pun, cetak **A4** `printReportA4`, dan ekspor CSV). **Role 6, 14, 19** terkunci ketat di server (`public.get_pos_gc_list`) pada `kode_outlet_buy = outlet OR kode_outlet_used = outlet` saat tidak dalam mode pencarian; **Role 5, 8, 13, 20** dapat memfilter seluruh Outlet Beli dan Outlet Pakai aktif. **Khusus Role 5, 8, 13:** pada modal rincian tersedia aksi **Tambah Masa Kadaluarsa** (khusus GC yang sudah kadaluarsa **1–30 hari** dari `buy_at + 120 hari` terhadap tanggal user timezone, pilihan **1 Hari** [+2 hari] / **1 Minggu** [+7 hari] / **2 Minggu** [+14 hari] / **3 Minggu** [+21 hari] / **4 Minggu** [+28 hari] dari hari ini, **maksimal 1 kali** seumur hidup per GC dengan catatan minimal 10 karakter & audit log `ot_pos_gc_expiry_logs`, memperbarui `expired_date` dan menyelaraskan `buy_at` -120 hari untuk validasi ZenSystem Desktop). |
| **Generate GC Compliment** | `/pos/gc-compliment` | `TicketPlus` | **5, 6** (`kode_outlet='111'`), **8** *(Strict)* | `[5, 6, 8]` (`strictRoles`, `roleOutletRestriction: { 6: ['111'] }`) | Pembuatan batch Gift Certificate Compliment terpusat untuk Holding Outlet `111` (`ot_pos_gc_compliment`) dari katalog `web_services` (penggabungan `name` & `duration_minutes` untuk `nama_gc` yang bebas diedit, input manual `harga_jasa` & `harga_jual`, prefix `111.` tetap, `gc_barcode` angka saja untuk **1D Code 128 Barcode**, `qrcode` acak 24 karakter, serta pembuatan otomatis gambar e-voucher JPEG berlogo resmi `zen-logo-bw-02.png` dan latar `web_services.image_url` ke bucket `gc-compliment-images`). Mendukung filter status aktif/pakai/layanan/tanggal, seleksi checkbox massal untuk **Aktivasi GC ke POS** (`ot_pos_gc_transaction` dengan `pack_number` otomatis/dapat diedit, pilihan **Masa Berlaku** default **1 Bulan** [`+30 hari`] hingga **2/3/4 Bulan** [`+60/+90/+120 hari`], `id_payment_buy = WHMAPP.111...`, `value = harga_jasa`, sinkronisasi `buy_at = expired_date - 120 hari @ 12:00 WIB` untuk kompatibilitas kasir ZenSystem Desktop sambil menyimpan waktu aktivasi asli di `original_buy_at` serta `ot_pos_gc_compliment.validity_months`/`activated_at`, dan stempel ulang gambar `Valid Through`). Akses ketat di UI, Route Guard, RLS, dan RPC hanya untuk Role **5**, **8**, dan **Role 6 dengan `kode_outlet = '111'`**. |
| **Therapist Flow** | `/pos/therapist-flow` | `ArrowUpDown` | **5, 6, 8, 11, 13, 14, 15, 16, 19, 20** *(Strict)* | `[5, 6, 8, 11, 13, 14, 15, 16, 19, 20]` (`strictRoles`) | Pemantauan urutan giliran & pembagian tamu terapis (`ot_pos_tr_flow_detail`, `ot_pos_tr_flow_master`, `ot_hrd_absen_harian`, `ot_pos_trans_master`, `ot_pos_trans_detail`, `hrd_jadwal_harian`, `hrd_master_shift`, `hrd_presensi_cuti`, `hrd_presensi_ijin`, `pos_tr_flow_settings`, serta integrasi jadwal booking aktif `web_bookings` + `web_booking_guests`) melalui RPC `public.get_pos_therapist_flow` (tanpa nominal `subtotal` demi privasi, mendukung penggabungan dual kompetensi `BM ↔ RF` berbasis `primary_kodekaryawan`). Memiliki 3 tab: **Hari Ini (Per Tamu)** (auto-refresh 60 detik + manual, strip booking *Belum Assign Terapis*, serta Opsi 1A penggabungan kartu `BOOKING` kronologis di kolom `Guest 1`–`Guest 5` dengan sub-badge `+N book` di kolom `Total`), **Hari Ini (Per Jam)** (Timeline Gantt 10:00–23:00 per 1 jam dengan baris pinned *Belum Assign Terapis* di atas, blok booking standar **60 menit** untuk RF & BM + ekor buffer `+RF/+BM`, deteksi visual `Bentrok`, dan counter `{bookCnt} book` per jam; dapat dinyalakan/matikan lewat toggle `Booking`), dan **Flow Kemarin** (murni histori POS tanpa booking). **Role 6, 11, 14, 15, 19** terkunci ketat di server pada `kode_outlet` sendiri; **Role 5, 8, 13, 16, 20** memilih **1 outlet aktif saja** (`master_outlet.active = true`, default `101`, tanpa opsi Semua Outlet). Khusus **Role 19 (`reception`)** dapat mengklik blok/chip booking di Therapist Flow untuk melakukan **Assign / Ganti Terapis** secara langsung (Role lain baca-saja). Khusus **Role 5, 8, 14, 20** memiliki tombol & modal **Pengaturan** buffer waktu `pos_tr_flow_settings` via RPC `public.upsert_pos_tr_flow_settings` (**Role 14** terkunci hanya untuk outlet sendiri; **Role 5, 8, 20** dapat mengatur per outlet maupun Default Global `'ALL'`). |
| **Booking** | `/pos/booking` | `CalendarCheck` | **5, 6, 8, 11, 13, 14, 15, 16, 19, 20** *(Strict)* | `[5, 6, 8, 11, 13, 14, 15, 16, 19, 20]` (`strictRoles`) | Manajemen daftar booking multi-tamu cabang (`web_bookings`, `web_booking_guests`) serta antrean permintaan online pra-konfirmasi (`web_booking_requests`) dari **Zen Members App** melalui 2 tab utama: **Booking Resmi (POS)** (`get_pos_bookings`, `create_pos_booking`, `update_pos_booking`, `assign_pos_booking_guest_therapist`, `update_pos_booking_status`, `search_pos_booking_member_by_wa`, `search_pos_booking_therapists`) dan **Permintaan Online (Pre-Confirm)** (`get_pos_booking_requests`, `approve_and_post_booking_request`, `reject_booking_request`) lengkap dengan chat realtime tersemat (`CrmChatBox`), ringkasan *wellness* member, serta tombol persetujuan & auto-post atomik ke `web_bookings`. **Role 6, 11, 14, 15, 19** terkunci pada `kode_outlet` sendiri; **Role 5, 8, 13, 16, 20** memilih 1 outlet aktif. **Otoritas Tulis Ketat:** **HANYA Role 19 (`reception`)** yang dapat menambah, mengubah, menugaskan terapis, mengubah status booking, serta menyetujui/memposting atau menolak permintaan online; sedangkan **Role 5, 6, 8, 11, 13, 14, 15, 16, 20** berstatus **Baca-Saja (*Read-Only*)** baik di UI maupun RPC PostgreSQL. |
| **Master Menu** | `/pos/master-menu` | `BookOpen` | **5, 6, 8, 10, 18** *(Strict)* | `[5, 6, 8, 10, 18]` (`strictRoles`) | Pengelolaan pemetaan katalog menu POS cabang (`public.ot_master_menu`, tersinkron otomatis dari `ot_pos_trans_detail` untuk `BA`/`BJ`) ke layanan global `web_services` (`web_menu`, relasi Many-to-One opsional/nullable) serta status aktif (`active`). **Tanpa fitur Tambah & Hapus.** **Role 6 & 10** terkunci ketat pada `kode_outlet` cabang sendiri (di UI, RLS, dan RPC `get_ot_master_menus`/`update_ot_master_menu`); **Role 5, 8, 18** dapat melihat dan mengedit seluruh cabang. |

---

### 3.2. Inventaris & Stok (Inventory)
**Grup Akses Sidebar:** Finance (5), Outlet Admin (6), Warehouse Staff (7), SUPERUSER (8), Finance Outlet (10), Supervisor/Direksi (13), Auditor/Manager Cabang (14)
| Submenu | Path / Route | Icon | Sidebar Allowed Roles | Route Guard (`App.tsx`) | Deskripsi & Batasan Akses |
|:---|:---|:---:|:---:|:---:|:---|
| **Stock Opname** | `/inventory/stock-opname` | `ClipboardList` | **6, 7** | `[6, 7, 8]` | Pelaksanaan stock opname fisik gudang, pencatatan batch opname, dan penghitungan selisih. |
| **Penyusutan / Pemusnahan** | `/inventory/shrinkage` | `AlertTriangle` | **6, 7** | `[6, 7, 8]` | Pencatatan barang rusak, tumpah, kadaluarsa, atau hilang dengan pilihan kategori penyusutan standar. |
| **Laporan Nilai Stok** | `/inventory/report` | `TrendingUp` | **5, 6, 8, 10, 14** | `[1, 2, 5, 6, 8, 10, 14]` | Laporan valuasi nominal rupiah persediaan stok. *(Catatan: Role 7 Staf Gudang dinonaktifkan dari menu ini; Role 14 terkunci hanya untuk `kode_outlet` miliknya).* |
| **Laporan Kuantitas Stok** | `/inventory/report-qty` | `Boxes` | **5, 6, 7, 8, 10** | `[1, 5, 6, 7, 8, 10]` | Laporan kuantitas fisik persediaan barang gudang (satuan dasar/base UOM), saldo awal, masuk, keluar, dan saldo akhir. |
| **Kartu Stok** | `/inventory/stock-card` | `BookOpen` | **5, 6, 7, 8, 13, 14** | `[5, 6, 7, 8, 13, 14]` | Pelacakan mutasi stok masuk/keluar/saldo berjalan (1 barang per gudang outlet, Pure Forward Ledger + Detektor Anomali rekonsiliasi & titik opname dari 12 sumber mutasi termasuk Stock Opname `COMPLETED` dan Retur Pembelian `PURCHASE_RETURN`). Mendukung mode *Dari Saldo Awal* dan *Rentang Tanggal*, foto produk, cetak **A5 Landscape** (`printStockCardA5`), serta ekspor CSV. **Role 6, 7, 14** terkunci ketat pada `kode_outlet` sendiri (di UI & RPC `get_stock_card`); **Role 5, 8, 13** dapat memilih 1 outlet spesifik. |
| **Laporan Penyusutan** | `/inventory/report-shrinkage` | `AlertOctagon` | **5, 6, 7, 8, 10** | `[1, 5, 6, 7, 8, 10]` | Riwayat dan audit penyusutan/pemusnahan barang per kategori, tanggal, dan cabang. |
| **Laporan Selisih Opname** | `/inventory/report-opname-variance` | `Scale` | **5, 6, 7, 8, 10, 14** | `[1, 2, 5, 6, 7, 8, 10, 14]` | Laporan audit selisih opname vs data sistem (mendukung toggle "Tampilkan Hanya yang Berselisih"). *(Role 14 terkunci hanya untuk `kode_outlet` miliknya).* |
| **Laporan Pemakaian Internal** | `/inventory/report-internal-usage` | `LogOut` | **5, 6, 7, 8, 10** | `[1, 5, 6, 7, 8, 10]` | Laporan riwayat pemakaian barang operasional cabang (linen, minyak spa, amenities) lengkap dengan ekspor CSV. |
| **Laporan Retur Internal** | `/inventory/report-internal-return` | `Undo2` | **5, 6, 7, 8, 10** | `[1, 5, 6, 7, 8, 10]` | Laporan pengembalian barang operasional kembali ke gudang beserta kondisi barang (Baik/Rusak/Expired). |
| **Pemakaian Internal** | `/inventory/internal-usage` | `LogOut` | **6, 7, 10** | `[6, 7, 8, 10]` | Formulir dan daftar pengeluaran barang untuk kebutuhan operasional harian cabang (`USG-YYYYMMDD-XXXX`). |
| **Retur Internal** | `/inventory/internal-return` | `Undo2` | **6, 7, 10** | `[6, 7, 8, 10]` | Formulir dan daftar pengembalian barang sisa/batal pakai dari operasional kembali ke stok gudang (`RET-YYYYMMDD-XXXX`). |

---

### 3.3. Pembelian (Supplier) / Procurement
**Grup Akses Sidebar:** Finance (5), Outlet Admin (6), Warehouse Staff (7), SUPERUSER (8), Finance Outlet (10), Manager Cabang (14)
| Submenu | Path / Route | Icon | Sidebar Allowed Roles | Route Guard (`App.tsx`) | Deskripsi & Batasan Akses |
|:---|:---|:---:|:---:|:---:|:---|
| **Pesanan Pembelian (PO)** | `/procurement/purchase-orders` | `FileText` | **6, 10** | `[1, 6, 7, 8]` | Pembuatan dan daftar purchase order pengadaan barang ke supplier eksternal. |
| **Penerimaan Supplier (GR)** | `/procurement/goods-receipts` | `Package` | **7** | `[1, 2, 6, 7, 8]` | Penerimaan fisik barang dari supplier gudang dengan unggah **maksimal 3 foto** bukti surat jalan/barang (`image_url`, `image_url_2`, `image_url_3`) serta galeri multi-foto pada riwayat & detail GR. |
| **Faktur Pembelian (PO)** | `/procurement/invoicing-po` | `FileText` | **6, 10** | `[1, 6, 8, 10]` | Pencatatan faktur pembelian dari supplier terhadap PO `COMPLETED` (mendukung Ongkos Kirim serta **Biaya Lain-lain** bernilai positif/negatif hingga 2 desimal dengan keterangan wajib bila nominal tidak nol). |
| **Laporan PO Tertunda** | `/procurement/report-outstanding-po`| `AlertOctagon` | **5, 6, 8, 10** | `[1, 5, 6, 8, 10]` | Pemantauan pesanan pembelian yang belum tuntas dikirim atau diterima sebagian. |
| **Kinerja Pemasok** | `/procurement/report-supplier-performance`| `TrendingUp` | **5, 6, 8, 10, 14** | `[1, 5, 6, 8, 10, 14]` | Analisis ketepatan waktu pengiriman, kuantitas, dan kualitas pemenuhan supplier (Role 14 terkunci pada `kode_outlet` sendiri). |
| **Laporan Pesanan (PO)** | `/procurement/report-po` | `TrendingUp` | **5, 6, 8, 10, 14** | `[1, 2, 5, 6, 7, 8, 10, 14]` | Laporan rekapitulasi seluruh dokumen pesanan pembelian (PO) per outlet dan periode (Role 14 terkunci pada `kode_outlet` sendiri). Dilengkapi galeri **seluruh foto GR terkait PO (`Foto GR (N)`)** serta aksi **Batal PO / Retur Pembelian** (`ISSUED` -> `CANCELLED`, pasca-GR Full/Partial + Nota Debet pada `INVOICED`, blokir keras pada `PAID`/sudah ada pembayaran) khusus Role **5, 6, 8, 10, 14** (Role 6, 10, 14 terkunci pada `kode_outlet` sendiri). |
| **Laporan Penerimaan Supplier**| `/procurement/report-gr` | `Activity` | **5, 6, 7, 8, 10, 14** | `[1, 2, 5, 6, 7, 8, 14]` | Laporan riwayat penerimaan barang dari supplier (GR) beserta tombol **Cetak** & **Foto (N)** yang membuka galeri seluruh foto bukti penerimaan dari semua dokumen GR terkait PO (Role 14 terkunci pada `kode_outlet` sendiri). |

---

### 3.4. Pengeluaran Barang (Goods Issued / GI)
**Grup Akses Sidebar:** Admin Holding (1), Staff Holding (2), Outlet Admin (6), Warehouse Staff (7), SUPERUSER (8)
| Submenu | Path / Route | Icon | Sidebar Allowed Roles | Route Guard (`App.tsx`) | Deskripsi & Batasan Akses |
|:---|:---|:---:|:---:|:---:|:---|
| **Retur ke Supplier** | `/goods-issued/gi-return-sto` | `LogOut` | **8** | `[8]` | Pemrosesan pengembalian barang rusak/salah kirim kembali ke pihak supplier eksternal. |
| **Laporan Pengeluaran (GI)** | `/goods-issued/report-gi` | `Activity` | **8** | `[8]` | Laporan riwayat seluruh pengeluaran barang non-penjualan. |

---

### 3.5. Transfer Stok Antar-Cabang (STO)
**Grup Akses Sidebar:** Finance (5), Outlet Admin (6), Warehouse Staff (7), SUPERUSER (8), Finance Outlet (10), Manager Cabang (14)
| Sub-Grup / Submenu | Path / Route | Icon | Sidebar Allowed Roles | Route Guard (`App.tsx`) | Deskripsi & Batasan Akses |
|:---|:---|:---:|:---:|:---:|:---|
| **Penerimaan ▸ Request Kirim Barang** | `/sto/requests` | `ClipboardList` | **6, 10** | `[6, 8, 10]` | Pengajuan permintaan kirim barang dari cabang peminta ke cabang penyedia/gudang pusat tanpa menampilkan harga (`REQ-YYYYMMDD-XXXX`). |
| **Penerimaan ▸ Kotak Persetujuan STO** | `/sto/approval` | `Users` | **6, 10** | `[6, 8, 10]` | Verifikasi dan otorisasi persetujuan dokumen pengiriman STO oleh admin outlet lengkap dengan pratinjau galeri foto pengiriman dari outlet pengirim (maks. 3 foto). |
| **Penerimaan ▸ Penerimaan STO (Receipt)** | `/sto/receipt` | `Package` | **7** | `[7, 8]` | Penerimaan fisik barang di gudang tujuan (penambahan stok otomatis via trigger database, galeri multi-foto pengirim, dan unggah **maksimal 3 foto** bukti penerimaan `image_url`, `image_url_2`, `image_url_3`). |
| **Penerimaan ▸ Faktur STO** | `/sto/invoicing` | `DollarSign` | **6, 10** | `[6, 8, 10]` | Pembuatan dan penagihan invoice inter-branch antar cabang pengirim dan penerima. |
| **Penerimaan ▸ Laporan Request Barang** | `/sto/report-requests` | `FileText` | **5, 6, 7, 8, 10** | `[5, 6, 7, 8, 10]` | Laporan perbandingan jumlah permintaan barang terhadap realisasi kirim dan terima STO. |
| **Penerimaan ▸ Laporan Item Order STO** | `/sto/report-order-items/penerimaan` | `List` | **5, 6, 7, 8, 10, 14** | `[5, 6, 7, 8, 10, 14]` | Rincian detail item barang pesanan STO dari sisi outlet penerima (`to_outlet`; Role 14 terkunci pada `kode_outlet` sendiri). |
| **Penerimaan ▸ Laporan Penerimaan STO** | `/sto/report-receipt` | `Wallet` | **5, 6, 8, 10, 14** | `[5, 6, 8, 10, 14]` | Rekapitulasi dokumen tanda terima pengiriman STO oleh cabang tujuan (Role 14 terkunci pada `kode_outlet` sendiri) beserta dialog perbandingan multi-foto **Pengirim vs Penerima** (maks. 3 foto per sisi). |
| **Penerimaan ▸ Daftar Item Penerimaan STO** | `/sto/report-receipt-items` | `PackageCheck` | **5, 6, 7, 8, 10, 14** | `[5, 6, 7, 8, 10, 14]` | Detail audit kuantitas penerimaan barang per item dari pengiriman STO (Role 14 terkunci pada `kode_outlet` sendiri). |
| **Pengiriman ▸ Kirim Barang Ke Outlet (STO)**| `/sto` | `FileText` | **6, 10** | `[6, 8, 10]` | Inisiasi dokumen transfer stok barang antar-cabang dengan referensi opsional No. Request Barang. |
| **Pengiriman ▸ Pengiriman STO (Issue)** | `/sto/issue` | `Truck` | **7** | `[7, 8]` | Eksekusi fisik pengeluaran barang oleh staf gudang pengirim (pemotongan stok otomatis via trigger database dan unggah **maksimal 3 foto** bukti pengiriman `image_url`, `image_url_2`, `image_url_3`). |
| **Pengiriman ▸ Laporan Item Order STO** | `/sto/report-order-items/pengiriman` | `List` | **5, 6, 7, 8, 10, 14** | `[5, 6, 7, 8, 10, 14]` | Rincian detail item barang pesanan STO dari sisi outlet pengirim (`from_outlet`; Role 14 terkunci pada `kode_outlet` sendiri). |
| **Ringkasan Laporan STO** | `/sto/report-summary` | `Activity` | **5, 6, 8, 10, 13, 14** *(Strict)* | `[5, 6, 8, 10, 13, 14]` (`strictRoles`) | Ringkasan statistik performa transfer stok per dokumen, rute cabang, status pengiriman, pratinjau perbandingan multi-foto **Pengirim vs Penerima**, cetak **A4** (`printReportA4`), dan ekspor CSV. **Role 18 diblokir ketat (`strictRoles`)**; **Role 5, 8, 13** dapat memilih semua outlet; **Role 6, 10, 14** terkunci pada `kode_outlet` sendiri. |
| **Ringkasan Items STO** | `/sto/report-summary-items` | `List` | **5, 6, 8, 10, 13, 14** *(Strict)* | `[5, 6, 8, 10, 13, 14]` (`strictRoles`) | Rincian item barang (SKU, Qty, Harga Satuan, Subtotal) untuk seluruh transfer stok dengan filter tanggal, arah transfer (Semua/Masuk/Keluar), cetak **A4** (`printReportA4`), dan ekspor CSV (tanpa kolom aksi). **Role 18 diblokir ketat (`strictRoles`)**; **Role 5, 8, 13** dapat memilih semua outlet; **Role 6, 10, 14** terkunci pada `kode_outlet` sendiri. |
| **Laporan STO Dalam Transit** | `/sto/report-transit` | `Truck` | **6, 7, 10** | `[5, 6, 7, 8, 10]` | Pemantauan stok barang yang sedang dalam perjalanan antar-cabang (`IN_TRANSIT`, langsung di bawah induk STO). |
| **Laporan Order STO** | `/sto/report-order` | `FileText` | **5, 6, 8, 10** | `[5, 6, 8, 10]` | Rekapitulasi dokumen pesanan STO terdaftar dalam sistem (langsung di bawah induk STO). |

---

### 3.6. Produksi (Production & Recipe)
**Grup Akses Sidebar:** Finance (5), Outlet Admin (6), Warehouse Staff (7), SUPERUSER (8), Finance Outlet (10), Manager Cabang (14)
| Submenu | Path / Route | Icon | Sidebar Allowed Roles | Route Guard (`App.tsx`) | Deskripsi & Batasan Akses |
|:---|:---|:---:|:---:|:---:|:---|
| **Manajemen Resep** | `/production/recipes` | `BookOpen` | **6, 10** | `[1, 6, 8]` | Penyusunan formula resep campuran minyak spa, lulur, dan bahan raw-material (BOM). |
| **Proses Produksi** | `/production/run` | `ClipboardList` | **7** | `[1, 7, 8]` | Pelaksanaan proses produksi batch, perhitungan HPP otomatis, penyesuaian stok bahan baku & barang jadi. |
| **Laporan Biaya & Hasil** | `/production/cost-yield` | `TrendingUp` | **5, 6, 8, 10, 14** | `[1, 5, 6, 8, 14]` | Analisis biaya produksi, yield rendemen hasil, dan efisiensi formulasi bahan baku (Role 14 terkunci pada `kode_outlet` sendiri). |

---

### 3.7. Keuangan & Akuntansi (Finance & Cash/Bank)
**Grup Akses Sidebar:** Finance (5), Outlet Admin (6), Warehouse Staff (7), SUPERUSER (8), Finance Outlet (10), Manager Cabang (14)
| Sub-Grup / Submenu | Path / Route | Icon | Sidebar Allowed Roles | Route Guard (`App.tsx`) | Deskripsi & Batasan Akses |
|:---|:---|:---:|:---:|:---:|:---|
| **Pembayaran (AP) ▸ Pembayaran Hutang Supplier**| `/finance/paydown` | `Truck` | **6, 10** | `[1, 3, 6, 10, 8]` | Eksekusi pembayaran dan pelunasan invoice tagihan kepada supplier eksternal. |
| **Pembayaran (AP) ▸ Pelunasan STO** | `/finance/sto-paydown` | `Boxes` | **6, 10** | `[6, 10, 8]` | Pembayaran klaim biaya pengiriman atau tagihan transfer barang antar-cabang. |
| **Pembayaran (AP) ▸ Laporan Umur Hutang (AP)** | `/finance/report-ap-aging` | `Clock` | **5, 6, 8, 10, 14** | `[1, 3, 6, 14]` | Pemantauan umur kewajiban hutang dagang supplier (0-30, 31-60, 61-90, 90+ hari; Role 14 terkunci pada `kode_outlet` sendiri). |
| **Pembayaran (AP) ▸ Laporan Faktur Pembelian** | `/finance/invoices-report` | `FileText` | **5, 6, 8, 10, 14** | `[1, 3, 5, 6, 8, 14]` | Laporan daftar faktur pembelian supplier dan status pelunasannya (Role 14 terkunci pada `kode_outlet` sendiri). |
| **Penerimaan (AR) ▸ Penyelesaian STO** | `/finance/sto-settlement` | `Wallet` | **6, 10** | `[6, 10, 8]` | Konfirmasi penerimaan pembayaran STO dan pencatatan kas masuk via RPC database. |
| **Penerimaan (AR) ▸ Laporan Piutang STO** | `/finance/sto-ar-report` | `TrendingUp` | **6, 10, 14** | `[6, 10, 14]` | Laporan saldo piutang dan hutang antar-cabang (Role 14 terkunci pada `kode_outlet` sendiri). |
| **Penerimaan (AR) ▸ Pelunasan Customer** | `/finance/customer-settlement` | `Banknote` | **6** *(Strict)* | `[6]` *(Strict)* | Konfirmasi pelunasan Faktur Penjualan Customer B2B (`cst_invoices`), mengubah status menjadi `PAID`, dan mencatat kas masuk ke rekening outlet via `confirm_cst_payment_receipt` (terkunci murni untuk Role 6 pada cabang sendiri). |
| **Daftar Rekening & Kas** | `/finance/accounts` | `DollarSign` | **6, 10** | `[1, 3, 6, 8]` | Pengelolaan bagan akun rekening bank dan kas kecil operasional cabang. |
| **Transaksi Kas & Bank** | `/finance/general-transactions` | `Receipt` | **6, 10** | `[1, 3, 6, 8]` | Pencatatan penerimaan (IN) dan pengeluaran (OUT) kas operasional cabang. |
| **Master Categori Transaksi** | `/finance/categories` | `Tag` | **5, 8** | `[5, 8]` | Master kategori keuangan kas/bank (**Kebijakan No-Delete**: hanya toggle aktif/nonaktif). |
| **Laporan Arus Kas** | `/finance/report-cash-flow` | `Banknote` | **5, 6, 8, 10, 14** | `[3, 5, 6, 8, 14]` | Laporan mutasi arus kas masuk dan keluar per periode dan akun keuangan (Role 14 terkunci pada `kode_outlet` sendiri). |

---

### 3.8. Modul Pembayaran & Binatu (Payment & Laundry)
| Submenu | Path / Route | Icon | Sidebar Allowed Roles | Route Guard (`App.tsx`) | Deskripsi & Batasan Akses |
|:---|:---|:---:|:---:|:---:|:---|
| **Proses Pembayaran** | `/payment` | `DollarSign` | **8** | `[1, 5, 8]` | Pemrosesan transaksi settlement pembayaran global. |
| **Laporan Pembayaran** | `/payment/report` | `FileText` | **8** | `[1, 5, 8]` | Rekapitulasi riwayat pembayaran global. |
| **Laundry Keluar** | `/laundry/out` | `Truck` | **8** | `[3, 4, 8]` | Pengiriman linen kotor dari cabang ke unit pencucian binatu/laundry. |
| **Laundry Masuk** | `/laundry/in` | `Package` | **8** | `[3, 4, 8]` | Penerimaan linen bersih kembali ke outlet setelah proses binatu. |

---

### 3.9. Master Data
**Grup Akses Sidebar:** Finance (5), Outlet Admin (6), Warehouse Staff (7), SUPERUSER (8), Finance Outlet (10)
| Submenu | Path / Route | Icon | Sidebar Allowed Roles | Route Guard (`App.tsx`) | Deskripsi & Batasan Akses |
|:---|:---|:---:|:---:|:---:|:---|
| **Info Outlet** | `/master/outlet-info` | `Store` | **6** | `[6, 8]` | Khusus Admin Cabang untuk mengelola profil operasional outlet, nomor telepon, WhatsApp, koordinat peta Google Maps, fasilitas, dan ketersediaan layanan cabang. Terkunci ke `user.kode_outlet`. |
| **Kategori Produk** | `/master-type` | `Layers` | **5, 6, 7, 8, 10** | `[1, 2, 3, 4, 5, 6, 7, 8]`| Master tipe dan klasifikasi barang gudang. |
| **Kategori Pemakaian** | `/master/issue-categories` | `Tags` | **5, 6, 8, 10** | `[5, 6, 8, 10]` | Pengelolaan 7 kategori pengeluaran operasional (**Kebijakan No-Delete**: hanya switch aktif/nonaktif). |
| **Kategori Penyusutan** | `/master/shrinkage-categories` | `AlertTriangle`| **5, 8** | `[5, 8]` | Pengelolaan kategori barang rusak/expired/pecah (**Kebijakan No-Delete**: hanya switch aktif/nonaktif). |
| **Master Produk** | `/product` | `Tag` | **6, 10** | `[1, 5, 6, 8]` | Manajemen katalog barang, toggle linen binatu (`is_laundry`), dan upload foto produk (tanpa kamera / file browse). |
| **Harga & Satuan** | `/price-unit` | `DollarSign` | **6, 10** | `[1, 5, 6, 8]` | Pengaturan satuan konversi (UOM base & purchase) serta harga beli dan jual format Rupiah. |
| **Pemasok (Supplier)** | `/supplier` | `Truck` | **6, 10** | `[1, 5, 6, 8]` | Pengelolaan data vendor dan pemasok pengadaan barang gudang. |
| **Customer** | `/customer` | `Users` | **5, 6, 8, 13** | `[5, 6, 8, 13]` | Pengelolaan data pelanggan B2B (`master_customer`) lengkap dengan informasi PIC (`pic_name`, `pic_phone`, `pic_mail`). Role 6 terkunci pada `kode_outlet` sendiri; Role 5, 8, 13 dapat membuka seluruh outlet. |

---

### 3.9B. Jual Customer (Penjualan B2B Customer)
**Grup Akses Sidebar:** Finance (5), Outlet Admin (6), Warehouse Staff (7), SUPERUSER (8), Supervisor / Direksi (13)
| Submenu | Path / Route | Icon | Sidebar Allowed Roles | Route Guard (`App.tsx`) | Deskripsi & Batasan Akses |
|:---|:---|:---:|:---:|:---:|:---|
| **Pesanan Penjualan** | `/customer-sales/orders` | `FileText` | **6** *(Strict)* | `[6]` *(Strict)* | Pembuatan dan pengelolaan Pesanan Penjualan B2B (`cst_sales_orders`), validasi stok aktual gerai (`inventory_balance`), harga jual (`barang_prices.sell_price`) dapat diedit format ribuan & 2 desimal, serta ongkos kirim. Terkunci murni untuk Role 6 pada `kode_outlet` sendiri. |
| **Pengiriman Barang (Issue)** | `/customer-sales/shipments` | `Truck` | **7** *(Strict)* | `[7]` *(Strict)* | Pengeluaran barang fisik merujuk Pesanan Penjualan (memotong stok otomatis via trigger `trigger_cst_shipment_deduct`) dan cetak **Surat Jalan A5** (hanya Qty, 3 tanda tangan kosong, `Dicetak oleh` di bawah). Terkunci murni untuk Role 7 pada `kode_outlet` sendiri. |
| **Faktur Penjualan** | `/customer-sales/invoicing` | `Receipt` | **6** *(Strict)* | `[6]` *(Strict)* | Menghitung ulang nilai berdasarkan kuantitas pengiriman aktual, input Diskon, checkbox Pajak (default 11%, dapat diubah), Ongkos Kirim, serta cetak **Faktur Penjualan A5** (pajak tampil hanya jika dicentang, 2 tanda tangan kosong, `Dicetak oleh`). Terkunci murni untuk Role 6 pada `kode_outlet` sendiri. |
| **Lap. Pengiriman Barang** | `/customer-sales/report-shipments` | `PackageCheck` | **5, 6, 7, 8, 13** | `[5, 6, 7, 8, 13]` | Laporan rincian item pengiriman barang (hanya menampilkan Qty tanpa harga), filter rentang tanggal, dan pencarian nama customer. Role 6 & 7 terkunci pada `kode_outlet` sendiri; Role 5, 8, 13 dapat membuka semua outlet. |
| **Lap. Penjualan** | `/customer-sales/report-sales` | `TrendingUp` | **5, 6, 7, 8, 13** | `[5, 6, 7, 8, 13]` | Laporan Pesanan Penjualan dengan filter rentang tanggal, status (termasuk `PAID`), pencarian nama customer, serta tombol cetak ulang **Surat Jalan (A5)** dan **Faktur Penjualan (A5)**. Role 6 & 7 terkunci pada `kode_outlet` sendiri; Role 5, 8, 13 dapat membuka semua outlet. |

---

### 3.10. CRM (Customer Relationship Management & Web Chat)
**Grup Akses Sidebar:** Finance Holding (5), Outlet Admin (6), SUPERUSER (8), Finance Outlet (10), Supervisor / Direksi (13), Auditor Internal (14), Evaluator Cabang (15), Web Admin (18), Resepsionis Cabang (19), IT Support (20)
| Submenu | Path / Route | Icon | Sidebar Allowed Roles | Route Guard (`App.tsx`) | Deskripsi & Batasan Akses |
|:---|:---|:---:|:---:|:---:|:---|
| **Inbox Outlet** | `/crm/inbox-outlet` | `MessageCircle`| **5, 6, 8, 13, 19** | `[5, 6, 8, 13, 19]` | Kotak masuk live chat khusus reservasi cabang (`category = 'RESERVASI'`). Role 5, 8, 13 memiliki hak multi-outlet (dropdown pemilihan cabang). Role 6 dan 19 terisolasi per `kode_outlet` kasir/resepsionis. Terhubung dengan alarm audio desktop kasir `tmrWebChat`, menampilkan badge **Pre-Booking** serta kartu ringkasan permintaan pra-konfirmasi (`get_booking_request_by_chat_room`) di atas kotak chat lengkap dengan tombol **Setujui & Posting ke POS Booking** dan **Tolak** khusus **Role 19** (baca-saja untuk role lain). Role 18 (Web Admin) dinonaktifkan dari modul ini. |
| **Inbox (Holding)** | `/crm/inbox-holding` | `Headphones` | **10, 8, 18** | `[10, 8, 18]` | Meja layanan pesan bantuan pusat dan live chat customer service holding (`category = 'HOLDING'`). Mengabaikan obrolan reservasi cabang (`.neq('category', 'RESERVASI')`). |
| **WhatsApp Outlet** | `/crm/whatsapp-outlet` | `PhoneCall` | **5, 6, 8, 13, 14, 19** *(Strict)* | `[5, 6, 8, 13, 14, 19]` (`strictRoles`) | Konsol WhatsApp resmi per cabang berbasis `whatsmeow` Go Bridge & Supabase Realtime (chat 1-on-1 tamu, gambar/dokumen maks. 5 MB pada bucket privat `crm-wa-media`, auto-lookup member `web_members` + Wellness Profile, quick replies SOP Zen, dan audit nama pengirim). **Role 19 (`reception`):** terkunci cabang sendiri, baca/balas, **Scan QR**, **Putuskan Koneksi**, & **Buat Booking** (`BookingFormDialog`). **Role 6 (`outlet_admin`):** terkunci cabang sendiri, baca/balas & tandai terbaca (tanpa Scan QR/Putus Koneksi/Buat Booking). **Role 14 (`role_14`):** terkunci cabang sendiri & **Baca-Saja**. **Role 5 & 13:** pemilih seluruh cabang aktif & **Baca-Saja**. **Role 8 (`SUPERUSER`):** pemilih seluruh cabang aktif, chat **Baca-Saja**, namun **diizinkan Putuskan Koneksi** cabang mana pun. Role 18 (`web_admin`) diblokir (`strictRoles`). *(Unit Holding `111` dikelola terpisah di `WhatsApp Holding`.)* |
| **WhatsApp Holding** | `/crm/whatsapp-holding` | `Headphones` | **5, 8, 13, 18, 20** *(Strict)* | `[5, 8, 13, 18, 20]` (`strictRoles`) | Konsol WhatsApp resmi **Holding (`111` — ZEN HEAD OFFICE)** berbasis `whatsmeow` Go Bridge & Supabase Realtime untuk menerima verifikasi WhatsApp *Inbound-First* member baru (`VERIFY ZEN-XXXXXX`) dan komunikasi pusat. Seluruh role diizinkan (**5, 8, 13, 18, 20**) memiliki akses penuh khusus pada `kode_outlet = '111'`: baca/balas teks & media (maks. 5 MB), tandai terbaca, **Scan QR**, dan **Putuskan Koneksi** (tanpa tombol **Buat Booking**). Role cabang (`6, 14, 19`) diblokir ketat di UI, Route Guard, RLS, RPC, dan `crm-wa-proxy`. |
| **Guest Rating Report** | `/crm/guest-rating-report` | `Star` | **5, 8, 13, 14, 15, 18, 20** *(Strict)* | `[5, 8, 13, 14, 15, 18, 20]` (`strictRoles`) | Laporan penilaian tamu (`web_guest_rating_submissions`) melalui RPC `get_crm_guest_rating_report` berdasarkan **tanggal kunjungan (`tanggal`)** dengan filter `Dari Tanggal`–`Sampai Tanggal` + preset cepat, filter kategori rating (*Semua* / *Perlu Atensi < 3★* / *Baik ≥ 3★*), pencarian terapis/ruang/trans/catatan, 4 kartu ringkasan rata-rata skor (Total, Outlet, Terapis, Ruangan) + baris footer rata-rata, masking **"Anonim"** saat `as_anonim = true`, modal rincian 3 dimensi + foto terapis, serta pratinjau cetak standar **A4 Portrait** (`printReportA4`, termasuk catatan tamu & ringkasan rata-rata). **Role 14 & 15** terkunci ketat pada `kode_outlet` cabang sendiri (UI & server); **Role 5, 8, 13, 18, 20** dapat memilih semua outlet atau 1 outlet aktif. |

---

### 3.11. Web Data (CMS Website Statis Publik)
**Grup Akses Sidebar:** Finance (5), SUPERUSER (8), Web Admin (18), Supervisor / Direksi (13)
| Submenu | Path / Route | Icon | Sidebar Allowed Roles | Route Guard (`App.tsx`) | Deskripsi & Batasan Akses |
|:---|:---|:---:|:---:|:---:|:---|
| **Master Fasilitas** | `/web/facilities` | `Sparkles` | **5, 8, 18, 13** | `[5, 8, 18, 13]` | Manajemen master katalog fasilitas spa, upload foto ke storage bucket `web-facilities`, dan input bilingual (ID/EN). |
| **Galeri Foto** | `/web/gallery` | `Camera` | **5, 8, 18, 13** | `[5, 8, 18, 13]` | Manajemen foto galeri suasana spa publik, upload ke bucket `web-galleries`, urutan tampil, dan toggle aktif/nonaktif. |
| **Menu Layanan** | `/web/services` | `BookOpen` | **5, 8, 18, 13** | `[5, 8, 18, 13]` | Pengelolaan 3 kategori layanan utama (*Body Massage*, *Foot Reflexology*, *Addition*), manfaat, durasi, dan versi bahasa Inggris. *(Mematuhi Zero-Price Standard).* |
| **Berita & Promo** | `/web/news-promo` | `Megaphone` | **5, 8, 18, 13** | `[5, 8, 18, 13]` | Pengelolaan berita & promo berkala Zen, banner carousel, upload foto ke bucket `web-news-promo`, periode tanggal, link CTA, dan saklar aktif. |
| **User Testimoni** | `/web/testimonials` | `MessageSquareQuote`| **5, 8, 18, 13** | `[5, 8, 18, 13]` | Moderasi ulasan pengunjung web berbasis rating 5-Smile (😠 s/d 😄), peninjauan foto tamu, dan persetujuan tayang (`published = true`). |

---

### 3.12. POS Dashboard (Aktif di Sidebar)
*Catatan: Modul POS Dashboard diaktifkan dengan 3 submenu eksekutif (Live Report, Periodic Report, dan Master Target) untuk Role ID `5, 8, 13`. Keempat submenu legacy (Keuangan, Operasional, Bauran Produk, Jam Sibuk) dinonaktifkan sementara dari navigasi sidebar, namun definisi rutenya tetap dipelihara di `src/App.tsx` demi kompatibilitas.*

| Submenu | Path / Route | Icon | Sidebar Role IDs | Route Guard (`App.tsx`) | Deskripsi & Batasan Akses |
|:---|:---|:---:|:---:|:---:|:---|
| **Live Report** | `/pos-dashboard/live` | `Activity` | **5, 8, 13** | `[5, 8, 13]` | Dasbor eksekutif performa POS real-time hari operasional berjalan (cut-off 06:00 WIB). Menyajikan Zen Garden Summary, omset kotor/bersih, rasio pembatalan/void, efisiensi room & terapis, panorama cabang, analisis pembayaran/promo, serta breakdown alasan penolakan. Dilengkapi countdown 30 detik & manual refresh (tanpa auto-scroll). |
| **Periodic Report** | `/pos-dashboard/periodic` | `CalendarRange` | **5, 8, 13** | `[5, 8, 13]` | Dasbor eksekutif performa POS historis berdasarkan rentang tanggal fleksibel (Tanggal Mulai s/d Selesai). Target penjualan otomatis diskalakan proporsional terhadap durasi periode ($N \times \text{Target Harian}$). Tanpa live shift & countdown timer. |
| **Master Target** | `/pos-dashboard/master-target` | `Target` | **5, 8, 13** | `[5, 8, 13]` | Manajemen target penjualan tahunan per outlet. Sistem otomatis melakukan auto-split menjadi target bulanan ($\div 12$) dan harian ($\div 365/366$) untuk benchmark dasbor. Default fallback Rp 5.000.000 / hari jika belum diset. |
| ~~Keuangan~~ *(Legacy)* | `/dashboard/financial` | `DollarSign` | Nonaktif | `[1, 5, 6, 8]` | Metrik pendapatan dan performa finansial POS kasir (nonaktif di sidebar). |
| ~~Operasional~~ *(Legacy)* | `/dashboard/operational` | `Activity` | Nonaktif | `[1, 5, 6, 8]` | Efisiensi operasional dan perputaran room/terapis cabang (nonaktif di sidebar). |
| ~~Bauran Produk~~ *(Legacy)* | `/dashboard/product-mix` | `Boxes` | Nonaktif | `[1, 5, 6, 8]` | Analisis bauran penjualan per kategori treatment (`BJ`, `BA`, `BP`, `BG`) (nonaktif di sidebar). |
| ~~Jam Sibuk~~ *(Legacy)* | `/dashboard/peak-hours` | `Clock` | Nonaktif | `[1, 5, 6, 8]` | Analisis sebaran jam transaksi terpadat harian (nonaktif di sidebar). |

---


### 3.13. HRD (Evaluasi Kinerja & Pelanggaran Terapis)
**Grup Akses Sidebar:** Master HRD (2), Finance (5), Outlet Admin (6), SUPERUSER (8), Supervisor / Direksi (13), Auditor (14), Evaluator Holding (15), HR / Evaluator TR (16), Resepsionis (19), IT Support (20)

| Submenu | Path / Route | Icon | Sidebar Role IDs | Route Guard (`App.tsx`) | Deskripsi & Batasan Akses |
|:---|:---|:---:|:---:|:---:|:---|
| **Info Karyawan** | `/hrd/karyawan-info` | `Users` | **2, 5, 6, 8, 13, 14, 15** | `[2, 5, 6, 8, 13, 14, 15]` | Manajemen informasi kepegawaian dan status keaktifan (`ot_hrd_karyawan_info`). Mendukung paginasi server-side (>100 staf per outlet), filter status aktif (default: `Y`), pencarian nama karyawan (`ilike`), pengunggahan dan kompresi foto resmi staf ke bucket Supabase Storage `employee-photos`, serta pengubahan status `active` (`Y` $\leftrightarrow$ `N`) dengan modal konfirmasi aman. **Khusus Role 6, 14, 15:** akses terkunci pada cabang tugasnya (`user.kode_outlet`). Role 2, 5, 8, 13 dapat memilih seluruh cabang via dropdown outlet. |
| **Kategori Evaluasi TR** | `/hrd/tr-kategori` | `FolderTree` | **2, 8, 16** | `[2, 8, 16]` | Master kategori evaluasi performa terapis (misal: Sikap & Keramahan, Standar Grooming, Kualitas Pijat/Treatment, Kebersihan Area Kerja). Dilengkapi urutan dan saklar aktif/nonaktif. |
| **Variabel Evaluasi TR** | `/hrd/tr-variabel` | `ListChecks` | **2, 8, 16** | `[2, 8, 16]` | Master variabel indikator penilaian yang dikelompokkan per kategori master. Variabel aktif otomatis tampil saat evaluator mengisi form penilaian terapis. |
| **Buat Evaluasi TR** | `/hrd/tr-buat-evaluasi` | `UserCheck` | **8, 15, 16** | `[8, 15, 16]` | Formulir evaluasi terapis (departemen `TR` / `TB` aktif). Alur kerja: Filter Outlet $\rightarrow$ Pilih Terapis $\rightarrow$ Tampilkan Foto Terapis (`ot_hrd_karyawan_info.foto_url`) $\rightarrow$ Intip 3 evaluasi terakhir $\rightarrow$ Skor variabel 1–10 (default 5) & catatan $\rightarrow$ Kalkulasi otomatis skor rata-rata $\rightarrow$ Catatan kesimpulan $\rightarrow$ Simpan. **Khusus Role 15:** dropdown outlet terkunci/difilter ketat hanya pada cabangnya sendiri (`user.kode_outlet`). Role 8 & 16 dapat memilih seluruh outlet. |
| **Lap. Evaluasi** | `/hrd/tr-laporan` | `FileText` | **2, 5, 6, 8, 13, 14, 15, 16** | `[2, 5, 6, 8, 13, 14, 15, 16]` | Laporan rekapitulasi evaluasi terapis per periode payroll (`hrd_report_tr.payrollperiode`). **Seluruh role dapat melihat laporan seluruh cabang (tidak dibatasi kode outlet).** Alur: Langkah 1 Pilih Outlet (spesifik atau SEMUA OUTLET) $\rightarrow$ Langkah 2 Pilih Periode Payroll $\rightarrow$ Tampilkan data ke grid (termasuk foto terapis, kode & ID, pengurang, nilai total, kesimpulan, update by & at). Modal Lihat Rincian menyajikan header identitas terapis & foto resmi (`ot_hrd_karyawan_info.foto_url`), rincian nilai variabel (`hrd_report_tr_detail`), riwayat pelanggaran SOP (`hrd_tr_faults`), serta tombol cetak lembar evaluasi A4 dan cetak rekapitulasi laporan A4. |
| **Performa TR** | `/hrd/tr-performa` | `Trophy` | **2, 5, 6, 8, 13, 14, 15, 16, 20** *(Strict)* | `[2, 5, 6, 8, 13, 14, 15, 16, 20]` (`strictRoles`) | Peringkat **Best Performa** & **Worst Performa** terapis (`Top/Bottom 5 | 10 | 20`, tanpa opsi *Semua*) dari `hrd_report_tr`. Mendukung filter cabang, periode payroll 10 digit, departemen (`Semua` / `TR` / `TB`), dan pencarian cepat; 4 kategori tampilan (**Performance** — *Best* wajib `Rekap Absensi 100%`, *Worst* mencakup semua absensi; **Treatment**; **Request** berbasis jumlah `total_by_request` + `%`; **Guest Rating** `> 0`); podium Top 3 / 3 Prioritas Pembinaan; modal rincian & cetak lembar individual; serta **Cetak Laporan A4** (tanpa Ekspor CSV). **Khusus Role 6, 14, 15:** terkunci ketat pada cabang sendiri (`user.kode_outlet`). Role `2, 5, 8, 13, 16, 20` dapat melihat lintas cabang (`SEMUA OUTLET`). |
| **Master Faults** | `/hrd/master-faults` | `ShieldAlert` | **2, 5, 8, 15, 16** | `[2, 5, 8, 15, 16]` | Katalog standar jenis kesalahan dan demerit points terapis (kategori Ringan, Sedang, Berat). Grid menampilkan nama penginput terakhir (`users_profile.full_name`) dan timestamp update. Modal Tambah/Edit. |
| **TR Faults** | `/hrd/tr-faults` | `AlertCircle` | **5, 8, 14, 15, 16** | `[5, 8, 14, 15, 16]` | Formulir pencatatan insiden kesalahan terapis harian. Role yang berwenang: Finance (5), Superuser (8), Manager Cabang (14), Evaluator Cabang (15), dan HR Holding (16). **Khusus Role 14 & 15:** dropdown outlet difilter dan terkunci ketat hanya pada cabang miliknya (`user.kode_outlet`). Role 5, 8, 16 dapat memilih seluruh outlet. (Akses Role 19 / Resepsionis telah dicabut). |
| **Report TR Faults** | `/hrd/report-tr-faults` | `FileWarning` | **2, 5, 6, 8, 13, 14, 15, 16, 19** | `[2, 5, 6, 8, 13, 14, 15, 16, 19]` | Laporan audit rekapitulasi pelanggaran terapis. Filter tanggal, kategori, dan cabang. **Khusus Role 6, 14, 15 & 19:** terkunci ketat pada cabang sendiri (`user.kode_outlet`). Role 2, 5, 8, 13, 16 dapat memfilter seluruh outlet secara nasional. Dilengkapi kartu metrik, ekspor CSV, dan cetak. |
| **KPI Variable** | `/hrd/kpi-variable` | `ListChecks` | **2, 5, 8, 13, 14** | `[2, 5, 8, 13, 14]` | Master variabel penilaian KPI per departemen selain `TR` dan `TB` (`hrd_kpi_variable`). Menggunakan master kategori dari `hrd_report_tr_category` serta daftar departemen unik dari `ot_hrd_karyawan_info.departemen` (tanpa `TR`/`TB`). Grid menampilkan status aktif, `update_by` (`users_profile.full_name` / `email`), dan `update_at`. |
| **KPI Mstr. Faults** | `/hrd/kpi-master-faults` | `ShieldAlert` | **2, 5, 8, 13, 14** | `[2, 5, 8, 13, 14]` | Katalog standar jenis kesalahan dan poin pengurang KPI departemen non-TR/TB (`hrd_kpi_master_faults`, struktur identik dengan `hrd_master_faults`). Grid menampilkan status aktif/nonaktif, `update_by` (`users_profile.full_name` / `email`), dan `update_at`. |
| **Employee Faults** | `/hrd/employee-faults` | `AlertCircle` | **2, 5, 6, 8, 14** | `[2, 5, 6, 8, 14]` | Formulir pencatatan insiden kesalahan harian karyawan aktif non-TR/TB (`hrd_kpi_faults` & `view_hrd_kpi_faults`, master dari `hrd_kpi_master_faults`). **Khusus Role 6 & 14:** outlet terkunci ke `user.kode_outlet`. **Khusus Role 6:** daftar karyawan aktif (`ot_hrd_karyawan_info`) dan log harian difilter tambahan hanya untuk `isadmin = 'Y'`. |
| **Employee KPI** | `/hrd/employee-kpi` | `UserCheck` | **2, 5, 6, 8, 14** | `[2, 5, 6, 8, 14]` | Formulir evaluasi KPI berkala karyawan aktif non-TR/TB (`hrd_report_kpi` & `hrd_report_kpi_detail`). Memuat variabel dinamis dari `hrd_kpi_variable` sesuai `departemen` karyawan terpilih, rekap kehadiran 5 periode terakhir dari `ot_hrd_karyawan_payroll_details.payroll_data`, poin pengurang dari `hrd_kpi_faults`, serta 3 evaluasi KPI terakhir. **Khusus Role 6 & 14:** outlet terkunci ke `user.kode_outlet`. **Khusus Role 6:** karyawan difilter tambahan hanya untuk `isadmin = 'Y'`. |
| **Rep. Employee Faults** | `/hrd/report-employee-faults` | `FileWarning` | **2, 5, 6, 8, 13, 14** | `[2, 5, 6, 8, 13, 14]` | Laporan rekapitulasi insiden kesalahan harian karyawan non-TR/TB dari `view_hrd_kpi_faults`, lengkap dengan ekspor CSV dan pratinjau cetak A4 (`printReportA4`). **Khusus Role 6 & 14:** outlet terkunci ke `user.kode_outlet`. **Khusus Role 6:** difilter tambahan hanya untuk karyawan `isadmin = 'Y'`. |
| **Report Employee KPI** | `/hrd/report-employee-kpi` | `FileText` | **2, 5, 6, 8, 13, 14** | `[2, 5, 6, 8, 13, 14]` | Laporan hasil evaluasi KPI karyawan non-TR/TB dari `hrd_report_kpi` & `hrd_report_kpi_detail`, dilengkapi filter 3 langkah, pratinjau cetak A4 tabel utama (`printReportA4`), modal rincian variabel & kesalahan periode (`Lihat Rincian`), serta tombol aksi cetak individu langsung per baris (`Cetak` -> `printEmployeeKpiEvaluationA4`). **Khusus Role 6 & 14:** outlet terkunci ke `user.kode_outlet`. **Khusus Role 6:** difilter tambahan hanya untuk karyawan `isadmin = 'Y'`. |

---

### 3.14. Utilitas Pengguna & Bantuan (Account & Tutorial)
**Grup Akses Sidebar (Bawah Sidebar):** Seluruh Role Terautentikasi
| Menu | Path / Route | Icon | Sidebar Allowed Roles | Route Guard (`App.tsx`) | Deskripsi & Batasan Akses |
|:---|:---|:---:|:---:|:---:|:---|
| **Tutorial Aplikasi** | `/tutorial` | `BookOpen` | **Semua Role** | `<ProtectedRoute>` | Pratinjau interaktif panduan pengguna resmi (`docs/USER_GUIDE.md`) dengan Daftar Isi, pencarian cepat, dan cetak panduan (tombol berada di atas `Akun Saya`). |
| **Notifikasi & Pengumuman** | `/notifications` | `Bell` | **Semua Role** *(via Popover Lonceng)* | `<ProtectedRoute>` | Pusat riwayat notifikasi & pengumuman sistem di jendela utama (diurutkan dari terbaru tanpa pemotongan paragraf), dilengkapi filter status baca (`Semua`/`Belum Dibaca`/`Sudah Dibaca`), filter kategori, pencarian, toggle status baca/belum dibaca, sorotan *deep-link* `?id=<id>`, serta tombol pintasan ke halaman terkait. Diakses melalui tombol **Lihat Semua Notifikasi** atau klik item pada popover ikon lonceng di kanan atas. |
| **Akun Saya** | `/change-password` | `UserCog` | **Semua Role** | `<ProtectedRoute>` | Pengelolaan profil nama lengkap (`users_profile.full_name` via `update_own_full_name`, tersedia untuk akun Email maupun Google OAuth) serta penggantian kata sandi akun email/password. |

---

## 4. Matriks Ringkas Akses Menu per Role

| Modul / Menu Grup | 1 Admin Holding | 2 Master HRD | 3 Laundry Admin | 4 Laundry Staff | 5 Finance | 6 Outlet Admin | 7 Warehouse Staff | 8 Superuser | 10 Finance Outlet | 11 Terapis | 13 Supervisor | 14 Auditor | 15 Evaluator | 16 Trainer/HR | 18 Web Admin | 19 Resepsionis | 20 IT Support |
|:---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **Dashboard Utama** | — | — | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | — | — | — | ✅ | — | ✅ |
| **POS > GC List** | — | — | — | — | ✅*(All)* | ✅*(Own)* | — | ✅*(All)* | — | — | ✅*(All)* | ✅*(Own)* | — | — | — | ✅*(Own)* | ✅*(All)* |
| **POS > Therapist Flow** | — | — | — | — | ✅*(1 Outlet)* | ✅*(Own)* | — | ✅*(1 Outlet)* | — | ✅*(Own)* | ✅*(1 Outlet)* | ✅*(Own)* | ✅*(Own)* | ✅*(1 Outlet)* | — | ✅*(Own)* | ✅*(1 Outlet)* |
| **POS > Booking** | — | — | — | — | ✅*(1 Outlet, RO)* | ✅*(Own, RO)* | — | ✅*(1 Outlet, RO)* | — | ✅*(Own, RO)* | ✅*(1 Outlet, RO)* | ✅*(Own, RO)* | ✅*(Own, RO)* | ✅*(1 Outlet, RO)* | — | ✅*(Own, Full)* | ✅*(1 Outlet, RO)* |
| **POS > Master Menu** | — | — | — | — | ✅*(All)* | ✅*(Own)* | — | ✅*(All)* | ✅*(Own)* | — | — | — | — | — | ✅*(All)* | — | — |
| **Manajemen Pengguna** | — | ✅*(All)* | — | — | — | ✅*(Cabang)* | — | ✅*(All)* | — | — | — | — | — | — | ✅ | — | — |
| **Inventaris & Opname** | — | — | — | — | — | ✅ | ✅ | ✅ | — | — | — | — | — | — | ✅ | — | — |
| **Laporan Stok** | ✅ | — | — | — | ✅ | ✅ | ✅*(Qty & Kartu Stok)* | ✅ | ✅ | — | ✅*(Kartu Stok)* | ✅*(Nilai, Selisih, Kartu Stok)* | — | — | ✅ | — | — |
| **Pemakaian/Retur Internal**| — | — | — | — | — | ✅ | ✅ | ✅ | ✅ | — | — | — | — | — | ✅ | — | — |
| **Pengadaan PO & Faktur** | ✅ | — | — | — | — | ✅ | — | ✅ | ✅ | — | — | — | — | — | ✅ | — | — |
| **Penerimaan GR Supplier** | ✅ | ✅ | — | — | — | ✅ | ✅ | ✅ | — | — | — | — | — | — | ✅ | — | — |
| **Laporan Procurement** | ✅ | — | — | — | ✅ | ✅ | ✅*(GR)* | ✅ | ✅ | — | ✅ | ✅ | — | — | ✅ | — | — |
| **Transfer Stok (STO)** | — | — | — | — | — | ✅ | ✅*(Issue/Rec)*| ✅ | ✅ | — | — | — | — | — | ✅ | — | — |
| **Laporan STO** | — | — | — | — | ✅ | ✅ | ✅*(Items)*| ✅ | ✅ | — | ✅ | ✅ | — | — | ✅ | — | — |
| **Produksi & Resep** | — | — | — | — | — | ✅*(Resep)*| ✅*(Run)*| ✅ | ✅*(Resep)*| — | — | — | — | — | ✅ | — | — |
| **Laporan Produksi** | ✅ | — | — | — | ✅ | ✅ | — | ✅ | ✅ | — | ✅ | ✅ | — | — | ✅ | — | — |
| **Kas & Bank Cabang** | — | — | — | — | — | ✅ | — | ✅ | ✅ | — | — | — | — | — | ✅ | — | — |
| **Kategori Transaksi** | — | — | — | — | ✅ | — | — | ✅ | — | — | — | — | — | — | ✅ | — | — |
| **Laporan Keuangan & AP** | ✅ | — | ✅ | — | ✅ | ✅ | — | ✅ | ✅ | — | ✅ | ✅ | — | — | ✅ | — | — |
| **Pelunasan Hutang & STO**| — | — | — | — | — | ✅ | — | ✅ | ✅ | — | — | — | — | — | ✅ | — | — |
| **Info Outlet** | — | — | — | — | — | ✅*(Own)* | — | ✅*(All)*| — | — | — | — | — | — | ✅ | — | — |
| **Master Kategori Gudang**| — | — | — | — | ✅ | ✅ | — | ✅ | ✅ | — | — | — | — | — | ✅ | — | — |
| **Master Produk & Harga** | — | — | — | — | — | ✅ | — | ✅ | ✅ | — | — | — | — | — | ✅ | — | — |
| **Pemasok (Supplier)** | — | — | — | — | — | ✅ | — | ✅ | ✅ | — | — | — | — | — | ✅ | — | — |
| **Customer (B2B)** | — | — | — | — | ✅*(All)* | ✅*(Own)* | — | ✅*(All)* | — | — | ✅*(All)* | — | — | — | — | — | — |
| **Jual Customer (SO, Faktur, AR)** | — | — | — | — | — | ✅*(Strict)* | — | — | — | — | — | — | — | — | — | — | — |
| **Jual Customer (Issue Barang)** | — | — | — | — | — | — | ✅*(Strict)* | — | — | — | — | — | — | — | — | — | — |
| **Lap. Jual & Kirim Customer** | — | — | — | — | ✅*(All)* | ✅*(Own)* | ✅*(Own)* | ✅*(All)* | — | — | ✅*(All)* | — | — | — | — | — | — |
| **CRM Inbox Outlet** | — | — | — | — | ✅ | ✅ | — | ✅ | — | — | ✅ | — | — | — | — | ✅ | — |
| **CRM WhatsApp Outlet** | — | — | — | — | ✅*(All, RO)* | ✅*(Own, Reply)* | — | ✅*(All, RO+Disc)* | — | — | ✅*(All, RO)* | ✅*(Own, RO)* | — | — | — | ✅*(Own, Full+QR)* | — |
| **CRM WhatsApp Holding** | — | — | — | — | ✅*(111, Full+QR)* | — | — | ✅*(111, Full+QR)* | — | — | ✅*(111, Full+QR)* | — | — | — | ✅*(111, Full+QR)* | — | ✅*(111, Full+QR)* |
| **CRM Inbox Holding** | — | — | — | — | — | — | — | ✅ | ✅ | — | — | — | — | — | ✅ | — | — |
| **Web Data CMS (Semua)** | — | — | — | — | ✅ | — | — | ✅ | — | — | ✅ | — | — | — | ✅ | — | — |
| **POS Dashboard (Live, Periodic, Master Target)** | — | — | — | — | ✅ | — | — | ✅ | — | — | ✅ | — | — | — | — | — | — |
| **POS Dashboard > Email Laporan Outlet** | — | — | — | — | — | — | — | ✅*(Strict)* | — | — | ✅*(Strict)* | — | — | — | — | — | — |
| **HRD Evaluasi & Faults TR / KPI** | — | ✅*(All kecuali Buat Evaluasi & TR Faults)* | — | — | ✅*(All)* | ✅*(Laporan Cabang & Input/Laporan KPI Admin Cabang)* | — | ✅*(All)* | — | — | ✅*(Laporan & Master KPI)* | ✅*(Input, Laporan Cabang & Master/Transaksi KPI)* | ✅*(TR Evaluasi/Faults Cabang)* | ✅*(TR Master/Evaluasi/Faults)* | — | ✅*(Laporan Cabang)* | ✅*(Performa TR All)* |

---

## 5. Security & Data Integrity Directives

1. **Mandatory No-Delete Policy**:
   * Kategori keuangan (`finance_transaction_categories`), kategori pengeluaran operasional (`master_issue_category`), dan kategori penyusutan (`master_shrinkage_categories`) **tidak boleh dihapus** demi menjaga integritas data riwayat audit transaksi gudang.
   * Modifikasi status hanya diizinkan melalui saklar alih (*switch toggle*) aktif/nonaktif (`is_active: true/false`). Izin `DELETE` telah dicabut pada level database PostgreSQL (`REVOKE DELETE ...`).
2. **Page Component Layout Protocol**:
   * Setiap halaman rute baru di `src/pages/**/*Page.tsx` **wajib** membungkus pohon komponennya menggunakan `<DashboardLayout>` dari `@/components/layout/Sidebar`.
3. **Bahasa Indonesia Baku Standard**:
   * Seluruh label, judul, placeholder, notifikasi toast, badge status, dan laporan cetak wajib menggunakan **Bahasa Indonesia baku**.
