# F3.1 — Fix Admin Update

F3.1 memperbaiki jalur update admin agar menggunakan POST, bukan GET.

## Kenapa
- `admin_list` tetap memakai GET untuk membaca data.
- `admin_update` sekarang memakai POST untuk mengubah data.
- F1 customer order dan F1 customer status tetap dipertahankan.

## GAS
Gunakan `gas/Code.gs` dari paket F3.1 pada project GAS F1/F3 yang sama.

Jangan buat project GAS baru.

Setelah mengganti Code.gs:
1. Save.
2. Deploy → Manage deployments.
3. Edit deployment Web App yang sekarang.
4. Pilih New version.
5. Deploy.
6. URL /exec tetap dipakai di website selama deployment yang sama diperbarui.

## Admin
Dashboard F3.1 menggunakan:
- GET `action=admin_list`
- POST JSON `action=admin_update`

## Test
1. Login dashboard.
2. Buka order `MD-INV-26003` (atau order yang ada).
3. Ubah Status / Payment Status / Public Note.
4. Simpan.
5. Buka Google Sheets `ORDERS` dan refresh.
6. Buka halaman Cek Status Customer dan masukkan Order ID yang sama.
7. Status publik harus ikut berubah.
