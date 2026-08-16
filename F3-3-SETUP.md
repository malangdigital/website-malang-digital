# F3.3 — Admin Update via GET

Perubahan hanya pada Admin Dashboard:
- `admin_update` sekarang dikirim sebagai GET.
- `admin_list` tetap GET.
- Customer order/F1 tetap POST.
- GAS tidak perlu diubah lagi selama `doGet()` memiliki handler `admin_update`.

## Cara pakai
1. Gunakan folder project F3.3 ini.
2. Buka `admin/dashboard.html` lewat Live Server.
3. Pastikan `assets/js/config.js` masih menunjuk ke URL GAS yang sama.
4. Login admin.
5. Edit order.
6. Ubah Status / Payment Status / Public Note.
7. Simpan.
8. Cek Google Sheets.
