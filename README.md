# bingkay

Kartu ucapan AR

## Bingkay AR

Prototype terdiri dari:
- `index.html` — landing page, katalog, editor ucapan, dan demo World Tracking (SLAM).
- `public/customer-panel.html` — panel pelanggan.
- `public/admin-panel.html` — panel admin.
- `public/assets/css/` dan `public/assets/js/` — stylesheet dan interaksi untuk tiap halaman.

Demo kartu mendukung semua delapan format katalog: Interactive Gift (konfeti), Songs For You (vinyl dan polaroid), Couple Receipt (struk), Memory Map (timeline), Sorry Note (kelopak), Birthday Gift (kue dan lilin), Graduation (toga), serta Festive (lentera dan bunga). Tombol Demo membuka tab baru langsung ke format terpilih. Di sana, ubah nama atau pesan dan mulai AR untuk melihat kartu dan objek 3D yang sesuai.

## Menjalankan

1. `npm install`
2. `npm run dev`



Prototype ini memuat chunk binary melalui jsDelivr CDN; untuk deployment produksi sebaiknya pin versi yang sudah diuji dan host salinan paket yang sesuai lisensi di origin sendiri.

## Batasan demo AR saat ini

- AR memerlukan browser/perangkat mobile yang didukung, HTTPS, izin kamera, WebGL, dan jaringan untuk memuat engine.
- Kartu ditempatkan sekitar 1,6 m di depan posisi kamera awal; belum ada UI tap-to-place atau deteksi plane eksplisit.
- Tampilan kamera mempertahankan seluruh bidang pandang dengan letterboxing jika rasio kamera dan panel berbeda.
- `trackingStatus` dari XR Controller ditampilkan sebagai status tracking. Hasil stabilitas bergantung pada cahaya, tekstur lingkungan, perangkat, dan browser.
- Tidak ada image target, VPS, Maps, atau hand tracking.
- UI pembayaran Mayar dan order tetap simulasi front-end; data lintas halaman memakai `localStorage` pada browser/origin yang sama.
- Panel admin belum memiliki autentikasi server. Jangan gunakan untuk data pelanggan sungguhan.

## Troubleshooting

- Jika kamera ditolak, izinkan akses kamera untuk situs.
- World Tracking memakai kamera belakang dan hanya berjalan pada perangkat mobile/headset yang didukung.
- Untuk melihat kartu, arahkan kamera ke lingkungan dengan tekstur/fitur visual dan gerakkan HP perlahan.

## Demo SLAM mobil

- Dari demo utama, buka AR BYD atau AR Wuling untuk memuat model kendaraan ke ruang nyata melalui World Tracking.
- Model GLB dimuat dari https://media.nganten.id/GLB/; demo membutuhkan HTTPS, izin kamera, perangkat mobile yang mendukung SLAM, dan koneksi internet.
- Engine 8th Wall dan modul SLAM dimuat dari jsDelivr sesuai halaman undangan mobil Nganten.

## Deploy gratis ke GitHub Pages

Setiap push ke branch `main` akan membangun Vite dan menerbitkan `dist/` melalui GitHub Actions. Setelah workflow pertama selesai, URL project site adalah `https://rizkikurniawananwari-source.github.io/bingkay/`.

Pada repository GitHub, buka **Settings → Pages** dan pilih **GitHub Actions** sebagai source. GitHub Pages tersedia gratis jika repository publik. Halaman, panel, dan demo AR dipublikasikan secara publik.
