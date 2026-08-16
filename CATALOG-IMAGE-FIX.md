# V4 — Perbaikan gambar katalog

Perubahan utama:
- URL gambar upload Google Drive sekarang memakai Drive thumbnail (`/thumbnail?id=...&sz=w1600`).
- Katalog lama yang sudah memiliki `Drive File ID` otomatis mendapat URL thumbnail baru saat dibaca API; tidak perlu mengedit Sheet manual.
- Upload katalog baru juga menyimpan URL thumbnail.
- `config.js` dimuat sebelum `app.js` pada halaman portfolio.

Setelah mengganti `gas/Code.gs`, deploy Web App sebagai versi baru. Tidak perlu mengubah data di sheet CATALOG secara manual.
