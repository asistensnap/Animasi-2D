# Cara kerja film anime bergambar

**Short 01, Scene 3 R02.** Ukur juga pasangan bingkai tepat sebelum dan sesudah perpindahan dari pose gambar ke rangka gerak. Saat memeriksa jeda satu detik dari MP4, bandingkan posisi garis dan luas piksel yang berubah banyak. Kompresi bisa mengubah nilai terang beberapa tingkat meski gambar sumber diam.

**Short 01, berdiri di Scene 3.** Jika tubuh terlihat patah, hitung lama pose tertahan dan perpindahan siku, kepala serta tumit tiap bingkai saat beban berpindah. Tandai sendiri kaki yang menumpu dan waktu telapak satunya mendarat. Gerak berdiri sebaiknya diperiksa sepanjang satu bidikan, tanpa menganggap tiap gambar antara sebagai sudut kamera baru.

**Short 01, contoh Scene 3.** Pisahkan nomor bidikan dan nomor pose. Saat Joni bangkit, tahan kamera pada bangku yang sama dan ukur posisi sandal dari lantai. Periksa tepi mulut saat tertutup juga. Untuk cel utuh gunakan gambar dekat hasil cek-3.mjs. Jika periksa_video.py menandai perubahan, ukur luas piksel yang berubah di pasangan bingkai MP4 dan tinjau gerakannya.

**Short 01, Scene 3.** Untuk menjaga rupa tokoh, sertakan gambar akhir scene yang disetujui sebagai acuan ImageGen bersama pose yang mau dibetulkan. Bandingkan belahan rambut, kacamata, corak batik, manset, warna sandal, tinggi bangku dan ukuran dompet. Saat tokoh berdiri, periksa juga pose saat telapak kaki menumpu dan tangan menekan lutut. Pemeriksaan lintasan di papan perlu diulang pada gerak sebenarnya.

**Arahan pemilik untuk Codex Short 02, 26 Desember 2026.** Untuk gambar baru atau revisi pakai ImageGen langsung dengan gambar acuan proyek. Tidak perlu Google Flow, Gemini atau Chrome untuk episode ini. Simpan versi baru di folder aset episode. Suara tetap dari ElevenLabs. Persetujuan storyboard tetap wajib sebelum membuat video.

Panduan ini merangkum cara membuat adegan dengan tokoh bergambar (`mesin/rig/boneka.mjs`) dan semua hal yang pernah harus direvisi. Baca sebelum mengerjakan menit baru.

Alur singkat dari naskah sampai editing ada di `ALUR-KERJA.md`. Berkas ini penjelasan lengkapnya.

## Lokasi di komputer ini

| Isi | Lokasi |
| --- | --- |
| Folder utama proyek | `D:\Animasi 2D` |
| Semua film | `D:\Animasi 2D\Film` |
| Tiap episode | `D:\Animasi 2D\Film\episode` |
| Video jadi | `D:\Animasi 2D\Film\episode\<nama-episode>\hasil` |
| Dialog dan campuran suara episode | `D:\Animasi 2D\Film\episode\<nama-episode>\suara` |
| Gambar tokoh, satu folder tiap tokoh | `D:\Animasi 2D\Film\tokoh-anime` |
| Lembar pose asli beberapa tokoh | `D:\Animasi 2D\Film\tokoh-anime\_lembar-bersama` |
| Latar anime | `D:\Animasi 2D\Film\latar-anime` |
| Benda dan properti | `D:\Animasi 2D\Film\bahan\properti` |
| Musik dan efek suara | `D:\Animasi 2D\Film\bahan\suara` |
| Mesin film | `D:\Animasi 2D\Film\mesin` |
| Aplikasi editor | `D:\Animasi 2D\Film\editor`, dibuka dengan `D:\Animasi 2D\Film\BUKA-EDITOR.cmd` |
| Data editor tiap episode | `D:\Animasi 2D\Film\episode\<nama-episode>\editor` |
| Daftar suara tetap tiap tokoh | `D:\Animasi 2D\Film\SUARA-TOKOH.md` |
| Salinan repo publik | `D:\Animasi 2D\out\publish-animasi-2d` |

Di tiap folder tokoh, `gambar-asli` berisi lembar asli dan `potongan` berisi gambar yang dipakai mesin. Jangan memakai isi `bahan\suara\7-berhak-cipta` untuk film yang diunggah.

Aturan singkat yang wajib diikuti ada di skill `.agents/skills/animasi-2d-film/SKILL.md`. Berkas ini penjelasan lengkapnya.

## Urutan kerja

Render penuh dilakukan **sekali saja, paling akhir**. Semua koreksi dilakukan pada gambar diam, karena jauh lebih cepat.

1. **Baca naskah menit itu.** Buat daftar gerak tangan, posisi duduk atau berdiri, benda yang dipegang dan ekspresi yang diperlukan.
2. **Pakai ulang yang sudah ada.** Pose tiap tokoh tercatat di `pose.json` miliknya. Pesan gambar baru hanya untuk yang belum ada, dikumpulkan jadi satu lembar.
3. **Susun bidikan, tempo dan suara.**
4. **Buat storyboard** dengan `storyboard.mjs`, satu gambar bernomor untuk tiap bidikan, jalankan `periksa.mjs`, lalu periksa dengan daftar di bawah. **Kirim ke pemilik film dan tunggu persetujuannya sebelum membuat video apa pun.**
5. **Kirim contoh 480p** setelah lolos `periksa.mjs` dan `periksa_video.py`. Koreksi di tahap ini.
6. **Render penuh.** Periksa hasilnya, lalu hapus video lama.

## Perintah

Jalankan dari folder utama proyek. `ADEGAN` adalah berkas adegan, misalnya `menit-1.mjs` di folder episode.

| Perintah | Hasil |
| --- | --- |
| `node Film/mesin/storyboard.mjs ADEGAN` | storyboard bernomor dengan nama adegan, lama dan dialog, untuk dikirim ke pemilik film (sekitar 10 detik) |
| `node Film/mesin/storyboard.mjs ADEGAN 4 9=12.5` | hanya nomor yang direvisi; nomor 9 diambil di detik 12,5 |
| `node ADEGAN lembar papan.jpg` | papan gambar, dua gambar tiap bidikan |
| `node ADEGAN lembar papan.jpg 12.5 13.0` | papan gambar pada detik tertentu |
| `node ADEGAN gambar 12.5 folder` | satu gambar ukuran penuh |
| `node ADEGAN lukisan` | menggambar ulang filmnya saja, tanpa teks dan suara (sekitar 20 menit untuk 1 menit film) |
| `node ADEGAN lukisan 5.7-9.8 52-61` | menggambar ulang hanya detik yang berubah, sisanya disalin dari gambar lama tanpa turun mutu |
| `node ADEGAN susun` | menyusun video dari gambar yang sudah ada: transisi, teks, suara (beberapa menit) |
| `node Film/editor/gabung.mjs <episode> 1 2` | menggabungkan scene menjadi satu film 1080p, lihat **Menggabungkan scene** |
| `python Film/mesin/ratakan_film.py <episode>` | meratakan suara seluruh film gabungan, lihat **Film lengkap** |
| `node Film/editor/lengkap.mjs <episode>` | memasang pembuka dan penutup, hasilnya `-LENGKAP.mp4`, lihat **Film lengkap** |
| `node ADEGAN buat` | keduanya sekaligus, video penuh 1080p 60 fps |
| `node ADEGAN contoh` | contoh kecil 480p dengan suara dan transisi, beberapa menit |
| `node Film/mesin/periksa.mjs ADEGAN` | mencari potongan yang meloncat, kepala yang melompat atau goyang, pose yang berganti di tengah bidikan, dan leher yang belum menyatu (sekitar 1 menit) |
| `node Film/mesin/periksa-leher.mjs ADEGAN <Tokoh> keluar.png` | leher satu tokoh dari dekat, untuk semua pose dan wajah yang dipakai |
| `python Film/mesin/periksa_video.py ADEGAN video.mp4` | lompatan gambar dan kecocokan bibir di video jadi |
| `node Film/mesin/dekat-leher.mjs ADEGAN <Tokoh> keluar.png 24 26.2` | leher satu tokoh pada detik tertentu, diperbesar |
| `python Film/mesin/periksa_keras.py ADEGAN1 video1 ADEGAN2 suara2.wav` | keras tiap kalimat, dibandingkan dengan scene yang sudah disetujui |
| `node Film/mesin/uji.mjs` | pemeriksaan mesin |

