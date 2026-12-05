---
name: mskills-video
description: Use when the user asks to make, script, storyboard, render or review a video, especially an institutional, brand, launch, explainer or promo video ("cria um vídeo", "vídeo institucional", "roteiro de vídeo", "vídeo para o site", "make a video", "promo video", "brand film", "Remotion"). Writes the brief, script and storyboard from film, advertising and multimedia-learning research, builds the video in Remotion, records narration, renders 16:9, 9:16 and 1:1, and reviews it against a studio checklist. Tuned first for ucast.me. Invoke with /mskills-video.
trigger: /mskills-video
---

# Studio-grade video with Remotion

Make a 15–120 s institutional or product video that looks and feels like a top studio made it, then render it with Remotion. Start by saying you are using mskills-video and which video: brand, product, format and length.

The bar is a brand film, not a slideshow: one idea, one person whose life changes, music that carries the arc, motion that eases and settles, nothing on screen that does not earn its second. Every rule below has a source in `references/`.

## When to use

- A new institutional, brand, launch, feature, explainer, hero loop or social cut-down video.
- A script, storyboard or critique of a video, even with no render.

Not for editing filmed footage alone (see `references/tools.md`, video-use), nor for Remotion apps and SaaS (official `remotion-saas` skill).

## Files

| File | Read when |
|---|---|
| `references/brand-ucast.md` | the video is for ucast.me (default brand) |
| `references/story.md` | writing the brief, idea and script |
| `references/craft.md` | storyboard, motion, type, colour, editing, sound |
| `references/remotion.md` | building and rendering |
| `references/review.md` | before showing any render, and at each gate |
| `references/tools.md` | narration, music, captions, generated assets, other skills |
| `starter/` | a tested Remotion kit (brand tokens, motion tokens, 4 scene types, 3 formats) |

## Pipeline: one-way gates

Run the stages in order. Each stage leaves a file in `video/<slug>/` and ends at a gate. A gate the user closed is not reopened without saying so. Show the user the artifact at the gates marked **ask**; decide the rest yourself and record the decision in the file.

1. **Brief** → `brief.md`. Audience, the one sentence the viewer should repeat, length, formats, platform, three tone words, must-haves, exclusions, language(s), who approves. Fill gaps from the brand file; ask only what changes the film. **ask**
2. **Idea and script** → `script.md`. Follow `references/story.md`: protagonist and change in one sentence, arc (fall then rise), concrete moments, VO within the word budget, the turn at 65–75 %, the closing line. Read it aloud at 2.3 words/s and time it. Write two or three idea options in one line each and recommend one. **ask**
3. **Storyboard and scene list** → `storyboard.md`. One row per shot with the fields in `references/craft.md` § Scene list. Pick the music now, and put cuts on its bars.
4. **Style frames** → render 3 stills in the final pipeline (opening, busiest middle shot, end card) at delivery size, with `npx remotion still`. Lock grid, type scale, palette, grain. **ask**
5. **Animatic** → the scenes at real length with scratch VO (macOS `say` or Kokoro) and the music, rendered at `--scale=0.5`. Locks timing.
6. **Animation** → full build in Remotion following `references/remotion.md` and the official `remotion-best-practices` skill.
7. **Sound** → final VO, music edit, sound accents, mix to −14 LUFS integrated, −1 dBTP (`references/craft.md` § Sound).
8. **Review and delivery** → run `references/review.md` on stills and the MP4, fix, then render the formats. Report what was checked and any unverified item. **ask**

For a short job (a hero loop, a 15 s cut-down, a script only), run only the stages it needs and say which ones you skipped.

## Hard rules

1. **Story before style.** No pixels before the script gate. A film that only lists features fails.
2. **One protagonist, one change, shown as a specific moment.** "Maria reads her son's school letter and laughs", never "AI breaks language barriers".
3. **Honest about AI.** Claim only what the product does today, with its condition; never "revolutionary", "understands you", "like a human". A simulated or sped-up demo says so on screen.
4. **Show the real product or a faithful rebuild of its UI in components.** No glowing brains, particle networks, stock "AI" imagery, or generated faces and hands.
5. **One idea per shot, one focal point per frame, one accent colour, two typefaces at most.**
6. **Every animation is driven by `useCurrentFrame()` with easing or a spring.** No linear moves except constant drift; no CSS transitions; no `Math.random()`.
7. **Music first, cut to its bars.** The VO is the master track; the music ducks 12–18 dB under it.
8. **Captions on every cut that has VO, and the film works muted.** Text contrast ≥ 4.5:1, inside title-safe, and in 9:16 clear of the bottom ~250 px.
9. **Look at the frames.** Never call a video done from a successful render; open the stills and the MP4 frames and judge them against `references/review.md`.
10. **Render only when the user asked for the final file.** Stills, animatic and Studio preview are fine at any time.
11. **Licences recorded.** Every music track, voice, font, image and footage clip has its source and licence in `video/<slug>/credits.md`. Remotion is free for individuals and companies up to 3 people; above that a company licence is needed.

## Setting up a project

Outside any git repo (create-video refuses inside one), or in a fresh folder:

```bash
npx create-video@latest --yes --blank --skills <slug>
cd <slug>
npx remotion add @remotion/transitions @remotion/media @remotion/google-fonts
cp -R <this skill>/starter/src/. src/ && cp -R <this skill>/starter/public/. public/
npx tsc --noEmit && npx remotion studio
```

`--skills` installs Remotion's 14 official agent skills into the project; follow `remotion-best-practices` for API details. Edit `src/storyboard.ts` (scenes, VO, seconds) and `src/brand.ts` for another brand. Compositions: `Landscape` 1920×1080, `Portrait` 1080×1920, `Square` 1080×1080, all 30 fps.

## Report

End with: what was made (file paths, durations, formats), the gates passed and who approved them, the review checklist result, credits and licences, and anything unverified. If a render was not made, say so.
