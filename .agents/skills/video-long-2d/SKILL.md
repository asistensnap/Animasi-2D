---
name: video-long-2d
description: Cara membuat video panjang (long, di atas 3 menit) film anime 2D Baget Animation di D:\Animasi 2D\Film dari naskah sampai film jadi. Pakai saat pengguna mengirim naskah film panjang, bilang "lanjut scene", "buat scene berikutnya", "pembuka sinematik", "gabungkan film", atau merevisi storyboard film panjang. Berisi urutan kerja, yang pernah gagal dan perbaikannya, dan cara mengecek hasil. Bukan untuk Short.
---

# Video panjang 2D: cara yang terbukti berhasil

Dipakai Claude dan Codex. **Setiap video panjang selesai satu tahap, tambahkan pelajaran barunya di sini** (keputusan pengguna, 26 Desember 2026).

Aturan gambar, leher, tangan, gerak, bibir, dan suara tetap di `.agents/skills/animasi-2d-film/SKILL.md`. Baca itu juga. Berkas ini hanya berisi hal khusus film panjang.

## Kapan dipakai

- Film di atas 3 menit yang dibagi menjadi beberapa scene (Film pertama, film kedua, dan film berikutnya).
- Bukan untuk Short 9:16, dan bukan untuk film Adit dan Nara yang lama.

## Keputusan pengguna yang berlaku untuk semua film panjang

- Kerjakan **per scene, 1 sampai 2 menit, paling panjang 3 menit**. Scene berikutnya baru dimulai sesudah scene ini disetujui.
- Storyboard bernomor dulu, lalu contoh 480p. Tunggu jawaban di setiap tahap. 1080p dibuat sekaligus di akhir, lihat "Kunci scene, 1080p di akhir".
- **Pembuka sinematik sekitar 20 detik** sebelum adegan pertama. Ini berbeda dari pembuka tetap channel yang 5 detik. Dua-duanya dipakai.
- Tanpa teks pengenalan nama tokoh (`KARTU=[]`). Tanpa angka atau tulisan apa pun di samping logo.
- Naskah dan dialog tidak diubah. Kalau ada yang kurang jelas, pilih yang paling masuk akal dan sebutkan saat mengirim storyboard.
- Flow dicoba di browser Claude dulu, baru extension Chrome. **Masalah apa pun di browser Claude langsung dilaporkan ke pengguna, lalu dicatat di memori dan di skill.**

## Urutan kerja

Semua perintah dijalankan dari `D:\Animasi 2D`. `EP` = `Film/episode/<nama-film>`.

1. Baca `EP/POSISI-TERAKHIR.md` dan `Film/PAPAN-KERJA.md`, lalu tulis namamu di papan.
2. Simpan naskah di `EP/NASKAH.md`. Catat benda dan angka yang muncul lagi di scene lain, karena harus sama terus.
3. Suara dialog di ElevenLabs (`eleven_v4`), dua hasil tiap kalimat, pilih yang terbaik. Suara tetap tiap tokoh ada di `Film/SUARA-TOKOH.md`.
4. Gambar pose dan latar di Flow. Cari dulu yang sudah ada di D.
5. Susun `EP/menit-N.mjs`. Semua waktu dihitung dari panjang rekaman lewat `susunWaktu(URUT)`, jadi gambar dan bunyi bergeser bersama.
6. Susun `EP/suara-menit-N.py`. Waktu bunyi dibaca dari `menit-N.mjs`, jangan ditulis dua kali.
7. Jalankan semua pemeriksaan di bawah.
8. `node Film/mesin/storyboard.mjs EP/menit-N.mjs`, lihat lembarnya, kirim, lalu berhenti.
9. Sesudah disetujui: isi giliran Render di papan, `node EP/menit-N.mjs contoh`, periksa, kirim, lalu berhenti.
10. Pengguna membalas "lock": `bash Film/mesin/kunci-scene.sh <nama-film> N <video 480p>`, lalu langsung mulai scene berikutnya. Belum membuat 1080p. Tiap tiga scene terkunci: `bash Film/mesin/gabung-480p.sh <nama-film> N`.
11. Semua scene terkunci: `bash Film/mesin/film-1080p.sh <nama-film> <jumlah scene>`, lihat "1080p sampai film jadi". Paket unggah menurut `Film/CARA-UNGGAH.md`, boleh dikerjakan sambil render.
12. Setiap berhenti, perbarui `EP/POSISI-TERAKHIR.md` dan papan kerja.

## Kunci scene, 1080p di akhir (keputusan pengguna, 26 Desember 2026)

Berlaku untuk semua film panjang, untuk Claude dan Codex.

1. Kirim contoh 480p satu scene, lalu tunggu jawaban. Pengguna cukup membalas:
   - **"lock"** (cukup ada kata "lock" di pesannya, tidak harus "oke lock"): scene itu dikunci, lalu langsung kerjakan scene berikutnya tanpa bertanya lagi.
   - **"revisi"** dengan menit atau detiknya: betulkan hanya yang disebut, kirim 480p baru, tunggu lagi.
2. **Mengunci** = gambar, gerak, dan suara scene itu disimpan dan tidak disentuh lagi. Salin ke `EP/kunci/scene-N/`: `menit-N.mjs`, `suara-menit-N.py`, berkas bersama yang dipakainya, campuran suaranya, dan video 480p yang disetujui. Catat tanggalnya di `EP/POSISI-TERAKHIR.md`.
3. Berkas bersama tidak boleh diubah dengan cara yang mengubah scene yang sudah dikunci. Butuh yang baru, tambahkan fungsi atau berkas baru.
4. **Jangan membuat 1080p per scene.** Setelah semua scene dikunci, buat 1080p semuanya sekaligus, lalu gabungkan. Hasilnya harus sama dengan 480p yang dikunci, hanya lebih tajam: bandingkan bingkainya sebelum dikirim.
   **Urutan akhir untuk semua film** (pengguna, 27 Desember 2026: "catat alurnya seperti ini untuk next project", "bukan hanya project ini saja"):
   a. Setiap scene yang dikunci langsung dilanjutkan ke scene berikutnya. **Sesudah tiga scene dikunci, sambung jadi satu video 480p** supaya pemilik film bisa menontonnya utuh (27 Desember 2026: "3 scene digabungkan biar tidak acak-acakan lagi, baru nanti 1080p"). Sambungannya larut 1 detik dan logonya tidak boleh berkedip. Semua revisi diselesaikan di 480p.
   b. Semua scene sudah dikunci: baru 1080p sekaligus, satu kali. **1080p itu hasil final.**
   c. Gabungkan semua scene, lalu pasang pembuka dan penutup channel dengan `Film/editor/lengkap.mjs`. Pakai klip yang sudah ada, **jangan dibuat ulang**.
   d. Urutan film: pembuka channel 5 detik, scene 1 (diawali pembuka sinematik), scene berikutnya, penutup 12 detik.
