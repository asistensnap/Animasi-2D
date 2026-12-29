#!/bin/bash
# Mengunci satu scene sesudah pemilik film bilang "lock": salinan utuh semua yang dipakai scene itu, lalu sidik jarinya.
#   bash Film/mesin/kunci-scene.sh <folder episode> <N> <video 480p yang disetujui> [klip di aset/video yang dipakai ...]
# Scene yang sudah pernah dikunci tidak ditimpa. Yang disalin: semua .mjs dan .py film itu, aset, rekaman, campuran suara, dan mesin gambarnya.
cd "$(dirname "$0")/../.." || exit 1; E=Film/episode/$1; N=$2; V=$3; K=$E/kunci/scene-$N; [ -f "$V" ] && [ -f "$E/menit-$N.mjs" ] || { echo "cara: bash Film/mesin/kunci-scene.sh <folder episode> <N> <video 480p yang disetujui> [klip ...]"; exit 2; }
[ -d "$K" ] && { echo "scene $N sudah dikunci di $K, tidak ditimpa"; exit 3; }
shift 3; mkdir -p "$K"/{aset/video,mesin/rig,suara,rekaman}; cp "$V" "$K/Scene-$N-480p-DIKUNCI.mp4"; cp "$E"/*.mjs "$E"/*.py "$K/" 2>/dev/null
for f in "$E"/aset/*; do [ "$(basename "$f")" = video ] || [ ! -e "$f" ] || cp -r "$f" "$K/aset/"; done; for v in "$@"; do cp -r "$E/aset/video/$v" "$K/aset/video/" || exit 4; done
cp "$E/menit-$N/suara/campuran-menit-$N.wav" "$K/suara/" || exit 5; cp "$E"/suara/dialog/* "$K/rekaman/" 2>/dev/null; cp Film/mesin/*.mjs "$K/mesin/"; cp Film/mesin/rig/*.mjs "$K/mesin/rig/"
cd "$K" && find . -type f ! -name SIDIK.txt -print0 | xargs -0 -P 3 -n 200 md5sum > SIDIK.txt; echo "scene $N dikunci: $(wc -l < SIDIK.txt) berkas, $(du -sh . | cut -f1)"
