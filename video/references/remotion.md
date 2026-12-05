# Remotion: build and render

Checked against Remotion 4.0.548 (2026-12-05). For any API detail, the official skills win: `remotion-best-practices` routes to `remotion-markup`, `remotion-render`, `remotion-captions` and the rest. Install them with `npx create-video --skills`, `npx remotion skills add` (inside a project) or `npx skills add remotion-dev/skills`. Docs as Markdown: https://www.remotion.dev/llms.txt. MCP: `claude mcp add --transport http remotion https://remotion.dev/mcp`.

## Starter kit (`starter/`)

| File | Holds |
|---|---|
| `src/brand.ts` | colours, fonts, name, URL |
| `src/motion.ts` | easing curves, durations, stagger (the motion language) |
| `src/storyboard.ts` | scene types, `demo` storyboard, `FPS`, `TRANSITION_FRAMES`, `totalFrames` |
| `src/scenes.tsx` | `TitleScene`, `PointScene`, `ScreenScene`, `EndScene`, `Caption`; backdrop glow, vignette, grain, camera push, masked word reveal |
| `src/Video.tsx` | `TransitionSeries` over the scenes with each scene's `seam`, optional `voiceover` and `music` (music at 0.12 under VO) |
| `src/seams.tsx` | velocity-matched seams as presentations: `left`/`right`/`up`/`down` (cut the curve), `push` (zoom-through), `pull` (inverse) |
| `src/Camera.tsx` | camera over a world bigger than the frame: `shots` of `{at, x, y, zoom}`, eased, zoom in log space |
| `scripts/check-storyboard.ts` | plan check before pixels (`npx tsx scripts/check-storyboard.ts`) |
| `scripts/check-mp4.sh`, `scripts/vo-check.sh` | MP4 and narration checks (ffmpeg) |
| `scripts/master.sh` | two-pass loudnorm to −14 LUFS / −1.5 dBTP, video stream copied |
| `src/Root.tsx` | `Landscape`, `Portrait`, `Square` compositions; duration from the scenes via `calculateMetadata` |
| `public/logo.svg`, `public/screen.png`, `public/grain.png` | ucast.me logo, placeholder product screen, grain tile (shifted per frame, cheaper than an SVG filter) |

Scene kinds: `title` (kicker + headline), `point` (headline + keyword chips), `screen` (headline + product image, label), `end` (logo + CTA + URL). Add a kind by adding a union member in `storyboard.ts` and a case in `Video.tsx`. The starter is the baseline, not the ceiling: a studio film needs scenes built for its idea (rebuilt UI, people, a metaphor), using the same tokens.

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

## Pitfalls

- 3D transforms inside transitions render unreliably; diagonal `clipPath` wipes leave slivers at the edges (buildatscale `promo-video`).
- Load every font before frame 0, including fonts only later scenes use, or frame 0 draws a fallback (charlie947 `motion-effects`).
- A scene's own entrances play during the seam that brings it in: keep them in the seam's direction or start them after the seam.
- A camera zoom must keep the text being read inside the frame; zoom the product, not the headline.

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
```

- Always pass the composition id (a non-interactive terminal fails without it).
- `--color-space=bt709` avoids washed-out colour (default becomes bt709 in Remotion 5).
- `--scale=2` renders a 1080p composition at 4K.
- Gradients band in JPEG frames: use `--image-format=png` for stills, low CRF, and grain.
- Hero loop for the web: render H.264 and also `--codec=vp9` (.webm); keep it small; make the last frame match the first.
- Social upload: `ffmpeg -i in.mp4 -c:v libx264 -crf 18 -pix_fmt yuv420p -color_range tv -movflags +faststart -c:a aac -b:a 192k out.mp4`; add a silent AAC track if there is no sound (some platforms reject video without audio).
- Seamless hero loop: rotate it so frame 1 is the finished picture, check first vs last frame, and for a GIF use `paletteuse=dither=none` (charlie947 `loop-cover`).
- Test renders for a company licence: `--license-key=<key> --is-production=false`.
- `create-video` refuses to run inside an existing git repo; scaffold in a fresh folder.
