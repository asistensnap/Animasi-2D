# Animasi 2D · Adit dan Nara

Studio animasi 2D lokal dengan Remotion, TypeScript dan rig Canvas. Demo 10 detik memperlihatkan gerak kepala, kedipan, rambut, lambaian, hitungan jari, sinkronisasi bibir, kamera, parallax, efek dan subtitle.

[Tonton atau unduh MP4 tanpa suara · 720p · 30 fps](https://raw.githubusercontent.com/asistensnap/Animasi-2D/main/media/adit-nara-30fps.mp4) · [Panduan studio](STUDIO-2D.md) · [Data uji](data/episodes/test-episode.json)

![Adit dan Nara dalam enam frame demo](media/adit-nara.png)

## Mulai

Siapkan Node.js 24, npm, FFmpeg dan ffprobe. Buka terminal di folder repo.

```sh
npm ci
npm run studio
```

Pilih **TestEpisode** untuk melihat animasi atau **RigCalibrator** untuk menyetel posisi layer. Di Windows, setelah instalasi dependensi, Studio juga bisa dibuka lewat `Buka-Studio.cmd`.

Untuk mengekspor dan memeriksa video dari terminal kedua, jalankan

```sh
npm run episode
npm run test:episode
```

Hasil masuk ke `out/test-episode.mp4`. Demo publik dapat dirender dengan musik dan efek lokal. Gerak bibir mengikuti data waktu yang sudah tersedia. Rekaman ElevenLabs tetap privat. Demo berjalan tanpa API key dan tanpa permintaan ke layanan suara.

| Bagian | Sumber |
| --- | --- |
| Adit dan Nara | [Rig Adit](assets/characters/karakter_a/rig.json) · [Rig Nara](assets/characters/karakter_b/rig.json) · [Gambar dan sendi](cast/) |
| Animasi per frame | [Performance.tsx](src/Performance.tsx) · [Episode.tsx](src/Episode.tsx) |
| Kalibrasi | [Komposisi Studio](src/index.tsx) · [Penerapan kalibrasi](scripts/apply-calibration.mjs) |
| Audio | [Rhubarb](scripts/build-lipsync.mjs) · [Timing contoh](scripts/align-eleven.mjs) · [Persiapan ElevenLabs](scripts/prepare-eleven.mjs) |
| Render | [Remotion](scripts/render-episode.mjs) · [Pemeriksaan FFmpeg](scripts/verify.mjs) · [Blender opsional](scripts/blender-25d-scene.py) |

[Bentuk vokal Adit](media/vokal.png) · [Penutupan bibir Nara](media/bibir.png) · [Hitungan satu hingga tiga](media/hitung.png)

## Mesin film dari naskah

Folder [Film](Film/BACA-DULU.md) mengubah naskah teks menjadi film 1080p 60 fps. Mesin mengatur bidikan, ekspresi, gerak bibir, efek, musik dan subtitle. Semuanya berjalan di komputer sendiri.

```sh
npm ci
node scripts/compile-cast.mjs
node Film/mesin/uji.mjs
node Film/mesin/film.mjs cek Film/episode/00-Contoh
```

| Bagian | Berkas |
| --- | --- |
| Cara menulis naskah | [BACA-DULU.md](Film/BACA-DULU.md) |
| Alur lengkap dari naskah sampai film jadi | [ALUR-KERJA.md](Film/ALUR-KERJA.md) |
| Penjelasan dan daftar periksa film anime bergambar | [CARA-KERJA.md](Film/CARA-KERJA.md) |
| Aturan wajib dan pemeriksaan | [SKILL.md](.agents/skills/animasi-2d-film/SKILL.md) |
| Arahan untuk Codex dan Claude | [AGENTS.md](AGENTS.md) · [PROMPT-CODEX.md](Film/PROMPT-CODEX.md) |
| Rig tokoh bergambar | [boneka.mjs](Film/mesin/rig/boneka.mjs) |
| Kamera, transisi dan garis cepat | [sunting.mjs](Film/mesin/sunting.mjs) |
| Pemotong lembar gambar menjadi pose | [bahan-gambar](Film/mesin/bahan-gambar/) |
| Storyboard bernomor, disetujui sebelum membuat video | [storyboard.mjs](Film/mesin/storyboard.mjs) |
| Penggabung scene | [gabung.mjs](Film/editor/gabung.mjs) |
| Perata suara, dialog selalu paling keras | [ratakan_film.py](Film/mesin/ratakan_film.py) |
| Pembuka dan penutup tetap | [pembuka-penutup](Film/pembuka-penutup/) · [lengkap.mjs](Film/editor/lengkap.mjs) |

Gambar tokoh anime, latar, video, naskah film dan rekaman suara tidak disertakan, jadi film anime bergambar hanya bisa dirender di komputer pemiliknya. Mesin naskah tetap jalan dengan tokoh Adit, Nara dan Bu Yati yang digambar dari kode.

## Arsip V4 · Adit di Kantin

![Adit berjalan, menoleh, dan mengangkat ponsel di kantin](media/Adit-Kantin.gif)

[Unduh MP4 tanpa suara · 1080p · 8 detik](https://raw.githubusercontent.com/asistensnap/Animasi-2D/main/media/Adit-Kantin.mp4) · [Lihat gambar satu frame](preview.jpg)

Adit berjalan ke kantin, melirik ke samping, lalu mengangkat ponsel untuk menanyakan pembayaran QRIS. Adegan ini berlangsung delapan detik dalam satu pengambilan gambar dari kepala sampai sepatu.

**Status pratinjau.** [V4 dan panduan kerja](LANJUTKAN.md) memperlihatkan [tangan kiri saat membawa, mengangkat, lalu menurunkan HP](media/tangan-v4.jpg). Gunakan tombol *Detail tangan* di pemutar lokal untuk meninjau gerakannya pada kecepatan 0,5×.

## Menjalankan animasi

Gunakan Node.js 24, npm, dan FFmpeg dengan dukungan libx264 dan AAC. Pastikan perintah `ffmpeg` tersedia di terminal. Jalankan dari direktori proyek.

```sh
npm ci
npm test
npm run render
node src/preview.mjs
```

Buka [pemutar lokal](http://127.0.0.1:47832/) atau buka HTML di folder `out` secara luring. Pemutar mendukung gerak lambat. Server hanya mendengarkan di komputer sendiri, berhenti setelah tiga jam, dan bisa dihentikan lebih cepat dengan Ctrl+C.

- `npm test` menghitung posisi tulang pada 240 frame, menguji letak pergelangan, panjang lengan, posisi HP dan titik tumpu telapak kaki dan menghasilkan enam gambar sampel.
- `npm run render` membuat MP4 1920 × 1080 pada 30 fps dengan bunyi langkah dan suasana halaman sekolah.
- Tanpa berkas suara pribadi, nama hasilnya `out/Adit-Kantin-visual.mp4`. Gerak mulut tetap mengikuti waktu dialog contoh.

## Dubbing lokal

Bila memiliki rekaman yang boleh dipakai, letakkan di `private/voice1.mp3` sebelum menjalankan render. Nama hasilnya menjadi `out/Adit-Kantin.mp4`. Suara dimulai pada detik 0,90. Sesuaikan titik vokal dan penutupan bibir di `src/sound.mjs` bila durasi rekaman berubah. Jika mengganti penyedia suara, perbarui juga kredit di `render.mjs` dan `preview.mjs`.

Naskah uji berbunyi “Eh, jangan nengok. Pura-pura nggak lihat aja.” Setelah jeda, Adit bertanya “Bisa QRIS, Bang?” QRIS dilafalkan “kris”. Versi uji lokal memakai suara sintetis Angkasa dari ElevenLabs untuk evaluasi nonkomersial. Berkas suara dan data akun tidak disertakan. Render berjalan secara lokal tanpa koneksi ke layanan suara.

## Mengubah adegan

| Berkas | Isi |
| --- | --- |
| `src/adit-v3.png`, `src/rig.js` | Lembar karakter Adit dan bagian tubuh pada rig V1 |
| `src/motion.js` | Tujuh langkah, tekukan lutut, proyeksi kamera Three.js, arah pandang dan ayunan tangan |
| `src/portrait.js` | Putaran kepala hingga 35°, garis rahang, leher, rambut dan kacamata |
| `src/phone.js` | Genggaman ponsel yang mengikuti pergelangan tangan kiri |
| `src/courtyard.js` | Ilustrasi kantin dan gerakan daun |
| `src/sound.mjs` | Gerak mulut, bunyi langkah dan pencampuran audio |
| `src/render.mjs`, `src/preview.mjs` | Ekspor video dan pemutar HTML |

Proyeksi menggunakan [Three.js](https://github.com/mrdoob/three.js), penggambaran menggunakan [Canvas](https://github.com/Brooooooklyn/canvas), dan ekspor menggunakan [FFmpeg](https://ffmpeg.org/). Lisensi Three.js tersedia di `THREE-LICENSE.txt`.
