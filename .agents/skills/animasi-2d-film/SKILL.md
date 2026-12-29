---
name: animasi-2d-film
description: Aturan wajib film anime 2D di D:\Animasi 2D\Film . Pakai setiap kali membuat atau merevisi scene, menit, episode, tokoh, pose, gerak, leher, bibir, transisi, suara, contoh 480p atau render 1080p film ini, juga saat pengguna bilang "lanjut scene", "patah", "goyang", "leher", atau "lipsync".
---

# Film anime 2D: aturan supaya tidak revisi berulang

Pengguna sudah berkali-kali merevisi hal yang sama. Setiap aturan di bawah lahir dari revisi itu. **Mutu acuan adalah scene 1 (`menit-1.mjs`), yang sudah disetujui.**

Peta seluruh alur dan folder ada di `Film/ALUR-KERJA.md`. Tulis namamu di `Film/PAPAN-KERJA.md` sebelum mulai.

**Film panjang (di atas 3 menit): baca juga `.agents/skills/video-long-2d/SKILL.md`.**

Baca dulu: `Film/POSISI-TERAKHIR.md` (yang sudah selesai dan langkah berikutnya; perbarui setiap bagian selesai), `Film/CARA-KERJA.md` (cara kerja lengkap) dan `Film/SUARA-TOKOH.md` (suara tetap tiap tokoh; hanya ada di komputer pengguna).

## Tempat kerja

**Semua pengerjaan di `D:\Animasi 2D`, tidak ada yang di C.** Pemilik film sudah berkali-kali meminta ini.

- Berkas kerja sementara (skrip bantu, papan gambar, percobaan): `D:\Animasi 2D\.runtime\kerja\<nama scene atau film>`. Jangan memakai folder sementara bawaan aplikasi atau `%TEMP%` di C. Kalau alat butuh folder sementara, arahkan TEMP dan TMP ke `D:\Animasi 2D\.runtime\tmp`. Catatan dan checkpoint proyek juga di D (`Film\PAPAN-KERJA.md`, `POSISI-TERAKHIR.md`, `.runtime\catatan`), tidak di C.
- Chrome selalu mengunduh ke folder Downloads di C. Begitu selesai, langsung pindahkan ke tempatnya di D sebelum dipakai: lembar pose ke `Film\tokoh-anime\_lembar-bersama`, latar ke `Film\latar-anime`, rekaman ke folder `suara\mentah` episodenya. Hanya berkas yang kamu unduh sendiri. Berkas pemilik film di Downloads tidak disentuh.
- **Sebelum mengunduh apa pun, nyalakan dulu** `bash .runtime/kerja/pindah-unduhan.sh` di latar belakang. Unduhan gambar baru langsung pindah ke `.runtime\kerja\unduhan` di D. Pemilik film sudah menegur dua kali soal unduhan di C (23 Desember 2026).
- Sebelum selesai, periksa folder Downloads: tidak ada unduhan film yang tertinggal.
- **Bersih-bersih** (keputusan pemilik film, 23 Desember 2026: "aset gambar jangan dihapus, yang dihapus hanya video revisi"). Sesudah satu scene disetujui, pindahkan **hanya video revisi** (contoh 480p, video percobaan) ke Recycle Bin D. **Gambar jangan pernah dibuang**, termasuk gambar percobaan dan unduhan asli, karena bisa dipakai lagi. Film di `hasil`, rekaman, skrip dan `proyek-saya.json` juga tidak.
- **Sebelum membuat gambar baru, cari dulu yang cocok di D**: `Film/latar-anime`, `Film/tokoh-anime/*/gambar-asli`, `_lembar-bersama`, `_lembar-duduk`, `Film/bahan`. Buat baru hanya kalau memang tidak ada yang pas.

## Urutan kerja