5. Video revisi 480p baru dibuang ke Recycle Bin D sesudah film 1080p jadi dan sudah dicek. Gambar, rekaman, dan 480p yang dikunci tidak dibuang.

Alasannya: 1080p memakan waktu komputer yang lama, dan terbuang kalau scene-nya masih direvisi.

## 1080p sampai film jadi: satu perintah (terbukti di film 04, 29 Desember 2026)

1. `bash Film/mesin/film-1080p.sh <nama-film> <jumlah scene>` di latar. Ia memeriksa semua scene sudah dikunci, mengambil giliran Render, menggambar tiap scene, menyusun, mencocokkan suaranya dengan yang dikunci, menggabungkan, meratakan suara, lalu memasang pembuka dan penutup. Kalau terputus, jalankan lagi: yang sudah selesai dilewati.
2. **Lamanya untuk film 18 menit: sekitar 8,5 jam** (gambar 7 jam, gabung 1 jam 6 menit, sisanya 10 menit). Satu scene bisa 15 menit sampai 1 jam 35 menit. Jangan memperkirakan dari scene yang ringan. Kalau pengguna bertanya, sebutkan scene keberapa dan sisa yang paling lama.
3. Render tetap berjalan walaupun jatah pemakaian Claude habis, selama PC menyala dan aplikasinya terbuka. Beri tahu pengguna.
4. Selama render, browser Claude dan Chrome jadi lambat. Kerjakan yang ringan saja: judul, deskripsi, riset.
5. Sesudah jadi, periksa. Tiga perintah ini boleh bersamaan, masing-masing sekitar satu menit:
   `python Film/mesin/periksa_film_lengkap.py <nama-film> suara`, lalu `gambar`, lalu `pita`.
   Yang benar: beda keras antar scene di bawah 2,5 dB, puncak di bawah -1 dB, sunyi hanya di bagian "hening" naskah, gambar sama dengan 480p yang dikunci, tanpa pita hitam.
6. Lihat sendiri opening, setiap sambungan scene, dan closing.
7. Buka folder videonya di File Explorer dan beri tautannya. Pengguna di HP: berkas di atas 30 MB tidak bisa dikirim lewat chat, jadi buat `bash Film/mesin/versi-hp.sh <nama-film> <detik potong>` (dua bagian, 17 menit). Hanya kalau diminta.

## Pembuka sinematik

Contoh yang bisa disalin: `Film/episode/<nama-episode>/sinema.mjs`.

- Bidikannya dimasukkan **ke dalam scene 1**, bukan scene terpisah. `gabung.mjs` hanya menerima nomor mulai dari 1, dan suaranya jadi menyambung tanpa potongan. `A0` = detik adegan pertama mulai. Semua waktu scene 1 digeser dengan `A0`.
- Urutan yang dipakai: langit kota, gerbang gang, dalam gang, rumah tokoh, kamar gelap, lalu satu kejadian yang memancing cerita.
- Gambarnya penuh satu layar sejak detik 0. **Tidak memakai pita hitam atas dan bawah** (ditolak pemilik film, 29 Desember 2026).
- Kamera menembus gambar diam dengan fungsi `tembus`: titik yang dekat membesar lebih cepat daripada yang jauh. Tidak perlu video Flow.
- Potongan jatuh di ketukan musik. Ukur dulu ketukannya, jangan ditebak.
- Musik mereda sebelum bunyi penting, supaya bunyi itu terdengar jelas.
- Jangan membocorkan nama, jumlah, judul, atau kejutan yang baru muncul di scene lain.

## Yang pernah gagal dan perbaikannya

