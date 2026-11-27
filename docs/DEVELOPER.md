# Panduan Akses Developer & Pengujian

## 1. Alur Utama: Menjalankan Mode Demo (Rekomendasi)
Alur tercepat untuk pengembangan dan review:
1. Buka folder projek di VS Code.
2. Buka tab **Run and Debug** (`Ctrl+Shift+D`), pilih konfigurasi **"OSCE: Demo (data + akun otomatis)"**, lalu tekan **F5**.
   *(Atau jalankan `npm run demo` via terminal).*
3. Server otomatis menyala di `http://localhost:8080/blueprint.html` dan peramban akan terbuka otomatis.
4. Kredensial akun tercetak di Debug Console terminal dan tersimpan di `data/demo-credentials.txt`:
   - **Koordinator**: username `dev-koordinator` dengan password acak per eksekusi.
   - **Mahasiswa**: 20 akun (`DEV-001` s.d. `DEV-020`) dengan token acak masing-masing.

## 2. Opsi Lanjutan: Pembuatan Akun Asesor Manual (CLI Interaktif)
Skrip `create:assessor` membutuhkan terminal interaktif (TTY) untuk membaca password tersembunyi, sehingga tidak dapat dijalankan melalui tombol F5 di VS Code.

Jalankan perintah berikut di terminal:
```bash
npm run create:assessor -- --username nama_asesor --role koordinator
```
- Masukkan password saat diminta (minimal 12 karakter, input tersembunyi tanpa echo di terminal).
- Password disimpan dalam bentuk hash (bcrypt) di dalam store.

## 3. Seeder Tambahan Mahasiswa DEV
Untuk mengisi 20 mahasiswa DEV tanpa menyalakan server:
```bash
npm run seed:dev
```
Daftar NIM dan token sesi mahasiswa tersimpan di `data/dev_tokens.csv`.

## 4. Akses Pemeliharaan Developer (Link Khusus Maintenance)
Fitur akses maintenance via link khusus dirancang untuk kebutuhan peninjauan cepat, debugging, dan pemeliharaan di serverless deploy (seperti Vercel) tanpa memerlukan database eksternal.

### Format Tautan Akses Developer
```text
https://<domain>/blueprint.html#dev=<SECRET>&as=assessor
https://<domain>/blueprint.html#dev=<SECRET>&as=student
```

### Keamanan Tautan (Client & Server)
- **URL Fragment (`#dev=...`)**: Fragment **tidak pernah dikirim** ke server dalam HTTP request line, tidak dicatat pada log serverless Vercel, tidak terbawa di Referer header saat navigasi keluar, dan tidak dicache oleh CDN atau ServiceWorker.
- **Immediate Scrubbing**: Begitu halaman dimuat, peramban klien membaca secret lalu **segera menghapus** hash URL melalui `history.replaceState(null, "", window.location.pathname)` sebelum permintaan autentikasi selesai.
- **Session-Only Storage**: Token JWT disimpan di `sessionStorage` (bukan `localStorage`), dan otomatis terhapus saat tab ditutup.
- **Visual Indikator HUD**: Menampilkan banner visual mencolok *"MODE AKSES DEVELOPER (HANYA UNTUK PEMELIHARAAN) — AKSES TERCATAT"* yang memenuhi rasio kontras WCAG 2.2 AAA.
- **Isolasi Nilai**: Sesi developer mahasiswa (`DEV-001`) ditandai `isDev: true`, sehingga pengerjaan soal tidak mengotori rekap nilai sungguhan (`/api/scores.csv`).

### Cara Menghasilkan Secret Aman
Jalankan perintah berikut di terminal:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Konfigurasi Environment Variables
- `DEV_ACCESS_SECRET`: Wajib berupa string acak minimal 32 karakter. Jika tidak diset atau kosong, fitur akses developer **MATI TOTAL** (endpoint mengembalikan status 404 Not Found persis seperti rute yang tidak ada).
- `DEV_ACCESS_ALLOW_PRODUCTION`: Bernilai `true` atau `false` (default: `false`). Pada environment produksi (`NODE_ENV=production` atau `VERCEL_ENV=production`), akses developer hanya aktif jika variabel ini secara eksplisit diset `true`.

### Cara Rotasi dan Deaktivasi Akses
- **Mematikan seketika**: Hapus atau kosongkan variabel `DEV_ACCESS_SECRET`, atau set `DEV_ACCESS_ALLOW_PRODUCTION=false`.
- **Rotasi berkala**: Hasilkan secret acak baru dengan `crypto.randomBytes(32)`, lalu perbarui nilai `DEV_ACCESS_SECRET` di Dashboard hosting.

---

## 5. Deployment Vercel & Bootstrap Akun Asesor

### Keterbatasan MemoryStore di Lingkungan Serverless Vercel
Di Vercel Serverless Functions (`IS_VERCEL = true`), sistem runtime bersifat ephemeral (stateless):
1. Setiap instance serverless menggunakan `MemoryStore` lokal di memori proses.
2. Saat instance mengalami *cold-start*, restart, atau penskalaan horizontal, data di dalam memori akan kembali kosong.
3. Untuk penggunaan produksi jangka panjang dengan banyak peserta simultan, disarankan menghubungkan external store seperti Redis (Upstash) atau database relasional via `REDIS_URL` atau `DATABASE_URL`.

