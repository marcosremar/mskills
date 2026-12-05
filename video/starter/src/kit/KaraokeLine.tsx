import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { c, sans } from "./keys";

export type TimedWord = { word: string; start: number; end: number };
type CaptionLike = { text: string; startMs: number; endMs: number };
type WhisperJson = { transcription: { text: string; offsets: { from: number; to: number } }[] };

export const toWords = (input: TimedWord[] | CaptionLike[] | WhisperJson): TimedWord[] => {
  const raw: TimedWord[] = Array.isArray(input)
    ? input.map((w) => ("startMs" in w ? { word: w.text, start: w.startMs / 1000, end: w.endMs / 1000 } : w))
    : input.transcription.map((s) => ({ word: s.text, start: s.offsets.from / 1000, end: s.offsets.to / 1000 }));
  return raw.map((w) => ({ ...w, word: w.word.trim() })).filter((w) => w.word && !/^\[.*\]$/.test(w.word));
};

type KaraokeProps = {
  words: TimedWord[];
  startFrame: number;
  l1?: string;
  picked?: number;
  slot?: { index: number; node: React.ReactNode };
  size?: number;
};

export const KaraokeLine = ({ words, startFrame, l1, picked, slot, size = 56 }: KaraokeProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = (frame - startFrame) / fps;
  const shadow = "0 2px 12px rgba(0,0,0,0.9)";
  return (
    <div style={{ textAlign: "center", fontFamily: sans }}>
      <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.12, textShadow: shadow }}>
        {words.map((w, i) => {
          const active = t >= w.start && t < w.end;
          const said = t >= w.end;
          const isPicked = picked === i;
          return (
            <span key={i} style={{ position: "relative", display: "inline-block", marginRight: i < words.length - 1 ? "0.28em" : 0 }}>
              <span
                style={{
                  color: active || isPicked ? c.phos : said ? c.ink : c.ink2,
                  borderBottom: `${Math.max(3, size / 16)}px solid ${isPicked ? c.phos : "transparent"}`,
                }}
              >
                {w.word}
              </span>
              {slot && slot.index === i ? slot.node : null}
            </span>
          );
        })}
      </div>
      {l1 ? <div style={{ fontSize: size * 0.7, color: c.ink, opacity: 0.86, marginTop: size * 0.15, textShadow: shadow }}>{l1}</div> : null}
    </div>
  );
};
