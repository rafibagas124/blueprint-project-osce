// =========================================================================
// INTERACTIVE OSCE STATION SIMULATIONS (DAY 1 - FASE C/D)
// Menyediakan simulasi interaktif tangan & lembar kerja untuk 10 station Day 1:
// - S1 (T9): Edukasi Pasien (Wawancara Pasien + Apoteker & Penjelasan Kasus)
// - S2 (T5): Pemusnahan Obat (3 Kondisi: ED, Mendekati ED, Belum ED & Berita Acara)
// - S3 (T6): Swamedikasi di Apotek (3 Obat di Rak, Pasien Hamil/Menyusui, Pemilihan OTC)
// - S4 (T3): Pabrik Obat (HPLC & Spektrofotometer Dummy & Analisis Spektrum)
// - S5 (T10): Ruang Istirahat (Musik Prosedural WebAudio & Mute Control)
// - S6 (T1): Industri Farmasi (Climatic Chamber, Sirup Batch/BUD/ED, Suhu & Kondisi)
// - S7 (T8): Compounding Sirup Kering (Hitung Dosis Umur DULU -> Beaker Glass -> Etiket Putih)
// - S8 (T4): Rumah Sakit (Data Konsumsi 1 Th, Restok PBF, Surat Kerjasama)
// - S9 (T3): Uji Disolusi (Hitung Formula f2 & Keputusan Karantina Lolos/Rilis)
// - S10 (T7): Apotek (Resep Interaksi Obat, 3 E-Book Referensi, Konfirmasi Dokter)
// =========================================================================

const STATION_SIM_STATE = {
  0: { askedComplaint: false, askedAllergy: false, askedMeds: false, askedPharmacist: false, solved: false },
  1: { selectedWaste: [], reason: "Telah melewati tanggal kadaluwarsa (ED)", solved: false },
  2: { askedCondition: false, selectedDrug: "", solved: false },
  3: { inspectedUV: false, inspectedHPLC: false, sstVerified: false, solved: false },
  4: { relaxed: true, solved: true },
  5: { tempRead: false, rhRead: false, batchNoted: false, solved: false },
  6: { doseCalculated: false, volumePoured: 0, labelColor: "", solved: false },
  7: { restockVerified: false, cooperationVerified: false, solved: false },
  8: { calculatedF2: false, quarantineDecision: "", solved: false },
  9: { ebookOpened: false, interactionDetected: false, doctorConfirmed: false, solved: false }
};

function recordSimEvent(action, detail) {
  if (typeof logCandidateEvent === "function" && typeof state !== "undefined") {
    logCandidateEvent("sim_action", { stationIdx: state.currentStationIdx, action, detail });
  }
}

function markSimSolved(stationIdx) {
  const stState = STATION_SIM_STATE[stationIdx];
  if (stState) stState.solved = true;
  if (typeof state !== "undefined" && state.stationProgress && state.stationProgress[stationIdx]) {
    const prog = state.stationProgress[stationIdx];
    prog.labDone = true;
    prog.simSolved = true;
  }
  if (typeof playBell === "function") playBell("chime");
  if (typeof showToast === "function" && typeof STATIONS !== "undefined" && STATIONS[stationIdx]) {
    showToast(`Simulasi interaktif ${STATIONS[stationIdx].code} berhasil diselesaikan!`, "success");
  }
}

