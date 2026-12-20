# Studio Animasi 2D

Gunakan Node.js 24, npm, FFmpeg dan ffprobe. Resolver di `scripts/common.mjs` memeriksa `tools/ffmpeg` dan `tools/ffmpeg/bin` sebelum PATH. Remotion mengunduh peramban headless saat render pertama. Koneksi internet diperlukan saat pemasangan.

## Alur kerja

| Perintah | Hasil |
| --- | --- |
| `npm ci` | Instalasi sesuai package-lock.json |
| `npm run check` | Kompilasi rig, persiapan cue, validasi dan pemeriksaan TypeScript |
| `npm run studio` | TestEpisode dan RigCalibrator |
| `npm run episode` | Render H.264 + AAC, pemeriksaan decode, durasi dan volume |
| `npm run test:episode` | Uji 300 frame demo, layer, urutan vokal dan M/B/P |
| `npm run review` | Lembar gerakan, ekspresi dan hitungan jari dari MP4 demo |
| `npm run verify` | Pemeriksaan MP4 yang telah dirender |
| `npm test`, `npm run render` | Tes dan ekspor adegan kantin V4 |

Hasil render, laporan dan gambar pemeriksaan berada di `out/`. Perintah render menerima jalur JSON sebagai argumen, misalnya `npm run episode -- data/episodes/test-episode.json`. Template memakai satuan detik dan koordinat piksel. Ikuti [skema episode](data/episodes/episode.schema.json) dan [skema rig](data/rig.schema.json). Waktu kamera dimulai dari nol lalu bertambah. Pusat kamera, zoom dan blur dapat diatur di setiap keyframe. Beri jeda antardialog agar subtitle terbaca.

## Karakter

Adit dan Nara masing-masing memakai 31 layer di `assets/characters/karakter_a` dan `assets/characters/karakter_b`. Bidang transparan berukuran 400 × 640 dengan titik asal di kiri atas. Layer arm_left adalah lengan kiri karakter. PNG transparan dengan nama dasar sama dan rasio yang sesuai didahulukan dari SVG.

`src/Performance.tsx` memakai sendi dari `cast/` untuk penampilan khusus dua karakter pada demo. Ia mengatur tatapan mata, putaran kepala, gerak rambut, pengucapan, napas, lambaian dan jari. Kode sumber dirakit oleh esbuild lewat `scripts/compile-cast.mjs`. Gerak khusus ini memakai pivot root dan offset dari rig. Sendi leher dan bahu berada di kode karakter. Untuk audio biasa dan rig dengan PNG pengganti, `src/Rig.tsx` memakai layer dan pivot yang bisa dikalibrasi.

Buka **RigCalibrator** di Studio. Pilih tokoh, pose, mata dan mulut melalui Props. Titik merah menandai pivot. Masukkan selisih posisi dalam piksel lalu klik **Unduh kalibrasi**. Terapkan JSON yang diunduh dengan perintah berikut, sesuaikan jalur berkas di komputer sendiri.

```sh
node scripts/apply-calibration.mjs karakter_a-kalibrasi.json
npm run validate
```

Cadangan ada di `out/`. Kembalikan nilai selisih di Props ke nol. Untuk melengkapi layer awal yang hilang gunakan `npm run assets`. Opsi `-- --replace-starter` menimpa desain dan kalibrasi awal.

## Audio dan sinkronisasi

Demo publik memuat musik dan efek sintetis lokal. Bila WAV privat tidak tersedia, tiga baris uji memakai `data/demo-duration.json`, `data/eleven-words.json` dan koreksi bentuk mulut dari `scripts/align-eleven.mjs`. Tidak ada suara dialog dalam mode ini. Rekaman sumber memakai Angkasa untuk Adit dan Caca untuk Nara. [Konfigurasi suara](data/eleven-takes.json) menyimpan ID suara publik dan jeda yang dipotong. Tidak ada panggilan TTS otomatis atau pemakaian kredit saat render.

Untuk memasang kembali take yang sesuai di mesin sendiri, letakkan `vokal1.mp3`, `bibir1.mp3` dan `gerak1.mp3` di `private/eleven/`. Jalankan `npm run prepare:eleven` lalu render. Setelahnya `npm run qa:dubbing` membandingkan posisi gelombang audio di MP4 dengan sumber. Perbandingan ini mengukur waktu audio saja.

Untuk rekaman lain, pasang [Rhubarb Lip Sync](https://github.com/DanielSWolf/rhubarb-lip-sync/releases/tag/v1.14.0) sesuai OS. Letakkan binary bersama folder res di `tools/rhubarb/` atau gunakan PATH. Siapkan satu WAV, M4A atau MP3 bersih per baris di `assets/audio/dialog/`. Gunakan nama baru dan ubah properti audio di JSON, misalnya `dialog/tes-baru.wav`. Sesuaikan teks, aktor, durasi dan waktu mulai. Render otomatis mengubah audio ke mono 48 kHz dan menjalankan Rhubarb phonetic GHX. Hasil berada di `data/lipsync/`. Akurasi bahasa Indonesia perlu ditinjau untuk tiap pengisi suara.

Jangan publikasikan folder private, keluaran dubbing, file .env, atau rekaman pengguna. Jalankan Studio hanya di lingkungan tepercaya karena isi assets disajikan ke browser.

## Perangkat opsional

- [Skill Remotion resmi](https://github.com/remotion-dev/skills/tree/5aa7ec5dea3e3f8dcb97345393b05a4f43648e1a/skills) dapat disalin ke `.agents/skills/` untuk pendampingan di editor.
- [Blender MCP](https://github.com/ahujasid/blender-mcp) menyediakan addon.py. Contoh konfigurasi Codex dan Antigravity untuk [uvx](https://github.com/astral-sh/uv) ada di `tools/blender-mcp/`. Pendaftaran MCP dilakukan terpisah.
- `blender --background --python scripts/blender-25d-scene.py` membuat scene dari PNG statis, kamera depth of field dan lampu. Tambahkan `-- --night` untuk versi malam. Skrip ini belum diuji di Blender. Pipeline Remotion bekerja mandiri.
