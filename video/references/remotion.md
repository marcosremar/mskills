# Remotion: build and render

Checked against Remotion 4.0.548 (2026-12-05). For any API detail, the official skills win: `remotion-best-practices` routes to `remotion-markup`, `remotion-render`, `remotion-captions` and the rest. Install them with `npx create-video --skills`, `npx remotion skills add` (inside a project) or `npx skills add remotion-dev/skills`. Docs as Markdown: https://www.remotion.dev/llms.txt. MCP: `claude mcp add --transport http remotion https://remotion.dev/mcp`.

## Starter kit (`starter/`)

| File | Holds |
|---|---|
| `src/brand.ts` | colours, fonts, name, URL |
| `src/motion.ts` | easing curves, durations, stagger (the motion language) |
| `src/storyboard.ts` | scene types, `demo` storyboard, `FPS`, `TRANSITION_FRAMES`, `VO_DELAY`, `sceneStarts`, `totalFrames`, `visibleCut`; reads `src/vo.json` |
| `src/scenes.tsx` | `TitleScene`, `PointScene`, `ScreenScene`, `EndScene`, `Caption`; backdrop glow, vignette, grain, camera push, masked word reveal |
| `src/plate.tsx` | `PlateScene`: a still image on a 1920×1080 canvas with an eased camera move, slow drift, per-act grade, vignette, grain and an overlay slot |
| `src/overlays.tsx` | overlay components by name, drawn on the plate's canvas (so they track the camera move); the demo's `subtitle` types words onto the projector screen |
| `src/mix.ts` | `musicAt`, `roomAt`: volume automation from each scene's `music` and `room`, ramps at seams, a swell into the `turn` scene, fade at the end |
| `src/vo.json` | seconds per VO file, `{ "<scene id>": seconds }`, written by `sh scripts/vo-check.sh --json public/vo/*.wav > src/vo.json` |
| `src/Video.tsx` | `TransitionSeries` over the scenes; per-scene VO from `public/vo/<id>.wav` at `voAt`; `music` and `room` files with automation; `stems` |
| `src/seams.tsx` | velocity-matched seams as presentations: `left`/`right`/`up`/`down` (cut the curve), `push` (zoom-through), `pull` (inverse), `cut` |
| `src/Camera.tsx` | camera over a world bigger than the frame: `shots` of `{at, x, y, zoom}`, eased, zoom in log space |
| `src/Root.tsx` | `Landscape`, `Portrait`, `Square` compositions; duration from the scenes via `calculateMetadata` |
| `scripts/check-storyboard.ts` | plan check before pixels: word rate, digits, seams, variety, pacing (run-up shorter than build), turn at 65–75 %; prints the turn window; `--json` prints the cut times |
| `scripts/beats.py` | `fit <track> <s> <out.wav>` (start on a beat, drop whole bars from the middle, audible end within ±0.3 s); `cuts <music> <t…>` and `cuts-from-storyboard <music>` (offset of each cut to the nearest beat, in frames) |
| `scripts/tts.py` | narration from `vo.tsv` (`<scene id>\t<text sent to the voice>`) with Kokoro: `public/vo/<id>.wav` plus `<id>.txt`, the exact text kept |
| `scripts/vo-check.sh` | speech length and lead silence per take; `--json` writes `src/vo.json` |
| `scripts/say-check.sh` | brand pronunciation: each spoken form through Kokoro (or `say`) and Whisper |
| `scripts/check-mp4.sh` | stream, black and frozen frames, opening motion, dips at cuts, loudness, digital silence, level per tenth |
| `scripts/duck-check.sh` | speech level (vo stem, silences removed) against the music stem; fails under 10 dB |
| `scripts/arc-check.sh` | the arc on the music stem: turn window ≥ 4 dB above the first 40 % |
| `scripts/edge-check.sh`, `scripts/ocr-vision.swift` | OCR of frames at each scene change and every 2 s; flags words touching the outer 1.5 % |
| `scripts/master.sh` | two-pass loudnorm to −14 LUFS with a −2 dBTP target, so the AAC file lands under the −1 dBTP limit; video stream copied |
| `public/logo.svg`, `public/screen.png`, `public/grain.png`, `public/plates/demo.jpg` | ucast.me logo, placeholder product screen, grain tile (shifted per frame, cheaper than an SVG filter), placeholder plate (a projector screen in a dark room, made with ffmpeg) |