Papan gambar bisa dibuat tiga sekaligus. Jangan lebih, komputer hanya punya empat inti.

## Daftar periksa sebelum render

Perbesar bagian yang diperiksa. Kesalahan kecil tidak terlihat di gambar utuh.

**Badan**
- [ ] Pergelangan tidak patah, jumlah jari benar.
- [ ] Bahu utuh, tidak terpotong lengan atau bingkai.
- [ ] Dagu dan leher menyambung. Tidak ada garis leher ganda, kerah berada di depan leher.
- [ ] Kaki menapak lantai. Saat duduk, badan menempel di kursi dan lutut wajar.
- [ ] Tinggi tokoh pas dengan pintu, kursi dan tokoh lain.

**Gerak**
- [ ] `mesin/periksa-tangan.mjs` BAIK: tidak ada tangan yang dibengkokkan, pose tidak berganti saat kamera bergeser.
- [ ] Dada, baju dan lengan tidak melar atau bergelombang. Yang boleh bergerak hanya putaran kaku.
- [ ] Siku diperbesar pada sudut terjauhnya. Tidak ada celah, garis putus atau serabut hitam.
- [ ] Kedipan pelan dan satu kali, sekitar 0,3 detik. Di adegan ramai, tokohnya tidak berkedip bersamaan.
- [ ] Semua gerak mulai dan berhenti pelan, tanpa memantul. Gerak mendadak hanya untuk kaget atau lucu.
- [ ] Tepi latar tidak pernah terlihat saat kamera bergeser.

**Benda**
- [ ] Benda yang dipegang benar-benar digenggam. Pulpen dan sapu tidak melayang.
- [ ] Benda di pangkuan atau meja tidak menembus badan dan punya bayangan.
- [ ] Benda yang jatuh atau dilepas tetap ada di tempat jatuhnya.

**Pergantian**
- [ ] Periksa bingkai tepat sebelum dan sesudah pose berganti. Tidak ada sisa tangan atau benda.
- [ ] Kalau pose berganti bersamaan dengan potongan gambar, beri angka 1 di kunci pose: `[38.04,'aku',1]`.

**Penyuntingan**
- [ ] Ada tempo cepat, sedang dan lambat. Antar ucapan ada napas 0,4 sampai 0,8 detik, tidak saling menyerobot.
- [ ] Bidikan panjang diberi zoom pelan.
- [ ] Zoom cepat ke wajah untuk kaget, zoom keluar untuk memperlihatkan kelucuan.
- [ ] Kepala tidak terpotong dan tidak tertutup logo atau subtitle.
- [ ] Transisi besar tidak dipakai di setiap potongan, supaya tetap terasa. Potongan lain dipotong langsung.
- [ ] Tidak ada gambar yang ditumpuk tembus pandang atau dikaburkan saat berganti. Larut 0,2 detik membuat wajah bertumpuk dan pengguna melihatnya seperti lag.
- [ ] Transisi mulai dan berhenti pelan. Tidak ada geseran yang mendadak. Lihat bingkai pertama transisi: gambar berikutnya tidak boleh sudah tampak di tepi.
- [ ] Tinggi kepala dengan rambut sekitar 28 sampai 30 cm untuk semua tokoh dewasa. Atur di `BESAR_KEPALA` dalam `mesin/rig/boneka.mjs`. Helm ikut mengecil bersama kepala.
- [ ] Tokoh yang duduk berjajar terlihat sama besar. Tokoh di samping orang gemuk mudah tampak kekecilan.

**Suara**
- [ ] Jeda diisi efek lucu, tetapi tidak menimpa ucapan.
- [ ] Efek jatuh tepat pada gerakannya.
- [ ] Kekerasan suara sekitar -14 LUFS, puncak di bawah -1 dBFS.
- [ ] Suara tiap tokoh selalu sama di semua episode.
- [ ] Suasana mengikuti adegan: lihat bagian Suara suasana di bawah.
- [ ] Kata yang mudah salah dengar sudah ditranskripsikan dari campuran akhir, bukan hanya dari rekamannya.

**Berkas**
- [ ] Klip dan gambar pembuka memakai sumber HD.
- [ ] Logo PNG tembus pandang, tanpa kotak. Tidak ada garis atau benda lain tepat di belakang logo, termasuk sudut bingkai REC.
- [ ] Video lama dihapus setelah video baru lolos pemeriksaan.

## Yang terbukti gagal dan gantinya

| Gagal | Pakai ini |
| --- | --- |
| Lengan disambung dari potongan lalu ditekuk | satu gambar badan atas utuh untuk tiap gerak tangan |
| Kaki duduk dibuat dengan menekuk kaki berdiri | gambar badan utuh yang memang duduk |
| Badan atas yang berdiri ditempel di atas kaki duduk (pinggul tidak menyatu) | satu gambar duduk utuh dari leher sampai sepatu, lihat **Tokoh duduk** |
| Dua tokoh berdempetan di satu kursi | satu duduk, satu berdiri, beri jarak antar badan |
| Tangan menyentuh kepala digambar tanpa melihat kepalanya | beri kepala biru polos sebagai acuan, lihat **Tokoh duduk** |
| Benda ditempel di atas tangan | tangan dan benda digambar bersama, atau kepalan digambar ulang di depan benda |
| Gambar badan ditekuk atau dilenturkan supaya terlihat bergerak | badan kaku diputar sedikit dari pinggul, lengan bawah jadi lapisan sendiri yang berputar di siku (`lapis_lengan.py`) |
| Pose berganti di tengah bidikan | pose berganti tepat di potongan gambar, lalu tangan mendarat pelan |
| Tempo cepat terus | jeda ditambah lewat tabel `JEDA`, tanpa mengubah waktu yang lain |
| Badan, kepala dan kamera berayun terus supaya terlihat hidup | akting tenang, lihat **Gerak yang tenang** |
| Huruf dibagi rata sepanjang kalimat untuk gerak bibir | `bibir.py`, lihat **Gerak bibir** |
| Kepala dan badan masing-masing punya leher | leher milik badan saja, lihat **Leher menyatu** |
| Memotong ke tokoh yang sama dengan ukuran hampir sama | satu bidikan panjang dengan kamera yang mendekat, atau ganti sudut, lihat **Potongan gambar** |
| Tokoh pindah tempat dengan menggeser gambar berdirinya | langkah sungguhan dengan telapak yang diam di lantai, lihat **Berjalan** |
| Mengguncang kamera saat adegan ramai | kamera tenang, mulut dan garis cepat yang bekerja |
| Contoh tanpa transisi, jadi yang dinilai berbeda dari hasil akhir | `contoh` memakai transisi yang sama dengan video akhir |
| Menilai hasil dari video penuh | menilai dari papan gambar dan potongan yang diperbesar |

## Membuat gambar pose baru

