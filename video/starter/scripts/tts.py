import sys, pathlib, soundfile as sf, numpy as np
from kokoro import KPipeline

# usage: python scripts/tts.py vo.tsv [voice] [speed]   vo.tsv lines: <scene id>\t<text sent to the voice>
src, voice, speed = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else "af_heart"), float(sys.argv[3]) if len(sys.argv) > 3 else 0.95
pipe = KPipeline(lang_code=voice[0])
out = pathlib.Path("public/vo"); out.mkdir(parents=True, exist_ok=True)
for line in pathlib.Path(src).read_text().splitlines():
    if not line.strip() or "\t" not in line:
        continue
    sid, text = line.split("\t", 1)
    audio = np.concatenate([a for _, _, a in pipe(text, voice=voice, speed=speed)])
    sf.write(out / f"{sid}.wav", audio, 24000)
    (out / f"{sid}.txt").write_text(text + "\n")
    print(f"{sid}\t{len(audio) / 24000:.2f}s\t{text}")
