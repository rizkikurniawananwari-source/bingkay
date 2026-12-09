# AGENT.md — Blueprint Aplikasi "Bingkay AR" (Platform Kartu Ucapan AR untuk Umum)

Dokumen ini menjadi panduan utama pengembangan aplikasi web **Bingkay AR** — platform penjualan **Kartu Ucapan Augmented Reality (AR)** khusus ucapan & kado untuk masyarakat umum (tanpa produk undangan acara), terintegrasi dengan Payment Gateway **Mayar**.

---

## 1. Visi Produk & Target Pengguna

### Fokus Produk: Murni Kartu Ucapan & Kado AR (Tanpa Undangan)
Produk berfokus pada pengiriman ucapan emosional, doa, dan pelengkap kado/hampers untuk umum:
- **Kartu Ucapan Ulang Tahun & Kejutan** (animasi kue/lilin/konfeti 3D + pesan suara pengirim)
- **Kartu Selamat Wisuda & Pencapaian** (animasi topi toga 3D + bingkai foto wisudawan)
- **Kartu Terima Kasih, Kado & Hampers** (bunga 3D pop-up untuk buket, parcel, dan pengiriman paket toko)
- **Kartu Ucapan Hari Raya** (Lebaran, Natal, Tahun Baru dengan lentera 3D & doa hangat)
- **Kartu Kelahiran & Doa Lekas Sembuh** (kartu ucapan hangat untuk keluarga dan sahabat)

### Payment Gateway: Mayar (`mayar.id`)
Seluruh transaksi menggunakan **Mayar**:
- Mendukung **QRIS, Virtual Account (BCA, BRI, BNI, Mandiri), E-Wallet (OVO, DANA, ShopeePay), dan Kartu Kredit** dalam satu halaman checkout Mayar.
- Setiap template kartu ucapan terhubung ke **Mayar Payment Link** (atau API Invoice Mayar pada fase backend).

---

## 2. Arsitektur File Tahap Awal (Static Bootstrap Prototype)

1. **`/index.html` (1 File HTML Bootstrap 5):**
   - Landing page komunikatif untuk jualan Kartu Ucapan AR bagi pembeli umum.
   - Dilengkapi simulasi Kartu Ucapan AR interaktif di browser, filter katalog momen ucapan, paket harga transparan, FAQ, serta modal simulasi **Checkout Mayar**.
2. **`/public/customer-panel.html` (Panel Pelanggan Statis Bootstrap 5):**
   - Dashboard mandiri untuk pembeli melihat daftar kartu ucapan yang dibeli, status pembayaran Mayar, edit teks ucapan & musik latar, unduh Kartu QR untuk ditempel di kado/hampers, serta tombol Bagikan ke WhatsApp.
3. **`/public/admin-panel.html` (Panel Admin Statis Bootstrap 5):**
   - Dashboard pemilik toko untuk memantau omzet Mayar, pesanan masuk, mengelola katalog kartu ucapan & tautan Mayar per desain, serta pengaturan toko.

---

## 3. Struktur 2 Dashboard Panel (Statis)

### A. Customer Panel (`/customer-panel.html`)
- **Ringkasan Kartu Saya:** Total kartu ucapan dimiliki, kartu aktif siap bagikan, dan jumlah kartu dibuka penerima.
- **Daftar Kartu Ucapan Saya:** Tabel kartu dengan status Mayar (`Lunas via QRIS Mayar`, `Menunggu Bayar Mayar`), link unik, dan aksi cepat (`Edit Ucapan`, `QR & Share`).
- **Editor Ucapan Mandiri:** Ubah nama penerima, isi doa/ucapan, dan pilihan musik latar dengan preview langsung.

### B. Admin Panel (`/admin-panel.html`)
- **Ringkasan Toko & Pesanan Mayar:** Omzet masuk via Mayar, total kartu terjual, daftar invoice Mayar, dan tombol aktivasi/salin link AR.
- **Katalog Kartu Ucapan & Link Mayar:** Tabel desain kartu ucapan beserta tautan checkout Mayar masing-masing produk dan modal tambah produk baru.
- **Pengaturan Mayar & Toko:** Form statis URL profil Mayar, endpoint webhook (untuk tahap lanjutan), dan nomor WhatsApp bantuan pembeli.
