// =========================================================================
// MAIN OSCE APPLICATION CONTROLLER
// Login Gate, Camera Controller, Input Handlers, Main Loop
// =========================================================================

const state = {
  isLoggedIn: false,
  userProfile: {
    name: "Kandidat Mahasiswa",
    nim: "2024-08001",
    gender: "male",
    role: "student"
  },
  clientId: "cand_" + Math.random().toString(36).substring(2, 9),
  wing: 0, // 0 = Koridor A, 1 = Koridor B
  corridorCode: "", // Kode koridor yang diinput saat login (KOR-A-xxxx / KOR-B-xxxx)
  roomId: null,
  assessorPin: "",
  examMode: "practice",
  movementMode: "hybrid",
  cameraMode: "third",
  voiceEnabled: true,
  sceneView: "corridor",
  currentStationIdx: 0,
  phase: "prep",
  timerSeconds: 30,
  hasWarned3Min: false,
  isDevMode: false,
  isSeated: false,
  hasReadInstruction: false,
  stationProgress: STATIONS.map(() => ({
    completed: false,
    dialogDone: false,
    labDone: false,
    decisionDone: false,
    score: 0
  })),
  player: {
    x: 0, y: 1.65, z: 10.5,
    yaw: 0, pitch: 0,
    targetX: null, targetZ: null, targetYaw: null
  },
  keys: { w: false, a: false, s: false, d: false }
};

let scene, camera, renderer;
let corridorGroup, roomGroup, wingBGroup;
let localAvatar = null;
let animFrameId = null;

// =========================================================================
// VALIDASI KODE KORIDOR: menentukan wing (A=0, B=1) dari kode yang dosen beri
// Format bebas: "KOR-A-xxxx", "KORIDOR-B", "A", "B", dll.
// Server dapat memasukkan kode custom yang mengandung huruf A atau B
// =========================================================================
const CORRIDOR_CODES_A = new Set(); // terisi dari server via WebSocket atau .env
const CORRIDOR_CODES_B = new Set();

function detectWingFromCode(code = "") {
  const upper = code.toUpperCase().trim();
  // Cek exact match kode custom dulu (dari server)
  if (CORRIDOR_CODES_A.has(upper)) return 0;
  if (CORRIDOR_CODES_B.has(upper)) return 1;
  // Heuristik: kode mengandung "-A" / " A" / "KORA" / "KORIDOR A" → wing 0
  if (/[-\s_]A($|\d)/i.test(upper) || upper.endsWith("-A") || upper === "A") return 0;
  if (/[-\s_]B($|\d)/i.test(upper) || upper.endsWith("-B") || upper === "B") return 1;
  // Fallback: ada substring "KOR-A" atau "KOR-B"
  if (upper.includes("KOR-A") || upper.includes("KORA") || upper.includes("KORIDOR-A") || upper.includes("KORIDOR A")) return 0;
  if (upper.includes("KOR-B") || upper.includes("KORB") || upper.includes("KORIDOR-B") || upper.includes("KORIDOR B")) return 1;
  return -1; // tidak valid
}

// =========================================================================
// CEK PROXIMITY STASIUN: mahasiswa hanya bisa masuk jika berada di dekat
// stasiun YANG SEDANG DIJADWALKAN — bukan stasiun lain
// =========================================================================
function isNearCurrentStation() {
  const anchor = station3DAnchors[state.currentStationIdx];
  if (!anchor) return true; // jika anchor tidak ada, izinkan (pratik)
  const doorX = anchor.doorPos.x + wingOffsetX();
  const doorZ = anchor.doorPos.z;
  const dx = state.player.x - doorX;
  const dz = state.player.z - doorZ;
  const dist = Math.sqrt(dx * dx + dz * dz);
  return dist < 3.8; // radius 3.8 meter dari pintu stasiun
}

// =========================================================================
// AUDIO SYSTEM
// =========================================================================
let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) audioCtx = new AudioContextClass();
  }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
}

function playBell(type = "chime") {
  if (!state.voiceEnabled) return;
  try {
    ensureAudio();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    if (type === "chime") {
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.setValueAtTime(880, now + 0.18);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      osc.start(now);
      osc.stop(now + 0.65);
    } else if (type === "click") {
      osc.frequency.setValueAtTime(720, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.12);
    }
  } catch (e) {}
}

function speakAnnouncement(text) {
  if (!state.voiceEnabled) return;
  try {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "id-ID";
      utter.rate = 0.98;
      utter.pitch = 1.02;
      window.speechSynthesis.speak(utter);
    }
  } catch (e) {}
}

// Helper Offset lateral agar peserta bersamaan di station yang sama berdiri berdampingan
function getClientOffset(scale = 0.42) {
  if (!state.clientId) return 0;
  let hash = 0;
  for (let i = 0; i < state.clientId.length; i++) {
    hash = (hash * 31 + state.clientId.charCodeAt(i)) & 0xffff;
  }
  return ((hash % 3) - 1) * scale;
}

