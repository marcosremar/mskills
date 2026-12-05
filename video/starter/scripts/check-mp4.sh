#!/bin/sh
set -eu
f="$1"
echo "== stream"
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate,color_space -of compact "$f"
echo "== black / frozen (the end hold is expected)"
ffmpeg -nostats -i "$f" -vf "blackdetect=d=0.3,freezedetect=n=0.003:d=2" -an -f null - 2>&1 | grep -E "black_start|freeze_start|freeze_duration" || echo "none"
echo "== hook: something moves in every second of the first 2 s"
ffmpeg -nostats -t 2 -i "$f" -vf "freezedetect=n=0.003:d=1" -an -f null - 2>&1 | grep -E "freeze_start" && echo "FAIL a full second with nothing moving in the opening" || echo "ok"
echo "== loudness (target -14 LUFS integrated, true peak <= -1 dBTP)"
if ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$f" | grep -q .; then
  ffmpeg -nostats -i "$f" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" | tail -2
else
  echo "no audio track"
fi
