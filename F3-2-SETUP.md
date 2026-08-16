# F3.2 — Admin Update Robust POST

F3.2 mempertahankan F1 customer order JSON POST, tetapi mengubah **admin_update** menjadi form-urlencoded POST.

## GAS
Di project GAS yang sama:
1. Replace `Code.gs` dengan `gas/Code.gs` dari F3.2.
2. Simpan.
3. Deploy → Manage deployments → Edit deployment yang dipakai website → New version → Deploy.
4. Tetap gunakan URL `/exec` yang sama (atau update config jika memang membuat deployment baru).

## Dashboard
Gunakan `admin/dashboard.html` dari F3.2.

## Test
1. Login dashboard.
2. Edit satu order.
3. Ubah Status + Payment Status.
4. Simpan.
5. Cek Google Sheets.
6. Cek halaman customer status.

## Kenapa F3.2
F1 memakai JSON POST dan sudah terbukti bekerja. Untuk admin_update, F3.2 memakai body form-urlencoded agar request update lebih sederhana dan tidak menggunakan custom Content-Type.
