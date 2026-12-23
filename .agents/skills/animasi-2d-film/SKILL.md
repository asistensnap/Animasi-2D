---
name: animasi-2d-film
description: Aturan wajib film anime 2D di D:\Animasi 2D\Film. Pakai setiap kali membuat atau merevisi scene, menit, episode, tokoh, pose, gerak, leher, bibir, transisi, suara, contoh 480p atau render 1080p film ini, juga saat pengguna bilang "lanjut scene", "patah", "goyang", "leher", atau "lipsync".
---

# Film anime 2D: aturan supaya tidak revisi berulang

Pengguna sudah berkali-kali merevisi hal yang sama. Setiap aturan di bawah lahir dari revisi itu. **Mutu acuan adalah scene 1 (`menit-1.mjs`), yang sudah disetujui.**

Baca dulu: `Film/CARA-KERJA.md` (cara kerja lengkap) dan `Film/SUARA-TOKOH.md` (suara tetap tiap tokoh; hanya ada di komputer pengguna).

## Urutan kerja

1. Tulis dialog, akting dan bidikan di `menit-N.mjs`, memakai `panggung-casting.mjs`.
2. Lihat papan gambar: `node menit-N.mjs lembar papan.jpg`.
3. Jalankan `node Film/mesin/periksa.mjs episode/<episode>/menit-N.mjs`. **Harus "BAIK" sebelum render apa pun.** Baris "Perlu dilihat" dilihat di gambar besar.
4. Lihat leher tiap tokoh: `node Film/mesin/periksa-leher.mjs episode/<episode>/menit-N.mjs <Tokoh> keluar.png`.
5. Render contoh kecil: `node menit-N.mjs contoh` (480p, beberapa menit).
6. Periksa contohnya: `python Film/mesin/periksa_video.py <menit-N.mjs> <contoh.mp4>`, lalu lihat sendiri beberapa gambar dari videonya.
7. Baru kirim contoh ke pengguna. Setelah disetujui: `lukisan`, `susun --proyek`, lalu gabungkan dengan scene sebelumnya memakai `node Film/editor/gabung.mjs <episode> 1 2 ...` (1080p). Hapus contoh dan video lama.
8. Catat pelajaran baru di sini dan di `CARA-KERJA.md`.

Pastikan video yang diperiksa benar-benar yang baru: cocokkan jam berkasnya dengan jam render selesai.

Jangan mengirim contoh yang belum lolos langkah 3 sampai 6. Sebutkan apa adanya kalau ada yang tidak bisa diperiksa, misalnya mendengar suara.

## Leher

- Leher adalah milik **badan**. Kepala dipotong tepat di garis rahang, tanpa leher. Dua leher (satu di kepala, satu di badan) selalu terlihat patah saat kepala bergerak.
- Selalu `muatBoneka(nama, baju, {menyatu:true})`.
- Tokoh, wajah atau pose baru: tambahkan garis rahang dan ujung lehernya di `mesin/bahan-gambar/leher_menyatu.py`, jalankan, lalu lihat hasilnya. Wajah yang rahangnya di tempat lain ditulis di `lain`.
- Dagu tidak boleh menutupi seluruh leher. Lehernya harus terlihat, dengan bayangan di bawah dagu yang sama di semua wajah. Kalau terlalu pendek, naikkan kepalanya dengan `naik` di `muatBoneka`.
- Rambut panjang: isi `rambut` (rambut di belakang leher) supaya latar tidak tembus di sela leher dan rambut. Buang sisa warna latar hijau di sela rambut. Rambut harus tetap menyentuh bahu, jadi miringkan kepala paling banyak sekitar 0,03.
- Lihat leher dari dekat **dan** dari jarak sedang, di setiap pose dan setiap wajah yang dipakai.

## Gerak

- `tenang:true` untuk semua tokoh. Badan, kepala, tangan dan kamera diam kalau tidak ada alasan bergerak. Yang terus jalan hanya napas dan kedipan.
- Menoleh: mata dulu, kepala menyusul sambil sedikit menunduk dan berkedip, badan belakangan.
- Gambar badan tidak pernah ditekuk atau dilenturkan. Gerak tangan baru berarti gambar pose baru.
- Pose berganti **tepat di potongan gambar**, tidak pernah di tengah bidikan.
- Wajah yang bentuk kepalanya berbeda (dagu bergeser lebih dari 20 titik, misalnya seri `e` Samsul) hanya dipakai mulai tepat di potongan, dan tidak berkedip.
- Kamera tidak diguncang. Guncangan membuat adegan terlihat patah.
- Garis cepat hanya untuk kaget, sekitar 0,4 detik. Kalau harus lama (berteriak), pakai `laju:9` dan `kuat` kecil supaya tidak berkedip.

## Potongan dan transisi

- Gambar berikutnya harus **ganti tokoh, ganti sudut, atau berubah ukuran paling sedikit 25%**. Tokoh yang sama dengan ukuran hampir sama terlihat meloncat.
- Kalau tidak perlu ganti, jangan dipotong: satu bidikan panjang, kameranya mendekat pelan dan halus.
- Sudut lain yang tersedia: dari belakang sutradara (`belakang(...)`), wajah sutradara (`dir`), benda atau tempat.
- Transisi hanya untuk pergantian bagian cerita, paling banyak sekitar 4 per menit: `geser`, `tembus`, `panel`. Jangan `halus` (wajah bertumpuk).
- Kepala tidak terpotong tepi atas gambar.
- Antar scene: tidak ada layar gelap dan tidak ada gambar yang membeku. Di ruangan yang sama kameranya bergeser dari tokoh lama ke tokoh baru (`2:kamera`), dua-duanya tetap bergerak, setiap bingkai tajam. Musik dan suara ruangan menyilang pelan.

## Bibir

- Bentuk mulut dari `mesin/bahan-suara/bibir.py`, dicocokkan huruf demi huruf dengan rekaman. Jalankan lagi setiap rekaman diganti.
- Bibir adalah lapisan sendiri (`bibir_lapis.py`). Dagu dan pipi tidak ikut tertarik.
- Kalimat yang diteriakkan diberi `teriak:true`, supaya mulutnya terbuka lebar.

## Tokoh dan suara

- Duduk: satu gambar utuh dari leher sampai sepatu. Dua tokoh tidak berdempetan.
- Keras setiap kalimat harus setara scene 1. `campur_casting.py` meratakannya dengan `telinga(...)` (keras menurut telinga, bagian diam tidak dihitung). Keras rata-rata satu film saja tidak cukup: beberapa kalimat pernah 3 dB lebih pelan.
- Satu tokoh satu suara di semua episode. Suara suasana paling sedikit 23 dB di bawah ucapan. Bunyi HP pelan, tetap terdengar.

## Berkomunikasi

- Bahasa Indonesia sederhana, satu langkah kecil. Kirim video yang tinggal diklik, dan buka foldernya.
- Repo publik `asistensnap/Animasi-2D` hanya berisi kode dan panduan. Gambar tokoh, rekaman, video, daftar suara, naskah dan judul film yang belum terbit tidak diunggah.
- Jangan mengubah berkas `Film/mesin` saat render berjalan.
