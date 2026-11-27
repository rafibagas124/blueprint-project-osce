// =========================================================================
// REUSABLE E-BOOK REFERENCE VIEWER COMPONENT (UKMPPAI OSCE)
// Menyediakan viewer referensi digital (FI VI, MIMS, Stockley, dll.)
// dengan daftar buku terkonfigurasi per station (Station 10 memiliki 3 buku).
// Menggunakan placeholder informatif ber-kontras WCAG AAA bila file belum diunggah.
// CATATAN HAK CIPTA: Berkas berhak cipta tidak disertakan di repositori.
// =========================================================================

const EBookViewer = (() => {
  let activeStationNo = 10;
  let activeBookIndex = 0;

  // Ikhtisar klinis & farmakoterapi aman untuk preview placeholder
  const CLINICAL_MONOGRAPHS = {
    fi6: {
      title: "Farmakope Indonesia Edisi VI (2020)",
      sections: [
        {
          heading: "Monografi Kaptopril (Captoprilum)",
          body: "Kaptopril mengandung tidak kurang dari 97.5% dan tidak lebih dari 102.0% C9H15NO3S, dihitung terhadap zat yang telah dikeringkan. Rumus molekul: C9H15NO3S. Bobot molekul: 217.29. Pemerian: Serbuk hablur putih atau hampir putih; bau khas seperti belerang. Kelarutan: Mudah larut dalam air, dalam etanol, dalam kloroform, dan dalam metanol."
        },
        {
          heading: "Persyaratan Sediaan Tablet Kaptopril",
          body: "Disolusi: Waktu 20 menit dalam media HCl 0.01 N; toleransi Q tidak kurang dari 80%. Wadah dan penyimpanan: Simpan dalam wadah tertutup rapat, pada suhu ruang terkendali (15°-30°C)."
        }
      ]
    },
    mims: {
      title: "MIMS Petunjuk Konsultasi Edisi Terbaru",
      sections: [
        {
          heading: "Peringatan Interaksi: ACE Inhibitor + NSAID",
          body: "Kombinasi Kaptopril (atau ACE-Inhibitor lain) bersama NSAID (mis. Kalium Diklofenak, Ibuprofen, Meloksikam) menyebabkan penurunan efek antihipertensi melalui inhibisi sintesis prostaglandin renalis, serta meningkatkan risiko nefrotoksisitas berat dan hiperkalemia, terutama pada pasien geriatri atau riwayat penurunan fungsi ginjal."
        },
        {
          heading: "Rekomendasi Terapi Alternatif Analgesik",
          body: "Untuk nyeri sendi/osteoartritis derajat ringan-sedang pada pasien yang mengonsumsi ACE-Inhibitor, pilihan lini pertama analgesik sistemik yang aman terhadap ginjal dan tensi adalah Parasetamol (Asetaminofen) 500-1000 mg tiap 6-8 jam (maksimal 3-4 g/hari)."
        }
      ]
    },
    stockley: {
      title: "Stockley's Drug Interactions (12th Edition)",
      sections: [
        {
          heading: "Mechanism of ACEI - NSAID Interaction",
          body: "Clinical Evidence: Co-administration of NSAIDs blunts the hypotensive effect of captopril by inhibiting renal vasodilatory prostaglandins (PGE2 & PGI2). In patients with compromised renal perfusion (e.g. elderly, dehydrated), concurrent use can precipitate acute renal failure."
        },
        {
          heading: "Management & Clinical Action",
          body: "1. Hindari kombinasi rutin jika memungkinkan.\n2. Konfirmasi ke dokter penulis resep atau apoteker penanggung jawab untuk merekomendasikan substitusi analgesik ke parasetamol.\n3. Jika NSAID mutlak diperlukan, pantau tekanan darah berkala, serum kreatinin, dan kadar kalium darah."
        }
      ]
    }
  };

  function getBooksForStation(stationNo) {
    let cfg = null;
    if (typeof EXAM_CONFIG !== "undefined") {
      cfg = EXAM_CONFIG;
    } else {
      try {
        cfg = require("./exam-config.js").EXAM_CONFIG;
      } catch (e) {}
    }
    if (cfg && cfg.ebooksPerStation) {
      return cfg.ebooksPerStation[stationNo] || [];
    }
    return [];
  }

  function openViewer(stationNo) {
    activeStationNo = stationNo || (window.state ? window.state.currentStationIdx + 1 : 10);
    const books = getBooksForStation(activeStationNo);

    if (books.length === 0) {
      if (typeof showToast === "function") {
        showToast(`Stasiun ${activeStationNo} tidak memiliki e-book referensi terkonfigurasi.`, "info");
      }
      return;
    }

    activeBookIndex = 0;
    renderViewerModal(books);

    const modal = document.getElementById("modal-ebook-viewer");
    if (modal) {
      modal.classList.remove("hidden");
      modal.classList.add("flex");
      document.body.classList.add("overflow-hidden");
    }
  }

  function closeViewer() {
    const modal = document.getElementById("modal-ebook-viewer");
    if (modal) {
      modal.classList.add("hidden");
      modal.classList.remove("flex");
      document.body.classList.remove("overflow-hidden");
    }
  }

  function selectBook(index) {
    activeBookIndex = index;
    const books = getBooksForStation(activeStationNo);
    renderViewerModal(books);
  }

  function renderViewerModal(books) {
    const modal = document.getElementById("modal-ebook-viewer");
    if (!modal) return;

    const currentBook = books[activeBookIndex] || books[0];
    const monograph = CLINICAL_MONOGRAPHS[currentBook.id] || null;

    // Render tab buku
    const tabsHtml = books.map((b, idx) => {
      const isActive = idx === activeBookIndex;
      return `
        <button
          type="button"
          onclick="EBookViewer.selectBook(${idx})"
          class="px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 border-2 ${
            isActive
              ? "bg-[#1e1b4b] text-white border-indigo-400 shadow-md"
              : "bg-slate-100 text-slate-800 border-transparent hover:bg-slate-200"
          }"
        >
          <span>📖</span>
          <span class="truncate max-w-[160px] sm:max-w-[220px]">${b.title}</span>
        </button>
      `;
    }).join("");

    // Konten monografi / preview placeholder
    const sectionsHtml = monograph && monograph.sections
      ? monograph.sections.map(s => `
        <div class="mb-4 bg-slate-50 border border-slate-300 rounded-2xl p-4">
          <h4 class="text-xs font-black text-slate-900 uppercase tracking-wide mb-1.5 flex items-center gap-1.5">
            <span class="text-indigo-800">📌</span> ${s.heading}
          </h4>
          <p class="text-xs text-slate-800 leading-relaxed whitespace-pre-line">${s.body}</p>
        </div>
      `).join("")
      : `
        <div class="p-4 bg-slate-50 border border-slate-300 rounded-2xl text-xs text-slate-800">
          Ringkasan monografi belum dimuat untuk referensi ini.
        </div>
      `;

    modal.innerHTML = `
      <div class="bg-white rounded-3xl max-w-4xl w-full p-5 shadow-2xl border-2 border-indigo-300 max-h-[92vh] flex flex-col">
        <!-- Header -->
        <div class="flex items-start justify-between border-b border-slate-200 pb-3 mb-3 gap-2">
          <div>
            <div class="flex items-center gap-2 mb-1">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-[#1e1b4b] text-white border border-indigo-300">
                E-BOOK REFERENSI RESMI
              </span>
              <span class="text-xs font-bold text-slate-600">Station ${activeStationNo}</span>
            </div>
            <h3 class="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
              <span>📚</span> ${currentBook.title}
            </h3>
            <p class="text-xs text-slate-700 mt-0.5 font-medium">
              ${currentBook.author || "Koleksi Farmasi"} • Tahun ${currentBook.year || "-"}
            </p>
          </div>
          <button
            type="button"
            onclick="EBookViewer.closeViewer()"
            class="text-slate-600 hover:text-slate-900 text-2xl font-black px-2 py-0.5 rounded-lg hover:bg-slate-100 transition"
            aria-label="Tutup Viewer E-Book"
          >
            ✕
          </button>
        </div>

        <!-- Book Tab Navigation -->
        <div class="flex items-center gap-2 overflow-x-auto pb-2 mb-3 border-b border-slate-100 custom-scroll">
          ${tabsHtml}
        </div>

        <!-- Notice Box Hak Cipta & Folder Pengunggahan -->
        <div class="bg-amber-950 border-2 border-amber-400 text-white rounded-2xl p-3 mb-3 text-xs leading-relaxed">
          <div class="font-black text-amber-200 flex items-center gap-1.5 mb-1">
            <span>⚖️</span> PEMBERITAHUAN HAK CIPTA &amp; ARSIP LOKAL DOSEN
          </div>
          <p class="text-amber-100 text-[11px]">
            Buku teks resmi Farmakope Indonesia VI, MIMS, dan Stockley dilindungi hak cipta penerbit. File PDF lengkap ditempatkan oleh Tim Dosen Farmasi pada direktori <code class="bg-black/40 px-1 py-0.5 rounded font-mono text-amber-200">${currentBook.path}</code>. Halaman ini menyajikan monografi ringkas &amp; indeks farmakoterapi esensial untuk pengerjaan station.
          </p>
        </div>

        <!-- Main Viewer Content -->
        <div class="overflow-y-auto custom-scroll flex-1 pr-1 space-y-3">
          <div class="p-3 bg-indigo-50/70 border border-indigo-200 rounded-2xl text-xs text-indigo-950 font-medium">
            <span class="font-bold">Deskripsi Bahan Referensi:</span> ${currentBook.description || "-"}
          </div>

          ${sectionsHtml}
        </div>

        <!-- Footer -->
        <div class="border-t border-slate-200 pt-3 mt-3 flex items-center justify-between">
          <div class="text-[11px] text-slate-700 font-semibold">
            Gunakan informasi ini untuk memverifikasi interaksi obat dan mengonfirmasi penggantian terapi.
          </div>
          <button
            type="button"
            onclick="EBookViewer.closeViewer()"
            class="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs shadow transition"
          >
            Tutup Referensi
          </button>
        </div>
      </div>
    `;
  }

  function updateHUDButton(stationNo) {
    const books = getBooksForStation(stationNo);
    const btn = document.getElementById("btn-ebook-viewer");
    if (!btn) return;

    if (books && books.length > 0) {
      btn.classList.remove("hidden");
      const label = btn.querySelector(".ebook-count-label");
      if (label) {
        label.textContent = `${books.length} E-Book`;
      }
    } else {
      btn.classList.add("hidden");
    }
  }

  return {
    openViewer,
    closeViewer,
    selectBook,
    updateHUDButton,
    getBooksForStation
  };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = { EBookViewer };
}
