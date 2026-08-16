# F3 — Admin Dashboard

F3 dibuat BERDASARKAN project F1. Jangan mengganti GAS dengan file dari F2.

## 1. Gunakan Code.gs dari F3
File `gas/Code.gs` mempertahankan:
- doPost() untuk Form Order
- doGet(orderId) untuk Customer Status
dan menambahkan:
- doGet(action=admin_list)
- doGet(action=admin_update)

## 2. Buat Admin Key di Google Apps Script
Di Apps Script:
Project Settings → Script Properties → Add script property

Name:
ADMIN_KEY

Value:
buat sendiri, misalnya kata sandi panjang yang sulit ditebak.

Jangan taruh Admin Key di source code.

## 3. Deploy ulang Web App
Deploy → Manage deployments → Edit → Deploy.
Gunakan URL /exec yang sama bila memungkinkan.

## 4. Pastikan assets/js/config.js tetap berisi URL GAS F1 kamu
Contoh:
window.MD_CONFIG = { GAS_URL: 'https://script.google.com/macros/s/XXXXX/exec' };

## 5. Buka
`admin/dashboard.html`

Masukkan Admin Key.

Dashboard akan membaca order dari sheet ORDERS dan memungkinkan:
- melihat semua order
- mencari/filter
- mengubah Status
- mengubah Payment Status
- menulis Public Note

## 6. Keamanan
F3 menggunakan Admin Key yang disimpan di Script Properties, bukan di frontend. Namun karena ini masih endpoint web app yang dapat diakses publik, untuk production tingkat lanjut sebaiknya tambahkan autentikasi Google account / domain atau backend auth yang lebih kuat.