// =========================================================================
// INIT THREE.JS 3D WORLD
// =========================================================================
function initThreeJS() {
  const container = document.getElementById("canvas-container");
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1e293b);
  scene.fog = new THREE.FogExp2(0x1e293b, 0.022);

  camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.rotation.order = "YXZ";

  const rendererAttempts = [
    { mode: "high-performance", opts: { antialias: true, alpha: false, powerPreference: "high-performance" }, shadow: true, maxDpr: 2 },
    { mode: "fallback-default", opts: { antialias: false, alpha: false }, shadow: false, maxDpr: 1 },
    { mode: "fallback-low-power", opts: { antialias: false, alpha: false, powerPreference: "low-power" }, shadow: false, maxDpr: 1 }
  ];

  let selectedAttempt = null;
  let lastInitError = null;

  for (const attempt of rendererAttempts) {
    try {
      renderer = new THREE.WebGLRenderer(attempt.opts);
      selectedAttempt = attempt;
      console.info(`[WebGL] mode: ${attempt.mode}`);
      break;
    } catch (err) {
      lastInitError = err;
      renderer = null;
    }
  }

  if (!renderer) {
    throw (lastInitError || new Error("Semua percobaan inisialisasi WebGL gagal"));
  }

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(selectedAttempt.shadow ? Math.min(window.devicePixelRatio, 2) : 1);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.82;
  if (selectedAttempt.shadow) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  } else {
    renderer.shadowMap.enabled = false;
  }
  container.innerHTML = "";
  container.appendChild(renderer.domElement);

  if (typeof createProceduralHDRIEnvironment === "function") {
    scene.environment = createProceduralHDRIEnvironment(renderer);
  }

  const ambient = new THREE.AmbientLight(0xfff8ef, 0.45);
  scene.add(ambient);

  const dirLight = new THREE.DirectionalLight(0xfff5e0, 0.48);
  dirLight.position.set(4, 10, 8);
  dirLight.castShadow = true;
  scene.add(dirLight);

  // Cahaya biru lembut dari atas (simulasi lampu TL klinik)
  const fillLight = new THREE.DirectionalLight(0xe8f4fd, 0.20);
  fillLight.position.set(-3, 8, -5);
  scene.add(fillLight);

  corridorGroup = new THREE.Group();
  roomGroup = new THREE.Group();
  roomGroup.visible = false;
  scene.add(corridorGroup);
  scene.add(roomGroup);

  buildCorridor3D(corridorGroup);

  // KORIDOR B: salinan lengkap (pintu, kursi, papan petunjuk, lampu) di sisi sumbu-X
  wingBGroup = new THREE.Group();
  wingBGroup.position.x = WING_DX;
  buildCorridor3D(wingBGroup, true);
  corridorGroup.add(wingBGroup);

  buildRoom3D(roomGroup);
  updateDoorStatusLamps("prep", 0);

  // Set default initial camera position facing down corridor
  camera.position.set(0, 2.3, 13);
  camera.lookAt(0, 1.4, 0);

  // START 3D ANIMATION / RENDER LOOP SEGERA
  if (!animFrameId) {
    animate();
  }
}

// =========================================================================
// LOGIN ERROR HELPER (Aman XSS, role="alert")
// =========================================================================
function showLoginError(message) {
  const el = document.getElementById("login-error");
  if (el) {
    el.textContent = message;
    el.classList.remove("hidden");
  }
}

function clearLoginError() {
  const el = document.getElementById("login-error");
  if (el) {
    el.textContent = "";
    el.classList.add("hidden");
  }
}

if (typeof window !== "undefined") {
  window.showLoginError = showLoginError;
  window.clearLoginError = clearLoginError;
}

// =========================================================================
// LOGIN & SETUP AVATAR SESUAI GENDER & IDENTITAS RESMI DARI SERVER
// Mahasiswa: NIM + Token -> Data Nama, Gender, Koridor diambil dari Server Store
// Asesor: Username + Password -> Autentikasi JWT
// =========================================================================
async function handleLoginSubmit() {
  clearLoginError();

  if (typeof window !== "undefined" && window.__webglReady === false) {
    const err = window.__threeInitError;
    const isWebgl = !err || /webgl|context/i.test(err && err.message ? err.message : "");
    const msg = isWebgl
      ? "Grafik 3D (WebGL) gagal dimulai. Jalankan aplikasi lewat F5 di VS Code (pilih 'OSCE: Demo') agar terbuka di Chrome bersih, atau coba Microsoft Edge. Alternatif: aktifkan akselerasi hardware di pengaturan browser (chrome://settings/system)."
      : "Terjadi kesalahan saat memuat dunia 3D: " + (err && err.message ? err.message : "Error") + ". Buka Console (F12) untuk detail.";
    showLoginError(msg);
    return;
  }

  const roleInput = document.getElementById("login-select-role").value;
  const btnSubmit = document.getElementById("btn-login-submit");
  const originalBtnText = btnSubmit ? btnSubmit.textContent : "Masuk ke Simulasi Ujian OSCE →";

  if (roleInput === "student") {
    const nimInput = document.getElementById("login-input-nim").value.trim();
    const tokenInput = document.getElementById("login-input-token").value.trim();

    if (!nimInput || !tokenInput) {
      const errMsg = "Harap masukkan NIM dan Token Ujian!";
      showLoginError(errMsg);
      showToast(errMsg, "warning");
      return;
    }

    try {
      if (btnSubmit) {
        btnSubmit.disabled = true;
        btnSubmit.textContent = "Memproses...";
      }

      const res = await fetch("/api/auth/login-student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nim: nimInput, token: tokenInput })
      });
      const data = await res.json();
      if (!res.ok) {
        const errMsg = data.error || "NIM atau token ujian tidak valid.";
        showLoginError(errMsg);
        showToast(errMsg, "error");
        return;
      }

      state.jwtToken = data.token;
      try { sessionStorage.setItem("osce_jwt", data.token); } catch (e) {}

      // Ambil identitas otoritatif dari server
      const st = data.student;
      state.userProfile.name = st.nama;
      state.userProfile.nim = st.nim;
      state.userProfile.gender = (st.gender === "P" || st.gender === "female") ? "female" : "male";
      state.userProfile.role = "student";
      state.userProfile.seat = st.seat;
      state.userProfile.group = st.group;
      state.corridorCode = st.corridor;
      state.wing = st.corridor === "KOR-B" ? 1 : 0;

      // Tampilkan hasil verifikasi identitas (hanya-baca) pada kartu HUD
      const card = document.getElementById("hud-student-card");
      if (card) {
        card.classList.remove("hidden");
        const elName = document.getElementById("hud-student-name");
        const elNim = document.getElementById("hud-student-nim");
        const elCorridor = document.getElementById("hud-student-corridor");
        const elGender = document.getElementById("hud-student-gender-badge");
        if (elName) elName.textContent = st.nama;
        if (elNim) elNim.textContent = st.nim;
        if (elCorridor) elCorridor.textContent = `${st.corridor} (Seat ${st.seat})`;
        if (elGender) elGender.textContent = st.gender === "P" ? "Perempuan" : "Laki-laki";
      }

      showToast(`Login berhasil. Selamat datang, ${st.nama} (${st.corridor})!`, "success");
      if (typeof ExamAPI !== "undefined" && ExamAPI.fetchProgress) {
        ExamAPI.fetchProgress().catch((e) => console.warn("[Progress] Gagal memuat progres awal:", e.message));
      }
    } catch (err) {
      const netErrMsg = "Tidak bisa terhubung ke server. Pastikan server sudah berjalan (F5 di VS Code) dan alamatnya http://localhost:8080.";
      showLoginError(netErrMsg);
      showToast(netErrMsg, "error");
      return;
    } finally {
      if (btnSubmit) {
        btnSubmit.disabled = false;
        btnSubmit.textContent = originalBtnText;
      }
    }
  } else {
    // Role: Assessor
    const userInput = document.getElementById("login-input-assessor-user").value.trim();
    const passInput = document.getElementById("login-input-assessor-pass").value;

    if (!userInput || !passInput) {
      const errMsg = "Harap masukkan Username dan Password Asesor!";
      showLoginError(errMsg);
      showToast(errMsg, "warning");
      return;
    }

    try {
      if (btnSubmit) {
        btnSubmit.disabled = true;
        btnSubmit.textContent = "Memproses...";
      }

      const res = await fetch("/api/auth/login-assessor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: userInput, password: passInput })
      });
      const data = await res.json();
      if (!res.ok) {
        const errMsg = data.error || "Username atau password asesor salah.";
        showLoginError(errMsg);
        showToast(errMsg, "error");
        return;
      }

      state.jwtToken = data.token;
      try { sessionStorage.setItem("osce_jwt", data.token); } catch (e) {}

      state.userProfile.name = data.user.nama;
      state.userProfile.nim = data.user.username;
      state.userProfile.gender = "male";
      state.userProfile.role = data.user.role || "assessor";
      state.corridorCode = "DOSEN-ALL";
      state.wing = 0;

      showToast(`Selamat datang, ${data.user.nama}! Panel Asesor aktif.`, "success");
    } catch (err) {
      const netErrMsg = "Tidak bisa terhubung ke server. Pastikan server sudah berjalan (F5 di VS Code) dan alamatnya http://localhost:8080.";
      showLoginError(netErrMsg);
      showToast(netErrMsg, "error");
      return;
    } finally {
      if (btnSubmit) {
        btnSubmit.disabled = false;
        btnSubmit.textContent = originalBtnText;
      }
    }
  }

  completeLoginSession(roleInput);
}

