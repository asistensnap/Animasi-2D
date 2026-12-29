#!/bin/bash
# Semua scene yang sudah dikunci -> film 1080p lengkap, satu perintah. Dijalankan SEKALI di akhir, di latar, dari D:\Animasi 2D.
#   bash Film/mesin/film-1080p.sh <folder episode> <jumlah scene>
# Boleh dijalankan lagi kalau terputus (PC mati, aplikasi ditutup): yang sudah selesai dilewati, tandanya di folder kerja K.
# Urutannya: gambar 1080p tiap scene, susun, cocokkan suara dengan yang dikunci, gabung (larut 1 detik), ratakan suara, pasang pembuka dan penutup.
# Sesudahnya jalankan Film/mesin/periksa_film_lengkap.py. Lama di komputer ini: film 18 menit sekitar 8 jam.
cd "$(dirname "$0")/../.." || exit 1; F=$1; N=$2; [ -n "$N" ] && [ -d "Film/episode/$F" ] || { echo "cara: bash Film/mesin/film-1080p.sh <folder episode> <jumlah scene>"; exit 2; }
A=$(pwd -W 2>/dev/null || pwd); E=Film/episode/$F; K=${K:-.runtime/kerja/1080p-${F// /-}}; B=Film/PAPAN-KERJA.md; PY="$A/.runtime/kata/Scripts/python.exe"; T="${SIAPA:-Claude}: 1080p $F"; mkdir -p "$K" "$E/hasil" "$A/.runtime/tmp"; export TEMP="$A/.runtime/tmp" TMP="$A/.runtime/tmp" PYTHONUTF8=1
for n in $(seq 1 $N); do [ -d "$E/kunci/scene-$n" ] || { echo "scene $n belum dikunci"; exit 3; }; done
grep -q '^| Render | kosong |' $B || { echo "GILIRAN RENDER DIPAKAI: $(grep '^| Render | ' $B)"; exit 4; }
sed -i "s/^| Render | kosong |/| Render | $T |/" $B; trap 'sed -i "s/^| Render | $T |/| Render | kosong |/" $B' EXIT
langkah(){ t=$1; shift; [ -f "$K/$t" ] && return; echo "$(date +%H:%M) $t"; nice -n 5 "$@" </dev/null > "$K/$t.txt" 2>&1 && touch "$K/$t" || { echo "GAGAL $t"; tail -8 "$K/$t.txt"; exit 5; }; tail -1 "$K/$t.txt" | cut -c1-200; }
for n in $(seq 1 $N); do langkah selesai-$n node "$E/menit-$n.mjs" lukisan; langkah susun-$n node "$E/menit-$n.mjs" susun --proyek; langkah suara-$n "$PY" Film/mesin/banding_suara_kunci.py "$E" $n; done
[ -f "$K/salin-1" ] || { [ -d "$E/menit-1/editor" ] && mkdir -p "$E/editor" && cp -r "$E/menit-1/editor/." "$E/editor/"; touch "$K/salin-1"; } # gabung.mjs membaca scene 1 dari editor/ di folder film
G=1; for n in $(seq 2 $N); do G="$G $n:lebur"; done
langkah gabung node Film/editor/gabung.mjs "$F" $G; langkah ratakan "$PY" Film/mesin/ratakan_film.py "$F"; langkah lengkap node Film/editor/lengkap.mjs "$F"
echo "$(date +%H:%M) selesai"; ls -la "$E/hasil" | grep mp4
