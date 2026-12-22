# Panduan Deploy KimIero — GitHub Pages & Vercel

Panduan ini untuk memasang LKPD online supaya siswa mengaksesnya lewat link (semester Januari), tidak lagi lewat file zip.

**Prasyarat:** satu akun GitHub gratis (daftar di [github.com](https://github.com) — butuh email saja, ±2 menit).

---

## Rekomendasi singkat

| | GitHub Pages | Vercel |
|---|---|---|
| Biaya | Gratis | Gratis |
| Kesulitan | ★☆☆ Paling mudah (upload drag & drop) | ★★☆ Perlu repo GitHub dulu |
| URL hasil | `https://username.github.io/kimiero-lkpd/` | `https://kimiero-lkpd.vercel.app` |
| Repo | Harus **publik** (kode terlihat siapa pun) | Boleh **private** (kode tersembunyi) |
| Update LKPD | Upload ulang file, auto-deploy | Push/repo update, auto-deploy |

**Saran:** mulai dengan **GitHub Pages** (paling cepat, 10 menit selesai). Kalau nanti mau repo private / URL lebih rapi, aktifkan Vercel di atas repo GitHub yang sama — kodenya tidak perlu diubah sama sekali.

---

## Opsi A — GitHub Pages (10 menit, tanpa install apa pun)

### Langkah 1: Buat repositori
1. Login ke [github.com](https://github.com).
2. Klik tombol **`+`** di kanan atas → **New repository**.
3. Isi:
   - **Repository name**: `kimiero-lkpd`
   - **Visibility**: `Public` (wajib untuk Pages di akun gratis)
   - Jangan centang "Add a README".
4. Klik **Create repository**.

### Langkah 2: Upload semua file (drag & drop)
1. Di halaman repositori yang baru dibuat, klik link **"uploading an existing file"**.
2. Buka folder `kimiero-lkpd` di komputer, **drag SEMUA isi folder** (index.html, modul-1 sampai modul-5, folder `apps-script`, `PANDUAN_SETUP.md`, dll.) ke area upload browser.
   - ⚠️ Yang di-drag adalah **isi folder**, bukan foldernya — supaya `index.html` berada di posisi paling atas repositori.
3. Tunggu upload selesai → klik **Commit changes**.

> File `.nojekyll` dan `.gitignore` yang ada di folder ini ikut di-upload (file titik bisa disembunyikan di file manager — aktifkan "show hidden files", atau tidak apa-apa jika terlewat, hanya `.nojekyll` yang penting).

### Langkah 3: Aktifkan GitHub Pages
1. Di repositori, buka **Settings** → menu kiri **Pages**.
2. Bagian **Build and deployment** → Source: **Deploy from a branch**.
3. Branch: pilih **`main`** (atau `master`), folder: **`/ (root)`** → klik **Save**.
4. Tunggu 1–3 menit, refresh halaman. Akan muncul:
   `Your site is live at https://USERNAME.github.io/kimiero-lkpd/`
5. Buka link itu → LKPD tampil. Selesai! 🎉

### Cara update LKPD nanti
Buka repositori → buka file yang mau diubah (bisa edit langsung di GitHub) atau upload ulang file versi baru dengan nama sama → **Commit changes**. Situs otomatis ter-update 1–2 menit kemudian.

---

## Opsi B — Vercel (URL lebih rapi, repo boleh private)

### Langkah 1: Repo GitHub dulu
Kerjakan Opsi A langkah 1–2 (repo + upload). Untuk Vercel, repo boleh `Private` kalau akun GitHub Anda mendukung; kalau opsi private tidak ada, pakai Public juga tidak mengganggu Vercel.

> Lewat Git (opsional, untuk yang terbiasa): setelah folder ini di-`git init` dan di-commit, cukup jalankan:
> ```
> git remote add origin https://github.com/USERNAME/kimiero-lkpd.git
> git push -u origin main
> ```

### Langkah 2: Import ke Vercel
1. Buka [vercel.com](https://vercel.com) → **Sign Up** → pilih **Continue with GitHub** (pakai akun GitHub yang tadi).
2. Klik **Add New... → Project**.
3. Di daftar repositori, cari `kimiero-lkpd` → klik **Import**.
4. Biarkan semua pengaturan default (**Framework Preset: Other** — ini situs statis, tidak perlu konfigurasi apa pun) → klik **Deploy**.
5. Tunggu ±30 detik → dapat URL seperti:
   `https://kimiero-lkpd.vercel.app`
6. Buka link → LKPD tampil. Selesai! 🎉

### Cara update
Ubah file di GitHub (atau push dari komputer) → Vercel otomatis deploy versi baru dalam ±1 menit.

---

## Checklist sebelum semester Januari

- [ ] Buka URL hasil deploy dari **HP dan laptop** — cek login, dashboard, 1 modul penuh, dan modul 5.
- [ ] Cek submit nilai masuk ke **Google Spreadsheet** guru (isi modul dengan akun uji, lihat sheet).
- [ ] Catat link final dan bagikan ke siswa (mis. via WA/group kelas).
- [ ] Ingat: **jawaban kuis tertanam di halaman (view-source bisa melihatnya)** — ini sifat pemeriksaan otomatis sisi-klien. Sudah diantisipasi dengan deteksi pindah tab + soal essay HOTS. Untuk ujian sumatif berbobot besar, sebaiknya tetap ditambah pengawasan guru.
- [ ] Internet diperlukan saat siswa mengakses (Tailwind, MathJax, FontAwesome dimuat dari CDN) — sama seperti sebelumnya.

## Catatan teknis

- Semua link antar-halaman **relatif**, jadi aman di kedua host — termasuk sub-path GitHub Pages (`/kimiero-lkpd/`).
- Submit nilai memakai `fetch(..., {mode: 'no-cors'})` POST ke Apps Script — jalan dari domain mana pun tanpa konfigurasi CORS.
- File `assets/shared.js` adalah arsip sumber untuk rebuild; tidak dimuat oleh halaman (semua JS sudah inline).
- Kalau kebutuhan bertambah (login password siswa, progress lintas perangkat, rekap otomatis), migrasi ke **Supabase** (PostgreSQL + API gratis) hanya perlu mengganti fungsi `submitToSpreadsheet()` + alur login — struktur sekarang sudah menyiapkannya.
