import { interpolate, useCurrentFrame } from "remotion";
import { c, clamp, sans } from "./keys";

export const Toggle = ({ at, offAt, label }: { at: number; offAt?: number; label?: string }) => {
  const frame = useCurrentFrame();
  const flip = (f: number) => interpolate(frame, [f, f + 6], [0, 1], clamp);
  const on = flip(at) - (offAt === undefined ? 0 : flip(offAt));
  const flash = Math.max(0, 1 - Math.abs(frame - at) / 10);
  const tint = on > 0.5;
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        height: 40,
        padding: label ? "0 16px 0 10px" : "0 10px",
        borderRadius: 20,
        border: `2px solid ${tint ? c.phos : "#ffffff40"}`,
        background: tint ? `${c.phos}26` : "rgba(8,13,15,0.6)",
        fontFamily: sans,
        fontWeight: 700,
        fontSize: 20,
        color: tint ? c.phos : c.ink2,
        scale: String(1 - flash * 0.06),
        boxShadow: tint ? `0 0 ${24 + flash * 30}px ${c.veil}66` : "none",
      }}
    >
      <div style={{ position: "relative", width: 34, height: 20, borderRadius: 10, background: tint ? c.phos : "#ffffff40" }}>
        <div style={{ position: "absolute", top: 3, left: 3 + on * 14, width: 14, height: 14, borderRadius: 7, background: c.screen }} />
      </div>
      {label}
    </div>
  );
};