// Inisialisasi dunia 3D & UI setelah login berhasil (Normal atau Dev-Access)
function completeLoginSession(roleInput) {
  state.isLoggedIn = true;
  if (typeof syncActiveStations === "function") syncActiveStations(state.wing);
  if (typeof randomizeStationOptionsForCandidate === "function") {
    randomizeStationOptionsForCandidate(state.userProfile.nim);
  }
  if (typeof startAmbientHVAC === "function") {
    startAmbientHVAC();
  }
  if (typeof showOnboardingTutorialOverlay === "function") {
    showOnboardingTutorialOverlay(false);
  }

  // Tutup Modal Login
  const loginModal = document.getElementById("modal-login");
  if (loginModal) {
    loginModal.classList.add("hidden");
    loginModal.classList.remove("flex");
  }

  // Inisialisasi Avatar 3D Karakter Lokal
  if (localAvatar && corridorGroup && roomGroup) {
    corridorGroup.remove(localAvatar.root);
    roomGroup.remove(localAvatar.root);
  }

  if (typeof createDetailedHumanoidAvatar === "function" && corridorGroup) {
    localAvatar = createDetailedHumanoidAvatar({
      name: state.userProfile.name,
      nim: state.userProfile.nim,
      gender: state.userProfile.gender,
      role: state.userProfile.role,
      isLocal: true,
      coatColor: 0xffffff,
      pantsColor: 0x1e293b,
      shoesColor: 0x09090b
    });
    corridorGroup.add(localAvatar.root);
  }

  // Inisialisasi 9 Teman Mahasiswa Sekoridor & Multiplayer
  if (typeof initPeerAvatars === "function" && corridorGroup) initPeerAvatars(corridorGroup);
  if (typeof initMultiplayerSync === "function") initMultiplayerSync();
  if (typeof initAssessorSystem === "function") initAssessorSystem();

  // Bawa ke Station 01
  if (typeof moveCameraToStationWaitingSpot === "function") moveCameraToStationWaitingSpot(0, true);
  if (typeof startPrepPhase === "function") startPrepPhase();

  // Pastikan render loop aktif
  if (!animFrameId && typeof animate === "function") {
    animate();
  }

  // Update telemetry & HUD badge
  const roleBadge = document.getElementById("hud-mode-badge");
  if (roleBadge) {
    if (state.isDevMode) {
      roleBadge.textContent = (roleInput === "assessor") ? "Dev Asesor Penguji" : "Dev Kandidat Peserta";
      roleBadge.className = "text-amber-950 font-black";
    } else {
      roleBadge.textContent = (roleInput === "assessor") ? "Mode Asesor Penguji" : "Kandidat Peserta";
      roleBadge.className = (roleInput === "assessor") ? "text-amber-900 font-black" : "text-teal-950 font-black";
    }
  }

  if (typeof playBell === "function") playBell("chime");
  if (typeof speakAnnouncement === "function") speakAnnouncement(`Selamat datang di OSCE Center, ${state.userProfile.name}. Waktu persiapan dimulai.`);
  if (typeof updateHUD === "function") updateHUD();
}