1. Tulis dialog, akting dan bidikan di `menit-N.mjs`, memakai `panggung-casting.mjs`.
2. Lihat papan gambar: `node menit-N.mjs lembar papan.jpg`.
3. Jalankan `node Film/mesin/periksa.mjs episode/<episode>/menit-N.mjs`. **Harus "BAIK" sebelum render apa pun.** Baris "Perlu dilihat" dilihat di gambar besar.
4. Lihat leher tiap tokoh: `node Film/mesin/periksa-leher.mjs episode/<episode>/menit-N.mjs <Tokoh> keluar.png`.
   **Lihat setiap bidikan dalam ukuran besar, satu per satu**, dan jawab daftar "Tangan dan benda" di bawah. Papan gambar kecil tidak cukup: contoh scene 3 pernah dinyatakan rapi dari 15 gambar kecil, padahal tangan, sapu, kerupuk dan bibirnya salah.
   **Setiap video selalu punya storyboard yang dilihat pengguna lebih dulu** (permintaan 24 Desember 2026: "setiap membuat video selalu ada storyboardnya biar saya lihat terlebih dahulu"). Berlaku untuk scene baru, revisi gambar, Short, pembuka, atau klip apa pun. Buat dengan `node Film/mesin/storyboard.mjs <menit-N.mjs>`: gambar bernomor tiap bidikan dengan nama adegan, lama, dan dialognya. Kirim ke chat, lalu **berhenti dan tunggu**. Tanpa persetujuan storyboard, jangan membuat contoh 480p, 1080p, atau video Flow untuk adegan itu. Pengguna cukup menyebut nomor yang salah. Membetulkan gambar jauh lebih murah daripada merender ulang.
5. Render contoh kecil: `node menit-N.mjs contoh` (480p, beberapa menit).
6. Periksa contohnya: `python Film/mesin/periksa_video.py <menit-N.mjs> <contoh.mp4>`, lalu lihat sendiri beberapa gambar dari videonya.
7. Baru kirim contoh 480p ke pengguna. Kalau dijawab **"lock"**, scene itu dikunci (gambar, gerak, dan suaranya disimpan dan tidak disentuh lagi) dan langsung lanjut ke scene berikutnya. Kalau dijawab **"revisi"**, betulkan hanya yang disebut lalu kirim 480p lagi. **1080p dibuat sekaligus di akhir**, sesudah semua scene dikunci (keputusan pengguna, 26 Desember 2026; rinciannya di `.agents/skills/video-long-2d/SKILL.md`): `lukisan`, `susun --proyek`, lalu gabungkan semua scene memakai `node Film/editor/gabung.mjs <episode> 1 2 ...` (1080p). Lalu bersih-bersih.
8. Kalau semua scene sudah dikunci: `bash Film/mesin/film-1080p.sh <episode> <jumlah scene>` (gambar, susun, gabung, suara rata, pembuka dan penutup), lalu `python Film/mesin/periksa_film_lengkap.py <episode>`. Hasilnya `-LENGKAP.mp4`. Rinciannya di `CARA-KERJA.md` bagian "Film lengkap".
9. Catat pelajaran baru di sini dan di `CARA-KERJA.md`.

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
- **Berjalan harus benar-benar melangkah** (keputusan pemilik film, 24 Desember 2026, berlaku untuk semua film): kaki bergantian melangkah, lengan mengayun pelan, telapak yang menapak diam di lantai, mulai dan berhentinya pelan. Badan yang berdiri **tidak boleh digeser** ke tempat lain di dalam bidikan. Buat videonya di Flow dari gambar awal dan gambar akhir tokohnya. Kalau video Flow tidak bisa atau hasilnya jelek, buat dari gambar seperti biasa: beberapa pose langkah berurutan. Caranya di `CARA-KERJA.md` bagian "Berjalan".
- **Benda yang berubah bentuk (kardus dibuka, kertas dilipat) tidak memakai video AI**: bentuknya meleleh dan ditolak pemilik film (28 Desember 2026). Hitung dari gambar aslinya, tiap bagian berputar di engselnya.
- **Tokoh yang berjalan tidak boleh melewati benda.** Cek jalur kakinya terhadap benda di lantai sebelum storyboard.
- **Kendaraan yang lewat (Vespa) di video Flow selalu diperiksa diperbesar.** Penghalusan otomatis merobeknya dan wajah pengendaranya sering leleh. Caranya di `Film/CARA-KERJA.md` bagian "Kendaraan yang lewat cepat di video Flow".
- **Video Flow tidak boleh diputar bolak-balik atau dipercepat apa adanya** (pembuka ditolak 24 Desember 2026: "masih terlihat goyang goyang tidak mulus"). Benda yang seharusnya diam (jemuran, sarung, kaki) ikut bergetar. Pisahkan bagian yang bergerak dari satu gambar diam, gerakkan dengan kurva halus, lalu ukur dengan `Film/pembuka-penutup/gambar-atap/ukur-goyang.py`. Benda yang digantung atau diikat harus terlihat tempat mengikatnya.
- Gambar badan, lengan, dan tangan **tidak pernah** ditekuk atau dilenturkan, sedikit pun. Gerak tangan baru berarti gambar pose baru, dan posenya hanya berganti saat seluruh gambarnya berganti. Wajib `node Film/mesin/periksa-tangan.mjs <menit-N.mjs>` sampai BAIK (pengguna, 26 Desember 2026: tangan yang ditekuk terlihat "gaya ai cacat").
- Pose berganti **tepat di potongan gambar**, tidak pernah di tengah bidikan.
- Wajah yang bentuk kepalanya berbeda (dagu bergeser lebih dari 20 titik, misalnya seri `e` Samsul) hanya dipakai mulai tepat di potongan, dan tidak berkedip.
- Kamera tidak diguncang. Guncangan membuat adegan terlihat patah.
- Garis cepat hanya untuk kaget, sekitar 0,4 detik. Kalau harus lama (berteriak), pakai `laju:9` dan `kuat` kecil supaya tidak berkedip.

