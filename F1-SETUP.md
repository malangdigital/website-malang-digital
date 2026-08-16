# F1 — Form Order → Google Apps Script → Google Sheets

## 1. Buat spreadsheet
Buat Google Spreadsheet, lalu buat/biarkan sheet bernama `ORDERS`.
Kode GAS akan membuat header otomatis jika sheet masih kosong.

## 2. Pasang GAS
Buka Extensions → Apps Script.
Ganti isi `Code.gs` dengan file `gas/Code.gs`.

## 3. Deploy sebagai Web App
Deploy → New deployment → Web app.
- Execute as: Me
- Who has access: Anyone
Salin URL `/exec` hasil deployment.

Google Apps Script web apps memanggil `doPost` untuk request POST dan `doGet` untuk request GET; ContentService dapat mengembalikan JSON. (Lihat dokumentasi Google Apps Script Content Service dan Web Apps.)

## 4. Masukkan URL
Buka:
`assets/js/config.js`

Isi:
`GAS_URL: 'https://script.google.com/macros/s/XXXX/exec'`

## 5. Tes Form
Buka:
`order/undangan.html`
atau
`order/website.html`

Submit form. GAS akan membuat:
- MD-INV-YY001 untuk Undangan
- MD-WEB-YY001 untuk Website

dan menyimpan order ke sheet `ORDERS`.

## 6. Tes Status
Buka:
`cek-status.html`

Masukkan Order ID yang dibuat.
Setelah `GAS_URL` terisi, halaman akan mengambil data publik dari GAS.

## Catatan
- Field `Notes Internal` dan data internal lain tidak dikirim lewat endpoint GET.
- Untuk produksi, jangan taruh rahasia/API key di JavaScript frontend.
- Saat pertama kali deploy, lakukan satu order percobaan dan cek baris spreadsheet sebelum menerima order nyata.
