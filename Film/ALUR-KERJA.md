# Alur kerja film, dari naskah sampai jadi

Untuk siapa pun yang mengerjakan film ini: Claude, Codex, atau orang. Berkas ini adalah peta. Penjelasan panjang ada di `CARA-KERJA.md`, aturan wajib ada di `D:\Animasi 2D\.agents\skills\animasi-2d-film\SKILL.md`.

Semua perintah dijalankan dari `D:\Animasi 2D`. `EP` berarti `Film/episode/<nama-episode>`, dan `N` nomor scene. Python yang dipakai selalu `.runtime/kata/Scripts/python.exe`, bukan python bawaan komputer.

## Sebelum mulai

1. Baca `Film/POSISI-TERAKHIR.md`: yang sudah selesai dan langkah berikutnya.
2. Baca `Film/PAPAN-KERJA.md`: siapa mengerjakan apa. Tulis namamu di bagian yang akan dikerjakan. Bagian yang sudah ada namanya jangan disentuh.
3. Baca aturan wajib di `SKILL.md`.
4. Lihat scene yang sudah disetujui sebagai contoh: `EP/menit-1.mjs` dan `EP/menit-2.mjs`.

## Folder

**Semua pengerjaan di `D:\Animasi 2D`, tidak ada yang di C.** Pemilik film sudah berkali-kali meminta ini.

- Berkas kerja sementara (skrip bantu, papan gambar, percobaan): `D:\Animasi 2D\.runtime\kerja\<nama scene atau film>`. Jangan memakai folder sementara bawaan aplikasi atau `%TEMP%` di C. Kalau alat butuh folder sementara, arahkan TEMP dan TMP ke `D:\Animasi 2D\.runtime\tmp`.
- Chrome selalu mengunduh ke folder Downloads di C. Begitu selesai, langsung pindahkan ke tempatnya di D sebelum dipakai: lembar pose ke `Film\tokoh-anime\_lembar-bersama`, latar ke `Film\latar-anime`, rekaman ke folder `suara\mentah` episodenya. Hanya berkas yang kamu unduh sendiri. Berkas pemilik film di Downloads tidak disentuh.
- Sebelum selesai, periksa folder Downloads: tidak ada unduhan film yang tertinggal.

| Isi | Lokasi | Boleh diubah? |
| --- | --- | --- |
| Naskah | `EP/NASKAH.md` | hanya kalau pemilik film meminta |
| Adegan tiap scene | `EP/menit-N.mjs` | ya, scene yang sedang dikerjakan saja |
| Campuran suara tiap scene | `EP/suara-menit-N.py` | ya, scene yang sedang dikerjakan saja |
| Panggung bersama semua scene | `EP/panggung-casting.mjs`, `EP/campur_casting.py` | tanya dulu, karena scene lama ikut berubah |
| Rekaman asli | `EP/suara/mentah` | tambah boleh, hapus jangan |
| Kalimat yang sudah dipotong | `EP/suara/dialog` | lewat `potong_dialog.py` |
| Contoh 480p | `EP/menit-N/contoh` | ya |
| Gambar bersih, suara terpisah, data editor | `EP/menit-N/editor` (scene 1 dan film gabungan: `EP/editor`) | dibuat oleh mesin |
| Editan pemilik film | `EP/editor/proyek-saya.json` | **jangan pernah diubah atau dihapus** |
| Video jadi | `EP/hasil` | tambah boleh. **Film yang sudah jadi jangan pernah dihapus** kecuali pemilik film menyebut namanya |
| Tokoh | `Film/tokoh-anime/<Nama>` | tambah boleh. Lembar asli di `gambar-asli` jangan diubah |
| Lembar pose beberapa tokoh | `Film/tokoh-anime/_lembar-bersama` | tambah boleh |
| Latar | `Film/latar-anime` | tambah boleh |
| Benda | `Film/bahan/properti` | tambah boleh |
| Musik dan efek | `Film/bahan/suara`, daftarnya `DAFTAR-SUARA.md` | tambah boleh, lalu jalankan `mesin/bahan-suara/daftar_suara.py`. Isi `7-berhak-cipta` jangan dipakai |
| Mesin gambar dan pemeriksa | `Film/mesin` | tanya dulu |
| Editor | `Film/editor` | tanya dulu |
| Kode untuk publik | `out/publish-animasi-2d` | hanya kalau pemilik film meminta |

