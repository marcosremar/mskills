#!/bin/sh
# usage: sh scripts/duck-check.sh out/vo.wav out/music.wav [min dB]  — speech level vs music level, from the stems
vo=$1; mu=$2; min=${3:-10}
lvl() { ffmpeg -nostats -i "$1" $2 -af "${3}ebur128" -f null - 2>&1 | awk '/I:/{v=$2} END{print v}'; }
v=$(lvl "$vo" "" "silenceremove=stop_periods=-1:stop_threshold=-45dB,")
m=$(lvl "$mu" "" "")
awk -v v="$v" -v m="$m" -v min="$min" 'BEGIN{d=v-m; printf "speech %.1f LUFS, music %.1f LUFS, gap %.1f dB (need >= %s)\n", v, m, d, min; if (d < min) {print "FAIL music too close to the voice"; exit 1} print "ok"}'
