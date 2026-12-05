#!/bin/sh
set -eu
if [ $# -lt 1 ]; then echo "usage: sh scripts/edge-check.sh <video.mp4> [out_dir]"; exit 2; fi
f="$1"
dir="${2:-out/edge-$(basename "$f" .mp4)}"
here="$(cd "$(dirname "$0")" && pwd)"
rm -rf "$dir" && mkdir -p "$dir"
fps=$(ffprobe -v error -select_streams v -show_entries stream=r_frame_rate -of csv=p=0 "$f" | awk -F/ '{printf "%d", $1 / ($2 ? $2 : 1) + 0.5}')
step=$((fps * 2))
ffmpeg -nostats -i "$f" -vf "select='gt(scene\,0.3)+not(mod(n\,$step))',showinfo" -fps_mode vfr "$dir/f%04d.png" 2>&1 |
  sed -n 's/.*pts_time:\([0-9.]*\).*/\1/p' > "$dir/times.txt"
n=$(ls "$dir"/f*.png | wc -l | tr -d ' ')
size=$(ffprobe -v error -select_streams v -show_entries stream=width,height -of csv=p=0:s=x "$f")
w=${size%x*}; h=${size#*x}
echo "$n frames (scene changes + every 2 s), ${w}x${h}, margin 1.5 %"
if [ "${EDGE_OCR:-}" != "vision" ] && command -v tesseract >/dev/null; then
  engine=tesseract
  for img in "$dir"/f*.png; do
    tesseract "$img" - tsv 2>/dev/null | awk -F'\t' -v img="$(basename "$img")" 'NR>1 && $1==5 && $11>=60 {print img "\t" $7 "\t" $8 "\t" $9 "\t" $10 "\t" $12}'
  done > "$dir/words.tsv"
else
  engine=vision
  swift "$here/ocr-vision.swift" "$dir"/f*.png > "$dir/words.tsv"
fi
echo "ocr: $engine"
awk -F'\t' -v w="$w" -v h="$h" -v times="$dir/times.txt" '
  BEGIN { i = 0; while ((getline t < times) > 0) { i++; at[sprintf("f%04d.png", i)] = t }
          top = 360 * h / 1920; bot = 1420 * h / 1920; right = w - 120 * w / 1080; minh = 0.0125 * (h > w ? h * 1080 / 1920 : h) }
  { word = $6; gsub(/[^[:alnum:]]/, "", word); if (length(word) < 2 || $5 > 0.15 * h) next
    mx = 0.015 * w; my = 0.015 * h
    if ($2 < mx || $3 < my || $2 + $4 > w - mx || $3 + $5 > h - my) {
      bad++; printf "EDGE %s t=%.2fs \"%s\" box x=%d y=%d w=%d h=%d\n", $1, at[$1], $6, $2, $3, $4, $5 }
    else if (h > w && ($3 < top || $3 + $5 > bot || $2 + $4 > right)) {
      safe++; printf "SAFE %s t=%.2fs \"%s\" y=%d-%d x-end=%d (9:16 zone y %d-%d, x < %d)\n", $1, at[$1], $6, $3, $3 + $5, $2 + $4, top, bot, right }
    if ($5 < minh && length(word) > 2) { small++; if (small < 6) printf "SMALL %s t=%.2fs \"%s\" box height %d px: likely under 28 px type\n", $1, at[$1], $6, $5 } }
  END { if (bad) printf "FAIL %d word boxes touch the outer 1.5 pct; open the frames to judge clipped text\n", bad
        if (safe) printf "FAIL %d word boxes outside the 9:16 safe zone; a known breach is never graded below P1\n", safe
        if (small) printf "WARN %d word boxes look smaller than 28 px type\n", small
        if (bad || safe) exit 1; print "ok" }
' "$dir/words.tsv"