`Raka` adalah folder gambar untuk tokoh Adit.

## Tahap demi tahap

Jangan melompat tahap. Tahap 6 (storyboard) dan 7 (contoh 480p) berhenti dulu dan menunggu jawaban pemilik film. **Tidak ada video yang dibuat sebelum storyboardnya disetujui.**

### 1. Naskah

**Hitung temponya dulu, untuk seluruh naskah** (pemilik film, 29 Desember 2026: film 04 "temponya sedikit lambat"). Sasaran 85 sampai 95 kata per menit, masalah muncul di 15 detik pertama, dan tiap 10 sampai 15 detik ada lelucon atau kejadian baru. Tandai bagian yang sepi atau diulang, lalu kirim usul pemadatan satu kali. Dialog hanya diubah kalau pemilik film setuju. Sesudah adegannya disusun, ukur dengan `node Film/mesin/ukur-tempo.mjs EP`. Rinciannya di skill `video-long-2d`, bagian "Tempo".

Baca bagian scene itu di `EP/NASKAH.md`. Tulis daftar kebutuhan: kalimat tiap tokoh, pose, benda, wajah, latar, bunyi. Tandai mana yang sudah ada.

**Selesai kalau** setiap kalimat dan gerakan di naskah punya pasangan di daftar.

### 2. Suara dialog

1. Ambil `voice_id` dari `Film/SUARA-TOKOH.md`. Satu tokoh satu suara, tidak pernah diganti.
2. Rekam di ElevenLabs, satu rekaman untuk semua kalimat satu tokoh. Transkripsikan, lalu cocokkan dengan naskah.
   - Suara selalu ElevenLabs, lewat sambungan ElevenLabs di aplikasimu. Codex: pemilik film akan menghubungkannya. Sebelum terhubung, jangan membuat suara dan jangan memakai layanan lain.
   - Sebelum rekaman pertama, tampilkan daftar suara di akun itu. Kalau suara tokoh dari `SUARA-TOKOH.md` tidak ada, akunnya salah: berhenti dan beri tahu pemilik film.
   - Sebutkan perkiraan kredit sebelum merekam.
3. Simpan ke `EP/suara/mentah`, isi `EP/suara/potong.json`, lalu potong:
   `.runtime/kata/Scripts/python.exe Film/mesin/bahan-suara/potong_dialog.py EP/suara`
4. Buat gerak bibirnya:
   `.runtime/kata/Scripts/python.exe Film/mesin/bahan-suara/bibir.py EP/suara/dialog`

**Selesai kalau** semua kalimat ada di `EP/suara/dialog`, tidak pecah, dan rekaman scene lain tidak berubah.

### 3. Gambar

1. Pakai ulang pose yang sudah tercatat di `Film/tokoh-anime/<Nama>/potongan/rangka/pose.json`.
2. Yang belum ada dibuat di Google Flow lewat browser bawaan Claude lebih dulu (pemilik film sudah login di sana, keputusan 24 Desember 2026; extension Chrome hanya kalau ada kendala), dengan gambar tokoh aslinya sebagai acuan. Kalau Flow tidak bisa, pakai Gemini. Jangan Higgsfield.
3. Latar polos hijau, tanpa kepala, jarak antar pose cukup.
4. Potong dengan skrip di `Film/mesin/bahan-gambar`. Untuk berdiri memegang benda: `naskah_utuh.py`. Untuk duduk: `duduk_utuh.py`.
5. Tambahkan garis rahang di `leher_menyatu.py`, dan lapisan bibir dengan `bibir_lapis.py`, kalau tokoh atau posenya baru.

**Selesai kalau** tangan, benda, leher dan ukurannya benar saat dilihat besar.

### 4. Susun adegan

1. Tulis `EP/menit-N.mjs`: dialog, akting, bidikan, kartu, transisi. Contohnya `EP/menit-2.mjs`.
2. Lihat papan gambarnya: `node EP/menit-N.mjs lembar papan.jpg`
3. Lihat satu gambar besar: `node EP/menit-N.mjs gambar 12.5 folder`

**Selesai kalau** ceritanya sama dengan naskah dan temponya pas.

### 5. Suara dan musik