1. Minta satu lembar berisi beberapa pose dengan latar polos yang warnanya tidak ada di baju, tanpa kepala, gaya garis dan warna sama dengan lembar tokoh.
2. Pastikan jarak antar gambar cukup dan tidak ada bagian yang terpotong tepi.
3. Potong dengan skrip di `mesin/bahan-gambar/`:
   - `sendi_lengan.py` untuk pose badan atas
   - `badan_utuh.py` untuk badan utuh duduk atau berdiri
   - `kursi_kaki.py` untuk kursi beserta badan bawah
   - `lapis_lengan.py` untuk memisahkan lengan bawah yang harus bergerak. Tambahkan posenya ke `DAFTAR`
4. Lihat hasil potongan di atas latar adegan sebelum dipakai.

### Berdiri memegang benda, satu gambar utuh

- Lembar tiga pose dibuat dengan gambar tokoh aslinya sebagai acuan, lalu dipotong `mesin/bahan-gambar/naskah_utuh.py`. Skrip itu mencocokkan ukuran dan letak lehernya dengan `pose.jpg` asli, jadi kepala selalu pas.
- Di `pose.json` pose ini bertanda `utuh:true` dan `tapak` (titik sol sepatu). Badannya tidak condong, hanya bernapas.
- Benda yang menutup muka punya gambar `pose-<nama>-depan.png`. Gambar itu baru dipakai kalau tokohnya digambar dengan `{barang:()=>{}}`.
- Orang yang mengintip di balik pintu: celah pintunya diwarnai hijau di gambar latar, dibuat bening, lalu urutannya lorong, tokoh, daun pintu (`celahPintu()` di `menit-3.mjs`).
- Kalimat yang diucapkan berdua: rekaman kedua ditaruh sendiri supaya kata pertamanya jatuh bersamaan, dan subtitle hanya ditulis sekali.

**Pelajaran scene 3.** Contoh pertama ditolak karena lengan dari pose lain ditempel di atas badan: sikunya tidak pas, besarnya beda, dan terlihat copot saat digeser. Yang berhasil:

- Minta gambar tokoh menghadap depan, kedua lengan simetris, satu lembar berisi tiga tinggi kertas (dada, muka, perut). Pandangan tiga perempat membuat satu lengan tampak lebih pendek.
- Potong dengan `pose_scene3.py`. Pose untuk `arah:-1` dibuat cerminnya (`depan-dada-cermin`) supaya saku bajunya tetap di sisi yang sama.
- Benda berjari-jari seperti sapu lidi menyimpan warna hijau latar di sela-selanya. `lidiCokelat` mengubahnya jadi cokelat hanya di daerah sapu.
- Pintu yang dibuka lebih lebar: daun pintunya dirapatkan ke arah engsel (`pintu-dekat-lebar.png`), bukan digambar ulang.
- Setelah mengubah `Film/mesin`, bandingkan 22 gambar tiap scene lama dengan mesin sebelum diubah. Hasilnya harus sama persis.

## Tokoh duduk

Periksa siluet di antara kedua paha dengan skala kamera yang sama. Ujung bawah celana harus menyentuh bidang dudukan. Ukur titik bawah tiap sol terpisah. Waktu kaki selonjor, bayangan harus mengikuti sol baru. Cek dari dekat dan dari kepala sampai kaki, termasuk saat tokoh akan bangkit.

Badan, celana, kaki dan sepatu harus **satu gambar**. Kursinya gambar sendiri di belakang badan. Semua lembar ada di `tokoh-anime/_lembar-duduk/`.

1. Minta gambar tokoh duduk di kursi, tanpa kepala, latar hijau polos (`<Nama>-kursi.jpg`). Pinggul di atas dudukan, dua kaki menapak.
2. Dari gambar itu minta versi tanpa kursi, lalu versi kursi kosong (`<Nama>-kosong.jpg`). Kanvas, ukuran dan letak harus sama persis.
3. Untuk pose lain, minta hanya lengannya yang diubah. Badan dan kaki tetap (`<Nama>-<pose>.jpg`).
4. Kalau tangannya menyentuh kepala (menutup kuping), tempel kepala biru polos di letak aslinya lebih dulu, lalu minta tangannya digambar di depan kepala itu (`<Nama>-<pose>-biru.jpg`).
5. Jalankan `duduk_utuh.py <Nama>`, lalu `depan_poligon.py` untuk tangan atau gelas di depan muka, lalu `lapis_lengan.py m2` untuk lengan yang melambai. Hasilnya pose `duduk-<pose>`.
6. Di adegan pakai `dudukDi(...)` dari `panggung-casting.mjs`. Kaki dan pinggul diam di kursi, condongnya hanya dari pangkuan ke dada.

Tokoh yang berdiri dan duduk di film yang sama memakai salinan sendiri (`muatBoneka(nama, 'rangka', {salinan})`), karena batas kerahnya berbeda.

## Gerak yang tenang

Mulai adegan 2, semua tokoh memakai `tenang:true` di `pemain(...)`. Badan diam kalau tidak ada alasan bergerak.

- Tidak ada ayunan terus-menerus di badan, kepala, tangan atau kamera. Yang terus jalan hanya napas dan kedipan.
- Kepala mengangguk hanya di kata yang paling ditekan, bukan di tiap kata.
- Menoleh: mata melirik dulu, kepala menyusul sambil sedikit menunduk dan berkedip, badan ikut belakangan, rambut paling akhir.
- Satu tangan cukup satu gerak yang jelas. Lambaian paling banyak dua kali.
- Pose, wajah dan sikap yang ditulis dekat potongan gambar otomatis digeser tepat ke potongan.
- Di dalam satu bidikan, wajah hanya boleh berganti ke gambar yang arah kepala dan poninya sama. Alin: `b1` sampai `b8`, `e1`, `e5`, `f1`, `f2`, `f5`, `s1` (khawatir), `s2` (sepi), `s3` (senyum kecil). Wajah `e3`, `e4`, `e7`, `e8`, `f3`, `f4`, `f7`, `f8` digambar dari arah lain, jadi pakai hanya untuk satu bidikan penuh.

## Berjalan

Tokoh yang pindah tempat harus benar-benar melangkah. Gambar berdiri yang digeser di lantai ditolak pemilik film ("harus natural, tidak boleh bergeser saja", 24 Desember 2026).

Cara pertama, video dari Google Flow:

1. Gambar tokohnya dari rig film di latar hijau polos, ukuran penuh sampai sepatu: satu gambar di tempat awal, satu di tempat akhir.
2. Di Flow pilih Video, Frames, lalu pasang keduanya sebagai Start dan End. Tulis jumlah langkahnya, kamera diam, arah badan tetap, dan langkah terakhir melambat sampai kedua kaki sejajar. Pakai 4 detik atau lebih. Video 3 detik meloncat di langkah terakhir.
3. Unduh 1080p, langsung pindahkan ke D. Periksa setiap bingkai: kaki rangkap, sepatu berbayang, pose meloncat.
4. Kunci telapaknya. Di video Flow telapak yang menapak masih mundur sekitar 11 titik per bingkai, dan itu yang terlihat seperti meluncur. Lacak telapak itu, lalu geser seluruh gambarnya supaya telapaknya diam di lantai.
5. Kalau langkahnya terlalu banyak, buang satu putaran penuh (dua langkah) di antara dua bingkai yang posenya sama.
6. Saat kedua kaki berpapasan, penghalusan otomatis merobek sepatu dan tangan. Di saat itu pakai bingkai asli yang bersih, digeser mengikuti laju badan, dengan telapak yang menapak tetap diam. Lihat setiap bingkainya di atas latar polos sebelum dipasang.
7. Langkah terakhir diperlambat sampai sekitar setengah kecepatan, supaya badannya tidak berhenti mendadak.
8. Haluskan ke 60 bingkai per detik, buang hijaunya, lalu pakai sebagai pengganti rig di bidikan itu saja. Ukuran, warna, bayangan dan tempat berhentinya harus sama dengan rig di bidikan sebelum dan sesudahnya.
9. Bunyi langkah ditaruh tepat saat tiap telapak menyentuh lantai.

