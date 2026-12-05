#!/bin/sh
set -eu
if [ "${1:-}" = "--json" ]; then
  shift
  printf '{'
  sep=""
  for f in "$@"; do
    printf '%s\n  "%s": %s' "$sep" "$(basename "$f" .wav)" "$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")"
    sep=","
  done
  printf '\n}\n'
  exit 0
fi
for f in "$@"; do
  total=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
  log=$(ffmpeg -nostats -i "$f" -af silencedetect=n=-40dB:d=0.25 -f null - 2>&1)
  lead=$(printf '%s\n' "$log" | awk '/silence_start: 0($|\.0)/{f=1} f&&/silence_end/{print $5; exit}')
  tail_start=$(printf '%s\n' "$log" | awk -v t="$total" '/silence_start/{s=$5} /silence_end/{e=$5} END{if (s>e || e>=t-0.05) print s}')
  speech=$(awk -v t="$total" -v l="${lead:-0}" -v s="${tail_start:-$total}" 'BEGIN{printf "%.2f", s-l}')
  gaps=$(printf '%s\n' "$log" | awk -v l="${lead:-0}" -v s="${tail_start:-$total}" '/silence_start/{a=$5} /silence_end/{if (a > l + 0.05 && $5 < s - 0.05 && $5 - a > 0.7) printf " %.1fs@%.1f", $5 - a, a}')
  [ -n "$gaps" ] && echo "WARN $f pause over 0.7 s inside the take:$gaps (split the sentence into its own file or rewrite)"
  txt="${f%.wav}.txt"; wps=""
  [ -f "$txt" ] && wps=$(awk -v s="$speech" '{n+=NF} END{if (s>0 && n>=8) printf "\t%.2f words/s", n/s; else if (s>0) printf "\t%d words: too short to judge words/s, listen instead", n}' "$txt")
  printf '%s\tfile %.2fs\tspeech %ss\tlead %ss%s\n' "$f" "$total" "$speech" "${lead:-0}" "$wps"
done
echo "words/s = words in the line / speech; over 2.9 rushed, under 2.1 slow: rewrite the line, never speed up the audio"
echo "write the durations the film plays: sh scripts/vo-check.sh --json public/vo/*.wav > src/vo.json"
