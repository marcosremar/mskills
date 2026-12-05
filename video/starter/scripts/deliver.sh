#!/bin/sh
# usage: sh scripts/deliver.sh out/raw.mp4 out/final.mp4 [--loop]  — masters, runs the checks, and writes the final only when every FAIL is waived in REVIEW.md
set -u
raw=$1; final=$2; loop=${3:-}
here="$(cd "$(dirname "$0")" && pwd)"
tmp="${final%.mp4}.candidate.mp4"
sh "$here/master.sh" "$raw" "$tmp" || exit 1
log="${final%.mp4}.checks.txt"
{ sh "$here/check-mp4.sh" "$tmp" $loop; sh "$here/edge-check.sh" "$tmp"; } > "$log" 2>&1
unwaived=0
grep '^FAIL' "$log" | while IFS= read -r line; do
  key=$(printf '%s' "$line" | sed 's/^FAIL //' | cut -c1-40)
  if [ -f REVIEW.md ] && grep '^WAIVE:' REVIEW.md | grep -qF "$key"; then echo "waived: $line"; else echo "BLOCKED: $line"; fi
done | tee "$log.verdict"
if grep -q '^BLOCKED' "$log.verdict"; then
  echo "not delivered: fix it, or add 'WAIVE: <the FAIL text> — <reason>' to REVIEW.md. Candidate kept at $tmp, checks in $log"
  exit 1
fi
mv "$tmp" "$final" && echo "delivered $final"
