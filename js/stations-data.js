// =========================================================================
// DATA 10 STATION STANDAR UKMPPAI OSCE APOTEKER (DAY 1 - FASE C/D)
// Berdasarkan Notulensi Dosen & Standar Ujian OSCE Farmasi
// Urutan Template Day 1: T9 (S1), T5 (S2), T6 (S3), T3 (S4), T10 (S5-Istirahat),
// T1 (S6), T8 (S7), T4 (S8), T3 (S9), T7 (S10-Apotek & 3 E-Book)
// =========================================================================

const DEFAULT_STATIONS = [
  {
    id: 1,
    code: "STATION 01",
    area: "Pelayanan Farmasi (Edukasi)",
    title: "Edukasi Pasien & Penggalian Informasi",
    type: "Komunikasi & Konseling",
    npcName: "Ibu Ratna (Pasien) & apt. Budi (Apoteker)",
    npcRole: "Pasien & Apoteker Pendamping",
    labObjectTitle: "Rekam Medis & Riwayat Pengobatan Pasien",
    doorShortInstruction: "GALI KELUHAN & RIWAYAT PENGOBATAN PASIEN. TANYAKAN INFORMASI KE APOTEKER PENDAMPING & TULISKAN PENJELASAN KASUS.",
    scenario: "Seorang pasien datang ke ruang konseling farmasi. Peserta bertugas menggali keluhan spesifik pasien, mengonfirmasi data ke apoteker pendamping, dan menuliskan penjelasan kasus klinis.",
    tasks: [
      "Tanyakan keluhan utama, alergi, dan riwayat obat langsung kepada pasien (informasi hanya muncul bila ditanyakan).",
      "Konfirmasikan data resep dan riwayat pengobatan sebelumnya kepada apoteker pendamping.",
      "Tuliskan analisis penjelasan kasus dan rencana edukasi pada lembar kerja digital."
    ],
    competencies: ["Komunikasi Efektif", "Penggalian Riwayat Pasien", "Edukasi & Konseling"],
    npcDialogs: [
      { q: "Apa keluhan utama yang Anda rasakan saat ini?", a: "Kepala saya sering pusing berputar dan tenggorokan terasa gatal batuk kering sejak 2 minggu terakhir." },
      { q: "Apakah Anda memiliki riwayat alergi obat atau makanan?", a: "Saya tidak ada alergi makanan, tapi pernah gatal-gatal setelah minum antibiotik amoksisilin waktu kecil." },
      { q: "Obat apa saja yang sedang rutin Anda konsumsi?", a: "Saya minum obat darah tinggi Kaptopril 25 mg dua kali sehari dan kemarin beli obat linu kalium diklofenak dari warung." },
      { q: "Konfirmasi ke Apoteker: Apakah ada catatan riwayat kepatuhan pasien?", a: "Pasien rutin menebus Kaptopril setiap bulan, namun tekanan darah terakhir masih 145/95 mmHg dan mengeluhkan batuk kering." }
    ],
    labData: "Data Pasien: Ny. Ratna (52 tahun, 58 kg). Tekanan Darah: 145/95 mmHg. Diagnosis: Hipertensi Stage 1. Terapi Berjalan: Kaptopril 25 mg 2x1 tab ac.",
    decisionQuestion: "Berdasarkan penggalian informasi dari pasien dan apoteker, apakah penjelasan kasus utama dan rekomendasi edukasi yang tepat?",
    aiPersona: "Ibu Ratna (52 tahun) dan Apoteker Budi yang kooperatif. Hanya menyampaikan rincian keluhan jika ditanya oleh mahasiswa.",
    variants: { needsVerification: true, templateId: "T9", day: 1 }
  },
  {
    id: 2,
    code: "STATION 02",
    area: "Pengelolaan Sediaan Farmasi",
    title: "Pemusnahan Obat Rusak & Kadaluwarsa",
    type: "Pengelolaan & Regulasi",
    npcName: "Petugas BPOM / Saksi Pemusnahan",
    npcRole: "Saksi Resmi Pemusnahan Obat",
    labObjectTitle: "Wadah Sampel Obat (3 Kondisi: ED, Mendekati ED, Belum ED)",
    doorShortInstruction: "IDENTIFIKASI 3 KONDISI OBAT (ED, MENDEKATI ED, BELUM ED). SUSUN DRAF BERITA ACARA PEMUSNAHAN RESMI.",
    scenario: "Di instalasi farmasi ditemukan stok obat dengan 3 kondisi berbeda: sudah lewat tanggal kadaluwarsa (ED), mendekati kadaluwarsa (near ED), dan belum kadaluwarsa (not ED). Peserta wajib memilah obat yang sah untuk dimusnahkan dan menyusun Berita Acara Pemusnahan.",
    tasks: [
      "Periksa visual status 3 kondisi obat pada inventaris rak karantina.",
      "Pilah obat yang memenuhi kriteria pemusnahan resmi sesuai Permenkes.",
      "Lengkapi formulir Berita Acara Pemusnahan Obat (nama sediaan, batch, jumlah, alasan)."
    ],
    competencies: ["Manajemen Mutu & Penyimpanan", "Regulasi Pemusnahan", "Dokumentasi Berita Acara"],
    npcDialogs: [
      { q: "Apakah seluruh obat di rak karantina harus dimusnahkan hari ini?", a: "Hanya sediaan yang telah melewati tanggal kadaluwarsa (ED) atau rusak fisik yang dimusnahkan. Obat mendekati ED harus dievaluasi retur/prioritas FEFO." },
      { q: "Siapa saja saksi yang wajib menandatangani berita acara pemusnahan?", a: "Apoteker penanggung jawab, saksi dari dinas kesehatan/BPOM, dan saksi internal fasilitas kefarmasian." }
    ],
    labData: "Data Fisik Obat di Rak Karantina:\n1. Sirup Amoksisilin Kering (Batch A102, ED: Maret 2023) -> Kondisi: SUDAH ED (Wajib Dimusnahkan).\n2. Tablet Asam Mefenamat 500 mg (Batch B304, ED: 1 Bulan ke Depan) -> Kondisi: MENDEKATI ED (Prioritas FEFO / Usulkan Retur PBF).\n3. Kapsul Omeprazol 20 mg (Batch C508, ED: 2 Tahun ke Depan) -> Kondisi: BELUM ED (Kembalikan ke Rak Distribusi Aktif).",
    decisionQuestion: "Obat manakah yang harus dimasukkan ke dalam daftar Berita Acara Pemusnahan dan bagaimana tindakan terhadap dua sediaan lainnya?",
    aiPersona: "Inspektur BPOM yang mengawasi tata cara administrasi pemusnahan sediaan farmasi.",
    variants: { needsVerification: true, templateId: "T5", day: 1 }
  },
  {
    id: 3,
    code: "STATION 03",
    area: "Pelayanan Farmasi (Swamedikasi)",
    title: "Swamedikasi Apotek (Hamil, Menyusui & OTC)",
    type: "Pelayanan & Skrining Swamedikasi",
    npcName: "Pasien Swamedikasi",
    npcRole: "Klien Apotek",
    labObjectTitle: "Rak Sediaan Obat Bebas (OTC)",
    doorShortInstruction: "GALI STATUS KHUSUS PASIEN (HAMIL/MENYUSUI). PILIH OBAT OTC YANG AMAN DARI RAK & BERIKAN EDUKASI.",
    scenario: "Seorang pasien datang ingin membeli obat swamedikasi untuk meredakan nyeri dan demam. Pasien memiliki kondisi fisiologis khusus yang hanya akan diungkapkan jika peserta menggali informasi secara teliti.",
    tasks: [
      "Gali kondisi fisiologis pasien (kehamilan, menyusui, usia anak, riwayat alergi).",
      "Evaluasi 3 jenis obat di rak OTC (Parasetamol, Ibuprofen, Aspirin).",
      "Rekomendasikan obat paling aman untuk kondisi ibu hamil/menyusui beserta aturan pakainya."
    ],
    competencies: ["Metode WWHAM", "Keamanan Obat pada Kehamilan & Laktasi", "Edukasi Swamedikasi"],
    npcDialogs: [
      { q: "Untuk siapa obat ini akan digunakan?", a: "Untuk saya sendiri, Mbak/Mas apoteker." },
      { q: "Apakah Ibu saat ini sedang hamil atau menyusui?", a: "Iya benar, saya sedang hamil trimester kedua (usia kehamilan 20 minggu)." },
      { q: "Gejala apa yang paling mengganggu saat ini?", a: "Badan agak meriang hangat dan sakit kepala sejak kemarin sore." },
      { q: "Apakah ada keluhan lain seperti mual atau nyeri perut?", a: "Tidak ada keluhan lain, hanya ingin obat yang aman untuk kandungan saya." }
    ],
    labData: "Pilihan Obat pada Rak Swamedikasi:\n1. Parasetamol Tablet 500 mg (Kategori Kehamilan B - Lini Pertama Analgesik/Antipiretik Hamil & Laktasi).\n2. Ibuprofen Tablet 400 mg (Kategori Kehamilan C/D - Kontraindikasi relatif terutama trimester 3).\n3. Asam Mefenamat Kaplet 500 mg (NSAID - Risiko penutupan prematur duktus arteriosus).",
    decisionQuestion: "Berdasarkan kondisi pasien yang sedang hamil trimester kedua, sediaan OTC manakah yang paling rasional dan aman dipilihkan?",
    aiPersona: "Ibu hamil 28 tahun yang berhati-hati dan hanya memberi tahu kehamilannya bila ditanya oleh apoteker.",
    variants: { needsVerification: true, templateId: "T6", day: 1 }
  },
  {
    id: 4,
    code: "STATION 04",
    area: "Industri Farmasi (QC Instrumen)",
    title: "Analisis Kromatogram HPLC & Spektrofotometer",
    type: "Pengujian Laboratorium QC",
    npcName: "Supervisor QC Industri Farmasi",
    npcRole: "Penguji Station QC",
    labObjectTitle: "Instrumen HPLC & Spektrofotometer UV-Vis Dummy",
    doorShortInstruction: "BACA DATA SPEKTRUM & KROMATOGRAM HPLC. LENGKAPI WORKSHEET ANALISIS KESESUAIAN SISTEM.",
    scenario: "Bagian Quality Control pabrik farmasi sedang melakukan pengujian kadar zat aktif sediaan tablet multikomponen menggunakan instrumen HPLC dan Spektrofotometer UV-Vis.",
    tasks: [
      "Periksa parameter kromatogram HPLC (waktu retensi Rt, area puncak, resolusi Rs, faktor ikutan Tf).",
      "Interpretasikan panjang gelombang serapan maksimum pada spektrum UV-Vis.",
      "Lengkapi worksheet analisis instrumen dan evaluasi kelayakan sistem uji (SST)."
    ],
    competencies: ["Instrumentasi Analisis", "Interpretasi Spektrum & Kromatogram", "System Suitability Test (SST)"],
    npcDialogs: [
      { q: "Berapa batas penerimaan resolusi (Rs) antar puncak pada kromatogram HPLC?", a: "Sesuai Farmakope Indonesia VI, resolusi antar puncak analit yang berdekatan harus lebih besar dari 1.5 (Rs > 1.5)." },
      { q: "Berapa simpangan baku relatif (%RSD) area puncak pada uji kesesuaian sistem?", a: "Nilai %RSD area puncak untuk 5 atau 6 kali penyuntikan replikat tidak boleh melebihi 2.0%." }
    ],
    labData: "Data Spektrum & HPLC:\n- Spektrofotometer UV-Vis: Lambda maks = 272 nm (Absorbansi = 0.485 pada konsentrasi 10 ppm).\n- Kromatogram HPLC: Puncak Analit A (Rt = 3.2 menit, Area = 145.200), Puncak Analit B (Rt = 5.8 menit, Area = 290.400). Nilai Resolusi Rs = 2.4 (> 1.5). Faktor Tailing Tf = 1.08 (< 1.5). %RSD Replikasi = 0.85% (< 2.0%).",
    decisionQuestion: "Berdasarkan evaluasi kromatogram dan spektrum di atas, apakah uji kesesuaian sistem (SST) HPLC memenuhi syarat Farmakope?",
    aiPersona: "Supervisor QC yang teliti dan meminta pembuktian matematis kromatografi.",
    variants: { needsVerification: true, templateId: "T3", day: 1 }
  },
  {
    id: 5,
    code: "STATION 05",
    area: "Station Istirahat (Rest Station)",
    title: "Ruang Istirahat Peserta (Relaksasi)",
    type: "Istirahat Siklus Ujian",
    npcName: "Pengawas Koridor",
    npcRole: "Fasilitator Ujian",
    labObjectTitle: "Sofa Relaksasi & Air Minum Mineral",
    doorShortInstruction: "STASIUN ISTIRAHAT: MANFAATKAN WAKTU 10 MENIT UNTUK MERELAKSASI DIRI. TERSEDIA MUSIK INSTRUMEN & TOMBOL MUTE.",
    scenario: "Station ini adalah stasiun istirahat resmi putaran Day 1. Tidak ada soal ujian, tugas praktikum, maupun lembar kerja wajib. Peserta beristirahat dengan alunan musik prosedural WebAudio lembut.",
    tasks: [
      "Gunakan waktu istirahat 10 menit untuk menenangkan pikiran dan memulihkan konsentrasi.",
      "Anda dapat mengatur musik relaksasi menggunakan tombol Musik di HUD atas.",
      "Bersiaplah menuju Station 06 saat bel pergantian stasiun berbunyi."
    ],
    competencies: ["Manajemen Stres & Stamina", "Kesiapan Mental Ujian"],
    npcDialogs: [
      { q: "Apakah ada soal yang harus saya kerjakan di stasiun ini?", a: "Tidak ada soal di Station 05. Anda beristirahat penuh selama 10 menit sebelum melanjutkan ke stasiun berikutnya." }
    ],
    labData: "Station 05: Fasilitas Relaksasi Kandidat. Timer 10 menit tetap berjalan otomatis untuk menjaga sinkronisasi putaran dengan peserta di stasiun lain.",
    decisionQuestion: "Station istirahat tidak memiliki pertanyaan keputusan klinis.",
    aiPersona: "Pengawas ramah yang memastikan peserta beristirahat dengan tenang.",
    variants: { needsVerification: true, templateId: "T10", day: 1, isRest: true }
  },
  {
    id: 6,
    code: "STATION 06",
    area: "Industri Farmasi (Uji Stabilitas)",
    title: "Pemantauan Climatic Chamber & Stabilitas Sirup",
    type: "Stabilitas & Validasi",
    npcName: "Analis Stabilitas QA/QC",
    npcRole: "Petugas Uji Stabilitas",
    labObjectTitle: "Climatic Chamber Zona IVB & Sampel Sirup",
    doorShortInstruction: "BACA SUHU & RH CLIMATIC CHAMBER. CATAT NO BATCH, BUD, & ED PADA LEMBAR KERJA STABILITAS.",
    scenario: "Industri farmasi sedang melakukan uji stabilitas dipercepat (accelerated stability testing) sediaan sirup antibiotik pada climatic chamber Zona Iklim IVB.",
    tasks: [
      "Baca suhu dan kelembaban relatif (%RH) aktual pada display digital climatic chamber.",
      "Catat identitas produk sirup (Nomor Batch, tanggal pembuatan, BUD, dan ED).",
      "Lengkapi worksheet berisi suhu, kelembaban, dan status pemenuhan syarat Zona IVB."
    ],
    competencies: ["Uji Stabilitas ICH/WHO", "Pemantauan Climatic Chamber", "Penetapan BUD & ED"],
    npcDialogs: [
      { q: "Berapa kondisi standar suhu dan kelembaban untuk uji stabilitas dipercepat Zona IVB?", a: "Kondisi standar Zona IVB uji dipercepat adalah suhu 40°C ± 2°C dengan kelembaban 75% RH ± 5% RH." },
      { q: "Berapa interval waktu pengujian stabilitas dipercepat?", a: "Titik waktu pengujian dipercepat umumnya adalah bulan ke-0, 1, 2, 3, dan 6." }
    ],
    labData: "Display Climatic Chamber Sensor:\n- Suhu Terukur: 40.2°C (Rentang Spesifikasi: 40°C ± 2°C -> MEMENUHI SYARAT).\n- Kelembaban Terukur: 74.8% RH (Rentang Spesifikasi: 75% RH ± 5% RH -> MEMENUHI SYARAT).\n- Sampel Produk: Sirup Sefadroksil 125 mg/5 mL (No Batch: SF24018, Tgl Produksi: 10 Jan 2024, ED: Jan 2026, BUD setelah rekonstitusi: 7 hari suhu ruang / 14 hari pendingin).",
    decisionQuestion: "Berdasarkan pembacaan instrumen chamber, apakah kondisi penyimpanan uji stabilitas dipercepat sirup telah memenuhi pedoman Zona IVB?",
    aiPersona: "Analis stabilitas industri farmasi yang mengevaluasi parameter lingkungan penyimpanan.",
    variants: { needsVerification: true, templateId: "T1", day: 1 }
  },
  {
    id: 7,
    code: "STATION 07",
    area: "Pelayanan Farmasi (Compounding)",
    title: "Rekonstitusi Sirup Kering & Etiket Sediaan",
    type: "Peracikan & Dispensing",
    npcName: "Ibu Pasien Pediatrik",
    npcRole: "Keluarga Pasien",
    labObjectTitle: "Botol Sirup Kering, Beaker Glass Skala Volume & Etiket",
    doorShortInstruction: "WAJIB HITUNG DOSIS UMUR SEBELUM UKUR AIR BEAKER GLASS. PILIH ETIKET PUTIH (ORAL) ATAU BIRU (LUAR).",
    scenario: "Seorang anak usia 4 tahun (berat badan 16 kg) diresepkan sirup kering amoksisilin 125 mg/5 mL. Peserta wajib menghitung dosis umur secara akurat SEBELUM melakukan pengukuran volume air rekonstitusi di beaker glass, serta memilih etiket yang tepat.",
    tasks: [
      "Lakukan perhitungan dosis lazim pediatrik berdasarkan umur (4 tahun) dan berat badan sebelum tindakan rekonstitusi.",
      "Gunakan beaker glass interaktif untuk menakar volume air matang (akuades) tepat 60 mL.",
      "Pilih etiket yang benar (Etiket Putih untuk sirup obat dalam, bukan Biru untuk obat luar) dan sertakan penanda Beyond Use Date (BUD)."
    ],
    competencies: ["Perhitungan Dosis Anak", "Teknik Rekonstitusi Sirup Kering", "Etiket & Penandaan Farmasi"],
    npcDialogs: [
      { q: "Berapa umur dan berat badan anak Ibu saat ini?", a: "Anak saya berumur 4 tahun pas, berat badannya sekitar 16 kg." },
      { q: "Apakah anak Ibu pernah mengalami reaksi alergi obat sebelumnya?", a: "Belum pernah alergi amoksisilin atau obat lainnya, baru pertama kali sakit radang tenggorokan ini." }
    ],
    labData: "Resep Dokter:\nR/ Amoxicillin dry syrup 125 mg/5 mL fl No. I\nS 3 dd 1 cth (5 mL) prn demam/radang\nPro: An. Dinda (4 tahun, 16 kg)\nPetunjuk Pabrik: Tambahkan air matang hingga tanda batas (total volume rekonstitusi 60 mL). Kocok homogen sebelum diminum. Simpan di tempat sejuk (BUD 7 hari).",
    decisionQuestion: "Berapa dosis sekali minum (mg) untuk anak 4 tahun tersebut dan etiket warna apa yang wajib ditempelkan pada botol sirup?",
    aiPersona: "Ibu muda yang cemas dan meminta instruksi cara meminumkan sirup kering kepada anaknya.",
    variants: { needsVerification: true, templateId: "T8", day: 1 }
  },
  {
    id: 8,
    code: "STATION 08",
    area: "Pengelolaan Rumah Sakit",
    title: "Evaluasi Pemakaian Obat 1 Tahun & Restok PBF",
    type: "Manajemen Farmasi RS",
    npcName: "Perwakilan Pedagang Besar Farmasi (PBF)",
    npcRole: "Mitra PBF Rumah Sakit",
    labObjectTitle: "Laporan Pemakaian Obat 1 Tahun & Surat Perjanjian Kerjasama",
    doorShortInstruction: "EVALUASI KONSUMSI OBAT 1 TAHUN. CEK RESTOK & VERIFIKASI DRAF SURAT KERJASAMA PBF.",
    scenario: "Kepala Instalasi Farmasi Rumah Sakit sedang mengevaluasi laporan konsumsi obat antibiotik dan analgesik selama 1 tahun terakhir untuk menentukan kuantum pengadaan, buffer stock, serta memvalidasi surat kerjasama dengan PBF resmi.",
    tasks: [
      "Pelajari data pemakaian obat riil selama 12 bulan terakhir beserta sisa stok akhir tahun.",
      "Hitung kebutuhan restok pengadaan dengan memperhitungkan lead time dan safety stock.",
      "Periksa klausul legalitas dan jaminan mutu pada draf Surat Perjanjian Kerjasama dengan PBF rekanan."
    ],
    competencies: ["Metode Konsumsi Pengadaan", "Perhitungan Reorder Point & Safety Stock", "Legalitas Kerjasama PBF"],
    npcDialogs: [
      { q: "Berapa rata-rata lead time pengiriman obat dari PBF Anda ke RS?", a: "Lead time pengiriman kami rata-rata 3 hari kerja untuk obat reguler dan 24 jam untuk kondisi cito/emergensi." },
      { q: "Apakah PBF dapat menjamin batas kadaluwarsa obat minimal 2 tahun saat dikirimkan?", a: "Tentu, dalam surat kerjasama tercantum klausul jaminan ED minimal 24 bulan dan jaminan retur obat 3 bulan sebelum ED." }
    ],
    labData: "Rekap Penggunaan Obat RS 1 Tahun (Seftriakson 1g Injeksi):\n- Total Konsumsi 1 Tahun: 14.400 vial (Rata-rata 1.200 vial/bulan).\n- Lead Time PBF: 0.5 bulan (15 hari).\n- Buffer / Safety Stock yang ditetapkan: 600 vial.\n- Sisa Stok Saat Ini: 400 vial (Status: DI BAWAH REORDER POINT -> WAJIB SEGERA RESTOK).",
    decisionQuestion: "Berapakah jumlah vial Seftriakson 1g yang harus segera dipesan kepada PBF untuk memenuhi kebutuhan 3 bulan ke depan beserta safety stock?",
    aiPersona: "Account Executive PBF resmi yang siap mendiskusikan klausul kontrak pasokan obat ke rumah sakit.",
    variants: { needsVerification: true, templateId: "T4", day: 1 }
  },
  {
    id: 9,
    code: "STATION 09",
    area: "Industri Farmasi (QC Disolusi)",
    title: "Uji Disolusi Terbanding & Keputusan Karantina Bets",
    type: "QC Disolusi & Pelepasan Obat",
    npcName: "Apoteker Penanggung Jawab QA/QC",
    npcRole: "Kepala Pemastian Mutu",
    labObjectTitle: "Alat Disolusi Tipe 2 (Dayung) & Profil Pelepasan",
    doorShortInstruction: "HITUNG NILAI FAKTOR KEMIRIPAN (F2) / PELEPASAN Q. TENTUKAN KELAYAKAN LOLOS KARANTINA BETS.",
    scenario: "Sebuah bets produksi tablet Furosemid 40 mg sedang berada di bawah status karantina menunggu hasil uji disolusi terbanding terhadap produk inovator. Peserta wajib menghitung formula kemiripan dan memutuskan apakah bets dapat diloloskan (rilis) atau ditolak.",
    tasks: [
      "Kumpulkan data persentase zat aktif terlarut pada menit ke-10, 15, 30, dan 45.",
      "Gunakan rumus faktor kemiripan f2 atau verifikasi nilai persentase pelepasan Q.",
      "Tetapkan keputusan status karantina: Lolos Karantina (Rilis Bets) atau Karantina Ditolak (Investigasi OOS)."
    ],
    competencies: ["Uji Disolusi Terbanding (F2)", "Evaluasi Ekivalensi In Vitro", "Keputusan Rilis / Tolak Karantina"],
    npcDialogs: [
      { q: "Apa kriteria penerimaan nilai f2 agar sediaan dinyatakan ekivalen in vitro?", a: "Nilai f2 harus berada di antara 50 sampai 100 (50 <= f2 <= 100) dengan perbedaan persen terdisolusi < 10% di setiap titik waktu." },
      { q: "Kapan keputusan karantina dapat dicabut untuk merilis produk ke pasar?", a: "Status karantina baru boleh dicabut setelah seluruh parameter mutu (disolusi, kadar, keseragaman sediaan) memenuhi spesifikasi Farmakope." }
    ],
    labData: "Data Uji Disolusi Tablet Furosemid (Media Buffer Fosfat pH 6.8):\n- Menit 15: Inovator 68%, Produk Uji 65%\n- Menit 30: Inovator 85%, Produk Uji 82%\n- Menit 45: Inovator 96%, Produk Uji 94%\n- Perhitungan Matematis: Nilai f2 = 64.2 (> 50). Nilai Q menit 30 = 82% (Syarat FI VI: Q > 80%).",
    decisionQuestion: "Berdasarkan hasil kalkulasi nilai f2 = 64.2 dan Q30 = 82%, apakah status karantina bets tablet Furosemid tersebut dapat diloloskan untuk rilis?",
    aiPersona: "Kepala Pemastian Mutu (QA) yang tegas dan mensyaratkan kepatuhan regulasi CPOB.",
    variants: { needsVerification: true, templateId: "T3", day: 1 }
  },
  {
    id: 10,
    code: "STATION 10",
    area: "Pelayanan Farmasi (Apotek)",
    title: "Skrining Resep Interaksi Obat & Konsultasi Dokter",
    type: "Skrining Resep & E-Book Referensi",
    npcName: "dr. Hendra, Sp.PD (Dokter Penulis Resep) / Apoteker Senior",
    npcRole: "Dokter Penulis Resep & Apoteker Supervisor",
    labObjectTitle: "Resep Pasien Geriatri & 3 E-Book Referensi Digital",
    doorShortInstruction: "TELAAH INTERAKSI RESEP MENGGUNAKAN 3 E-BOOK. KONFIRMASI PENGGANTIAN OBAT KE DOKTER/APOTEKER.",
    scenario: "Apotek menerima resep untuk pasien lansia hipertensi yang berisi kombinasi Kaptopril dan Kalium Diklofenak. Terdapat interaksi klinis yang merugikan. Peserta menelaah referensi pada 3 e-book (FI VI, MIMS, Stockley) dan mengonfirmasi penggantian obat kepada dokter/apoteker.",
    tasks: [
      "Buka 3 E-Book Referensi Digital (Farmakope Indonesia VI, MIMS, Stockley's Drug Interactions) melalui tombol referensi di HUD.",
      "Identifikasi interaksi farmakodinamik antara ACE Inhibitor (Kaptopril) dan NSAID (Kalium Diklofenak).",
      "Lakukan komunikasi konfirmasi kepada dokter penulis resep untuk merekomendasikan substitusi analgesik yang aman (Parasetamol)."
    ],
    competencies: ["Skrining Resep & Interaksi Obat", "Pemanfaatan E-Book Referensi Klinis", "Komunikasi Interprofesional Dokter-Apoteker"],
    npcDialogs: [
      { q: "Selamat siang Dok, saya ingin mengonfirmasi resep Kaptopril dan Kalium Diklofenak untuk Tn. Sastro.", a: "Selamat siang Apoteker. Ada masalah apa dengan resep pasien saya tersebut?" },
      { q: "Kalium Diklofenak berinteraksi dengan Kaptopril menurunkan efek antihipertensi dan meningkatkan risiko gagal ginjal akut pada lansia. Kami merekomendasikan Parasetamol.", a: "Terima kasih atas telaah interaksinya Apoteker. Saya setuju, tolong ganti Kalium Diklofenak dengan Parasetamol 500 mg 3 kali sehari bila nyeri." }
    ],
    labData: "Resep Masuk di Apotek:\ndr. Hendra, Sp.PD (SIP: 445/SIP/2023)\nR/ Captopril 25 mg tab No. LX\n   S 2 dd tab 1 ac\nR/ Kalium Diklofenak 50 mg tab No. XX\n   S 2 dd tab 1 pc prn nyeri sendi\nPro: Tn. Sastro (68 tahun, Riwayat Hipertensi 8 tahun, eGFR: 52 mL/min).\nReferensi: 3 E-Book tersedia di HUD (FI VI, MIMS, Stockley).",
    decisionQuestion: "Berdasarkan penelusuran 3 e-book referensi, apakah rekomendasi klinis yang tepat untuk dikonfirmasikan kepada dokter penulis resep?",
    aiPersona: "dr. Hendra, Sp.PD yang menghargai telaah ilmiah apoteker berbasis bukti e-book referensi.",
    variants: { needsVerification: true, templateId: "T7", day: 1 }
  }
];

