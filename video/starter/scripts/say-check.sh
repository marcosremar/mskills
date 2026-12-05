#!/bin/sh
set -eu
if [ $# -lt 2 ]; then
  echo "usage: sh scripts/say-check.sh <brand term> <spoken form 1> [spoken form 2] ..."
  echo "env: KOKORO_PY (python with kokoro, default python3), KOKORO_VOICE (default af_heart), WHISPER_MODEL"
  exit 2
fi
term="$1"; shift
py="${KOKORO_PY:-python3}"
voice="${KOKORO_VOICE:-af_heart}"
model="${WHISPER_MODEL:-$HOME/.cache/parle/cloud-voice/models/ggml-large-v3-turbo-q8_0.bin}"
dir="$(mktemp -d)"
engine=say
if "$py" -c "import kokoro, soundfile" 2>/dev/null; then engine=kokoro; fi
echo "term: $term  (tts: $engine, whisper: $(basename "$model"))"
i=0
for form in "$@"; do
  i=$((i + 1))
  line="Welcome to $form, live captions for your event."
  if [ "$engine" = kokoro ]; then
    "$py" -c "
import sys, numpy as np, soundfile as sf
from kokoro import KPipeline
audio = [a for _, _, a in KPipeline(lang_code='a', repo_id='hexgrad/Kokoro-82M')(sys.argv[1], voice=sys.argv[2])]
sf.write(sys.argv[3], np.concatenate(audio), 24000)
" "$line" "$voice" "$dir/$i.wav" 2>/dev/null
  else
    say -o "$dir/$i.aiff" "$line" && ffmpeg -loglevel error -y -i "$dir/$i.aiff" "$dir/$i.wav"
  fi
  ffmpeg -loglevel error -y -i "$dir/$i.wav" -ar 16000 -ac 1 "$dir/$i.16k.wav"
  heard=$(whisper-cli -m "$model" -f "$dir/$i.16k.wav" -l en -np -nt 2>/dev/null | tr -s ' \n' ' ' | sed 's/^ //')
  printf '%-22s -> %s\n' "\"$form\"" "$heard"
done
rm -rf "$dir"
echo "pick the form heard as the words you want (e.g. \"you cast me\"); Whisper cannot spell an unknown brand, so this checks the sound, not the spelling"
