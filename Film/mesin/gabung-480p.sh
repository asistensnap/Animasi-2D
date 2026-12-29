#!/bin/bash
# Menyambung scene 1 sampai N yang sudah dikunci jadi satu video 480p (larut 1 detik, logo tidak berkedip).
#   bash Film/mesin/gabung-480p.sh <folder episode> <N>      hasil: <episode>/contoh/<Nama>-Scene-1-sampai-N-480p.mp4
cd "$(dirname "$0")/../.." || exit 1; A0=$(pwd -W 2>/dev/null || pwd); M=$1; N=$2; E=Film/episode/$M; [ -n "$N" ] && [ -d "$E/kunci/scene-$N" ] || { echo "cara: bash Film/mesin/gabung-480p.sh <folder episode> <N>, semua scene harus sudah dikunci"; exit 2; }
S=${K:-.runtime/kerja/gabung-${M// /-}}; NAMA=${M#[0-9][0-9]-}; H=${KELUAR:-$E/contoh/$NAMA-Scene-1-sampai-$N-480p.mp4}; mkdir -p "$E/contoh" "$S"
V(){ ls -t "$E/kunci/scene-$1/"*480p*.mp4 | head -1; }
for n in $(seq 2 $N); do [ -f "$S/awal-$n.mp4" ] || node Film/mesin/gabung-awal.mjs "$M" $n 78 "$A0/$S/awal-$n.mp4" </dev/null & done; wait
I=(); for n in $(seq 1 $N); do I+=(-i "$(V $n)"); done; for n in $(seq 2 $N); do I+=(-i "$S/awal-$n.mp4"); done
C="format=yuv420p,setsar=1"; F="[0:v]$C[v1];"; T=0; A="0:a"
for n in $(seq 2 $N); do F="$F[$((N+n-2)):v]$C,setpts=PTS-STARTPTS[h$n];[$((n-1)):v]trim=start_frame=78,setpts=PTS-STARTPTS,$C[t$n];[h$n][t$n]concat=n=2:v=1:a=0,fps=60,settb=1/60[v$n];"; done
P=v1; F="${F/\[v1\];/,fps=60,settb=1/60[v1];}"; O=0
for n in $(seq 2 $N); do L=$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 "$(V $((n-1)))"); O=$((O+L-60)); X=$(awk "BEGIN{printf \"%.6f\",$O/60}"); F="$F[$P][v$n]xfade=transition=fade:duration=1:offset=$X[x$n];[$A][$((n-1)):a]acrossfade=d=1:c1=qsin:c2=qsin[y$n];"; P=x$n; A=y$n; done
ffmpeg -v error -nostdin -y "${I[@]}" -filter_complex "${F%;}" -map "[$P]" -map "[$A]" -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -movflags +faststart "$S/gab.mp4" && mv "$S/gab.mp4" "$H"; ffprobe -v error -show_entries stream=codec_name,nb_frames,duration -of csv=p=0 "$H"; echo selesai
