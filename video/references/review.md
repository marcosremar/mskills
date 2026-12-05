# Review: the studio checklist

Run at each gate on what exists (script, stills, animatic, MP4). Look at the frames; a successful render proves nothing. Report each item as pass, fail (with the fix) or not checked.

## Scorecard

Score 1–10 on the three Motion Awards criteria: **craftsmanship**, **clarity of message**, **creativeness** (motionawards.com/faq; a nominee needs 7.0). Then the D&AD questions in order: is the idea inspiring, is it brilliantly executed, does the medium elevate the idea (D&AD Entry Kit 2026). Vimeo Staff Pick asks for concept, craft, execution and originality; polish alone is not enough. **Below 7 on any criterion: fix before showing the user.**

## Script gate

- [ ] One sentence the viewer repeats; one protagonist; a fall before the rise; the turn at 65–75 %.
- [ ] Concrete moments, not abstractions; no feature list.
- [ ] Read aloud, it fits the word budget (2.3 words/s minus pauses).
- [ ] Every claim is true today, with its condition; no hype words (FTC 2023).
- [ ] The film can be told without the brand name.

## Stills (sample at every cut and every ~0.5 s)

```bash
npx remotion render <Id> out/review --frames=0,15,30,... --image-format=png --sequence
ffmpeg -i out/review/element-%03d.png -filter_complex tile=4x3 -frames:v 1 sheet.png   # contact sheet
```

- [ ] Text inside title-safe (90 %); in 9:16 nothing important in the bottom ~250 px or right edge.
- [ ] Text contrast ≥ 4.5:1 (3:1 for large text); type ≥ 28 px at 1080p; no hairlines.
- [ ] One focal point per frame; ≥ 40 % negative space; one accent colour; ≤ 2 typefaces.
- [ ] Brand: exact name spelling, colours, fonts, logo clear space, URL right.
- [ ] Spelling in every language on screen (read every text frame; OCR if available).
- [ ] No generated-image artifacts (hands, garbled text, warping, faces drifting between shots).
- [ ] First 3–5 s: a hook, ≥ 2 shots, brand by 5 s, makes sense muted (Google ABCD).
- [ ] Every scene has a moving element or camera push; nothing fully frozen except the deliberate hold.

## Motion (step through frames around each move)

- [ ] No linear moves (except drift); entrances decelerate, exits accelerate; one easing family.
- [ ] Staggers overlap; nothing enters all at once; the important element lands last.
- [ ] Landed text holds ≥ 1 s + 0.3 s per word.
- [ ] No flicker (grain re-seeded on purpose only); no font fallback.

## MP4

```bash
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate,color_space -of compact out.mp4
ffmpeg -i out.mp4 -vf blackdetect=d=0.3,freezedetect=n=0.003:d=2 -an -f null - 2>&1 | grep -E "black_|freeze_"
ffmpeg -i out.mp4 -af ebur128=peak=true -f null - 2>&1 | tail -12
```

- [ ] Size, fps, codec, bt709, duration as briefed.
- [ ] No unintended black or frozen frames (the end hold is intended).
- [ ] Loudness −14 LUFS integrated (±1), true peak ≤ −1 dBTP.
- [ ] VO transcribed (whisper) and diffed against the script; VO not buried under music.
- [ ] A/V sync within ±1 frame on hits; cuts on the bars.
- [ ] End card holds ≥ 2 s with CTA and URL.
- [ ] Captions present on VO, synced, readable.
- [ ] Emotional arc: energy (motion, loudness, cut rate) rises to a peak near the turn or reveal and resolves at the end.

## Credits

- [ ] `credits.md` lists every track, voice, font, image and clip with source and licence; Remotion licence status noted.