Skripnya `mesin/bahan-gambar/adit_jalan.py` (ambil, lacak, kunci, halus, hijau). Contoh pemakaiannya di adegan: fungsi `aditJalan` di `menit-4.mjs`.

Cara kedua, kalau video Flow tidak bisa atau hasilnya jelek: gambar pose langkah seperti biasa (tumit mendarat, menapak, kaki lewat, mengayun, untuk kaki kiri dan kanan), semuanya satu lembar dengan ukuran sama. Putar berurutan sekitar 8 gambar untuk dua langkah, dan majukan tokohnya tepat sejauh telapak yang menapak, supaya telapak itu tetap diam di lantai.

Bidikannya harus memperlihatkan kaki. Kalau kakinya tidak perlu terlihat, potong ke orang lain lalu kembali saat tokohnya sudah sampai.

## Kendaraan yang lewat cepat di video Flow

Contohnya Vespa di penutup. Dua hal yang selalu rusak: penghalusan otomatis ke 60 gambar per detik merobek kendaraannya, dan video Flow sendiri melelehkan wajah pengendaranya di beberapa gambar. Caranya (`mesin/bahan-gambar/vespa/`, jalankan berurutan dari folder kerja):

1. `halus60.py`: haluskan seluruh videonya. Orang yang berjalan hasilnya bagus, kendaraannya nanti diganti.
2. `lacak_vespa.py`: ukur letak kendaraan di tiap gambar asli.
3. `topeng_vespa.py`: pisahkan kendaraan dari latar (yang tetap sama kalau digeser mengikuti kendaraan = kendaraan).
4. `pasang_vespa.py`: geser kendaraannya sebagai satu benda utuh di atas latar yang bersih, bayangannya ikut, wajah yang leleh diganti wajah bersih dari gambar terdekat, dan orang di belakang sela diambil dari gambar sesudah kendaraan lewat.

Lihat hasilnya diperbesar di tiap gambar. Orang yang diam boleh diambil dari gambar lain, orang yang berjalan tidak.

**Cara yang lebih baik (dipakai di penutup versi 2, sesudah pemilik film melihat Joni dan Samsul masih goyang dan kabur):** jangan ambil kendaraannya dari video sama sekali. Minta satu gambar kendaraan beserta penumpangnya di latar hijau, kecilkan sekali saja ke ukuran layar, lalu geser dengan jumlah titik bulat yang sama di tiap bingkai (tidak pernah setengah titik, tidak diayun). Yang bergerak sendiri hanya baut rodanya, diputar sesuai jarak. Bayangannya digambar di bawah roda. Skripnya `mesin/bahan-gambar/pembuka-penutup/vespa_hijau.py` dan fungsi `vespa` di `pembuka-penutup.mjs`.

**Kamera goyang di video Flow:** video yang tampak diam tetap bergeser sampai 1 titik bolak-balik dan terlihat bergetar. Luruskan tiap bingkai ke gambar diam, lalu pakai gambar diam itu sebagai latar dan ambil hanya orangnya dengan tepi longgar (`pasang_jalan.py`). Latar di belakang orang diambil dari akhir video itu sendiri supaya menyatu.

## Benda yang dipegang dan bergerak

Tangan dan badan boleh dari video Flow, tetapi benda kakunya diganti satu gambar yang bersih.

1. `sapu_scene5.py` atau `layar_scene5.py`: badan dan tangan dari video. Putaran yang diulang disatukan ujungnya dengan `putar`. Video Flow hanya digambar sekitar 8 kali per detik, jadi gerak yang cepat akan berbayang; pakai bagian yang pelan saja, atau susun dari potongan gambar.
2. `sapu_bersih.py lacak`: letak ikatan sapu dikunci ke tangan, arah dan lengkungnya dari bentuk sapu lama. `sapu_bersih.py pasang`: sapu lama dibuang, sapu bersih dipasang.
3. Gambar dekat tangan mengambil sapu disusun dari potongan (`ambil_scene5.py`): tembok kosong, pengki, telapak di belakang sapu, sapu, lalu jempol dan jari di depannya. Ukurannya 12 titik per cm.
4. Tangan menaruh atau melepas benda (`headphone_scene5.py`): jangan memperlambat video. Bingkainya jadi berbayang dan tangannya hampir tidak bergerak. Minta tiga gambar ke Flow dari satu gambar yang sama: tempatnya kosong, bendanya saja di latar hijau, tangannya saja di latar hijau dengan jari lengkap. Letaknya sama persis dengan gambar asal, jadi tinggal disusun: jari di belakang benda, benda, lalu jempol di depannya. Geraknya: turun dan menyentuh, jari membuka, tangan pergi searah lengan, lalu bendanya diam sendiri sebentar. Kabel digambar sendiri supaya ujung bawahnya diam.
5. Pengki di tangan Nara: `pengki_nara.py`, pose `pengki-kecil-cermin`.
6. Lihat tepi tokohnya diperbesar dua kali dari gambar 1080p. Kalau bergerigi, haluskan dengan `mulus` di `sapu_bersih.py`: bentuk tepinya dihaluskan, dan warnanya rata-rata garis hitam di dekatnya. Jangan menyalin warna titik terdekat: garis hitamnya jadi putus-putus.
7. Tangan yang salah gambar di video diganti dengan `tangan_yati.py`: Flow membetulkan tangannya di gambar asli, lalu hanya lengan bawah dan tangan yang baru ditempel dan mengikuti badan di setiap bingkai (`lacak`, lalu `sapu_bersih.py pasang`). Ukur dulu skala dan geseran gambar Flow terhadap aslinya (`PETA`), karena Flow kadang melebarkan kanvasnya. Kalau posenya berubah di tengah gerakan, pasangkan titik yang sama di kedua gambar (`SAMA`) supaya garisnya tidak dobel.

## Leher menyatu

Periksa juga proporsi terhadap lembar pose dan gambar yang sudah disetujui. Samakan ukuran kepala pada dua gambar perbandingan lalu bandingkan bahu, lebar tengkuk dan jarak dagu ke kerah. Untuk benda berpindah tangan, samakan skala kamera sebelum mengukur. Pemeriksaan gerak otomatis tidak menilai ukuran benda atau kesesuaian tubuh dengan model.

Setiap kepala dipotong tepat di garis rahang, dan leher hanya digambar bersama badan. Waktu kepala menoleh atau menunduk, lehernya tetap menempel di kerah dan tidak pernah terlihat patah.

- Pakai `muatBoneka(nama, baju, {menyatu:true})`. Kalau ada wajah yang belum punya versi tanpa leher, mesinnya berhenti dan menyebutkan wajahnya.
- Potongannya dibuat `mesin/bahan-gambar/leher_menyatu.py <Tokoh>`. Untuk tokoh baru isi `rahang` (garis rahang dari kiri ke kanan) dan `pose` (tempat leher dipotong, tepi kiri dan kanannya). Wajah yang rahangnya di tempat lain ditulis di `lain`.
- Baris "PERIKSA" berarti garis rahangnya bergeser jauh dari perkiraan. Lihat gambarnya.
- Lihat hasil akhirnya dengan `periksa-leher.mjs`.
- Leher harus terlihat di bawah dagu, dengan bayangan yang sama di semua wajah. Kalau dagunya menutupi leher, naikkan kepala dengan `naik` di `muatBoneka` (Alin 20).
- Tokoh berambut panjang diberi `rambut` (warna, lebar kiri, lebar kanan) dan `bahu` (panjang, tebal): rambut di belakang leher dan di atas bahu, supaya latar tidak tembus di sela-selanya.
- Kepala berambut panjang miring paling banyak sekitar 0,03. Lebih dari itu rambutnya terangkat dari bahu.
- Scene 1 memakai cara lama dan sudah disetujui, jadi tidak diubah.

