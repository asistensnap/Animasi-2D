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
10. Pengguna membalas "lock": kunci scene itu (lihat di bawah), lalu langsung mulai scene berikutnya. Belum membuat 1080p.
11. Semua scene terkunci: `lukisan` dan `susun --proyek` untuk setiap scene, `node Film/editor/gabung.mjs <nama-film> 1 2 ...`, `ratakan_film.py`, `lengkap.mjs`, lalu paket unggah menurut `Film/CARA-UNGGAH.md`.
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
   a. Scene yang dikunci tidak digabung dulu. Langsung lanjut ke scene berikutnya. Semua revisi diselesaikan di 480p.
   b. Semua scene sudah dikunci: baru 1080p sekaligus, satu kali. **1080p itu hasil final.**
   c. Gabungkan semua scene, lalu pasang pembuka dan penutup channel dengan `Film/editor/lengkap.mjs`. Pakai klip yang sudah ada, **jangan dibuat ulang**.
   d. Urutan film: pembuka channel 5 detik, scene 1 (diawali pembuka sinematik), scene berikutnya, penutup 12 detik.
   Sebelum langkah b, tanyakan dulu apakah pengguna mau menonton semua 480p yang disambung (saran Claude, belum menjadi aturan).
5. Video revisi 480p baru dibuang ke Recycle Bin D sesudah film 1080p jadi dan sudah dicek. Gambar, rekaman, dan 480p yang dikunci tidak dibuang.

Alasannya: 1080p memakan waktu komputer yang lama, dan terbuang kalau scene-nya masih direvisi.

## Pembuka sinematik

Contoh yang bisa disalin: `Film/episode/<nama-episode>/sinema.mjs`.

- Bidikannya dimasukkan **ke dalam scene 1**, bukan scene terpisah. `gabung.mjs` hanya menerima nomor mulai dari 1, dan suaranya jadi menyambung tanpa potongan. `A0` = detik adegan pertama mulai. Semua waktu scene 1 digeser dengan `A0`.
- Urutan yang dipakai: langit kota, gerbang gang, dalam gang, rumah tokoh, kamar gelap, lalu satu kejadian yang memancing cerita.
- Bilah hitam 138 titik di atas dan bawah, membuka saat adegan pertama mulai.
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
| Papan nama gang terpotong bilah hitam | Kamera maju lurus ke tengah gambar | Kamera ikut mendongak sedikit selama maju |
| Seprai bergaris di satu gambar, kotak-kotak di gambar lain | Gambar benda dibuat terpisah tanpa dibandingkan | Bandingkan setiap benda dengan bidikan lain. Lihat kedua hasil Flow sebelum membuat yang baru |
| Unduhan Flow di browser Claude tidak tersimpan | Muncul jendela "Simpan" di komputer yang tidak bisa diklik AI. Dicoba lagi 26 Desember 2026, tetap sama | Buat gambarnya di browser Claude, lapor ke pengguna, lalu unduh lewat extension Chrome dan pindahkan ke D |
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
- **Setiap ganti sudut halus, tidak ada sapuan slide.** Pakai `Film/mesin/alir.mjs`. Ruangan sama: kamera **diam saja, atau zoom lurus** ke tokoh yang bicara, dan tokoh itu tetap di tempatnya di layar (`zoomKe` di `menit-1.mjs`, `kabur:false`, sekitar 1,3 kali, 1,3 detik). Jangan menggeser kamera ke samping sambil posenya berganti: ditolak pengguna karena terasa "geser lagi geser lagi" dan patah. Tempat lain atau HP dari dekat: `larut` pelan. Mendekat lalu menjauh (`dalam:true`) hanya untuk kejutan, paling banyak satu per scene. `s.alih` semua bidikan `['potong']`, dan `s.alir` yang mengatur. Dua peralihan tidak boleh bertumpuk.
- **Pembuka = maju lurus dengan kecepatan tetap** (`lurus`, 4% per detik, sama di semua gambar) ke satu titik yang diam di layar, lalu larut 1 sampai 1,3 detik ke gambar berikutnya. Tidak ada geser samping, naik turun, lenturan gambar (jaring kedalaman), atau kecepatan yang melonjak. Bunyi luar ke dalam kamar juga menyilang pelan.
- Ukur sebelum dikirim: `.runtime/kerja/<nama-film>/ukur-kamera.py <video> <awal> <akhir>`. Di pembuka x dan y harus hampir 0 dan zoom rata. Tanda yang bolak-balik berarti goyang.
- **Badan dan benda tidak pernah digeser utuh.** Kaget = bahu naik, badan atas tersentak, kaki ditarik; pinggul dan telapak tangan diam.
- **Kaget jangan terlalu cepat** (pengguna, 26 Desember 2026: sudah bagus tetapi terlalu cepat). Peralihan sekitar 1,8 detik, gerak kaki dan badan 0,55 sampai 0,7 detik, dan kalimatnya baru mulai sesudah badan tenang. Kaki digeser paling banyak sekitar 60 titik gambar pose, lebih dari itu pergelangannya rusak.
- **Mengambil atau menaruh benda:** potong dulu ke gambar bendanya dari dekat, lalu kembali saat bendanya sudah di tangan. Tidak ada tangan yang perlu bergerak.
- **Benda pindah = ditunjuk saja, atau sudah ada di tempat barunya.** Jangan diseret di layar.
- **Tidak ada ayunan terus-menerus** (`sin` pada HP, jari, badan, kasur, cahaya). HP bergetar ditandai garis getar (`tandaGetar`), HP-nya diam.
- **CARA GERAK YANG DISETUJUI (pengguna, 26 Desember 2026: "nah good gini, lock, kamu sudah benar"). Pakai cara ini dari awal, sejak storyboard, di semua scene dan video berikutnya.** Contoh jadinya `kunci/scene-1/` di folder film. Isinya: kamera diam atau zoom lurus, tokoh satu pose per bidikan, pose berganti lewat `larut` penuh, lengan terangkat hanya lewat lapisan utuh dari bahu, kaget lewat badan atas dan kaki saja, burung sesekali, efek komedi di sela kalimat.
- **SEMUA GERAK HARUS SEMULUS ITU, bukan cuma tangan** (pengguna, 26 Desember 2026: "jangan cuma tangan, semua gerak dari berjalan, menoleh, dll harus smooth seperti itu"). Ukurannya lengan Samsul yang terangkat di Scene 1 (1:40): bagian badan utuh, satu poros, 1 sampai 1,3 detik, mulai dan berhenti pelan.
  - **Menoleh:** kepala rig saja, 0,5 sampai 0,8 detik, bersama kedipan. Menoleh jauh atau balik badan = gambar lain lewat `larut`, bukan gambar yang dibalik di tempat.
  - **Berjalan:** kaki benar-benar melangkah, telapak yang menapak diam di lantai, badan tidak digeser. Pakai video Flow; kalau tidak bisa, gambar pose langkah. Kalau dua-duanya tidak mulus, potong: berangkat, lalu sudah sampai.
  - **Duduk, berdiri, berbalik:** tidak ada gambar tengah yang ditekuk. Potong lewat orang lain atau benda, lalu tokohnya sudah di posisi baru.
  - **Mengambil, menaruh, memberi:** gambar bendanya dari dekat, lalu bendanya sudah di tangan.
  - Tidak bisa mulus = tidak usah bergerak. Lihat 12 sampai 16 bingkai berurutan dari setiap gerak sebelum storyboard dan sebelum 480p dikirim.