## Tangan dan benda

- Tangan atau benda tidak digerakkan sebagai lapisan sendiri. Kertas turun = gambar pose lain, digantikan tepat di potongan (potong dulu ke tokoh lain, lalu kembali). Lapisan lengan yang digeser terlihat copot. Satu-satunya pengecualian: lengan utuh yang dipotong di jahitan baju, digambar di belakang badan, dan berputar di bahu, seperti `lengan-naik.mjs` di film ini.
- Setiap tangan tersambung ke pergelangan, siku dan bahu. Jumlahnya dua, besarnya sama, dan tingginya masuk akal.
- **Tangan yang tidak memegang apa-apa juga diperiksa dari dekat, di gambar asal sebelum dijadikan video.** Pergelangannya lurus dengan lengan bawah. Berkacak pinggang berarti jempol di sabuk dan jari ke depan, atau tangan tergantung bebas. Telapak terbuka di punggung dengan pergelangan menekuk terlihat patah.
- Setiap benda dipegang tangan yang terlihat, atau jelas bersandar pada sesuatu. Tidak ada benda yang muncul sendiri dari balik pintu.
- Ukuran benda dibandingkan dengan kepala (sekitar 28 cm dengan rambut): kerupuk sekitar sepertiga kepala, gelas sepertiga, kertas A4 sedikit lebih tinggi dari wajah.
- **Benda yang sama harus sama ukurannya di semua bidikan, dekat maupun jauh.** Ukur dalam sentimeter sebelum mengirim: panjang benda dibagi titik per cm, dan di gambar dekat bandingkan dengan kepalan tangan (10 cm). Ukuran tetap: sapu lidi 79 cm (satu gambar, `bahan/properti/sapu.png`), pengki 28 cm, kepalan 10 cm. Pernah ditolak karena sapunya 72, 80 dan 57 cm di tiga bidikan ("sapu dan tangan dan pengki harus proporsional").
- **Benda kaku yang bergerak (sapu, pengki, papan) jangan dibiarkan dari video.** Di antara dua gambar asli garisnya bergelombang dan berbayang. Lacak letak dan arahnya, lalu pasang satu gambar yang bersih (`mesin/bahan-gambar/sapu_bersih.py`). Periksa bingkai antara, bukan hanya bingkai aslinya.
- Kalau sebuah gerakan sulit digambar, sederhanakan adegannya. Adegan sederhana yang rapi lebih baik daripada gerakan sulit yang aneh.

## Potongan dan transisi

