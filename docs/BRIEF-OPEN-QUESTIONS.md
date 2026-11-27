# Daftar Pertanyaan Terbuka & Notulensi Briefing Dosen (UKMPPAI OSCE)

Dokumen ini mencatat hal-hal ambigu, perbedaan versi antara notulensi rapat dan dokumen referensi sebelumnya, serta keputusan konfigurasi sistem agar tidak mengasumsikan logika klinis atau operasional secara sepihak.

---

## 1. Durasi Stasiun: 10 Menit vs 11 Menit
* **Notulensi Dosen**:
  - Menyatakan secara eksplisit: 1 station = 10 menit (baca soal 1 menit, pengerjaan 9 menit).
* **Referensi Standar Lain (Brief PDF)**:
  - Menyebutkan kemungkinan waktu 11 menit (1 menit waktu berjalan/pindah antar stasiun + 1 menit membaca instruksi + 9 menit pengerjaan di dalam ruangan).
* **Solusi Implementasi**:
  - Seluruh parameter durasi disatukan di file konfigurasi tunggal [`js/exam-config.js`](file:///d:/Blueprint%20Project%20OSCEE/js/exam-config.js).
  - Default saat ini:
    - `readSeconds = 60` (1 menit)
    - `workSeconds = 540` (9 menit)
    - `moveSeconds = 0` (default 0; dapat diubah menjadi 60 jika fase pindah 1 menit telah diputuskan resmi oleh panitia).
  - Total waktu siklus per stasiun tetap tepat 10 menit (600 detik) sesuai notulensi dosen.

---

## 2. Interpretasi "Waktu Berjalan Sejak Peserta Mulai Berjalan Menuju Station"
* **Kutipan Notulensi**:
  - *"Waktu berjalan sejak peserta mulai berjalan menuju station, sebelum duduk di depan station."*
* **Ambiguitas**:
  - Apakah waktu bergerak di koridor merupakan bagian dari durasi membaca (60 detik), memotong waktu pengerjaan (9 menit), ataukah ada fase "pindah stasiun" terpisah selama 60 detik sebelum waktu membaca dimulai?
* **Keputusan Teknis**:
  - Jangan mengambil asumsi sepihak.
  - Sistem menyediakan variabel konfigurasi `moveSeconds: 0`. Saat ini avatar berpindah ke kursi tunggu/depan pintu stasiun berikutnya secara mulus, dan timer membaca (60 detik) dimulai saat peserta tiba. Jika nantinya panitia menghendaki fase berjalan memakan timer tersendiri, cukup aktifkan `moveSeconds: 60`.

---

## 3. Posisi Stasiun Istirahat: Station 5 vs Station 10
* **Data Dosen (Day 1)**:
  - Station 5 adalah **Stasiun Istirahat (Rest Station)** yang dilengkapi dengan musik relaksasi prosedural WebAudio, kontrol mute/unmute, dan durasi istirahat sama dengan stasiun lainnya (10 menit).
  - Station 10 adalah **Stasiun Apotek Pelayanan** yang berfokus pada resep dengan interaksi obat, konfirmasi ke apoteker/dokter, dan dilengkapi dengan 3 buku referensi elektronik (E-Book).
* **Catatan Sejarah**:
  - Pada arsitektur prototipe lama, Station 10 pernah difungsikan sebagai stasiun istirahat tanpa soal. Untuk paket Day 1, urutan stasiun disesuaikan dengan instruksi dosen (S5 istirahat, S10 apotek interaksi obat).

---

## 4. Ketersediaan Berkas E-Book Referensi
* **Regulasi Hak Cipta**:
  - Farmakope Indonesia VI, MIMS Petunjuk Konsultasi, dan Stockley's Drug Interactions adalah karya cipta terbitan resmi yang tidak boleh didistribusikan secara ilegal ke dalam repositori kode publik.
* **Solusi Sistem**:
  - Komponen viewer e-book ([`js/ebook-viewer.js`](file:///d:/Blueprint%20Project%20OSCEE/js/ebook-viewer.js)) membaca berkas dari direktori `assets/ebooks/`.
  - Jika berkas belum diunggah secara lokal oleh tim dosen farmasi, sistem menampilkan kartu placeholder interaktif yang elegan dan informatif dengan rincian judul, pengarang, dan deskripsi buku.
