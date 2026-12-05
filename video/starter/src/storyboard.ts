export type Scene =
  | { id: string; kind: "title"; seconds: number; kicker: string; headline: string; vo?: string }
  | { id: string; kind: "point"; seconds: number; headline: string; keywords: string[]; vo?: string }
  | { id: string; kind: "screen"; seconds: number; headline: string; image: string; label?: string; vo?: string }
  | { id: string; kind: "end"; seconds: number; cta: string; url: string; vo?: string };

export type VideoProps = {
  scenes: Scene[];
  captions: boolean;
  voiceover?: string;
  music?: string;
};

export const FPS = 30;
export const TRANSITION_FRAMES = 12;

export const totalFrames = (scenes: Scene[]) =>
  scenes.reduce((sum, s) => sum + Math.round(s.seconds * FPS), 0) -
  TRANSITION_FRAMES * Math.max(0, scenes.length - 1);

export const demo: VideoProps = {
  captions: true,
  scenes: [
    {
      id: "hook",
      kind: "title",
      seconds: 4,
      kicker: "ucast.me",
      headline: "Speech, written and translated.",
      vo: "You talk. Everyone reads it, in their own language.",
    },
    {
      id: "problem",
      kind: "point",
      seconds: 5,
      headline: "Half the room misses the talk",
      keywords: ["Other language", "Bad audio", "No subtitles"],
      vo: "In a talk or a class, part of the room never follows: wrong language, bad audio, no subtitles.",
    },
    {
      id: "demo",
      kind: "screen",
      seconds: 5,
      headline: "Subtitles on the big screen and on every phone",
      image: "screen.png",
      label: "ucast.me Live",
      vo: "ucast.me Live puts the translated subtitle on the projector and on every phone in the room.",
    },
    {
      id: "end",
      kind: "end",
      seconds: 4,
      cta: "Try it for 7 days",
      url: "ucast.me",
      vo: "Try it free for seven days at ucast.me.",
    },
  ],
};
