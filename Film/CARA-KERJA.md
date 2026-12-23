# Cara kerja film anime bergambar

Panduan ini merangkum cara membuat adegan dengan tokoh bergambar (`mesin/rig/boneka.mjs`) dan semua hal yang pernah harus direvisi. Baca sebelum mengerjakan menit baru.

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
| `node ADEGAN buat` | video penuh 1080p 60 fps |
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

**Benda**
- [ ] Benda yang dipegang benar-benar digenggam. Pulpen dan sapu tidak melayang.
- [ ] Benda di pangkuan atau meja tidak menembus badan dan punya bayangan.
- [ ] Benda yang jatuh atau dilepas tetap ada di tempat jatuhnya.

**Pergantian**
- [ ] Periksa bingkai tepat sebelum dan sesudah pose berganti. Tidak ada sisa tangan atau benda.
- [ ] Kalau pose berganti bersamaan dengan potongan gambar, beri angka 1 di kunci pose: `[38.04,'aku',1]`.

**Penyuntingan**
- [ ] Ada tempo cepat, sedang dan lambat. Bidikan panjang diberi zoom pelan.
- [ ] Zoom cepat ke wajah untuk kaget, zoom keluar untuk memperlihatkan kelucuan.
- [ ] Kepala tidak terpotong dan tidak tertutup logo atau subtitle.
- [ ] Transisi tidak dipakai di setiap potongan, supaya tetap terasa.

**Suara**
- [ ] Jeda diisi efek lucu, tetapi tidak menimpa ucapan.
- [ ] Efek jatuh tepat pada gerakannya.
- [ ] Kekerasan suara sekitar -14 LUFS, puncak di bawah -1 dBFS.
- [ ] Suara tiap tokoh selalu sama di semua episode.

**Berkas**
- [ ] Klip dan gambar pembuka memakai sumber HD.
- [ ] Logo PNG tembus pandang, tanpa kotak.
- [ ] Video lama dihapus setelah video baru lolos pemeriksaan.

## Yang terbukti gagal dan gantinya

| Gagal | Pakai ini |
| --- | --- |
| Lengan disambung dari potongan lalu ditekuk | satu gambar badan atas utuh untuk tiap gerak tangan |
| Kaki duduk dibuat dengan menekuk kaki berdiri | gambar badan utuh yang memang duduk |
| Kursi dan kaki digambar terpisah | kursi dan badan bawah dalam satu gambar |
| Benda ditempel di atas tangan | tangan dan benda digambar bersama, atau kepalan digambar ulang di depan benda |
| Leher kepala menimpa leher badan | batas `rahang` di `rangka.json`, di bawahnya hanya leher badan yang tampak |
| Menilai hasil dari video penuh | menilai dari papan gambar dan potongan yang diperbesar |

## Membuat gambar pose baru

1. Minta satu lembar berisi beberapa pose dengan latar polos yang warnanya tidak ada di baju, tanpa kepala, gaya garis dan warna sama dengan lembar tokoh.
2. Pastikan jarak antar gambar cukup dan tidak ada bagian yang terpotong tepi.
3. Potong dengan skrip di `mesin/bahan-gambar/`:
   - `sendi_lengan.py` untuk pose badan atas
   - `badan_utuh.py` untuk badan utuh duduk atau berdiri
   - `kursi_kaki.py` untuk kursi beserta badan bawah
4. Lihat hasil potongan di atas latar adegan sebelum dipakai.

## Penyuntingan

`mesin/sunting.mjs` berisi kamera, kabur gerak, transisi, garis cepat, kilat dan guncangan.

| Tempo | Lama bidikan | Dipakai untuk |
| --- | --- | --- |
| Cepat | di bawah 1 detik | kaget, saling potong, reaksi |
| Sedang | 1 sampai 2,5 detik | percakapan |
| Lambat | di atas 2,5 detik | jeda canggung, memperlihatkan tempat |
