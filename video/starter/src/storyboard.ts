import type { Seam } from "./seams";

export type Scene = { seam?: Seam } & (
  | { id: string; kind: "title"; seconds: number; kicker: string; headline: string; vo?: string }
  | { id: string; kind: "point"; seconds: number; headline: string; keywords: string[]; vo?: string }
  | { id: string; kind: "screen"; seconds: number; headline: string; image: string; label?: string; vo?: string }
  | { id: string; kind: "end"; seconds: number; cta: string; url: string; vo?: string }
);

export type VideoProps = {
  scenes: Scene[];
  captions: boolean;
  voiceover?: string;
  music?: string;
};

export const FPS = 30;
export const TRANSITION_FRAMES = 18;

export const totalFrames = (scenes: Scene[]) =>
  scenes.reduce((sum, s) => sum + Math.round(s.seconds * FPS), 0) -
  TRANSITION_FRAMES * scenes.slice(1).filter((s) => s.seam !== "cut").length;

export const demo: VideoProps = {
  captions: true,
  scenes: [
    {
      id: "hook",
      kind: "title",
      seconds: 4,
      kicker: "ucast.me",
      headline: "Speech, written and translated.",
      vo: "You talk. Everyone reads it.",
    },
    {
      id: "problem",
      kind: "point",
      seam: "left",
      seconds: 5,
      headline: "Half the room misses the talk",
      keywords: ["Other language", "Bad audio", "No subtitles"],
      vo: "In every talk, part of the room never follows.",
    },
    {
      id: "demo",
      kind: "screen",
      seam: "left",
      seconds: 5,
      headline: "Subtitles on the big screen and on every phone",
      image: "screen.png",
      label: "ucast.me Live",
      vo: "The translated subtitle, on the big screen and on every phone.",
    },
    {
      id: "end",
      kind: "end",
      seam: "pull",
      seconds: 4,
      cta: "Try it for 7 days",
      url: "ucast.me",
      vo: "Try it free for seven days at ucast.me.",
    },
  ],
};