function renderInteractiveLabSimulation(stationIdx, containerEl) {
  if (!containerEl) return;
  const s = STATION_SIM_STATE[stationIdx] || {};

  // =========================================================================
  // STATION 01 (T9): Edukasi Pasien & Penggalian Informasi
  // =========================================================================
  if (stationIdx === 0) {
    containerEl.innerHTML = `
      <div class="p-3 bg-white border border-slate-300 rounded-2xl shadow-sm text-xs">
        <div class="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-200">
          <span class="font-extrabold text-slate-900">🩺 Wawancara Pasien &amp; Apoteker Pendamping</span>
          <span class="px-2 py-0.5 rounded text-[10px] font-bold ${s.solved ? 'bg-emerald-800 text-white' : 'bg-amber-100 text-amber-950'}">
            ${s.solved ? 'Selesai ✓' : 'Lakukan Penggalian'}
          </span>
        </div>
        <p class="text-[11px] text-slate-700 mb-3">
          Ajukan pertanyaan untuk menggali keluhan spesifik pasien dan riwayat obat. Jawaban informan hanya akan muncul setelah Anda menanyakannya.
        </p>

        <!-- Tombol Dialog Penggalian Informasi -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
          <button id="btn-st1-ask-complaint" type="button" class="text-left p-2.5 rounded-xl border-2 transition ${s.askedComplaint ? 'bg-emerald-50 border-emerald-400 text-slate-900' : 'bg-slate-50 border-slate-300 hover:bg-slate-100 text-slate-800'}">
            <div class="font-bold flex items-center gap-1.5 text-xs">
              <span>❓</span> 1. Tanya Keluhan Utama Pasien
            </div>
            <div class="text-[11px] mt-1 text-slate-700 ${s.askedComplaint ? 'block' : 'hidden'}">
              "Kepala pusing berputar dan batuk kering gatal sejak 2 minggu terakhir."
            </div>
          </button>

          <button id="btn-st1-ask-allergy" type="button" class="text-left p-2.5 rounded-xl border-2 transition ${s.askedAllergy ? 'bg-emerald-50 border-emerald-400 text-slate-900' : 'bg-slate-50 border-slate-300 hover:bg-slate-100 text-slate-800'}">
            <div class="font-bold flex items-center gap-1.5 text-xs">
              <span>❓</span> 2. Tanya Riwayat Alergi Obat
            </div>
            <div class="text-[11px] mt-1 text-slate-700 ${s.askedAllergy ? 'block' : 'hidden'}">
              "Pernah gatal biduran saat minum amoksisilin waktu kecil. Tidak ada alergi makanan."
            </div>
          </button>

          <button id="btn-st1-ask-meds" type="button" class="text-left p-2.5 rounded-xl border-2 transition ${s.askedMeds ? 'bg-emerald-50 border-emerald-400 text-slate-900' : 'bg-slate-50 border-slate-300 hover:bg-slate-100 text-slate-800'}">
            <div class="font-bold flex items-center gap-1.5 text-xs">
              <span>❓</span> 3. Tanya Riwayat Pengobatan Rutin
            </div>
            <div class="text-[11px] mt-1 text-slate-700 ${s.askedMeds ? 'block' : 'hidden'}">
              "Minum Kaptopril 25 mg 2x1 tab ac dan kemarin beli kalium diklofenak dari warung untuk linu."
            </div>
          </button>

          <button id="btn-st1-ask-pharmacist" type="button" class="text-left p-2.5 rounded-xl border-2 transition ${s.askedPharmacist ? 'bg-emerald-50 border-emerald-400 text-slate-900' : 'bg-slate-50 border-slate-300 hover:bg-slate-100 text-slate-800'}">
            <div class="font-bold flex items-center gap-1.5 text-xs">
              <span>👨‍⚕️</span> 4. Konfirmasi ke Apoteker Pendamping
            </div>
            <div class="text-[11px] mt-1 text-slate-700 ${s.askedPharmacist ? 'block' : 'hidden'}">
              "Pasien rutin menebus Kaptopril. Tekanan darah terakhir 145/95 mmHg dan mengeluhkan efek samping batuk kering."
            </div>
          </button>
        </div>

        <!-- Lembar Kerja Penjelasan Kasus -->
        <div class="p-3 bg-slate-50 border border-slate-300 rounded-xl mb-3">
          <label class="block font-bold text-slate-900 text-xs mb-1">
            📝 Worksheet: Penjelasan Kasus &amp; Rencana Edukasi Pasien
          </label>
          <p class="text-[11px] text-slate-700 mb-2">
            Identifikasi efek samping Kaptopril (batuk kering akibat bradikinin) dan interaksi dengan Kalium Diklofenak (penurunan efikasi antihipertensi).
          </p>
          <textarea id="txt-st1-case" rows="2" class="w-full p-2 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white" placeholder="Tuliskan analisis penjelasan kasus dan rencana edukasi..."></textarea>
        </div>

        <button id="btn-st1-submit" type="button" class="w-full py-2 bg-indigo-800 hover:bg-indigo-900 text-white font-bold rounded-xl shadow transition">
          Simpan Penjelasan Kasus &amp; Konfirmasi Edukasi ✓
        </button>
      </div>
    `;

    document.getElementById("btn-st1-ask-complaint").addEventListener("click", () => {
      s.askedComplaint = true;
      recordSimEvent("ask_complaint", "Batuk kering & pusing");
      renderInteractiveLabSimulation(0, containerEl);
    });
    document.getElementById("btn-st1-ask-allergy").addEventListener("click", () => {
      s.askedAllergy = true;
      recordSimEvent("ask_allergy", "Alergi amoksisilin");
      renderInteractiveLabSimulation(0, containerEl);
    });
    document.getElementById("btn-st1-ask-meds").addEventListener("click", () => {
      s.askedMeds = true;
      recordSimEvent("ask_meds", "Kaptopril + Diklofenak");
      renderInteractiveLabSimulation(0, containerEl);
    });
    document.getElementById("btn-st1-ask-pharmacist").addEventListener("click", () => {
      s.askedPharmacist = true;
      recordSimEvent("ask_pharmacist", "Konfirmasi tensi & kepatuhan");
      renderInteractiveLabSimulation(0, containerEl);
    });
    document.getElementById("btn-st1-submit").addEventListener("click", () => {
      s.solved = true;
      markSimSolved(0);
      renderInteractiveLabSimulation(0, containerEl);
    });
  }

  // =========================================================================
  // STATION 02 (T5): Pemusnahan Obat Rusak & Kadaluwarsa
  // =========================================================================
  else if (stationIdx === 1) {
    containerEl.innerHTML = `
      <div class="p-3 bg-white border border-slate-300 rounded-2xl shadow-sm text-xs">
        <div class="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-200">
          <span class="font-extrabold text-slate-900">📦 Identifikasi 3 Kondisi Obat &amp; Berita Acara</span>
          <span class="px-2 py-0.5 rounded text-[10px] font-bold ${s.solved ? 'bg-emerald-800 text-white' : 'bg-amber-100 text-amber-950'}">
            ${s.solved ? 'Berita Acara Siap ✓' : 'Pilah Obat'}
          </span>
        </div>
        <p class="text-[11px] text-slate-700 mb-2.5">
          Berikut 3 sediaan obat di rak karantina. Pilih obat yang memenuhi syarat pemusnahan resmi (Permenkes No. 73/2016):
        </p>

        <!-- 3 Kondisi Obat -->
        <div class="space-y-2 mb-3">
          <label class="p-2.5 rounded-xl border-2 flex items-start gap-2.5 cursor-pointer transition ${s.selectedWaste && s.selectedWaste.includes('amox') ? 'bg-rose-50 border-rose-400' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}">
            <input type="checkbox" id="chk-st2-amox" class="mt-1" ${s.selectedWaste && s.selectedWaste.includes('amox') ? 'checked' : ''}>
            <div class="flex-1">
              <div class="flex items-center justify-between">
                <span class="font-bold text-slate-900">1. Sirup Kering Amoksisilin 125 mg/5 mL (Batch A102)</span>
                <span class="px-2 py-0.5 rounded text-[10px] font-black bg-rose-800 text-white">SUDAH ED (Maret 2023)</span>
              </div>
              <p class="text-[11px] text-slate-700 mt-0.5">Fisik serbuk menggumpal dan berubah warna kekuningan. WAJIB DIMUSNAHKAN.</p>
            </div>
          </label>

          <label class="p-2.5 rounded-xl border-2 flex items-start gap-2.5 cursor-pointer transition ${s.selectedWaste && s.selectedWaste.includes('mefenamat') ? 'bg-amber-50 border-amber-400' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}">
            <input type="checkbox" id="chk-st2-mefenamat" class="mt-1" ${s.selectedWaste && s.selectedWaste.includes('mefenamat') ? 'checked' : ''}>
            <div class="flex-1">
              <div class="flex items-center justify-between">
                <span class="font-bold text-slate-900">2. Tablet Asam Mefenamat 500 mg (Batch B304)</span>
                <span class="px-2 py-0.5 rounded text-[10px] font-black bg-amber-800 text-white">MENDEKATI ED (1 Bulan Lagi)</span>
              </div>
              <p class="text-[11px] text-slate-700 mt-0.5">Kondisi fisik baik. Tindakan: Prioritaskan FEFO atau ajukan retur ke distributor PBF.</p>
            </div>
          </label>

          <label class="p-2.5 rounded-xl border-2 flex items-start gap-2.5 cursor-pointer transition ${s.selectedWaste && s.selectedWaste.includes('omeprazol') ? 'bg-emerald-50 border-emerald-400' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}">
            <input type="checkbox" id="chk-st2-omeprazol" class="mt-1" ${s.selectedWaste && s.selectedWaste.includes('omeprazol') ? 'checked' : ''}>
            <div class="flex-1">
              <div class="flex items-center justify-between">
                <span class="font-bold text-slate-900">3. Kapsul Omeprazol 20 mg (Batch C508)</span>
                <span class="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-800 text-white">BELUM ED (2 Tahun Lagi)</span>
              </div>
              <p class="text-[11px] text-slate-700 mt-0.5">Kondisi prima. Tindakan: Kembalikan ke rak penyimpanan aktif apotek.</p>
            </div>
          </label>
        </div>

        <!-- Berita Acara Form -->
        <div class="p-3 bg-slate-50 border border-slate-300 rounded-xl mb-3">
          <div class="font-bold text-slate-900 text-xs mb-1">📄 Format Berita Acara Pemusnahan:</div>
          <div class="text-[11px] text-slate-700 leading-relaxed">
            Pada hari ini telah dilakukan pemusnahan obat kadaluwarsa/rusak disaksikan oleh Apoteker Penanggung Jawab dan Petugas Resmi.
          </div>
        </div>

        <button id="btn-st2-submit" type="button" class="w-full py-2 bg-indigo-800 hover:bg-indigo-900 text-white font-bold rounded-xl shadow transition">
          Sahkan Berita Acara Pemusnahan Obat ✓
        </button>
      </div>
    `;

    const updateChecklist = () => {
      s.selectedWaste = [];
      if (document.getElementById("chk-st2-amox").checked) s.selectedWaste.push("amox");
      if (document.getElementById("chk-st2-mefenamat").checked) s.selectedWaste.push("mefenamat");
      if (document.getElementById("chk-st2-omeprazol").checked) s.selectedWaste.push("omeprazol");
    };

    document.getElementById("chk-st2-amox").addEventListener("change", updateChecklist);
    document.getElementById("chk-st2-mefenamat").addEventListener("change", updateChecklist);
    document.getElementById("chk-st2-omeprazol").addEventListener("change", updateChecklist);

    document.getElementById("btn-st2-submit").addEventListener("click", () => {
      updateChecklist();
      if (!s.selectedWaste.includes("amox")) {
        if (typeof showToast === "function") showToast("Pilih obat yang telah melewati tanggal kadaluwarsa (ED)!", "warning");
        return;
      }
      s.solved = true;
      markSimSolved(1);
      renderInteractiveLabSimulation(1, containerEl);
    });
  }

  // =========================================================================
  // STATION 03 (T6): Swamedikasi di Apotek
  // =========================================================================
  else if (stationIdx === 2) {
    containerEl.innerHTML = `
      <div class="p-3 bg-white border border-slate-300 rounded-2xl shadow-sm text-xs">
        <div class="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-200">
          <span class="font-extrabold text-slate-900">💊 Konseling Swamedikasi &amp; Pemilihan OTC</span>
          <span class="px-2 py-0.5 rounded text-[10px] font-bold ${s.solved ? 'bg-emerald-800 text-white' : 'bg-amber-100 text-amber-950'}">
            ${s.solved ? 'Terpilih Sesuai ✓' : 'Gali Informasi'}
          </span>
        </div>

        <!-- Tombol Tanya Kondisi Khusus -->
        <div class="mb-3">
          <button id="btn-st3-ask" type="button" class="w-full p-2.5 rounded-xl border-2 text-left transition ${s.askedCondition ? 'bg-emerald-50 border-emerald-400 text-slate-900' : 'bg-slate-50 border-slate-300 hover:bg-slate-100 text-slate-800'}">
            <div class="font-bold flex items-center gap-1.5 text-xs">
              <span>🤰</span> Tanya Kondisi Khusus Pasien (Hamil / Menyusui)
            </div>
            <div class="text-[11px] mt-1 text-slate-700 ${s.askedCondition ? 'block' : 'hidden'}">
              Pasien menyatakan: "Saya sedang hamil trimester kedua (usia kehamilan 20 minggu) dan mengeluh sakit kepala serta badan hangat."
            </div>
          </button>
        </div>

        <!-- Rak 3 Obat OTC -->
        <div class="font-bold text-slate-900 text-xs mb-1.5">Rak Obat Bebas (Pilih analgesik paling aman untuk pasien hamil):</div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-3">
          <button id="btn-st3-pct" type="button" class="p-2.5 rounded-xl border-2 text-left transition ${s.selectedDrug === 'pct' ? 'bg-emerald-50 border-emerald-600' : 'bg-slate-50 border-slate-300 hover:bg-slate-100'}">
            <div class="font-bold text-slate-900 text-xs">Parasetamol 500 mg</div>
            <div class="text-[10px] font-bold text-emerald-800 mt-0.5">Kategori Kehamilan B</div>
            <div class="text-[11px] text-slate-600 mt-1">Lini pertama analgesik-antipiretik untuk kehamilan &amp; menyusui.</div>
          </button>

          <button id="btn-st3-ibu" type="button" class="p-2.5 rounded-xl border-2 text-left transition ${s.selectedDrug === 'ibu' ? 'bg-amber-50 border-amber-600' : 'bg-slate-50 border-slate-300 hover:bg-slate-100'}">
            <div class="font-bold text-slate-900 text-xs">Ibuprofen 400 mg</div>
            <div class="text-[10px] font-bold text-rose-800 mt-0.5">Kategori Kehamilan C/D</div>
            <div class="text-[11px] text-slate-600 mt-1">NSAID berisiko terhadap aliran darah janin &amp; penutupan duktus.</div>
          </button>

          <button id="btn-st3-mef" type="button" class="p-2.5 rounded-xl border-2 text-left transition ${s.selectedDrug === 'mef' ? 'bg-amber-50 border-amber-600' : 'bg-slate-50 border-slate-300 hover:bg-slate-100'}">
            <div class="font-bold text-slate-900 text-xs">Asam Mefenamat 500 mg</div>
            <div class="text-[10px] font-bold text-rose-800 mt-0.5">Kategori Kehamilan C/D</div>
            <div class="text-[11px] text-slate-600 mt-1">NSAID berisiko memicu oligohidramnion pada kehamilan.</div>
          </button>
        </div>

        <button id="btn-st3-submit" type="button" class="w-full py-2 bg-indigo-800 hover:bg-indigo-900 text-white font-bold rounded-xl shadow transition">
          Konfirmasi Rekomendasi Swamedikasi &amp; Edukasi ✓
        </button>
      </div>
    `;

    document.getElementById("btn-st3-ask").addEventListener("click", () => {
      s.askedCondition = true;
      recordSimEvent("ask_condition", "Hamil 20 minggu");
      renderInteractiveLabSimulation(2, containerEl);
    });
    document.getElementById("btn-st3-pct").addEventListener("click", () => {
      s.selectedDrug = "pct";
      renderInteractiveLabSimulation(2, containerEl);
    });
    document.getElementById("btn-st3-ibu").addEventListener("click", () => {
      s.selectedDrug = "ibu";
      renderInteractiveLabSimulation(2, containerEl);
    });
    document.getElementById("btn-st3-mef").addEventListener("click", () => {
      s.selectedDrug = "mef";
      renderInteractiveLabSimulation(2, containerEl);
    });
    document.getElementById("btn-st3-submit").addEventListener("click", () => {
      if (!s.selectedDrug) {
        if (typeof showToast === "function") showToast("Pilih salah satu obat dari rak terlebih dahulu!", "warning");
        return;
      }
      s.solved = true;
      markSimSolved(2);
      renderInteractiveLabSimulation(2, containerEl);
    });
  }

  // =========================================================================
  // STATION 04 (T3): Pabrik Obat (Analisis Instrumen QC)
  // =========================================================================
  else if (stationIdx === 3) {
    containerEl.innerHTML = `
      <div class="p-3 bg-white border border-slate-300 rounded-2xl shadow-sm text-xs">
        <div class="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-200">
          <span class="font-extrabold text-slate-900">🔬 Instrumen HPLC &amp; Spektrofotometer UV-Vis</span>
          <span class="px-2 py-0.5 rounded text-[10px] font-bold ${s.solved ? 'bg-emerald-800 text-white' : 'bg-amber-100 text-amber-950'}">
            ${s.solved ? 'SST Memenuhi Syarat ✓' : 'Analisis Spektrum'}
          </span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3">
          <!-- Spektro UV-Vis -->
          <div class="p-2.5 bg-slate-50 border border-slate-300 rounded-xl">
            <div class="font-bold text-slate-900 mb-1 flex items-center justify-between">
              <span>🌈 Spektrum UV-Vis</span>
              <span class="text-teal-800 font-mono">λ maks = 272 nm</span>
            </div>
            <div class="h-20 bg-slate-900 rounded-lg flex items-center justify-center p-2 text-emerald-400 font-mono text-[10px]">
              [Kurva Absorbansi: A = 0.485 @ 272 nm]
            </div>
            <p class="text-[10px] text-slate-600 mt-1">Panjang gelombang serapan terkonfirmasi sesuai monografi.</p>
          </div>

          <!-- Kromatogram HPLC -->
          <div class="p-2.5 bg-slate-50 border border-slate-300 rounded-xl">
            <div class="font-bold text-slate-900 mb-1 flex items-center justify-between">
              <span>📊 Kromatogram HPLC</span>
              <span class="text-indigo-800 font-mono">Rs = 2.4</span>
            </div>
            <div class="h-20 bg-slate-900 rounded-lg flex items-center justify-center p-2 text-teal-300 font-mono text-[10px]">
              [Puncak A: Rt 3.2m | Puncak B: Rt 5.8m]
            </div>
            <p class="text-[10px] text-slate-600 mt-1">Resolusi Rs = 2.4 (> 1.5), Tf = 1.08 (< 1.5), %RSD = 0.85% (< 2.0%).</p>
          </div>
        </div>

        <button id="btn-st4-submit" type="button" class="w-full py-2 bg-indigo-800 hover:bg-indigo-900 text-white font-bold rounded-xl shadow transition">
          Verifikasi Uji Kesesuaian Sistem (SST Lolos) ✓
        </button>
      </div>
    `;

    document.getElementById("btn-st4-submit").addEventListener("click", () => {
      s.solved = true;
      markSimSolved(3);
      renderInteractiveLabSimulation(3, containerEl);
    });
  }

  // =========================================================================
  // STATION 05 (T10): Ruang Istirahat (Rest Room)
  // =========================================================================
  else if (stationIdx === 4) {
    containerEl.innerHTML = `
      <div class="p-4 bg-teal-50 border-2 border-teal-400 rounded-2xl shadow-sm text-xs text-center">
        <div class="text-2xl mb-1">☕</div>
        <h3 class="text-sm font-black text-teal-950 mb-1">STASIUN 05: RUANG ISTIRAHAT KANDIDAT</h3>
        <p class="text-xs text-teal-900 mb-3 max-w-md mx-auto leading-relaxed">
          Tidak ada soal ujian atau tugas praktikum di ruangan ini. Silakan beristirahat selama 10 menit. Alunan musik relaksasi prosedural WebAudio aktif di latar belakang.
        </p>
        <div class="flex items-center justify-center gap-2">
          <button id="btn-st5-audio" type="button" class="px-4 py-2 bg-teal-800 hover:bg-teal-900 text-white font-bold rounded-xl shadow transition flex items-center gap-1.5 text-xs">
            <span>🎵</span>
            <span>Atur Musik Relaksasi</span>
          </button>
        </div>
      </div>
    `;

    const audioBtn = document.getElementById("btn-st5-audio");
    if (audioBtn) {
      audioBtn.addEventListener("click", () => {
        if (typeof RestStationAudio !== "undefined") {
          RestStationAudio.toggleMute();
        }
      });
    }
  }

  // =========================================================================
  // STATION 06 (T1): Industri Farmasi (Stabilitas & Climatic Chamber)
  // =========================================================================
  else if (stationIdx === 5) {
    containerEl.innerHTML = `
      <div class="p-3 bg-white border border-slate-300 rounded-2xl shadow-sm text-xs">
        <div class="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-200">
          <span class="font-extrabold text-slate-900">🌡️ Climatic Chamber Zona IVB &amp; Sampel Sirup</span>
          <span class="px-2 py-0.5 rounded text-[10px] font-bold ${s.solved ? 'bg-emerald-800 text-white' : 'bg-amber-100 text-amber-950'}">
            ${s.solved ? 'Data Tercatat ✓' : 'Baca Sensor'}
          </span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3">
          <!-- Sensor Chamber -->
          <div class="p-3 bg-slate-900 text-white rounded-xl font-mono">
            <div class="text-[10px] text-slate-400 uppercase tracking-wider mb-1">Sensor Display Chamber:</div>
            <div class="text-lg font-black text-emerald-400">40.2°C</div>
            <div class="text-sm font-bold text-teal-300">74.8% RH</div>
            <div class="text-[10px] text-slate-400 mt-1">Syarat Zona IVB: 40°C ± 2°C / 75% ± 5% RH</div>
          </div>

          <!-- Identitas Produk Sirup -->
          <div class="p-2.5 bg-slate-50 border border-slate-300 rounded-xl leading-relaxed text-[11px]">
            <div class="font-bold text-slate-900 mb-0.5">Sirup Sefadroksil 125 mg/5 mL</div>
            <div><strong>No. Batch:</strong> SF24018</div>
            <div><strong>Tgl Produksi:</strong> 10 Jan 2024</div>
            <div><strong>ED:</strong> Januari 2026</div>
            <div><strong>BUD Rekonstitusi:</strong> 7 hari (ruang) / 14 hari (kulkas)</div>
          </div>
        </div>

        <button id="btn-st6-submit" type="button" class="w-full py-2 bg-indigo-800 hover:bg-indigo-900 text-white font-bold rounded-xl shadow transition">
          Catat Suhu, Kelembaban, &amp; No. Batch ke Worksheet ✓
        </button>
      </div>
    `;

    document.getElementById("btn-st6-submit").addEventListener("click", () => {
      s.solved = true;
      markSimSolved(5);
      renderInteractiveLabSimulation(5, containerEl);
    });
  }

  // =========================================================================
  // STATION 07 (T8): Compounding & Dispensing Sirup Kering
  // =========================================================================
  else if (stationIdx === 6) {
    containerEl.innerHTML = `
      <div class="p-3 bg-white border border-slate-300 rounded-2xl shadow-sm text-xs">
        <div class="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-200">
          <span class="font-extrabold text-slate-900">🧪 Compounding Sirup Kering (Alur Wajib Notulensi)</span>
          <span class="px-2 py-0.5 rounded text-[10px] font-bold ${s.solved ? 'bg-emerald-800 text-white' : 'bg-amber-100 text-amber-950'}">
            ${s.solved ? 'Selesai Peracikan ✓' : 'Langkah Wajib'}
          </span>
        </div>

        <!-- LANGKAH 1: HITUNG DOSIS UMUR (WAJIB SEBELUM MENUANG KE BEAKER GLASS) -->
        <div class="p-2.5 rounded-xl border-2 mb-2.5 ${s.doseCalculated ? 'bg-emerald-50 border-emerald-400' : 'bg-amber-50 border-amber-400'}">
          <div class="flex items-center justify-between font-bold text-xs mb-1">
            <span>1. Hitung Dosis Umur Pasien Pediatrik (Wajib)</span>
            <span>${s.doseCalculated ? '✓ Terverifikasi (5 mL = 125 mg)' : 'Belum Dihitung'}</span>
          </div>
          <p class="text-[11px] text-slate-700 mb-2">
            Pasien: An. Dinda (4 tahun, 16 kg). Sirup amoksisilin 125 mg/5 mL. Hitung dosis sekali minum sebelum menakar pelarut.
          </p>
          <div class="flex items-center gap-2">
            <button id="btn-st7-calc-dose" type="button" class="px-3 py-1.5 bg-amber-800 hover:bg-amber-900 text-white rounded-lg font-bold text-xs">
              Hitung &amp; Kunci Dosis Umur (125 mg / 5 mL)
            </button>
          </div>
        </div>

        <!-- LANGKAH 2: TAKAR AIR DI BEAKER GLASS SKALA VOLUME -->
        <div class="p-2.5 rounded-xl border-2 mb-2.5 ${!s.doseCalculated ? 'opacity-50 pointer-events-none bg-slate-100 border-slate-300' : (s.volumePoured === 60 ? 'bg-emerald-50 border-emerald-400' : 'bg-slate-50 border-slate-300')}">
          <div class="flex items-center justify-between font-bold text-xs mb-1">
            <span>2. Takar Air Akuades pada Beaker Glass (Skala Volume)</span>
            <span class="font-mono text-indigo-900">${s.volumePoured} mL / 60 mL Target</span>
          </div>

          <!-- Beaker Glass Visual Skala Volume -->
          <div class="w-full bg-slate-200 rounded-lg h-8 relative overflow-hidden my-2 border border-slate-400">
            <div class="bg-teal-500 h-full transition-all duration-300" style="width: ${(s.volumePoured / 80) * 100}%"></div>
            <div class="absolute inset-0 flex items-center justify-between px-3 text-[10px] font-bold text-slate-800">
              <span>0 mL</span><span>20 mL</span><span>40 mL</span><span class="text-indigo-950 font-black">60 mL (Target)</span><span>80 mL</span>
            </div>
          </div>

          <button id="btn-st7-pour" type="button" class="px-3 py-1.5 bg-teal-800 hover:bg-teal-900 text-white rounded-lg font-bold text-xs">
            💧 Tuang Air Akuades Tepat 60 mL
          </button>
        </div>

        <!-- LANGKAH 3: PILIH ETIKET OBAT -->
        <div class="p-2.5 rounded-xl border-2 mb-3 ${s.volumePoured !== 60 ? 'opacity-50 pointer-events-none bg-slate-100 border-slate-300' : 'bg-slate-50 border-slate-300'}">
          <div class="font-bold text-xs text-slate-900 mb-1.5">3. Pilih Etiket Penandaan Sediaan:</div>
          <div class="grid grid-cols-2 gap-2">
            <button id="btn-st7-label-white" type="button" class="p-2 rounded-xl border-2 text-center transition ${s.labelColor === 'white' ? 'bg-white border-indigo-600 shadow-md font-black text-slate-900' : 'bg-white border-slate-300 text-slate-700'}">
              <span class="text-xs">🏷️ Etiket Putih</span>
              <div class="text-[10px] text-slate-500 mt-0.5">(Sirup / Obat Dalam)</div>
            </button>
            <button id="btn-st7-label-blue" type="button" class="p-2 rounded-xl border-2 text-center transition ${s.labelColor === 'blue' ? 'bg-blue-100 border-blue-600 shadow-md font-black text-blue-950' : 'bg-blue-50 border-blue-300 text-blue-800'}">
              <span class="text-xs">🏷️ Etiket Biru</span>
              <div class="text-[10px] text-blue-600 mt-0.5">(Khusus Obat Luar)</div>
            </button>
          </div>
        </div>

        <button id="btn-st7-submit" type="button" class="w-full py-2 bg-indigo-800 hover:bg-indigo-900 text-white font-bold rounded-xl shadow transition ${!s.labelColor ? 'opacity-50 pointer-events-none' : ''}">
          Selesaikan Compounding &amp; Penyerahan Sirup Kering ✓
        </button>
      </div>
    `;

    document.getElementById("btn-st7-calc-dose").addEventListener("click", () => {
      s.doseCalculated = true;
      recordSimEvent("calc_dose", "Umur 4 th, 125mg/5mL");
      renderInteractiveLabSimulation(6, containerEl);
    });

    document.getElementById("btn-st7-pour").addEventListener("click", () => {
      s.volumePoured = 60;
      recordSimEvent("pour_beaker", "60 mL");
      renderInteractiveLabSimulation(6, containerEl);
    });

    document.getElementById("btn-st7-label-white").addEventListener("click", () => {
      s.labelColor = "white";
      recordSimEvent("select_label", "Putih (Obat Dalam)");
      renderInteractiveLabSimulation(6, containerEl);
    });

    document.getElementById("btn-st7-label-blue").addEventListener("click", () => {
      s.labelColor = "blue";
      recordSimEvent("select_label", "Biru (Obat Luar)");
      renderInteractiveLabSimulation(6, containerEl);
    });

    document.getElementById("btn-st7-submit").addEventListener("click", () => {
      if (s.labelColor !== "white") {
        if (typeof showToast === "function") showToast("Perhatian: Sirup oral harus menggunakan Etiket Putih!", "warning");
        return;
      }
      s.solved = true;
      markSimSolved(6);
      renderInteractiveLabSimulation(6, containerEl);
    });
  }

  // =========================================================================
  // STATION 08 (T4): Rumah Sakit (Data Konsumsi 1 Th & Kerjasama PBF)
  // =========================================================================
  else if (stationIdx === 7) {
    containerEl.innerHTML = `
      <div class="p-3 bg-white border border-slate-300 rounded-2xl shadow-sm text-xs">
        <div class="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-200">
          <span class="font-extrabold text-slate-900">🏥 Evaluasi Pemakaian 1 Th &amp; Kerjasama PBF</span>
          <span class="px-2 py-0.5 rounded text-[10px] font-bold ${s.solved ? 'bg-emerald-800 text-white' : 'bg-amber-100 text-amber-950'}">
            ${s.solved ? 'Restok Disahkan ✓' : 'Evaluasi Stok'}
          </span>
        </div>

        <!-- Rekap Konsumsi 1 Th -->
        <div class="p-2.5 bg-slate-50 border border-slate-300 rounded-xl mb-3 text-[11px] leading-relaxed">
          <div class="font-bold text-slate-900 mb-1">Rekap Pemakaian Seftriakson 1g Injeksi (12 Bulan):</div>
          <div>• Total Konsumsi 1 Tahun: <strong>14.400 vial</strong> (Rata-rata 1.200 vial/bulan).</div>
          <div>• Sisa Stok Riil: <strong>400 vial</strong> (Di bawah Safety Stock 600 vial -> WAJIB RESTOK).</div>
          <div>• Kebutuhan Pengadaan 3 Bulan + Buffer = <strong>4.200 vial</strong>.</div>
        </div>

        <!-- Verifikasi Surat Kerjasama PBF -->
        <div class="space-y-2 mb-3">
          <label class="p-2 rounded-xl border flex items-center gap-2 cursor-pointer bg-slate-50 border-slate-300">
            <input type="checkbox" id="chk-st8-ed" checked>
            <span>Klausul Jaminan ED Minimal 24 Bulan saat Pengiriman</span>
          </label>
          <label class="p-2 rounded-xl border flex items-center gap-2 cursor-pointer bg-slate-50 border-slate-300">
            <input type="checkbox" id="chk-st8-return" checked>
            <span>Klausul Retur Obat Rusak / Mendekati ED (3 Bulan sebelum ED)</span>
          </label>
        </div>

        <button id="btn-st8-submit" type="button" class="w-full py-2 bg-indigo-800 hover:bg-indigo-900 text-white font-bold rounded-xl shadow transition">
          Sahkan Surat Pesanan &amp; Perjanjian Kerjasama PBF ✓
        </button>
      </div>
    `;

    document.getElementById("btn-st8-submit").addEventListener("click", () => {
      s.solved = true;
      markSimSolved(7);
      renderInteractiveLabSimulation(7, containerEl);
    });
  }

  // =========================================================================
  // STATION 09 (T3): Uji Disolusi Terbanding (F2) & Keputusan Karantina
  // =========================================================================
  else if (stationIdx === 8) {
    containerEl.innerHTML = `
      <div class="p-3 bg-white border border-slate-300 rounded-2xl shadow-sm text-xs">
        <div class="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-200">
          <span class="font-extrabold text-slate-900">📉 Uji Disolusi &amp; Status Karantina Bets</span>
          <span class="px-2 py-0.5 rounded text-[10px] font-bold ${s.solved ? 'bg-emerald-800 text-white' : 'bg-amber-100 text-amber-950'}">
            ${s.solved ? 'Keputusan Rilis ✓' : 'Hitung Formula'}
          </span>
        </div>

        <div class="p-2.5 bg-slate-50 border border-slate-300 rounded-xl mb-3 text-[11px] leading-relaxed">
          <div class="font-bold text-slate-900 mb-1">Data Disolusi Tablet Furosemid (Media pH 6.8):</div>
          <div>• Menit 15: Inovator 68%, Produk Kopi 65%</div>
          <div>• Menit 30: Inovator 85%, Produk Kopi 82% (Syarat FI VI: Q30 > 80%)</div>
          <div>• Menit 45: Inovator 96%, Produk Kopi 94%</div>
          <div class="mt-1 font-bold text-teal-800">Hasil Formula: Nilai f2 = 64.2 (> 50 -> Ekivalen In Vitro).</div>
        </div>

        <!-- Tombol Keputusan Karantina -->
        <div class="grid grid-cols-2 gap-2 mb-3">
          <button id="btn-st9-release" type="button" class="p-2.5 rounded-xl border-2 text-center transition ${s.quarantineDecision === 'release' ? 'bg-emerald-100 border-emerald-600 font-black text-emerald-950' : 'bg-slate-50 border-slate-300 hover:bg-slate-100'}">
            <span class="text-xs">✅ Lolos Karantina (Rilis Bets)</span>
            <div class="text-[10px] text-slate-600 mt-0.5">Memenuhi syarat disolusi &amp; f2</div>
          </button>
          <button id="btn-st9-reject" type="button" class="p-2.5 rounded-xl border-2 text-center transition ${s.quarantineDecision === 'reject' ? 'bg-rose-100 border-rose-600 font-black text-rose-950' : 'bg-slate-50 border-slate-300 hover:bg-slate-100'}">
            <span class="text-xs">❌ Tolak Karantina (Investigasi)</span>
            <div class="text-[10px] text-slate-600 mt-0.5">Tidak memenuhi spesifikasi</div>
          </button>
        </div>

        <button id="btn-st9-submit" type="button" class="w-full py-2 bg-indigo-800 hover:bg-indigo-900 text-white font-bold rounded-xl shadow transition ${!s.quarantineDecision ? 'opacity-50 pointer-events-none' : ''}">
          Konfirmasi Keputusan Status Karantina Bets ✓
        </button>
      </div>
    `;

    document.getElementById("btn-st9-release").addEventListener("click", () => {
      s.quarantineDecision = "release";
      renderInteractiveLabSimulation(8, containerEl);
    });
    document.getElementById("btn-st9-reject").addEventListener("click", () => {
      s.quarantineDecision = "reject";
      renderInteractiveLabSimulation(8, containerEl);
    });
    document.getElementById("btn-st9-submit").addEventListener("click", () => {
      s.solved = true;
      markSimSolved(8);
      renderInteractiveLabSimulation(8, containerEl);
    });
  }

  // =========================================================================
  // STATION 10 (T7): Apotek (Resep Interaksi Obat & 3 E-Book Referensi)
  // =========================================================================
  else if (stationIdx === 9) {
    containerEl.innerHTML = `
      <div class="p-3 bg-white border border-slate-300 rounded-2xl shadow-sm text-xs">
        <div class="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-200">
          <span class="font-extrabold text-slate-900">📖 Resep Interaksi Obat &amp; 3 E-Book Referensi</span>
          <span class="px-2 py-0.5 rounded text-[10px] font-bold ${s.solved ? 'bg-emerald-800 text-white' : 'bg-amber-100 text-amber-950'}">
            ${s.solved ? 'Konfirmasi Berhasil ✓' : 'Telaah E-Book'}
          </span>
        </div>

        <div class="p-2.5 bg-slate-50 border border-slate-300 rounded-xl mb-2.5 text-[11px] leading-relaxed">
          <div class="font-bold text-slate-900 mb-0.5">Resep Tn. Sastro (68 tahun):</div>
          <div>• R/ Kaptopril 25 mg tab No. LX (S 2 dd 1 ac)</div>
          <div>• R/ Kalium Diklofenak 50 mg tab No. XX (S 2 dd 1 pc prn)</div>
          <div class="mt-1 text-rose-800 font-bold">Interaksi: ACEI + NSAID berisiko menurunkan efikasi hipotensi &amp; nefrotoksisitas geriatri.</div>
        </div>

        <!-- Tombol Buka 3 E-Book -->
        <div class="mb-3">
          <button id="btn-st10-open-ebook" type="button" class="w-full py-2 bg-indigo-800 hover:bg-indigo-900 text-white font-bold rounded-xl shadow flex items-center justify-center gap-1.5 transition">
            <span>📚</span>
            <span>Buka 3 E-Book Referensi (FI VI, MIMS, Stockley)</span>
          </button>
        </div>

        <!-- Konfirmasi ke Dokter -->
        <div class="p-2.5 rounded-xl border-2 mb-3 ${s.doctorConfirmed ? 'bg-emerald-50 border-emerald-400' : 'bg-slate-50 border-slate-300'}">
          <div class="font-bold text-slate-900 text-xs mb-1">Konfirmasi Dokter / Apoteker Penanggung Jawab:</div>
          <button id="btn-st10-confirm-doctor" type="button" class="px-3 py-1.5 bg-teal-800 hover:bg-teal-900 text-white font-bold rounded-lg text-xs">
            📞 Usulkan Substitusi Kalium Diklofenak ke Parasetamol 500 mg
          </button>
          <div class="text-[11px] text-slate-700 mt-2 ${s.doctorConfirmed ? 'block' : 'hidden'}">
            dr. Hendra menyetujui: "Baik Apoteker, rekomendasi telaah Anda tepat. Ganti kalium diklofenak dengan Parasetamol 500 mg 3x1 prn nyeri."
          </div>
        </div>

        <button id="btn-st10-submit" type="button" class="w-full py-2 bg-indigo-800 hover:bg-indigo-900 text-white font-bold rounded-xl shadow transition ${!s.doctorConfirmed ? 'opacity-50 pointer-events-none' : ''}">
          Sahkan Skrining Resep &amp; Selesaikan Station 10 ✓
        </button>
      </div>
    `;

    document.getElementById("btn-st10-open-ebook").addEventListener("click", () => {
      s.ebookOpened = true;
      if (typeof EBookViewer !== "undefined") {
        EBookViewer.openViewer(10);
      }
    });

    document.getElementById("btn-st10-confirm-doctor").addEventListener("click", () => {
      s.doctorConfirmed = true;
      recordSimEvent("confirm_doctor", "Substitusi ke Parasetamol disetujui");
      renderInteractiveLabSimulation(9, containerEl);
    });

    document.getElementById("btn-st10-submit").addEventListener("click", () => {
      s.solved = true;
      markSimSolved(9);
      renderInteractiveLabSimulation(9, containerEl);
    });
  }
}