// Deep copy untuk Koridor B
const DEFAULT_STATIONS_WING_B = JSON.parse(JSON.stringify(DEFAULT_STATIONS));

// Multi-Wing Store
const STATIONS_WINGS = [
  JSON.parse(JSON.stringify(DEFAULT_STATIONS)),
  JSON.parse(JSON.stringify(DEFAULT_STATIONS_WING_B))
];

// Active Pointer
let STATIONS = STATIONS_WINGS[0];

function syncActiveStations(wing = 0) {
  const w = (wing === 1) ? 1 : 0;
  STATIONS = STATIONS_WINGS[w];
  if (typeof state !== "undefined" && state.stationProgress) {
    state.stationProgress = STATIONS.map(() => ({
      completed: false,
      dialogDone: false,
      labDone: false,
      decisionDone: false,
      score: 0
    }));
  }
  return STATIONS;
}

function getStationData(wing, stationIdx) {
  const w = (wing === 1) ? 1 : 0;
  return STATIONS_WINGS[w]?.[stationIdx] || STATIONS[stationIdx];
}

function loadCustomStationData() {
  const curWing = (typeof state !== "undefined" && state.wing === 1) ? 1 : 0;
  syncActiveStations(curWing);
  return STATIONS;
}

function saveCustomStationData(stationIdx, updatedData, wing = 0) {
  if (stationIdx < 0 || stationIdx >= 10) return false;
  const targetWing = (wing === 1) ? 1 : 0;
  if (!STATIONS_WINGS[targetWing]) STATIONS_WINGS[targetWing] = JSON.parse(JSON.stringify(DEFAULT_STATIONS));
  STATIONS_WINGS[targetWing][stationIdx] = { ...STATIONS_WINGS[targetWing][stationIdx], ...updatedData };
  const curWing = (typeof state !== "undefined" && state.wing === 1) ? 1 : 0;
  if (curWing === targetWing) {
    syncActiveStations(curWing);
  }
  return true;
}

function resetStationsToDefault() {
  STATIONS_WINGS[0] = JSON.parse(JSON.stringify(DEFAULT_STATIONS));
  STATIONS_WINGS[1] = JSON.parse(JSON.stringify(DEFAULT_STATIONS_WING_B));
  syncActiveStations(0);
  return STATIONS;
}

// Inisialisasi awal
loadCustomStationData();
