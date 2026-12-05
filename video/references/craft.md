# Craft: storyboard, editing, motion, design, sound

Numbers at 30 fps (1 frame ≈ 33 ms). [practice] = studio convention, no single study; [unverified] = not confirmed at a primary source.

## Studio process

- Fixed stages closed by sign-off: brief → script → boards → style frames → animatic → animation (picture lock) → sound → delivery. "Once we go through a gate, the intention is to never go back through that gate." Giant Ant, Communication Arts.
- Two review rounds per gate: round 1 open, round 2 polish only [practice].
- Storyboard panels are functional (grey boxes, arrows) so nobody judges colour too early [practice].
- Style frames: 3 finished stills at delivery size (opening, busiest shot, end card), rendered in the real pipeline. More than 5 means the art direction is not settled. Shaw, A. (2019). *Design for Motion*, 2nd ed. Routledge.
- Animatic: boards cut to scratch VO and music at real length. Glebas, F. (2009). *Directing the Story*. Focal Press.
- First animation draft is internal; final sound after picture lock [practice].

## Scene list

Fields per row:

`id · start–end (s) · frames · beat (bar/beat index) · emotion · information · VO text · words · on-screen text · visual/action · asset (rebuilt UI / capture / graphic / footage) · match from previous (shape, motion, colour) · audio offset (J/L, ±frames) · transition · SFX/music cue · hold?`

Scene duration ≈ VO words ÷ 2.4 + 0.5–1 s. Shots 4–8 s in a 60–90 s film, 5–7 s when UI carries the story [practice].

## Editing

- Rule of Six: a cut serves emotion first, then story, rhythm, eye-trace, 2D plane, 3D space; give up the lower one first. Murch, W. (2001). *In the Blink of an Eye*, 2nd ed. Silman-James.
- Rhythm, pacing and trajectory across cuts: Pearlman, K. (2016). *Cutting Rhythms*, 2nd ed. Focal Press.
- Pacing curve: films open on longer shots, shorten toward the climax and lengthen in the epilogue. Cutting, J. E. (2016). *Psychonomic Bulletin & Review* 23(6). DOI 10.3758/s13423-016-1051-4. Shot lengths cluster (1/f) rather than repeat. Cutting, DeLong & Nothelfer (2010). *Psychological Science* 21(4). DOI 10.1177/0956797610361679. Scaled to short films (a design choice, not measured):

| Part | Share | Shot length × average |
|---|---|---|
| Opening | first ~15 % | 1.3–1.5 |
| Middle | to ~70 % | ~1.0, varied in clusters (e.g. 3 short, 1 long) |
| Run-up to the key line | to ~85 % | 0.5–0.7 |
| Ending | last ~15 % | 1.5–2 |

- Beat grid: one beat = 1800 / BPM frames (15 at 120 BPM); one 4/4 bar = 240 / BPM s. Main cuts on bars or every 2–4 beats, 1–2 frames early [practice].
- Hold 12–24 frames of stillness or near-silence before the key line, reveal or logo [practice].
- One collision cut (problem image → solution image) at the turn (Eisenstein, *Film Form*, 1949).
- Match cuts carry shape, position, motion direction or colour; keep the subject within ~10 % of frame width across the cut. Smith, T. J. (2012). *Projections* 6(1). DOI 10.3167/proj.2012.060102. Prefer them to wipes and slides on every cut.
- J/L cuts: sound leads (J) or trails (L) the picture by 6–15 frames; hard cuts with sound and picture together are punctuation [practice].
- Ending: motion drops to calm, one held shot 60–90 frames (logo + line + URL) plus ~30 frames tail, on a musical resolution.
- Vary tempo: slow passages and hard stops, never full speed all the way (Motionographer on Apple "Don't Blink").

## Motion

Principles: Thomas, F. & Johnston, O. (1981). *The Illusion of Life*. Abbeville. Tokens: Material 3 motion, IBM Carbon motion (carbondesignsystem.com/elements/motion).