- Gambar berikutnya harus **ganti tokoh, ganti sudut, atau berubah ukuran paling sedikit 25%**. Tokoh yang sama dengan ukuran hampir sama terlihat meloncat.
- Kalau tidak perlu ganti, jangan dipotong: satu bidikan panjang, kameranya mendekat pelan dan halus.
- Sudut lain yang tersedia: dari belakang sutradara (`belakang(...)`), wajah sutradara (`dir`), benda atau tempat.
- **Berlaku untuk film baru sejak 26 Desember 2026 (keputusan pengguna):** kamera diam di dalam bidikan dan setiap ganti sudut harus halus. **Patokan editing = scene yang sudah dikunci atau diterima pemilik film di film atau Short itu sendiri.** Buka scene itu, lihat pergantian gambarnya satu per satu, lalu pakai cara yang sama persis. Jangan membawa cara, angka, atau gerak kamera dari film lain, dan jangan menambah zoom, larut, atau blur yang tidak ada di scene itu. **Cara kamera yang disetujui 27 Desember 2026: diam dulu selama dialog (semua yang mengobrol di satu gambar, 5 sampai 10 detik), baru pindah pelan dan halus.** Badan dan benda tidak pernah digeser utuh, dan tidak ada ayunan terus-menerus. Rinciannya di `.agents/skills/video-long-2d/SKILL.md`, bagian "Ganti sudut, gerak, dan suasana".
- Film lama (Film pertama) tetap seperti adanya: transisinya hanya untuk pergantian bagian cerita, paling banyak sekitar 4 per menit: `geser`, `tembus`, `panel`. Jangan `halus` (wajah bertumpuk).
- Kepala tidak terpotong tepi atas gambar.
- Antar scene: tidak ada layar gelap dan tidak ada gambar yang membeku. Di ruangan yang sama kameranya bergeser dari tokoh lama ke tokoh baru (`2:kamera`), dua-duanya tetap bergerak, setiap bingkai tajam. Musik dan suara ruangan menyilang pelan.

## Bibir

- Bentuk mulut dari `mesin/bahan-suara/bibir.py`, dicocokkan huruf demi huruf dengan rekaman. Jalankan lagi setiap rekaman diganti.
- Bibir adalah lapisan sendiri (`bibir_lapis.py`). Dagu dan pipi tidak ikut tertarik.
- Kalimat yang diteriakkan diberi `teriak:true`, supaya mulutnya terbuka lebar.
- Tawa lepas (wajah `e1`): jangan ditempeli bibir bicara, sisa mulut aslinya terlihat seperti kumis. Pakai mulut aslinya yang dibuat bertingkat oleh `mulut_tawa.py`, contohnya `tawa()` di `menit-3.mjs`. Perbesar mulut di beberapa bingkai berurutan sebelum mengirim, karena `periksa_video.py` tidak melihat cacat ini.
- Tokoh yang diam dan senang: wajah `s1` (senyum tipis) dari `senyum_tipis.py`. Wajah `b1` saja terlihat murung setelah adegan tertawa.
- Bunyi kecil di bagian hening (kertas gemetar, kerupuk) diukur dulu terhadap suara ruangan. Ratakan letupannya, lalu taruh 4-10 dB di atas suara ruangan.

## Tokoh dan suara