Scene kinds: `title` (kicker + headline), `point` (headline + keyword chips), `screen` (headline + product image, label), `plate` (still image + camera move + grade + overlay), `end` (logo + CTA + URL). Every scene also takes `vo` (text, the caption unless `caption` is set), `text` (on-screen words in a film without a narrator; counts as content for the pacing check), `enter` (`enter`/`append`/`swap`/`hold`: how the text behaves at this cut; most rows must not be `enter`), `payoff` (on the `turn` scene: the visible action that shows the change, required), `shot` (`wide`/`medium`/`close`/`insert`: the variety check compares it instead of `kind`, so a one-UI demo can still vary its framing), `voAt` (VO start frame inside the scene, default 12), `music` and `room` (0–1, defaults 0.3 and 0.2) and `turn` (one scene: the music swells into it over the 45 frames before it).

A plate: `{ kind: "plate", image: "plates/x.jpg", move: { from: [scale, x%, y%], to: [scale, x%, y%], hold?: 0–1 }, grade?: "neutral" | "cold" | "tense" | "warm", overlay?: "<name in overlays.tsx>" }`. Without `hold` the move is linear (a constant drift); with `hold` it waits that share of the shot, then eases (a reveal: start close on a detail, pull out). Plates are 16:9; Portrait shows only their middle third, so a plate whose subject or overlay is wide needs its own portrait plate. Grade by act (setup `neutral`, fall `cold`, tension `tense`, payoff `warm`), never per shot.

Audio: `--props='{"music":"music.wav","room":"room.wav"}'` (files in `public/`; the room tone loops). VO files are `public/vo/<scene id>.wav` and play only for the ids in `src/vo.json`; captions follow the VO length when it is known. `stems` (`mix`, `music`, `vo`, `room`) renders one layer alone. Add a kind by adding a union member in `storyboard.ts` and a case in `Video.tsx`. The starter is the baseline, not the ceiling: a studio film needs scenes built for its idea (rebuilt UI, people, a metaphor), using the same tokens.

## Code rules (from the official skill)

- Animate only from `useCurrentFrame()` with `interpolate()` (clamped, eased) or `spring()`; CSS transitions/animations and Tailwind animation classes do not render.
- Timing as seconds × `fps` from `useVideoConfig()`.
- Assets in `public/`, referenced with `staticFile()`. `<Audio>`/`<Video>` from `@remotion/media`; `<Img>` for images.
- Fonts with `@remotion/google-fonts/<Name>` `loadFont("normal", {weights, subsets})` (rendering waits for them) or local fonts.
- `TransitionSeries` for scenes; a transition overlaps the two scenes, so total = sum of scenes − transitions. `TransitionSeries.Overlay` puts an effect on the cut without shortening.
- Scenes that follow audio: measure the audio and set `durationInFrames` with `calculateMetadata`.
- No `Math.random()`: use `random(seed)` or `@remotion/noise`.
- Use `scale`/`translate`/`rotate` CSS properties rather than a `transform` string.

## Premium techniques

- Motion blur: `<HtmlInCanvasMotionBlur samples={8} shutterAngle={180}>` from `@remotion/motion-blur` (experimental, 4.0.529+); `disabledInPreview` keeps Studio fast. `CameraMotionBlur` and `Trail` are no longer recommended.
- Transition presentations (`@remotion/transitions/<name>`): fade, slide, wipe, flip, clock-wipe, iris, cube, plus shader ones (cross-zoom, film-burn, zoom-blur, dissolve…, preview needs Chrome 157+). Transitions accept `motionBlur={{shutterAngle, samples}}` (4.0.545+). Mostly hard cuts or match cuts; one accent transition, not one on every cut.
- Light leak on a cut: `lightLeak({seed, hueShift, progress})` from `@remotion/effects/light-leak` inside `TransitionSeries.Overlay` (`@remotion/light-leaks` is deprecated).
- Organic drift and animated gradients: `noise3D("seed", x, y, frame * 0.01)` from `@remotion/noise` drives gradient blobs and camera float without visible loops.
- Line art: `evolvePath(progress, d)` from `@remotion/paths` draws a path on; `interpolatePath` morphs; `getPointAtLength` moves an element (a cursor) along a path. `@remotion/shapes` makes the paths.
- Kinetic type that fits: `fitText({text, withinWidth, fontFamily, fontWeight})` from `@remotion/layout-utils`, after the font loaded.
- 3D: `<ThreeCanvas>` from `@remotion/three` (Sequences inside need `layout="none"`; set `Config.setChromiumOpenGlRenderer('angle')`). A phone or laptop GLB with the screen texture from a video, rotated with `spring()` (GitHub Unwrapped, github.com/remotion-dev/github-unwrapped).
- Lottie accents: `@remotion/lottie`.
- Component libraries to borrow from (check licences): remotion-bits.dev, remocn.dev, snapcn.dev, onda.video, and Studio's Elements (`npx remotion elements use`, official `remotion-elements` skill).
- Reference: Fireship "This video was made with code" (in the Remotion README).

## Cut-downs and other boards