| Masalah | Sebab | Perbaikan |
| --- | --- | --- |
| Tokoh duduk terlihat mengambang (ditegur dua kali) | 1) Ukuran badan dihitung dari jari kaki, jadi kebesaran untuk tempat duduknya. 2) Bayangan cuma noda lonjong, tidak mengikuti bentuk badan. 3) Latarnya kabur sementara orangnya tajam | Ukuran memakai letak **pantat**, bukan jari kaki (`BB`, `BT`, `skT` di `menit-1.mjs`). Bayangan memakai siluet badan: `menapak` di `panggung-transfer.mjs`. Lantai atau kasur tempat duduk harus setajam orangnya |
| Joni miring saat bangun | Seluruh badan duduk diputar, kakinya ikut miring dan terangkat | Jangan memutar gambar duduk. Potong ke badan yang sudah tegak, beri `pegas` kecil di `duduk` |
| Benda jatuh memantul di udara | Kasur dipendekkan, tetapi titik pantulnya masih angka lama | Setiap kali letak perabot berubah, cari semua angka yang bergantung ke situ dan lihat ulang gerakannya |
| Baling-baling kipas jatuh terlihat aneh terus | Benda tak beraturan yang menggelinding sulit digambar wajar, dan dicoba berkali-kali sampai boros token | **Adegannya dihapus atas perintah pengguna, 26 Desember 2026.** Kalau satu gerakan benda ditolak dua kali, langsung sederhanakan atau tawarkan dihapus. Jangan mencoba versi ketiga |
| Duduk di kasur, kakinya jatuh di sisi depan kasur | Letak badan memakai garis lantai, bukan permukaan kasur | Naikkan badan sampai telapak berada di permukaan atas kasur |
| Badan bertumpuk dengan ujung kasur | Latarnya terlalu sempit untuk posisi itu | Buat salinan latar dengan kasur lebih pendek, lalu mundurkan tokoh ke tembok |
| Pagar melengkung saat kamera masuk gang | Kedalaman jalan dan tembok tidak bertemu di garis kaki pagar | Samakan nilai kedalaman jalan dan tembok tepat di garis itu |
| Papan nama gang terpotong tepi gambar | Kamera maju lurus ke tengah gambar | Kamera ikut mendongak sedikit selama maju |
| Seprai bergaris di satu gambar, kotak-kotak di gambar lain | Gambar benda dibuat terpisah tanpa dibandingkan | Bandingkan setiap benda dengan bidikan lain. Lihat kedua hasil Flow sebelum membuat yang baru |
| Unduhan Flow di browser Claude tidak tersimpan | Muncul jendela "Simpan" di komputer yang tidak bisa diklik AI. Dicoba lagi 26 Desember 2026, tetap sama | Buat gambarnya di browser Claude, lapor ke pengguna, lalu unduh lewat extension Chrome dan pindahkan ke D |
| Nano Banana 3 di Flow berhenti: batas pemakaian habis | Jatah hariannya habis | Pakai Nano Banana 2.1 (0 kredit). Ukuran aslinya hanya 1376x768, jadi unduh "2K Upscaled" yang gratis (2752x1536). Pilihan 4K minta bayar, jangan |
| Salah pencet di Flow, gambar masuk tempat sampah | Letak tombol bergeser di gambar yang diunggah sendiri | Cari tombol "Download media" lewat namanya, jangan lewat titik layar. Kalau terlanjur, langsung "Undo" |
| Leher ganda pada tokoh yang baru dipakai | Kepalanya masih membawa leher lama | Tambahkan tokohnya di `Film/mesin/bahan-gambar/leher_menyatu.py`, lalu muat dengan `menyatu:true` |
| Pipi berona merah, air mata, atau keringat pada tokoh baru | Bawaan gambar wajahnya | `aset/rona_bersih.py` di folder episode, lalu lihat pipinya dari dekat |
| Lengan putus di tepi gambar dekat | Potongan gambarnya kurang panjang | Panjangkan lengannya searah lengan itu, jangan digeser |
| Benda di gambar dekat kebesaran (gelas kopi jauh lebih besar dari kepalan tangan, ditegur 27 Desember 2026) | Gambar dekat dibuat terpisah, ukurannya tidak dibandingkan dengan benda yang sama di tangan tokohnya | Sebelum storyboard dikirim, taruh gambar dekat di sebelah gambar tokoh yang memegang benda itu. Ukur benda terhadap kepalan atau kepala, dan samakan. Contoh pembetulannya `aset/gelas_proporsi.py` di folder episode film 04 |
| Tangan yang memencet HP hilang mendadak | Gambarnya dihentikan saat tangannya masih di dalam layar | Benda atau tangan yang pergi harus bergerak sampai benar-benar keluar layar, baru berhenti digambar. `periksa_video.py` menandainya sebagai perubahan mendadak: lihat setiap angka di atas 10 |
| Editing bikin pusing (27 Desember 2026) | Kamera atau gambar berganti hampir setiap kalimat, dan gantinya hanya 0,1 detik | Gabungkan percakapan jadi satu gambar yang diam, lalu pindah pelan. Lihat "Cara kamera yang disetujui" |
| Cara yang belum disetujui ikut ditiru film lain | Ditulis di panduan bersama sebelum pemilik film melihat videonya | Panduan, memori, dan GitHub hanya diubah sesudah pemilik film bilang **"catat"** |
| Gambar meloncat sesudah sebagian video diganti | Rentang bingkai yang diganti lebih pendek dari gerak kamera lama | Ganti dari sebelum gerak lama mulai sampai sesudah gerak itu selesai, lalu ukur seluruh video dengan `periksa_video.py` |
| Latar menunjukkan cuaca yang lain dari naskah | Gambar latar tidak dibandingkan dengan naskah | Baca lagi waktu dan cuaca di naskah sebelum latar dipakai |
| Kredit ElevenLabs cepat habis | Semua rekaman ditranskripsi, padahal berbayar | Transkripsi hanya rekaman yang terpilih |

## Gambar dan pose yang pernah ditolak (26 Desember 2026)

- **Latar terasa 3D.** `latar-anime/gerbang.jpg` dan `gang-siang.jpg` digambar ulang dari set 3D lama, jadi masih terasa 3D. Untuk pembuka dan film baru pakai `episode/<nama-episode>/aset/lembar/pembuka-*.jpg`. Cara membuatnya: gambar lama jadi acuan di Flow, lalu minta "flat 2D hand-drawn TV anime background, clean dark ink outlines, flat cel-shaded colours with only two tones per surface, no 3D render look". Susunannya tetap sama, jadi kode kamera tidak perlu diubah.
- **HP dijepit ujung jari terlihat seperti memegang sampah.** Tokoh memegang HP di telapak: empat jari di belakang, layar menghadap mukanya, siku ditekuk, dekat badan. Contoh yang disetujui: pose `sila-hp`; pose `tembok-hp` Joni sudah diganti begitu.
- **Mata sebelah merem, sebelah melek ditolak.** Kalau matanya terbuka, buka dua-duanya.
- Gambar bergaris tegas yang ditumpuk dua lapis dengan peralihan lebar akan terlihat bergaris dobel. Pakai peralihan sempit di tempat yang polos.
- Di Flow, tunggu unggahan selesai sebelum "Add to prompt", dan pastikan gambar kecilnya tampak di kotak perintah sebelum dikirim.

## Ganti sudut, gerak, dan suasana (keputusan pengguna, 26 Desember 2026)

Contoh 480p pertama film kedua ditolak karena sapuan slide (`geser`) kasar, badan digeser utuh saat kaget, HP bergeser di lantai, dan benda bergoyang terus. Sejak itu:

