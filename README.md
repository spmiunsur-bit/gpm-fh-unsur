# Situs GPM Fakultas Hukum Universitas Suryakancana

Situs statis satu halaman (`index.html`) dengan fitur Login Admin. Perubahan dari admin disimpan oleh
fungsi `netlify/functions/cms.mjs` ke Netlify Blobs.

## Isi paket

| File | Fungsi |
|---|---|
| `index.html` | Seluruh situs (beranda, SPMI, Siklus PPEPP, dan seterusnya) |
| `netlify.toml` | Pengaturan Netlify: folder publikasi, lokasi fungsi, header |
| `netlify/functions/cms.mjs` | Backend admin: login dan simpan/ambil konten |
| `package.json` | Daftar dependensi fungsi (`@netlify/blobs`) |
| `.gitignore` | File yang tidak ikut ke GitHub |

Struktur folder harus tetap seperti ini. Jangan memindahkan `cms.mjs` keluar dari `netlify/functions/`.

## A. Unggah ke GitHub

### Cara 1: lewat browser (tanpa instal apa pun)
1. Masuk ke https://github.com lalu klik **New repository**.
2. Isi nama, misalnya `gpm-fh-unsur`. Pilih **Public** atau **Private**. Jangan centang "Add a README". Klik **Create repository**.
3. Di halaman repo kosong, klik **uploading an existing file**.
4. Ekstrak ZIP di komputer Anda. Buka foldernya, pilih **semua isinya** (`index.html`, `netlify.toml`, `package.json`, `.gitignore`, `README.md`, dan folder `netlify`), lalu seret ke halaman GitHub. Menyeret folder `netlify` akan menjaga struktur `netlify/functions/cms.mjs`.
5. Tunggu semua file terunggah, tulis pesan commit (mis. "Versi awal"), lalu klik **Commit changes**.
6. Pastikan di repo terlihat folder `netlify/functions/` berisi `cms.mjs`.

### Cara 2: lewat Git (terminal)
```bash
cd gpm-fh-unsur-deploy
git init
git add .
git commit -m "Versi awal"
git branch -M main
git remote add origin https://github.com/USERNAME/gpm-fh-unsur.git
git push -u origin main
```
Ganti `USERNAME` dengan nama akun GitHub Anda.

## B. Deploy di Netlify

1. Masuk ke https://app.netlify.com (boleh login dengan akun GitHub).
2. Klik **Add new project**, lalu **Import an existing project**, lalu **GitHub**. Izinkan Netlify mengakses repo, kemudian pilih repo `gpm-fh-unsur`.
3. Pada pengaturan build: **Build command** dikosongkan, **Publish directory** diisi `.` (titik). Isian ini sebenarnya sudah dibaca otomatis dari `netlify.toml`.
4. Klik **Deploy**. Setelah selesai (sekitar 1 menit), Anda mendapat alamat seperti `https://nama-acak.netlify.app`.
5. Ganti alamat di **Project configuration, Domain management, Options, Edit project name** (mis. `gpm-fh-unsur.netlify.app`).

Deploy lewat seret-dan-lepas folder (Netlify Drop) **tidak disarankan**, karena fungsi backend admin tidak ikut terpasang.

## C. Pengecekan setelah deploy

1. Buka alamat situs, lalu menu **SPMI, Siklus PPEPP**. Pastikan tabel tampil dan link bukti terbuka di tab baru.
2. Buka `https://ALAMAT-SITUS/.netlify/functions/cms`. Hasil yang benar saat belum ada perubahan: `{"empty":true}`.
   Jika muncul 404, folder `netlify/functions` belum terunggah dengan benar (lihat langkah A.4).
3. Klik **Login Admin**, masuk dengan username dan password admin Anda, lalu ubah satu teks. Pesan yang benar: **"✓ Tersimpan di hosting"**. Pesan "Tersimpan di browser ini (mode lokal)" berarti fungsi backend tidak terjangkau.
4. Muat ulang halaman dari perangkat lain. Perubahan harus tetap terlihat.

## D. Login admin

Login hosting memakai hash yang sama dengan yang tertanam di `index.html`, jadi username dan password lama tetap berlaku.
Untuk mengganti kredensial, buat hash baru:
```bash
printf '%s' 'USERNAME:PASSWORD' | sha256sum
```
Lalu isi variabel lingkungan **`ADMIN_HASH`** di Netlify (**Project configuration, Environment variables**) dan deploy ulang.
Untuk konsistensi, ganti juga nilai `HASH` di `index.html` (dipakai sebagai cadangan saat fungsi tidak terjangkau).

## E. Memperbarui situs

1. Ubah `index.html` (atau unggah versi baru) di GitHub, lalu commit.
2. Netlify otomatis deploy ulang.
3. Konten yang disimpan lewat panel admin disimpan terpisah di Netlify Blobs dan **menimpa** isi `index.html`. Jika Anda mengganti halaman (mis. Siklus PPEPP) lewat `index.html` tetapi hasilnya tidak berubah, buka panel admin, pilih dokumen tersebut, lalu klik **Reset**.

## F. Domain sendiri (opsional)

**Domain management, Add a domain**, lalu ikuti petunjuk DNS dari Netlify. Sertifikat HTTPS dibuat otomatis.

## G. Alternatif: GitHub Pages

Bisa dipakai untuk menampilkan situs saja (**Settings, Pages, Deploy from a branch, main, / (root)**), tetapi
**fitur admin tidak akan menyimpan ke hosting** karena GitHub Pages tidak menjalankan fungsi backend (hanya mode lokal di browser masing-masing). Untuk fitur admin, gunakan Netlify.

## Catatan

- Ukuran permintaan simpan dibatasi sekitar 6 MB oleh Netlify Functions. Hindari menempel gambar yang sangat besar di panel admin.
- File `index.html` berukuran sekitar 1,1 MB dan sudah memuat dokumen Kebijakan, Manual, Standar, dan Siklus PPEPP.
