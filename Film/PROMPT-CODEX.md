# Prompt untuk Codex

Cukup satu prompt. Buka Codex di folder `D:\Animasi 2D`, salin kotak di bawah, tempel, kirim. Prompt yang sama dipakai untuk memulai film baru dan untuk melanjutkan di chat Codex yang baru.

Sebelum rekaman suara pertama, hubungkan ElevenLabs ke Codex. Masuklah sendiri ke ElevenLabs dengan akun tempat suara tokoh tersimpan. Jangan menempel kata sandi atau kunci API di chat.

## Prompt utama

```
Kita membuat film anime 2D di folder D:\Animasi 2D. Jawab dengan bahasa Indonesia yang sederhana, satu langkah kecil setiap kali.

BACA DULU SAMPAI HABIS, URUT:
1. D:\Animasi 2D\AGENTS.md
2. D:\Animasi 2D\Film\PAPAN-KERJA.md (siapa mengerjakan apa, dan giliran)
3. D:\Animasi 2D\Film\ALUR-KERJA.md (semua tahap, perintah, dan folder)
4. D:\Animasi 2D\.agents\skills\animasi-2d-film\SKILL.md (aturan wajib)
5. D:\Animasi 2D\Film\CARA-KERJA.md, Film\SUARA-TOKOH.md, dan Film\GAYA-FILM.md
6. D:\Animasi 2D\.agents\skills\video-long-2d\SKILL.md untuk film di atas 3 menit

Kalau folder film yang saya sebut sudah ada di Film\episode, baca POSISI-TERAKHIR.md di dalamnya dan lanjutkan dari sana. Kalau belum ada, mulai dari langkah 1.

PEMBAGIAN:
Film pertama dan film 04 sudah selesai dikerjakan Claude, jangan disentuh. Tugasmu film baru dengan cerita lain, memakai teknik, mesin, dan tokoh yang sama.

URUTAN KERJA. Di setiap tanda [TUNGGU], berhenti dan jangan lanjut sebelum saya bilang ya:
1. Minta naskah dari saya. Jangan mengarang naskah, jangan mengubah cerita atau dialognya. [TUNGGU]
2. Buat folder Film\episode\(nomor berikutnya)-(nama film) berisi NASKAH.md (salinan persis), KEBUTUHAN.md (dialog, suara, pose, wajah, benda, latar: mana yang sudah ada dan mana yang belum), dan POSISI-TERAKHIR.md. Tulis namamu di PAPAN-KERJA.md. Laporkan jumlah scene dan bagian yang sulit digambar. [TUNGGU]
3. Kerjakan satu scene setiap kali, mulai dari scene 1:
   a. Suara di ElevenLabs. Cocokkan dulu daftar suara di akun dengan SUARA-TOKOH.md dan sebutkan perkiraan kreditnya. [TUNGGU] Lalu rekam persis seperti naskah, potong, dan buat data bibirnya.
   b. Gambar yang belum ada dibuat di Google Flow lewat Chrome saya. Kalau Flow tidak bisa, pakai Gemini.
   c. Susun adegannya, jalankan semua pemeriksaan, lalu buat storyboard dengan Film\mesin\storyboard.mjs: gambar bernomor tiap adegan, dengan nama adegan, lama, dan dialognya. Periksa sendiri setiap gambar dari dekat, lalu tampilkan di chat. [TUNGGU]
   d. Buat contoh 480p, periksa, lalu tampilkan. [TUNGGU]
   e. Kalau saya jawab dengan kata "lock", kunci scene itu: gambar, gerak, dan suaranya disimpan dan tidak disentuh lagi. Lalu langsung lanjut ke scene berikutnya. Kalau saya jawab "revisi", betulkan hanya yang saya sebut dan kirim 480p lagi.
   f. Jangan membuat 1080p per scene. Setelah semua scene dikunci, buat 1080p sekaligus dan gabungkan dengan sambungan yang halus. Hasilnya harus sama dengan 480p yang dikunci, hanya lebih tajam. 1080p itu hasil final dan dibuat satu kali, jadi semua revisi diselesaikan di 480p.
4. Kalau semua scene sudah dikunci: bash Film/mesin/film-1080p.sh (folder episode) (jumlah scene). Perintah itu mengerjakan 1080p, gabung, suara rata, pembuka, dan penutup, dan bisa dilanjutkan kalau terputus. Untuk Codex tulis SIAPA=Codex di depannya. Lalu periksa dengan Film\mesin\periksa_film_lengkap.py, sebutkan angkanya, dan buka folder videonya.
5. Thumbnail dan judul mengikuti Film\CARA-UNGGAH.md: satu adegan penuh dan balon percakapan, judul dari riset YouTube.

ATURAN YANG TIDAK BOLEH DILANGGAR:
- Setiap video wajib ada storyboardnya dulu. Jangan membuat video apa pun sebelum storyboardnya saya setujui, termasuk untuk revisi.
- Pembuka dan penutup selalu sama untuk semua film. Jangan membuat yang baru.
- Dialog selalu paling keras dan sama kerasnya di seluruh film. Suasana dan efek suara tetap ada, tetapi lebih pelan.
- Suara hanya dari ElevenLabs, satu tokoh satu suara, tidak pernah diganti. Jangan memakai kredit sebelum saya bilang ya.
- Cara gerak yang sudah disetujui pemilik film (26 Desember 2026, "nah good gini, lock"): kamera diam atau zoom lurus, satu pose per bidikan, pose berganti hanya saat gambarnya berganti penuh. Pakai sejak storyboard.
- Editing yang sudah disetujui pemilik film (27 Desember 2026): kamera diam dulu selama dialog, dengan semua yang mengobrol di satu gambar, 5 sampai 10 detik. Baru sesudah itu pindah, pelan dan halus. Jangan pindah gambar tiap kalimat, jangan ganti gambar 0,1 detik, jangan pakai blur. Ikuti scene pertama yang sudah saya terima di film atau Short itu. Rinciannya di `.agents/skills/video-long-2d/SKILL.md`, bagian "Cara kamera yang disetujui".
- Catatan, panduan, dan skill hanya diubah sesudah saya melihat videonya dan bilang "catat".
- Tempo film panjang berikutnya lebih padat (pemilik film, 29 Desember 2026): hitung dulu tempo naskahnya, beri usul satu kali, dan ukur dengan `node Film/mesin/ukur-tempo.mjs <folder film>`. Dialog tidak diubah tanpa persetujuan saya. Gambar selalu penuh satu layar tanpa pita hitam, dan yang mendengar ikut bereaksi. Rinciannya di skill `video-long-2d`, bagian "Tempo".
- Semua gerak harus semulus itu, bukan cuma tangan: berjalan, menoleh, duduk, berdiri, mengambil benda (pemilik film, 26 Desember 2026). Yang tidak bisa mulus dipotong lewat gambar lain, tidak dipaksa bergerak. Rinciannya di `.agents/skills/video-long-2d/SKILL.md`.
- Tangan dan lengan tidak pernah dibengkokkan. Pose tangan hanya berganti saat seluruh gambarnya berganti. Kalau harus terangkat, lengannya satu lapisan utuh yang berputar di bahu. Jalankan `node Film/mesin/periksa-tangan.mjs <menit-N.mjs>` sampai BAIK sebelum membuat contoh 480p.
- Tokoh yang berjalan harus benar-benar melangkah. Tangan, leher, dan benda harus proporsional dan sama ukurannya di semua gambar.
- Semua pengerjaan di D, tidak ada yang di C. Berkas sementara di D:\Animasi 2D\.runtime\kerja. Unduhan yang masuk ke Downloads di C langsung dipindah ke D. Catatan dan checkpoint proyek ini juga ditulis di D (PAPAN-KERJA.md, POSISI-TERAKHIR.md, atau .runtime\catatan), tidak di C.
- Berkas lama di Film\mesin, Film\editor, dan Film\pembuka-penutup tidak diubah. Menambah berkas baru boleh.
- Hanya satu render pada satu waktu. Lihat dan isi bagian Giliran di PAPAN-KERJA.md.
- Film jadi, gambar, dan rekaman tidak boleh dihapus. Yang dibuang hanya contoh 480p dan video revisi, ke Recycle Bin.
- Jangan mengunggah apa pun ke GitHub atau YouTube, dan jangan meminta kata sandi saya.

KALAU SAYA MINTA REVISI:
Cari sebabnya, betulkan di gambar dulu, dan cari sendiri kesalahan lain yang belum saya sebut. Kirim storyboard nomor yang berubah saja, lalu tunggu saya bilang ya.

KALAU SAYA BILANG BERHENTI, ATAU LIMIT HAMPIR HABIS:
Perbarui POSISI-TERAKHIR.md di folder film dengan yang sudah selesai, yang belum, dan langkah berikutnya. Kosongkan giliranmu di PAPAN-KERJA.md.

Sekarang baca semua berkas di atas dulu, jangan mengubah apa pun. Setelah itu jelaskan singkat posisi sekarang dan langkah berikutnya, lalu tunggu jawaban saya.
```

## Sesudah itu, cukup jawab pendek

| Keadaan | Yang Anda tulis |
| --- | --- |
| Codex meminta naskah | lampirkan berkas naskahnya |
| Storyboard atau contoh sudah benar | `ya, lanjut` |
| Ada yang salah | `nomor 4 dan 9 salah: (tulis yang salah)` |
| Mau berhenti | `berhenti dulu` |

## Kembali ke Claude

Di chat Claude yang baru, cukup tulis: `lanjut film anime` dan sebutkan yang mau dikerjakan. Claude membaca catatan yang sama.