- **Kamera tidak boleh terasa bergoyang** (pengguna, 26 Desember 2026: "seakan bergoyang cameranya", paling terasa di pembuka). Di dalam bidikan kamera **diam total**, yang bergerak hanya tokohnya. Dorongan pelan yang terus-menerus dan berganti arah tiap bidikan itulah yang terasa goyang.
- **Patokan editing = scene yang sudah dikunci atau diterima pemilik film di film atau Short itu sendiri.** Buka scene itu, lihat pergantian gambarnya satu per satu, lalu pakai cara yang sama persis. Jangan membawa cara, angka, atau gerak kamera dari film lain, dan jangan menambah zoom, larut, atau blur yang tidak ada di scene itu. (27 Desember 2026: daftar gerak kamera dan angka yang pernah ditulis di sini DICABUT, karena membuat Short Codex dan Scene 3 film 04 jadi aneh. Cara baru hanya ditulis di sini sesudah pemilik film melihat videonya dan bilang oke.)
- **CARA KAMERA YANG DISETUJUI (pemilik film, 27 Desember 2026: "lock dan catat, sudah oke, pastikan scene berikutnya harus seperti itu, jadi enak nontonnya").** Dipakai di setiap scene berikutnya sejak storyboard, sampai pemilik film memberi arahan baru. Contoh jadinya `kunci/scene-1/` (percakapan di 1:25), `kunci/scene-2/`, dan `kunci/scene-3/` di folder film 04.
  1. **Diam dulu, baru pindah.** Selama orang mengobrol, kamera diam total dan semua yang mengobrol ada di satu gambar. Gambar itu ditahan sampai obrolannya selesai, biasanya 5 sampai 10 detik. Jangan bolak-balik ke muka tiap kali yang bicara berganti.
  2. **Ganti gambar hanya kalau ada alasan:** ada benda yang harus dilihat (HP, gelas), pindah tempat, atau kabar yang mengubah keadaan. Scene 2 jadi 15 gambar untuk 75 detik, tadinya 24.
  3. **Sesekali kamera bergerak, pelan, di ruangan yang sama:** `luncur` tanpa kabur, sekitar 1,3 sampai 3 detik (`ZOOM(.45 sampai 1.2, .75 sampai 1.8)`). Sekitar 4 atau 5 kali per scene: mundur untuk memperlihatkan tempat, mendekat untuk kejutan, mundur lagi untuk hening. Pose tangan tidak berganti selama kamera bergerak.
  4. **Ganti gambar yang lain memakai larut pendek:** `PELAN()` = `{jenis:'larut',sblm:.42,ssdh:.46,tepi:.34,dorongB:.965}`. Dua gambar hanya bertumpuk sekitar 0,3 detik, jadi halus tetapi tangan dan badan tidak dobel. Kalau tempat dan pose berganti sekaligus, pakai `PELAN(.62,.72)`, sekitar 0,4 detik.
  5. **Yang hidup di gambar yang ditahan adalah mukanya.** Ekspresi berubah lewat kedipan, bertahap: kaget dulu, lalu cemas. Pilih dua wajah yang letak dagunya hampir sama (`periksa.mjs` menandai yang meloncat).
  6. **Yang ditolak:** ganti gambar 0,1 detik (kasar dan bikin pusing), larut 0,5 sampai 1 detik di atas badan (tangan dobel), `terbang` dengan kabur gerak, zoom sambil pose tangan berganti, dan kamera yang bergerak di hampir setiap gambar.
- **Pembuka = maju lurus dengan kecepatan tetap** (`lurus`, 4% per detik, sama di semua gambar) ke satu titik yang diam di layar, lalu larut 1 sampai 1,3 detik ke gambar berikutnya. Tidak ada geser samping, naik turun, lenturan gambar (jaring kedalaman), atau kecepatan yang melonjak. Bunyi luar ke dalam kamar juga menyilang pelan.
- Ukur sebelum dikirim: `.runtime/kerja/<nama-film>/ukur-kamera.py <video> <awal> <akhir>`. Di pembuka x dan y harus hampir 0 dan zoom rata. Tanda yang bolak-balik berarti goyang.
- **Badan dan benda tidak pernah digeser utuh.** Kaget = bahu naik, badan atas tersentak, kaki ditarik; pinggul dan telapak tangan diam.
- **Kaget jangan terlalu cepat** (pengguna, 26 Desember 2026: sudah bagus tetapi terlalu cepat). Peralihan sekitar 1,8 detik, gerak kaki dan badan 0,55 sampai 0,7 detik, dan kalimatnya baru mulai sesudah badan tenang. Kaki digeser paling banyak sekitar 60 titik gambar pose, lebih dari itu pergelangannya rusak.
- **Mengambil atau menaruh benda:** potong dulu ke gambar bendanya dari dekat, lalu kembali saat bendanya sudah di tangan. Tidak ada tangan yang perlu bergerak.
- **Benda pindah = ditunjuk saja, atau sudah ada di tempat barunya.** Jangan diseret di layar.
- **Tidak ada ayunan terus-menerus** (`sin` pada HP, jari, badan, kasur, cahaya). HP bergetar ditandai garis getar (`tandaGetar`), HP-nya diam.
- **CARA GERAK YANG DISETUJUI (pengguna, 26 Desember 2026: "nah good gini, lock, kamu sudah benar"). Pakai cara ini dari awal, sejak storyboard, di semua scene dan video berikutnya.** Contoh jadinya `kunci/scene-1/` di folder film. Isinya: kamera diam di dalam bidikan, tokoh satu pose per bidikan, pose berganti hanya saat seluruh gambarnya berganti, lengan terangkat hanya lewat lapisan utuh dari bahu, kaget lewat badan atas dan kaki saja, burung sesekali, efek komedi di sela kalimat.
- **SEMUA GERAK HARUS SEMULUS ITU, bukan cuma tangan** (pengguna, 26 Desember 2026: "jangan cuma tangan, semua gerak dari berjalan, menoleh, dll harus smooth seperti itu"). Ukurannya lengan Samsul yang terangkat di Scene 1 (1:40): bagian badan utuh, satu poros, 1 sampai 1,3 detik, mulai dan berhenti pelan.
  - **Menoleh:** kepala rig saja, 0,5 sampai 0,8 detik, bersama kedipan. Menoleh jauh atau balik badan = gambar lain lewat ganti gambar, bukan gambar yang dibalik di tempat.
  - **Berjalan:** kaki benar-benar melangkah, telapak yang menapak diam di lantai, badan tidak digeser. Pakai video Flow; kalau tidak bisa, gambar pose langkah. Kalau dua-duanya tidak mulus, potong: berangkat, lalu sudah sampai.
  - **Duduk, berdiri, berbalik:** tidak ada gambar tengah yang ditekuk. Potong lewat orang lain atau benda, lalu tokohnya sudah di posisi baru.
  - **Mengambil, menaruh, memberi:** gambar bendanya dari dekat, lalu bendanya sudah di tangan.
  - Tidak bisa mulus = tidak usah bergerak. Lihat 12 sampai 16 bingkai berurutan dari setiap gerak sebelum storyboard dan sebelum 480p dikirim.
