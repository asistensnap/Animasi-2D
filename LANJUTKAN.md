# Animasi 2D · Melanjutkan proyek

Versi aktif ada di [Studio Adit dan Nara](STUDIO-2D.md). Jalankan `npm ci`, kemudian `npm run studio`. Gunakan `npm run episode` untuk video uji 10 detik dan `npm run test:episode` untuk memeriksa hasilnya. Pertahankan desain kasual dari `cast/adit.js`, `cast/nara.js` dan `cast/casual.js`. Jangan sertakan audio privat dalam publikasi.

## Arsip V4 · Adit di Kantin

Panduan di bawah berlaku untuk adegan lama delapan detik. Perintah `npm test` dan `npm run render` tetap menjalankan V4.

## Tujuan

Buat serial animasi 2D Indonesia dengan karakter orisinal yang konsisten dan alur produksi lokal yang bisa diulang. Dhot Design dan Rizky Riplay merupakan referensi ritme komedi dan kualitas gambar. Pertahankan desain Adit yang sudah dipilih, termasuk siluet, seragam, warna, kacamata, tas, rambut dan proporsi Rigging V1. Proyek ini berdiri sendiri. Jangan campur dengan proyek lain, mengganti model karakter atau menghasilkan klip lewat generator video berbayar.

## Apa yang disimpan GitHub

[Animasi-2D](https://github.com/asistensnap/Animasi-2D) adalah sumber kode, aset Adit, riwayat revisi, dan contoh hasil tanpa audio. Setiap commit menyimpan titik pemulihan. V3 adalah 6fb1e77. V4 mengoreksi tangan saat turun. Cek versi dari git log dan isi src/phone.js yang memuat leftForearm. Unduh versi yang diminta pada salinan kerja terpisah. Jangan menimpa pekerjaan lokal, menyentuh repositori lain, mengunggah data pribadi, atau push tanpa arahan pemilik.

## Dari gambar sampai MP4

1. Baca README.md dan lihat src/adit-v3.png sebagai lembar model. Angka pada nama PNG menandai versi gambar. src/rig.js menggambar bagian tubuh dan mendefinisikan induk tiap tulang. Pertahankan gambar dan rig dasar.
2. src/motion.js mengatur waktu langkah, proyeksi Three.js, gerak tubuh, tatapan, siku, dan pergelangan. Kanan dan kiri mengikuti tubuh Adit. Tangan kiri berada di kanan layar. src/portrait.js menggambar putaran wajah, leher dan rambut. src/phone.js menggambar lengan bawah, tangan dan HP. src/courtyard.js menggambar latar kantin.
3. src/sound.mjs memadukan efek langkah, suara suasana, dan gerak bibir. Dialog lokal memakai ElevenLabs Angkasa, Eleven v4, stability 0.50 dan similarity 0.75. Pertahankan jeda serta durasi. Rekaman asli dan MP4 bersuara berada di komputer pemilik. Jangan meminta kredensial, membuat suara baru, atau memakai layanan berbayar. Tanpa private/voice1.mp3, render lokal menghasilkan efek suara dan gerak bibir perkiraan. Video di media/ sengaja tanpa audio.
4. Gunakan Node 24 dan FFmpeg dengan libx264 serta AAC. Di folder salinan, jalankan npm ci, npm test, lalu npm run render. src/render.mjs memakai @napi-rs/canvas untuk menggambar 240 frame dan FFmpeg untuk mengemasnya menjadi MP4 1920 × 1080, 30 fps. Jalankan node src/preview.mjs --offline untuk membuat pemutar HTML di out/. Blender tidak dibutuhkan.
5. Bandingkan hasil dengan media/Adit-Kantin.mp4, media/tangan-v4.jpg dan media/Adit-Kantin.gif. Simpan eksperimen terpisah. Laporkan commit yang dibaca, hasil uji nyata dan batas lingkungan. Jika render tidak tersedia, identifikasi dengan jelas gambar atau file yang berhasil diperiksa.

## Pemeriksaan V4 sebelum lanjut adegan

V4 adalah pratinjau untuk dinilai pemilik. Perhatikan pergelangan dan jari terutama saat HP turun. Acuan pengamatan adalah [pose membawa HP di sisi paha](https://www.rokform.com/products/iphone-17-pro-max-rugged-case). Tidak ada foto referensi yang disertakan. Jangan mengganti gambar dengan foto.

- Detik 0–4,7 dan 7,9–8. Punggung tangan kiri tampak, ibu jari di sisi paha, empat jari menutup bagian belakang HP. HP miring melintasi genggaman. Lengan mengikuti langkah dengan ringan.
- Detik 4,77–5,75. Siku menekuk ke depan, HP naik melewati pinggang dan mengarah ke dada. Jari dan HP bergerak bersama tanpa berpindah tangan.
- Detik 5,75–6,79. Adit berkata “Bisa QRIS, Bang?” Layar menghadap Adit. Jari tidak boleh menutupi lensa.
- Detik 6,79–7,87. Periksa gerakan turun perlahan hingga kembali di paha. Lihat kedua sisi siku, panjang lengan, kontak jari, dan arah HP. Pastikan tangan tidak patah, menembus badan atau berganti sisi.

Tampilkan hasil seluruh badan serta detail tangan pada kecepatan setengah. Pertahankan tujuh langkah, kepala sampai sepatu terlihat, rambut mengikuti putaran kepala, leher menyambung dan dubbing tetap sinkron. Tunggu penilaian pengguna sebelum membuat adegan baru.