| Token | Value | Use |
|---|---|---|
| enter | `Easing.bezier(0.05, 0.7, 0.1, 1)` (M3 emphasized decelerate) | entrances |
| exit | `Easing.bezier(0.3, 0, 0.8, 0.15)` | exits, 70–80 % of entrance length |
| move | `Easing.bezier(0.2, 0, 0, 1)` (M3 standard) | on-screen moves |
| UI snap | `Easing.bezier(0.2, 1, 0.2, 1)` | rebuilt UI entering (Stripe) |
| short / medium / long | 9 / 15 / 24 frames | small move, element entrance, full-screen move (UI timings × ~1.5 for video) |
| stagger | 3 frames per word, 6 per item, total under ~15 | lists, kinetic type |
| spring | `{damping: 200}` for UI; default (damping 10) bounces | logo/badges only: overshoot 5–10 %, settle in 6–10 frames |

- Never linear, except constant drift (camera push, parallax).
- Move the camera: a slow push of 2–5 % scale over every hold, so nothing is frozen [practice].
- Parallax layers at ~0.3 / 0.6 / 1× camera speed [practice].
- Order of entry: frame and headers, then body and images, then data; the most important element last (Carbon choreography).
- Anticipation (3–5 frames, 5–10 % of the distance) only on the hero move; children settle 2–4 frames after their parent [practice].
- Masked reveal: text rises from behind a clip line (`overflow: hidden`, translate 100 % → 0) over 12–18 frames.
- Motion blur on fast moves (180° shutter is the film standard).
- Kinetic type: by word, not by letter (except one headline); emphasise with weight or colour, not a new animation type.
- Hold landed text ≥ 1 s + 0.3 s per word, at least 30–45 frames [practice].
- "PowerPoint motion" = everything enters at once with the same fade, linear, no overlap, no camera. Fix with the tokens above.
- Write the motion language once (2–3 curves, 3 durations, 1 stagger, 1 spring, 1 entrance direction) and reuse it in every scene. The starter's `motion.ts` holds it.

## Visual design

- Safe areas: title-safe 90 % (96 px sides, 54 px top/bottom at 1920×1080). 9:16: keep ~250 px at the bottom and the right edge clear for platform UI. Netflix Backlot, *Title Safe and Safe Action*. Remotion's layout rule for 1080-wide frames: ≥ 80 px from the sides, ≥ 100 px top and bottom, headline ≥ 84 px, supporting text ≥ 44 px.
- Grid: 12 columns (landscape), 4–6 (portrait), 8 px baseline; every value from one constants file. Müller-Brockmann, J. (1981). *Grid Systems in Graphic Design*.
- Type: at most two families; sizes at 1080p: hero 120–200 px, headline 64–96, body 36–48, caption ≥ 28; portrait ~1.2×; 3–4 sizes per frame; display tracking −1 to −3 %, all-caps labels +5 to +12 %; 3–7 words per line, ≤ 2 lines per beat; leading 1.0–1.1 display, 1.3–1.5 body. Bringhurst, R. *The Elements of Typographic Style*. No hairlines (they flicker).
- Colour: ~60 % background, 30 % surfaces and type, 10 % accent; one accent hue, for the focal word or the CTA. Judge colours in the rendered frame, not as swatches. Albers, J. (1963). *Interaction of Color*. No pure #000 or #fff.
- Glow: blurred copy at 20–40 % opacity, 40–120 px blur in the accent colour, not a hard text-shadow.
- Gradients: neighbouring hues, slow (cycle ≥ 8 s), with grain on top to stop banding (8-bit has 256 tones per channel): SVG `feTurbulence` at 3–6 % in overlay, re-seeded every 1–2 frames.
- Vignette 10–20 % at the corners, never a visible ring. Light leaks or bloom ≤ 1 per scene, 10–25 % opacity.
- Depth: 3 planes (background blurred 8–20 px and scaled 1.05–1.1, sharp midground, optional foreground); soft shadows 30–80 px blur, 15–25 % opacity, one light direction.
- One focal point per frame on a thirds point; ≥ 40 % negative space.
- Premium tech films share restraint: plain background, one accent, two typefaces, real or faithfully rebuilt UI, ease-out motion, cut on the music, a quiet final lockup.

## Showing the product

