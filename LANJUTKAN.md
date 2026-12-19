# Animasi 2D • Adit di Kantin

Mulai dari cabang main di https://github.com/asistensnap/Animasi-2D. Gunakan folder terpisah. Proyek ini bernama Animasi 2D. Pertahankan karakter orisinal Adit, wajah, kacamata, rambut, seragam, warna dan proporsi Rigging V1. Buat gerakan dengan kode, tanpa generator video berbayar.

## Status V3

Adegan 8 detik, 1080p, 30 fps. Adit berjalan tujuh langkah, menoleh ke kantin dan mengangkat HP dengan tangan kirinya (kanan layar). Di V3, siku tetap di luar pergelangan, lengan bawah bergerak ke dalam di depan badan, layar menghadap Adit dan genggaman mengikuti sisi tangan kiri. Hasil ini perlu penilaian pengguna. Periksa sambungan lengan, siku dan pergelangan selama gerak naik dan turun pada detik 4,8 sampai 7,9. Perhatikan juga rambut dan leher saat menoleh.

## Melanjutkan

1. Baca README.md, src/motion.js dan src/phone.js. Periksa media/Adit-Kantin.gif dan MP4 tanpa suara. Bila bisa menjalankan Node 24 dan FFmpeg, gunakan npm ci, npm test, npm run render.
2. Periksa frame awal, pertengahan, dan akhir gerakan. Usulkan koreksi spesifik. Tunjukkan hasil full body dan detail tangan sebelum melanjutkan tahap berikutnya. Jangan mengubah repo lain atau menerbitkan perubahan tanpa persetujuan.
3. Dubbing lokal memakai Angkasa dari ElevenLabs, Eleven v4, stability 0.50 dan similarity 0.75. Naskah dan penempatan ada di README.md dan src/sound.mjs. Jangan membuat ulang suara, memakai kredit, atau meminta kunci API. Audio tidak dibagikan. Versi publik hanya memuat visual.