// Memeriksa tautan pemeliharaan developer lewat URL hash (#dev=<SECRET>&as=assessor|student)
// SEGERA menghapus rahasia dari address bar / history peramban
async function checkDevAccessLink() {
  if (typeof window === "undefined" || !window.location || !window.location.hash) return false;
  const hashStr = window.location.hash.startsWith("#") ? window.location.hash.slice(1) : window.location.hash;
  if (!hashStr.includes("dev=")) return false;

  const params = new URLSearchParams(hashStr);
  const secret = params.get("dev");
  const asRole = params.get("as") || "student";

  // SEGERA bersihkan fragment hash agar rahasia tidak tertinggal di URL bar / history
  try {
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    } else {
      window.location.hash = "";
    }
  } catch (e) {}

  if (!secret) return false;

  try {
    const res = await fetch("/api/auth/dev-access", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, as: asRole })
    });
    const data = await res.json();
    if (!res.ok) {
      showLoginError(data.error || "Akses developer tidak valid atau fitur dinonaktifkan.");
      return false;
    }

    state.jwtToken = data.token;
    state.isDevMode = true;
    try { sessionStorage.setItem("osce_jwt", data.token); } catch (e) {}

    // Tampilkan banner permanen MODE DEV pada HUD (WCAG AAA)
    const devBanner = document.getElementById("hud-dev-banner");
    if (devBanner) devBanner.classList.remove("hidden");

    if (asRole === "assessor") {
      const u = data.user;
      state.userProfile.name = u.nama;
      state.userProfile.role = "assessor";
      state.userProfile.nim = "DEV-KOOR";
      state.userProfile.gender = "male";
      state.corridorCode = "KOR-A";
      state.wing = 0;
    } else {
      const st = data.student;
      state.userProfile.name = st.nama;
      state.userProfile.nim = st.nim;
      state.userProfile.gender = (st.gender === "P" || st.gender === "female") ? "female" : "male";
      state.userProfile.role = "student";
      state.userProfile.seat = st.seat || 1;
      state.userProfile.group = st.group || "GRP-DEV";
      state.corridorCode = st.corridor || "KOR-A";
      state.wing = st.corridor === "KOR-B" ? 1 : 0;
    }

    completeLoginSession(asRole);
    showToast(`Akses developer aktif sebagai ${asRole.toUpperCase()}!`, "info");
    return true;
  } catch (err) {
    showLoginError("Gagal menghubungi server untuk autentikasi dev-access.");
    return false;
  }
}

// =========================================================================
// PERGERAKAN & DUDUK PRESISI PADA KURSI KLINIK BIRU (TIDAK MELAYANG)
// =========================================================================
function moveCameraToStationWaitingSpot(stationIdx, instant = false) {
  const anchor = station3DAnchors[stationIdx];
  if (!anchor) return;
  state.sceneView = "corridor";
  corridorGroup.visible = true;
  roomGroup.visible = false;
  document.getElementById("btn-exit-room").classList.add("hidden");

  const lateralOffset = getClientOffset(0.42);
  const targetX = anchor.standPos.x + (anchor.isRightSide ? -lateralOffset : lateralOffset) + wingOffsetX();
  const targetZ = anchor.standPos.z;

  if (instant) {
    state.player.x = targetX;
    state.player.y = 1.65;
    state.player.z = targetZ;
    state.player.yaw = anchor.standYaw;
    state.player.pitch = -0.05;
    state.player.targetX = null;
    state.player.targetZ = null;
    state.player.targetYaw = null;
  } else {
    state.player.targetX = targetX;
    state.player.targetZ = targetZ;
    state.player.targetYaw = anchor.standYaw;
  }
  state.isSeated = false;

  if (localAvatar) {
    if (!corridorGroup.children.includes(localAvatar.root)) {
      roomGroup.remove(localAvatar.root);
      corridorGroup.add(localAvatar.root);
    }
    localAvatar.root.position.set(state.player.x, 0, state.player.z);
    localAvatar.root.rotation.y = state.player.yaw;
    localAvatar.nameSprite.updateText(STATIONS[stationIdx].code);
    localAvatar.isSeated = false;
  }
  broadcastLocalPlayer();
  updateHUD();
}

// DUDUK DI KURSI TUNGGU (DUDUKAN PAS PADA KURSI BIRU)
function sitOnWaitingChair() {
  const anchor = station3DAnchors[state.currentStationIdx];
  if (!anchor) return;
  if (state.userProfile.role !== "assessor" && !isNearCurrentStation()) {
    showToast(`⛔ Kursi ini milik stasiun lain! Silakan menuju kursi stasiun giliran Anda (${STATIONS[state.currentStationIdx].code}).`, "warning");
    return;
  }
  playBell("click");
  state.isSeated = true;

  // Letakkan koordinat tepat di pusat kursi klinik
  state.player.x = anchor.xChair + wingOffsetX();
  state.player.y = 1.65;
  state.player.z = anchor.chairZ;
  state.player.yaw = anchor.isRightSide ? -Math.PI / 2 : Math.PI / 2;
  state.player.pitch = 0.08;

  if (localAvatar) {
    localAvatar.root.position.set(state.player.x, 0, anchor.chairZ);
    localAvatar.root.rotation.y = state.player.yaw;
    localAvatar.isSeated = true;
    localAvatar.updateAnimation(false, true, 0.016);
  }

  broadcastLocalPlayer();
  updateSubtitle(`Anda duduk di kursi tunggu ${STATIONS[state.currentStationIdx].code}. Tekan [E] atau tombol di tengah bawah untuk membaca Petunjuk Peserta.`);
  updateHUD();
}

