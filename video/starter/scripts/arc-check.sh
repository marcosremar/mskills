#!/bin/sh
set -eu
if [ $# -ne 3 ]; then
  echo "usage: sh scripts/arc-check.sh <music_stem.wav> <turn_start_s> <turn_end_s>"
  echo "stem: npx remotion render <Id> out/music.wav --codec=wav --props='{\"music\":\"music.wav\",\"stems\":\"music\"}'"
  exit 2
fi
f="$1"; t0="$2"; t1="$3"
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
mean() { ffmpeg -nostats -ss "$1" -t "$2" -i "$f" -af volumedetect -f null - 2>&1 | sed -n 's/.*mean_volume: \([-0-9.]*\) dB/\1/p'; }
setup=$(mean 0 "$(echo "$dur*0.4" | bc -l)")
turn=$(mean "$t0" "$(echo "$t1-$t0" | bc -l)")
awk -v s="$setup" -v t="$turn" -v t0="$t0" -v t1="$t1" 'BEGIN {
  printf "music stem: setup (first 40 pct) %.1f dB, turn %s-%s s %.1f dB, lift %.1f dB (need 4 or more)\n", s, t0, t1, t, t - s
  if (t - s >= 4) print "ok"; else { print "FAIL the turn is not 4 dB above the setup; raise music on the turn scene or lower it in the setup"; exit 1 }
}'