### Bootstrap Asesor Otomatis saat Cold-Start
Agar login normal form asesor (`/api/auth/login-assessor`) dapat langsung digunakan pada deployment Vercel tanpa perlu database eksternal:
1. Buat hash bcrypt untuk password asesor:
   ```bash
   node -e "console.log(require('bcryptjs').hashSync('PASSWORD_PILIHAN_ANDA', 10))"
   ```
2. Tambahkan variabel environment berikut di Dashboard Vercel (**Project Settings > Environment Variables**):
   - `BOOTSTRAP_ASSESSOR_USERNAME`: misal `asesor1`
   - `BOOTSTRAP_ASSESSOR_PASSWORD_HASH`: hash bcrypt dari langkah 1
   - `JWT_SECRET`: string acak minimal 32 karakter (PENTING: jika tidak diset, tiap instance serverless akan menghasilkan kunci acak sendiri, menyebabkan token pengguna ditolak saat berpindah instance).

### Rekomendasi Lingkungan di Vercel Dashboard
Untuk meminimalkan risiko keamanan:
- Pasang `DEV_ACCESS_SECRET` hanya pada target environment **Preview** (bukan **Production**).
- Jika terpaksa mengaktifkan di Production untuk pemeliharaan darurat, aktifkan sementara dengan `DEV_ACCESS_ALLOW_PRODUCTION=true`, dan segera nonaktifkan kembali setelah pemeliharaan selesai.

---

## 6. Troubleshooting Login Vercel

Jika login asesor di Vercel selalu gagal dengan notifikasi *"Username atau password asesor tidak valid"*, ikuti panduan diagnostik dan pemulihan berikut:

### Akar Penyebab
1. Direktori `data/` tidak ikut ter-deploy karena berada di `.gitignore`. Akun asesor lokal tidak ada di serverless.
2. Di Vercel, `STORE_DRIVER` dipaksa ke mode `memory`, sehingga data kembali kosong pada setiap *cold start*.
3. Akun asesor hanya dapat dibuat melalui `bootstrapAssessorIfConfigured()` yang membaca environment variable `BOOTSTRAP_ASSESSOR_USERNAME` dan `BOOTSTRAP_ASSESSOR_PASSWORD_HASH`.

### Solusi Praktis: Menggunakan Script Generator
Jalankan script generator otomatis yang sudah disediakan di projek:
```bash
npm run gen:vercel-env
```
*(Atau tentukan langsung via argumen CLI):*
```bash
npm run gen:vercel-env -- --username nama_asesor --password "PasswordKuatMinimal12Karakter!"
```
Script akan mencetak pasangan variabel environment yang siap disalin.

### Langkah demi Langkah di Dashboard Vercel
1. Buka **Vercel Dashboard** > Pilih Projek Anda > Tab **Settings** > Menu **Environment Variables**.
2. Masukkan masing-masing variabel berikut:
   - `BOOTSTRAP_ASSESSOR_USERNAME`: username asesor (huruf kecil).
   - `BOOTSTRAP_ASSESSOR_PASSWORD_HASH`: hash bcrypt cost 10 (contoh `$2a$10$...` atau `$2b$10$...`).
   - `JWT_SECRET`: kunci penandatanganan token acak minimal 32 karakter hex.
   - `DEV_ACCESS_SECRET`: token rahasia akses darurat developer minimal 32 karakter hex.
   - `DEV_ACCESS_ALLOW_PRODUCTION`: isi dengan `true` (jika ingin tautan developer aktif di production; segera hapus/matikan setelah pengujian selesai).
3. **Penting Mengenai Karakter Hash Bcrypt**:
   - Hash bcrypt mengandung simbol `$`. **Tempel apa adanya** di form Vercel Dashboard (jangan di-escape dengan `\`, jangan diberi tanda kutip ganda atau tunggal).
4. **Pilih Lingkungan (Environment)**:
   - Centang **Production** (dan **Preview** jika diperlukan), lalu klik **Save**.
5. **WAJIB Lakukan Redeploy**:
   - Perubahan Environment Variables pada Vercel **TIDAK** berlaku pada deployment lama secara otomatis.
   - Buka tab **Deployments** pada dashboard Vercel.
   - Klik tombol titik tiga (`...`) pada deployment paling atas (terbaru), lalu pilih **Redeploy**.
6. **Verifikasi Status Diagnostik Tanpa Kebocoran Rahasia**:
   - Buka endpoint pengujian aman di peramban:
     ```text
     https://<domain-anda>.vercel.app/api/health/auth-config
     ```
   - Pastikan seluruh indikator bernilai `true`:
     ```json
     {
       "isVercel": true,
       "bootstrapConfigured": true,
       "bootstrapHashLooksValid": true,
       "jwtSecretOk": true,
       "devAccessEnabled": true
     }
     ```
7. **Pengujian Login**:
   - **Login Form Asesor**: Buka `https://<domain-anda>.vercel.app/blueprint.html`, pilih tab **Asesor Penguji**, masukkan username (tidak case-sensitive) dan password teks asli (bukan hash).
   - **Tautan Maintenance Developer**: Jika butuh akses cepat tanpa login form:
     ```text
     https://<domain-anda>.vercel.app/blueprint.html#dev=<DEV_ACCESS_SECRET>&as=assessor
     ```