- Gambar pose dan tokoh dibuat di Google Flow lebih dulu, lewat browser bawaan Claude (pengguna sudah login di sana, keputusan 24 Desember 2026; extension Chrome hanya kalau ada kendala; kendala yang sudah pasti: unduhan di browser Claude memunculkan jendela "Simpan" yang tidak bisa diklik AI, dicoba lagi 26 Desember 2026; setiap kendala langsung dilaporkan ke pengguna dan dicatat), dengan gambar tokoh aslinya sebagai acuan. Kalau Flow tidak bisa atau kena batas, baru pakai Gemini. **Jangan memakai atau mencari gambar di Higgsfield**: gambar film ini tidak pernah ada di sana. Suara lewat ElevenLabs.
- Duduk: satu gambar utuh dari leher sampai sepatu. Dua tokoh tidak berdempetan.
- Sebelum film lengkap dikirim, jalankan `ratakan_film.py`. Pemilik film selalu meminta suara stabil di seluruh film dan dialog paling keras.
- Keras setiap kalimat harus setara scene 1. `campur_casting.py` meratakannya dengan `telinga(...)` (keras menurut telinga, bagian diam tidak dihitung). Keras rata-rata satu film saja tidak cukup: beberapa kalimat pernah 3 dB lebih pelan.
- **Efek suara komedi: tidak sepi, tidak terlalu ramai, waktunya pas** (pemilik film, 28 Desember 2026). Scene berbunyi sejak detik pertama, satu efek untuk satu lelucon, di sela kalimat, cukup keras, dari `Film/bahan/suara`. Rinciannya di `video-long-2d/SKILL.md` bagian "Suara komedi".
- Satu tokoh satu suara di semua episode. Dialog selalu paling keras: minimal 12 dB di atas jumlah suara lain di setiap kalimat (`mesin/imbang_suara.py`). Suasana 23 dB di bawah ucapan kalau ada musik, sekitar 18 dB kalau tanpa musik, dan isinya harus punya nada tinggi supaya terdengar di HP. Setiap gerak yang terlihat punya bunyi. Bunyi HP pelan, tetap terdengar.
- Tangan menaruh atau melepas benda disusun dari potongan gambar bersih (`headphone_scene5.py`), tidak dari video yang diperlambat. Video yang diperlambat selalu berbayang.

- Adegan yang banyak heningnya: beri `penguat` yang sama dengan scene yang sudah disetujui di `C.selesai(...)` (angkanya di `editor/suara.json`). Kalau dibiarkan otomatis, kalimatnya jadi sekitar 1 dB terlalu keras.
- Tangan yang **gemetar kecil di tempatnya** memakai `getar:{kotak,pudar,geser}` pada pose utuh: tangan dan kertasnya bergetar, memudar halus sebelum siku, jadi tidak ada yang lepas. Jangan memakai lapisan lengan terpisah. Benda yang berpindah tempat, misalnya naskah turun, memakai pose lain tepat di potongan.
- Tokoh yang bibirnya gepeng saat bicara (kumis, mulut kecil) memakai `lukisMulut`: wajah tanpa mulut dari `mulut_lukis.py`, lalu mulutnya dilukis dengan tebal garis tetap. Contohnya fungsi `bicara` di `menit-3.mjs`.
- Tokoh yang dicerminkan (`arah:-1`): saku, bunga dan gambar di baju ikut berpindah sisi. Buat pose `-cermin` yang hiasannya ditaruh di sisi sebaliknya, supaya di layar tetap di sisi yang sama.
- Tinggi tokoh di depan pintu dihitung, bukan dikira-kira: bukaan pintu sekitar 205 cm, jadi titik per cm = tinggi bukaan : 205, sedikit lebih besar kalau berdiri lebih ke depan. Pakai angka itu untuk `sk`.
- Lihat juga ujung rambut panjang. Gambar kepala yang rambutnya terpotong lurus di bahu harus diberi ujung meruncing.
- Alis dobel saat berkedip berarti alis wajah itu lebih tinggi daripada wajah mata tertutup (`b6`). Matikan kedipannya di wajah itu.
- Unduhan dan file sementara di D (`.runtime/tmp`). Chrome menyimpan ke `folder Downloads di C`, jadi pindahkan segera.
- Setelah menambah kode ke berkas `Film/mesin`, gambar satu bingkai yang memakainya dulu sebelum menjalankan `contoh`.

## Tempat dan benda harus masuk akal (koreksi pengguna di scene 4)

- Sebelum membuat latar baru, cari dulu gambar tempat yang sudah ada di `latar-anime` dan ikuti persis. Jangan menambah benda yang tidak ada di sana (warung di tengah jalan dan pagar tertutup ditolak).
- Makanan yang dimakan harus terbuka atau terkupas. Kalau masih tertutup, hanya dipegang.
- Saat menggigit, mulut terbuka lebar dan makanannya masuk ke mulut, tidak menutupi hidung atau pipi. Kepala, tangan dan makanan dilukis dalam satu gambar.
- Benda di atas meja mengikuti sudut pandang mejanya dan rebah penuh di atasnya. Kalau tokoh menghadap lurus ke depan, meja, benda dan badan satu garis tengah.
- Leher dan kerah harus terlihat. Kepala yang menempel di bahu dianggap salah walaupun `periksa.mjs` BAIK.
- Tokoh yang mengintip: hidung ke bawah tertutup rapat oleh benda di depannya, matanya bebas, badannya ada di belakang. Kepala utuh yang muncul di atas benda terlihat seperti kepala tempelan.
- Chrome hanya mengizinkan satu unduhan otomatis per tab Gemini. Untuk unduhan berikutnya, buka percakapan yang sama di tab baru.

