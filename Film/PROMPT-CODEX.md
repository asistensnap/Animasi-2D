# Prompt untuk Codex

Salin satu kotak, tempel di Codex, kirim. Urutannya dari atas ke bawah. Buka Codex di folder `D:\Animasi 2D`.

## Prompt 1: mulai film baru

Tidak perlu diubah. Naskahnya dikirim sesudah ini.

```
Kita membuat film anime 2D baru di folder D:\Animasi 2D. Jawab dengan bahasa Indonesia yang sederhana, satu langkah kecil setiap kali.

Baca dulu sampai habis, urut:
1. D:\Animasi 2D\AGENTS.md
2. D:\Animasi 2D\Film\PAPAN-KERJA.md (siapa mengerjakan apa, dan giliran)
3. D:\Animasi 2D\Film\ALUR-KERJA.md (alur dari naskah, suara, gambar, adegan, periksa, contoh 480p, render 1080p, gabung, sampai editing, dan semua folder)
4. D:\Animasi 2D\.agents\skills\animasi-2d-film\SKILL.md (aturan wajib)
5. D:\Animasi 2D\Film\SUARA-TOKOH.md, D:\Animasi 2D\Film\GAYA-FILM.md, dan D:\Animasi 2D\Film\episode\<nama-episode>\NASKAH.md sebagai contoh susunan naskah

Pembagian: Film pertama sudah selesai dikerjakan Claude, jangan disentuh. Tugasmu film lain dengan cerita yang berbeda, memakai teknik, mesin dan tokoh yang sama.

Naskahnya dari saya, akan saya kirim setelah ini. Jangan menulis atau mengarang naskah sendiri, dan jangan mengubah cerita atau dialognya. Kalau ada yang kurang jelas atau sulit digambar, tanyakan.

Aturan yang tidak boleh dilanggar:
- Semua pengerjaan di D:\Animasi 2D, tidak ada yang di C. Berkas sementara di D:\Animasi 2D\.runtime\kerja. Unduhan dari Chrome yang masuk ke Downloads di C langsung dipindah ke D sebelum dipakai.
- Semua berkas filmmu hanya di Film\episode\03-(nama film). Catatan posisimu di POSISI-TERAKHIR.md di folder itu, bukan di Film\POSISI-TERAKHIR.md milik Film pertama.
- Gambar, folder gambar bersama dan render dipakai bergantian. Lihat dan isi bagian Giliran di PAPAN-KERJA.md.
- Berkas lama di Film\mesin, Film\editor dan Film\pembuka-penutup tidak diubah.
- Pembuka dan penutup sudah ada dan selalu sama untuk semua film. Jangan membuat yang baru. Dipasang paling akhir dengan Film\editor\lengkap.mjs.
- Suara harus stabil di seluruh film dan dialog selalu paling keras. Diperiksa dengan Film\mesin\ratakan_film.py.
- Setiap video wajib ada storyboardnya dulu. Buat dengan Film\mesin\storyboard.mjs, tampilkan di chat, dan tunggu saya bilang ya. Jangan membuat video apa pun sebelum itu. Sesudahnya contoh 480p dan tunggu lagi, baru 1080p.
- Suara hanya ElevenLabs, satu tokoh satu suara. Jangan memakai kreditnya sebelum saya bilang ya.
- Jangan menghapus rekaman, gambar asli, atau berkas yang bukan buatanmu. Jangan mengunggah apa pun ke GitHub atau YouTube.

Sekarang jangan mengubah berkas apa pun. Setelah membaca, jelaskan singkat pembagian kerjanya, lalu tunggu naskah dari saya.
```

## Prompt 2: kirim naskahnya

Lampirkan berkas naskahnya di Codex, lalu kirim bersama prompt ini.

```
Ini naskah film barunya. Baca sampai habis. Tulis namamu di Film\PAPAN-KERJA.md, lalu buat folder Film\episode\03-(nama film sesuai judul naskah) berisi:
- NASKAH.md: salinan naskah saya persis, tanpa diubah
- KEBUTUHAN.md: kalimat tiap tokoh dengan voice_id dari SUARA-TOKOH.md, lalu pose, wajah, benda dan latar, mana yang sudah ada dan mana yang belum, dengan prompt gambarnya
- POSISI-TERAKHIR.md: yang sudah selesai dan langkah berikutnya

Berkas asli naskah saya jangan dipindah atau dihapus. Jangan merekam suara, membuat gambar, atau merender dulu. Setelah selesai, beri tahu saya: jumlah scene, tokoh yang belum punya gambar atau suara, dan bagian yang sulit digambar. Lalu tunggu jawaban saya.
```

## Prompt suara: setelah ElevenLabs dihubungkan ke Codex

