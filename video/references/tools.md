# Tools and other skills

Checked 2026-12-05. Licence terms change: read the vendor's current page before publishing and record it in `credits.md`.

## Skills worth having next to this one

| Skill | Install | Use |
|---|---|---|
| Remotion official (14 skills: best-practices, create, markup, render, captions, studio, elements, maps, multimedia, saas, interactivity, docs, license, upgrade) | `npx skills add remotion-dev/skills` (global), `npx remotion skills add` (project), or `npx create-video --skills` | every Remotion API detail; this skill defers to it |
| ElevenLabs (TTS, sound effects, music, STT, dubbing, voice isolation) | `npx skills add elevenlabs/skills`; CLI `npm i -g @elevenlabs/cli` with `ELEVENLABS_API_KEY` | paid narration, SFX, music |
| HyperFrames (HeyGen), Apache-2.0: HTML/CSS → MP4 | `npx skills add heygen-com/hyperframes` | alternative renderer if the Remotion company licence is a problem; `reverse-any-video` and `style-sampling` skills for studying a reference video |
| video-use (browser-use) | github.com/browser-use/video-use | edits filmed footage: cuts filler words, grades, burns subtitles |
| OpenMontage | github.com/openmontageinc/openmontage | reference for music beat analysis, reference-video breakdown, voice direction and slideshow-risk checks |
| charlie947 motion-graphics-skills, liamrjohnston remotion-motion-graphics-skill, mort1d motion-graphics-skills | skills.sh | Remotion launch-film, camera rig and QA patterns this skill borrowed from |
| Anthropic `brand-guidelines`, `theme-factory` | github.com/anthropics/skills | style references only; no video skill there |

Revideo and Motion Canvas: not recommended (Revideo looks inactive).

## Narration

| Option | Notes |
|---|---|
| macOS `say -v <voice> -o vo.aiff "text"` | scratch VO for the animatic only |
| Kokoro-82M (local, Apache-2.0) | `pip install "kokoro>=0.9.4" soundfile`; voices by language code (`p` pt-BR, `f` fr, `e` es, `a`/`b` en); no style prompt, control by voice, speed, punctuation; fr/es need `espeak-ng` |
| OpenAI `gpt-4o-mini-tts` | `instructions` field for direction ("conversational, warm, mid-pace, not an announcer"); A/B snapshots, instruction-following varies [unverified] |
| ElevenLabs v3 | bracket tags (`[warmly]`, `[pause]`); Creative/Natural stability follows direction better; commercial use on paid plans only |

Record one file per scene (`public/vo/<scene>.wav`) and run `sh scripts/vo-check.sh public/vo/*.wav`: it prints the speech length without the silences. Set each scene's `seconds` to lead-in (~1 s) + speech + ≥ 0.5 s, except for deliberate J/L cuts. Words per second of speech over 2.9 is rushed, under 2.1 slow: rewrite the line and regenerate (at most 3 tries per line), never time-stretch. Send the spoken form of brand terms to the voice, not the display form.

## Music

| Source | Commercial use |
|---|---|
| Artlist (Pro) | ads and client work; music must stay background |
| Epidemic Sound (Business) | digital ads and social; brands under $10M revenue |
| Musicbed | single-song or subscription; check paid-ad limits [unverified] |
| Pixabay Music | free, no attribution, but some tracks trigger YouTube Content ID; keep the certificate |
| ElevenLabs Music | API; paid plans; check the plan's rights table (film/TV need Enterprise) |
| Suno | paid plans only, use rights not ownership; avoid for brand work |

Safest for a brand: Artlist, Epidemic or Musicbed. Generated music adds ownership ambiguity.

Free, scriptable: Kevin MacLeod / Incompetech, CC BY 4.0, direct MP3 at `https://incompetech.com/music/royalty-free/mp3-royaltyfree/<Track%20Name>.mp3` (e.g. "Heartwarming", "Inspired", "Wholesome", "Carefree"). Credit on the end card and in `credits.md`: `"<Track>" Kevin MacLeod (incompetech.com), Licensed under Creative Commons: By Attribution 4.0`. Download 4–8 candidates and measure tempo and energy curve before choosing (`craft.md` § Mix as an arc).

## Captions

- Captions come from the script text, not from the transcription: align the authored words to Whisper's word timings and fail if any word is lost. Limits: ≤ 2 lines, ≤ 42 characters per line, ≥ 1 s on screen, broken at clauses (higgsfield `audio_to_captions.py`). The starter's `Caption` splits each scene's `vo` into cues within those limits and spreads them over the scene by word count; replace the spread with Whisper timings when there is real VO.
- Timed word captions: `npx remotion add @remotion/whisper-webgpu @huggingface/transformers`, then `npx remotion whisper transcribe public/vo.mp3` → `public/vo-captions.json` (`Caption` type from `@remotion/captions`); CPU fallback `@remotion/install-whisper-cpp` (16 kHz WAV in). Display with the official `remotion-captions` skill.
- Existing `.srt`: import with the captions skill.

## Generated footage and images

- Use generated footage only for abstract or environmental B-roll, textures and short transitions. Avoid generated faces, crowds, hands, text, logos, packaging, liquids and shots over ~8 s: viewers read them as fake, and "AI-made" itself is a reputational risk for a brand (Coca-Cola 2024 and 2025 holiday ads).
- Type, logo and UI always go in Remotion, never in generated pixels.
- Directing a generated shot: one camera move chosen for what it says (push in = tension, pull out = reveal, orbit = display, crane up = ending); action with a cause and a reaction ("holds still 1 s, then…"); chain the last frame into the next shot only for continuous action; one model for the whole sequence; draft every shot cheaply before paying for finals; fix a bad clip from its source, not by rerolling (layer `layer-video-direction`, `layer-video-continuity`, `layer-video-fixes`).
- Consistency: 1–3 locked reference images, one model version, fixed seed and style block, logged per shot; one grade over all shots.
- Options: Google Gemini Omni Flash / Veo 3.1 (SynthID watermark), Runway Gen-4 (References for consistent characters), Luma Ray3 and Kling (commercial on paid plans), FLUX via BFL API (commercial rights on API output). Sora's API was shut down in Sep 2026.
- Real footage under open licences: Blender Foundation films (CC BY), with credit.