function enterStationRoom() {
  if (state.phase === "prep") {
    if (state.examMode === "practice" || state.userProfile.role === "assessor") {
      startWorkPhase();
    } else {
      updateSubtitle("Mode Ujian Resmi: Pintu masih terkunci hingga waktu persiapan (60 detik) selesai.");
      showToast("Pintu masih terkunci! Anda sedang dalam waktu persiapan membaca instruksi.", "warning");
      return;
    }
  }

  // Validasi ketat giliran stasiun & posisi
  if (state.userProfile.role !== "assessor" && !isNearCurrentStation()) {
    showToast(`⛔ Akses Ditolak: Anda berada di stasiun yang salah! Giliran Anda saat ini adalah ${STATIONS[state.currentStationIdx].code}.`, "warning");
    updateSubtitle(`Pintu ini terkunci! Stasiun giliran Anda saat ini adalah ${STATIONS[state.currentStationIdx].code}. Silakan kembali.`);
    playBell("click");
    return;
  }

  if (typeof playDoorSFX === "function") playDoorSFX(true);
  if (typeof updateRoomStationEquipment === "function") updateRoomStationEquipment(state.currentStationIdx);
  if (typeof logCandidateEvent === "function") logCandidateEvent("enter_room", { stationIdx: state.currentStationIdx });
  state.sceneView = "room";
  state.isSeated = false;
  state.isExitingRoom = false;
  corridorGroup.visible = false;
  roomGroup.visible = true;

  const roomOffsetX = getClientOffset(0.5);
  state.player.x = roomOffsetX;
  state.player.y = 1.65;
  state.player.z = 1.85;
  state.player.yaw = 0;
  state.player.pitch = -0.06;
  state.player.targetX = null;
  state.player.targetZ = null;
  document.getElementById("btn-exit-room").classList.remove("hidden");

  if (localAvatar) {
    corridorGroup.remove(localAvatar.root);
    roomGroup.add(localAvatar.root);
    localAvatar.root.position.set(roomOffsetX, 0, 1.85);
    localAvatar.root.rotation.y = 0;
    localAvatar.isSeated = false;
  }
  broadcastLocalPlayer();

  // Animasi pintu berayun menutup di belakang pemain saat masuk ruangan
  if (typeof triggerRoomDoorAnimation === "function") {
    if (roomInteriorDoorGroup && roomInteriorDoorGroup.userData && roomInteriorDoorGroup.userData.leafPivot) {
      roomInteriorDoorGroup.userData.leafPivot.rotation.y = -Math.PI * 0.38;
    }
    triggerRoomDoorAnimation(false, 450);
  }

  const st = STATIONS[state.currentStationIdx];
  updateSubtitle(`Anda berada di dalam ${st.code} (${st.title}). Klik objek atau tekan [E] untuk menyelesaikan tugas.`);

  // Musik relaksasi prosedural di ruang istirahat (Station 5)
  const isRestStation = (typeof EXAM_CONFIG !== "undefined" && EXAM_CONFIG.restStationIdx !== undefined)
    ? state.currentStationIdx === EXAM_CONFIG.restStationIdx
    : state.currentStationIdx === 4;
  if (isRestStation && typeof RestStationAudio !== "undefined") {
    RestStationAudio.start();
  }

  updateHUD();
}

function requestExitStationRoom() {
  if (state.sceneView !== "room" || state.isExitingRoom) return;
  state.isExitingRoom = true;
  if (typeof triggerRoomDoorAnimation === "function") {
    triggerRoomDoorAnimation(true, 300);
    setTimeout(() => exitStationRoomToCorridor(), 280);
  } else {
    exitStationRoomToCorridor();
  }
}

function exitStationRoomToCorridor() {
  if (state.sceneView !== "room") return;
  state.isExitingRoom = false;
  if (typeof RestStationAudio !== "undefined") RestStationAudio.stop();
  if (typeof playDoorSFX === "function") playDoorSFX(false);
  if (typeof logCandidateEvent === "function") logCandidateEvent("exit_room", { stationIdx: state.currentStationIdx });
  if (localAvatar) {
    roomGroup.remove(localAvatar.root);
    corridorGroup.add(localAvatar.root);
  }
  // Saat peserta keluar kembali ke koridor setelah berada di dalam ruangan, lampu di atas pintu kembali MERAH
  if (state.stationProgress[state.currentStationIdx]) {
    state.stationProgress[state.currentStationIdx].completed = true;
  }
  updateDoorStatusLamps(state.phase, state.currentStationIdx);
  moveCameraToStationWaitingSpot(state.currentStationIdx, true);
  broadcastLocalPlayer();
  updateSubtitle(`Anda kembali ke koridor di depan ${STATIONS[state.currentStationIdx].code}. Lampu pintu kembali MERAH (Terkunci / Selesai).`);
}

function toggleCameraView() {
  state.cameraMode = (state.cameraMode === "third") ? "first" : "third";
  const hint = document.getElementById("cam-hint-label");
  if (hint) {
    hint.textContent = (state.cameraMode === "third") ? "Kamera Orang ke-3" : "Kamera Orang ke-1";
  }
  if (localAvatar) {
    localAvatar.root.visible = (state.cameraMode === "third");
  }
}

// Offset sumbu-X sayap koridor aktif (Koridor A = 0, Koridor B = WING_DX)
function wingOffsetX() { return state.wing === 1 ? WING_DX : 0; }
if (typeof window !== "undefined") {
  window.wingOffsetX = wingOffsetX;
  window.requestExitStationRoom = requestExitStationRoom;
  window.exitStationRoomToCorridor = exitStationRoomToCorridor;
}

// 3D Screen Projection untuk penanda tombol
function project3DToScreen(vec3, applyWing = false) {
  const v = vec3.clone();
  if (applyWing) v.x += wingOffsetX();
  v.project(camera);
  if (v.z > 1) return null;
  const x = (v.x * 0.5 + 0.5) * window.innerWidth;
  const y = (-(v.y * 0.5) + 0.5) * window.innerHeight;
  return { x, y };
}