## Gerak bibir

`mesin/bahan-suara/bibir.py <folder dialog>` mencocokkan rekaman huruf demi huruf dan menulis `bibir.json`. Jalankan lagi setiap kali rekaman diganti. Kata dengan e keras (seperti "besti", "rame") ditambahkan ke `E_KERAS`. Untuk memeriksa, tambahkan `--gambar keluar.png kode1 kode2`. Baris "periksa" berarti ada huruf mati yang ditandai terlalu lama; lihat gambarnya, lalu tulis urutan yang benar di `bibir-koreksi.json` kalau memang meleset. Besar bukaan mulut mengikuti keras suara. Bibirnya lapisan sendiri dari `bahan-gambar/bibir_lapis.py`, jadi dagu dan pipi tidak ikut tertarik. Tokoh baru perlu `kepala.bibir` dan `kepala.biji` di `rangka.json`.

## Contoh dulu, baru render

`node menit-N.mjs contoh` membuat video kecil 480p lengkap dengan suara di `menit-N/contoh/`, sekitar 7 menit. Potongan rendernya disatukan dengan satu kali penyandian. Kalau hanya disambung, gambar berdenyut halus di tiap sambungan. Kirim ini dulu. Render 1080p baru dijalankan setelah contohnya disetujui, dan contohnya dihapus setelah itu.

## Potongan gambar

- Setelah dipotong, gambarnya harus ganti tokoh, ganti sudut, atau berubah ukuran paling sedikit 25%. Kalau tidak, tokohnya terlihat meloncat.
- Kalau tidak ada yang perlu diganti, jangan dipotong. Tulis beberapa langkah kamera di satu bidikan: `[detik,x,y,z,x1,y1,z1,lama]`.
- Bidikan dari sudut lain diberi `{sudut:'belakang'}`, supaya `periksa.mjs` tahu itu memang sudut berbeda.
- Transisi paling banyak sekitar 4 per menit, hanya saat bagian ceritanya berganti.
- Pose dan bentuk kepala berganti tepat di potongan.
- Kalimat yang diteriakkan diberi `teriak:true` di daftar ucapan.

## Penyuntingan

`mesin/sunting.mjs` berisi kamera, kabur gerak, garis cepat, kilat dan guncangan. Transisi ada di `mesin/transisi.mjs` dan tulisan di `mesin/tulisan.mjs`. Keduanya dipakai bersama oleh editor dan penyusun video, dan dipasang lewat `alih` di tiap bidikan, bukan digambar di dalam adegan.

| Tempo | Lama bidikan | Dipakai untuk |
| --- | --- | --- |
| Cepat | di bawah 1 detik | kaget, saling potong, reaksi |
| Sedang | 1 sampai 2,5 detik | percakapan |
| Lambat | di atas 2,5 detik | jeda canggung, memperlihatkan tempat |

### Mengatur tempo

`node Film/mesin/ukur-tempo.mjs Film/episode/<folder film>` menampilkan kata per menit, jeda sepi, dan lama gambar tiap scene. Film 04 (67 kata per menit) terasa sedikit lambat, film 02 (86) tidak. Film berikutnya dipadatkan lewat naskah dan jeda, bukan dengan memindah kamera lebih sering. Sasarannya di skill `video-long-2d`, bagian "Tempo".

Semua waktu di berkas adegan ditulis dalam waktu naskah. Tabel `JEDA` berisi `[waktu, tambahan detik]`, dan `G(t)` mengubah waktu naskah menjadi waktu film. Untuk memperlambat satu bagian, cukup tambah angkanya di tabel itu. Gambar, subtitle dan suara ikut bergeser, karena `suara-menit-1.py` membaca tabel yang sama.

Setelah tabel diubah, jalankan `suara-menit-1.py` lagi sebelum render.

## Logo

Logo digambar oleh `logo()` di `mesin/tulisan.mjs`, lebarnya 142 piksel di pojok kanan atas. Logo muncul halus sekali, lalu hanya bergoyang sangat pelan. Jangan diberi lompatan, putaran atau kilau, karena penonton harus tetap melihat filmnya. Logo tidak pernah hilang setelah muncul. Ukuran, letak, waktu dan gerakannya bisa diatur di editor. Selama klip pembuka yang sudah punya logo sendiri, logo ini belum ditampilkan.

## Unggah ke YouTube

- Pertanyaan "AI use" wajib dijawab Yes untuk konten AI yang tampak nyata, dan untuk musik AI yang menjadi isi utama video. Film anime seperti ini tidak tampak nyata.
- Memilih Yes tidak mengurangi penonton atau penghasilan menurut YouTube.
- Yang berisiko untuk monetisasi adalah video yang terasa diproduksi massal dari cetakan yang sama. Setiap episode harus punya cerita, adegan dan lelucon yang berbeda.
- Aturannya bisa berubah. Cek https://support.google.com/youtube/answer/14328491 sebelum mengunggah. Terakhir dicek 23 Desember 2026.

## Keras suara

- Setiap kalimat disamakan dengan `telinga(...)` di `campur_casting.py`: keras menurut telinga, bagian diam tidak dihitung. Teriakan boleh sekitar 2,5 dB lebih keras.
- Bandingkan per kalimat dengan scene yang sudah disetujui, bukan hanya keras rata-rata videonya.

## Suara suasana

Suasana dibuat mengikuti tempo dan isi adegan, bukan satu suara latar yang sama sepanjang film.

| Adegan | Suasana |
| --- | --- |
| Tempat ramai (gang, lorong) | terdengar hidup saat tidak ada yang bicara. Di bawah dialog cukup kicau burung yang pelan dan rata |
| Ada yang bicara | minimal 23 dB di bawah dialog kalau ada musik; sekitar 18 dB kalau adegannya tanpa musik |
| Ruang studio | kru sangat samar, dengung rendah dibuang. Tidak ada suara gang di sini |
| Jeda canggung atau semua orang diam | suasana ikut mati, supaya sepinya terasa lucu |
| Gerakan yang terlihat | diberi suara kecil: gesekan baju, kursi berderit, pena menulis |