- If the product has a UI, show it. Use real captures with a clean cursor and automatic zooms for feature clips (Notion), or rebuild the UI as components for hero shots (Stripe builds demos in code; Stripe blog, *Connect front-end experience*).
- Simplify: remove controls that do not serve the feature, keep it recognisably the product.
- Follow one stable object (one sentence spoken, one subtitle) through the whole change.
- Cursor: SVG cursor along a curve with spring easing, small scale-down on click plus a ripple.
- Device frames mostly for mobile; floating UI on a plain background for software [unverified].

## Multimedia principles (Mayer 2020)

Coherence (cut what does not carry the message) · signalling (highlight the one thing being talked about) · redundancy (no full narration as on-screen text) · spatial contiguity (labels next to the thing) · temporal contiguity (the visual appears on the word) · segmenting (one idea per scene) · modality (explain visuals with voice) · personalization · voice (natural voice). Shorter videos with a person in them engage more: Guo, Kim & Rubin (2014). L@S. DOI 10.1145/2556325.2566239 (learning videos; extrapolated).

## Sound

- Pick the track before cutting; one track; no vocals under VO. In 60 s: setup 0–8 s, build 8–40 s, lift 40–45 s on the key message, resolve under the logo [practice].
- Fit the track by cutting on bar lines (remove a repeated phrase) with a 10–30 ms crossfade; end on the track's real ending, never a fade-out:
  `ffmpeg -i m.wav -filter_complex "[0]atrim=0:16,asetpts=N/SR/TB[a];[0]atrim=32:76,asetpts=N/SR/TB[b];[a][b]acrossfade=d=0.03" out.wav`
- Sound accents only with a visible cause (whoosh on a fast move, soft click on a UI tap, riser into the drop, low hit on the title), about one per 3–5 s, 6–10 dB under the VO; cut 200–400 Hz on whooshes. Room tone at −45 to −50 dBFS so silence is never digital zero [practice].
- After a crescendo, drop to near silence for the lockup with one small sound (Apple "Don't Blink").
- VO direction: "a colleague explaining over coffee", 140–160 wpm, warm, smile on the key line, no upward sell on the brand name.
- Ducking (sidechain): `ffmpeg -i vo.wav -i music.wav -filter_complex "[0]asplit[v][sc];[1][sc]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=400[m];[v][m]amix=inputs=2:normalize=0[out]" -map "[out]" mix.wav`
- Loudness: −14 LUFS integrated, −1 dBTP for web and social (Spotify publishes it; YouTube turns loud audio down to ~−14); −16 for Apple/podcast style. EBU R128 (−23) is broadcast only. Two-pass loudnorm:
  1. `ffmpeg -i mix.wav -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null -`
  2. `ffmpeg -i mix.wav -af loudnorm=I=-14:TP=-1:LRA=11:measured_I=…:measured_TP=…:measured_LRA=…:measured_thresh=…:offset=…:linear=true -ar 48000 final.wav`
  3. `ffmpeg -i video.mp4 -i final.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k out.mp4`
  Check: `ffmpeg -i out.mp4 -af ebur128=peak=true -f null -`.

## Accessibility and formats

- Captions: WCAG 2.2 SC 1.2.2 (A). If visuals carry meaning the VO does not say, say it in the VO (1.2.3/1.2.5). Contrast 4.5:1 (1.4.3). No more than 3 flashes per second (2.3.1). A hero loop longer than 5 s needs a pause control on the page (2.2.2) and a poster frame for `prefers-reduced-motion`.
- Many feed videos play muted (85 % of Facebook views in 2016, publisher-reported; Digiday). Design for sound off.

| Use | Size | Length | Notes |
|---|---|---|---|
| Site hero loop | 1920×1080 | 6–15 s, seamless | `muted autoplay playsinline loop`, no VO, poster image, small file |
| Site explainer | 1920×1080 | 60–120 s | click to play with sound, captions on |
| Shorts / Reels | 1080×1920 | 15–45 s | hook in 1–2 s; Shorts ≤ 3 min |
| Feed / LinkedIn | 1080×1080 or 1080×1350 | 30–90 s | plays muted |

Compose each format as its own composition with the same scenes, re-laid out, not cropped.
