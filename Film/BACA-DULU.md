# Mesin Film Anime: Adit, Nara dan Bu Yati

Tulis cerita di `naskah.txt`, lalu mesin ini yang mengatur gambar, gerak bibir, ekspresi, potongan gambar, efek suara, musik dan subtitle. Semua berjalan di komputer sendiri, tanpa internet dan tanpa kredit.

## Urutan kerja

Klik dua kali tombol di folder `Film`, sesuai nomornya.

1. **1-Episode-Baru.cmd** membuat folder episode dan membuka naskahnya di Notepad. Ganti ceritanya, lalu simpan.
2. **2-Cek-Film.cmd** membuat papan cerita, satu gambar untuk tiap bidikan. Hanya beberapa detik.
3. **3-Coba-Film.cmd** membuat video kecil 960 x 540 untuk menilai cerita.
4. **4-Buat-Film.cmd** membuat video penuh 1920 x 1080, 60 bingkai per detik.

Tombol 2, 3 dan 4 selalu memakai episode yang naskahnya **terakhir disimpan**. Hasilnya ada di folder `hasil` milik episode itu. Video penuh yang lama tidak ditimpa, namanya diberi tambahan `-lama-` dan tanggal.

Lama kerja di komputer ini, untuk film 46 detik: coba 47 detik, penuh sekitar 2 menit.

## Mengedit film yang sudah jadi

Klik dua kali **BUKA-EDITOR.cmd** di folder `Film`. Tampilannya seperti CapCut: gambar di atas, garis waktu di bawah.

- Potong, geser, pendekkan, percepat dan zoom gambar. Suara dan teks ikut bergeser.
- Ganti transisi, subtitle, kartu nama, letak logo, dan keras tiap suara.
- Tambah suara dari perpustakaan, atau video, foto dan suara dari PC.
- Tulis **Catatan** di detik yang mau direvisi. Claude dan Codex bisa membacanya langsung.
- **Ekspor video** menyimpan hasilnya di folder `hasil` episode dengan tambahan nama `-edit`. Pilihannya 1080p, 2K, dan ukuran ringan.

Semua editan tersimpan sendiri dan film aslinya tidak berubah.

## Contoh naskah

```
JUDUL: Tiang Listrik
LOKASI: gang
(datang NARA)

NARA [curiga]: Tadi kamu motret apa?
(reaksi ADIT kaget)
ADIT [panik]: Bukan, anu... tiang listrik!
(hening NARA datar 1.3)
```

Kalau ada yang salah ketik, mesin menyebut nomor barisnya dan pilihan yang benar.

## Pilihan yang tersedia

| Bagian | Pilihan |
| --- | --- |
| Tokoh | ADIT, NARA, BU YATI |
| LOKASI | gang, kantin, pantai, atap. Tambahkan `, malam` untuk malam |
| Emosi dasar | biasa, senang, manis, curiga, sindir, sebal, marah, kaget, panik, gugup, malu, ngakak, sedih, bangga, datar |
| Emosi anime lucu | imut, ngambek, ngantuk, bengong |
| Emosi anime sedih | nangis, terharu, putusasa |
| Emosi anime kocak | syok, pusing, ngamuk, licik, malas |
| Emosi anime seru | berbinar, cinta, semangat, takut |
| Gambar (boleh dikosongkan) | dekat, wajah, berdua, lebar. Contoh: `NARA [marah, wajah]: Ih!` |
| GAYA | dhot, riplay, campur |
| SUBTITLE dan MUSIK | ya, tidak |
| CHANNEL | nama yang tampil di kanan atas. Kosongkan kalau tidak perlu |

Lihat semua ekspresi di `lembar-ekspresi.jpg`. Latar anime (api, hati, petir, kilau) muncul di gambar `wajah`, misalnya `ADIT [semangat, wajah]: Ayo!`

| Arahan | Artinya |
| --- | --- |
| `(datang NARA)` | Nara berjalan masuk |
| `(pergi NARA)` | Nara tidak ada lagi di adegan |
| `(reaksi ADIT kaget 0.8)` | wajah Adit saja, 0,8 detik |
| `(hening NARA datar 1.3)` | diam canggung, musik berhenti |
| `(lebar 2)` | gambar jauh, 2 detik |
| `(sisipan tiang 1.5)` | gambar benda: tiang, foto, langit |
| `(pegang ADIT kamera)` | memegang kamera, foto atau kado |
| `(lepas ADIT)` | tangan kosong lagi |
| `(teks Keesokan harinya)` | layar hitam dengan tulisan |

## Memasukkan suara

Tanpa rekaman pun film tetap jadi, bibirnya bergerak dan subtitlenya muncul. Hanya dialognya yang belum bersuara.

1. Jalankan **2-Cek-Film.cmd**. Buka `hasil\daftar-rekaman.txt` untuk melihat suara yang belum ada.
2. Simpan rekaman ke folder `suara` milik episode dengan nama `01.wav`, `02.wav` dan seterusnya. Boleh juga mp3, m4a atau ogg.
3. Satu file untuk satu dialog. Jalankan cek lagi.

Kalau menambah atau menghapus dialog di tengah, nomor sesudahnya ikut bergeser.

Musik bawaan dibuat oleh mesin sendiri. Untuk memakai musik lain, simpan sebagai `musik.mp3` di folder episode. Pastikan boleh dipakai di YouTube.

Suara dari paket gratis ElevenLabs tidak boleh dipakai untuk video yang menghasilkan uang. Periksa paket yang dipakai sebelum monetisasi.

## Film dengan gambar anime (cara baru)

Rig `mesin/rig/boneka.mjs` menggerakkan tokoh bergambar anime. `mesin/sunting.mjs` mengatur kamera, transisi dan garis cepat. Urutan kerja dan daftar periksanya ada di [CARA-KERJA.md](CARA-KERJA.md).

Gambar tokoh, latar anime, naskah film dan rekaman suara tidak disertakan di repo ini.

## Batas saat ini

- Tokoh baru tiga, dengan satu baju masing-masing. Bu Yati belum punya rekaman suara.
- Gambar Bu Yati di mesin masih buatan kode. Gambar dari Google Flow belum dipasang.
- Tokoh menghadap depan dan serong. Belum ada tampak samping atau belakang.
- Belum bisa saling menyentuh, duduk atau berlari.
- Lokasi baru ada empat.

## Untuk pengembang

`node Film/mesin/uji.mjs` memeriksa naskah, bidikan dan bibir. Tambahkan nama episode untuk memeriksa MP4.