function update3DFloatingMarkers() {
  const chairMarker = document.getElementById("chair-marker");
  const doorMarker = document.getElementById("door-marker");
  const roomDoorMarker = document.getElementById("room-marker-door");
  const npcMarker = document.getElementById("room-marker-npc");
  const labMarker = document.getElementById("room-marker-lab");
  const deskMarker = document.getElementById("room-marker-desk");
  const st = STATIONS[state.currentStationIdx];

  if (state.sceneView === "corridor") {
    npcMarker.classList.add("hidden");
    labMarker.classList.add("hidden");
    deskMarker.classList.add("hidden");
    if (roomDoorMarker) roomDoorMarker.classList.add("hidden");

    const anchor = station3DAnchors[state.currentStationIdx];
    if (!anchor) return;

    const chairScreen = project3DToScreen(anchor.chairPos, true);
    if (chairScreen && !state.isSeated) {
      chairMarker.classList.remove("hidden");
      chairMarker.style.left = `${chairScreen.x}px`;
      chairMarker.style.top = `${chairScreen.y}px`;
      document.getElementById("chair-marker-station").textContent = st.code;
    } else {
      chairMarker.classList.add("hidden");
    }

    const doorScreen = project3DToScreen(anchor.doorPos, true);
    if (doorScreen) {
      doorMarker.classList.remove("hidden");
      doorMarker.style.left = `${doorScreen.x}px`;
      doorMarker.style.top = `${doorScreen.y}px`;
      document.getElementById("door-marker-text").textContent =
        (state.phase === "prep") ? "Baca Petunjuk Peserta" : "Masuk Ruangan Station";
    } else {
      doorMarker.classList.add("hidden");
    }
  } else {
    chairMarker.classList.add("hidden");
    doorMarker.classList.add("hidden");

    // Exit door marker di dinding depan stasiun (x = 0, z = 3.355)
    const distToDoor = Math.hypot(state.player.x - 0, state.player.z - 3.355);
    if (roomDoorMarker) {
      if (distToDoor <= 2.2) {
        const doorScreen = project3DToScreen(new THREE.Vector3(0, 1.65, 3.355));
        if (doorScreen) {
          roomDoorMarker.classList.remove("hidden");
          roomDoorMarker.style.left = `${doorScreen.x}px`;
          roomDoorMarker.style.top = `${doorScreen.y}px`;
        } else {
          roomDoorMarker.classList.add("hidden");
        }
      } else {
        roomDoorMarker.classList.add("hidden");
      }
    }

    const npcPos = project3DToScreen(new THREE.Vector3(-0.25, 2.05, -2.25));
    if (npcPos) {
      npcMarker.classList.remove("hidden");
      npcMarker.style.left = `${npcPos.x}px`;
      npcMarker.style.top = `${npcPos.y}px`;
      document.getElementById("room-npc-label").textContent = st.npcName;
    }

    const labPos = project3DToScreen(new THREE.Vector3(-1.75, 1.45, -1.2));
    if (labPos) {
      labMarker.classList.remove("hidden");
      labMarker.style.left = `${labPos.x}px`;
      labMarker.style.top = `${labPos.y}px`;
    }

    const deskPos = project3DToScreen(new THREE.Vector3(0.55, 1.35, -1.2));
    if (deskPos) {
      deskMarker.classList.remove("hidden");
      deskMarker.style.left = `${deskPos.x}px`;
      deskMarker.style.top = `${deskPos.y}px`;
    }
  }
}