- **TANGAN TIDAK PERNAH DIBENGKOKKAN. Berlaku untuk semua scene dan semua video.** (Pengguna, 26 Desember 2026: "semua yang bergerak tangan aneh semua gaya ai cacat". Tangan ditolak empat kali di Scene 1 karena cara yang sama terus dipoles.)
  1. Tangan diam di gambar posenya. Yang hidup: muka, kedipan, bibir, anggukan, napas.
  2. Pose tangan hanya berganti saat **seluruh gambarnya** berganti (`larut`), paling aman lewat orang lain atau benda dari dekat. Jangan saat kamera bergeser atau zoom, dan jangan di tengah bidikan.
  3. Kalau ceritanya memang butuh tangan terangkat: potong lengannya di jahitan baju, gambar **di belakang** badan dan lutut, lalu putar utuh dari bahu, 1,3 detik, mulai dan berhenti pelan. Contohnya `aset/lengan-naik.mjs` (Samsul mengangkat HP). Garis bahunya satu lengkung yang mengikuti putaran, dan mulainya tersembunyi di balik lutut.
  4. Percakapan panjang di satu tempat: satu kamera diam, tokohnya satu pose. Jangan ganti pose tiap kalimat, tokohnya jadi terlihat bergeser dan berbalik badan.
  5. Wajib: `node Film/mesin/periksa-tangan.mjs EP/menit-N.mjs` harus **BAIK**. Perintah `contoh` menolak jalan kalau hasilnya SALAH.
  6. Kalau satu gerakan ditolak **sekali** karena terlihat patah, jangan dipoles dengan cara yang sama. Ganti caranya, atau diamkan, lalu periksa semua tempat lain yang memakai cara itu.
- **Suasana rata**, 18 dB di bawah dialog saat tanpa musik dan 23 dB saat ada musik, berubah pelan 2 sampai 3 detik. Jangan dinaik-turunkan di sela kata. Tiap potongan kalimat disamakan kerasnya (`ratakan`, selisih paling jauh 2 dB); untuk suara telepon diratakan **sesudah** disaring. Cek dengan `.runtime/kerja/<nama-film>/potongan-kalimat.py`.
- **Burung hanya sesekali**, misalnya beberapa detik di pembuka (pengguna: "suara burung jangan ada terus"). Alas suasana memakai `suasana-petak-tanpa-burung` dan `suasana-gang-tanpa-burung`.
- **Setiap lelucon diberi efek komedi di sela kalimatnya**, sekitar satu tiap 8 sampai 10 detik, 22 sampai 26 dB menurut telinga, berhenti sebelum kalimat berikutnya. Cari dulu di `Film/bahan/suara/DAFTAR-SUARA.md` (semua musik dan efek milik pengguna sudah ada di situ, termasuk isi folder Youtube dan Elevenlabs di Documents). Kalau tidak ada, buat di ElevenLabs, sekitar 2 sampai 3 kredit per efek pendek. Contohnya fungsi `lucu` di `suara-menit-1.py`. Jangan memakai `7-berhak-cipta`.
- Bunyi gerak ditaruh di detik gerakan itu selesai. Gerakan dihapus, bunyinya ikut dihapus.
- Lihat dulu dengan mode `lembar` di sekitar tiap potongan (beberapa bingkai rapat) sebelum render penuh.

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

- **04 film kedua (berjalan):** scene 1 = 51 gambar, 2 menit 17 detik termasuk pembuka sinematik. Bunyi "ting" resminya `hp-ting-1.mp3`, harus sama di scene 3 dan 9.
