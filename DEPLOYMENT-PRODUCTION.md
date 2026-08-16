# Malang Digital — Production Deployment

## 1. Google Apps Script
1. Open the Google Spreadsheet yang akan menjadi database.
2. Extensions → Apps Script → replace `Code.gs` dengan `gas/Code.gs` dari paket ini.
3. Project Settings → Script Properties → tambah `ADMIN_KEY` dengan secret yang kuat dan unik.
4. Deploy → New deployment → Web app.
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Copy URL `/exec` ke `assets/js/config.js` pada `GAS_URL`.
6. Setelah perubahan Code.gs, buat **new deployment/version** atau update deployment yang dipakai production.

## 2. Struktur Sheet
`ORDERS` dibuat/ditambah otomatis. Kolom lama tetap dipertahankan, lalu kolom tambahan untuk brand, mempelai, tanggal acara, dan URL referensi ditambahkan otomatis.

`CATALOG` juga dibuat otomatis saat endpoint katalog dipanggil. Kolomnya dipakai untuk katalog Undangan dan Website.

## 3. CMS Katalog
Buka `admin/dashboard.html`, login dengan `ADMIN_KEY`, lalu tab **Katalog**.

Fitur:
- tambah katalog
- edit katalog
- nonaktifkan/aktifkan katalog
- hapus katalog
- upload gambar JPG/PNG/WEBP ke Google Drive
- URL gambar manual sebagai alternatif
- live/demo URL
- kategori, theme, slug, deskripsi, urutan
- impor katalog lama dari `assets/js/data.js`

Upload gambar pertama akan membuat folder Drive **Malang Digital Catalog** otomatis. Folder dan file dibuat dapat diakses melalui link agar gambar dapat dipakai website publik.

## 4. Flow yang dipertahankan
Customer → Form Order → GAS → Google Sheets tetap sama.
Customer → Cek Status → GAS → status publik tetap sama.
Admin → Dashboard → GAS → Google Sheets tetap sama, tetapi update admin sekarang POST.
Katalog publik tetap menggunakan halaman yang sama dan memakai fallback `data.js` ketika GAS belum tersedia.

## 5. Catatan keamanan
- Admin key tidak dikirim melalui URL oleh dashboard.
- Update order dan operasi CMS memakai POST.
- Data customer publik dibatasi pada field yang memang diperlukan untuk status.
- Output status dan katalog di-escape sebelum dimasukkan ke HTML.
- ID order dibuat di bawah Script Lock agar tidak bentrok ketika dua order masuk bersamaan.
- Public catalog hanya mengeluarkan item aktif.

## 6. Urutan deployment yang disarankan
1. Set `ADMIN_KEY`.
2. Deploy GAS.
3. Isi `GAS_URL`.
4. Buka dashboard dan login.
5. Tab Katalog → **Impor Katalog Lama**.
6. Edit/upload gambar katalog yang ingin dipublikasikan.
7. Tes satu order Undangan dan satu Website.
8. Tes update status + Public Note dari dashboard.
9. Tes `cek-status.html` menggunakan Order ID hasil test.
10. Deploy seluruh folder ke hosting static.