Write each cut as its own export in `src/storyboard.ts` (`export const short: VideoProps = {...}`), register the format with `defaultProps={short}`, and check it by name: `npx tsx scripts/check-storyboard.ts --board short --pace short`, `python scripts/beats.py cuts-from-storyboard public/music.wav --board short`. A cut-down is re-edited from the master's scenes (new hook, fewer shots), never cropped from the master's render.

One-take films (a single continuous shot of one UI, as 3 of 7 measured launch films are): `--one-take` skips the seam and shot-variety checks; the storyboard is then a timing table of beats, and variety comes from the camera and the UI's own state changes.

Pace by family: `--pace default` 2.1–2.9 words/s (explainer, product), `brand` 1.1–1.9 (measured brand films read at 67–111 wpm), `news` 2.6–3.5 (155–206 wpm measured), `short` 2.1–3.2.

## Pitfalls

- Inside a `Sequence` or `TransitionSeries.Sequence`, `useVideoConfig().durationInFrames` is that sequence's length (tested 2026-12-05); outside any sequence it is the whole film. A scene component rendered outside a sequence, or a helper that reads the composition's config, times its moves to the film and looks frozen.

- 3D transforms inside transitions render unreliably; diagonal `clipPath` wipes leave slivers at the edges (buildatscale `promo-video`).
- Load every font before frame 0, including fonts only later scenes use, or frame 0 draws a fallback (charlie947 `motion-effects`).
- A scene's own entrances play during the seam that brings it in: keep them in the seam's direction or start them after the seam.
- A camera zoom must keep the text being read inside the frame; zoom the product, not the headline.

- A `<Audio loop>` with a volume callback needs `loopVolumeCurveBehavior="extend"`, or the curve restarts on every loop.
- On macOS, Chrome headless cannot read its own files under `~/Documents` (TCC): every render dies with "icudtl.dat not found" / "browser has disconnected". Keep projects outside `~/Documents`, or pass `--browser-executable=<a chrome-headless-shell outside it>`.
- The seams must never lower opacity over the black background: that is a dip to black on every cut. `seams.tsx` keeps full opacity and scales lateral moves up so no edge shows.

## Commands

```bash
npx remotion studio                       # preview; open once the project runs
npx remotion compositions                 # list ids
npx remotion still Landscape out/f.png --frame=120
npx remotion render Landscape out/frames --frames=0,90,180 --image-format=png --sequence   # contact frames for review
npx remotion render Landscape out/animatic.mp4 --scale=0.5
npx remotion render Landscape out/landscape.mp4 --color-space=bt709 --crf=16 --x264-preset=slow --pixel-format=yuv420p
npx remotion render Portrait  out/portrait.mp4  --color-space=bt709 --crf=16
npx remotion render Landscape out/master.mov --codec=prores --prores-profile=hq
npx remotion render Landscape out/x.mp4 --props=./props.json
npx remotion render Landscape out/music.wav --codec=wav --props='{"music":"music.wav","stems":"music"}'   # music stem for arc-check
sh scripts/check-mp4.sh out/landscape.mp4
sh scripts/arc-check.sh out/music.wav 12.8 17.0          # turn window from check-storyboard
sh scripts/edge-check.sh out/portrait.mp4               # clipped text; run on every format
python scripts/beats.py fit music-source.mp3 20.7 public/music.wav
python scripts/beats.py cuts-from-storyboard public/music.wav
sh scripts/vo-check.sh --json public/vo/*.wav > src/vo.json
KOKORO_PY=.venv/bin/python sh scripts/say-check.sh ucast.me "ucast.me" "you cast me" "you-cast dot me"
```

- Input props merge over `defaultProps`, so `--props` can set only `music`, `room` or `stems`.
- `--codec=wav` renders audio only (16-bit PCM). Remotion still walks every frame, so a stem takes about as long as a render.

- Always pass the composition id (a non-interactive terminal fails without it).
- `--color-space=bt709` avoids washed-out colour (default becomes bt709 in Remotion 5).
- `--scale=2` renders a 1080p composition at 4K.
- Gradients band in JPEG frames: use `--image-format=png` for stills, low CRF, and grain.
- Hero loop for the web: see `families/loop.md` § 5 (one near-lossless master, the web encodes by ffmpeg).
- Social upload: `ffmpeg -i in.mp4 -c:v libx264 -crf 18 -pix_fmt yuv420p -color_range tv -movflags +faststart -c:a aac -b:a 192k out.mp4`; add a silent AAC track if there is no sound (some platforms reject video without audio).
- Seamless hero loop: rotate it so frame 1 is the finished picture, check first vs last frame, and for a GIF use `paletteuse=dither=none` (charlie947 `loop-cover`).
- Test renders for a company licence: `--license-key=<key> --is-production=false`.
- `create-video` refuses to run inside an existing git repo; scaffold in a fresh folder.
