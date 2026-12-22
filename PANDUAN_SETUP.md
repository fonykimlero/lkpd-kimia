# KimIero Mini-LMS — Panduan Setup

## Struktur Folder

```
kimiero-lkpd/
├── index.html                  ← Login + Dashboard siswa
├── modul-1-konsep.html         ← Pertemuan 1: Konsep Reaksi Dinamis
├── modul-2-kc-kp.html          ← Pertemuan 2: Tetapan Kc & Kp
├── modul-3-chatelier.html      ← Pertemuan 3: Asas Le Chatelier
├── modul-4-aplikasi.html       ← Pertemuan 4: Aplikasi Dunia Nyata
├── modul-5-evaluasi.html       ← Pertemuan 5: Evaluasi & Refleksi
├── assets/
│   ├── shared.js               ← Auth + Progress + Auto-submit logic
│   └── logo-smanja.jpg         ← (Anda sediakan sendiri)
└── apps-script/
    └── submit-progress.gs      ← Google Apps Script untuk auto-submit nilai
```

## Cara Pakai (Siswa)

1. Buka `index.html` di browser
2. Login dengan: Nama Lengkap, Kelas, No. Absen, NIS
3. Dashboard menampilkan 5 modul + progress
4. Klik "Mulai Modul" → kerjakan LKPD
5. Setelah selesai, klik "Selesai & Kembali" → skor terkirim ke spreadsheet guru (kalau configured)
6. Modul berikutnya ter-unlock secara sequential

## Setup Auto-Submit Nilai ke Spreadsheet (untuk Guru)

### 1. Buat Google Spreadsheet
- Buka https://sheets.new
- Beri nama: "Nilai LKPD KimIero"

### 2. Buka Apps Script Editor
- Di spreadsheet: menu **Ekstensi → Apps Script**
- Tab baru terbuka

### 3. Paste kode Apps Script
- Hapus kode default `function myFunction() {}`
- Buka file `apps-script/submit-progress.gs` dari folder ini
- Copy semua isinya, paste ke Apps Script editor
- Klik ikon disket (Save)

### 4. Deploy sebagai Web App
- Klik **Deploy → New deployment**
- Klik roda gigi → pilih **Web app**
- Set:
  - **Execute as**: Me (akun email guru Anda)
  - **Who has access**: Anyone
- Klik **Deploy**
- Authorize saat diminta: klik akun Anda → **Advanced** → **Go to project (unsafe)** → **Allow**

### 5. Copy Web App URL
- Setelah deploy berhasil, akan muncul URL seperti:
  ```
  https://script.google.com/macros/s/AKfycbxxxx.../exec
  ```
- Klik **Copy URL**

### 6. Paste URL ke LKPD
- Buka file `assets/shared.js` di text editor (Notepad++, VS Code, dll)
- Cari baris:
  ```javascript
  const GOOGLE_SCRIPT_URL = "";  // <-- PASTE URL DI SINI
  ```
- Paste URL Anda di antara tanda kutip:
  ```javascript
  const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxxxx.../exec";
  ```
- Simpan file

### 7. Distribusi ke Siswa
- Zip folder `kimiero-lkpd/` 
- Distribusi via Google Classroom / WA / email
- Siswa extract, buka `index.html`

### 8. Test
- Login sebagai siswa test
- Buka modul mana saja, klik "Selesai & Kembali"
- Cek spreadsheet guru — seharusnya muncul baris baru dengan data siswa + skor
- Kolom: Timestamp, Nama, Kelas, No.Absen, NIS, Modul ID, Modul Nama, Skor PG, Skor Essay, Skor Total, Detail

## Cek Status Spreadsheet (Opsional)

Setelah deploy, kunjungi URL Web App langsung di browser:
- Akan tampil halaman status HTML menunjukkan 20 baris data terakhir
- Berguna untuk verifikasi cepat tanpa buka spreadsheet

## Troubleshooting

### Skor tidak masuk spreadsheet
1. Cek `GOOGLE_SCRIPT_URL` di `assets/shared.js` — pastikan URL benar dan tidak kosong
2. Cek browser console (F12) — lihat error saat klik "Selesai"
3. Cek Apps Script editor → **Executions** → lihat log error
4. Pastikan deployment: **Execute as: Me**, **Who has access: Anyone**
5. Jika error CORS di console: ini normal — pakai `mode: 'no-cors'`, POST tetap sampai walau response tidak terbaca

### Siswa lupa logout di device umum
- Hapus cache browser device tersebut, atau
- Buka `index.html` → klik tombol "Logout" di dashboard

### Ingin reset spreadsheet (hapus semua data)
- Buka Apps Script editor
- Pilih fungsi `resetSheet` dari dropdown
- Klik Run → authorize → semua data terhapus

## Catatan Teknis

- **Login system**: localStorage-based, no real authentication. NIS sebagai verifikasi identitas.
- **Auto-save progress**: setiap input siswa otomatis tersimpan ke localStorage per-modul.
- **Sequential unlock**: modul N baru bisa dibuka kalau modul N-1 sudah selesai.
- **Cross-device**: data progress tidak sync antar device (per-browser localStorage).
- **Privacy**: data siswa (Nama, NIS) hanya disimpan di localStorage perangkat siswa + spreadsheet guru (saat submit). Tidak ada pihak ketiga.

## Untuk Pengembangan Berikutnya

Kalau ingin tambah modul baru (mis. Laju Reaksi):
1. Copy salah satu file `modul-X-*.html` sebagai template
2. Edit konten sesuai materi baru
3. Tambah entry ke `MODULES` array di `assets/shared.js`:
   ```javascript
   { id: 'm6', code: 'modul-6-laju-reaksi.html', name: 'Laju Reaksi', icon: 'fa-gauge-high', color: 'green' }
   ```
4. Dashboard otomatis tampilkan modul baru

Folder `kimiero-lkpd/` siap di-zip dan didistribusi.
