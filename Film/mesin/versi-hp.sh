#!/bin/bash
# Film lengkap -> dua berkas kecil (480p, masing-masing di bawah 30 MB) supaya bisa dikirim lewat chat dan dibuka di HP.
#   bash Film/mesin/versi-hp.sh <folder episode> <detik potong>     detik potong = awal scene tengah (lihat periksa_film_lengkap.py)
# Jalankan di latar, sesudah giliran Render kosong. Film 18 menit sekitar 17 menit. SAMPAI=20 hanya mencoba 20 detik pertama tiap bagian.
cd "$(dirname "$0")/../.." || exit 1; E=Film/episode/$1; P=$2; F=$(ls "$E"/hasil/*LENGKAP.mp4 | head -1); [ -n "$P" ] && [ -f "$F" ] || { echo "cara: bash Film/mesin/versi-hp.sh <folder episode> <detik potong>"; exit 2; }
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$F"); O=${KELUAR:-$E/hasil/untuk-HP}; mkdir -p "$O"; N=$(basename "$F" -LENGKAP.mp4)
buat(){ L=$(awk "BEGIN{print $3-$2}"); B=$(awk "BEGIN{b=int(27.5*8192/$L-100);print (b>900)?900:b}"); nice -n 5 ffmpeg -v error -nostdin -y -ss "$2" -i "$F" -t "${SAMPAI:-$L}" -vf "fps=30,scale=854:480:flags=lanczos" -c:v libx264 -preset medium -tune animation -b:v "${B}k" -maxrate "$((B*2))k" -bufsize "$((B*4))k" -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart "$O/$N-HP-bagian-$1.mp4" && ls -la "$O/$N-HP-bagian-$1.mp4"; }
buat 1 0 "$P"; buat 2 "$P" "$D"