// =========================================================================
// TIMER & PHASE ENGINE
// =========================================================================
function formatTime(sec) {
  const m = Math.floor(Math.max(0, sec) / 60);
  const s = Math.max(0, sec) % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function startPrepPhase() {
  state.phase = "prep";
  state.hasWarned3Min = false;
  const warnEl = document.getElementById("hud-warning-banner");
  if (warnEl) warnEl.classList.add("hidden");
  const readSec = (typeof EXAM_CONFIG !== "undefined")
    ? (state.examMode === "practice" ? EXAM_CONFIG.practiceReadSeconds : EXAM_CONFIG.readSeconds)
    : ((state.examMode === "practice") ? 30 : 60);
  state.timerSeconds = readSec;
  updateDoorStatusLamps("prep", state.currentStationIdx);
  if (typeof setPeerBotsPhase === "function") setPeerBotsPhase("prep");
  const st = STATIONS[state.currentStationIdx];
  updateSubtitle(`Waktu membaca instruksi (${state.timerSeconds} detik). Giliran Anda: ${st.code}. Lampu pintu MERAH (Belum boleh masuk).`);
  updateHUD();
}

function startWorkPhase() {
  state.phase = "work";
  state.hasWarned3Min = false;
  const warnEl = document.getElementById("hud-warning-banner");
  if (warnEl) warnEl.classList.add("hidden");
  const workSec = (typeof EXAM_CONFIG !== "undefined")
    ? (state.examMode === "practice" ? EXAM_CONFIG.practiceWorkSeconds : EXAM_CONFIG.workSeconds)
    : ((state.examMode === "practice") ? 180 : 540);
  state.timerSeconds = workSec;
  // Pastikan apabila stasiun ini belum selesai dikerjakan di putaran ini, lampu menyala HIJAU TERANG
  if (state.stationProgress[state.currentStationIdx]) {
    state.stationProgress[state.currentStationIdx].completed = false;
  }
  updateDoorStatusLamps("work", state.currentStationIdx);
  if (typeof setPeerBotsPhase === "function") setPeerBotsPhase("work");
  playBell("chime");
  const st = STATIONS[state.currentStationIdx];
  speakAnnouncement(`Waktu membaca instruksi selesai. Silakan memasuki ${st.code}.`);
  updateSubtitle(`🟢 SILAKAN MEMASUKI STASIUN / RUANGAN (${st.code})! Lampu atas pintu menyala HIJAU. Tekan [E] untuk masuk.`);
  updateHUD();
}

function advanceToNextStation() {
  playBell("chime");
  if (typeof RestStationAudio !== "undefined") RestStationAudio.stop();
  state.hasWarned3Min = false;
  const warnEl = document.getElementById("hud-warning-banner");
  if (warnEl) warnEl.classList.add("hidden");
  const nextIdx = (state.currentStationIdx + 1) % STATIONS.length;
  state.currentStationIdx = nextIdx;
  state.hasReadInstruction = false;
  selectedDecision = null;

  // Rotasi teman mahasiswa sekoridor
  rotatePeerBots();

  if (state.movementMode === "auto" || state.movementMode === "hybrid") {
    moveCameraToStationWaitingSpot(nextIdx, false);
  } else {
    moveCameraToStationWaitingSpot(nextIdx, true);
  }

  startPrepPhase();
  speakAnnouncement(`Silakan berpindah menuju ${STATIONS[nextIdx].code}.`);
}

// Timer Loop 1 detik
setInterval(() => {
  if (!state.isLoggedIn) return;
  if (state.timerSeconds > 0) {
    state.timerSeconds--;

    // Peringatan sisa 3 menit (180 detik) pada fase pengerjaan stasiun
    const warnLimit = (typeof EXAM_CONFIG !== "undefined" && EXAM_CONFIG.warningAtSeconds) ? EXAM_CONFIG.warningAtSeconds : 180;
    if (state.phase === "work" && state.timerSeconds <= warnLimit && !state.hasWarned3Min) {
      state.hasWarned3Min = true;
      const warnEl = document.getElementById("hud-warning-banner");
      if (warnEl) warnEl.classList.remove("hidden");
      playBell("chime");
      speakAnnouncement("Peringatan: Waktu pengerjaan stasiun tersisa 3 menit.");
    }
  } else {
    if (state.phase === "prep") startWorkPhase();
    else if (state.phase === "work") advanceToNextStation();
  }
  const formatted = formatTime(state.timerSeconds);
  const timerEl = document.getElementById("hud-timer");
  if (timerEl) timerEl.textContent = formatted;
  updateCorridorDigitalClock(formatted);
}, 1000);

// =========================================================================
// HUD & MODAL HELPERS
// =========================================================================
function updateSubtitle(text) {
  const el = document.getElementById("hud-subtitle-banner");
  if (el) el.textContent = text;
}

function updateHUD() {
  const st = STATIONS[state.currentStationIdx];
  document.getElementById("hud-station-title").textContent = st.code;
  document.getElementById("hud-station-subtitle").textContent = `${st.area}: ${st.title}`;
  document.getElementById("hud-phase-label").textContent = (state.phase === "prep") ? "Waktu persiapan" : "Waktu kerja";

  const completedCount = state.stationProgress.filter(p => p.completed).length;
  document.getElementById("hud-progress-count").textContent = `${completedCount}/10 selesai`;

  const actionBtn = document.getElementById("btn-context-action");
  const actionLabel = document.getElementById("context-action-label");

  if (state.sceneView === "corridor") {
    if (!state.isSeated && state.phase === "prep") {
      actionLabel.textContent = `Duduk — ${st.code}`;
      actionBtn.classList.remove("hidden");
    } else if (state.phase === "prep") {
      actionLabel.textContent = `Baca Petunjuk — ${st.code}`;
      actionBtn.classList.remove("hidden");
    } else {
      actionLabel.textContent = `Masuk Ruangan — ${st.code}`;
      actionBtn.classList.remove("hidden");
    }
  } else {
    const distToExit = Math.hypot(state.player.x - 0, state.player.z - 3.355);
    if (distToExit <= 2.2) {
      actionLabel.textContent = "Keluar ke Koridor";
    } else {
      actionLabel.textContent = `Buka Lembar Kerja — ${st.code}`;
    }
    actionBtn.classList.remove("hidden");
  }

  if (typeof updateAssessorHUD === "function") {
    updateAssessorHUD();
  }

  // Kontrol audio stasiun istirahat (Station 5)
  const isRestStation = (typeof EXAM_CONFIG !== "undefined" && EXAM_CONFIG.restStationIdx !== undefined)
    ? state.currentStationIdx === EXAM_CONFIG.restStationIdx
    : state.currentStationIdx === 4;
  const btnRestAudio = document.getElementById("btn-rest-audio-toggle");
  if (btnRestAudio) {
    if (isRestStation) {
      btnRestAudio.classList.remove("hidden");
    } else {
      btnRestAudio.classList.add("hidden");
    }
  }

  // Kontrol tombol e-book viewer
  if (typeof EBookViewer !== "undefined" && typeof EBookViewer.updateHUDButton === "function") {
    EBookViewer.updateHUDButton(state.currentStationIdx + 1);
  }
}

function triggerPrimaryContextAction() {
  if (state.sceneView === "corridor") {
    if (!state.isSeated && state.phase === "prep") {
      sitOnWaitingChair();
    } else if (state.phase === "prep" && !state.hasReadInstruction) {
      openInstructionModal();
    } else if (state.phase === "work") {
      enterStationRoom();
    } else {
      openInstructionModal();
    }
  } else {
    const distToExit = Math.hypot(state.player.x - 0, state.player.z - 3.355);
    if (distToExit <= 2.2) {
      requestExitStationRoom();
    } else {
      openWorkstationModal("form");
    }
  }
}

// =========================================================================
// MAIN ANIMATION LOOP
// =========================================================================
function animate() {
  animFrameId = requestAnimationFrame(animate);

  if (typeof updateRoomDoorAnimation === "function") {
    updateRoomDoorAnimation();
  }

  const moveSpeed = 0.085;
  const turnSpeed = 0.032;

  if (state.keys.w || state.keys.s || state.keys.a || state.keys.d) {
    state.player.targetX = null;
    state.player.targetZ = null;
    state.player.targetYaw = null;
    if (state.isSeated) {
      state.isSeated = false;
      state.player.y = 1.65;
    }
  }

  if (state.keys.w) {
    state.player.x -= Math.sin(state.player.yaw) * moveSpeed;
    state.player.z -= Math.cos(state.player.yaw) * moveSpeed;
  }
  if (state.keys.s) {
    state.player.x += Math.sin(state.player.yaw) * moveSpeed;
    state.player.z += Math.cos(state.player.yaw) * moveSpeed;
  }
  if (state.keys.a) state.player.yaw += turnSpeed;
  if (state.keys.d) state.player.yaw -= turnSpeed;

  clampPlayerPosition();

  // Smooth auto-glide ke stasiun
  if (state.player.targetX !== null && state.player.targetZ !== null) {
    state.player.x += (state.player.targetX - state.player.x) * 0.08;
    state.player.z += (state.player.targetZ - state.player.z) * 0.08;
    if (state.player.targetYaw !== null) {
      state.player.yaw += (state.player.targetYaw - state.player.yaw) * 0.08;
    }
    if (Math.abs(state.player.targetX - state.player.x) < 0.03 && Math.abs(state.player.targetZ - state.player.z) < 0.03) {
      state.player.targetX = null;
      state.player.targetZ = null;
      state.player.targetYaw = null;
    }
  }

  // Penguji duduk tegak di kursinya (tidak ada gerak naik-turun agar tidak "melayang")
  if (roomAvatarNpc && state.sceneView === "room") {
    roomAvatarNpc.updateAnimation(false, true, 0.016);
  }

  const isMoving = Boolean(
    state.keys.w || state.keys.s || state.keys.a || state.keys.d ||
    (state.player.targetX !== null && state.player.targetZ !== null)
  );

  // Update Avatar Lokal
  if (localAvatar) {
    localAvatar.root.visible = (state.cameraMode === "third");
    if (!state.isSeated) {
      localAvatar.root.position.set(state.player.x, 0, state.player.z);
      localAvatar.root.rotation.y = state.player.yaw;
    }
    localAvatar.updateAnimation(isMoving, state.isSeated, 0.016);
  }

  // Update Peer Candidate Bots
  if (typeof updatePeerBotsAnimation === "function") {
    updatePeerBotsAnimation(0.016);
  } else {
    peerBots.forEach((bot) => {
      bot.avatar.updateAnimation(false, bot.avatar.isSeated, 0.016);
    });
  }

  // Update Remote Multi-Tab Players
  remoteAvatars.forEach((rem) => {
    if (rem.targetX !== null && rem.targetZ !== null) {
      rem.root.position.x += (rem.targetX - rem.root.position.x) * 0.15;
      rem.root.position.z += (rem.targetZ - rem.root.position.z) * 0.15;
      if (rem.targetYaw !== null) {
        rem.root.rotation.y += (rem.targetYaw - rem.root.rotation.y) * 0.15;
      }
    }
    rem.updateAnimation(rem.isMoving, rem.isSeated, 0.016);
  });

  // Posisi Kamera (Orang ke-3 vs Orang ke-1)
  if (camera && renderer) {
    if (state.cameraMode === "third") {
      const dist = 2.4;
      const height = 0.65;
      const camX = state.player.x + Math.sin(state.player.yaw) * dist;
      const camZ = state.player.z + Math.cos(state.player.yaw) * dist;
      const camY = (state.isSeated ? 1.25 : 1.65) + height + state.player.pitch * 1.35;
      camera.position.set(camX, camY, camZ);
      camera.lookAt(state.player.x, (state.isSeated ? 0.95 : 1.35) + state.player.pitch * 0.4, state.player.z);
    } else {
      camera.position.set(state.player.x, state.isSeated ? 1.18 : 1.65, state.player.z);
      camera.rotation.y = state.player.yaw;
      camera.rotation.x = state.player.pitch;
    }
    renderer.render(scene, camera);
    update3DFloatingMarkers();
    if (typeof updateStation3DEquipmentAnimation === "function") updateStation3DEquipmentAnimation(0.016);
    if (typeof playFootstepSFX === "function") playFootstepSFX(0.016, isMoving);
    if (typeof updateLiveMinimap === "function") updateLiveMinimap();
  }
}

// Window Onload Entrypoint
window.onload = function () {
  try {
    wireEvents();
  } catch (err) {
    console.error("[Init] Gagal memasang event listener:", err);
  }

  // Periksa apakah terdapat URL hash untuk akses pemeliharaan developer (#dev=<SECRET>&as=...)
  try {
    checkDevAccessLink();
  } catch (err) {
    console.error("[Init] Gagal memproses tautan developer:", err);
  }

  try {
    initThreeJS();
    window.__webglReady = true;
  } catch (err) {
    console.error("[Init] Three.js / WebGL gagal:", err);
    window.__webglReady = false;
    window.__threeInitError = err;
    const isWebgl = /webgl|context/i.test(err && err.message ? err.message : "");
    const msg = isWebgl
      ? "Grafik 3D (WebGL) gagal dimulai. Jalankan aplikasi lewat F5 di VS Code (pilih 'OSCE: Demo') agar terbuka di Chrome bersih, atau coba Microsoft Edge. Alternatif: aktifkan akselerasi hardware di pengaturan browser (chrome://settings/system)."
      : "Terjadi kesalahan saat memuat dunia 3D: " + (err && err.message ? err.message : "Error") + ". Buka Console (F12) untuk detail.";
    showLoginError(msg);
  }

  if (window.__webglReady && typeof renderer !== "undefined" && renderer) {
    if (typeof initUxPolishSystem === "function") initUxPolishSystem();
    if (!animFrameId) {
      animate();
    }
  }
};

