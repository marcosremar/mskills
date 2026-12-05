#!/bin/sh
# usage: sh scripts/master.sh out/raw.mp4 out/final.mp4  — two-pass loudnorm to -14 LUFS, then a -2 dB limiter for sharp effects (AAC overshoots ~0.5 dB), video copied
set -e
in="$1"; out="$2"
m=$(ffmpeg -nostats -i "$in" -af loudnorm=I=-14:TP=-2:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
v() { echo "$m" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
if [ "$(v input_i)" = "-inf" ] || [ -z "$(v input_i)" ]; then
  echo "no audio level to normalise (silent or no track): video copied, audio as is"
  ffmpeg -loglevel error -y -i "$in" -c copy -movflags +faststart "$out"; exit 0
fi
ffmpeg -loglevel error -y -i "$in" -c:v copy \
  -af "loudnorm=I=-14:TP=-2:LRA=11:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset):linear=true,aresample=48000,alimiter=limit=0.79:attack=1:release=50:level=false" \
  -c:a aac -b:a 192k -movflags +faststart "$out"
ffmpeg -nostats -i "$out" -af ebur128=peak=true -f null - 2>&1 | grep -E '^ +(I|Peak):'
