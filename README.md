# Malang Digital — Final Static Website

Ini adalah implementasi final berdasarkan masterplan yang disepakati.

## Struktur utama
- `/index.html` — Homepage
- `/undangan.html` — Landing page Undangan Digital
- `/undangan/portfolio.html` — Portfolio Undangan
- `/undangan/template.html?slug=aurora-garden` — Detail Template
- `/undangan/harga.html` — Katalog & Harga Undangan
- `/website.html` — Landing page Website
- `/website/portfolio.html` — Portfolio Website
- `/website/project.html?slug=ruang-forma` — Detail Project
- `/website/harga.html` — Katalog & Harga Website
- `/cara-pemesanan.html` — Cara Pemesanan
- `/tentang.html` — Tentang Kami
- `/order/undangan.html` — Form Order Undangan
- `/order/website.html` — Form Order Website
- `/order-success.html` — Success order
- `/cek-status.html` — Cek Status Pesanan
- `/admin/` — area admin (siapkan sesuai kebutuhan internal)

## Live Demo Undangan
Pada `assets/js/data.js`, isi `demoUrl` setiap template dengan URL GitHub Pages demo undangan asli milikmu.

Contoh:
`demoUrl:'https://namabrand.github.io/aurora-garden/'`

Live Demo hanya membuka undangan asli; tidak ada editor mandiri.

## Google Apps Script
1. Buat Google Sheet.
2. Buat sheet bernama `ORDERS` (GAS juga dapat membuatnya otomatis).
3. Buat project Apps Script dan masukkan `gas/Code.gs`.
4. Deploy sebagai Web App.
5. Set access sesuai kebutuhan publik form/status (misalnya Anyone with the link bila cocok dengan kebijakanmu).
6. Salin URL Web App ke:
   - `assets/js/app.js` sebagai `GAS_ENDPOINT` untuk submit order.
   - `assets/js/status.js` sebagai `GAS` untuk cek status.

## Catatan
- Harga website pada UI ditampilkan sebagai "Sesuai penawaran" karena harga final website custom perlu mengikuti rate bisnis yang kamu tetapkan. Ganti `websitePackages` di `assets/js/data.js` bila angka final sudah siap.
- Placeholder demo template harus diganti dengan URL GitHub Pages asli.
- Form order saat ini aman digunakan sebagai front-end intake; payment tetap manual via transfer/QRIS sesuai masterplan.
- Sebelum production, tambahkan validasi server-side, rate limiting, spam protection, dan pembatasan data publik dari GAS.


## Local testing
The site is built to work when `malang-digital-final` is opened as its own Live Server workspace OR when it is served as a subfolder.
If you use VS Code, you may open the `malang-digital-final` folder directly and start Live Server from `index.html`.
