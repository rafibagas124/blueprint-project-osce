// =========================================================================
// PROCEDURAL WEBAUDIO AMBIENT SYNTHESIZER — STATION 05 (REST ROOM)
// Menghasilkan musik relaksasi prosedural akor mengambang (ambient chords)
// tanpa menggunakan sampel audio, MP3 eksternal, atau materi berhak cipta.
// Dilengkapi kontrol volume lembut (<= 0.15) dan toggle mute/unmute.
// =========================================================================

const RestStationAudio = (() => {
  let ctx = null;
  let isPlaying = false;
  let isMuted = false;
  let masterGain = null;
  let activeNodes = [];
  let chordTimer = null;
  let chordIndex = 0;

  // Progresi akor ambient lembut (Frekuensi dalam Hz):
  // 1. Cmaj7: C3 (130.81), G3 (196.00), B3 (246.94), E4 (329.63)
  // 2. Fmaj7: F3 (174.61), A3 (220.00), C4 (261.63), E4 (329.63)
  // 3. Am7:   A2 (110.00), E3 (164.81), G3 (196.00), C4 (261.63)
  // 4. Gsus4: G2 (98.00),  D3 (146.83), G3 (196.00), C4 (261.63)
  const CHORDS = [
    [130.81, 196.00, 246.94, 329.63],
    [174.61, 220.00, 261.63, 329.63],
    [110.00, 164.81, 196.00, 261.63],
    [98.00, 146.83, 196.00, 261.63]
  ];

  function getAudioContext() {
    if (!ctx && typeof window !== "undefined") {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playChord(frequencies, durationSec = 6.0) {
    const ac = getAudioContext();
    if (!ac) return;

    const now = ac.currentTime;

    // Filter lowpass hangat agar tidak menusuk telinga
    const filter = ac.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(550, now);
    filter.Q.setValueAtTime(1.0, now);

    // Node gain untuk envelope akor
    const chordGain = ac.createGain();
    chordGain.gain.setValueAtTime(0.0001, now);
    chordGain.gain.exponentialRampToValueAtTime(0.12, now + 1.8);
    chordGain.gain.setValueAtTime(0.12, now + durationSec - 1.8);
    chordGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    chordGain.connect(filter);
    filter.connect(masterGain);

    const oscs = frequencies.map((freq, idx) => {
      const osc = ac.createOscillator();
      // Gunakan kombinasi sine dan triangle untuk tekstur hangat
      osc.type = idx % 2 === 0 ? "sine" : "triangle";
      // Sedikit detune halus untuk efek chorus mengambang
      const detuneCents = (idx - 1.5) * 4;
      osc.detune.setValueAtTime(detuneCents, now);
      osc.frequency.setValueAtTime(freq, now);
      osc.connect(chordGain);
      osc.start(now);
      osc.stop(now + durationSec + 0.1);
      return osc;
    });

    activeNodes.push({ chordGain, filter, oscs });

    // Bersihkan node yang telah selesai
    setTimeout(() => {
      activeNodes = activeNodes.filter(n => n.chordGain !== chordGain);
    }, (durationSec + 0.5) * 1000);
  }

  function scheduleNextChord() {
    if (!isPlaying) return;
    const chord = CHORDS[chordIndex % CHORDS.length];
    chordIndex++;
    playChord(chord, 6.5);
    chordTimer = setTimeout(scheduleNextChord, 5800);
  }

  function start() {
    if (isPlaying) return;
    const ac = getAudioContext();
    if (!ac) return;

    isPlaying = true;

    if (!masterGain) {
      masterGain = ac.createGain();
      masterGain.gain.setValueAtTime(isMuted ? 0 : 0.15, ac.currentTime);
      masterGain.connect(ac.destination);
    } else {
      masterGain.gain.setValueAtTime(isMuted ? 0 : 0.15, ac.currentTime);
    }

    chordIndex = 0;
    scheduleNextChord();
    updateToggleButtonUI();
  }

  function stop() {
    isPlaying = false;
    if (chordTimer) {
      clearTimeout(chordTimer);
      chordTimer = null;
    }
    const ac = getAudioContext();
    if (ac && masterGain) {
      const now = ac.currentTime;
      masterGain.gain.setTargetAtTime(0, now, 0.4);
    }
    activeNodes.forEach(n => {
      try {
        n.oscs.forEach(o => o.stop());
      } catch (e) {}
    });
    activeNodes = [];
    updateToggleButtonUI();
  }

  function toggleMute() {
    isMuted = !isMuted;
    const ac = getAudioContext();
    if (ac && masterGain) {
      const now = ac.currentTime;
      masterGain.gain.setTargetAtTime(isMuted ? 0 : 0.15, now, 0.1);
    }
    updateToggleButtonUI();
    return isMuted;
  }

  function updateToggleButtonUI() {
    if (typeof document === "undefined") return;
    const btn = document.getElementById("btn-rest-audio-toggle");
    if (!btn) return;
    const icon = btn.querySelector(".audio-icon");
    const label = btn.querySelector(".audio-label");
    if (isMuted) {
      if (icon) icon.textContent = "🔇";
      if (label) label.textContent = "Musik: Mati";
      btn.setAttribute("aria-label", "Bunyikan musik relaksasi");
      btn.classList.add("opacity-75");
    } else {
      if (icon) icon.textContent = "🎵";
      if (label) label.textContent = "Musik: Aktif";
      btn.setAttribute("aria-label", "Bisukan musik relaksasi");
      btn.classList.remove("opacity-75");
    }
  }

  return {
    start,
    stop,
    toggleMute,
    isPlaying: () => isPlaying,
    isMuted: () => isMuted,
    updateToggleButtonUI
  };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = { RestStationAudio };
}