1. Tulis `EP/suara-menit-N.py`. Contohnya `EP/suara-menit-2.py`. Waktunya dibaca dari adegan, jadi selalu cocok dengan gambar.
2. Jalankan: `.runtime/kata/Scripts/python.exe EP/suara-menit-N.py`

**Selesai kalau** keras setiap kalimat setara scene 1, dan bunyi kecil tetap terdengar.

### 6. Storyboard, lalu tanya

1. `node Film/mesin/periksa.mjs EP/menit-N.mjs` harus berbunyi **BAIK**.
2. `node Film/mesin/periksa-leher.mjs EP/menit-N.mjs <Tokoh> keluar.png` untuk setiap tokoh.
3. Lihat setiap bidikan dalam ukuran besar, satu per satu: tangan, benda, leher, bibir. Jalankan juga `mesin/periksa-tangan.mjs`, harus BAIK.
4. Buat storyboard: `node Film/mesin/storyboard.mjs EP/menit-N.mjs` (sekitar 10 detik). Isinya satu gambar bernomor tiap bidikan, nama adegan, lamanya, dan dialognya. Hasilnya `EP/contoh/scene-N-storyboard-1.jpg` dan seterusnya. Nama adegan harus dimengerti pemilik film, misalnya "Nara bertanya", ditulis di `cerita` atau `nama` tiap bidikan.
5. Kirim storyboardnya ke pemilik film **di chat**, lalu **berhenti dan tunggu**. Pemilik film cukup menyebut nomor yang salah.
6. Yang salah dibetulkan di gambar dulu, lalu kirim lagi nomor itu saja: `node Film/mesin/storyboard.mjs EP/menit-N.mjs 4 9`.

Berlaku untuk semua video: scene baru, revisi gambar, Short, dan klip lain.

**Selesai kalau** pemilik film bilang storyboardnya sudah benar.

### 7. Contoh 480p, lalu tanya

1. `node EP/menit-N.mjs contoh`
2. `.runtime/kata/Scripts/python.exe Film/mesin/periksa_video.py EP/menit-N.mjs EP/menit-N/contoh/Contoh-480p-menit-N.mp4`
3. `.runtime/kata/Scripts/python.exe Film/mesin/periksa_keras.py EP/menit-N.mjs EP/menit-N/contoh/Contoh-480p-menit-N.mp4`
4. Kirim contohnya, lalu **berhenti dan tunggu**.

**Selesai kalau** pemilik film menyetujui contohnya.

### 8. Render 1080p dan gabungkan

**Dikerjakan sekali di akhir, sesudah semua scene dikunci** (keputusan pengguna, 26 Desember 2026). Contoh 480p dijawab "lock": gambar, gerak, dan suara scene itu disimpan di `kunci/scene-N/` dalam folder filmnya, tidak disentuh lagi, dan langsung lanjut ke scene berikutnya. Dijawab "revisi": betulkan hanya yang disebut, lalu kirim 480p lagi. Hasil 1080p harus sama dengan 480p yang dikunci, hanya lebih tajam.

1. `bash Film/mesin/film-1080p.sh <folder episode> <jumlah scene>` di latar. Mengerjakan tahap 8 dan 9 sekaligus, dan bisa dilanjutkan kalau terputus. Film 18 menit sekitar 8,5 jam.
2. Perintah satu per satu, kalau perlu: `node EP/menit-N.mjs lukisan`, `node EP/menit-N.mjs susun --proyek`, lalu `node Film/editor/gabung.mjs <folder episode> 1 2:lebur 3:lebur`.
3. Sesudah film dicek, buang video revisinya saja (lihat "Bersih-bersih" di SKILL.md). Gambar dan film di `hasil` tidak dihapus.

**Selesai kalau** filmnya bisa diputar, sambungannya halus, dan pemilik film sudah diberi tahu lokasinya.

### 9. Film lengkap: suara rata, pembuka dan penutup

Dikerjakan sekali, sesudah semua scene digabung dan disetujui.

1. `.runtime/kata/Scripts/python.exe Film/mesin/ratakan_film.py <nama-episode>` meratakan suara: semua kalimat sama keras, suasana antar scene tidak berubah tiba-tiba, dialog selalu paling keras. Tambahkan `--ukur` untuk melihat angkanya saja.
2. `node Film/editor/lengkap.mjs <nama-episode>` memasang pembuka di depan dan penutup di belakang (sekitar 6 menit). Hasilnya `EP/hasil/<nama>-LENGKAP.mp4`. Gambar filmnya disalin apa adanya, jadi mutunya tidak turun.
3. `.runtime/kata/Scripts/python.exe Film/mesin/periksa_film_lengkap.py <folder episode>` harus "BAIK", lalu lihat sendiri `-LENGKAP.mp4`: sambungan pembuka ke film (detik 4,5 sampai 5), sapuan penutup, keras suara, dan tidak ada layar hitam di tengah.