- Naskah menang. Kalau naskah menulis adegannya hening, jangan ditambah suara.
- Cari dulu di `bahan/suara/DAFTAR-SUARA.md` (daftar semua suara dan kegunaannya; pemilik film memakai `CARI-SUARA.html`, bisa dicari dan diputar). Isinya sudah mencakup folder Youtube Music, Youtube Backsound, Elevenlabs Backsound, dan Elevenlabs Music di Documents, jadi tidak perlu disalin lagi. Sesudah menambah berkas, jalankan `mesin/bahan-suara/daftar_suara.py`. Kalau tidak ada yang pas, buat di ElevenLabs dan simpan di `bahan/suara/9-buatan-elevenlabs`.
- Adegan tanpa musik tidak boleh terasa kosong. Pengguna menegur scene 5 karena suasananya 27 dB di bawah dialog dan isinya nada rendah yang tidak keluar dari pengeras suara HP. Ukur menurut telinga (`telinga` di `campur_casting.py`), bukan rms biasa: saat hening sekitar 16 dB di bawah dialog, saat ada yang bicara sekitar 18 dB. Isinya harus punya nada tinggi (jangkrik, angin, daun).
- Dialog selalu paling keras: setiap kalimat minimal 12 dB di atas jumlah semua suara lain. Cek per kalimat dengan `imbang_suara.py`. Bunyi sapu dan musik diturunkan saat ada yang bicara, bukan dialognya yang dinaikkan.
- Setiap gerak yang terlihat punya bunyi: menengok, berdiri, melangkah, mengambil dan menaruh benda, menarik tangan. Bunyinya jatuh tepat di bingkai kejadiannya.
- Di adegan yang ada musiknya, suasana di bawah dialog minimal 23 dB lebih pelan dari suara tokoh. Di adegan ramai tanpa dialog, sekitar 8 dB lebih pelan.
- Jangan memakai suasana yang berdengung rendah (mesin motor, AC, wajan) di bawah dialog. Buang nada di bawah 160 Hz, dan di pembuka cukup kicau burung.
- Keras suasana harus rata. Naik turun cepat di sela kata terdengar seperti noise.
- Dua tokoh tidak bicara bersamaan. Beri jarak minimal 0,03 detik, termasuk saat dialognya memotong kalimat orang lain.
- Rekaman dialog tidak boleh disambung di tengah kata atau diubah lajunya.
- Narasi di atas musik ritmis (contoh: scene 4): musik turun 14,5 dB saat ada yang bicara, dan jeda di bawah 0,7 detik tidak menaikkannya lagi. Lelucon yang berbunyi (batuk, "cit", bersin) diletakkan di sela kalimat, bukan di bawahnya.
- Memotong rekaman baru: jalankan `potong_dialog.py` di folder kerja yang hanya berisi rekaman baru itu, lalu gabungkan hasilnya ke `dialog.json`. Rekaman scene yang sudah disetujui jadi tidak ikut ditulis ulang.
- Transkripsi langsung dari rekaman buatan ElevenLabs hanya mengembalikan teks yang kita ketik. Untuk mengecek kata yang benar-benar terdengar, tautan mp3-nya dipasang dulu dengan `creative_attach_reference_file`, lalu ditranskripsikan.
- Setelah ditambah, transkripsikan campuran akhirnya. Kalau dialog jadi tidak jelas, suasananya yang diturunkan.

## Menggabungkan scene

`node Film/editor/gabung.mjs <episode> 1 2` menyusun satu film dari gambar bersih dan potongan suara tiap scene, bukan dari MP4 jadi. Jadi mutu gambarnya tidak turun, layar gelap di akhir scene hilang, dan logo hanya masuk sekali.

- Setiap scene perlu `lukisan` dan `susun --proyek` lebih dulu.
- `2` atau `2:kamera`: kamera bergeser dari tokoh lama ke tokoh baru. Untuk scene di ruangan yang sama.
- `3:lebur`: gambar melebur pelan. Hanya untuk pindah tempat atau waktu, karena wajahnya sempat bertumpuk.
- `4:lebur:30:51`: melebur 30 bingkai (setengah detik) dan membuang 51 bingkai terakhir scene sebelumnya. Untuk scene yang dibuka klaper: leburannya selesai tepat saat klaper menutup, musik lama terpotong oleh bunyi itu, dan klapernya tidak berbunyi dua kali. Angka keduanya = panjang scene lama dikurangi detik klaper penutupnya, dikali 60.
- `5:lebur:50:0:20`: untuk scene lama yang berakhir gelap (lampu mati). Gelapnya ditahan 20 bingkai lagi, lalu scene baru muncul pelan selama 50 bingkai dan suaranya ikut naik. Tanpa penahan, gelapnya terlalu singkat dan terasa seperti kedipan. Panjang lebur harus lebih pendek dari layar gelapnya (scene 4: 60 bingkai).
- Sebelum menggabungkan, ukur keras dialog setiap scene. Nilai tengahnya harus sama, paling jauh 0,5 dB.
- Selama sambungan kedua scene tetap video hidup. Gambar yang membeku atau dikaburkan terlihat seperti ngelag.
- Musik dan suara ruangan menyilang pelan. Dialog dan efek tetap utuh.
- Tulisan REC diam di layar. Awal scene digambar lagi dengan `TANPA_REC=1`.
- `BUKA-EDITOR.cmd` membuka seluruh film. Proyek scene 1 saja tersimpan di `proyek-scene-1.json`.

## Pembuka dan penutup tetap

Keputusan pemilik film, 24 Desember 2026: **setiap film memakai pembuka yang sama dan penutup yang sama; pembuka dan penutup berbeda satu sama lain.** Jangan dibuat ulang untuk film baru. Hasil jadinya ada di `pembuka-penutup/OPENING` dan `pembuka-penutup/CLOSING`.

- Pembuka (5 detik, versi 4) = atap rumah sore hari seperti video pembuka lama milik pemilik film (`Opening.mp4`): bapak bersarung melambai, kucing oren kecil di tembok atap bilang "Subscribe!" dengan suara kartun yang pelan. Musiknya "TOON Opening", **paling keras** (setara dialog film, -13,5 LUFS), kucingnya 5 dB di bawah musik. **Tidak ada tulisan sama sekali** (`TULISAN=false`), tidak ada ketawa. Versi 1 (kentongan), 2 (kucing berkacamata) dan 3 (gerak langsung dari video Flow) ditolak.
- Penutup (12 detik) = satu adegan 2D lalu logo. Adegannya: di depan Gang Holiwud, Joni dan Samsul lewat naik Vespa, Bu Yati dan Alin berjalan pergi; gang meredup, logo digaris, lalu logo jadi. **Tidak ada kata-kata** seperti terima kasih atau sampai jumpa. **Pagar gang selalu terbuka. Alin lebih tinggi dari Bu Yati.** Klipnya selesai tepat saat lingkarannya habis menutup.
- **Tidak ada layar hitam di mana pun:** tidak di ujung pembuka, tidak di antara bagian, dan tidak ditahan sesudah lingkaran penutup habis.
- Musik penutup memakai **versi pertama** (musik gang santai, kentongan, dan ketawa kecil di akhir), atas permintaan pemilik film.
- Gerak: `pembuka-penutup/pembuka-penutup.mjs`. Logo digambar dengan kode dari `mesin/logo.mjs` (`BENTUK`). Kalau `logo.mjs` diubah, `bahan/logo-2d.png` harus tetap sama persis.
- Gambar gang: **latarnya satu gambar diam** (`bahan/gerak/penutup-gang-jalan-kosong.jpg`). Dari video Flow (`penutup-gang-jalan-asli.mp4`) hanya Bu Yati, Alin dan bayangannya yang diambil, jadi latarnya tidak mungkin bergoyang. Vespanya satu gambar tajam yang digeser 12 titik penuh tiap bingkai. Skripnya di `mesin/bahan-gambar/pembuka-penutup/`.
- Gambar pembuka: `bahan/gerak/pembuka-atap/`, cara membuatnya di `pembuka-penutup/gambar-atap/BACA-DULU.txt`. Pelajarannya: **video Flow jangan diputar bolak-balik atau dipercepat apa adanya**, karena jemuran, sarung, dan kaki ikut bergetar ("masih goyang goyang tidak mulus"). Pisahkan tiap bagian dari satu gambar diam, gerakkan dengan kurva halus, dan biarkan yang lain diam. Ukur dengan `ukur-goyang.py`: getar jemuran dan badan harus di bawah 0,05 titik. Kepala kucing di video Flow bergetar 1 titik bahkan saat diam, jadi saat diam pakai satu gambar tetap. **Benda yang diikat harus terlihat tempat mengikatnya** (tali jemuran tanpa tiang ditolak), dan kucing tidak boleh terlalu besar.
- Suara: `pembuka-penutup/suara.py`. Semuanya buatan ElevenLabs. Waktunya dibaca dari berkas gerak, jadi bunyi dan gerak tidak bisa bergeser sendiri-sendiri. Musiknya 120 ketukan per menit; ukur letak pukulan musik dari berkasnya sebelum dipasang, jangan dikira-kira.
- Setengah detik terakhir pembuka melebur ke gambar pertama film (diam), lalu filmnya baru berjalan. Sapuan awal penutup menutup 1,3 detik terakhir film yang masih bergerak. Penutup dipasang paling akhir. Semuanya dikerjakan `editor/lengkap.mjs`, jangan disusun tangan.
- Perintah: `node Film/pembuka-penutup/pembuka-penutup.mjs video pembuka keluar.mp4 --film folder` (folder berisi 0001.jpg dan seterusnya dari film) dan `python Film/pembuka-penutup/suara.py folder`.

