import { DEFAULT_MUSIC, DEFAULT_ROOM, frames, sceneStarts, totalFrames, TRANSITION_FRAMES, type Scene } from "./storyboard";

const RAMP_IN = 8;
const SWELL_LEAD = 45;
const SWELL_LAND = 9;
const END_FADE = 24;

const levelAt = (scenes: Scene[], frame: number, pick: (s: Scene) => number) => {
  const starts = sceneStarts(scenes);
  const total = totalFrames(scenes);
  const keys: [number, number][] = [[0, 0]];
  scenes.forEach((s, i) => {
    keys.push([starts[i] + (i === 0 ? 20 : RAMP_IN), pick(s)]);
    keys.push([Math.min(starts[i] + frames(s) - TRANSITION_FRAMES, total - END_FADE), pick(s)]);
  });
  keys.push([total, 0]);
  for (let k = 1; k < keys.length; k++) {
    const [f1, v1] = keys[k];
    const [f0, v0] = keys[k - 1];
    if (frame <= f1) return f1 <= f0 ? v1 : v0 + (v1 - v0) * ((frame - f0) / (f1 - f0));
  }
  return 0;
};

const swellAt = (scenes: Scene[], frame: number) => {
  const starts = sceneStarts(scenes);
  const turn = scenes.findIndex((s) => s.turn);
  if (turn < 1) return null;
  const from = scenes[turn - 1].music ?? DEFAULT_MUSIC;
  const to = scenes[turn].music ?? DEFAULT_MUSIC;
  const start = starts[turn] - SWELL_LEAD;
  const end = starts[turn] + SWELL_LAND;
  if (frame <= start || frame >= end || to <= from) return null;
  return from + (to - from) * ((frame - start) / (end - start)) ** 1.5;
};

export const musicAt = (scenes: Scene[], frame: number) =>
  swellAt(scenes, frame) ?? levelAt(scenes, frame, (s) => s.music ?? DEFAULT_MUSIC);

export const roomAt = (scenes: Scene[], frame: number) => levelAt(scenes, frame, (s) => s.room ?? DEFAULT_ROOM);