Cukup sekali. Masuklah sendiri ke ElevenLabs dengan akun tempat suara tokoh tersimpan. Jangan menempel kata sandi atau kunci API di chat.

```
ElevenLabs sudah saya hubungkan. Periksa saja, jangan membuat suara apa pun. Tampilkan daftar suara di akun itu, lalu cocokkan voice_id setiap tokoh dengan D:\Animasi 2D\Film\SUARA-TOKOH.md. Sebutkan mana yang cocok, mana yang tidak ada, dan sisa kreditnya. Semua suara film ini hanya dari ElevenLabs, satu tokoh satu suara, tidak boleh diganti.
```

## Prompt 3: rekam suara

Dipakai kalau daftar kebutuhannya sudah Anda lihat dan ElevenLabs sudah terhubung.

```
Lanjut ke suara. Rekam scene 1 film baru di ElevenLabs persis seperti di naskah, voice_id sesuai SUARA-TOKOH.md, satu rekaman untuk semua kalimat satu tokoh. Sebutkan dulu perkiraan kreditnya dan tunggu saya bilang ya. Simpan di folder suara film baru, lalu potong dan buat data bibirnya sesuai ALUR-KERJA.md tahap 2.
```

## Prompt 3B: gambar dan storyboard

```
Kerjakan scene 1 film baru sampai storyboard, ikuti ALUR-KERJA.md tahap 3 sampai 6 dengan folder film baru. Lihat dulu bagian Giliran di PAPAN-KERJA.md: kalau masih dipakai Claude, beri tahu saya dan kerjakan yang lain. Gambar baru dibuat di Google Flow lewat Chrome saya, kalau tidak bisa pakai Gemini. Pose dan berkas mesin yang dipakai Film pertama jangan diubah. Storyboardnya dibuat dengan Film\mesin\storyboard.mjs: gambar bernomor tiap adegan, dengan nama adegan, lama, dan dialognya. Periksa sendiri setiap gambar dari dekat, tampilkan di chat, lalu berhenti dan tunggu jawaban saya. Jangan membuat video dulu.
```

## Prompt 4: storyboard sudah benar

```
Storyboardnya sudah benar. Lanjut tahap 7 di ALUR-KERJA.md kalau giliran render kosong: buat contoh 480p, periksa, lalu kirim lokasinya dan tunggu jawaban saya.
```

## Prompt 5: contoh disetujui

```
Contohnya sudah bagus. Lanjut tahap 8 di ALUR-KERJA.md: render 1080p, gabungkan dengan semua scene sebelumnya dengan sambungan yang halus, periksa, lalu buang contoh 480p dan video revisinya saja ke Recycle Bin. Film di folder hasil, gambar, dan rekaman tidak dihapus. Setelah itu buka folder videonya.
```

## Prompt 5B: semua scene sudah jadi, buat film lengkap

```
Semua scene sudah disetujui. Lanjut tahap 9 di ALUR-KERJA.md: ratakan suara seluruh film dengan Film\mesin\ratakan_film.py, lalu pasang pembuka dan penutup tetap dengan Film\editor\lengkap.mjs. Hasilnya 1080p. Periksa sambungannya, keras suaranya, dan pastikan tidak ada layar hitam di tengah. Sebutkan angkanya, lalu buka folder videonya.
```

## Prompt 6: revisi

```
Revisi: (tulis semua yang salah di sini, sekaligus). Cari sebabnya, betulkan di gambar dulu, lihat setiap bidikan dalam ukuran besar, dan cari sendiri kesalahan lain yang belum saya sebut. Kirim storyboard untuk nomor yang berubah saja, lalu tunggu saya bilang ya sebelum membuat video lagi.
```

## Prompt 7: berhenti atau limit hampir habis

```
Berhenti dulu. Simpan pekerjaanmu, perbarui POSISI-TERAKHIR.md di folder filmmu dengan yang sudah selesai, yang belum, dan langkah berikutnya beserta perintahnya. Kosongkan giliranmu di Film\PAPAN-KERJA.md.
```

## Prompt 8: melanjutkan di chat Codex yang baru

```
Lanjutkan film di D:\Animasi 2D\Film\episode\03-(nama film). Baca D:\Animasi 2D\AGENTS.md, Film\PAPAN-KERJA.md, Film\ALUR-KERJA.md, .agents\skills\animasi-2d-film\SKILL.md, lalu POSISI-TERAKHIR.md di folder film itu. Film pertama sudah selesai, jangan disentuh. Sebutkan langkah berikutnya, lalu tunggu saya bilang ya.
```

## Kembali ke Claude

Di chat Claude yang baru, cukup tulis: `lanjut film anime` dan sebutkan yang mau dikerjakan. Claude membaca catatan yang sama.
