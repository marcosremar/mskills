import { demo, FPS, type Scene } from "../src/storyboard";

const MAX_WPS = 2.9;
const MIN_WPS = 2.1;
const problems: string[] = [];
const words = (t = "") => t.split(/\s+/).filter(Boolean).length;
const scenes: Scene[] = demo.scenes;

scenes.forEach((s, i) => {
  const w = words(s.vo);
  const speech = s.seconds - 1;
  if (s.vo && w / speech > MAX_WPS) problems.push(`${s.id}: ${w} words in ${s.seconds}s, over ${MAX_WPS} words/s; cut words or lengthen`);
  if (s.vo && /\d/.test(s.vo)) problems.push(`${s.id}: digits in VO; write numbers as words`);
  if (i === 0 && s.vo && words(s.vo.split(/[.!?]/)[0]) > 8) problems.push(`${s.id}: first sentence over 8 words`);
  if (s.seconds * FPS > 4 * FPS && !s.vo && s.kind !== "end") problems.push(`${s.id}: over 4 s with no VO; check something new happens`);
});
const end = scenes[scenes.length - 1];
if (!end || end.kind !== "end" || end.seconds < 2.5) problems.push("end card missing or under 2.5 s");
const total = scenes.reduce((a, s) => a + words(s.vo), 0);
const seconds = scenes.reduce((a, s) => a + s.seconds, 0);
const seams = scenes.slice(1).map((s) => s.seam ?? "left");
const lateral = new Set(seams.filter((s) => s !== "push" && s !== "pull" && s !== "cut"));
const commonest = Math.max(0, ...[...new Set(seams)].map((k) => seams.filter((s) => s === k).length));
if (seams.length >= 5 && commonest / seams.length > 0.6) problems.push(`${commonest} of ${seams.length} seams are the same kind; mix hard cuts on the beat with one or two moves that mean something`);
if (lateral.size > 1) problems.push(`seams change direction (${[...lateral].join(", ")}); keep one main direction, save others for meaning`);
for (let i = 2; i < scenes.length; i++)
  if (scenes[i].kind === scenes[i - 1].kind && scenes[i].kind === scenes[i - 2].kind) problems.push(`${scenes[i].id}: three ${scenes[i].kind} scenes in a row`);

console.log(`${scenes.length} scenes, ${seconds.toFixed(1)} s, ${total} VO words (${(total / seconds).toFixed(2)} words/s overall, target ${MIN_WPS}-2.5)`);
console.log(problems.length ? problems.map((p) => `FAIL ${p}`).join("\n") : "ok");
process.exit(problems.length ? 1 : 0);