## Film lengkap

Dipakai pertama kali 24 Desember 2026 untuk scene 1 sampai 5. Urutannya selalu: `gabung.mjs` (gambar), `ratakan_film.py` (suara), `lengkap.mjs` (pembuka dan penutup).

**`python Film/mesin/ratakan_film.py <episode>`** mengukur setiap kalimat menurut telinga, lalu menulis perubahannya ke `editor/proyek-awal.json` dan `editor/ratakan.json`. Boleh diulang, hasilnya tidak bertumpuk. Sesudah `gabung.mjs` dijalankan lagi, alat ini juga harus dijalankan lagi.

- Setiap kalimat disamakan dengan nilai tengah semua kalimat (di film ini -12,6 LUFS). Teriakan dan tawa boleh 1,5 dB lebih keras. Kalimat yang diucapkan berdua dihitung sebagai satu suara.
- Suasana tiap scene paling pelan 23 dB di bawah dialog. Sebelumnya scene 1 sampai 4 sekitar 28 dB di bawah dialog dan scene 5 hanya 18, jadi pergantiannya terasa.
- Dialog minimal 12 dB di atas jumlah suara lain. Yang diturunkan hanya efek atau musik pendek yang memang menutupi kalimat itu.

**`node Film/editor/lengkap.mjs <episode>`** menyalin gambar film apa adanya, tidak dikompres ulang. Yang digambar baru hanya pembuka, penutup, dan beberapa detik sebelum penutup, dengan setelan video yang sama persis (`--gabung`). Kalau setelan di `ekspor.mjs` diubah, `SETELAN` di `lengkap.mjs` dan `--gabung` di `pembuka-penutup.mjs` harus ikut diubah. Skripnya berhenti sendiri kalau setelannya berbeda.

## Editor

`BUKA-EDITOR.cmd` membuka film di aplikasi mirip CapCut: garis waktu, potong, geser, kecepatan, zoom, transisi, teks, suara, dan ekspor.

| Berkas di folder `editor` episode | Isi | Siapa yang menulis |
| --- | --- | --- |
| `gambar-bersih.mp4` | film tanpa teks, transisi dan suara | `lukisan` |
| `suara.json` dan folder `suara` | tiap potongan suara terpisah | `suara-menit-1.py` |
| `proyek-awal.json` | susunan asli film | `susun` |
| `proyek-saya.json` | editan pemilik film, tersimpan otomatis | aplikasi editor |
| `tambahan` | suara, foto dan video yang dimasukkan pemilik film | aplikasi editor |

Aturan untuk siapa pun yang mengerjakan episode, termasuk Claude dan Codex:

1. **Baca `proyek-saya.json` sebelum merevisi.** Isinya keputusan pemilik film. Teks berjenis `catatan` adalah permintaan revisinya, dengan `a` sebagai detik film.
2. **Jangan mengubah atau menghapus `proyek-saya.json`.** Pindahkan keputusannya ke berkas adegan (`JEDA`, `alih`, teks, suara), lalu jalankan `susun`.
3. Kalau susunan aslinya berubah, `susun` menyimpan editan lama sebagai `proyek-saya-sebelumnya.json` dan memberi tahu.
4. Ekspor dari editor menjadi `hasil/<nama>-edit.mp4`. Video asli tidak ditimpa.
5. Perubahan cara menggambar transisi, teks atau aturan suara dilakukan di `editor/susun.mjs`, supaya pratinjau dan hasil ekspor tetap sama.

Revisi teks, suara dan transisi cukup `susun`. Hanya perubahan gambar tokoh, gerak dan ekspresi yang butuh `lukisan` lagi.

## Memeriksa kebutuhan Short vertikal

Pelajaran dari pendataan 26 Desember 2026. Buka gambar pose sebelum menandainya siap. Nama `duduk` saja tidak menjelaskan alas kaki, benda yang sudah dipegang, atau tangan mana yang bebas. Jika perlu penyesuaian, simpan versi baru di folder episode sendiri.

Pisahkan durasi naskah dari durasi lengkap. Hitung pembuka 5 detik dan penutup 12 detik. Pada 60 fps, sapuan 78 bingkai di `editor/lengkap.mjs` menutupi 1,3 detik terakhir. Periksa apakah ucapan dan gerak terakhir masih terbaca. Kotak gambar `mesin/storyboard.mjs` berukuran 960 × 540. Tampilkan seluruh gambar 9:16 dengan proporsi asli di tengah kotak dan periksa juga versi tegak ukuran penuh.

## Estimasi kredit dialog

Pada MCP ElevenLabs, pemeriksaan biaya dialog dengan `estimate_only=true` bisa membuat draf Flow di akun meskipun tidak menghasilkan suara dan tidak memotong kredit. Catat teks dan jumlah pilihan saat estimasi agar tidak perlu membuat draf berulang. Angka estimasi sudah mencakup jumlah pilihan yang diminta.

## Storyboard vertikal untuk Short

Untuk contoh vertikal 480p, gunakan kanvas 480 × 854 dan rasio piksel 1281:1280 agar rasio tampilan tepat 9:16. Periksa dengan ffprobe. Pada 1080 × 1920 pikselnya persegi. Cek takarir di atas gambar jadi agar tidak menutupi benda yang sedang dibahas.

Contoh ada di [papan-tegak.mjs](episode/<nama-episode>/papan-tegak.mjs). Pilih detik saat mata terbuka dan mulut sesuai kata. Jalankan storyboard.mjs lewat skrip episode, lalu ambil bagian 9:16 dari tiap kotak pada lembar yang sama agar gambarnya mudah dilihat di ponsel. Kalau satu ucapan melintasi dua gambar, pisahkan teks keterangannya berdasarkan waktu kata. Rekaman dan data bibir tetap utuh.

Saat benda dalam gambar diganti, dengarkan lagi efek pada saat benda disentuh. Simpan campuran revisi dengan nama sendiri agar contoh dan hasil 1080p memakai suara yang sama.

Untuk Short 01, pemilik meminta hanya teks dialog di dalam adegan. Saat percakapan duduk, kunci pusat dan skala kamera. Bandingkan area latar yang sama pada awal, tengah dan akhir bidikan. Gerak zoom yang berulang di setiap potongan bisa terasa bergoyang walau pemeriksaan lompatan lolos. Periksa juga bagian tengah sapuan agar dua potongan wajah tidak terlihat menyatu.

### Short 02 · Proporsi saat duduk dan suara ruangan

Bandingkan gambar berdua dengan gambar-asli/pose.jpg tiap pemain. Samakan tinggi kepala di kedua gambar, lalu periksa bahu, perut, tengkuk dan jarak dagu ke kerah. Pose duduk dan pose setengah badan bisa memakai skala gambar sumber berbeda. Pada Short 02 kepala Oneng semula terlalu besar saat duduk. Badan Usman perlu digambar ulang mengikuti perut dan lengan pada gambar asli. Jangan menampilkan kartu pengenalan nama dan pekerjaan di episode ini.

