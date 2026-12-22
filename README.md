# KimIero — LKPD Interaktif Kesetimbangan Kimia (Kelas XI)

Mini-LKS/LMS statis untuk pembelajaran Kimia SMA kelas XI: materi **Keseimbangan Kimia dan Pergeseran Kesetimbangan (Asas Le Chatelier)**, Kurikulum Merdeka.

Situs statis murni (HTML + Tailwind CDN) — bisa di-hosting di mana saja tanpa server: GitHub Pages, Vercel, Netlify.

## Fitur

- **5 modul berurutan** (terkunci satu per satu sampai modul sebelumnya selesai):
  1. Konsep Reaksi Dinamis
  2. Tetapan Kc & Kp
  3. Asas Le Chatelier
  4. Aplikasi di Dunia Nyata
  5. Evaluasi & Refleksi (kuis 10 soal + anti-cheat tab-switch detection)
- **Login siswa** (nama, kelas, absen, NIS) + progress tersimpan di localStorage per perangkat
- **Skor otomatis** (PG ter-koreksi langsung, essay dicek kata kunci) + badge pencapaian per modul + master badge
- **Submit nilai ke guru** via Google Apps Script → tercatat otomatis ke Google Spreadsheet
- Mode evaluasi: pemantauan pindah tab/aplikasi (counter + laporan ke guru), blok copy-paste di area kuis

## Struktur

```
index.html            → login + dashboard siswa
modul-1-konsep.html   → Modul 1
modul-2-kc-kp.html    → Modul 2
modul-3-chatelier.html→ Modul 3
modul-4-aplikasi.html → Modul 4
modul-5-evaluasi.html → Modul 5 (evaluasi + refleksi)
assets/shared.js      → arsip sumber shared code (JS sudah inline di tiap halaman)
apps-script/          → kode Google Apps Script untuk spreadsheet nilai guru
```

## Dokumentasi

- [PANDUAN_DEPLOY.md](PANDUAN_DEPLOY.md) — memasang online di GitHub Pages / Vercel
- [PANDUAN_SETUP.md](PANDUAN_SETUP.md) — setup auto-submit nilai ke Google Spreadsheet (Apps Script)
