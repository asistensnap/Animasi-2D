# Cara kerja film anime bergambar

Panduan ini merangkum cara membuat adegan dengan tokoh bergambar (`mesin/rig/boneka.mjs`) dan semua hal yang pernah harus direvisi. Baca sebelum mengerjakan menit baru.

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

## Urutan kerja

Render penuh dilakukan **sekali saja, paling akhir**. Semua koreksi dilakukan pada gambar diam, karena jauh lebih cepat.

1. **Baca naskah menit itu.** Buat daftar gerak tangan, posisi duduk atau berdiri, benda yang dipegang dan ekspresi yang diperlukan.
2. **Pakai ulang yang sudah ada.** Pose tiap tokoh tercatat di `pose.json` miliknya. Pesan gambar baru hanya untuk yang belum ada, dikumpulkan jadi satu lembar.
3. **Susun bidikan, tempo dan suara.**
4. **Buat papan gambar**, satu gambar untuk tiap bidikan, lalu periksa dengan daftar di bawah.
5. **Pemilik film melihat papan gambar.** Koreksi di tahap ini.
6. **Render penuh.** Periksa hasilnya, lalu hapus video lama.

## Perintah

Jalankan dari folder utama proyek. `ADEGAN` adalah berkas adegan, misalnya `menit-1.mjs` di folder episode.

| Perintah | Hasil |
| --- | --- |
| `node ADEGAN lembar papan.jpg` | papan gambar, dua gambar tiap bidikan |
| `node ADEGAN lembar papan.jpg 12.5 13.0` | papan gambar pada detik tertentu |
| `node ADEGAN gambar 12.5 folder` | satu gambar ukuran penuh |
| `node ADEGAN lukisan` | menggambar ulang filmnya saja, tanpa teks dan suara (sekitar 20 menit untuk 1 menit film) |
| `node ADEGAN lukisan 5.7-9.8 52-61` | menggambar ulang hanya detik yang berubah, sisanya disalin dari gambar lama tanpa turun mutu |
| `node ADEGAN susun` | menyusun video dari gambar yang sudah ada: transisi, teks, suara (beberapa menit) |
| `node ADEGAN buat` | keduanya sekaligus, video penuh 1080p 60 fps |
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
| Kursi dan kaki digambar terpisah | kursi dan badan bawah dalam satu gambar |
| Benda ditempel di atas tangan | tangan dan benda digambar bersama, atau kepalan digambar ulang di depan benda |
| Gambar badan ditekuk atau dilenturkan supaya terlihat bergerak | badan kaku diputar sedikit dari pinggul, lengan bawah jadi lapisan sendiri yang berputar di siku (`lapis_lengan.py`) |
| Pose berganti di tengah bidikan | pose berganti tepat di potongan gambar, lalu tangan mendarat pelan |
| Tempo cepat terus | jeda ditambah lewat tabel `JEDA`, tanpa mengubah waktu yang lain |
| Leher kepala menimpa leher badan | batas `rahang` di `rangka.json`, di bawahnya hanya leher badan yang tampak |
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

## Penyuntingan

`mesin/sunting.mjs` berisi kamera, kabur gerak, garis cepat, kilat dan guncangan. Transisi ada di `mesin/transisi.mjs` dan tulisan di `mesin/tulisan.mjs`. Keduanya dipakai bersama oleh editor dan penyusun video, dan dipasang lewat `alih` di tiap bidikan, bukan digambar di dalam adegan.

| Tempo | Lama bidikan | Dipakai untuk |
| --- | --- | --- |
| Cepat | di bawah 1 detik | kaget, saling potong, reaksi |
| Sedang | 1 sampai 2,5 detik | percakapan |
| Lambat | di atas 2,5 detik | jeda canggung, memperlihatkan tempat |

### Mengatur tempo

Semua waktu di berkas adegan ditulis dalam waktu naskah. Tabel `JEDA` berisi `[waktu, tambahan detik]`, dan `G(t)` mengubah waktu naskah menjadi waktu film. Untuk memperlambat satu bagian, cukup tambah angkanya di tabel itu. Gambar, subtitle dan suara ikut bergeser, karena `suara-menit-1.py` membaca tabel yang sama.

Setelah tabel diubah, jalankan `suara-menit-1.py` lagi sebelum render.

## Logo

Logo digambar oleh `logo()` di `mesin/tulisan.mjs`, lebarnya 142 piksel di pojok kanan atas. Logo muncul halus sekali, lalu hanya bergoyang sangat pelan. Jangan diberi lompatan, putaran atau kilau, karena penonton harus tetap melihat filmnya. Logo tidak pernah hilang setelah muncul. Ukuran, letak, waktu dan gerakannya bisa diatur di editor. Selama klip pembuka yang sudah punya logo sendiri, logo ini belum ditampilkan.

## Unggah ke YouTube

- Pertanyaan "AI use" wajib dijawab Yes untuk konten AI yang tampak nyata, dan untuk musik AI yang menjadi isi utama video. Film anime seperti ini tidak tampak nyata.
- Memilih Yes tidak mengurangi penonton atau penghasilan menurut YouTube.
- Yang berisiko untuk monetisasi adalah video yang terasa diproduksi massal dari cetakan yang sama. Setiap episode harus punya cerita, adegan dan lelucon yang berbeda.
- Aturannya bisa berubah. Cek https://support.google.com/youtube/answer/14328491 sebelum mengunggah. Terakhir dicek 23 Desember 2026.

## Suara suasana

Suasana dibuat mengikuti tempo dan isi adegan, bukan satu suara latar yang sama sepanjang film.

| Adegan | Suasana |
| --- | --- |
| Tempat ramai (gang, lorong) | terdengar hidup saat tidak ada yang bicara. Di bawah dialog cukup kicau burung yang pelan dan rata |
| Ada yang bicara | minimal 23 dB di bawah dialog |
| Ruang studio | kru sangat samar, dengung rendah dibuang. Tidak ada suara gang di sini |
| Jeda canggung atau semua orang diam | suasana ikut mati, supaya sepinya terasa lucu |
| Gerakan yang terlihat | diberi suara kecil: gesekan baju, kursi berderit, pena menulis |

- Naskah menang. Kalau naskah menulis adegannya hening, jangan ditambah suara.
- Cari dulu di `bahan/suara`. Kalau tidak ada yang pas, buat di ElevenLabs dan simpan di `bahan/suara/9-buatan-elevenlabs`.
- Suasana di bawah dialog minimal 23 dB lebih pelan dari suara tokoh. Di adegan ramai tanpa dialog, sekitar 8 dB lebih pelan.
- Jangan memakai suasana yang berdengung rendah (mesin motor, AC, wajan) di bawah dialog. Buang nada di bawah 160 Hz, dan di pembuka cukup kicau burung.
- Keras suasana harus rata. Naik turun cepat di sela kata terdengar seperti noise.
- Dua tokoh tidak bicara bersamaan. Beri jarak minimal 0,03 detik, termasuk saat dialognya memotong kalimat orang lain.
- Rekaman dialog tidak boleh disambung di tengah kata atau diubah lajunya.
- Setelah ditambah, transkripsikan campuran akhirnya. Kalau dialog jadi tidak jelas, suasananya yang diturunkan.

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
