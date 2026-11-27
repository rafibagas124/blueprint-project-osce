// =========================================================================
// KONFIGURASI TERPUSAT UJIAN OSCE UKMPPAI (FASE A & DAY 1)
// Berdasarkan Notulensi Dosen & Standar Ujian OSCE Farmasi
// =========================================================================

const EXAM_CONFIG = {
  // Durasi per stasiun (detik)
  // Default: 60 detik baca instruksi + 540 detik kerja = 600 detik (10 menit total)
  readSeconds: 60,
  workSeconds: 540,
  moveSeconds: 0, // Default 0 detik; dapat diatur 60 jika fase pindah 1 menit dikonfirmasi
  warningAtSeconds: 180, // Peringatan sisa 3 menit (180 detik)

  // Durasi untuk practice / latihan cepat
  practiceReadSeconds: 30,
  practiceWorkSeconds: 180,

  // Indeks stasiun istirahat Day 1 (0-indexed: index 4 = Station 05)
  restStationIdx: 4,

  // Daftar buku referensi E-Book per station (Station 10 memiliki 3 buku referensi)
  ebooksPerStation: {
    10: [
      {
        id: "fi6",
        title: "Farmakope Indonesia Edisi VI",
        author: "Kementerian Kesehatan RI",
        year: "2020",
        path: "assets/ebooks/farmakope-indonesia-vi.pdf",
        description: "Standar kemurnian, monografi bahan obat, dan persyaratan sediaan farmasi di Indonesia."
      },
      {
        id: "mims",
        title: "MIMS Petunjuk Konsultasi",
        author: "Tim Redaksi Medis MIMS",
        year: "2023",
        path: "assets/ebooks/mims-petunjuk-konsultasi.pdf",
        description: "Panduan interaksi obat, posologi, kontraindikasi, dan substitusi obat di apotek."
      },
      {
        id: "stockley",
        title: "Stockley's Drug Interactions",
        author: "Claire L. Preston",
        year: "2019",
        path: "assets/ebooks/stockleys-drug-interactions.pdf",
        description: "Referensi komprehensif mekanisme dan signifikansi klinis interaksi obat."
      }
    ]
  }
};

// Ekspor untuk browser dan lingkungan pengujian Node.js
if (typeof module !== "undefined" && module.exports) {
  module.exports = { EXAM_CONFIG };
}
