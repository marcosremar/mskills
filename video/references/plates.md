# Plates: rebuilding a film from existing pictures

Use when the user hands over a finished video, a deck or stills and asks for a better version. Learned on the ucast.me event film (2026-12-05): a rebuild that keeps the old script and only cleans the pictures is the same film; the reviewer scored it like the original. Rewrite the story first (`story.md`), then decide which plates serve it.

## 1. Break the reference down

- Cuts: `ffmpeg -i ref.mp4 -vf "select='gt(scene,0.3)',showinfo" -vsync vfr cut-%03d.png`, then a 0.5 s contact sheet.
- Transcript: `whisper-cli -m <model> -f ref16k.wav -l auto` (16 kHz mono WAV).
- Per shot write: who, the expression, the action, the framing, the text baked into the picture. The expression matters: a plate whose face contradicts the beat (smiles at "no common language") cannot carry that beat. Replace the plate, or rewrite the line so the face makes sense ("Polite smiles."). Never cover a wrong face with VO.
- Separate music from voice to measure the old track: `python -m demucs --two-stems=vocals -n htdemucs ref.wav` (`uv venv --python 3.12 && uv pip install demucs soundfile`).

## 2. Clean the plates

1. Extract the cleanest frame of each shot at source resolution: `ffmpeg -ss <t> -i ref.mp4 -frames:v 1 A.png`. Overlay a 10 % grid (`drawgrid=w=iw/10:h=ih/10`) to read coordinates.
2. Mask every baked caption, label, logo and fake UI as white rectangles (`drawbox ... color=white:t=fill`, 4 px margin) on a black frame of the same size.
3. Inpaint with LaMa: `uv venv --python 3.12 lama && uv pip install iopaint`, then `iopaint run --model=lama --device=mps --image=raw --mask=mask --output=clean` (12 plates in ~16 s on Apple silicon).
4. Upscale: Real-ESRGAN ncnn (`realesrgan-ncnn-vulkan -n realesrgan-x4plus-anime -s 4 -m <models>`; one file per call, the folder mode failed silently). Use the anime model for flat illustration, `realesrgan-x4plus` for photos. Save as JPEG q2 at 2560 px wide to keep `public/` small.
5. Look for ghosts: open each clean plate at 100 %. LaMa leaves smears and dark boxes where a big overlay was; inpaint again with a bigger mask, then cover the area with the rebuilt UI.

## 3. Put the UI back, in code

- Measure screens in the plate (dark or bright rectangles: threshold the luma and take rows/cols over 50 %), place the UI in % of the plate so it moves with the camera.
- Clip UI to the screen quad; when the screen is in perspective, rotate/skew it to match (corner-pin) or keep it inside the screen edges.
- One honest behaviour for live captions: words appear in chunks, not letter by letter; vary entrances between UI pieces.
- Never re-add the reference's HUD chips ("SCAN THE QR · NO APP") on every shot: they read as a generated-film tell.

## 4. Make stills feel shot

- Per shot a camera move chosen for the beat (push = tension, pull = reveal), plus a slow drift (a few px on sin/cos).
- Grade per act (cold desaturated at the fall, warm after the turn) in one CSS `filter` per plate; never hue-rotate skin.
- A re-framed plate counts as a reaction only if the expression or posture changes from the shot before. A crop of the same smile is not a reaction: mark it "plate limit" in the report and propose a new plate (the listener's face, heads turning). Tested on the ucast.me film: the crop raised motion and editing scores, not emotional impact.
- Continuity sheet: costume colours, skin tones, props; grade-match drifting plates to it.

## 5. What a rebuild cannot fix

Plates without the needed emotion, character drift between generated images, and missing reaction shots. Say so in the report and offer to generate or commission new plates with the same locked character references (`tools.md` § Generated footage).
