import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ease } from "./motion";
import { overlays } from "./overlays";
import { c, Grain } from "./scenes";
import type { Grade, Move } from "./storyboard";

export const grades: Record<Grade, string> = {
  neutral: "none",
  cold: "saturate(0.72) brightness(0.95)",
  tense: "saturate(0.85) contrast(1.06) brightness(0.92)",
  warm: "saturate(1.12) sepia(0.08) brightness(1.03)",
};

export const PlateScene = ({ image, move, grade = "neutral", overlay }: { image: string; move: Move; grade?: Grade; overlay?: string }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();
  const w = Math.max(width, (height * 16) / 9);
  const h = (w * 9) / 16;
  const hold = move.hold ?? 0;
  const linear = interpolate(frame, [0, durationInFrames], [0, 1], { extrapolateRight: "clamp" });
  const t = hold ? ease.move(Math.min(1, Math.max(0, (linear - hold) / (1 - hold)))) : linear;
  const [s0, x0, y0] = move.from;
  const [s1, x1, y1] = move.to;
  const Over: React.FC | undefined = overlay ? overlays[overlay] : undefined;
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: c.screen }}>
      <AbsoluteFill
        style={{
          filter: grades[grade],
          translate: `${Math.sin(frame / 47) * 7}px ${Math.cos(frame / 61) * 5}px`,
          scale: String(s0 + (s1 - s0) * t),
          transformOrigin: `${x0 + (x1 - x0) * t}% ${y0 + (y1 - y0) * t}%`,
        }}
      >
        <div style={{ position: "absolute", width: 1920, height: 1080, left: (width - w) / 2, top: (height - h) / 2, scale: String(w / 1920), transformOrigin: "0 0" }}>
          <Img src={staticFile(image)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          {Over ? <Over /> : null}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.28) 100%)" }} />
      <Grain />
    </AbsoluteFill>
  );
};