- **TANGAN TIDAK PERNAH DIBENGKOKKAN. Berlaku untuk semua scene dan semua video.** (Pengguna, 26 Desember 2026: "semua yang bergerak tangan aneh semua gaya ai cacat". Tangan ditolak empat kali di Scene 1 karena cara yang sama terus dipoles.)
  1. Tangan diam di gambar posenya. Yang hidup: muka, kedipan, bibir, anggukan, napas.
  2. Pose tangan hanya berganti saat **seluruh gambarnya** berganti, paling aman lewat orang lain atau benda dari dekat, dengan larut pendek. Jangan di tengah bidikan, dan jangan selama kamera bergerak.
  3. Kalau ceritanya memang butuh tangan terangkat: potong lengannya di jahitan baju, gambar **di belakang** badan dan lutut, lalu putar utuh dari bahu, 1,3 detik, mulai dan berhenti pelan. Contohnya `aset/lengan-naik.mjs` (Samsul mengangkat HP). Garis bahunya satu lengkung yang mengikuti putaran, dan mulainya tersembunyi di balik lutut.
  4. Percakapan panjang di satu tempat: satu kamera diam, tokohnya satu pose. Jangan ganti pose tiap kalimat, tokohnya jadi terlihat bergeser dan berbalik badan.
  5. Wajib: `node Film/mesin/periksa-tangan.mjs EP/menit-N.mjs` harus **BAIK**. Perintah `contoh` menolak jalan kalau hasilnya SALAH.
  6. Kalau satu gerakan ditolak **sekali** karena terlihat patah, jangan dipoles dengan cara yang sama. Ganti caranya, atau diamkan, lalu periksa semua tempat lain yang memakai cara itu.
- **Suasana rata**, 18 dB di bawah dialog saat tanpa musik dan 23 dB saat ada musik, berubah pelan 2 sampai 3 detik. Jangan dinaik-turunkan di sela kata. Tiap potongan kalimat disamakan kerasnya (`ratakan`, selisih paling jauh 2 dB); untuk suara telepon diratakan **sesudah** disaring. Cek dengan `.runtime/kerja/<nama-film>/potongan-kalimat.py`.
- **Burung hanya sesekali**, misalnya beberapa detik di pembuka (pengguna: "suara burung jangan ada terus"). Alas suasana memakai `suasana-petak-tanpa-burung` dan `suasana-gang-tanpa-burung`.
- **Setiap lelucon diberi efek komedi di sela kalimatnya**, sekitar satu tiap 8 sampai 10 detik, 22 sampai 26 dB menurut telinga, berhenti sebelum kalimat berikutnya. Cari dulu di `Film/bahan/suara/DAFTAR-SUARA.md` (semua musik dan efek milik pengguna sudah ada di situ, termasuk isi folder Youtube dan Elevenlabs di Documents). Kalau tidak ada, buat di ElevenLabs, sekitar 2 sampai 3 kredit per efek pendek. Contohnya fungsi `lucu` di `suara-menit-7.py`. Jangan memakai `7-berhak-cipta`.
- **Banyaknya efek suara (pemilik film, 28 Desember 2026: "lock, sudah oke, nanti buat kaya gitu, tapi tidak terlalu ramai, timingnya harus pas, tapi jangan sepi").** Rinciannya di bagian "Suara komedi" di bawah.
- Bunyi gerak ditaruh di detik gerakan itu selesai. Gerakan dihapus, bunyinya ikut dihapus.
- Lihat dulu dengan mode `lembar` di sekitar tiap potongan (beberapa bingkai rapat) sebelum render penuh.

## Editing sinematik (keputusan pengguna, 27 Desember 2026)

Pengguna: scene jangan terlalu singkat, transisinya lebih sinematik seperti film, editingnya lebih bagus, dan yang sebelumnya sudah bagus tetap dipertahankan. Aturan kamera di atas tetap berlaku. Yang ditambah:

1. **Beri napas.** Sesudah lelucon, kejutan, atau kabar buruk, tahan gambarnya. Panjang gambar berbeda-beda: makin pendek menuju puncak, gambar terakhir paling lama.
2. **Tunjukkan yang mendengar, bukan hanya yang bicara.** Kalimat panjang boleh berjalan di atas wajah pendengarnya.
3. **Suara mendahului gambar** 0,3 sampai 0,7 detik saat pindah tempat, atau suara lama masih lanjut di gambar baru. Suara akhir scene lama boleh memudar di awal scene baru.
4. **Sambung lewat benda yang mirip.** Contoh: HP di tangan satu tokoh menjadi HP tokoh lain, di letak dan ukuran yang sama.
5. **Setiap gambar punya tugas.** Kalau tidak menambah cerita, rasa, atau lelucon, buang.
6. **Benda yang berulang membawa arti.** Benda yang akan dibayar di scene lain harus terlihat jelas sekali.
7. **Hening adalah pilihan suara.** Hentikan suasana, lalu masukkan satu bunyi kecil.
8. **Pindah tempat tanpa menggeser badan.** Tokoh berpindah saat gambarnya sedang di orang lain, dan langkahnya terdengar.
9. Panduan editing film dari GitHub sudah dipasang sebagai skill `film-editor` (`.agents/skills/film-editor`). Baca saat menyusun editing, tetapi patokan Scene 1 dan kata pemilik film selalu menang.