## Film berikutnya

- Film pertama selesai di scene 5 (keputusan pemilik film, 24 Desember 2026: "tidak usah ada scene 6"). Jangan membuat scene 6.
- **Film 04 adalah pedoman film berikutnya, tetapi temponya dipadatkan** (pemilik film, 29 Desember 2026: "temponya sedikit lambat", naskahnya diperbarui "biar tidak bosan"). Naskah baru dihitung dulu temponya dan diberi usul padat satu kali sebelum suara direkam. Sasaran dan caranya di `video-long-2d`, bagian "Tempo". Alatnya `node Film/mesin/ukur-tempo.mjs <folder film>`.
- **Gambar selalu penuh satu layar, tanpa pita hitam**, sejak detik 0 (29 Desember 2026).
- Film sesudahnya dibuat berbeda: seperti film Dhot Design, dialognya jauh lebih banyak dan ceritanya mengalir, dengan penyuntingan tetap bagus dan halus. Baca `Film/GAYA-FILM.md`.
- **Pembuka dan penutup selalu yang sama** (`Film/pembuka-penutup/OPENING` dan `CLOSING`): pembuka 5 detik = atap rumah, bapak bersarung melambai, kucing kecil bilang "Subscribe!" pelan, musik "TOON Opening" paling keras, **tanpa tulisan apa pun** dan tanpa ketawa. Penutup 12 detik = adegan gang dengan pagar terbuka lalu logo tanpa kata-kata, dengan musik versi pertama (ketawa kecilnya boleh). Tidak ada layar hitam. Jangan dibuat ulang untuk film baru. Rinciannya di `Film/CARA-KERJA.md` bagian "Pembuka dan penutup tetap".

## Setelah film disetujui

- **Umur, tinggi, dan bentuk badan tokoh sama di semua gambar baru, termasuk thumbnail.** Cocokkan dengan gambar aslinya sebelum dikirim. Mpok Oneng pernah tergambar kecil dan kurus seperti anak-anak, lalu ditolak (29 Desember 2026).
- Thumbnail, judul, deskripsi, hashtag, tag dan post komunitas: ikuti `Film/CARA-UNGGAH.md` (gaya yang diterima: satu adegan penuh dan balon percakapan, judul dari riset YouTube). Alat gambarnya `Film/mesin/thumbnail/adegan-balon.mjs`. Yang mengunggah selalu pemilik film.
- Teks yang akan disalin pemilik film ditulis di chat dalam kotak siap salin.
- Chat yang sudah panjang boros pemakaian (keluhan pemilik film, 25 Desember 2026). Catat posisinya, lalu lanjut di chat baru dengan `Film/PROMPT-FILM-BARU.md`, yang cukup membaca `POSISI-TERAKHIR.md` dan panduan.

## Berkomunikasi

- Bahasa Indonesia sederhana, satu langkah kecil. Kirim video yang tinggal diklik, dan buka foldernya.
- Repo publik `asistensnap/Animasi-2D` hanya berisi kode dan panduan. Gambar tokoh, rekaman, video, daftar suara, naskah dan judul film yang belum terbit tidak diunggah.
- Jangan mengubah berkas `Film/mesin` saat render berjalan.

## Revisi hanya yang disebut pengguna

Perintah keras pengguna, 26 Desember 2026: betulkan hanya yang disebut. Wajah, pose, kamera, latar, dan adegan lain tetap persis seperti storyboard sebelumnya. Simpan salinan `menit-N.mjs` sebelum merevisi, lalu bandingkan versi lama dan baru berdampingan sebelum mengirim. Kekurangan lain cukup disebut satu baris. Satu perbaikan, satu kali cek, kirim.
