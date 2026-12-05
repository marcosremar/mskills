#!/bin/sh
# usage: sh scripts/deliver.sh out/raw.mp4 out/final.mp4 [--loop]  — masters, runs the checks, and writes the final only when every FAIL is waived in REVIEW.md
set -u
raw=$1; final=$2; loop=${3:-}
here="$(cd "$(dirname "$0")" && pwd)"
tmp="${final%.mp4}.candidate.mp4"
sh "$here/master.sh" "$raw" "$tmp" || exit 1
log="${final%.mp4}.checks.txt"
{ sh "$here/check-mp4.sh" "$tmp" $loop; sh "$here/edge-check.sh" "$tmp"
  [ -f out/vo.wav ] && [ -f out/music.wav ] && sh "$here/duck-check.sh" out/vo.wav out/music.wav
  [ -z "$loop" ] && [ ! -f out/vo.wav ] && echo "WARN no out/vo.wav stem: render the vo and music stems so duck-check runs"
  [ -n "$loop" ] || ffmpeg -nostats -i "$tmp" -af volumedetect -vn -f null - 2>&1 | awk '/max_volume/{if ($5 < -40) print "FAIL the audio is silent (max " $5 " dB): no VO or music reached the mix"}'
} > "$log" 2>&1
unwaived=0
grep '^FAIL' "$log" | while IFS= read -r line; do
  key=$(printf '%s' "$line" | sed 's/^FAIL //' | cut -c1-40)
  if [ -f REVIEW.md ] && grep '^WAIVE:' REVIEW.md | sed 's/^WAIVE: *//; s/ — .*//' | cut -c1-40 | grep -qF -- "$key"; then echo "waived: $line"; else echo "BLOCKED: $line"; fi
done | tee "$log.verdict"
if grep -q '^BLOCKED' "$log.verdict"; then
  echo "not delivered: fix it, or add 'WAIVE: <the FAIL text> — <reason>' to REVIEW.md. Candidate kept at $tmp, checks in $log"
  exit 1
fi
mv "$tmp" "$final" && echo "delivered $final"
