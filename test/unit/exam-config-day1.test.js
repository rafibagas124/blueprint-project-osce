// =========================================================================
// UNIT TEST: KONFIGURASI TERPUSAT UJIAN OSCE & PERINGATAN 3 MENIT
// =========================================================================
const { test, describe } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const { EXAM_CONFIG } = require("../../js/exam-config.js");

describe("Unit Test: Konfigurasi Terpusat Ujian OSCE & Timer Notulensi Dosen", () => {
  test("1. EXAM_CONFIG mendefinisikan durasi waktu sesuai notulensi dosen", () => {
    assert.strictEqual(typeof EXAM_CONFIG, "object");
    assert.strictEqual(EXAM_CONFIG.readSeconds, 60, "Waktu membaca instruksi harus 60 detik (1 menit)");
    assert.strictEqual(EXAM_CONFIG.workSeconds, 540, "Waktu kerja harus 540 detik (9 menit)");
    assert.strictEqual(EXAM_CONFIG.moveSeconds, 0, "Waktu pindah default 0 detik (dapat diubah via config)");
    assert.strictEqual(EXAM_CONFIG.warningAtSeconds, 180, "Peringatan sisa waktu harus pada 180 detik (3 menit)");
    assert.strictEqual(EXAM_CONFIG.readSeconds + EXAM_CONFIG.workSeconds + EXAM_CONFIG.moveSeconds, 600, "Total durasi per station harus tepat 600 detik (10 menit)");
  });

  test("2. EXAM_CONFIG mendefinisikan Stasiun 5 sebagai stasiun istirahat Day 1", () => {
    assert.strictEqual(EXAM_CONFIG.restStationIdx, 4, "Index stasiun istirahat adalah 4 (Stasiun 05)");
  });

  test("3. EXAM_CONFIG mendefinisikan konfigurasi 3 E-Book referensi pada Stasiun 10", () => {
    const books = EXAM_CONFIG.ebooksPerStation[10];
    assert.ok(Array.isArray(books), "Stasiun 10 memiliki daftar e-book dalam array");
    assert.strictEqual(books.length, 3, "Stasiun 10 memiliki tepat 3 e-book referensi");
    const ids = books.map(b => b.id);
    assert.ok(ids.includes("fi6"), "Memuat Farmakope Indonesia VI");
    assert.ok(ids.includes("mims"), "Memuat MIMS Petunjuk Konsultasi");
    assert.ok(ids.includes("stockley"), "Memuat Stockley's Drug Interactions");
  });

  test("4. blueprint.html memuat skrip js/exam-config.js dan elemen banner peringatan 3 menit WCAG AAA", () => {
    const html = fs.readFileSync(path.join(__dirname, "../../blueprint.html"), "utf8");
    assert.ok(html.includes('<script src="js/exam-config.js"></script>'), "blueprint.html mendaftarkan js/exam-config.js");
    assert.ok(html.includes('id="hud-warning-banner"'), "blueprint.html memiliki elemen #hud-warning-banner");
    assert.ok(html.includes('role="alert"'), "Banner peringatan memiliki role='alert'");
    assert.ok(html.includes('aria-live="assertive"'), "Banner peringatan memiliki aria-live='assertive'");
    assert.ok(html.includes("bg-[#451a03]"), "Banner menggunakan warna background #451a03 ber-kontras tinggi");
  });

  test("5. docs/BRIEF-OPEN-QUESTIONS.md mendokumentasikan pertanyaan terbuka durasi dan posisi istirahat", () => {
    const docPath = path.join(__dirname, "../../docs/BRIEF-OPEN-QUESTIONS.md");
    assert.ok(fs.existsSync(docPath), "Dokumen BRIEF-OPEN-QUESTIONS.md tersedia");
    const content = fs.readFileSync(docPath, "utf8");
    assert.ok(content.includes("10 Menit vs 11 Menit"), "Mendokumentasikan pertanyaan durasi 10m vs 11m");
    assert.ok(content.includes("Waktu Berjalan Sejak Peserta Mulai Berjalan"), "Mendokumentasikan ambiguitas waktu berjalan");
    assert.ok(content.includes("Station 5 vs Station 10"), "Mendokumentasikan perbedaan posisi stasiun istirahat");
  });

  test("6. RestStationAudio menyediakan fungsionalitas audio relaksasi prosedural dan toggle mute", () => {
    const { RestStationAudio } = require("../../js/audio-synth.js");
    assert.strictEqual(typeof RestStationAudio, "object");
    assert.strictEqual(typeof RestStationAudio.start, "function");
    assert.strictEqual(typeof RestStationAudio.stop, "function");
    assert.strictEqual(typeof RestStationAudio.toggleMute, "function");
    assert.strictEqual(RestStationAudio.isMuted(), false);
    const muted = RestStationAudio.toggleMute();
    assert.strictEqual(muted, true);
    assert.strictEqual(RestStationAudio.isMuted(), true);
    RestStationAudio.toggleMute();
    assert.strictEqual(RestStationAudio.isMuted(), false);
  });

  test("7. EBookViewer menyediakan fungsionalitas viewer e-book referensi terkonfigurasi per station", () => {
    const { EBookViewer } = require("../../js/ebook-viewer.js");
    assert.strictEqual(typeof EBookViewer, "object");
    assert.strictEqual(typeof EBookViewer.getBooksForStation, "function");
    const s10Books = EBookViewer.getBooksForStation(10);
    assert.strictEqual(s10Books.length, 3);
    const s1Books = EBookViewer.getBooksForStation(1);
    assert.strictEqual(s1Books.length, 0);
  });

  test("8. blueprint.html memuat skrip audio-synth, ebook-viewer, dan tombol-tombol HUD terkait", () => {
    const html = fs.readFileSync(path.join(__dirname, "../../blueprint.html"), "utf8");
    assert.ok(html.includes('<script src="js/audio-synth.js"></script>'), "blueprint.html memuat js/audio-synth.js");
    assert.ok(html.includes('<script src="js/ebook-viewer.js"></script>'), "blueprint.html memuat js/ebook-viewer.js");
    assert.ok(html.includes('id="btn-rest-audio-toggle"'), "blueprint.html memiliki tombol #btn-rest-audio-toggle");
    assert.ok(html.includes('id="btn-ebook-viewer"'), "blueprint.html memiliki tombol #btn-ebook-viewer");
    assert.ok(html.includes('id="modal-ebook-viewer"'), "blueprint.html memiliki modal #modal-ebook-viewer");
  });

  test("9. DEFAULT_STATIONS mendefinisikan 10 Station Day 1 sesuai template notulensi dosen", () => {
    const stationsDataCode = fs.readFileSync(path.join(__dirname, "../../js/stations-data.js"), "utf8");
    const sandbox = {};
    const fn = new Function("exports", stationsDataCode + "; return DEFAULT_STATIONS;");
    const stations = fn(sandbox);
    assert.strictEqual(stations.length, 10, "Total station harus tepat 10");

    // S1 (T9)
    assert.strictEqual(stations[0].variants.templateId, "T9");
    assert.ok(stations[0].title.includes("Edukasi Pasien"));

    // S2 (T5)
    assert.strictEqual(stations[1].variants.templateId, "T5");
    assert.ok(stations[1].title.includes("Pemusnahan Obat"));
    assert.ok(stations[1].labData.includes("SUDAH ED"));
    assert.ok(stations[1].labData.includes("MENDEKATI ED"));
    assert.ok(stations[1].labData.includes("BELUM ED"));

    // S3 (T6)
    assert.strictEqual(stations[2].variants.templateId, "T6");
    assert.ok(stations[2].title.includes("Swamedikasi"));

    // S4 (T3)
    assert.strictEqual(stations[3].variants.templateId, "T3");
    assert.ok(stations[3].title.includes("HPLC"));

    // S5 (T10) - Istirahat
    assert.strictEqual(stations[4].variants.templateId, "T10");
    assert.strictEqual(stations[4].variants.isRest, true);
    assert.ok(stations[4].title.includes("Istirahat"));

    // S6 (T1)
    assert.strictEqual(stations[5].variants.templateId, "T1");
    assert.ok(stations[5].title.includes("Climatic Chamber"));

    // S7 (T8) - Compounding Sirup Kering
    assert.strictEqual(stations[6].variants.templateId, "T8");
    assert.ok(stations[6].title.includes("Sirup Kering"));
    assert.ok(stations[6].doorShortInstruction.includes("HITUNG DOSIS UMUR SEBELUM UKUR AIR"));

    // S8 (T4)
    assert.strictEqual(stations[7].variants.templateId, "T4");
    assert.ok(stations[7].title.includes("Pemakaian Obat 1 Tahun"));

    // S9 (T3) - Disolusi
    assert.strictEqual(stations[8].variants.templateId, "T3");
    assert.ok(stations[8].title.includes("Disolusi"));

    // S10 (T7) - Apotek & 3 E-Book
    assert.strictEqual(stations[9].variants.templateId, "T7");
    assert.ok(stations[9].title.includes("Interaksi Obat"));
    assert.ok(stations[9].labData.includes("3 E-Book"));
  });
});
