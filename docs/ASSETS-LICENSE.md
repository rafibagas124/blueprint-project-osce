# Lisensi dan Panduan Aset 3D Avatar (OSCE Center 3D)

Dokumen ini mencatat seluruh aset 3D dan pustaka eksternal yang digunakan pada sistem avatar humanoid semi-realistis projek OSCE Center 3D, beserta lisensi dan petunjuk pemasangannya.

---

## 1. Pustaka Pihak Ketiga (Vendor)

| File | Sumber Asli | Pembuat / Pengembang | Lisensi | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `vendor/three.min.js` | [three.js r128](https://github.com/mrdoob/three.js/tree/r128) | Three.js Authors (Ricardo Cabello / mrdoob) | **MIT** | Pustaka rendering WebGL utama |
| `vendor/GLTFLoader.js` | [three.js r128 examples/js/loaders/GLTFLoader.js](https://raw.githubusercontent.com/mrdoob/three.js/r128/examples/js/loaders/GLTFLoader.js) | Three.js Authors | **MIT** | Loader model 3D glTF / GLB versi non-module r128 |
| `vendor/SkeletonUtils.js` | [three.js r128 examples/js/utils/SkeletonUtils.js](https://raw.githubusercontent.com/mrdoob/three.js/r128/examples/js/utils/SkeletonUtils.js) | Three.js Authors | **MIT** | Utilitas clone skeletal mesh untuk sharing model di multiplayer |

---

## 2. Aset Model Avatar (assets/avatars/ dan vendor/avatars/)

| Aset File | Sumber | Pembuat / Lisensi | Spesifikasi & Kegunaan |
| :--- | :--- | :--- | :--- |
| `base_humanoid.glb` | Three.js Samples (`Xbot.glb`) | Three.js Authors / **MIT License** | Rigged skeletal mesh dengan animasi idle/walk bawaan sebagai basis model GLB |
| `male.glb` *(Opsional)* | Unduhan Pengguna / CC0 / CC-BY | Lihat bagian 3 di bawah | Karakter laki-laki jas dokter (Snelli) |
| `female.glb` *(Opsional)* | Unduhan Pengguna / CC0 / CC-BY | Lihat bagian 3 di bawah | Karakter perempuan non-hijab jas dokter |
| `female-hijab.glb` *(Opsional)* | Unduhan Pengguna / CC0 / CC-BY | Lihat bagian 3 di bawah | Karakter perempuan berhijab syar'i medis |

---

## 3. Panduan Unduh Mandiri Model Tambahan (Jika Diperlukan)

Sistem avatar telah dilengkapi **Fallback Prosedural Canggih** (`createSemiRealisticHumanoidAvatar` dan `createClassicHumanoidAvatar`). Jika file GLB kustom belum tersedia, aplikasi akan langsung merender avatar semi-realistis secara otomatis tanpa galat.

Bagi reviewer atau pengembang yang ingin menaruh model GLB eksternal khusus berorientasi manusia realistis:

1. **Format File**: Format `.glb` (glTF binary).
2. **Lokasi Penyimpanan**:
   - `assets/avatars/male.glb` (untuk avatar pria)
   - `assets/avatars/female.glb` (untuk avatar wanita)
   - `assets/avatars/female-hijab.glb` (untuk avatar wanita berhijab)
3. **Batasan Aset (Performance Budget)**:
   - Ukuran file maksimal: $\le 5\text{ MB}$ per model.
   - Resolusi tekstur maksimal: $1024 \times 1024$ piksel.
   - Jumlah segitiga geometri (triangles): $\le 15.000$ tris.
   - Rigging: Humanoid standard (Mixamo / Rigify / Biped) dengan tulang utama `Hips`, `Spine`, `Head`, `UpperArm`, `LowerArm`, `Thigh`, `Calf`.
4. **Sumber Berlisensi Bebas yang Direkomendasikan**:
   - [Quaternius (CC0 Public Domain)](https://quaternius.com/)
   - [Ready Player Me (Free Creative Commons / Permissive)](https://readyplayer.me/)
   - [Kenney Game Assets (CC0)](https://kenney.nl/)
   - [OpenGameArt (CC0 / CC-BY)](https://opengameart.org/)

> [!IMPORTANT]
> DILARANG KERAS mengekstrak aset dari game komersial (seperti GTA V/GTA Series, The Sims, atau game berhak cipta lainnya). Semua aset yang didistribusikan ke repositori wajib memenuhi lisensi terbuka CC0, CC-BY, atau MIT.
