# Arahan untuk Codex dan Claude

Repo ini berisi kode dan panduan untuk membuat film animasi 2D. Gambar tokoh, latar, rekaman suara, video, naskah dan daftar suara **tidak ada di sini**. Semuanya hanya ada di komputer pemilik film, di `D:\Animasi 2D`. Kalau bekerja di komputer itu, `AGENTS.md` di folder utamanya yang berlaku.

Jawab pemilik film dengan bahasa Indonesia yang sederhana, satu langkah kecil setiap kali.

## Baca dulu, urut

1. [Film/ALUR-KERJA.md](Film/ALUR-KERJA.md): seluruh alur dari naskah sampai film lengkap, dengan perintah dan folder tiap tahap.
2. [.agents/skills/animasi-2d-film/SKILL.md](.agents/skills/animasi-2d-film/SKILL.md): aturan wajib dan pemeriksaan sebelum mengirim.
3. [Film/CARA-KERJA.md](Film/CARA-KERJA.md): penjelasan lengkap dan semua hal yang pernah harus direvisi.
4. [Film/PROMPT-CODEX.md](Film/PROMPT-CODEX.md): satu prompt siap tempel, dari naskah sampai film lengkap.

## Urutan membuat film

1. Naskah dari pemilik film. Jangan mengarang atau mengubah dialognya.
2. Suara dialog, lalu gambar, lalu susun adegan.
3. Kirim storyboard bernomor di chat: `node Film/mesin/storyboard.mjs Film/episode/<episode>/menit-N.mjs`. **Tunggu jawaban.**
4. Kirim contoh 480p. **Tunggu jawaban.**
5. Render 1080p dan gabungkan scene: `node Film/editor/gabung.mjs <episode> 1 2 3`.
6. Ratakan suara: `python Film/mesin/ratakan_film.py <episode>`.
7. Pasang pembuka dan penutup: `node Film/editor/lengkap.mjs <episode>`.

## Yang tidak boleh dilanggar

- Setiap video selalu punya storyboard yang dilihat pemilik film lebih dulu, termasuk revisi gambar, Short dan klip lain. Jangan membuat video apa pun sebelum storyboardnya disetujui.
- Pembuka dan penutup selalu sama untuk semua film. Jangan membuat yang baru.
- Dialog selalu paling keras dan sama kerasnya di seluruh film. Suasana dan bunyi gerak tetap ada, tetapi lebih pelan.
- Tokoh yang pindah tempat benar-benar melangkah. Leher, tangan dan benda yang dipegang diperiksa dari dekat.
- Tidak ada layar hitam di antara bagian, dan tidak ada gambar yang berbayang.
- Scene yang sudah disetujui tidak diubah tanpa permintaan.
- Satu render pada satu waktu. Berkas lama di `Film/mesin`, `Film/editor` dan `Film/pembuka-penutup` dipakai semua film, jadi tanya dulu sebelum mengubahnya.
- Film jadi, gambar dan rekaman tidak dihapus. Yang dibuang hanya video revisi.
- Jangan mengunggah gambar tokoh, rekaman, video, naskah, daftar suara, judul film yang belum terbit, kata sandi atau kunci API ke repo ini.

**Tangan tokoh, semua film:** tidak pernah dibengkokkan. Pose tangan hanya berganti saat seluruh gambarnya berganti; lengan yang harus terangkat berputar utuh di bahu. `node Film/mesin/periksa-tangan.mjs <menit-N.mjs>` wajib BAIK sebelum contoh 480p. Rinciannya di `.agents/skills/video-long-2d/SKILL.md`. Cara gerak ini sudah disetujui pemilik film, pakai sejak storyboard. Berlaku untuk **semua gerak**, bukan cuma tangan: berjalan, menoleh, duduk, berdiri, mengambil benda.