Sumber bacaan (hanya dibaca, tidak dipasang): https://github.com/leonxlnx/cinetic , https://github.com/kiwibapl/generative-media-skills , https://github.com/agamm/video-agent , https://github.com/dmtrKovalenko/fframes .

## Kecepatan render

- `fframes` tidak dipasang: ia butuh kartu grafis dengan Vulkan, komputer ini tidak punya (27 Desember 2026, pengguna setuju dilewati).
- `Film/mesin/cepat.mjs` menyimpan latar besar selama kamera diam. Nyalakan dengan `cepat:true` di `jalankan(...)`. Diukur di film 04: 15 sampai 25 persen lebih cepat dan gambarnya sama persis. Buktikan lagi di film lain dengan `node Film/mesin/uji-cepat.mjs <menit-N.mjs> <detik ...>`. Scene yang sudah dikunci tidak memakainya.

## Pelajaran film 04, scene 2 (26 Desember 2026)

- **Leher pose berdiri baru dari Flow** kotor kalau dipotong otomatis. Tulis kunci `garis` di `aset/lembar.json` (dua ujung kerah, batas buang, titik pusat), dibaca `leher_garis()` di `aset/potong_pose.py`. Titiknya diambil dari gambar berkisi, lalu dilihat dari dekat.
- **Menempel ke tembok** = gambar badan yang memang bersandar, diminta ke Flow. Jangan memiringkan badan dengan `condong`, tangannya masuk ke tembok.
- **Wajah kaget** (dagu turun lebih dari 20 titik) hanya berganti tepat di potongan, tidak di tengah bidikan.
- **Saat takut, mulutnya tidak boleh tersenyum.** Bentuk mulut bicara biasa itu tersenyum, jadi ditukar lewat `TAKUT` di `menit-2.mjs` (b1 ke e8, b3 ke b4, b5 ke b2).
- **Rambut tertiup kipas**: `p.angin={kuat,t,fase}` di `Film/mesin/rig/boneka-hidup.mjs`. Hanya ujung rambut yang bergerak, muka diam. Garis angin tipis digambar di belakang badan, bukan di depannya.
- **Pipi tokoh harus bersih** (pemilik film, 27 Desember 2026: "banyak bercak di pipi, hilangkan"). Tidak ada tetes keringat, rona merah, air mata, atau garis arsir di pipi. Rasa takut cukup dari mata, mulut, dan dahi biru. Pakai `aset/wajah_bersih.py` lalu `wajahBersih(o)`; gambar asli tokoh tidak diubah.
- **Ujung senyum tertinggal di pipi saat bicara** kalau wajahnya belum punya versi tanpa mulut (`-polos`). Lihat wajah yang sedang bicara dari dekat, jangan hanya saat diam.
- **Benda gelap tepat di belakang kepala** terbaca sebagai bagian rambut: baju gantungan di dinding membuat tokoh seperti berambut panjang. Lihat garis luar kepala di tiap bidikan, geser tokohnya bila perlu.
- **Bibir yang meleset** (`periksa_video.py` menulis "HARUS DIBETULKAN"): tulis urutannya di `suara/dialog/bibir-koreksi.json` menurut keras suara di video, mulut menutup di b/p/m dan di sela suku kata. Ukur ulang dengan video lama dulu, baru render.
- **Tempat tokoh dibaca dari cerita.** Kalau ada yang mendengar dari balik tembok, tanyakan dulu ke naskah: orangnya di ruangan lain atau di luar rumah. Di film ini jawabannya di luar.
- **Bidikan dekat** tidak boleh memotong wajah tokoh lain. Geser kameranya sampai hanya bahu yang terlihat.
- Gambar storyboard yang kebetulan pas berkedip diambil di detik lain: `storyboard.mjs EP/menit-N.mjs 9=24.5`.
- Bidikan benda atau aksi lucu paling sedikit 1,6 detik, supaya sempat terbaca.
- Unduhan Flow di Chrome: arahkan kursor ke gambarnya, ikon unduh ada di kiri atas gambar (64 titik dari kiri, 18 dari atas). Yang di sebelahnya adalah menu lain.

## Suara komedi: tidak sepi, tidak terlalu ramai, waktunya pas (disetujui 28 Desember 2026)

Contoh jadinya `kunci/scene-7/` di folder film 04 (`suara-menit-7.py`). Pemilik film menerima cara itu, tetapi scene berikutnya **sedikit lebih jarang**.

1. **Scene berbunyi sejak detik pertama.** Bunyi tempat (kentongan, motor jauh, orang mengobrol) ditambah musik lucu tipis. Awal yang kosong pernah ditolak ("masih terlihat sepi, di awal scene harusnya ada").
2. **Satu lelucon atau satu gerak penting = satu efek.** Jangan menumpuk dua atau tiga efek di detik yang sama, dan jangan memberi efek di setiap kalimat. Patokan: satu efek komedi tiap 5 sampai 8 detik, lebih rapat hanya di puncak dan di akhir scene.
3. **Waktunya pas:** efek jatuh 0,05 sampai 0,15 detik sesudah kata terakhir atau tepat di bingkai geraknya selesai, dan berhenti sebelum kalimat berikutnya. Waktunya dibaca dari `P`, `mulai()`, `habis()`, tidak ditulis angka.
4. **Cukup keras.** Efek di sela kalimat -19 sampai -22 dB menurut telinga (dialog -19), bukan -24 sampai -32. Yang terlalu pelan terasa sepi walaupun jumlahnya banyak.
5. **Musik lucu mundur sendiri saat ada yang bicara** (`musikLucu`, turun sekitar 9 dB), lalu berhenti saat adegannya jadi serius. Setiap kalimat tetap 12 dB di atas bunyi lain.
6. **Hening yang penting tetap hening.** Paling banyak satu bunyi kecil menjelang akhirnya.
7. **Cari di `Film/bahan/suara` dulu, jangan membuat bunyi baru.** Folder `6-efek` dan `9-buatan-elevenlabs` sudah cukup untuk hampir semua lelucon.

## Pelajaran film 04, scene 5 sampai 7 (disetujui 28 Desember 2026)