Untuk jeda setelah dialog, hitung dari jumlah sampel WAV terakhir. Pembulatan detik di berkas dialog.json bisa menggeser awal efek beberapa sampel. Contoh pengukuran ada di suara/cek-1.py di episode Short 02. Dengarkan campuran lengkap sesudah semua koreksi.

Pada Short 01, gunakan celah gigi sempit untuk desis “Ssst!” Samsul. Pada gambar samping, cek siluet bibir saat diam sebelum menempatkan mulut yang bergerak. Bila siluet dasarnya sudah maju, bentuknya tetap tampak manyun saat berbicara. Periksa juga sambungan garis dari hidung ke dagu pada beberapa bingkai. Contoh di [bibir-samsul-r06.mjs](episode/<nama-episode>/bibir-samsul-r06.mjs).

Untuk suara Short 01, batasi efek yang berbunyi bersamaan di awal. Pemilik menginginkan sapu singkat dan pelan. Beri jeda sebelum musik humor dan hentikan musik saat bisikan. Bandingkan keras latar tanpa dialog dengan campuran sebelumnya agar perbedaan tidak tertutup oleh keras suara pemain.

Untuk musik komedi Short 01, periksa juga versi mono pada rentang 380–7000 Hz. Petikan bas saja mudah hilang di speaker kecil. Pakai melodi yang jelas di nada menengah dan beri ruang di sela dialog. Cari aset di D dahulu. Keempat folder musik dan efek di Documents sudah punya salinan di D saat pemeriksaan R08.

### Short 02 · Storyboard per menit dan model Usman yang disetujui

Waktu dihitung dari awal cerita. Tampilkan batas awal dan akhir menit serta waktu masuk dan keluar tiap bidikan, gerak, kamera, durasi, dialog, suasana dan waktu efek. Gunakan satu gambar bernomor dari mesin storyboard ditambah rincian gerak. Contoh ada di folder storyboard Short 02. Pengguna bisa mendengar setiap bagian di HTML dan mencetak PDF. Semua video tetap menunggu persetujuan.

Gambar acuan terbaru Bang Usman ada di aset/scene-1/Bang-Usman-2D-tubuh-utuh.png milik Short 02. Pertahankan hubungan lebar kepala termasuk telinga, bahu dan pinggang. Sisakan bagian bawah tubuh di gambar berdua. Pada Oneng perpanjang leher badan ke belakang rahang dan jaga bayangan di bawah dagu saat ia menoleh. Periksa juga benda yang semula di atas meja agar tidak tergambar dua kali ketika sudah di tangan.

Untuk komedi Short 01, beri jeda antarpotongan musik mengikuti dialog. Pertahankan suasana gang pelan di sela musik. Dengarkan sambungan suasana tanpa dialog agar bunyi khas seperti kokok ayam tidak berulang tiap beberapa detik. Contoh ada di suara/Simak-Scene-2.html dalam folder Short 01.

Arahan pemilik Short 01 untuk dialog berlaku terpisah dari musik. Rekam dialog dengan suara ElevenLabs yang sudah dikunci sesuai izin kredit. Untuk musik, efek dan suasana, cek koleksi di D dulu, lalu folder Documents yang ditunjuk pemilik. Pakai ElevenLabs bila bahan yang tersedia kurang sesuai. Untuk laporan biaya satu scene, jumlahkan price.credits tiap hasil pada creative_get_flow_run_status. Penghitung pemakaian akun mencakup kegiatan lain.

Pada gambar lebar yang kembali ke bangku yang sama, gunakan satu gambar acuan utuh untuk kedua pose. Bandingkan posisi kaki, bibir bangku, pagar dan dompet. Periksa arah jari yang menyentuh benda dalam tampilan Detail. Contoh ada di contoh/scene-2/BUKA-STORYBOARD.html dalam folder Short 01.

Jika periksa_video.py menandai perubahan kecil pada latar yang diam, lihat gambar sebelum dan sesudahnya serta jenis bingkai lewat ffprobe. Pada Short 01 scene 2, bingkai I di tengah gambar gerobak sempat mengubah detail latar. Mengatur bingkai kunci pada awal setiap bidikan menjaga detail tetap stabil. Contoh ada di contoh-tegak-2.mjs.

Untuk Short 02, tampilkan satu bidikan besar per halaman dengan nomor, waktu, durasi, gerak, dialog dan bunyi. Contoh ada di storyboard/besar.mjs. Untuk gumaman dua bunyi, periksa keduanya pada grafik rekaman. Tampilkan detail mulut sebelum dan sesudah jeda seperti di storyboard/revisi-11. Cocokkan data gerak dengan suara sebelum render, lalu periksa lagi video hasilnya.

Untuk kipas Oneng di Short 02 Scene 2, ayunkan lengan dari bahu bersama gelang dan kipas agar genggaman tetap rapat. Lihat gerak-02.mjs. Cek tangan dan kamera sebelum render. Setelah render, bandingkan bingkai MP4 saat kipas naik, turun dan berganti arah. Periksa juga kedua sisi setiap perpindahan untuk melihat apakah tangan berbayang.

Patokan penyuntingan Short 02 adalah video Scene 1 yang sudah dikunci. Saat dialog, pertahankan ukuran tokoh terhadap latar. Jangan memperbesar tokoh sendiri atau menambahkan efek buram saat berganti pembicara. Saat Oneng melangkah ke depan, periksa titik tumpuan kedua sandal terhadap nat ubin. Contoh ada di storyboard-2-r1/Langkah-04.jpg.

Pada contoh vertikal Short 01, sambung gambar tepat setelah teks hilang. Pakai WAV campuran asli dan jembatani jeda dengan suasana gang yang sama agar waktu bibir tetap tepat. Untuk memeriksa hasil, bandingkan tiap rekaman dengan suara MP4 pada waktu dialog ditambah durasi scene sebelumnya. Lihat gabung-contoh-1-2.py di episode 03.

Revisi Short 01 R04 mengikuti Scene 1 R08 milik Short 01. Saat tokoh berganti, pilih potongan di jeda kalimat atau ikuti arah mata. Suara boleh berlanjut saat gambar beralih ke tangan atau reaksi pendengar. Periksa gambar sebelum, saat dan setelah perpindahan, terutama posisi dompet. Contoh R03 yang melarutkan setiap pergantian membuat dua wajah terlihat bersamaan dan ditolak. Periksa contoh Scene 2 sendiri sebelum menggabungkan. Untuk memastikan tempo, bandingkan lama bidikan dan periksa dua sisi setiap potongan dari MP4. Peringatan periksa_video.py saat kedipan atau teks memudar perlu dilihat per bingkai sebelum menyimpulkan kamera meloncat.

Jika tangan terlihat buram, lihat juga gambar sumber. Pada Short 01 nomor 12 garis jari bertumpuk di sumber. Cocokkan ukuran dengan tangan di lutut, periksa kontak telunjuk dan pergelangan pada tampilan 480p serta detail besar. Pertahankan wajah dan kamera pada revisi tangan.

Untuk dialog pendek seperti “Lu.” di Short 01 Scene 3, cek waktu vokal dan bunyi akhir dengan grafik bibir.py --gambar. Jaga jeda napas di kalimat sebelumnya. Uji gerak mulut terhadap WAV setelah koreksi dan periksa lagi setelah video dibuat.

Pada Short 01 Scene 5, ukur goyangan dengan potongan latar yang bebas dari takarir dan gerakan tokoh selama seluruh bidikan. Di bidikan sandal, tulisan yang melintas di atas bangku ikut terbaca sebagai gerak. Periksa juga tiga bingkai berurutan di setiap waktu yang ditandai periksa_video.py, terutama saat tulisan muncul dan lipatan bon terbuka.
