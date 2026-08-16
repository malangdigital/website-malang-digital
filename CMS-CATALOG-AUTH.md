# Fix CMS Katalog — Google Drive Authorization

Masalah yang muncul (`You do not have permission to call DriveApp.createFolder`) bukan berasal dari tombol CMS. Backend sudah sampai ke fungsi upload, tetapi deployment Apps Script belum mendapatkan scope Google Drive.

## Wajib dilakukan sekali

1. Buka project Google Apps Script yang menjadi backend Malang Digital.
2. Upload/ganti `Code.gs` dari folder `gas/` pada ZIP ini.
3. Tambahkan/ganti `appsscript.json` dari folder `gas/`. Jika editor menampilkan `Show "appsscript.json" manifest file in editor`, aktifkan opsi tersebut terlebih dahulu.
4. Di editor Apps Script, pilih fungsi `setupCatalogStorage` pada dropdown fungsi.
5. Klik **Run**.
6. Google akan meminta izin Google Drive. Lanjutkan dan pilih akun pemilik project, kemudian **Allow**.
7. Pastikan fungsi selesai tanpa error dan mengembalikan nama folder `Malang Digital Catalog`.
8. Deploy ulang Web App: **Deploy → Manage deployments → Edit → New version → Deploy**. Pastikan **Execute as: Me** dan akses sesuai kebutuhan website.

Setelah itu buka dashboard dan coba **Katalog → + Tambah Katalog** lagi.

## Kenapa ini diperlukan?
CMS katalog menyimpan gambar upload ke Google Drive menggunakan `DriveApp`. Menambahkan `DriveApp` membuat script membutuhkan OAuth scope `https://www.googleapis.com/auth/drive`. Deployment lama tidak otomatis mendapatkan izin baru sampai pemilik script melakukan authorization.

## Catatan
Fungsi `setupCatalogStorage` hanya perlu dijalankan satu kali setelah scope Drive diberikan. Setelah folder dibuat dan ID-nya tersimpan di Script Properties, CMS akan memakai folder tersebut untuk upload, edit, dan penghapusan gambar katalog.