**Gerak**

- **Benda yang berubah bentuk (kardus dibuka, tutup dilipat) jangan memakai video AI.** Bentuknya meleleh di tengah dan ditolak ("kaya ai generate"). Hitung sendiri dari gambar aslinya: tiap tutup berputar di engselnya, lengan tetap potongan utuh yang berputar di bahu, isi naik pelan dari dalam. Contohnya `kardus-dibuka.mjs` di folder film.
- **Jalur kaki diperiksa sebelum storyboard.** Tokoh yang maju tidak boleh melewati benda di lantai. Kalau bendanya menghalangi, geser bendanya sedikit di semua gambar, bukan tokohnya di satu gambar.
- **Tokoh berjalan memakai video Flow dari gambar awal dan gambar akhir** yang diambil dari panggung sendiri, jadi akhir klip menyambung tepat ke panggung. Video Flow 24 bingkai sering berisi bingkai kembar: buang dulu, baru dijadikan 60.
- **Jalan yang terlihat patah disederhanakan jadi berdiri atau dipotong di ambang pintu.** Jangan dicoba ketiga kalinya.
- Di video Flow wajib ada acuan rupa tokoh. Joko tanpa helm dan rambutnya sebatas leher; wajah dan rambut tidak boleh berubah dari gambar lain.
- Orang makan atau minum benar-benar menggerakkan tangannya ke mulut. Benda yang berpindah tangan harus punya momennya.

**Mata**

- Mata melihat lawan bicara, atau benda yang sedang dikerjakan (menyalakan motor = melihat motor). Pakai `aset/pandang.mjs`: arah lirikan per tokoh per kalimat, mata pindah dulu.

**Kamera dan pindah tempat**

- Ruangan yang sama: `ZOOM(.70 sampai 1.2, 1.1 sampai 1.8)`, pelan, tanpa ganti pose. Pindah tempat: larut `.62/.72`. Rumah ke kamar boleh `.85/1.05`.
- Sebelum 480p, jajarkan lembar peralihan scene baru dengan scene yang dikunci. Kalau caranya beda, betulkan dulu.

**Benda dan ukuran**

- Tinggi resmi tokoh (cm): Alin 165, Joko 170, Samsul 172, Joni 178, Bu Yati 152, Mpok Oneng 155, Pak Darmo 163, Adit 172, Nara 163. Kaki menapak di garis lantai yang sama.
- Benda yang muncul lagi (kardus, jam dinding, jendela) disamakan bentuk, warna, dan ukurannya di semua scene **termasuk gambar dekatnya**. Kardus besar panjangnya 95 cm, bukan kotak.

**Suara dan bibir**

- **Dengarkan atau transkripsikan rekaman yang dipakai.** Rekaman ElevenLabs kadang mengulang kata ("Saya, Bu. Saya, Bu."), lalu mulutnya diam sementara suaranya jalan. Potong pengulangannya, baru cocokkan bibir.
- Urutan wajib sesudah rekaman diganti atau dipotong: `potong_dialog.py`, `bibir.py`, `suara-menit-N.py`, pemeriksa, baru render. `bibir-koreksi.json` selalu menang.
- Lihat mulut tokoh dari dekat, 10 gambar berurutan, di setiap kalimat yang pernah ditegur.

**Kerja berdua dengan Codex**

- Sebelum render, cek baris Render di papan kerja **dan** apakah `ffmpeg` sedang jalan. Kalau dipakai, tulis di antrean dan tunggu.
- Revisi yang hanya mengubah suara tidak perlu merender ulang: pasang campuran suara baru ke video yang sama (`-c:v copy`).

## Pelajaran film 04, scene 8 dan 9 (diterima 29 Desember 2026)

- **Gambar selalu penuh satu layar, tanpa pita hitam atas dan bawah, di mana pun, termasuk pembuka.** Pita bioskop di pembuka ditolak ("saya mau full tidak ada layar hitam"). Sebelum video dikirim, lihat bingkai detik 0 dan ukur tepi atas, bawah, kiri, kanan di seluruh film. Kalau pemilik film bilang ada garis hitam, cari di videonya, jangan menjawab dari ingatan.
- **Yang mendengar harus hidup.** Semua orang di gambar bereaksi: melirik yang bicara, berkedip, mengangguk kecil, alis atau mulut berubah, waktunya berbeda-beda. Hanya muka dan kepala, badan tetap. Contohnya `reaksi-9.mjs` di folder film. "Hanya diam saja" ditolak, tetapi badan yang bergoyang juga ditolak.
- **Satu bahu satu lengan.** Kalau lengan digambar sebagai lapisan, lengan lama di gambar badannya dihapus dulu. Lihat setiap tokoh diperbesar: hitung bahu, lengan, dan tangannya.
- **Orang duduk:** badan utuh sampai kaki, tidak gepeng, tidak kurus, pantat menempel di tempat duduknya, ada bayangan, dan tidak mepet ember, tembok, atau orang lain.
- **Muka tertawa juga diperiksa pipinya.** Rona merah dan arsiran sering ikut di gambar muka baru.
- **Lapisan orang harus benar juga di video kecil.** Urutan depan dan belakang dilihat dari contoh 480p, bukan hanya dari gambar besar.
- **Latar yang sudah dikenal penonton disamakan dengan aslinya.** Jangan menambah lampu, jam, atau benda lain di gapura gang. Atap diperiksa diperbesar, gentengnya harus rapi berbaris.
- **Adegan yang tidak bisa dibuat wajar dihapus,** tidak dipaksakan (pemilik film: "kalo gabisa, gausah ada adegan itu").
- **Tidak ada tulisan judul di penutup scene terakhir.** Film langsung masuk closing yang tetap.
- **Sebelum 1080p, bandingkan 5 gambar per scene dengan 480p yang dikunci.** Kode bersama sempat bertambah sesudah scene lama dikunci. Yang boleh berbeda hanya ketajamannya.

## Tempo: film berikutnya lebih padat (pemilik film, 29 Desember 2026)

Film 04 diterima sampai 1080p, dan cara kerjanya jadi pedoman film berikutnya. Satu keluhannya: "temponya sedikit lambat", jadi **naskah film berikutnya harus lebih padat supaya tidak bosan**.

