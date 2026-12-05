#!/bin/sh
set -eu
f="$1"
echo "== stream"
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate,color_space -of compact "$f"
echo "== black / frozen (the end hold is expected)"
ffmpeg -nostats -i "$f" -vf "blackdetect=d=0.3,freezedetect=n=0.003:d=2" -an -f null - 2>&1 | grep -E "black_start|freeze_start|freeze_duration" || echo "none"
echo "== frozen picture over 1.5 s (the final hold excluded)"
dur_v=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
ffmpeg -nostats -i "$f" -vf "freezedetect=n=0.003:d=1.5" -an -f null - 2>&1 | awk -v d="$dur_v" '/freeze_start/{s=$NF} /freeze_duration/{if (s + $NF < d - 0.1) {n++; printf "  frozen %.2f s at %.2f s\n", $NF, s}} END{if (n) {printf "FAIL %d frozen stretches; each shot needs something that moves or changes\n", n} else print "ok"}'
echo "== end hold (>= 2 s completely still; skipped with --loop)"
[ "${2:-}" = "--loop" ] && echo "loop: no end hold" || ffmpeg -nostats -i "$f" -vf "freezedetect=n=0.001:d=0.5" -an -f null - 2>&1 | awk -v d="$dur_v" '/freeze_start/{s=$NF; e=d} /freeze_end/{e=$NF} END{h=(s && e >= d - 0.1) ? d - s : 0; printf "  final hold %.2f s\n", h; if (h < 2) print "FAIL the end hold is under 2 s"; else print "ok"}'
echo "== hook: something moves in every second of the first 2 s"
ffmpeg -nostats -t 2 -i "$f" -vf "freezedetect=n=0.003:d=1" -an -f null - 2>&1 | grep -E "freeze_start" && echo "FAIL a full second with nothing moving in the opening" || echo "ok"
echo "== dip to black at cuts (luma under 40 % of the frames 8 before and after)"
ffprobe -v error -f lavfi -i "movie=$f,scale=160:-1,signalstats" -show_entries frame_tags=lavfi.signalstats.YAVG -of csv=p=0 2>/dev/null |
  awk -F, '{y[NR]=$1} END {n=0; for (i=9;i<=NR-8;i++) { if (y[i] < 0.4*y[i-8] && y[i] < 0.4*y[i+8] && y[i-8] > 20) { n++; if (n<6) printf "  dip at %.2f s\n", (i-1)/30 } } if (n) printf "FAIL %d dipped frames\n", n; else print "ok" }'
echo "== loudness (target -14 LUFS integrated, true peak <= -1 dBTP)"
if ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$f" | grep -q .; then
  ffmpeg -nostats -i "$f" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" | tail -2
else
  echo "no audio track"
fi
if ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$f" | grep -q .; then
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
  echo "== digital silence (< -60 dBFS for 0.2 s, outside the last 1.5 s)"
  ffmpeg -nostats -i "$f" -af silencedetect=n=-60dB:d=0.2 -f null - 2>&1 | grep -o "silence_start: [0-9.]*" |
    awk -v d="$dur" '{ if ($2 < d-1.5) { print "FAIL silence at " $2 " s"; bad=1 } } END { if (!bad) print "ok" }'
  echo "== level per tenth (the arc: the turn should be the loudest outside the end card)"
  for i in 0 1 2 3 4 5 6 7 8 9; do
    s=$(echo "$dur*$i/10" | bc -l); t=$(echo "$dur/10" | bc -l)
    printf "  %4.1f s  " "$s"; ffmpeg -nostats -ss "$s" -t "$t" -i "$f" -vn -af volumedetect -f null - 2>&1 | grep -o "mean_volume: [-0-9.]* dB"
  done
fi
