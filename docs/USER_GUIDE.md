# Panduan Pengguna (User Guide)
## Zen Management System
**Zen Family Spa & Reflexology**

Selamat datang di Panduan Pengguna resmi **Zen Warehouse and Management System (WHMS)**. Dokumen ini dirancang sebagai pegangan praktis bagi staf gudang, admin cabang, tim keuangan (*finance*), dan manajemen holding dalam mengoperasikan seluruh fitur aplikasi gudang dan inventaris secara akurat dan sesuai prosedur standar perusahaan.

---

## 1. Akses Sistem & Memulai Aplikasi

### A. Tautan Resmi Aplikasi (URL)
Aplikasi WHMS dapat diakses langsung melalui peramban web (*Google Chrome*, *Microsoft Edge*, *Safari*, atau *Mozilla Firefox*) tanpa instalasi tambahan:
* **Lingkungan Latihan / Simulasi (Staging)**: [https://latihan-whmapp.zenfamilyspa.id](https://latihan-whmapp.zenfamilyspa.id)
  > [!NOTE]
  > Pada mode Latihan, terdapat banner kuning statis di bagian header paling atas: **"MODE LATIHAN (STAGING)"**. Data dan transaksi pada tautan ini hanya untuk uji coba atau pelatihan staf baru tanpa memengaruhi data cabang riil.
* **Lingkungan Live / Operasional Resmi (Production)**: [https://whmapp.zenfamilyspa.id/](https://whmapp.zenfamilyspa.id/)
  > [!IMPORTANT]
  > Gunakan tautan ini untuk seluruh transaksi operasional harian cabang dan gudang pusat holding.

---

### B. Masuk ke Akun (Login)
1. Buka tautan aplikasi sesuai kebutuhan (Latihan atau Operasional).
2. Terdapat 2 opsi masuk:
   * **Masuk dengan Email & Kata Sandi**:
     - Masukkan **Alamat Email** terdaftar dan **Kata Sandi**.
     - Klik tombol **Masuk**.
   * **Masuk dengan Google (Google Sign-In)**:
     - Klik tombol **Masuk dengan Google**.
     - Pilih akun Google resmi perusahaan Anda.
3. **Ketentuan Hak Akses Peran (Role-Based Access Control)**:
   - Pengguna dengan **Role 9 (UNASSIGNED)** atau **Role 17 (MEMBER)** tidak diizinkan masuk ke WHMS dan akan otomatis dialihkan keluar dengan notifikasi pemberitahuan.
   - Menu yang tampil pada bilah navigasi kiri (*sidebar*) disesuaikan secara otomatis berdasarkan hak akses peran masing-masing staf.

---

### C. Antarmuka Utama & Zen Dark Mode
* **Bilah Navigasi Samping (Sidebar)**: Mengelompokkan modul kerja terpadu: *POS Dashboard*, *Dashboard Utama*, *POS*, *Inventaris & Stok*, *Pembelian (Supplier)*, *Pengeluaran Barang (GI)*, *Jual Customer*, *Transfer Stok (STO)*, *Produksi*, *Keuangan & Akuntansi*, *Master Data*, *Web Data*, *CRM*, dan *HRD*.
* **Ganti Mode Gelap (Zen Dark Mode)**:
  - Klik tombol **Ganti Mode Gelap** di bagian bawah sidebar untuk mengaktifkan tema malam (*River Stone Palette*) yang nyaman di mata untuk shift malam.
  - Klik kembali untuk beralih ke mode terang (*Zen Linen*). Pilihan tema tersimpan otomatis di perangkat Anda.
* **Tutorial Aplikasi (Panduan Pengguna)**:
  - Tersedia di bagian bawah sidebar (tepat di atas **Akun Saya**) untuk seluruh pengguna.
  - Membuka panduan operasional WHMS terbaru langsung di dalam aplikasi lengkap dengan **Daftar Isi**, **Pencarian Topik**, dan tombol **Cetak Panduan**.
* **Akun Saya (Nama Lengkap, Ubah Kata Sandi & Reset Sandi)**:
  - Menu **Akun Saya** tersedia di sidebar bawah untuk seluruh pengguna yang login (baik melalui Email & Kata Sandi maupun Google Sign-In).
  - Pada halaman **Akun Saya**, pengguna dapat memperbarui **Nama Lengkap (`full_name`)** akunnya masing-masing secara mandiri melalui tombol **Simpan Nama**. Nama lengkap ini otomatis ditampilkan pada blok tanda tangan cetakan **Purchase Order (PO)**, **Goods Receipt (GR)**, dan **Transfer Stok (STO)** (sementara kolom **Disetujui Oleh** dibiarkan kosong `( ................ )` untuk diisi manual saat dicetak).
  - Pengguna akun Email & Kata Sandi juga dapat mengganti kata sandi pada halaman **Akun Saya**.
  - *Jika lupa kata sandi akun Email & Kata Sandi:* Hubungi **SUPERUSER (Role 8)** agar melakukan reset melalui tombol **Reset Sandi** pada menu **Manajemen Pengguna** (`/users`), lalu login menggunakan kata sandi sementara yang diberikan dan segera ganti melalui menu **Akun Saya**.
  - *Catatan:* Pengguna yang masuk via Google OAuth akan mendapatkan notifikasi bahwa kata sandi dikelola langsung melalui akun Google masing-masing (tidak memerlukan reset kata sandi lokal), namun tetap dapat memperbarui **Nama Lengkap**.

---

### D. Memasang Aplikasi ke Perangkat (PWA / Install to Device)
WHMS mendukung teknologi **Progressive Web App (PWA)** sehingga dapat dipasang langsung ke layar utama HP, tablet gudang, maupun komputer kasir seperti aplikasi *native* (tanpa perlu mengunduh dari Play Store/App Store):

1. **Melalui Banner Otomatis di Aplikasi:**
   - Saat membuka WHMS pertama kali di browser yang mendukung, akan muncul kartu **"Pasang Zen WHMS"** di pojok kiri bawah layar.
   - Klik tombol **Pasang Aplikasi**, lalu konfirmasi **Install / Pasang**.

2. **Perangkat Android (Google Chrome / Edge):**
   - Buka tautan resmi WHMS di **Google Chrome**.
   - Jika banner belum muncul, ketuk ikon menu titik tiga (`⋮`) di pojok kanan atas browser.
   - Pilih **Tambahkan ke layar utama (Add to Home screen)** atau **Instal aplikasi (Install app)**, lalu ketuk **Instal**.
   - Ikon **Zen WHMS** akan muncul di layar utama Android Anda dan terbuka dalam mode layar penuh (*standalone*).

3. **Perangkat iPhone / iPad (Safari iOS):**
   - Buka tautan resmi WHMS menggunakan peramban **Safari**.
   - Ketuk tombol **Bagikan (Share)** (ikon kotak dengan panah ke atas) di bilah navigasi Safari (atau klik **Pasang Aplikasi** pada banner untuk melihat panduan visual).
   - Gulir ke bawah dan pilih **Tambah ke Layar Utama (Add to Home Screen)**.
   - Ketuk **Tambah (Add)** di pojok kanan atas.

4. **Komputer / Laptop Windows & macOS (Google Chrome / Microsoft Edge):**
   - Buka tautan resmi WHMS di **Chrome** atau **Edge**.
   - Klik ikon **Instal (komputer dengan tanda panah / `+`)** di sisi kanan bilah alamat URL browser, atau buka menu browser (`⋮` / `...`) $\rightarrow$ **Simpan dan bagikan / Apps** $\rightarrow$ **Instal Zen Warehouse Management**.
   - Aplikasi akan terpasang sebagai jendela aplikasi mandiri dan memiliki pintasan di Desktop / Start Menu.

> [!NOTE]
> **Koneksi Internet & Pembaruan Otomatis:** Fitur PWA di WHMS mempercepat pemuatan antarmuka aplikasi, namun **koneksi internet tetap diperlukan** saat mencatat transaksi stok, Stock Opname, atau keuangan agar data selalu tersinkronisasi *real-time* dengan server pusat. Setiap pembaruan sistem akan otomatis terpasang saat aplikasi dibuka kembali.

---

### E. Mengaktifkan Notifikasi Pengumuman (Ikon Lonceng 🔔)
WHMS dilengkapi sistem **Notifikasi Latar Belakang (*Web Push*)** dan **Papan Pengumuman Dalam Aplikasi (*In-App Notification*)** agar staf cabang maupun holding langsung menerima informasi saat modul baru diluncurkan atau ada pembaruan penting:

1. **Cara Mengaktifkan Notifikasi pada Perangkat Anda:**
   - Login ke aplikasi WHMS, lalu ketuk ikon **Lonceng (🔔)** di pojok kanan atas layar (*header*).
   - Pada panel pengumuman yang muncul, klik tombol hijau **Aktifkan**.
   - Ketika browser memunculkan dialog izin, klik **Izinkan (*Allow*)**.
   - Setelah aktif, status akan berubah menjadi **"Notifikasi Push perangkat aktif"** dan ikon lonceng berubah menjadi **Lonceng Berdering**.
2. **Panduan Khusus Berdasarkan Perangkat:**
   - **Android (Chrome / Edge / PWA Terpasang):** Notifikasi langsung muncul di bilah status (*status bar*) lengkap dengan getar meski aplikasi WHMS sedang ditutup.
   - **Komputer / Laptop (Windows & macOS):** Notifikasi tampil di *Action Center* / *Notification Center* sistem operasi meski jendela browser/PWA ditutup (pastikan mode *Do Not Disturb / Focus Assist* tidak dalam keadaan menyala dan browser tidak dalam mode *Incognito/Tamu*).
   - **iPhone / iPad (Safari iOS 16.4 ke atas):** Pengguna iOS **wajib memasang WHMS ke Layar Utama (*Add to Home Screen*)** terlebih dahulu (lihat Bagian 1.D.3), lalu membuka aplikasi dari ikon WHMS di Layar Utama sebelum menekan tombol **Aktifkan** pada ikon Lonceng.
3. **Membaca Paragraf Penuh di Halaman Notifikasi (`/notifications`), Filter & Status Baca:**
   - Lencana angka merah di ikon Lonceng menunjukkan jumlah pengumuman yang belum Anda baca.
   - Klik salah satu item pengumuman di popover lonceng **atau** klik tombol **Lihat Semua Notifikasi** di bagian bawah popover untuk membuka halaman penuh **Notifikasi & Pengumuman** (`/notifications`) di jendela utama.
   - Pada halaman penuh tersebut, seluruh pengumuman diurutkan dari **yang paling baru di posisi teratas** dan ditampilkan dengan **isi paragraf utuh tanpa terpotong**.
   - Tersedia 3 kartu ringkasan (**Total Notifikasi**, **Belum Dibaca**, **Sudah Dibaca**), filter status baca & kategori, kolom pencarian, tombol **Tandai Semua Sudah Dibaca**, tombol per kartu **Tandai Sudah Dibaca** / **Tandai Belum Dibaca**, serta tombol **Buka Halaman Terkait** bila pengumuman terhubung ke modul tertentu.
   - Jika ingin berhenti menerima notifikasi latar belakang pada perangkat tertentu, buka ikon Lonceng lalu klik **Nonaktifkan**.
4. **Broadcast Pengumuman Baru (Khusus Role 8 — SUPERUSER):**
   - Pengelola sistem (`SUPERUSER`) dapat mengakses menu **Pengumuman & Push** (`/admin/announcements`) untuk mengirim pengumuman ke **Semua Pengguna**, **Role Tertentu**, atau **Outlet Tertentu**, melihat jumlah perangkat aktif per platform (Android/iOS/Desktop), dan meninjau riwayat pengiriman.

---

## 2. Modul Master Data

Menu Master Data digunakan untuk mengelola data acuan produk, kategori, vendor, dan profil cabang.

### A. Master Produk (`Master Data > Master Produk`)
1. **Daftar Produk & Pencarian Menyeluruh (Server-Side Search)**:
   - Menampilkan seluruh katalog barang lengkap dengan SKU, Nama Produk, Kategori, Satuan Beli/Jual, dan Status.
   - Dilengkapi kolom pencarian instan berbasis server (*server-side search* via `ilike` Supabase) yang menyaring nama produk dan SKU di seluruh basis data, memastikan barang yang berada di halaman-halaman berikutnya (*pagination*) tetap ditemukan seketika tanpa harus berpindah halaman secara manual.
   - Filter cepat jenis produk: **Semua Barang**, **Khusus Laundry**, atau **Bukan Laundry**.
2. **Penanda Barang Binatu / Laundry**:
   - Saat menambah atau mengubah produk linen (misal: handuk mandi, kimono, sprei bed spa, sarung bantal), aktifkan saklar toggle **"Barang Binatu / Laundry"**.
   - Produk binatu akan memiliki badge hijau **"Laundry"** pada tabel, mempermudah identifikasi alur cucian linen cabang.
3. **Unggah Foto Produk (Penyimpanan Lokal Perangkat)**:
   - Pada form Tambah/Ubah Produk, terdapat slot **Foto Produk 1** dan **Foto Produk 2**.
   - Klik **Pilih Foto** untuk mengambil berkas gambar (`.jpg`, `.png`, `.webp`, maks. 5 MB) dari penyimpanan komputer/laptop Anda.
   - Dilengkapi pratinjau instan (*live preview*), tombol **Ganti**, dan tombol **Hapus**.
   - Pada tabel daftar produk, klik thumbnail foto produk untuk memperbesar tampilan (*Zoom Photo Modal*).

---

### B. Kategori Pemakaian (`Master Data > Kategori Pemakaian`)
> [!NOTE]
> Modul ini dialokasikan khusus untuk **Role 5 (Finance)**, **Role 6 (Outlet Admin)**, **Role 8 (Superuser)**, dan **Role 10 (Finance Outlet)**.
1. Digunakan untuk mengelompokkan tujuan pengeluaran bahan operasional cabang (misal: *Operational Spa*, *Linen & Laundry*, *Cleaning & Sanitation*, *Office Supplies*, dll.).
2. **Kebijakan Integritas Ketat (No-Delete)**:
   - Data kategori pemakaian **TIDAK DAPAT DIHAPUS** demi menjaga keutuhan riwayat audit pemakaian internal.
   - Untuk menonaktifkan kategori yang sudah tidak digunakan, cukup matikan tombol saklar **Aktif / Nonaktif** (`is_active`).

---

### C. Kategori Penyusutan (`Master Data > Kategori Penyusutan`)
> [!NOTE]
> Modul ini dialokasikan khusus hanya untuk **Role 5 (Finance)** dan **Role 8 (Superuser)**.
1. Digunakan untuk mengelola daftar alasan/kategori penyusutan atau pemusnahan stok barang di gudang (misal: *Barang Kadaluarsa (Expired)*, *Barang Rusak / Pecah / Bocor*, *Tumpah / Terkontaminasi*, *Kehilangan / Selisih Stok*, *Linen / Handuk Rusak Tidak Layak Pakai*, *Lainnya*).
2. **Kebijakan Integritas Ketat (No-Delete)**:
   - Data kategori penyusutan **TIDAK DAPAT DIHAPUS** untuk menjaga keutuhan jejak audit (*audit trail*) transaksi penyusutan historis.
   - Untuk menonaktifkan kategori yang sudah tidak dipakai, gunakan tombol saklar **Aktif / Nonaktif** (`is_active`).

---

### D. Info Outlet (`Master Data > Info Outlet`)
> [!NOTE]
> Khusus untuk **Role 6 (Outlet Admin)**.
1. Sistem otomatis mendeteksi dan mengunci data hanya pada cabang milik admin yang bersangkutan.
2. Menampilkan informasi identitas cabang: Kode Outlet, Nama Outlet, Status Operasional, Izin Transaksi Antar-Outlet (STO), dan Grup Outlet.
3. **Pembaruan Informasi Cabang**:
   - Admin cabang dapat memperbarui: Alamat Lengkap, Kota, Provinsi, Nomor Telepon, Nomor WhatsApp, dan Email Outlet.
   - **Integrasi Peta & Lokasi**: Klik tombol **Gunakan Lokasi Saat Ini** untuk mengisi titik koordinat GPS perangkat secara otomatis, melihat pratinjau peta Google Maps interaktif, atau membuka navigasi langsung via tautan Google Maps.
4. **Pemetaan Ketersediaan Menu Layanan Cabang (`Layanan Tersedia di Outlet Ini` & `web_outlet_services`):**
   - Pada bagian bawah halaman Info Outlet, admin cabang dapat memilih dan mencentang layanan perawatan spa mana saja yang aktif disediakan oleh cabang bersangkutan (mengambil acuan dari *Master Menu Layanan Global*).
   - Pengunjung website statis yang melihat menu layanan dapat membuka dropdown ketersediaan cabang untuk memastikan apakah layanan tersebut ada di cabang kota mereka.
   - **Kebijakan Tanpa Harga Cabang (Zero-Price Standard):** Pada pengaturan cabang ini, **tidak terdapat kolom pengisian/pengubahan harga**, dan website statis juga **tidak menampilkan harga layanan** demi menghindari salah persepsi dari pengunjung mengingat adanya variasi tarif dan promo antar-cabang di kota yang berbeda.

---

### E. Pengaturan Satuan & Harga (`Master Data > Harga & Satuan`)
1. Menentukan konversi satuan (*UOM*) serta **Harga Beli** dan **Harga Jual** barang per cabang.
2. **Format Rupiah 2 Desimal Otomatis (`#.#,#0`)**:
   - Input **Harga Beli** dan **Harga Jual** mendukung penyimpanan hingga **2 angka desimal** dengan format standar Indonesia `#.#,#0` (contoh: `12.500,00` atau `12.500,50`).
   - Pengguna **tidak perlu mengetik titik pemisah ribuan** secara manual—sistem otomatis memformat pemisah ribuan (`.`) saat angka diketik.
   - Untuk memasukkan nilai desimal (sen), pengguna dapat menekan tombol **`.` (titik) pada Numpad keyboard** maupun tombol **`,` (koma)**, yang otomatis dikonversi menjadi pemisah desimal `,`.
   - Saat berpindah kolom (*blur*), angka bulat otomatis dilengkapi dengan akhiran `,00`.
3. Mengubah satuan beli (*Purchase UOM*) otomatis menyinkronkan satuan dasar (*Base UOM*) untuk mencegah selisih konversi pada resep dan produksi.

---

### F. Master Fasilitas (`Master Data > Master Fasilitas`)
> [!NOTE]
> Dapat diakses oleh **Role 5 (Finance)**, **Role 8 (Superuser)**, **Role 13 (Owner)**, dan **Role 18 (Web Admin)**.
1. Digunakan untuk mengelola daftar fasilitas unggulan cabang yang ditampilkan kepada pengunjung di website statis publik (misal: *Ruang Perawatan VIP Couple*, *Foot Reflexology Lounge*, *Kamar Mandi Shower Pribadi*, *Bathtub Rendam Herbal*, *Area Parkir Luas*, *Free Wi-Fi & Teh Jahe*, dll.).
2. **Form Tambah / Ubah Fasilitas**:
   - Masukkan **Kode Fasilitas** dan **Nama Fasilitas**.
   - Pilih **Kategori Fasilitas** (misal: *Ruangan*, *Kenyamanan*, *Fasilitas Umum*).
   - Masukkan **Deskripsi Singkat** dan **Urutan Tampilan (`sort_order`)**.
   - Tentukan nama ikon (*Icon Name* dari pustaka Lucide Icons).
3. **Unggah Foto Fasilitas (Supabase Storage `web-facilities`):**
   - Dilengkapi slot unggah gambar fasilitas (**Foto Fasilitas 1** dan **Foto Fasilitas 2**).
   - Foto otomatis diunggah langsung ke *bucket* Supabase Storage `web-facilities` (maks. 5 MB) dengan penamaan otomatis berformat rapi.
   - Tersedia tombol pratinjau (*live preview*), ganti foto, dan hapus foto.
4. **Saklar Alih Aktif / Nonaktif (`is_active`):**
   - Admin web dapat mengaktifkan atau menonaktifkan fasilitas tertentu dari tampilan website publik kapan saja secara instan tanpa menghapus rekaman data.

---

### G. Master Customer B2B (`Master Data > Customer`)
> [!NOTE]
> Hak akses menu **Master Data > Customer**:
> - **Role 6 (Admin Outlet)**: Dapat melakukan CRUD data customer yang **terkunci ketat hanya pada cabang miliknya sendiri** (`kode_outlet`).
> - **Role 5 (Finance), Role 8 (Superuser), & Role 13 (Supervisor / Direksi)**: Dapat membuka dan memfilter data customer untuk **seluruh outlet** (`Semua Outlet` atau cabang tertentu).

Menu ini digunakan untuk mengelola daftar pelanggan B2B (instansi, hotel, mitra korporasi, atau reseller) yang melakukan pembelian barang langsung dari gerai Zen Family Spa:
1. **Identitas Customer Perusahaan**:
   - **Gerai / Outlet**: Untuk Role 5, 8, dan 13 saat menambah data baru, pilih outlet pemilik data customer (Role 6 otomatis terikat ke cabangnya sendiri).
   - **Nama Customer / Perusahaan** (*wajib diisi*), **Alamat Lengkap**, **Kota**, **No. Telepon Perusahaan**, dan **Email Perusahaan**.
2. **Informasi PIC (*Person In Charge*)**:
   - Menyimpan kontak penanggung jawab langsung di pihak customer: **Nama PIC (`pic_name`)**, **No. HP / WA PIC (`pic_phone`)**, dan **Email PIC (`pic_mail`)**.
   - Informasi PIC akan otomatis ikut tercetak pada dokumen **Surat Jalan (A5)** dan **Faktur Penjualan (A5)**.
3. **Informasi Rekening Bank (Opsional)**:
   - Pilih **Bank**, **Nomor Rekening**, dan **Nama Pemilik Rekening** untuk pencatatan profil pembayaran/rekening mitra customer.
4. **Pencarian & Filter**:
   - Cari data customer secara instan berdasarkan nama customer, kota, nama PIC, nomor HP PIC, atau email PIC.

---

## 3. Modul Web Data (Website Management)

Modul ini dikhususkan bagi **Admin Web / Tim Marketing & Manajemen** untuk mengelola seluruh konten interaktif dan dinamis yang tampil pada website resmi Zen Family Spa & Reflexology (`frontend\website`).

> [!NOTE]
> Modul pada menu **Web Data** dialokasikan khusus untuk **Role 18 (Web Admin)**, **Role 8 (Superuser)**, **Role 5 (Finance)**, dan **Role 13 (Owner)**.

---

### A. Galeri Foto (`Web Data > Galeri Foto`)
Digunakan untuk mengelola foto-foto suasana, ruangan spa, produk aromaterapi, dan terapis yang tampil pada seksi Galeri di website publik:
1. **Daftar Galeri & Pratinjau**:
   - Menampilkan tabel seluruh foto galeri lengkap dengan thumbnail gambar, judul, kategori, cabang terkait, status aktif, dan nomor urutan.
   - Klik thumbnail foto untuk memperbesar tampilan (*Zoom Lightbox*).
2. **Tambah / Ubah Foto Galeri**:
   - Klik tombol **+ Tambah Foto Galeri**.
   - Masukkan **Judul Foto** dan **Deskripsi Singkat** (opsional).
   - Pilih **Kategori Foto**: *Suasana Spa*, *Ruang Perawatan*, *Produk & Aromaterapi*, atau *Terapis & Layanan*.
   - Pilih **Cabang Terkait** (opsional, kosongkan jika merupakan foto umum/global).
   - Tentukan **Nomor Urut Tampilan (`sort_order`)** untuk mengatur urutan kemunculan di website.
   - **Unggah Gambar**: Klik tombol pilih berkas untuk mengunggah foto langsung ke Supabase Storage *bucket* `web-galleries` (format JPG/PNG/WebP, maks. 5 MB).
3. **Saklar Alih Aktif / Nonaktif (`active`)**:
   - Admin dapat menonaktifkan foto galeri tertentu kapan saja hanya dengan mengklik tombol saklar (*switch toggle*) pada tabel.
   - Foto yang dinonaktifkan akan **seketika menghilang dari website publik** tanpa menghapus file asli dari database.

---

### B. Menu Layanan Global (`Web Data > Menu Layanan`)
Digunakan untuk mengelola katalog menu perawatan spa dan relaksasi yang ditawarkan kepada pengunjung website:
1. **Standarisasi 3 Kategori Layanan**:
   Sesuai arahan operasional manajemen, kategori layanan dikelompokkan secara baku ke dalam 3 kategori utama:
   * **Body Massage**: Layanan pijat tubuh menyeluruh (misal: *The Royal Touch*, *Balinese Massage*, *Hot Stone Therapy*, *Secluded Relaxation*).
   * **Foot Reflexology**: Layanan refleksi kaki dan punggung (misal: *Foot Relaxing*, *Back & Shoulder Massage*).
   * **Addition**: Layanan tambahan / add-on perawatan (misal: *Body Scrub Boreh*, *Totok Wajah*, *Aromatherapy Oil Upgrade*).
2. **Tambah / Ubah Menu Layanan**:
   - Masukkan **Kode Layanan** (unik) dan **Nama Layanan**.
   - Pilih **Kategori Layanan** (Body Massage, Foot Reflexology, atau Addition).
   - Masukkan **Durasi Perawatan** (dalam menit, contoh: 60, 90, 120 menit).
   - Isi kolom **Deskripsi Layanan** dan **Manfaat Perawatan (*Benefits*)**.
   - Tentukan **Urutan Tampilan (`sort_order`)** pada halaman web.
   - **Unggah Foto Layanan**: Unggah 1 foto representatif perawatan langsung ke Supabase Storage *bucket* `web-services` (maks. 5 MB).
3. **Saklar Alih Aktif / Nonaktif (`active`)**:
   - Layanan yang saklarnya dimatikan tidak akan muncul pada daftar menu website statis.
4. **Kebijakan Bebas Harga (Zero-Price Standard)**:
   - Formulir menu layanan sengaja tidak memuat kolom harga.
   - Pada kartu layanan di website statis, harga tidak ditampilkan dan tombol *"Pilih Layanan Ini"* ditiadakan. Sebagai gantinya, pengunjung dapat melihat accordion daftar cabang mana saja yang menyediakan layanan tersebut.

---

### C. User Testimoni & Moderasi Ulasan (`Web Data > User Testimoni`)
Fitur moderasi terpusat untuk memeriksa, menyetujui, atau menonaktifkan ulasan (*review*) yang dikirimkan oleh pelanggan/member resmi dari website statis:
1. **Ketentuan Pengirim Ulasan**:
   - Hanya pengunjung yang telah mendaftar/masuk sebagai **Member Resmi Zen** menggunakan akun Google mereka yang dapat menulis ulasan.
   - Member diwajibkan memilih cabang yang dikunjungi, memberikan penilaian kepuasan, menulis komentar, dan dapat melampirkan foto kunjungan nyata langsung dari kamera ponsel atau galeri perangkat.
2. **Filter & Pencarian Ulasan**:
   - Tab **Semua**: Menampilkan seluruh ulasan yang masuk ke sistem.
   - Tab **Menunggu Moderasi**: Menyaring ulasan baru yang berstatus `published = false` (memerlukan peninjauan admin sebelum tayang ke publik).
   - Tab **Sudah Tayang**: Menyaring ulasan yang saat ini sedang aktif tampil di website statis (`published = true`).
   - Kotak **Pencarian**: Mencari ulasan berdasarkan nama pelanggan, nama cabang, atau kata kunci dalam teks komentar.
3. **Pemeriksaan Konten Ulasan**:
   - **Identitas Member**: Menampilkan foto profil Google pelanggan, nama lengkap, dan email member.
   - **Cabang Dikunjungi**: Nama cabang dan kota yang diulas.
   - **Tingkat Kepuasan 5-Smile**: Sistem menggunakan 5 indikator emotikon Smile ekspresif (bukan bintang konvensional):
     - 😠 **1: Sangat Kecewa**
     - 🙁 **2: Kurang Puas**
     - 😐 **3: Cukup / Netral**
     - 🙂 **4: Puas**
     - 😄 **5: Sangat Puas**
   - **Pratinjau Foto Kunjungan**: Jika pelanggan melampirkan foto suasana gerai atau perawatan, thumbnail foto akan muncul. Klik thumbnail untuk membuka pratinjau foto resolusi penuh (*Photo Preview Modal*).
4. **Saklar Alih Publikasi (`published`)**:
   - Seluruh ulasan yang baru dikirim oleh member otomatis berstatus **Menunggu Moderasi** (`published = false`).
   - Admin cukup menggeser saklar toggle **Tayang di Web** ke posisi **Aktif (Hijau)** untuk langsung menerbitkan ulasan ke website statis.
   - Jika ditemukan komentar yang melanggar norma atau spam, admin cukup mematikan saklar tanpa perlu menghapus rekaman dari database audit.
   - **Aturan Tayang Website**: Website statis secara otomatis hanya menampilkan **6 ulasan terbaru yang berstatus `published = true`**.

---

---

### D. Berita & Promo (`Web Data > Berita & Promo`)
Digunakan oleh tim promosi dan admin web untuk mengelola konten spanduk dan pengumuman promosi yang tampil dalam bentuk Carousel mewah di halaman utama website statis:
1. **Daftar Berita & Promo**:
   - Menampilkan tabel seluruh materi promosi lengkap dengan thumbnail gambar, judul, teks badge promosi, periode tanggal aktif, status tayang, dan urutan tampilan.
2. **Tambah / Ubah Berita & Promo**:
   - Klik tombol **+ Tambah Berita & Promo**.
   - Masukkan **Judul Promosi** dan **Subjudul** dalam Bahasa Indonesia serta versi Bahasa Inggris (opsional).
   - Isi kolom **Deskripsi Lengkap Promosi** (tersedia kolom terjemahan bahasa Inggris).
   - Masukkan **Teks Badge** (misal: `PROMO TERBATAS`, `SPECIAL DISCOUNT`, `NEW TREATMENT`).
   - Tentukan **Tautan Aksi (CTA URL)**, misalnya link menuju nomor WhatsApp cabang atau halaman menu layanan.
   - Atur **Periode Aktif**: Tanggal Mulai (`start_date`) dan Tanggal Berakhir (`end_date`). Promosi otomatis tidak tampil di website jika telah melewati tanggal berakhir.
   - Atur **Nomor Urutan (`sort_order`)** untuk menentukan urutan slide carousel.
   - **Unggah Gambar Banner**: Unggah gambar banner promosi lanskap beresolusi tinggi langsung dari penyimpanan perangkat Anda (tanpa kamera / zero-camera standard) ke Supabase Storage *bucket* `web-news-promo` (maks. 5 MB).
3. **Saklar Alih Aktif / Nonaktif (`active`)**:
   - Admin dapat menonaktifkan promosi kapan saja dengan saklar alih tanpa menghapus data historis.

---

## 4. Pengadaan Barang (Procurement)

### A. Membuat Pesanan Pembelian / Purchase Order (PO)
1. Buka menu **Pembelian (Supplier) > Pesanan Pembelian (PO)**.
2. Klik tombol **+ Tambah PO Baru**.
3. Pilih **Pemasok (Supplier)**, **Tanggal Transaksi**, dan nomor referensi RO (jika ada).
4. Klik **Tambah Item** untuk memilih produk, jumlah kuantitas (*Qty*), dan harga satuan (otomatis berformat pemisah ribuan).
5. Klik **Simpan PO**. Dokumen akan berstatus `ISSUED` menunggu pengiriman dari pemasok.

---

### B. Penerimaan Barang Masuk (Goods Receipt)
1. Buka menu **Pembelian (Supplier) > Penerimaan Supplier (GR)**.
2. Klik tombol **Receive Goods / Terima Barang** di pojok kanan atas.
3. Pilih nomor **Purchase Order (PO)** yang barangnya tiba di cabang.
4. Masukkan nomor **Delivery Note / Ref No (Surat Jalan)** dari pemasok.
5. **Unggah Foto Bukti Penerimaan / Surat Jalan (Opsional - Maks. 3 Foto)**:
   - Tersedia **3 slot foto**: **Foto 1 (Surat Jalan)**, **Foto 2 (Kondisi Barang)**, dan **Foto 3 (Tambahan)**.
   - Pada masing-masing slot, klik tombol **Kamera** untuk memotret langsung menggunakan kamera perangkat (HP/Tablet/Webcam PC), atau klik **Galeri** untuk memilih gambar dari penyimpanan perangkat.
   - Sistem otomatis mengompresi ukuran foto kamera agar proses unggah cepat dan hemat kuota.
   - Bersifat **Opsional**: pengguna tetap dapat menyimpan penerimaan barang tanpa foto, cukup 1 foto, atau maksimal 3 foto sekaligus.
6. Masukkan **Jumlah Diterima (Receive Now)** sesuai fisik yang dihitung di lapangan.
   > [!CAUTION]
   > Sistem menolak penerimaan berlebih (*over-receiving*). Anda tidak dapat memasukkan jumlah yang melebihi sisa kuantitas pemesanan pada PO (`Remaining`).
7. Klik **Confirm Receipt**. Saldo stok barang di gudang otomatis bertambah secara *real-time*.
8. **Melihat Foto Bukti Penerimaan (Galeri Multi-Foto)**:
   - Seluruh foto yang diunggah (maksimal 3 foto per GR, dan terhimpun lengkap lintas GR apabila PO diterima bertahap/parsial) dapat dilihat melalui tombol **Foto (N)** / **Foto GR (N)** pada kolom **Aksi** di **Riwayat Penerimaan (GR)**, **Laporan Penerimaan Supplier**, **Laporan Pesanan (PO)**, serta pada kartu **Bukti Foto Penerimaan** di **Halaman Detail GR**.
   - Dialog galeri mendukung navigasi **Sebelumnya / Berikutnya** (tombol atau panah keyboard), *thumbnail strip*, label nomor dokumen GR sumber foto, dan **Buka di Tab Baru**.

### C. Pembuatan Faktur Pembelian (PO) — Ongkos Kirim & Biaya Lain-lain
1. Buka menu **Pembelian (Supplier) > Faktur Pembelian (PO)** (`/procurement/invoicing-po`).
2. Pilih PO berstatus **`COMPLETED`** lalu klik **Buat Faktur**.
3. Isi **Nomor Faktur Pemasok** dan **Tanggal Jatuh Tempo Pembayaran**.
4. Isi biaya tambahan (bila ada):
   - **Ongkos Kirim (Opsional)**: biaya pengiriman/ekspedisi (`>= 0`, mendukung 2 angka desimal).
   - **Biaya Lain-lain (Opsional, 2 Desimal)**: mendukung nilai **positif (`+`)** untuk tambahan tagihan (misal PPN/packing kayu/materai/admin) maupun **negatif (`-`)** sebagai pemotong/diskon/pembulatan turun (selama total akhir faktur tidak negatif).
   - **Keterangan Biaya Lain-lain**: **wajib diisi** apabila nominal **Biaya Lain-lain** tidak sama dengan `0`.
5. Nilai total faktur otomatis tercatat ke **Laporan Faktur Pembelian**, **Cetakan Faktur / Nota Debet**, **Buku Besar Hutang (AP Ledger)**, serta ikut diperhitungkan saat melakukan **Batal PO / Retur Pembelian**.

### D. Pembatalan & Retur Pesanan Pembelian (Batal PO)
Fitur **Batal PO** tersedia langsung pada halaman **Laporan Pesanan (PO)** (`/procurement/report-po`) pada kolom **Aksi** (tombol **Batal PO** dengan ikon + keterangan teks di bawah ikon) untuk Role **5 (Finance), 6 (Outlet Admin), 8 (Superuser), 10 (Finance Outlet), dan 14 (Manager Cabang)** (Role 6, 10, 14 dibatasi pada PO milik outlet sendiri).

Aturan alur pembatalan/retur berdasarkan status PO:
1. **PO Pra-Penerimaan (`ISSUED`, belum ada GR & belum ada Faktur)**:
   - Pembatalan langsung mengubah status PO menjadi `CANCELLED` tanpa membuat dokumen retur pembelian maupun mutasi pemotongan stok.
2. **PO Sudah Diterima (`PARTIAL` atau `COMPLETED`) — Retur Penuh maupun Sebagian**:
   - Sistem membuat dokumen **Retur Pembelian (`PR-YYYYMMDD-XXXX`)**, memotong saldo stok gudang outlet (`inventory_balance`), mengurangi `qty_received` pada item PO, serta mencatat mutasi keluar **`PURCHASE_RETURN`** pada **Kartu Stok**.
   - **Retur Penuh (Full Return)**: mengembalikan seluruh sisa barang yang telah diterima dan mengubah status PO menjadi **`RETURNED`**.
   - **Retur Sebagian (Partial Return)**: pengguna dapat mengatur kuantitas retur per item secara fleksibel; pada PO `COMPLETED` tersedia opsi membuka kembali PO ke status `PARTIAL` agar sisa item dapat diterima ulang.
   - Jika stok gudang saat ini lebih kecil dari kuantitas yang akan diretur (misalnya barang sudah terpakai/terjual), sistem otomatis menolak retur tersebut.
3. **PO Sudah Difakturkan (`INVOICED`) — Belum Dibayar (`UNPAID`)**:
   - Selain membalik stok & GR, sistem otomatis menerbitkan dokumen **Nota Debet / Faktur Pengurang (`DN-YYYYMMDD-XXXX`)** dengan nilai negatif (memperhitungkan potongan ongkos kirim maupun penyesuaian biaya lain-lain), memotong hutang supplier pada **Buku Besar Hutang (AP Ledger)**, serta menutup faktur asli menjadi `CANCELLED` apabila dilakukan retur penuh.
   - Nota Debet dapat dilihat pada **Laporan Faktur Pembelian** (`/finance/report-invoices`) maupun melalui tombol **Retur Nx** pada baris PO.
4. **PO / Faktur Sudah Dibayar (`PAID` atau `PARTIAL` Payment)**:
   - PO yang sudah berstatus **`PAID`** atau memiliki faktur dengan pembayaran/alokasi (`PAID`, `PARTIAL`, atau `paid_amount > 0`) **diblokir keras** dan tidak dapat dibatalkan maupun diretur.
5. **Pengaman Konfirmasi Ganda**:
   - Untuk mencegah kesalahan operasional, modal **Batal PO** mewajibkan pengisian **Alasan Pembatalan/Retur** (minimal 10 karakter) serta **pengetikan ulang Nomor PO** persis sesuai referensi PO yang dipilih sebelum eksekusi dapat dilakukan.

---

## 5. Inventaris & Pengelolaan Stok

### A. Pengajuan Stock Opname (`Inventaris & Stok > Stock Opname`)
> [!NOTE]
> Modul ini dialokasikan untuk staf gudang dan admin cabang (**Role 6 - Outlet Admin** dan **Role 7 - Warehouse Staff**).
1. Buka menu **Inventaris & Stok > Stock Opname**.
2. Tersedia 2 tab metode perhitungan:
   * **Pemeriksaan Satuan (Single Item Spot Check)**: Menghitung 1 produk spesifik secara cepat. Kolom pencarian memuat produk gerai sendiri, produk master Zen Produk (`901`), serta produk yang masuk melalui mutasi/transfer STO.
   * **Opname Massal (Batch Count)**: Menghitung seluruh item dalam satu kategori/lokasi gudang sekaligus secara terstruktur.
3. Masukkan **Kuantitas Fisik** hasil perhitungan nyata di rak gudang.
4. Sistem otomatis menghitung dan menampilkan selisih (*Variance = Fisik - Sistem*) antara saldo buku dengan saldo fisik nyata.
5. Masukkan catatan penjelasan selisih (jika ada), lalu klik tombol pengajuan:
   - Pada tab Opname Massal: Klik tombol floating **"Kirim Pengajuan Batch Opname"**.
   - Pada tab Pemeriksaan Satuan: Klik tombol **"Kirim Pengajuan Pemeriksaan"**.
6. **Mekanisme Persetujuan Berjenjang (Approval Workflow)**:
   > [!IMPORTANT]
   > Pengajuan Stock Opname **TIDAK LAGI LANGSUNG MENGUBAH SALDO STOK GUDANG**.
   > Seluruh pengajuan akan disimpan dalam antrean dengan status **`PENDING_APPROVAL` (Menunggu Persetujuan)** untuk diaudit dan disetujui oleh Manager Cabang atau Finance Holding.

---

### B. Persetujuan Stock Opname (`Inventaris & Stok > Persetujuan Opname`)
> [!NOTE]
> Modul ini dialokasikan khusus untuk **Role 5 (Finance Holding)**, **Role 8 (Superuser)**, dan **Role 14 (Manager)**.
1. Buka menu **Inventaris & Stok > Persetujuan Opname** (`/inventory/opname-approval`).
2. **Aturan Pembatasan Gerai Berbasis Peran**:
   - **Role 14 (Manager Cabang)**: Pemilih gerai dinonaktifkan secara otomatis (`canSelectOutlet = false`) dan dikunci ketat hanya pada cabang penugasan miliknya (`user.kode_outlet`). Manager hanya dapat meninjau dan menyetujui pengajuan opname dari cabangnya sendiri.
   - **Role 5 (Finance Holding) & Role 8 (Superuser)**: Memiliki akses menyeluruh untuk memfilter, memeriksa, dan menyetujui pengajuan opname dari seluruh cabang Zen Family Spa.
3. **Kartu Indikator KPI & Filter**:
   - Menampilkan ringkasan metrik instan: **Menunggu Persetujuan**, **Disetujui**, dan **Ditolak**.
   - Filter fleksibel berdasarkan rentang tanggal dokumen dan status pengajuan.
4. **Audit Rincian Selisih Opname**:
   - Klik tombol **Lihat Rincian / Audit** (ikon mata) pada baris pengajuan untuk membuka dialog audit detail.
   - Dialog menyajikan daftar item lengkap dengan: SKU, Nama Barang, Stok Sistem, Kuantitas Fisik, Selisih Kuantitas, Nilai Rupiah Selisih, dan Catatan Staf.
5. **Aksi Persetujuan atau Penolakan**:
   * **Menyetujui Batch Opname (Approve)**:
     - Klik tombol hijau **Setujui Opname**.
     - Sistem mengeksekusi fungsi database RPC atomik `approve_stock_opname`: status batch diperbarui menjadi `COMPLETED`, audit trail nama penyetuju dicatat, dan angka saldo inventaris di `inventory_balance` resmi disinkronkan ke angka fisik hasil opname secara otomatis.
   * **Menolak Batch Opname (Reject)**:
     - Klik tombol merah **Tolak Opname**.
     - Masukkan **Alasan Penolakan** pada kotak dialog yang muncul, lalu konfirmasi.
     - Status batch diperbarui menjadi `REJECTED` tanpa mengubah saldo inventaris gudang.

---

### C. Pemakaian Internal (`Inventaris & Stok > Pemakaian Internal`)
Gunakan formulir ini untuk mencatat pengeluaran barang yang dikonsumsi sendiri untuk kebutuhan operasional harian cabang (misal: minyak massage, scrub, sabun mandi tamu, cairan pembersih, kertas kasir, dll.):
1. Buka menu **Pemakaian Internal**, klik **+ Tambah Pemakaian**.
2. Pilih **Kategori Pemakaian** (sesuai data Master Kategori Pemakaian) dan **Tanggal**.
3. Tambahkan item barang dan jumlah kuantitas yang diambil dari gudang.
4. Klik **Simpan**. Sistem otomatis menerbitkan nomor bukti dokumen resmi `USG-YYYYMMDD-XXXX` dan memotong saldo stok barang di cabang secara instan.

---

### D. Retur Internal (`Inventaris & Stok > Retur Internal`)
Gunakan formulir ini jika barang yang sebelumnya diambil untuk operasional dikembalikan kembali ke gudang (misal: sisa bahan produksi, perlengkapan yang tidak jadi dipakai):
1. Buka menu **Retur Internal**, klik **+ Tambah Retur**.
2. Masukkan tanggal dan pilih kondisi barang: **Baik (Bisa Digunakan)**, **Rusak**, atau **Kadaluarsa**.
3. Tambahkan item dan jumlah barang yang dikembalikan.
4. Klik **Simpan**. Sistem menerbitkan nomor dokumen bukti `RET-YYYYMMDD-XXXX` dan menambahkan kembali saldo stok barang layak pakai ke kartu stok gudang.

---

### E. Penyusutan / Pemusnahan (`Inventaris & Stok > Penyusutan / Pemusnahan`)
1. Buka menu **Inventaris & Stok > Penyusutan / Pemusnahan**.
2. Gunakan formulir ini saat menemukan barang rusak, pecah, tumpah, kadaluarsa, atau selisih hilang di rak gudang cabang.
3. Pilih **Produk** menggunakan kotak pencarian produk (*Searchable Select*), pilih **Kategori Penyusutan** (dari Master Kategori Penyusutan), masukkan **Jumlah Penyusutan** (tidak boleh melebihi stok tersedia saat ini), dan isi **Keterangan / Catatan**.
4. Klik **Simpan Penyusutan**. Saldo stok cabang akan langsung dikurangi dan tercatat pada riwayat audit pemusnahan resmi.

---

### F. Aturan Privasi Harga Beli Antar-Cabang (Inter-Outlet Pricing Privacy)
> [!IMPORTANT]
> Kebijakan ini diterapkan secara otomatis di seluruh laporan inventaris gudang (`view_inventory_report` dan `view_report_opname_variance`).
1. **Perlindungan Kerahasiaan Harga Modal**:
   - Jika cabang Anda menerima barang hasil mutasi/transfer logistik (STO) dari cabang lain atau holding, informasi harga modal beli (`buy_price` / `unit_cost`) gerai asal **secara otomatis disembunyikan**.
   - Sistem memasking nilai **Harga Beli** dengan **Harga Jual (`sell_price`)** barang bersangkutan.
2. **Keterbacaan Laporan yang Adil**:
   - Pada **Laporan Nilai Stok** dan **Laporan Selisih Opname**, kolom *Harga Beli* dan *Harga Jual* bagi barang antar-gerai akan menampilkan angka yang sama (`sell_price`).
   - Dengan aturan ini, cabang tetap dapat menghitung valuasi aset stok gudang secara akurat tanpa mengekspos margin keuntungan atau harga modal holding kepada staf cabang.

---

### G. Kartu Stok & Audit Mutasi Persediaan (`Inventaris & Stok > Kartu Stok`)
> [!NOTE]
> Modul ini dialokasikan khusus untuk **Role 5 (Finance)**, **Role 6 (Outlet Admin)**, **Role 7 (Warehouse Staff)**, **Role 8 (Superuser)**, **Role 13 (Supervisor / Direksi)**, dan **Role 14 (Manager / Auditor Cabang)**.

Modul **Kartu Stok** (`/inventory/stock-card`) menyajikan rincian kronologis setiap mutasi masuk, mutasi keluar, dan saldo berjalan untuk **1 jenis barang pada 1 gudang outlet**, dilengkapi detektor anomali rekonsiliasi untuk mengaudit penyebab selisih stok:

1. **Pembatasan Outlet (Outlet Scoping):**
   - **Role 6, 7, & 14:** Outlet/gudang **terkunci otomatis** pada `kode_outlet` milik pengguna sendiri (divalidasi di antarmuka dan server database).
   - **Role 5, 8, & 13:** Dapat memilih **1 outlet spesifik** melalui dropdown untuk diaudit.
2. **Langkah Melihat Kartu Stok:**
   - Pilih **Outlet / Gudang** (untuk Role 5, 8, 13) atau verifikasi outlet Anda.
   - Pada kolom **Pilih Barang (Hanya 1 Item)**, ketik **SKU** atau **Nama Barang** untuk memilih satu barang.
   - Pilih **Mode Periode Mutasi**:
     - **Dari Saldo Awal (Semua Riwayat)**: Menampilkan seluruh mutasi sejak pencatatan awal (`Saldo Awal = 0`).
     - **Rentang Tanggal**: Tentukan **Dari Tanggal** dan **Sampai Tanggal**; baris pertama otomatis menampilkan **Saldo Awal per tanggal mulai** yang dihitung maju dari transaksi sebelumnya.
3. **Header Barang, Presisi 3 Desimal, & 12 Sumber Mutasi Tercatat:**
   - **Kartu Header Barang**: Menampilkan foto produk (klik untuk memperbesar), **SKU**, **Nama Barang**, **Satuan (UOM)**, dan 4 kartu ringkas (**Saldo Awal**, **Total Masuk**, **Total Keluar**, **Saldo Akhir**).
   - **Presisi Kuantitas hingga 3 Desimal**: Seluruh angka kuantitas ditampilkan secara presisi hingga **3 angka di belakang koma** (misal `0,025` liter) dan disimpan hingga **4 desimal** di database (`NUMERIC(15,4)`) sehingga pemakaian bahan baku resep 3 desimal tidak lagi menimbulkan selisih pembulatan.
   - **12 Sumber Mutasi Otomatis (Urutan Kronologis WIB)**: *Penerimaan Supplier (GR)*, *Retur Pembelian (PO)*, *Terima STO Antar Cabang*, *Kirim STO Antar Cabang*, *Pengembalian STO Ditolak*, *Produksi (Bahan Baku & Hasil Jadi — otomatis menampilkan **No. STO & Outlet Tujuan** bila produksi ditautkan ke STO)*, *Pemakaian Internal*, *Retur Internal*, *Penyusutan / Pemusnahan*, *Penjualan Customer B2B (Surat Jalan)*, serta *Penyesuaian Stock Opname (`COMPLETED`)*.
4. **Membaca Detektor Anomali & Rekonsiliasi Sistem:**
   - Kartu Stok menggunakan perhitungan **maju murni (*Pure Forward*) dari 0** lalu membandingkannya dengan saldo di sistem (`inventory_balance.qty_on_hand`):
     - **Badge Hijau (`✓ Seimbang`)**: Total mutasi kartu stok cocok 100% dengan stok sistem saat ini.
     - **Banner Merah (`Terdeteksi Anomali Selisih Stok`)**: Menunjukkan selisih antara **Kalkulasi Riwayat Kartu Stok** dan **Stok Tercatat di Sistem** beserta jumlah titik Stock Opname yang saldo sebelum opname-nya tidak cocok dengan `system_qty` (`⚠️ Anomali Opname`), sehingga tim audit dapat langsung menemukan tanggal dan dokumen pemicu selisih.
5. **Cetak Kertas A5 Landscape & Ekspor CSV:**
   - Klik tombol **Cetak (A5)** untuk membuka pratinjau cetak standar **A5 Landscape (`210 × 148 mm`)** berisi kop outlet, thumbnail foto produk, SKU, tabel mutasi berulang lintas halaman, total mutasi, dan status rekonsiliasi.
   - Klik tombol **Ekspor CSV** untuk mengunduh file `.csv` (format UTF-8 BOM, rapi saat dibuka di Microsoft Excel).

---

## 6. Transfer Stok (STO) Antar-Outlet

Modul ini memfasilitasi permintaan dan pengiriman logistik antar-cabang atau distribusi dari gudang pusat (*holding*) ke cabang-cabang Zen Family Spa. Untuk memudahkan operasional, menu **Transfer Stok (STO)** kini terstruktur menjadi 2 sub-grup utama plus ringkasan induk:
- **Sub-grup `Penerimaan`**: `Request Kirim Barang`, `Kotak Persetujuan STO`, `Penerimaan STO (Receipt)`, `Faktur STO`, `Laporan Request Barang`, `Laporan Item Order STO` (sisi Penerimaan), `Laporan Penerimaan STO`, dan `Daftar Item Penerimaan STO`.
- **Sub-grup `Pengiriman`**: `Kirim Barang Ke Outlet (STO)`, `Pengiriman STO (Issue)`, dan `Laporan Item Order STO` (sisi Pengiriman).
- **Menu Induk `Transfer Stok (STO)`**: `Ringkasan Laporan STO`, `Ringkasan Items STO`, `Laporan STO Dalam Transit`, dan `Laporan Order STO`.

### A. Request Kirim Barang (`Transfer Stok (STO) > Penerimaan > Request Kirim Barang`)
Fitur ini berfungsi sebagai langkah awal (*Pre-STO Request*, serupa dengan *Purchase Order* namun untuk transaksi antar-outlet) di mana cabang yang membutuhkan stok mengajukan permintaan barang ke cabang pemasok:
1. Buka menu **Transfer Stok (STO) > Penerimaan > Request Kirim Barang**.
2. Klik tombol **+ Buat Request Barang**.
3. Pilih **Outlet Tujuan Permintaan (Penyedia) *** dan **Tanggal Request**.
   > [!NOTE]
   > Dropdown **Outlet Tujuan Permintaan (Penyedia) *** secara otomatis hanya menampilkan daftar outlet yang berstatus aktif melakukan transaksi STO (`can_sto = True`), serta mengecualikan outlet pengguna sendiri.
4. Pada bagian tambah item:
   - Cari dan pilih **Produk** yang dibutuhkan.
   - Masukkan **Jumlah Diminta (Qty)** dan catatan khusus per item (opsional), lalu klik **Tambah ke Daftar**.
5. Periksa daftar rincian barang yang diminta, lalu klik **Ajukan Request Barang**.
6. Sistem otomatis menerbitkan nomor dokumen resmi **`REQ-YYYYMMDD-XXXX`** dengan status `SUBMITTED`.
7. Pada halaman **Daftar Request Kirim Barang**:
   - Cabang peminta maupun cabang pemasok dapat melihat rincian item yang diminta.
   - Cabang pemasok dapat langsung mengklik tombol **Proses Kirim STO** pada baris request untuk menindaklanjuti pengiriman.

---

### B. Membuat Pengiriman Barang (`Transfer Stok (STO) > Pengiriman > Kirim Barang Ke Outlet (STO)`)
1. Buka menu **Transfer Stok (STO) > Pengiriman > Kirim Barang Ke Outlet (STO)**, lalu klik **Kirim Barang Baru (STO)**.
2. **Referensi No. Request Barang (Opsional)**:
   - Jika pengiriman ini menindaklanjuti permintaan dari cabang lain, pilih nomor **`REQ-YYYYMMDD-XXXX`** pada kolom **Referensi No. Request Barang**.
   - **Penting**: Pemilihan nomor Request hanya menautkan nomor referensi dokumen (`request_number`) dan otomatis memilih Outlet Penerima, namun **tidak otomatis memasukkan daftar barang** ke tabel pengiriman. Staf pengirim tetap menginput fisik barang dan kuantitas aktual yang benar-benar siap dikirim dari gudang pengirim.
3. Pilih **Outlet Penerima (Tujuan)** (jika belum terisi dari referensi Request).
4. Pada baris pemilihan item:
   - Pilih produk dari kotak dropdown pencarian.
   - Masukkan **Jumlah (Qty)** kirim dan klik **Tambah**.
5. Periksa ringkasan daftar barang dan total estimasi transfer, lalu klik **Buat Dokumen STO**. Dokumen STO akan dibuat dengan status awal `DRAFT` (menunggu pengeluaran fisik barang oleh bagian gudang pengirim). Jika tertaut dengan dokumen Request, status Request tersebut otomatis diperbarui menjadi `FULFILLED` (Terpenuhi).

---

### C. Alur Pengiriman (Issue), Persetujuan (Approval), & Penerimaan STO (Receipt)
1. **Pengiriman STO / Goods Issue (`Transfer Stok (STO) > Pengiriman > Pengiriman STO (Issue)`)**:
   - Staf gudang pengirim membuka daftar STO berstatus `DRAFT` dan mengklik **Proses Pengiriman**.
   - Verifikasi kuantitas fisik barang yang siap dikirim dari gudang.
   - **Penanganan Item Kosong di Gudang (Kuantitas 0 Diizinkan)**: Jika salah satu atau beberapa barang dalam daftar STO kebetulan kosong di rak gudang pengirim, staf dapat memasukkan angka **`0`** pada kolom *Qty Dikirim* barang tersebut. Sistem menandai item tersebut dengan badge kuning **"Stok Kosong (0)"** dan **tetap mengizinkan proses pengiriman** selama minimal ada 1 barang lain yang kuantitasnya $> 0$. Hanya item dengan kuantitas $> 0$ yang stoknya akan dipotong di gudang pengirim.
   - **Foto Bukti Pengiriman STO (Opsional - Maks. 3 Foto)**: Staf pengirim dapat mengunggah hingga **3 foto** pada slot **Foto 1 (Dokumen / Surat Jalan)**, **Foto 2 (Kondisi Paket / Barang)**, dan **Foto 3 (Tambahan)** menggunakan **Kamera Perangkat** atau **Galeri / File**.
   - Klik **Konfirmasi Pengiriman**. Stok pada **Outlet Pengirim langsung dipotong** untuk item yang dikirim dan status pengirim berubah menjadi **`SHIPPED`** (barang berstatus *In-Transit* menuju outlet penerima).
2. **Kotak Persetujuan STO (`Transfer Stok (STO) > Penerimaan > Kotak Persetujuan STO`)**:
   - Setelah gudang pengirim melakukan *Pengiriman STO (Issue)* (`SHIPPED`), dokumen STO otomatis muncul di **Kotak Persetujuan STO** milik **Outlet Penerima**.
   - Admin/pihak berwenang di Outlet Penerima (**Role 6**) memeriksa rincian STO serta **galeri foto bukti pengiriman (1–3 foto)** dari Outlet Pengirim lalu memilih:
     - **Setujui Kiriman (`ACCEPTED`)**: Menyetujui pengiriman agar dapat diterima oleh gudang penerima.
     - **Tolak Kiriman (`REJECTED`)**: Menolak pengiriman STO dengan menyertakan **Alasan Penolakan** wajib (minimal 10 karakter) dan foto bukti penolakan opsional (maks. 3 foto). Jika ditolak, sistem secara atomik **mengembalikan (*reversal*) seluruh stok barang yang sebelumnya terpotong kembali ke saldo gudang Outlet Pengirim** beserta jejak audit (`rejected_by`, `rejected_at`, `rejection_stage`, dan alasan).
3. **Penerimaan STO / Goods Receipt (`Transfer Stok (STO) > Penerimaan > Penerimaan STO (Receipt)`)**:
   - Staf gudang penerima (**Role 7**) membuka STO yang telah disetujui (`ACCEPTED`) dan mengklik **Terima Barang**.
   - Jika Outlet Pengirim melampirkan foto saat pengiriman, staf penerima dapat mengklik thumbnail atau tombol **Lihat Foto Pengirim (N)** untuk membuka galeri seluruh foto kondisi awal barang saat dikirim.
   - Periksa kesesuaian kuantitas fisik barang yang tiba (*Strict Policy: penerimaan sebagian tidak diizinkan; kuantitas diterima wajib sama persis dengan kuantitas dikirim*).
   - **Penolakan saat Penerimaan Fisik (`Tolak Kiriman` oleh Role 7):** Apabila fisik atau kuantitas barang yang diterima di lapangan tidak sesuai dengan dokumen kiriman (misalnya kurang, rusak, atau salah item), staf gudang penerima dapat mengklik **Tolak Kiriman**, mengisi **Alasan Penolakan** (minimal 10 karakter), dan mengunggah **Foto Bukti Penolakan** (opsional, maks. 3 foto via kamera/galeri). Sistem otomatis menolak STO (`REJECTED`), **mengembalikan seluruh stok kiriman ke gudang Outlet Pengirim**, dan menampilkan riwayat penolakan serta foto bukti tersebut di **Daftar STO** maupun **Halaman Detail STO**.
   - **Foto Bukti Penerimaan STO (Opsional - Maks. 3 Foto)**: Jika sesuai, staf penerima dapat mengunggah hingga **3 foto** pada slot **Foto 1 (Kondisi Paket Tiba)**, **Foto 2 (Isi Barang / Cek Fisik)**, dan **Foto 3 (Tambahan)** menggunakan **Kamera Perangkat** atau **Galeri / File**.
   - Klik **Konfirmasi Penerimaan**. Stok pada **Outlet Penerima resmi bertambah** dan status STO menjadi **`COMPLETED`**.
4. **Melihat Perbandingan Multi-Foto Bukti STO (Pengirim vs Penerima)**:
   - Tersedia pada **Laporan Penerimaan STO**, **Ringkasan Laporan STO**, serta **Halaman Detail STO**.
   - Klik tombol **Foto (N)** pada kolom **Aksi** untuk membuka dialog perbandingan visual berdampingan (*Side-by-Side*) yang mendukung navigasi panah dan *thumbnail strip* hingga **3 foto per sisi**:
     1. **Foto Pengiriman (Pengirim)** dari Outlet Pengirim.
     2. **Foto Penerimaan (Penerima)** dari Outlet Penerima.

---

## 6B. Penjualan B2B Customer (`Jual Customer`)

Selain melayani tamu member di kasir POS, cabang juga dapat melayani transaksi penjualan barang **B2B ke Customer** (*Business-to-Business*). Secara alur kerja, transaksi ini merupakan kebalikan dari pengadaan barang dari pemasok (PO $\rightarrow$ GR $\rightarrow$ Faktur $\rightarrow$ Pelunasan), dengan pembagian tugas dan penguncian peran (*strict role*) sebagai berikut:

### A. Pesanan Penjualan (`Jual Customer > Pesanan Penjualan`)
> [!IMPORTANT]
> Menu ini **dikunci murni hanya untuk Role 6 (Admin Outlet)** pada cabangnya sendiri (`kode_outlet`).
1. Buka menu **Jual Customer > Pesanan Penjualan**, lalu klik **+ Buat Pesanan Penjualan**.
2. **Informasi Dokumen Pesanan**:
   - Nomor dokumen **`SO-{KODE_OUTLET}-{YYMM}-{XXXX}`** dihasilkan otomatis oleh sistem.
   - Pilih **Customer (Pelanggan B2B)** dari daftar `master_customer` cabang Anda.
   - Tentukan **Tanggal Pesanan**, **Perkiraan Tanggal Kirim**, dan **Ongkos Kirim (Rp)** (mendukung format ribuan `.` dan 2 desimal `,`).
3. **Menambah Barang & Validasi Stok Aktual**:
   - Klik **Tambah Barang**, lalu pilih produk pada dropdown **Pilih Barang / Produk**.
   - Dropdown secara lengkap menampilkan seluruh barang yang tercatat pada saldo inventaris cabang Anda (mengikuti data stok pada *Laporan Kuantitas Stok* / *Laporan Nilai Stok*, termasuk barang hasil transfer STO dari cabang/holding lain) beserta **Stok Aktual** dan satuannya.
   - **Validasi Ketat Kuantitas Pesanan**: Sistem selalu membandingkan `Jumlah Pesanan` dengan **Stok Aktual** di gerai Anda. Apabila jumlah pesanan melebihi stok aktual (atau stok aktual `0`), sistem menampilkan peringatan dan melarang penerbitan pesanan.
   - **Harga Jual per Satuan**: Sistem otomatis mengisi harga default dari **`barang_prices.sell_price`**. Admin outlet dapat mengubah/menyesuaikan harga jual tersebut secara langsung untuk transaksi ini menggunakan format ribuan dan 2 desimal (`#.#,#0`).
4. Klik **Simpan Draf (`DRAFT`)** untuk menyimpan sementara, atau **Terbitkan Pesanan (`ISSUED`)** agar siap diproses pengirimannya oleh staf gudang.

---

### B. Pengiriman Barang (Issue) & Surat Jalan A5 (`Jual Customer > Pengiriman Barang (Issue)`)
> [!IMPORTANT]
> Menu ini **dikunci murni hanya untuk Role 7 (Staf Gudang Outlet)** pada cabangnya sendiri (`kode_outlet`).
1. Buka menu **Jual Customer > Pengiriman Barang (Issue)**.
2. Pada bagian **Antrean Siap Kirim**, sistem menampilkan seluruh **Pesanan Penjualan** berstatus `ISSUED`. Klik **Proses Pengiriman**.
3. Verifikasi **Qty Dikirim** untuk setiap item (minimal 1 barang $> 0$, tidak melebihi jumlah pesanan maupun stok aktual gudang). Jika suatu barang kosong di gudang, kuantitasnya dapat diisi `0`.
4. Tambahkan **Catatan Pengiriman** dan unggah **Foto Bukti Pengiriman Barang** (opsional — kamera atau file galeri).
5. Klik **Konfirmasi & Cetak Surat Jalan (A5)**:
   - Sistem membuat dokumen pengiriman **`SJ-{KODE_OUTLET}-{YYMM}-{XXXX}`**, memperbarui status Pesanan Penjualan menjadi `SHIPPED`, dan **otomatis memotong saldo stok `inventory_balance`** gerai pengirim melalui trigger database.
   - **Cetakan Surat Jalan Ukuran A5 (Setengah A4)**:
     - Hanya menampilkan daftar barang dan **Kuantitas (Qty) + Satuan** (tanpa menampilkan nominal harga/rupiah).
     - Mencantumkan 3 kolom tanda tangan kosong dengan garis `"_____________"`: **Penerima**, **Pengirim**, dan **Mengetahui**.
     - Di bagian paling bawah dokumen tertera nama pencetak resmi: **`Dicetak oleh: {users_profile.full_name}`**.
6. Staf gudang juga dapat mencetak ulang Surat Jalan kapan saja melalui tabel **Riwayat Surat Jalan & Cetak Ulang** di halaman yang sama.

---

### C. Faktur Penjualan & Cetakan A5 (`Jual Customer > Faktur Penjualan`)
> [!IMPORTANT]
> Menu ini **dikunci murni hanya untuk Role 6 (Admin Outlet)** pada cabangnya sendiri (`kode_outlet`).
1. Buka menu **Jual Customer > Faktur Penjualan**.
2. Pada tabel **Siap Diterbitkan Faktur**, pilih Pesanan Penjualan berstatus `SHIPPED` dan klik **Buat Faktur Penjualan**.
3. **Hitung Ulang Aktual (*Re-count*) dari Pengiriman**:
   - Sistem otomatis menarik rincian barang dari **Pengiriman Barang (Issue)** dan menghitung ulang **Subtotal Barang Aktual** berdasarkan **`Qty Kirim Aktual` $\times$ `Harga Jual Satuan`** (membandingkan kolom Qty SO vs Qty Kirim Aktual).
4. **Diskon, Pajak (PPN) & Ongkos Kirim**:
   - Masukkan **Diskon (Rp)** apabila ada potongan harga untuk customer.
   - **Checkbox Pajak (PPN)**: Centang kotak **"Kenakan Pajak (PPN) & Tampilkan pada Cetakan Faktur"** jika transaksi dikenakan pajak. Nilai tarif pajak default adalah **`11%`** dan **dapat diubah** sesuai kebutuhan (misal `11%`, `12%`, dll.).
   - Sesuaikan **Ongkos Kirim (Rp)** jika diperlukan (nilai awal diambil otomatis dari Pesanan Penjualan).
   - **Rumus Perhitungan Otomatis**:
     $$\text{DPP Setelah Diskon} = \max(0, \text{Subtotal Barang Aktual} - \text{Diskon})$$
     $$\text{Pajak} = \text{Jika Pajak Dicentang} \rightarrow \text{DPP Setelah Diskon} \times \frac{\text{Tarif Pajak \%}}{100}$$
     $$\text{Grand Total} = \text{DPP Setelah Diskon} + \text{Pajak} + \text{Ongkos Kirim}$$
5. Isi **Tanggal Faktur**, **Tanggal Jatuh Tempo**, dan **Catatan** (opsional), lalu klik **Terbitkan & Cetak Faktur (A5)**.
6. **Cetakan Faktur Penjualan Ukuran A5 (Setengah A4)**:
   - Menampilkan rincian item terkirim aktual, harga satuan, subtotal, diskon, ongkos kirim, dan grand total.
   - **Baris Pajak (PPN) hanya ditampilkan pada cetakan apabila checkbox Pajak dicentang**.
   - Mencantumkan 2 kolom tanda tangan kosong dengan garis `"_____________"`: **Dibuat Oleh** dan **Mengetahui**.
   - Di bagian paling bawah dokumen tertera: **`Dicetak oleh: {users_profile.full_name}`**.

---

## 7. Modul CRM (Customer Relationship Management)

Modul CRM menghubungkan tamu yang berkunjung ke website resmi Zen Family Spa dengan staf cabang dan tim holding secara langsung melalui fitur obrolan web (*live web chat*).

---

### A. Inbox Outlet (`CRM > Inbox Outlet`)
> [!NOTE]
> Dapat diakses oleh **Role 6 (Outlet Admin)**, **Role 19 (Resepsionis Cabang)**, serta **Role 5, 8, 13**.
1. **Penguncian Akses Cabang**:
   - Untuk **Role 6 (Admin Outlet)** dan **Role 19 (Resepsionis)**, sistem secara otomatis mengunci ruang obrolan **hanya untuk pesan yang masuk ke cabang mereka sendiri**.
   - Untuk Role 5, 8, 13, tersedia dropdown pemilih cabang untuk memantau chat di cabang mana pun.
2. **Kategori Chat Reservasi**:
   - Menampilkan percakapan tamu yang memilih bantuan reservasi gerai (*RESERVASI*).
3. **Fitur Kotak Obrolan (`CrmChatBox`) & Balasan Cepat SOP Zen (8 Template)**:
   - **Notifikasi Pesan Baru**: Dilengkapi indikator badge pesan belum dibaca (*unread count*). Pada kasir desktop ZenSystem, penerimaan pesan ini memicu lonceng audio instan.
   - **Balasan Cepat SOP Zen (8 Template Terstandar)**: Tersedia seragam pada **Inbox Outlet (`CrmChatBox`)** maupun **WhatsApp Outlet** untuk membalas pertanyaan tamu dalam 1 klik:
     1. **Sapaan Awal** — ucapan pembuka standar resepsionis cabang.
     2. **Konfirmasi Format Reservasi** — formulir data reservasi otomatis menyertakan nama cabang aktif (`nama_outlet`).
     3. **Konfirmasi Slot** — konfirmasi ketersediaan jadwal tamu.
     4. **Lokasi Cabang** — otomatis mengisi alamat lengkap cabang beserta tautan Google Maps resmi.
     5. **GC Sales** — informasi penjualan Gift Certificate (harga normal, promo Buy 6 Get 1 / Buy 10 Get 2, masa berlaku 120 hari, aturan GC Bandung & pemesanan ojek online) lengkap dengan nama cabang aktif.
     6. **Cancel Booking** — pemberitahuan pembatalan sopan apabila melewati batas toleransi keterlambatan tanpa konfirmasi.
     7. **Body Treatment Info** — ringkasan pilihan & durasi *Body Treatment* (*Hot Stone*, *The Royal Touch*, *Back Release*, *Secluded*, *Thai*, *Relaxing Sport*).
     8. **Foot Treatment Info** — ringkasan pilihan & durasi *Foot Treatment* (*Foot Yoga*, *Reflexy Therapy*, *Indulgence Foot*, *Foot & Shoulder*, *Hot Stone Reflexy*).
   - **Tautan Langsung WhatsApp (Direct WhatsApp CTA)**: Jika tamu memerlukan koordinasi lanjut via ponsel, staf dapat mengklik tombol WhatsApp untuk membuka chat WhatsApp langsung ke nomor telepon tamu.
   - **Tampilan Tipografi Lebih Jelas**: Ukuran huruf pada kotak obrolan `CrmChatBox` (header, status, gelembung pesan, nama/jam pengirim, *Balasan Cepat SOP*, dan kolom input pesan) telah diperbesar (`+1` s/d `+2 px`) agar nyaman dibaca staf resepsionis.
   - **Selesaikan Percakapan (Resolve Ticket)**: Klik tombol **Selesaikan** saat konsultasi reservasi telah tuntas untuk mengarsipkan percakapan.

---

### A2. WhatsApp Outlet (`CRM > WhatsApp Outlet`)
> [!NOTE]
> Dapat diakses oleh **Role 19 (Resepsionis Cabang)** untuk membalas chat WhatsApp cabang secara langsung, serta **Role 5, 8, 13, 16, 20** (sesuai izin outlet) untuk pemantauan dan koneksi perangkat.
1. **Pairing QR WhatsApp Cabang**: Hubungkan nomor WhatsApp operasional cabang melalui pemindaian kode QR (*Scan QR*) agar status sesi menjadi `CONNECTED` (digunakan pula untuk pengiriman konfirmasi booking, pengingat kedatangan, dan pesan pembatalan otomatis).
2. **Konsol Chat & 8 Balasan Cepat SOP Zen**: Resepsionis dapat menerima serta membalas chat WhatsApp tamu menggunakan **8 Template Balasan Cepat SOP Zen** yang sama persis dengan `Inbox Outlet`, sekaligus membuat booking 1-klik langsung dari jendela obrolan.

---

### B. Inbox Holding (`CRM > Inbox`)
> [!NOTE]
> Dialokasikan untuk **Role 10 (Finance Outlet / CS Holding)**, **Role 8 (Superuser)**, dan **Role 18 (Web Admin)**.
1. Menampung obrolan pelanggan untuk kategori umum, komplain layanan tingkat holding, peluang kemitraan/franchise, atau pertanyaan kerja sama korporasi.
2. Menampilkan riwayat interaksi chatbot otomatis (*Bot Knowledge Base*) sebelum tiket dialihkan ke staf penanggung jawab holding.

---

## 8. Modul HRD (Manajemen Karyawan, Evaluasi Kinerja TR, KPI Karyawan Non-TR/TB & Pelanggaran)

Modul HRD dirancang khusus untuk memantau mutu pelayanan, data kepegawaian cabang, kepatuhan SOP terapis, standarisasi kualitas perawatan, evaluasi KPI karyawan departemen non-TR/TB, serta sistem pencatatan pelanggaran harian (*demerit points*) di seluruh gerai Zen Family Spa & Reflexology.

---

### A. Informasi & Status Karyawan (`HRD > Info Karyawan`)
> [!NOTE]
> Dialokasikan untuk **Role 5 (Finance)**, **Role 6 (Outlet Admin)**, **Role 8 (Superuser)**, **Role 13 (Supervisor / Direksi)**, **Role 14 (Manager Cabang)**, dan **Role 15 (Evaluator Cabang)**.

Halaman ini berfungsi sebagai pusat kendali profil staf dan status keaktifan kerja karyawan (`ot_hrd_karyawan_info`):
1. **Aturan Pembatasan Cabang (Outlet Scoping)**:
   - **Role 6 (Admin Outlet)**, **Role 14 (Manager Cabang)**, dan **Role 15 (Evaluator Cabang)**: Akses terkunci secara otomatis hanya pada cabang tugasnya (`user.kode_outlet`).
   - **Role 5, 8, 13**: Memiliki akses multi-cabang dengan opsi dropdown **SEMUA OUTLET (NASIONAL)** atau memilih cabang tertentu.
2. **Paginasi Server-Side Skala Besar (>100 Karyawan)**:
   - Dilengkapi sistem paginasi berbasis server (`.range()`) yang sangat ringan dan cepat untuk cabang dengan ratusan staf.
   - Pilihan baris per halaman: **10, 25, 50, atau 100 data**.
3. **Filter & Pencarian Nama Karyawan**:
   - Filter status keaktifan: **Aktif Saja (Y)** (*default*), **Nonaktif (N)**, atau **Semua Status**.
   - Kolom pencarian instan nama karyawan (`ilike`) yang langsung menyaring ke basis data cloud Supabase.
4. **Pengunggahan & Kompresi Foto Karyawan Otomatis**:
   - Klik tombol **Kelola Foto** pada baris karyawan untuk mengunggah atau mengganti foto resmi staf.
   - **Kompresi Gambar Client-Side**: Sistem otomatis mengompresi foto menggunakan HTML Canvas (maks. 1.000px, kualitas JPEG 0.82) sehingga file yang tersimpan di bucket Supabase Storage `employee-photos` tetap tajam namun sangat ringan dan hemat bandwidth.
   - Dilengkapi tombol hapus foto jika staf ingin menghapus foto profilnya.
5. **Pratinjau Foto Ukuran Penuh (Zoom Photo Modal)**:
   - Klik thumbnail/avatar foto staf pada tabel untuk membuka jendela pratinjau gambar resolusi penuh, lengkap dengan tautan buka gambar di tab baru.
6. **Pengubahan Status Keaktifan Karyawan (Active Y $\leftrightarrow$ N)**:
   - Kolom status menyajikan saklar alih (*switch toggle*).
   - Mengubah status keaktifan staf memicu dialog konfirmasi aman untuk mencegah ketidaksengajaan. Menonaktifkan staf (`N`) akan mengeluarkan terapis dari dropdown form penilaian evaluasi.
7. **Pengaturan Dual Kompetensi ($\text{BM} \leftrightarrow \text{RF}$)**:
   - Tersedia untuk menautkan dua `kodekaryawan` milik satu terapis yang memiliki keahlian ganda (*Body Massage* / `TB` dan *Reflexology* / `TR`) agar jadwal shift, presensi, payroll, dan alur pembagian tamu terintegrasi di aplikasi cloud.
   - Klik **Tautkan ID Utama** untuk membuka modal pemilihan ID Utama menggunakan daftar dropdown dengan pencarian cepat (`SearchableSelect`).
   - **Aturan Penautan (`primary_kodekaryawan`):**
     1. Kedua ID harus berasal dari **cabang (`kode_outlet`) yang sama**.
     2. Departemen kedua ID harus berpasangan lintas divisi (**`TB` $\leftrightarrow$ `TR`**).
     3. Maksimal **1 ID alias** per pasangan kompetensi (hubungan 1-ke-1; penautan berantai / *chaining* otomatis ditolak).
   - Klik **Putus Tautan (*Unlink*)** untuk melepas tautan kapan saja.
   - Pengaturan ini bersifat *cloud-only* pada Supabase dan tidak mengubah database kasir lokal (`MySQL / ZenSystem Desktop`) maupun mengganggu proses sinkronisasi `Sync Agent`.

---

### B. Kategori Evaluasi TR (`HRD > Kategori Evaluasi TR`)
> [!NOTE]
> Dialokasikan khusus untuk **Role 8 (Superuser)** dan **Role 16 (HR / Trainer TR)**.
1. Digunakan untuk mengelola master kelompok penilaian performa terapis (misal: *Sikap & Keramahan*, *Standar Grooming & Kerapian*, *Kualitas Pijat & Treatment*, *Kebersihan Area Kerja & Sanitasi*).
2. **Pengaturan Urutan & Status**:
   - Tentukan nomor urutan (`urutan`) agar kategori tampil berurutan saat formulir penilaian dibuka.
   - Tombol saklar alih aktif/nonaktif untuk menonaktifkan kategori tanpa menghapus jejak audit evaluasi lampau.

---

### C. Variabel Evaluasi TR (`HRD > Variabel Evaluasi TR`)
> [!NOTE]
> Dialokasikan khusus untuk **Role 8 (Superuser)** dan **Role 16 (HR / Trainer TR)**.
1. Mengelola indikator variabel spesifik di bawah masing-masing kategori master.
2. Setiap variabel dilengkapi **Deskripsi Kriteria Penilaian** (misal: *"Menyapa tamu dengan salam Zen dan senyum ramah"*, *"Tekanan pijatan konsisten dan menanyakan kenyamanan tamu"*, *"Merapikan kembali sprei bed dan aromaterapi setelah sesi"*).
3. Variabel yang berstatus **Aktif** otomatis dimuat saat evaluator membuka form penilaian terapis.
4. **Audit Trail Kolom Update**:
   - Pada tabel grid variabel, sistem menyajikan kolom **Terakhir Diperbarui Oleh** (`users_profile.full_name`) dan **Waktu Update** (`update_at`) untuk transparansi riwayat pengubahan standar variabel.

---

### D. Buat Evaluasi TR (`HRD > Buat Evaluasi TR`)
> [!NOTE]
> Dialokasikan khusus untuk **Role 8 (Superuser)**, **Role 15 (Evaluator Cabang)**, dan **Role 16 (HR / Trainer TR)**.

Formulir evaluasi terpadu dengan alur multi-langkah (*multi-step workflow*) yang terintegrasi langsung dengan data Payroll, Foto Profil, dan Pelanggaran Operasional:
1. **Langkah 1 - Pilih Cabang & Terapis**:
   - **Cabang Outlet**:
     - **Role 15 (Evaluator Cabang)**: Dropdown outlet **terkunci otomatis dan dinonaktifkan (`disabled`)** pada cabangnya sendiri (`user.kode_outlet`).
     - **Role 8 (Superuser)** dan **Role 16 (HR Holding)**: Bebas memilih cabang mana pun secara nasional.
   - **Pilih Terapis (TR / TB)**: Dropdown karyawan menyaring staf dari `ot_hrd_karyawan_info` dengan departemen **`TR`** (*Therapist*) atau **`TB`** (*Therapist Baru*) yang aktif (`active = 'Y'`). Terapis yang tertaut ganda ditandai lencana **`BM+RF`**, dan pembuatan evaluasi tetap dicatat terpisah per masing-masing `kodekaryawan`.
   - **Pratinjau Foto Profil Resmi Terapis**:
     - Begitu nama terapis dipilih, sistem menampilkan kartu identitas lengkap dengan avatar foto resmi ($56\times56\text{ px}$ circular dengan bingkai hijau Zen Matcha).
     - Klik foto untuk memperbesar tampilan (*Zoom Photo Modal*). Jika belum ada foto, sistem menampilkan inisial nama terapis.
   - **Tanggal Evaluasi**: Tanggal pelaksanaan observasi/penginputan evaluasi.
   - **Pilihan Periode Payroll (5 Terakhir per Cabang Outlet)**: Dropdown memuat **5 periode payroll terbaru tingkat cabang** dari `ot_hrd_karyawan_payroll_details` (memprioritaskan prefix cabang sendiri `PYZ.<kode_outlet>.%`), ditampilkan dengan format **`YYYY-MM-DD s/d YYYY-MM-DD (YYYYMMDDdd)`** sementara nilai tersimpan tetap menggunakan kode lengkap cabang (misal `PYZ.101.2026102120`). Dengan pemisahan ini, periode terbaru tetap muncul dan **Rekap Treatment**, **Guest Rating**, serta **Catatan Kesalahan SOP** tetap termuat meskipun payroll individu terapis tersebut belum diposting oleh admin cabang.
   - **Penguraian Rentang Periode Otomatis (Date Range Parsing)**:
     - Sistem secara otomatis mengurai 10 digit terakhir kode periode (misal: `PYZ.117.2025012120` $\rightarrow$ `2025012120` $\rightarrow$ `2025-01-21 s/d 2025-02-20`).
     - Ditampilkan sebagai lencana informasi: `📅 Rentang Periode Evaluasi: 2025-01-21 s/d 2025-02-20`.
   - **Matriks Rekap Kehadiran Terapis (Attendance Matrix)**:
     - Sistem mencari baris payroll milik terapis terpilih untuk periode 10 digit yang dipilih (untuk terapis Dual Kompetensi yang dipilih melalui ID alias `BM+RF`, sistem memprioritaskan **ID Utama `primary_kodekaryawan`**).
     - Apabila payroll terapis belum diposting untuk periode tersebut, sistem menampilkan pesan informatif bahwa data payroll/absensi belum tersedia, **tetap mengizinkan penyimpanan evaluasi**, dan menyimpan kolom `rekap_kehadiran` sebagai `NULL` (tidak keliru dicatat sebagai `"Rekap Absensi 100%"`).
     - Jika data payroll tersedia, sistem mengekstrak payload `payroll_data` (JSONB) dan menampilkan 8 metrik absensi terapis:
       1. **H. Alpa**: Hari tanpa keterangan.
       2. **H. Cuti**: Hari cuti resmi.
       3. **Terlambat < 30m**: Frekuensi terlambat kurang dari 30 menit.
       4. **Terlambat > 30m**: Frekuensi terlambat lebih dari 30 menit.
       5. **H. Sakit**: Hari sakit dengan surat keterangan.
       6. **Under Time**: Pulang sebelum jam kerja berakhir.
       7. **Tidak Absen**: Lupa / tidak melakukan tap absen.
       8. **Ijin Tdk Masuk**: Hari ijin resmi tidak masuk kerja.
   - **Rekap Treatment Terapis (`ot_pos_trans_master`)**:
     - Tepat di bawah Matriks Rekap Kehadiran, sistem menampilkan **Total Treatment** (jumlah transaksi selesai pada periode payroll terpilih) dan **Total by Request** (jumlah transaksi permintaan khusus tamu beserta persentasenya terhadap total treatment).
   - **Guest Rating Terapis (`web_guest_rating_submissions`)**:
     - Sistem menarik seluruh penilaian tamu (`tr_rate`, skala 1–5) milik terapis pada rentang tanggal periode payroll, mengalikan setiap `tr_rate` dengan **`2`** ke **skala 10**, lalu menghitung rata-rata berdasarkan jumlah transaksi (`trans_id`) yang dinilai (`N`), lengkap dengan padanan bintang (`/ 5`), peringatan bila terdapat rating `< 3★`, serta ringkasan catatan dan tag ulasan tamu.
     - Nilai Guest Rating disimpan terpisah ke kolom `nilai_guest` sebagai referensi objektif evaluator dan **tidak memengaruhi rumus `Nilai Total Akhir`**.
   - **Integrasi Catatan Kesalahan & Poin Pengurang (`hrd_tr_faults` — Opsi F1)**:
     - Sistem secara otomatis menyeleksi catatan pelanggaran terapis khusus untuk **`kodekaryawan` yang sedang dievaluasi** pada rentang tanggal periode payroll tersebut (tidak digabungkan lintas kompetensi agar skor divisi `BM` dan `RF` tetap terpisah sesuai Opsi F1).
     - Disajikan dalam tabel grid interaktif (Tanggal, Nama Kesalahan, Kategori, Poin Pengurang, Keterangan).
     - Menghitung akumulasi **Total Poin Pengurang** (`-X Poin`) secara instan.
2. **Rekam Jejak 3 Evaluasi Terakhir**:
   - Menampilkan kartu ringkasan **3 riwayat evaluasi terakhir** terapis bersangkutan, memuat skor rata-rata (`nilai_total`) dan kesimpulan evaluasi terdahulu untuk bahan pembanding obyektif.
3. **Langkah 2 - Penilaian Variabel Terstruktur**:
   - Sistem secara otomatis me-render seluruh variabel aktif yang dikelompokkan rapi per kategori master.
   - Setiap variabel memiliki nilai awal (*default score*) sebesar **5** dengan pilihan tombol nilai rentang **1 s/d 10**.
   - Terdapat kolom input catatan spesifik per variabel jika evaluator ingin memberikan observasi khusus pada poin tersebut.
4. **Langkah 3 - Kesimpulan & Kalkulasi Nilai Akhir (Formula Opsi B)**:
   - Sistem menyajikan 3 kartu ringkasan penilaian:
     1. **Total Langkah 2: Variabel Standar**: Nilai rata-rata variabel standar sebelum demerit ($\sum \text{Skor} \div N \text{ variabel}$).
     2. **Total Poin Pengurang (Pelanggaran)**: Akumulasi penalti kesalahan terapis pada periode berjalan (`-X Poin`).
     3. **Nilai Total Rata-Rata Akhir**: Nilai performa final yang dihitung menggunakan **Formula Opsi B**:
        $$\text{Nilai Total Akhir} = \max\left(0, \frac{\sum \text{Skor Variabel} - \text{Total Poin Pengurang}}{\text{Jumlah Variabel}}\right)$$
        *Contoh*: Jika total 10 variabel menghasilkan skor 70, dan terapis memiliki poin kesalahan $-6$, maka $\text{Nilai Akhir} = (70 - 6) \div 10 = 6.4$.
   - **Kesimpulan & Catatan Evaluator**: Masukkan apresiasi, catatan evaluasi, atau rekomendasi tindakan perbaikan (coaching/training).
5. **Validasi Duplikasi & Simpan Dokumen**:
   - Klik tombol **Simpan Laporan Evaluasi**.
   - **Pencegahan Laporan Ganda per Periode Payroll:** Sebelum menyimpan, sistem memeriksa apakah laporan untuk kombinasi **`kodekaryawan` + 10 digit akhir `payrollperiode`** tersebut sudah pernah dibuat (lintas prefix cabang):
     - Jika **belum ada**, laporan baru langsung disimpan dengan nomor dokumen resmi **`EV-TR-YYMMDD-XXXX`**.
     - Jika **sudah ada**, sistem menampilkan notifikasi peringatan beserta dialog konfirmasi ringkasan laporan sebelumnya: pilih **Ya, Perbarui Laporan** untuk memperbarui laporan tersebut (dan membersihkan duplikat historis bila ada) atau **Tidak, Batalkan** untuk menjaga isian formulir tanpa mengubah data lama. Dengan demikian, tiap terapis hanya memiliki **1 laporan per periode payroll**.
   - **Data yang Tersimpan Otomatis ke `hrd_report_tr`:** Selain `payrollperiode`, `total_pengurang`, `nilai_total`, dan `kesimpulan`, sistem juga menyimpan `nilai_guest` (`NUMERIC(5,2)`), `rekap_kehadiran` (hanya mencatat item kehadiran yang bernilai `> 0`, atau otomatis terisi **`"Rekap Absensi 100%"`** apabila seluruh 8 metrik absensi bernilai `0`), `total_treatment`, dan `total_by_request`.

---

### E. Lap. Evaluasi TR (`HRD > Lap. Evaluasi`)
> [!NOTE]
> Dialokasikan untuk **Role 5 (Finance)**, **Role 6 (Outlet Admin)**, **Role 8 (Superuser)**, **Role 13 (Supervisor / Direksi)**, **Role 14 (Manager Cabang)**, **Role 15 (Evaluator Cabang)**, dan **Role 16 (HR Holding)**.

Modul rekapitulasi evaluasi terapis per periode payroll dengan transparansi data antar-cabang:
1. **Akses Lintas Cabang Bebas (Cross-Outlet Scoping)**:
   - Pada halaman ini, **tidak ada pembatasan/penguncian `kode_outlet`**. Seluruh pengguna dengan peran di atas dapat meninjau hasil evaluasi seluruh cabang Zen secara transparan.
2. **Alur Kerja Pemilihan Data 2 Langkah (Step-by-Step Flow)**:
   - **Langkah 1 (Pilih Cabang Outlet)**: Pilih cabang spesifik atau opsi **`SEMUA OUTLET (NASIONAL)`**.
   - **Langkah 2 (Pilih Periode Payroll)**: Dropdown memuat **kode periode 10 digit unik** (`YYYYMMDDdd`) dari `hrd_report_tr.payrollperiode` yang diurutkan secara kronologis dari **terbaru ke terlama** untuk seluruh cabang dengan label **`YYYY-MM-DD s/d YYYY-MM-DD (YYYYMMDDdd)`** (misal: `2026-10-21 s/d 2026-11-20 (2026102120)`). Pilihan periode tetap dipertahankan saat berpindah cabang bila tersedia di cabang tujuan.
   - **Pencarian Cepat & Komponen Pengurutan Tabel (`Urutkan Tabel`)**:
     - Filter instan berdasarkan nama terapis, kode TR, ID karyawan, atau nama cabang.
     - Bar **Urutkan Tabel** memungkinkan pengurutan grid laporan berdasarkan **Pengurang**, **Guest Rating**, **Total Treatment**, **Total Request**, dan **Nilai Total** dengan pilihan arah **`ASC`** (terkecil ke terbesar) atau **`DESC`** (terbesar ke terkecil), serta tombol **Reset**. Pengguna juga dapat mengklik langsung header kolom **Pengurang**, **Guest Rating**, dan **Nilai Total**. Urutan aktif ikut diterapkan saat mencetak laporan A4 utama.
3. **Tabel Rekapitulasi Evaluasi (Grid Table)**:
   - **Terapis**: Menampilkan avatar foto profil resmi staf (`foto_url`) yang dapat diklik untuk zoom, nama terapis, dan nomor dokumen evaluasi.
   - **Kode & ID Karyawan**: Kolom `kodekaryawan` dan `idkaryawan`.
   - **Outlet Cabang**: Kolom dinamis `kode_outlet` & `name_outlet` yang otomatis muncul saat memilih `SEMUA OUTLET`.
   - **Kehadiran**: Menampilkan lencana hijau **`✓ Rekap Absensi 100%`** bila nol ketidakhadiran/keterlambatan, atau ringkasan metrik kehadiran yang bernilai `> 0`.
   - **Treatment / Req**: Menampilkan `Total Treatment` beserta jumlah dan persentase `By Request`.
   - **Total Pengurang**: Poin demerit pelanggaran SOP (lencana merah jika $> 0$).
   - **Guest Rating**: Menampilkan rata-rata penilaian tamu skala 10 (`★ X.XX / 10`, atau `-` bila belum ada ulasan).
   - **Nilai Total**: Skor performa akhir (skala 1–10) dengan lencana warna predikat (Hijau $\ge 8.5$, Biru $\ge 7.0$, Kuning $\ge 5.0$, Merah $< 5.0$).
   - **Kesimpulan**: Rangkuman catatan dari evaluator.
   - **Diperbarui Oleh & Waktu Update**: Menampilkan nama staf evaluator (`users_profile.full_name`) dan timestamp pembaruan.
   - **Aksi (Lihat Rincian)**: Klik tombol **Lihat Rincian** untuk membuka modal audit komprehensif.
4. **Modal Lihat Rincian (View Details)**:
   - **Header Profil Terapis**: Foto profil $64\times64\text{ px}$ (zoomable), nama lengkap, NIK/ID, kode TR, departemen, outlet penempatan, skor akhir, total poin pengurang, dan **Guest Rating** (`★ X.XX / 10`).
   - **Strip Ringkasan Kinerja & Kehadiran**: Menampilkan 3 kartu ringkasan tepat di bawah header profil: **Rekap Kehadiran**, **Total Treatment**, dan **Total by Request** (beserta persentase).
   - **Bagian 1: Rincian Variabel Evaluasi**: Tabel skor variabel (`hrd_report_tr_detail`) yang dikelompokkan rapi per kategori master, menampilkan nilai per variabel dan catatan khusus.
   - **Bagian 2: Riwayat Insiden Pelanggaran SOP (`hrd_tr_faults`)**: Menampilkan seluruh catatan kesalahan terapis pada rentang tanggal periode evaluasi terpilih (Tanggal, Jenis Kesalahan, Kategori, Poin Pengurang, dan Kronologi) atau banner hijau *"✓ Nihil Pelanggaran"*.
   - **Bagian 3: Kesimpulan & Rekomendasi Evaluator**: Catatan arahan evaluasi.
   - **Audit Footer**: Informasi petugas pengubah dan waktu pembaruan.
5. **Mode Cetak Standar Zen A4 (Dual Print Mode)**:
   - **Cetak Laporan Utama**: Klik tombol **Cetak Laporan** di header utama untuk menghasilkan rekapitulasi tabel evaluasi seluruh terapis format A4 standar Zen (`printReportA4`), lengkap dengan kop Zen resmi, alamat cabang / `ALL OUTLET`, tanggal cetak, status periode payroll, metadata urutan aktif, kartu KPI (termasuk **Rata-rata Guest Rating**), kolom **Kehadiran**, **Treat / Req**, **Guest Rating**, serta 3 kolom tanda tangan (*Dibuat Oleh*, *Mengetahui Manager Cabang*, dan *Disetujui HR Holding*).
   - **Cetak Lembar Evaluasi Personal**: Klik tombol **Cetak Lembar Evaluasi** di dalam modal rincian untuk menghasilkan lembar rapor evaluasi perorangan terapis format A4 standar Zen (`printTherapistEvaluationA4`) lengkap dengan foto profil terapis, skor akhir, **Guest Rating**, strip ringkasan **Rekap Kehadiran / Total Treatment / Total by Request**, rincian per kategori, riwayat insiden SOP, kesimpulan, dan 3 kolom tanda tangan (*Terapis yang Dinilai*, *Evaluator / Penilai*, dan *Mengetahui Manager Cabang / HR*).

---

### E2. Peringkat Performa Terapis (`HRD > Performa TR`)
> [!NOTE]
> Dialokasikan khusus (`strictRoles`) untuk **Role 2 (Master HRD)**, **Role 5 (Finance Holding)**, **Role 6 (Outlet Admin)**, **Role 8 (Superuser)**, **Role 13 (Supervisor / Direksi)**, **Role 14 (Auditor / Manager Cabang)**, **Role 15 (Evaluator Cabang)**, **Role 16 (HR / Trainer TR)**, dan **Role 20 (IT Support)**.

Modul *leaderboard* kinerja terapis (`/hrd/tr-performa`) yang membaca tabel `public.hrd_report_tr` (termasuk data historis hasil *backfill* otomatis `rekap_kehadiran`, `total_treatment`, dan `total_by_request`):
1. **Pembatasan Akses Cabang (Outlet Scoping)**:
   - **Role 6, 14, & 15**: Terkunci ketat hanya pada cabangnya sendiri (`user.kode_outlet`).
   - **Role 2, 5, 8, 13, 16, & 20**: Bebas memilih **`SEMUA OUTLET (NASIONAL)`** atau 1 cabang aktif tertentu.
2. **Filter & Kontrol Peringkat**:
   - **Cabang Outlet** & **Periode Payroll (10 Digit)** (`YYYY-MM-DD s/d YYYY-MM-DD (YYYYMMDDdd)`, otomatis memilih periode terbaru).
   - **Departemen Terapis**: **`Semua (TR & TB)`**, **`TR — Reflexology`**, atau **`TB — Body Massage`** agar perbandingan performa dapat dilakukan secara adil antar layanan.
   - **Pencarian Cepat**: Berdasarkan nama terapis, kode TR, ID karyawan, nomor evaluasi, atau cabang.
   - **Mode Peringkat**: **`Best Performa`** vs **`Worst Performa`** dengan pilihan batas peringkat **`Top/Bottom 5 | 10 | 20`** (tanpa opsi *Semua*).
3. **4 Kategori Tampilan**:
   - **Performance**: Mode *Best* hanya menampilkan terapis dengan **`Rekap Absensi 100%`** (diurutkan dari `nilai_total` tertinggi). Mode *Worst* mencakup **seluruh terapis** termasuk yang absensinya tidak 100% atau belum ada data payroll (diurutkan dari `nilai_total` terendah).
   - **Treatment**: Diurutkan berdasarkan jumlah **`total_treatment`** terbanyak (*Best*) atau tersedikit (*Worst*).
   - **Request**: Diurutkan berdasarkan jumlah **`total_by_request`** terbanyak (*Best*) atau tersedikit (*Worst*), disertai persentase **Request Rate (`%`)** sebagai indikator pembanding utama.
   - **Guest Rating**: Menampilkan terapis yang telah memiliki penilaian tamu (**`nilai_guest > 0`**, skala 10). Jika periode belum memiliki ulasan tamu, sistem menampilkan pesan informatif.
4. **Podium, Tabel Defensif, Rincian & Cetak A4**:
   - Menampilkan 4 kartu ringkasan, **Podium Top 3** (*Best*) atau **3 Prioritas Pembinaan** (*Worst*), dan tabel peringkat lengkap dengan badge defensif (**`Absensi 100%`**, ringkasan ketidakhadiran/keterlambatan, atau **`Belum Ada Data Payroll`** untuk nilai `NULL`).
   - Klik baris podium atau tombol **Rincian** untuk membuka modal detail evaluasi lengkap (skor variabel, riwayat pelanggaran SOP, dan tombol **Cetak Lembar Individual**).
   - Tersedia tombol **Cetak Laporan** format A4 standar Zen (`printReportA4`, **tanpa Ekspor CSV**).

---

### F. Master Kesalahan Terapis (`HRD > Master Faults`)
> [!NOTE]
> Dialokasikan khusus untuk **Role 5 (Finance Holding)**, **Role 8 (Superuser)**, **Role 15 (Evaluator Holding)**, dan **Role 16 (HR / Trainer TR)**.

Modul ini merupakan katalog acuan standar tata tertib operasional dan poin penalti (*demerit points*) bagi terapis pijat & refleksi:
1. **Kategori Tingkat Bobot Pelanggaran**:
   - **Ringan** (Lencana Hijau): Pelanggaran grooming/kebersihan personal dasar (misal: *Tidak menggunakan masker ketika sakit*, *Bau badan*, *Tidak dapat berbahasa asing dasar*), dengan default pengurang **3 Poin**.
   - **Sedang** (Lencana Kuning): Ketidaksesuaian teknik penanganan tamu (misal: *Tekanan dan Teknik tidak sesuai*, *Pijatan berbeda dengan standar terapis lain*), dengan default pengurang **6 Poin**.
   - **Berat** (Lencana Merah): Pelanggaran berat etika dan SOP pelayanan (misal: *Terapis mengantuk / tertidur saat sesi*, *Pengurangan waktu treatment secara sepihak*), dengan default pengurang **9 Poin**.
2. **Tabel Grid & Audit Trail Terakhir Update**:
   - Menampilkan nomor urutan, nama kesalahan, badge kategori, poin pengurang (`-X Poin`), status aktif, serta kolom khusus **Terakhir Diperbarui Oleh** (`users_profile.full_name`) dan **Waktu Update** untuk transparansi audit holding.
3. **Penambahan & Pembaruan Kesalahan**:
   - Klik **Tambah Jenis Kesalahan** untuk membuka dialog formulir.
   - Masukkan deskripsi kesalahan, pilih tingkat kategori, tentukan poin pengurang (angka positif $> 0$), dan urutan tampilan.
   - Klik **Simpan**.
4. **Kebijakan Nonaktif / Soft-Delete**:
   - Untuk menonaktifkan jenis kesalahan yang sudah tidak diberlakukan, cukup klik badge status **Aktif / Nonaktif** tanpa menghapus catatan transaksi riil yang pernah terjadi.

---

### G. Pencatatan Kesalahan Terapis (`HRD > TR Faults`)
> [!NOTE]
> Dialokasikan untuk **Role 5 (Finance Holding)**, **Role 8 (Superuser)**, **Role 14 (Manager Cabang)**, **Role 15 (Evaluator Cabang)**, dan **Role 16 (HR Holding)**. (Akses Role 19 / Resepsionis telah dicabut).

Formulir operasional harian untuk mencatat keluhan tamu (*guest complaints*) atau temuan pelanggaran SOP terapis secara *real-time*:
1. **Aturan Pembatasan Cabang (Role 14 & 15 Terkunci)**:
   - Bagi **Role 14 (Manager Cabang)** dan **Role 15 (Evaluator Cabang)**, pilihan cabang **terkunci secara otomatis dan mutlak hanya pada cabang tugasnya (`user.kode_outlet`)**, mencegah pemilihan cabang lain.
   - Bagi peran holding (**Role 5, 8, 16**), pilihan cabang dapat dipilih secara bebas via dropdown.
2. **Langkah-Langkah Pencatatan**:
   - **Tanggal Kejadian**: Otomatis terisi tanggal hari ini (dapat disesuaikan jika mencatat insiden shift malam kemarin).
   - **Pilih Terapis**: Pilih nama terapis yang bersangkutan dari daftar terapis aktif cabang.
   - **Pilih Jenis Kesalahan**: Pilih dari dropdown master kesalahan. Begitu dipilih, kotak indikator di sampingnya secara otomatis menampilkan badge visual kategori dan jumlah poin pengurang (*snapshot*).
   - **Keterangan Kronologi (Opsional)**: Masukkan catatan tambahan kontekstual (misal: *"Tamu di Kamar VIP 2 mengeluhkan tekanan terlalu keras pada sesi reflexology 90 menit"*).
   - Klik **Simpan Catatan Kesalahan**.
3. **Dukungan Multi-Record Harian**:
   - Sistem dirancang tanpa batasan unik per tanggal. Jika seorang terapis melakukan lebih dari satu kelalaian dalam shift yang sama, petugas dapat memasukkan catatan berikutnya tanpa tertolak oleh sistem.
4. **Tabel Live Feed Hari Ini**:
   - Tepat di bawah formulir, sistem menyajikan tabel daftar kesalahan yang telah dicatat pada tanggal terpilih untuk cabang tersebut.
   - Petugas dapat langsung memverifikasi bahwa catatan telah masuk, atau menekan tombol ikon sampah (**Hapus**) jika terjadi kekeliruan salah pilih terapis saat penginputan.
5. **Penanganan Terapis Dual Kompetensi (Opsi F1)**:
   - Terapis yang memiliki tautan ganda (`BM` $\leftrightarrow$ `RF`) tetap ditampilkan dengan lencana identifikasi **`BM+RF`** pada dropdown maupun daftar catatan.
   - Pencatatan kesalahan (`hrd_tr_faults`) dan akumulasi poin pengurang disimpan terpisah sesuai masing-masing **`kodekaryawan`** kompetensi yang sedang bertugas saat pelanggaran terjadi (tidak digabungkan antara ID `TB` dan `TR`).

---

### H. Laporan Kesalahan Terapis (`HRD > Report TR Faults`)
> [!NOTE]
> Dialokasikan untuk **Role 5 (Finance)**, **Role 6 (Admin Outlet)**, **Role 8 (Superuser)**, **Role 13 (Supervisor / Direksi)**, **Role 14 (Manager Cabang)**, **Role 15 (Evaluator Cabang)**, **Role 16 (HR Holding)**, dan **Role 19 (Resepsionis Cabang)**.

Modul rekapitulasi audit dan analisis demerit points terapis untuk evaluasi bulanan serta pengawasan operasional:
1. **Aturan Pembatasan Cabang Ketat**:
   - **Role 6 (Admin Outlet)**, **Role 14 (Manager Cabang)**, **Role 15 (Evaluator Cabang)**, dan **Role 19 (Resepsionis Cabang)**: Akses **terkunci ketat hanya pada data cabang mereka sendiri (`user.kode_outlet`)**. Dropdown cabang dinonaktifkan dengan lencana gembok `[kode_outlet] nama_cabang`.
   - **Role 5, 8, 13, 16**: Memiliki akses multi-cabang secara nasional dengan opsi dropdown **`SEMUA OUTLET (NASIONAL)`** atau memilih cabang tertentu.
2. **Kartu Ringkasan Metrik (KPI Overview)**:
   - **Total Kasus Tercatat**: Jumlah total insiden kesalahan yang terjadi dalam periode filter.
   - **Total Poin Penalti**: Akumulasi total demerit points (`-X Poin`) yang dikumpulkan terapis.
   - **Pelanggaran Ringan / Sedang / Berat**: Penghitung rincian sebaran kasus berdasarkan bobot pelanggaran.
3. **Filter Data Fleksibel**:
   - **Dari Tanggal** & **Sampai Tanggal**: Menyaring periode analisis (default 30 hari terakhir).
   - **Tingkat Kategori**: Memfilter hanya kategori tertentu (*Semua*, *Ringan*, *Sedang*, atau *Berat*).
   - **Kotak Pencarian Instan**: Menyaring tabel berdasarkan nama terapis, kode karyawan, jenis kesalahan, cabang, atau kata kunci kronologi.
4. **Tabel Data Rinci**:
   - Menampilkan Tanggal, Cabang, Nama & Identitas Lengkap Terapis (`kodekaryawan • ID: idkaryawan • departemen`), Jenis Kesalahan, Badge Kategori, Poin Pengurang, Keterangan Kronologi, Petugas Pencatat (`users_profile.full_name`), dan Waktu Catat.
5. **Ekspor CSV & Cetak Dokumen**:
   - **Ekspor CSV**: Klik tombol **Ekspor CSV** untuk mengunduh rekapitulasi lengkap dalam format file `.csv` yang siap dianalisis di Microsoft Excel atau Google Sheets.
   - **Cetak Laporan**: Klik tombol **Cetak** untuk mencetak laporan ke printer fisik atau menyimpan sebagai dokumen PDF resmi.

---

### I. Variabel KPI Departemen (`HRD > KPI Variable`)
> [!NOTE]
> Dialokasikan khusus untuk **Role 2**, **Role 5 (Finance Holding)**, **Role 8 (Superuser)**, **Role 13 (Supervisor / Direksi)**, dan **Role 14 (Manager Cabang)**.

Modul ini digunakan untuk mengelola daftar variabel penilaian KPI bagi karyawan departemen non-TR/TB (`hrd_kpi_variable`):
1. **Pengelompokan Kategori & Departemen**:
   - **Master Kategori**: Menggunakan referensi kategori dari `hrd_report_tr_category`.
   - **Departemen**: Dropdown diambil otomatis dari `ot_hrd_karyawan_info.departemen` yang dikelompokkan, dengan pengecualian departemen **`TR`** dan **`TB`**.
2. **Data Variabel & Status**:
   - Setiap variabel memiliki `nama_variable`, `deskripsi`, dan saklar status `active` sehingga variabel yang sudah tidak dipakai dapat dinonaktifkan tanpa merusak riwayat evaluasi lama.
3. **Audit Trail Grid**:
   - Tabel menampilkan kolom **Terakhir Diperbarui Oleh** (`update_by` dari `users_profile.full_name` / `email`) dan **Waktu Update** (`update_at`).

---

### J. Master Kesalahan KPI (`HRD > KPI Mstr. Faults`)
> [!NOTE]
> Dialokasikan khusus untuk **Role 2**, **Role 5 (Finance Holding)**, **Role 8 (Superuser)**, **Role 13 (Supervisor / Direksi)**, dan **Role 14 (Manager Cabang)**.

Katalog acuan standar jenis kesalahan dan poin pengurang (*demerit points*) khusus karyawan non-TR/TB (`hrd_kpi_master_faults`):
1. **Struktur Data Master**:
   - Memiliki struktur kategori tingkat kesalahan (**Ringan**, **Sedang**, **Berat**), poin pengurang, urutan tampil, dan status aktif.
2. **Audit Trail Grid**:
   - Menampilkan kolom **Terakhir Diperbarui Oleh** (`update_by` dari `users_profile.full_name` / `email`) dan **Waktu Update** (`update_at`).

---

### K. Pencatatan Kesalahan Karyawan (`HRD > Employee Faults`)
> [!NOTE]
> Dialokasikan untuk **Role 2**, **Role 5 (Finance Holding)**, **Role 6 (Admin Outlet)**, **Role 8 (Superuser)**, dan **Role 14 (Manager Cabang)**.

Formulir pencatatan insiden kesalahan harian karyawan aktif non-TR/TB (`hrd_kpi_faults` & `view_hrd_kpi_faults`):
1. **Aturan Dropdown Cabang & Pembatasan Akses**:
   - **Dropdown Cabang / Outlet**: Memuat outlet dengan kondisi `active = true` **atau** `can_sto = true` (sehingga outlet berstatus STO tetap muncul meskipun `active = false`).
   - **Role 6 & Role 14**: Pilihan cabang terkunci otomatis ke `user.kode_outlet`.
   - **Role 6 (Admin Outlet)**: Daftar **Karyawan Aktif** dan log harian difilter tambahan hanya untuk karyawan dengan `ot_hrd_karyawan_info.isadmin = 'Y'`.
2. **Alur Pencatatan**:
   - Pilih tanggal kejadian, pilih **Karyawan Aktif** (non-TR/TB dari `ot_hrd_karyawan_info`), pilih jenis kesalahan dari `hrd_kpi_master_faults`, dan isi keterangan kronologi bila diperlukan.
   - Tabel riwayat harian di bawah formulir menampilkan catatan kesalahan pada tanggal & cabang terpilih beserta aksi hapus jika terjadi kesalahan input.

---

### L. Evaluasi KPI Karyawan (`HRD > Employee KPI`)
> [!NOTE]
> Dialokasikan untuk **Role 2**, **Role 5 (Finance Holding)**, **Role 6 (Admin Outlet)**, **Role 8 (Superuser)**, dan **Role 14 (Manager Cabang)**.

Formulir evaluasi KPI berkala bagi karyawan aktif non-TR/TB (`hrd_report_kpi` & `hrd_report_kpi_detail`):
1. **Pemilihan Cabang & Karyawan**:
   - **Dropdown Cabang / Outlet**: Memuat outlet dengan kondisi `active = true` **atau** `can_sto = true`.
   - **Role 6 & Role 14**: Cabang terkunci ke `user.kode_outlet`.
   - **Role 6 (Admin Outlet)**: Daftar **Karyawan Aktif** disaring tambahan khusus untuk `ot_hrd_karyawan_info.isadmin = 'Y'`.
2. **Integrasi Variabel Dinamis, Payroll & Faults**:
   - Setelah karyawan dipilih, sistem otomatis memuat variabel aktif dari `hrd_kpi_variable` yang sesuai dengan **departemen** karyawan tersebut.
   - Memuat **5 periode payroll terbaru berdasarkan Cabang Outlet** (`PYZ.<kode_outlet>.%`, format `YYYY-MM-DD s/d YYYY-MM-DD (YYYYMMDDdd)`), dipisahkan dari pencarian **Rekap Kehadiran** individu pada `ot_hrd_karyawan_payroll_details.payroll_data` (sehingga periode cabang tetap tampil meskipun payroll individu karyawan belum diposting), akumulasi poin pengurang dari `hrd_kpi_faults` sesuai rentang periode payroll, serta riwayat 3 evaluasi KPI terakhir.
   - Menyimpan skor per variabel, nilai total akhir, total pengurang, serta kesimpulan evaluator.

---

### M. Laporan Kesalahan Karyawan (`HRD > Rep. Employee Faults`)
> [!NOTE]
> Dialokasikan untuk **Role 2**, **Role 5 (Finance Holding)**, **Role 6 (Admin Outlet)**, **Role 8 (Superuser)**, **Role 13 (Supervisor / Direksi)**, dan **Role 14 (Manager Cabang)**.

Modul rekapitulasi insiden kesalahan dan poin pengurang KPI karyawan non-TR/TB dari `view_hrd_kpi_faults`:
1. **Aturan Pembatasan Cabang & Karyawan**:
   - **Role 6 & Role 14**: Pilihan cabang terkunci otomatis ke `user.kode_outlet`.
   - **Role 6**: Data yang ditampilkan difilter tambahan khusus untuk karyawan `isadmin = 'Y'`.
   - **Role 2, 5, 8, 13**: Dapat memilih `SEMUA OUTLET (NASIONAL)` atau cabang tertentu (`active = true` atau `can_sto = true`).
2. **Fitur Laporan**:
   - Menampilkan 5 kartu ringkasan (Total Insiden, Total Poin Pengurang, Kategori Ringan, Sedang, Berat), filter rentang tanggal (default 30 hari terakhir), filter kategori, pencarian cepat, **Ekspor CSV**, serta **Cetak Laporan A4** (`printReportA4`).

---

### N. Laporan Evaluasi KPI Karyawan (`HRD > Report Employee KPI`)
> [!NOTE]
> Dialokasikan untuk **Role 2**, **Role 5 (Finance Holding)**, **Role 6 (Admin Outlet)**, **Role 8 (Superuser)**, **Role 13 (Supervisor / Direksi)**, dan **Role 14 (Manager Cabang)**.

Modul rekapitulasi hasil evaluasi KPI karyawan non-TR/TB dari `hrd_report_kpi` dan `hrd_report_kpi_detail`:
1. **Aturan Pembatasan Cabang & Karyawan**:
   - **Role 6 & Role 14**: Pilihan cabang terkunci otomatis ke `user.kode_outlet`.
   - **Role 6**: Data yang ditampilkan difilter tambahan khusus untuk karyawan `isadmin = 'Y'`.
   - Tombol pintasan **Buat Employee KPI** tersedia bagi role `[2, 5, 6, 8, 14]`.
2. **Filter 3 Langkah & Kartu Ringkasan**:
   - Menampilkan 4 kartu ringkasan (Total Evaluasi KPI, Rata-rata Nilai Total, Rata-rata Poin Pengurang, Kategori Baik/Sangat Baik $\ge 75$).
   - Filter berurutan: **1. Cabang / Outlet**, **2. Periode Payroll** (format 10 digit terstandar **`YYYY-MM-DD s/d YYYY-MM-DD (YYYYMMDDdd)`** yang terurut dari terbaru ke terlama lintas outlet), dan **3. Pencarian Cepat**.
3. **Aksi Per Baris, Modal Rincian & Cetak A4 Ganda**:
   - **Lihat Rincian**: Membuka modal rincian lengkap berisi profil & foto karyawan (dapat diperbesar/*zoom*), rincian skor variabel KPI dikelompokkan per kategori, tabel kesalahan (`hrd_kpi_faults`) pada periode payroll tersebut, kesimpulan, dan catatan otomatis.
   - **Cetak (Per Baris)** & **Cetak Lembar KPI (Di Modal)**: Mencetak lembar evaluasi KPI individual karyawan format A4 (`printEmployeeKpiEvaluationA4`).
   - **Cetak Laporan A4** & **Ekspor CSV**: Mencetak rekapitulasi tabel utama format A4 (`printReportA4`) atau mengunduh data dalam format `.csv`.

---

## 9. Resep & Proses Produksi (Production Module)

### A. Formula & Master Resep (`Produksi > Master Resep`)
1. Buka menu **Produksi > Master Resep** untuk mendefinisikan formula racikan produk jadi spa (misal: racikan massage oil, body scrub, lulur rempah).
2. **Pencarian Bahan Baku Lintas Cabang & Mutasi STO**:
   - Saat menyusun komposisi bahan baku (*Pilih Bahan Baku*), sistem menyediakan pencarian menyeluruh (*fallback search*).
   - Staf dapat mencari bahan baku milik gerai sendiri, bahan baku terstandar dari **Zen Produk (`901`)**, maupun bahan baku yang diperoleh dari transfer logistik antar-cabang (STO) yang tercatat di saldo fisik gudang (`inventory_balance`).
3. Tentukan takaran kuantitas dan satuan bahan baku per 1 batch racikan, lalu simpan formula resep.

---

### B. Proses Produksi (`Produksi > Proses Produksi`)
Digunakan untuk mengeksekusi peracikan produk di cabang berdasarkan formula resep yang telah didaftarkan:
1. Buka menu **Produksi > Proses Produksi**.
2. **Pilihan Produk Jadi Terbatas pada Resep Cabang**:
   - Dropdown **Produk (Barang Jadi)** secara ketat **hanya menampilkan produk yang telah terdaftar di Master Resep (`master_recipes`) dengan `kode_outlet` cabang aktif Anda**.
   - Hal ini mencegah staf memproses racikan produk jadi yang belum memiliki formula resep resmi atau formula milik cabang lain.
3. **Referensi No. STO (Opsional — Status `DRAFT`):**
   - Apabila produksi dijalankan untuk memenuhi permintaan kirim barang antar-outlet, pilih **Referensi No. STO** pada dropdown (hanya menampilkan dokumen `sto_orders` milik cabang pengirim yang masih berstatus **`DRAFT`** / belum *Goods Issue*).
   - Kolom ini bersifat **opsional** — boleh dikosongkan apabila produksi dilakukan untuk persediaan stok reguler cabang sendiri.
   - Ketika sebuah No. STO dipilih, sistem menampilkan **kotak informasi *read-only*** berisi outlet tujuan dan daftar barang beserta Qty Order pada STO tersebut (produk yang sesuai dengan Barang Jadi terpilih akan diberi penanda *"Produk Dipilih"*).
4. Masukkan **Jumlah Output Aktual** yang diproduksi.
5. Sistem secara otomatis menampilkan lembar kerja bahan baku:
   - Menghitung kebutuhan total kuantitas setiap bahan baku secara proporsional (mendukung presisi hingga 3–4 desimal).
   - Menampilkan estimasi Harga Pokok Produksi (HPP) per unit dalam format Rupiah (`Rp`).
6. Pastikan kuantitas pemakaian aktual bahan baku sudah sesuai, lalu klik **Simpan & Proses Produksi**.
7. Sistem secara otomatis:
   - Memotong seluruh bahan baku dari saldo stok gudang cabang dengan presisi penuh (`NUMERIC(15,4)`).
   - Menambahkan produk jadi ke saldo inventaris gudang secara instan.
   - Mencatat mutasi produksi ke **Kartu Stok** (beserta **No. STO & Outlet Tujuan** bila ditautkan) dan **Laporan Biaya & Hasil Produksi** (kolom **Ref. STO**).

---

## 9B. Modul POS (`POS > Daftar Booking Tamu`, `POS > GC List`, `POS > Generate GC Compliment`, `POS > Therapist Flow`, & `POS > Master Menu`)

### A. Daftar Gift Certificate (`POS > GC List`)
> [!NOTE]
> Modul **GC List** (`/pos/gc-list`) dapat diakses oleh **Role 5 (Finance)**, **Role 6 (Outlet Admin)**, **Role 8 (Superuser)**, **Role 13 (Supervisor / Direksi)**, **Role 14 (Manager / Auditor)**, **Role 19 (Resepsionis Cabang)**, dan **Role 20 (IT Support)**. Tampilan utama bersifat baca-saja (*read-only*) untuk pemantauan, sedangkan hak akses aksi **Tambah Masa Kadaluarsa** diberikan **eksklusif kepada Role 5, 8, dan 13**.

1. **Aturan Cakupan Outlet (Server-Side RBAC):**
   - **Role 6, 14, & 19:** Saat menjelajah biasa, data otomatis terkunci pada cabang tugas masing-masing (menampilkan voucher yang dibeli **atau** dipakai di cabang tersebut), dilengkapi sub-filter: *Semua Terkait Outlet Saya*, *Dibeli di Outlet Saya*, atau *Dipakai di Outlet Saya*.
   - **Role 5, 8, 13, & 20:** Memiliki akses multi-outlet penuh dengan dropdown terpisah untuk **Outlet Beli** dan **Outlet Pakai** (hanya menampilkan cabang berstatus aktif `master_outlet.active = true`).
2. **4 Kartu Ringkasan Atas (Jumlah Lembar & Total Nominal Rp):**
   - **Total GC (Sesuai Filter)**, **Belum Dipakai (Berlaku)**, **Sudah Dipakai (Redeemed)**, dan **Kadaluarsa (Expired)** — dihitung langsung dari seluruh data hasil filter di server (bukan hanya halaman yang sedang dibuka).
3. **Pencarian Global Tanpa Filter & Filter Tanggal:**
   - **Default First Load:** Menampilkan basis **Tanggal Beli (`buy_at`)** periode **Bulan Ini (WIB)** agar pemuatan data tetap cepat dan ringan.
   - **Basis & Preset Tanggal:** Pilih `Tanggal Beli (buy_at)` atau `Tanggal Pakai (used_at)` beserta tombol cepat **Hari Ini**, **Minggu Ini**, **Bulan Ini**, **Tahun Ini**, atau rentang tanggal kustom.
   - **Mode Pencarian Global:** Ketika Anda mengetik sebagian atau penuh **`gc_number`**, **`gc_barcode`**, atau **`qrcode`** pada kotak **Cari Kode GC**, sistem mencari ke **seluruh tabel `ot_pos_gc_transaction`** dengan **mengabaikan sementara seluruh filter lainnya** (tanggal, outlet beli/pakai, kunci outlet cabang, status pemakaian, kadaluarsa, status aktif, dan lintas outlet). Menghapus kata pencarian akan langsung mengembalikan seluruh filter semula.
   - **Filter Tambahan:** Status Pemakaian (*Belum Dipakai* / *Sudah Dipakai*), Masa Berlaku (*Masih Berlaku* / *Akan Expired ≤ 30 Hari* / *Sudah Kadaluarsa*), Status Aktif (*Aktif* / *Non-Aktif*), serta **Rekonsiliasi Lintas Outlet** (*Beli ≠ Pakai*).
4. **Rincian Voucher, Cetak A4 & Ekspor CSV:**
   - Klik tombol **Detail** pada setiap baris untuk melihat informasi lengkap voucher (UID, barcode, QR Code digital, waktu beli asli vs waktu beli sistem, nomor pembayaran beli/pakai, outlet beli/pakai, masa berlaku, dan riwayat perpanjangan bila ada).
   - Gunakan tombol **Cetak (A4)** untuk pratinjau cetak berstandar A4 atau **Ekspor CSV** untuk analisis di Microsoft Excel.
5. **Tambah Masa Kadaluarsa (Khusus Role 5, 8, & 13 — Maksimal 1 Kali per GC):**
   - Di dalam modal **Detail** pada GC yang masih berstatus **Aktif** dan **Belum Dipakai** (dan belum pernah diperpanjang), tombol **Tambah Masa Kadaluarsa** hanya muncul apabila GC **sudah kadaluarsa 1 hingga 30 hari** berdasarkan perhitungan **`buy_at` + 120 hari** terhadap tanggal hari ini di timezone perangkat pengguna. GC yang masih aktif/belum kadaluarsa maupun yang sudah lewat lebih dari 30 hari tidak diizinkan diperpanjang.
   - **5 Pilihan Durasi (dihitung dari Hari Ini pada timezone pengguna):** **1 Hari** (+2 hari efektif), **1 Minggu** (+7 hari efektif), **2 Minggu** (+14 hari efektif), **3 Minggu** (+21 hari efektif), atau **4 Minggu** (+28 hari efektif).
   - **Sinkronisasi Otomatis ZenSystem Desktop (120 Hari):** Sistem memperbarui `expired_date` sekaligus menyelaraskan `buy_at` menjadi `new_expired_date - 120 hari` (pukul 12:00 WIB) agar validasi 120 hari pada kasir ZenSystem Desktop tetap lolos, sambil melestarikan timestamp pembelian awal di kolom `original_buy_at`.
   - **Catatan Wajib & Jejak Audit (`1x Only`):** Wajib mengisi **Catatan / Keterangan minimal 10 karakter**. Setiap perpanjangan dicatat di tabel audit `ot_pos_gc_expiry_logs` (`UNIQUE gc_uid`) dan sistem memblokir permanen perpanjangan kedua untuk GC yang sama maupun GC berstatus Non-Aktif / Sudah Dipakai.

---

### B. Generate GC Compliment (`POS > Generate GC Compliment`)
> [!NOTE]
> Menu **Generate GC Compliment** (`/pos/gc-compliment`) hanya dapat diakses secara ketat oleh **Role 5 (Finance)**, **Role 8 (Superuser)**, dan **Role 6 (Outlet Admin) khusus `kode_outlet = '111'` (ZEN HEAD OFFICE)**. Seluruh nomor GC otomatis menggunakan prefix tetap **`111.`**.

1. **Pembuatan Batch Voucher Compliment (`ot_pos_gc_compliment`):**
   - **Pilih Layanan (`web_services`):** Pilih treatment aktif dari katalog; sistem otomatis menggabungkan `duration_minutes` dan `name` ke kolom **`Nama GC`** (tetap dapat diedit/ditambah teks sesuai kebutuhan) serta menggunakan `image_url` layanan tersebut sebagai latar belakang gambar e-voucher.
   - **Input Harga Manual:** Masukkan **`Harga Jasa (Rp)`** (menjadi nilai nominal `value` saat GC ditebus tamu di POS) dan **`Harga Jual (Rp)`** (bawaan `0` untuk voucher compliment).
   - **Penomoran, Barcode 1D, QR Code & Gambar Otomatis:** Isi **Prefix** setelah `111.`, **No. Awal**, dan **Jumlah GC (1–100)**, serta catatan opsional. Saat diproses, sistem membuat:
     - **`gc_number`**: berformat `111.<PREFIX>.0001` dst. (dicek anti-bentrok terhadap `ot_pos_gc_compliment` dan `ot_pos_gc_transaction`).
     - **`gc_barcode`**: angka saja hasil pembersihan huruf/simbol untuk **1D Linear Barcode (Code 128)** di pojok kiri bawah gambar.
     - **`qrcode`**: kode acak 24 karakter unik berstandar *ZenSystem Desktop* untuk **2D QR Code** di pojok kanan bawah gambar.
     - **Gambar E-Voucher JPEG (`1350 × 600 px`)**: diunggah otomatis ke bucket `gc-compliment-images` menggunakan logo resmi **Zen Family Spa & Reflexology** (`zen-logo-bw-02.png`) di bagian tengah atas, dengan posisi **1D Barcode di pojok kiri bawah** dan **2D QR Code di pojok kanan bawah** (terpisah agar mudah dipindai scanner resepsionis).
     - Status awal seluruh GC baru adalah **Draft (`is_active = false`, `is_sold = false`, `has_used = false`, `pack_number = kosong`)**.
2. **Aktivasi GC ke POS (`ot_pos_gc_transaction`):**
   - Centang kotak pilihan (*checkbox*) pada satu atau beberapa baris GC berstatus **Draft**, lalu klik tombol **Aktifkan GC Terpilih (N)**.
   - Isi atau ubah **`Pack Number`** (otomatis terisi `gc_number` apabila 1 GC dipilih, atau saran format batch `111.PKT.<YYYYMMDD>.<HHMM>` apabila > 1 GC dipilih).
   - Pilih **Masa Berlaku** tepat di bawah `Pack Number` (bawaan **1 Bulan**): **1 Bulan** (+30 hari), **2 Bulan** (+60 hari), **3 Bulan** (+90 hari), **4 Bulan** (+120 hari), atau **Pilih Tanggal** untuk menentukan tanggal kadaluarsa spesifik (minimal **Besok / Hari Ini + 1** hingga maksimal **120 hari** dari hari ini).
   - Saat dikonfirmasi, sistem secara atomik mengirim seluruh GC terpilih ke **`ot_pos_gc_transaction`** dengan `kode_outlet_buy = '111'`, `id_payment_buy = WHMAPP.111.<YYYYMMDDHHMMSS>.<4HEX>`, `expired_date` sesuai pilihan, `buy_at = expired_date - 120 hari` (pukul 12:00 WIB) agar validasi 120 hari di kasir *ZenSystem Desktop* selalu sinkron, melestarikan waktu aktivasi asli pada `original_buy_at` (untuk durasi `< 120` hari) serta `ot_pos_gc_compliment.activated_at` + `validity_months` (`NULL` / *Tanggal Khusus* jika memilih tanggal spesifik), `value = harga_jasa`, dan `has_used = false`, lalu otomatis **merender ulang gambar** untuk menyematkan tanggal `Valid Through` pada kotak kanan atas voucher.
3. **Pemantauan Status, Filter, Pratinjau Gambar & Ekspor CSV:**
   - Tabel dilengkapi 4 kartu KPI, status pakai *live* dari `ot_pos_gc_transaction` (termasuk kode cabang & tanggal pemakaian), pencarian bebas, filter status aktivasi/pakai/layanan, serta rentang tanggal pembuatan (bawaan 7 hari terakhir + preset **Minggu Ini**, **Bulan Ini**, **Tahun Ini**, **Semua**).
   - Klik **Gambar** untuk melihat pratinjau penuh, menyalin kode/URL, menjalankan **Render Ulang Gambar**, atau klik **Unduh (.jpg)** dan **Ekspor CSV** untuk laporan.

---

### C. Alur Terapis (`POS > Therapist Flow`)
> [!NOTE]
> Modul **Therapist Flow** (`/pos/therapist-flow`) dapat diakses khusus oleh **Role 5 (Finance)**, **Role 6 (Outlet Admin)**, **Role 8 (Superuser)**, **Role 11 (Terapis)**, **Role 13 (Supervisor / Direksi)**, **Role 14 (Manager / Auditor)**, **Role 15 (Evaluator Cabang / ASTRA)**, **Role 16 (Trainer / HR Evaluator)**, **Role 19 (Resepsionis Cabang)**, dan **Role 20 (IT Support)**. Demi privasi operasional, halaman ini tidak menampilkan nominal rupiah (`subtotal`).

1. **Aturan Cakupan Outlet (Server-Side RBAC):**
   - **Role 6, 11, 14, 15, & 19:** Terkunci ketat di server maupun antarmuka hanya pada **cabang tugas masing-masing (`kode_outlet`)**.
   - **Role 5, 8, 13, 16, & 20:** Dapat memilih **1 cabang aktif** pada dropdown (`master_outlet.active = true`, default **Outlet `101` — ZEN SUKAJADI**; tanpa opsi *Semua Outlet*).
2. **Urutan 3 Tab Utama, Sub-Tab Departemen, & Linimasa Per Jam:**
   - **Tab 1 — `Hari Ini (Per Tamu)`:** Menampilkan alur pembagian tamu hari berjalan (WIB) dengan **Sub-Tab `Flow BM (TB)`** (*Body Massage*) dan **`Flow RF (TR)`** (*Foot Reflexology*), lengkap dengan saklar **Auto-Refresh (60 dtk)** (otomatis jeda saat tab browser tidak aktif) dan tombol **Segarkan** manual.
   - **Tab 2 — `Hari Ini (Per Jam)`:** Menampilkan **Gantt Timeline Interaktif** rentang jam operasional **10:00 – 23:00** dengan interval 1 jam per kolom:
     - **Penyembunyian Jam Terlewat Otomatis:** Kolom jam yang sudah lewat disembunyikan secara otomatis dengan menyisakan **`-1 jam`** berdasarkan zona waktu perangkat pengguna; gunakan saklar **Tampilkan jam terlewat** jika ingin melihat kembali jam awal hari.
     - **Filter Departemen (`ALL | BM | RF`):** Mode **`ALL`** menerapkan **Opsi D1** (menggabungkan baris terapis Dual Kompetensi menjadi satu baris unik berbasis ID Utama agar tidak tampil ganda); mode **`BM`** dan **`RF`** menyaring terapis per divisi masing-masing.
     - **Bilahan Layanan (*Dual-Segment Bar*) & Status Sibuk:** Setiap transaksi `ot_pos_trans_master` dirender sesuai rentang `start_time` hingga `adjusted_end_time` menjadi 2 segmen: segmen utama berisi nama tamu, kamar (`Rm`), lencana **`REQ`**, serta daftar nama layanan **`BJ` & `BA`** (`produk_jasa_nama` dari `ot_pos_trans_detail`), diikuti segmen **Ekor Jeda Istirahat (+RF/+BM)**. Tersedia pula garis penanda waktu berjalan, ringkasan jumlah terapis **`sibuk`** di tiap header jam, dan sinkronisasi **Auto-Refresh (60 dtk)**.
   - **Tab 3 — `Flow Kemarin`:** Menampilkan alur pembagian tamu hari kemarin (WIB) beserta sub-tab `Flow BM (TB)` & `Flow RF (TR)` untuk evaluasi rotasi giliran.
   - **Header Tabel Beku (*Freeze Header 2D*):** Seluruh tabel grid pada Tab 1 (`Hari Ini Per Tamu`), Tab 2 (`Hari Ini Per Jam` Gantt Timeline), dan Tab 3 (`Flow Kemarin`) membekukan baris header di bagian atas layar saat digulir ke bawah sekaligus menjaga kolom `Terapis` menempel di kiri saat digulir ke samping.
3. **Kolom `No. Urut`, Kolom `Jadwal`, Pengurutan Berjenjang & Warna Pastel:**
   - Pada Tab 1 & Tab 3, kolom `Group` disembunyikan, kolom `Slot` diganti menjadi **`No. Urut`**, dan kolom baru **`Jadwal`** ditempatkan tepat sebelum kolom **`Absen`**.
   - **Kolom `Jadwal`:** Mengambil data dari `hrd_jadwal_harian` (memprioritaskan `hrd_jadwal_harian.jmasuk`), `hrd_master_shift` (`namashift`), `hrd_presensi_cuti`, dan `hrd_presensi_ijin` melalui ID kanonis terapis (**terapis Dual Kompetensi mewarisi jadwal, cuti/ijin, dan absen dari ID Utama `primary_kodekaryawan`**):
     - Menampilkan nama shift & jam masuk (`jmasuk`), status **`OFF`**, **`Cuti`**, **`Ijin`**, atau **`No Jadwal`**.
     - Jika tidak ada catatan `hrd_jadwal_harian` namun terapis memiliki tap **`Absen`**, sistem menghitung **`≈ HH:mm`** untuk mengelompokkannya ke grup jam masuk shift terdekat secara otomatis.
   - **Aturan Pengurutan & Pewarnaan:** Baris diurutkan berjenjang berdasarkan kategori status jadwal/hadir (**`sort_bucket`**), lalu **`effective_jmasuk` (ASC)**, kemudian **`No. Urut`** sesuai `status_slot` harian (**`ATAS (1 → N)`** atau **`BAWAH (N → 1)`**), serta tie-breaker **`fp_in` ASC (Opsi T1)** apabila nomor urut sama. Pewarnaan pastel lembut membedakan setiap kelompok jam masuk pada Mode Terang maupun Mode Gelap (*Zen Dark Mode*).
   - Kolom **`Absen`** menampilkan status kehadiran biometrik harian (`Hadir HH:mm`, `Plg HH:mm`, atau `OFF`).
4. **Kartu Tamu (`Guest 1` – `Guest 5`), Sorotan Lintas Kompetensi (Opsi W1), Jeda `end_time`, & Pengaturan Buffer:**
   - Transaksi dari `ot_pos_trans_master` (seluruh status: **`STARTED`**, **`PAID`**, dll.) diisi berurutan dari `start_time` paling awal ke **`Guest 1` s/d `Guest 5`**, menampilkan jam layanan, nama tamu, ruangan (`Rm`), status, serta lencana **`REQ`** (`byrequest = 'Y'`).
   - **Sorotan Dual Kompetensi (Opsi W1):** Jika terapis Dual Kompetensi melayani tamu dari divisi pasangannya (misal tamu `RF` muncul di tab `BM` atau sebaliknya), kartu tamu ditandai **garis tepi putus-putus Indigo** disertai lencana tipe jasa (`BM` / `RF`).
   - **Penambahan Jeda pada `end_time` (`pos_tr_flow_settings`):** Jam selesai yang ditampilkan (`adjusted_end_time`) otomatis menambahkan **`+30 menit` (`RF`)** atau **`+60 menit` (`BM`)** untuk seluruh status transaksi (**`STARTED` maupun `PAID`**), dengan gaya huruf **tebal dan ukuran font diperbesar** agar mudah dipindai. Jam selesai asli dan detail item layanan **`BJ` / `BA`** (`produk_jasa_nama`) dapat dilihat pada tooltip maupun saat mengklik kotak tamu / tombol **`+N lagi`** untuk membuka **Modal Daftar Lengkap Tamu Terapis**.
   - **Tombol Pengaturan Buffer (Khusus Role 5, 8, 14, & 20):** Membuka modal **Pengaturan** untuk mengubah angka tambahan menit `RF` dan `BM` secara langsung ke tabel `pos_tr_flow_settings` tanpa perubahan kode program. **Role 14** terkunci khusus untuk outlet miliknya (beserta opsi reset ke pengaturan Global), sedangkan **Role 5, 8, & 20** dapat mengatur nilai per cabang maupun **Default Global (`ALL`)**.

---

### D. Daftar Booking Tamu (`POS > Daftar Booking`)
> [!NOTE]
> Menu **Daftar Booking Tamu** (`/pos/booking`) dapat diakses oleh **Role 19 (Resepsionis Cabang)** untuk pengelolaan penuh, serta **Role 5, 6, 8, 11, 13, 14, 15, 16, dan 20** dalam mode baca-saja (*read-only*). Role 6, 11, 14, 15, dan 19 terkunci ketat pada cabang tugasnya (`kode_outlet`).

1. **Pencatatan & Penugasan Terapis Multi-Tamu:**
   - Resepsionis cabang (**Role 19**) dapat mencatat reservasi baru, menyetujui permintaan *pre-confirmation* dari *Zen Members App*, mengubah data tamu, menugaskan atau mengganti terapis per tamu (**Assign Terapis**), serta memperbarui status kedatangan (**Konfirmasi**, **Tamu Datang**, **Selesai**, **Tidak Hadir**, atau **Batalkan**).
2. **Pengingat Kedatangan via WhatsApp Outlet (`Reminder WA`):**
   - Pada booking berstatus **Terkonfirmasi (`CONFIRMED`)**, klik **Reminder WA** untuk mengirim pengingat ke pemesan utama melalui nomor **WhatsApp Outlet** (tanpa fallback Fonnte pusat dan **tidak pernah mencantumkan nama/kode terapis**).
   - Tersedia 3 preset pesan yang dapat diedit (**1 Jam Lagi**, **15 Menit Lagi**, dan **Follow-up Keterlambatan**) beserta jeda anti-spam 15 menit.
3. **Pembatalan Booking & Pengiriman Pesan Pembatalan WhatsApp Otomatis:**
   - Klik tombol **Batalkan** pada kartu booking untuk membuka modal **Konfirmasi Pembatalan Booking**.
   - Sistem langsung memeriksa status koneksi **WhatsApp Outlet** cabang dan nomor WhatsApp pemesan utama:
     - Jika WhatsApp Outlet berstatus `CONNECTED` dan nomor WA pemesan tersedia, opsi **"Kirim pesan pembatalan ke WhatsApp tamu"** aktif secara bawaan (*checked*) lengkap dengan pilihan 3 template cepat (**Umum**, **Terlambat / Tanpa Konfirmasi**, dan **Permintaan Tamu**) serta editor pratinjau pesan (maks. 2000 karakter, tanpa nama/kode terapis).
     - Jika WhatsApp Outlet belum terhubung atau nomor WA pemesan kosong, sistem menampilkan pemberitahuan informatif dan **tetap mengizinkan proses pembatalan booking** tanpa memblokir operasional resepsionis.
   - Saat tombol **Ya, Batalkan Booking** ditekan, sistem terlebih dahulu memperbarui status booking menjadi `CANCELLED`, lalu segera mengirim pesan pembatalan melalui **WhatsApp Outlet Bridge** (`send-booking-confirmation` mode `CANCELLATION`) secara non-blocking.
   - Booking yang berhasil mengirimkan notifikasi pembatalan menampilkan badge **`WA Batal Terkirim`** beserta jam pengiriman pada kartu booking, dan seluruh pengiriman tercatat ke riwayat log serta ruang chat CRM cabang.

---

### E. Master Menu POS (`POS > Master Menu`)
> [!NOTE]
> Menu **Master Menu POS** (`/pos/master-menu`) dapat diakses ketat (`strictRoles`) oleh **Role 5, 6, 8, 10, & 18** (`Role 6 & 10` terkunci pada cabangnya sendiri).

1. **Pemetaan Katalog POS Cabang ke Web Services**:
   - Menampilkan katalog menu **`BA` & `BJ`** dari tabel `public.ot_master_menu` (menu retail `BP` tidak ditampilkan pada halaman ini). Staf berwenang dapat menautkan setiap menu cabang ke layanan global `web_services` serta mengatur status aktif/nonaktif.
2. **Kolom & Info Komisi Terapis (Baca-Saja)**:
   - Tabel daftar menu dan dialog ubah tautan menampilkan kolom **Komisi** dalam mode **baca-saja (*read-only*)** sesuai data sumber dari POS / `SyncAgent`:
     - **`{X}%`** (lencana hijau Zen Matcha) untuk komisi persentase.
     - **`Rp {nominal}`** (lencana biru) untuk komisi nominal tetap.
     - **`0% (Tanpa Komisi)`** (lencana abu-abu netral) apabila menu tidak memiliki komisi.

### F. Email Laporan Outlet (`POS Dashboard > Email Laporan Outlet`)
> [!NOTE]
> Menu **Email Laporan Outlet** (`/pos-dashboard/outlet-report-emails`) terkunci ketat (`strictRoles` + RLS PostgreSQL) **hanya untuk Role 8 (`SUPERUSER`) dan Role 13 (`Supervisor / Direksi`)**.

1. **Fungsi Utama**:
   - Mengelola daftar penerima email otomatis **Laporan Harian POS Per Outlet (H-1)** pada tabel `public.automation_outlet_email_recipients` yang dikirim oleh **n8n** setiap hari pukul **07:07 WIB** (terpisah penuh dari tabel `master_email` moderasi testimoni agar staf cabang tidak menerima notifikasi testimoni).
2. **Fitur Pengelolaan**:
   - **Filter Cepat**: Pilih cabang aktif (`SEMUA OUTLET` atau 1 cabang), status (`Aktif` / `Nonaktif`), tipe penerima (`TO` / `CC` / `BCC`), dan pencarian nama/email/jabatan.
   - **Saklar Aktif Instan**: Geser saklar pada kolom **Aktif** untuk menyalakan atau mematikan pengiriman laporan cabang ke alamat email tertentu tanpa menghapus data.
   - **Tambah / Ubah / Hapus**: Klik **Tambah Penerima** untuk mendaftarkan email baru (satu alamat email unik per cabang, dapat terdaftar di banyak cabang berbeda).

---

## 10. Keuangan & Akuntansi (Finance & Cash/Bank)

Menu **Keuangan & Akuntansi** kini dikelompokkan berdasarkan alur hutang dan piutang agar pengelolaan keuangan cabang lebih terstruktur:
- **Sub-grup `Pembayaran (AP)`**: `Pembayaran Hutang Supplier`, `Pelunasan STO`, `Laporan Umur Hutang (AP)`, dan `Laporan Faktur Pembelian`.
- **Sub-grup `Penerimaan (AR)`**: `Penyelesaian STO`, `Laporan Piutang STO`, dan `Pelunasan Customer`.
- **Menu Utama `Keuangan & Akuntansi`**: `Daftar Rekening & Kas`, `Transaksi Kas & Bank`, `Master Categori Transaksi`, dan `Laporan Arus Kas`.

### A. Transaksi Kas Masuk & Kas Keluar
1. Buka menu **Keuangan & Akuntansi > Transaksi Kas & Bank**.
2. Pilih rekening sumber/tujuan (misal: Kas Kecil Outlet, Bank BCA, dll.).
3. Pilih tipe transaksi: **Kas Masuk (IN)** atau **Kas Keluar (OUT)**.
4. Pilih kategori transaksi yang sesuai (dikelola melalui *Master Categori Transaksi* khusus Role 5 & 8).
5. Masukkan nominal uang dan keterangan transaksi.
6. Klik **Simpan**. Saldo rekening buku kas/bank otomatis terbarui seketika.

---

### B. Pelunasan Hutang Pemasok & Pelunasan STO (`Pembayaran (AP)`)
1. Buka menu **Keuangan & Akuntansi > Pembayaran (AP) > Pembayaran Hutang Supplier** (untuk supplier eksternal) atau **Pelunasan STO** (untuk hutang STO antar-cabang; dropdown **Select Outlet** kini menampilkan `name_outlet` lengkap termasuk gudang pusat `can_sto = true`).
2. Pilih **Pemasok (Supplier)** atau **Outlet** yang akan dibayarkan.
3. Sistem memuat seluruh faktur yang belum lunas (*Unpaid Invoices*).
4. Centang faktur yang dilunasi, masukkan potongan/diskon (bila ada), dan pilih rekening pembayaran.
5. Klik **Konfirmasi Pembayaran**. Status PO/faktur terkait otomatis berubah menjadi `PAID`.

---

### C. Penyelesaian Pembayaran STO (`Penerimaan (AR)`)
1. Buka menu **Keuangan & Akuntansi > Penerimaan (AR) > Penyelesaian STO**.
2. Halaman ini memuat daftar klaim dana transfer barang yang dikirimkan ke outlet lain dengan status `WAITING CLAIM`.
3. Klik **Konfirmasi Penerimaan Dana**, pilih rekening deposit penerima, dan verifikasi nominal.
4. Klik **Konfirmasi**. Status transaksi tuntas (*COMPLETED*) dan saldo kas/bank bertambah.

---

### D. Pelunasan Piutang Customer (`Keuangan & Akuntansi > Penerimaan (AR) > Pelunasan Customer`)
> [!IMPORTANT]
> Menu ini **dikunci murni hanya untuk Role 6 (Admin Outlet)** pada cabangnya sendiri (`kode_outlet`).
1. Buka menu **Keuangan & Akuntansi > Penerimaan (AR) > Pelunasan Customer**.
2. Halaman menampilkan daftar **Faktur Penjualan Customer (`cst_invoices`)** yang berstatus **`UNPAID`** serta tab riwayat faktur yang sudah **`PAID`**.
3. Klik **Konfirmasi Pelunasan** pada faktur yang telah dibayar oleh customer.
4. Pada dialog konfirmasi:
   - Pilih **Masuk ke Kas/Bank** (`master_financial_accounts` milik cabang Anda).
   - Tentukan **Tanggal Diterima** dan tambahkan **Catatan** (misal: nomor bukti transfer bank) bila perlu.
5. Klik **Konfirmasi Pelunasan**. Sistem mengeksekusi RPC `confirm_cst_payment_receipt` secara atomik:
   - Mengubah status Faktur Penjualan dan Pesanan Penjualan terkait menjadi **`PAID`**.
   - Menyimpan bukti penerimaan ke `cst_payments_in`.
   - Mencatat transaksi kas masuk (`IN`) ke `finance_general_transactions` sehingga saldo kas/bank bertambah otomatis dan langsung muncul di **Laporan Arus Kas**.

---

## 11. Laporan & Rekapitulasi (Reports)

Seluruh laporan dilengkapi filter fleksibel rentang tanggal, pemilihan cabang, metrik ringkasan kartu, serta tombol **Ekspor CSV** untuk pengolahan lebih lanjut di Microsoft Excel:

1. **Laporan Selisih Stock Opname (`Inventaris & Stok > Laporan Selisih Opname`)**:
   - Memantau rincian audit selisih perhitungan fisik stok terhadap catatan sistem beserta estimasi dampak finansial (nilai selisih rupiah).
   - **Filter Nomor Batch Dokumen Opname**: Dilengkapi dropdown dinamis untuk memfilter data berdasarkan nomor batch opname spesifik (`document_number`) atau menampilkan seluruh batch.
   - **Filter Hanya yang Berselisih**: Saklar cepat untuk menyaring hanya barang yang mengalami perbedaan stok (selisih $\neq 0$).
   - **Format Cetak Dokumen A4 Resmi (4 Kolom Tanda Tangan)**:
     - Klik tombol **Cetak Laporan** untuk mencetak dokumen selisih berstandar audit format kertas A4.
     - Di bagian paling bawah halaman terakhir, sistem otomatis mencetak 4 kolom tanda tangan pertanggungjawaban:
       1. **Kolom 1 (Dibuat Oleh)**: Otomatis mencantumkan nama lengkap petugas opname dari data profil pengguna (`users_profile.full_name`).
       2. **Kolom 2 (Pemeriksa / Verifikator 1)**: Garis tanda tangan kosong `(...................)`.
       3. **Kolom 3 (Pemeriksa / Verifikator 2)**: Garis tanda tangan kosong `(...................)`.
       4. **Kolom 4 (Disetujui / Manager Cabang)**: Garis tanda tangan kosong `(...................)`.
2. **Laporan Nilai Stok (`Inventaris & Stok > Laporan Nilai Stok`)**:
   - Menghitung total valuasi aset gudang per cabang berdasarkan saldo kuantitas stok (*Qty on Hand*, mendukung tampilan presisi hingga **3 desimal**), harga beli, dan harga jual.
   - **Akses Role 14 (Manager Cabang)**: Role 14 dapat membuka laporan ini dengan data yang otomatis difilter dan terkunci pada `kode_outlet` cabangnya sendiri.
   - **Pemberlakuan Privasi Harga Antar-Cabang**: Pada item yang diperoleh dari transfer logistik (STO) cabang lain, kolom *Harga Beli* otomatis disamakan dengan *Harga Jual* untuk melindungi kerahasiaan harga modal holding/cabang asal.
3. **Laporan Kuantitas Stok (`Inventaris & Stok > Laporan Kuantitas Stok`)**:
   - Memantau saldo fisik barang secara murni (tanpa nominal rupiah, tampilan presisi hingga **3 desimal**) untuk kebutuhan cek fisik cepat di rak gudang. Submenu ini disembunyikan dari **Role 14**.
4. **Kartu Stok (`Inventaris & Stok > Kartu Stok`)**:
   - Melacak mutasi masuk, keluar, saldo berjalan (presisi hingga **3 desimal**), dan audit rekonsiliasi anomali untuk **1 item barang** sejak saldo awal maupun pada rentang tanggal tertentu (untuk **Role 5, 6, 7, 8, 13, 14**; Role 6, 7, 14 terkunci pada outlet sendiri), termasuk tampilan **No. STO & Outlet Tujuan** pada mutasi produksi. Dilengkapi pratinjau cetak default **A5 Landscape** dan **Ekspor CSV**.
5. **Laporan Pemakaian Internal (`Inventaris & Stok > Laporan Pemakaian Internal`)**:
   - Merekap seluruh barang yang dipakai untuk operasional, total biaya pengeluaran, perincian kategori pemakaian, dan staf penanggung jawab.
6. **Laporan Retur Internal (`Inventaris & Stok > Laporan Retur Internal`)**:
   - Memantau nilai barang yang dikembalikan ke gudang beserta persentase kondisi barang (Baik vs Rusak).
7. **Laporan STO Lengkap (`Transfer Stok (STO)`)**:
   - **Laporan Request Barang (`Penerimaan > Laporan Request Barang`)**: Laporan komprehensif 2-tab yang memantau **Ringkasan Dokumen Request** dan **Detail Item: Request vs Realisasi STO**, lengkap dengan tombol **Cetak** A4 sesuai tab aktif.
   - **Laporan Item Order STO 2 Sisi**:
     - `Penerimaan > Laporan Item Order STO`: Menampilkan rincian item order STO di mana cabang Anda bertindak sebagai **Outlet Penerima** (`to_outlet`).
     - `Pengiriman > Laporan Item Order STO`: Menampilkan rincian item order STO di mana cabang Anda bertindak sebagai **Outlet Pengirim** (`from_outlet`).
   - **Laporan Order STO, Penerimaan STO, Daftar Item Penerimaan STO, & STO Dalam Transit**: Seluruhnya dilengkapi tombol **Cetak** pratinjau A4 resmi (`printReportA4`) dan **Ekspor CSV**. Khusus **Laporan Order STO**, rentang tanggal bawaan saat halaman dibuka adalah **7 hari terakhir** beserta tombol filter instan **Minggu Ini**, **Bulan Ini**, dan **Tahun Ini**. Status penerima ditampilkan dengan warna pembeda semantik (status **`Ditolak` / `REJECTED`** ditandai warna peringatan/merah agar langsung terlihat).
   - **Ringkasan Laporan STO (`Transfer Stok (STO) > Ringkasan Laporan STO`)**: Rekapitulasi volume dan nilai transfer per dokumen antar-cabang dengan filter default **7 hari terakhir** + tombol cepat **Minggu Ini / Bulan Ini / Tahun Ini**, indikator badge & sorotan baris warna peringatan untuk dokumen berstatus **`Ditolak` (`REJECTED`)**, tombol **Foto (N)** perbandingan Pengirim vs Penerima, **Cetak (A4)**, dan **Ekspor CSV**. Role **5, 8, 13** dapat memfilter semua outlet; Role **6, 10, 14** terkunci pada cabang sendiri; **Role 18 diblokir ketat**.
   - **Ringkasan Items STO (`Transfer Stok (STO) > Ringkasan Items STO`)**: Rincian detail per item barang (SKU, Qty, Harga Satuan, Subtotal) untuk seluruh transfer stok masuk & keluar dengan filter identik (default **7 hari terakhir** + **Minggu Ini / Bulan Ini / Tahun Ini**), badge warna peringatan untuk item berstatus **`Ditolak` (`REJECTED`)**, **Cetak (A4)**, dan **Ekspor CSV** (tanpa kolom aksi). Hak akses sama persis dengan *Ringkasan Laporan STO* (Role **5, 6, 8, 10, 13, 14**; Role 18 diblokir ketat).
8. **Laporan Pengadaan & Keuangan dengan Pratinjau Cetak A4 & Akses Role 14**:
   - **Pratinjau Cetak A4 Terpadu (`Cetak`)**: Tersedia pada **Laporan Pesanan (PO)**, **Laporan Penerimaan Supplier (GR)**, **Laporan PO Tertunda**, **Kinerja Pemasok**, **Laporan Faktur Pembelian** (kolom Outlet kini menampilkan `name_outlet`), dan **Laporan Umur Hutang (AP)**.
   - **Akses Role 14 (Manager Cabang)**: Role 14 dapat membuka 13 menu laporan lintas modul (**Kinerja Pemasok**, **Laporan Pesanan (PO)**, **Laporan Penerimaan Supplier**, **Laporan Item Order STO [Penerimaan & Pengiriman]**, **Laporan Penerimaan STO**, **Daftar Item Penerimaan STO**, **Ringkasan Laporan STO**, **Laporan Biaya & Hasil Produksi**, **Laporan Umur Hutang (AP)**, **Laporan Faktur Pembelian**, **Laporan Piutang STO**, dan **Laporan Arus Kas**) dengan data yang **selalu terkunci pada `kode_outlet` cabangnya sendiri**.
9. **Laporan Biaya & Hasil Produksi (`Produksi > Laporan Biaya & Hasil`)**:
   - Evaluasi efisiensi racikan, persentase rendemen hasil (*yield percentage*), varians biaya produksi, serta kolom **Ref. STO** (No. STO & Outlet Tujuan) lengkap dengan pencarian STO dan ekspor CSV.
10. **Laporan Penjualan & Pengiriman B2B Customer (`Jual Customer`)**:
   - **Hak Akses Laporan**: **Role 6 & Role 7** terkunci pada data cabangnya sendiri (`kode_outlet`), sedangkan **Role 5, Role 8, & Role 13** dapat membuka data untuk **semua outlet** atau memilih outlet tertentu.
   - **Lap. Pengiriman Barang (`Jual Customer > Lap. Pengiriman Barang`)**:
     - Menyajikan rincian item pengiriman barang kepada customer dengan filter **Rentang Tanggal** dan kotak pencarian **Nama Customer (`master_customer.name`)**.
     - **Hanya menampilkan Kuantitas (Qty)** barang pesan vs barang dikirim beserta satuan (tanpa informasi harga). Dilengkapi tombol **Cetak (A4)** dan **Ekspor CSV**.
   - **Lap. Penjualan (`Jual Customer > Lap. Penjualan`)**:
     - Menyajikan rekapitulasi **Pesanan Penjualan** lengkap dengan filter **Rentang Tanggal**, **Status** (termasuk status **`PAID`**), dan pencarian **Nama Customer (`master_customer.name`)**.
     - Dilengkapi tombol aksi langsung di setiap baris untuk **Cetak Ulang Surat Jalan (A5)** dan **Cetak Ulang Faktur Penjualan (A5)**, serta tombol **Cetak (A4)** dan **Ekspor CSV**.

---

## 12. Tanya Jawab & Kendala Umum (Troubleshooting)

**1. Muncul pesan "Sesi telah berakhir" atau "Failed to load session"**
- Muat ulang (*refresh*) halaman peramban web Anda (tekan **F5** atau **Ctrl + F5**). Jika masih berlanjut, lakukan Logout dan masuk kembali.

**2. Gagal menyimpan karena "Jumlah melebihi pesanan" (Over-receiving)**
- Periksa kembali fisik barang dan PO. Sistem melarang penerimaan melebihi kuantitas yang tertera pada dokumen pesanan pembelian resmi.

**3. Data outlet lain tidak terlihat di layar saya**
- Sistem menerapkan pembatasan keamanan ketat berbasis peran (*Row-Level Security*). Staf cabang hanya dapat melihat data inventaris dan transaksi milik cabangnya sendiri. Akses lintas seluruh cabang hanya dimiliki oleh akun Holding dan Superuser.

**4. Kategori pemakaian tidak bisa dihapus**
- Sesuai standar audit perusahaan, data kategori pemakaian dilindungi kebijakan *No-Delete*. Anda dapat menonaktifkannya dengan menggeser tombol alih status ke **Nonaktif** agar tidak muncul pada formulir pemakaian baru.

**5. Ulasan tamu yang baru dikirim member belum muncul di website**
- Setiap ulasan baru otomatis berstatus `Menunggu Moderasi` (`published = false`) demi menjaga kualitas dan etika konten. Buka menu **Web Data > User Testimoni**, periksa ulasan tersebut, lalu geser saklar **Tayang di Web** ke posisi aktif agar tampil di website statis.

**6. Layanan spa tertentu tidak muncul di cabang saya pada website**
- Buka menu **Master Data > Info Outlet** menggunakan akun Admin Cabang. Pada bagian **Layanan Tersedia di Outlet Ini**, centang layanan yang disediakan cabang Anda lalu klik Simpan. Layanan tersebut akan otomatis terdaftar sebagai cabang yang menyediakan layanan di website.

**7. Notifikasi Push tidak muncul atau tombol "Aktifkan" tidak tersedia di iPhone/iPad**
- Pada perangkat iPhone/iPad (iOS 16.4+), notifikasi Web Push hanya bekerja setelah WHMS dipasang ke **Layar Utama (*Add to Home Screen*)** melalui browser Safari dan dibuka dari ikon tersebut. Di PC atau Android, pastikan izin notifikasi situs pada Chrome/Edge tidak diblokir dan tidak memakai jendela *Incognito / Tamu*.

**8. Kartu Stok menampilkan peringatan "Terdeteksi Anomali Selisih"**
- Peringatan ini berarti total kalkulasi maju seluruh mutasi (GR, STO, Produksi, Pemakaian, Retur, Penyusutan, Penjualan Customer, dan Stock Opname) berbeda dari angka `qty_on_hand` di sistem. Periksa baris yang ditandai lencana merah **`Anomali Opname`** pada tabel Kartu Stok atau laporkan hasil **Ekspor CSV** tersebut ke tim Finance / IT Holding untuk pemeriksaan lebih lanjut.

**9. Tombol "Tambah Masa Kadaluarsa" tidak muncul atau GC Compliment (1–3 Bulan) tidak terlihat di tampilan awal `POS > GC List`**
- **Tombol Tambah Masa Kadaluarsa:** Hanya muncul bagi **Role 5, 8, dan 13** pada GC yang masih **Aktif**, **Belum Dipakai**, **belum pernah diperpanjang** (`1x Only`), dan **sudah kadaluarsa 1 hingga 30 hari** berdasarkan `buy_at + 120 hari` terhadap tanggal hari ini di timezone perangkat pengguna. GC yang masih berlaku maupun yang sudah melewati masa kadaluarsa lebih dari 30 hari otomatis diblokir oleh sistem.
- **GC Compliment Masa Berlaku 1–3 Bulan:** Karena kasir *ZenSystem Desktop* memvalidasi batas 120 hari dari `buy_at`, sistem menyelaraskan `buy_at` menjadi `expired_date - 120 hari` (mundur 30–90 hari dari tanggal aktivasi) sambil menyimpan tanggal aktivasi asli di `original_buy_at`. Oleh sebab itu, gunakan kotak **Cari Kode GC** (*Pencarian Global*) pada `POS > GC List` untuk mencarinya, atau pantau langsung di daftar `POS > Generate GC Compliment` (yang diurutkan berdasarkan waktu pembuatan).

**10. Terapis Dual Kompetensi tampil `No Jadwal` / tidak muncul payroll di ID keduanya, atau ingin mengubah tambahan menit `end_time` (`+RF` / `+BM`) di `POS > Therapist Flow`**
- **`No Jadwal` / Payroll Kosong pada ID Kedua:** Sistem jadwal harian, cuti/ijin, absensi biometrik, dan payroll HRD tercatat hanya pada **1 ID Utama**. Apabila terapis memiliki dua `kodekaryawan` (`TB` dan `TR`) dan belum ditautkan, ID alias tidak otomatis membaca jadwal maupun payroll tersebut. Buka menu **`HRD > Info Karyawan`**, pilih **Tautkan ID Utama** pada baris ID kedua, lalu pilih ID Utama terapis yang bersangkutan. Setelah ditautkan (`BM+RF`), kolom `Jadwal`, `Absen`, dan rekap payroll pada `Buat Evaluasi TR` akan tersinkronisasi otomatis.
- **Mengubah Durasi Jeda Istirahat (`+30m RF` / `+60m BM`):** Pengguna dengan **Role 5, 8, 14, atau 20** dapat langsung mengklik tombol **Pengaturan** pada halaman `POS > Therapist Flow` untuk menyesuaikan durasi tambahan menit jasa `RF` maupun `BM` yang tersimpan di tabel `pos_tr_flow_settings`. **Role 14** terkunci khusus untuk outlet tugasnya (serta dapat mereset nilai outlet ke aturan Global), sedangkan **Role 5, 8, dan 20** dapat mengatur per outlet maupun nilai **Default Global (`ALL`)**.

---

## 13. Layanan Bantuan & Dukungan IT

Apabila Anda mengalami kendala teknis atau membutuhkan bantuan terkait hak akses akun, silakan hubungi tim IT Administrator:
* **Email Dukungan IT**: `support@zenfamilyspa.id` / `borist@nababancloud.net`
* **WhatsApp Dukungan IT**: `+6282188800071`
* **Portal Sistem**: Tim IT & DevOps Zen Family Spa & Reflexology