Ukurannya (`node Film/mesin/ukur-tempo.mjs <folder film> <folder film pembanding>`):

| | Film 02 | Film 04 (terasa lambat) | Sasaran film berikutnya |
| --- | --- | --- | --- |
| Kata per menit | 86 | 67 (paling lambat 42 dan 52) | 85 sampai 95, tidak ada scene di bawah 75 |
| Detik tanpa kalimat di awal dan akhir scene | 8 per scene | 16 per scene | paling banyak 5 per scene |
| Jeda di atas 3 detik tanpa orang bicara | 2,2 per menit | 2,3 per menit, ada yang 9 sampai 13 detik | 1 per menit, paling lama 5 detik |
| Lama satu gambar | 2,3 detik | 4,4 detik | 3 sampai 4 detik |

Angka sasaran ini hitungan dari dua film itu, belum pernah diuji. Kata pemilik film selalu menang.

1. **Perbaiki di naskah, bukan di kamera.** Kamera tetap diam dulu lalu pindah pelan. Ganti gambar tiap kalimat sudah pernah ditolak karena bikin pusing. Yang dipadatkan: kalimat, kejadian, dan jeda.
2. **Begitu naskah datang, hitung dulu temponya sebelum merekam suara:** jumlah kata dan kejadian tiap scene. Tandai bagian yang sepi, kabar yang diulang, dan kalimat yang tidak menambah cerita atau lelucon. Kirim usul singkat ke pemilik film (bagian mana dipadatkan, di mana ditambah kejutan) **satu kali**. Cerita dan dialog hanya diubah kalau ia setuju.
3. **Masalah cerita muncul di 15 detik pertama.** Pembuka sinematik sekitar 20 detik adalah keputusan film 04; untuk film berikutnya usulkan 10 sampai 12 detik saat storyboard.
4. **Tiap 10 sampai 15 detik ada yang baru:** lelucon, kabar, orang datang, atau rencana gagal. Scene ditutup dengan pertanyaan atau masalah baru, langsung masuk scene berikutnya.
5. **Sela antar kalimat 0,2 sampai 0,4 detik.** Sesudah lelucon 0,6 sampai 1 detik. Jeda panjang hanya untuk satu momen penting per scene, dan di dalamnya tetap ada yang terjadi (muka berubah, bunyi kecil).
6. **Dua orang boleh saling menyambung** sebelum kalimat lawannya benar-benar habis, asal kata pentingnya tetap jelas.
7. **Ukur lagi sebelum storyboard dikirim** dengan `ukur-tempo.mjs`, dan sebutkan angkanya ke pemilik film. Scene di bawah sasaran dipadatkan dulu.

## Aturan revisi (ditegur keras 26 Desember 2026)

- **Betulkan hanya yang disebut pengguna.** Bingkai, wajah, latar, dan adegan lain tetap persis seperti storyboard sebelumnya. Kalau menemukan kekurangan lain, tulis satu baris saat mengirim, jangan langsung diubah.
- Sebelum merevisi, simpan salinan `menit-N.mjs`. Sebelum mengirim, bandingkan daftar bidikannya dengan salinan itu: yang berbeda harus hanya yang diminta.
- Baca ulang pedoman ini sebelum mengirim, bukan hanya di awal kerja.
- Hemat token: satu perbaikan, satu kali cek, lalu kirim.

## Cara mengecek hasil

**Sebelum storyboard dikirim, lihat dulu geraknya.** `periksa.mjs` hanya mengukur gerak kepala, potongan, dan leher. Ia tetap menulis BAIK walaupun kipas memantul di udara atau tokohnya hilang. Jadi wajib:

1. Buat lembar awal, tengah, akhir untuk **setiap** bidikan dan lihat semuanya.
2. Untuk benda yang bergerak (jatuh, menggelinding, dilempar), buat 12 sampai 15 gambar berurutan dan jawab: benda ini kena apa, bertumpu di mana, sebesar apa dibanding tangan orang, dan siapa yang melihatnya.
3. Bandingkan bidikan yang bersebelahan: siapa duduk di mana, benda apa di mana, arah lirikan.

1. **Gerak:** `node Film/mesin/periksa.mjs EP/menit-N.mjs` harus "BAIK". Pembuka tanpa tokoh tidak ikut diperiksa alat ini, jadi geraknya dilihat sendiri di contoh 480p.
2. **Leher:** `node Film/mesin/periksa-leher.mjs EP/menit-N.mjs <Tokoh> keluar.png`, lihat setiap pasangan.
3. **Gambar:** `node EP/menit-N.mjs gambar <detik...> <folder>`. Lihat ukuran besar: lima jari, benda dipegang, badan menapak, benda sama dengan bidikan lain, tidak ada yang tertutup logo atau teks.
4. **Suara:** `python Film/mesin/imbang_suara.py EP/menit-N`. Setiap kalimat paling sedikit 12 dB di atas bunyi lain, keras akhir sekitar -14 LUFS, puncak di bawah -1 dB. Ulangi setiap kali waktu di `menit-N.mjs` berubah.
5. **Storyboard:** baca lembarnya sendiri sebelum dikirim. Kalau nomornya bergeser, sebutkan nomor lama dan nomor barunya.
6. **Video:** `periksa_video.py` dan `periksa_keras.py` pada contoh 480p, lalu lihat beberapa gambar dari videonya.
7. **Tempat berkas:** tidak ada unduhan film yang tertinggal di folder Downloads C.

Katakan apa adanya mana yang sudah dilihat atau didengar, dan mana yang hanya diukur alat.

## Catatan per film

- **04:** scene 1 sampai 9 dikunci dan disetujui untuk 1080p (29 Desember 2026). **Film ini pedoman film berikutnya:** cara gerak, kamera, suara, dan urutan kerjanya sama, hanya temponya dipadatkan (lihat "Tempo"). Scene 1 = 51 gambar, 2 menit 17 detik termasuk pembuka sinematik. Bunyi "ting" resminya `hp-ting-1.mp3`, harus sama di scene 3 dan 9.