Pembuka dan penutupnya **selalu yang sama** untuk semua film (`Film/pembuka-penutup/OPENING` dan `CLOSING`). Jangan dibuat ulang.

**Selesai kalau** `-LENGKAP.mp4` bisa diputar dari awal sampai akhir dan semua kalimat dalam laporan `ratakan_film.py` minimal 12 dB di atas suara lain.

### 10. Editing

| Yang diubah | Yang dijalankan |
| --- | --- |
| Transisi, tulisan, kartu, logo | ubah di `EP/menit-N.mjs`, lalu `node EP/menit-N.mjs susun --proyek` dan `gabung.mjs` |
| Musik, efek, keras suara | ubah di `EP/suara-menit-N.py`, jalankan, lalu `susun --proyek`, `gabung.mjs`, dan ulangi tahap 9 |
| Gambar di detik tertentu | `node EP/menit-N.mjs lukisan 5.7-9.8`, lalu `susun --proyek` dan `gabung.mjs` |
| Lama satu adegan | semua `lukisan` diulang, karena panjang filmnya berubah |

Pemilik film bisa mengedit sendiri di `Film/BUKA-EDITOR.cmd` (mirip CapCut). Editannya tersimpan di `EP/editor/proyek-saya.json`. Kalau berkas itu ada, baca dulu sebelum merevisi: teks berjenis `catatan` adalah permintaannya.

### 11. Catat dan serahkan

1. Perbarui `Film/POSISI-TERAKHIR.md`: yang selesai, yang belum, langkah berikutnya, dan perintahnya.
2. Kosongkan namamu di `Film/PAPAN-KERJA.md`.
3. Pelajaran baru ditulis di `SKILL.md` (singkat) dan `CARA-KERJA.md` (lengkap).

Lakukan ini juga kalau berhenti di tengah jalan, misalnya limit hampir habis.

## Batas

- **Satu render pada satu waktu.** Sebelum `contoh`, `lukisan` atau `gabung.mjs`, pastikan tidak ada yang berjalan. Di PowerShell:
  `Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Where-Object CommandLine -match 'menit-\d|gabung|lengkap' | Select-Object ProcessId, CommandLine`
  Kalau ada hasilnya, tunggu. Jangan dihentikan.
- Jangan mengubah `Film/mesin` saat render berjalan.
- Scene yang sudah disetujui tidak diubah tanpa permintaan.
- Tidak menghapus rekaman, gambar asli, atau berkas yang bukan buatanmu.
- Tidak mengunggah apa pun ke GitHub atau YouTube tanpa permintaan. Gambar tokoh, rekaman, video, daftar suara, naskah dan judul film tidak masuk repo publik. Kalau pemilik film meminta repo diperbarui, jalankan `Film/mesin/sinkron_repo.py`: alat ini menyalin kode dan panduan saja, menyaring judul dan dialog, lalu harus berbunyi **Bersih** sebelum commit.
- Tidak menulis kata sandi atau kunci di berkas mana pun. Pemilik film masuk ke akunnya sendiri.
- Hemat kredit ElevenLabs. Rekaman yang sudah bagus tidak dibuat ulang.
- Sebutkan apa adanya kalau ada yang tidak bisa diperiksa, misalnya mendengar suara.

## Film baru sesudah ini

Pedomannya film 04 (`Film/episode/<nama-episode>`), dengan tempo lebih padat. Daftar berkas yang bisa disalin dari sana ada di `Film/POSISI-TERAKHIR.md`. Naskahnya selalu dari pemilik film. Jangan menulis atau mengubah cerita dan dialog sendiri. Buat folder `Film/episode/<nomor berikutnya>-<Nama>` dengan susunan yang sama, dan simpan posisinya di `POSISI-TERAKHIR.md` di folder itu. Arah ceritanya ada di `Film/GAYA-FILM.md`. Memulai di chat baru: `Film/PROMPT-FILM-BARU.md`.
