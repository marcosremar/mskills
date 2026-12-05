import { loadFont as loadSans } from "@remotion/google-fonts/Archivo";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { brand } from "./brand";
import { dur, ease, stagger } from "./motion";

const sans = loadSans("normal", { weights: ["400", "700"], subsets: ["latin"] }).fontFamily;
const mono = loadMono("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const c = brand.colors;

const useUnit = () => {
  const { width, height } = useVideoConfig();
  return Math.min(width, height) / 1080;
};

const usePortrait = () => {
  const { width, height } = useVideoConfig();
  return height > width;
};

const useProgress = (delay: number, length: number = dur.medium) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [delay, delay + length], [0, 1], {
    easing: ease.enter,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
};

const Rise = ({ delay = 0, children }: { delay?: number; children: React.ReactNode }) => {
  const p = useProgress(delay);
  return <div style={{ opacity: p, translate: `0 ${(1 - p) * 24}px` }}>{children}</div>;
};

const Word = ({ text, delay }: { text: string; delay: number }) => {
  const p = useProgress(delay);
  return (
    <span style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom", paddingBottom: "0.08em" }}>
      <span style={{ display: "inline-block", translate: `0 ${(1 - p) * 110}%` }}>{text}&nbsp;</span>
    </span>
  );
};

const Headline = ({ text, size = 96, delay = 0, accent }: { text: string; size?: number; delay?: number; accent?: string }) => {
  const u = useUnit();
  return (
    <div style={{ fontSize: size * u, fontWeight: 700, lineHeight: 1.06, letterSpacing: "-0.02em", maxWidth: 1500 * u }}>
      {text.split(" ").map((w, i) => (
        <span key={i} style={{ color: accent && w.includes(accent) ? c.phos : c.ink }}>
          <Word text={w} delay={delay + i * stagger.word} />
        </span>
      ))}
    </div>
  );
};

const Grain = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.06, pointerEvents: "none" }}>
      <svg width="100%" height="100%">
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={Math.floor(frame / 2)} />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

const Backdrop = () => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 90) * 6;
  return (
    <>
      <AbsoluteFill
        style={{
          background: `radial-gradient(60% 55% at ${30 + drift}% ${35 - drift / 2}%, ${c.veil}33 0%, transparent 70%), ${c.screen}`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.45) 100%)" }} />
    </>
  );
};

const Frame = ({ children, center = false }: { children: React.ReactNode; center?: boolean }) => {
  const u = useUnit();
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const push = interpolate(frame, [0, durationInFrames], [1, 1.03]);
  return (
    <AbsoluteFill style={{ fontFamily: sans, color: c.ink }}>
      <Backdrop />
      <AbsoluteFill
        style={{
          scale: String(push),
          padding: `${110 * u}px ${96 * u}px`,
          justifyContent: "center",
          alignItems: center ? "center" : "flex-start",
          textAlign: center ? "center" : "left",
        }}
      >
        {children}
      </AbsoluteFill>
      <Grain />
    </AbsoluteFill>
  );
};

const Kicker = ({ text }: { text: string }) => {
  const u = useUnit();
  return (
    <div style={{ fontFamily: mono, fontSize: 32 * u, color: c.phos, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 28 * u }}>
      {text}
    </div>
  );
};

export const TitleScene = ({ kicker, headline }: { kicker: string; headline: string }) => (
  <Frame>
    <Rise>
      <Kicker text={kicker} />
    </Rise>
    <Headline text={headline} size={128} delay={6} />
  </Frame>
);

export const PointScene = ({ headline, keywords }: { headline: string; keywords: string[] }) => {
  const u = useUnit();
  const start = headline.split(" ").length * stagger.word + 6;
  return (
    <Frame>
      <Headline text={headline} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 20 * u, marginTop: 56 * u }}>
        {keywords.map((k, i) => (
          <Rise key={k} delay={start + i * stagger.item}>
            <div
              style={{
                fontFamily: mono,
                fontSize: 40 * u,
                color: c.phos,
                border: `2px solid ${c.line}`,
                backgroundColor: `${c.panel}cc`,
                borderRadius: 14 * u,
                padding: `${16 * u}px ${28 * u}px`,
              }}
            >
              {k}
            </div>
          </Rise>
        ))}
      </div>
    </Frame>
  );
};

export const ScreenScene = ({ headline, image, label }: { headline: string; image: string; label?: string }) => {
  const u = useUnit();
  const portrait = usePortrait();
  const p = useProgress(8, dur.long);
  return (
    <Frame>
      <Headline text={headline} size={64} />
      <div
        style={{
          marginTop: 44 * u,
          width: portrait ? "100%" : "62%",
          aspectRatio: "16 / 9",
          borderRadius: 20 * u,
          overflow: "hidden",
          border: `2px solid ${c.line}`,
          boxShadow: `0 ${30 * u}px ${80 * u}px rgba(0,0,0,0.5), 0 0 ${70 * u}px ${c.veil}40`,
          position: "relative",
          opacity: p,
          translate: `0 ${(1 - p) * 60 * u}px`,
          scale: String(0.94 + p * 0.06),
        }}
      >
        <Img src={staticFile(image)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        {label ? (
          <div
            style={{
              position: "absolute",
              left: 24 * u,
              top: 24 * u,
              fontFamily: mono,
              fontSize: 26 * u,
              backgroundColor: c.screen,
              color: c.phos,
              padding: `${8 * u}px ${16 * u}px`,
              borderRadius: 8 * u,
            }}
          >
            {label}
          </div>
        ) : null}
      </div>
    </Frame>
  );
};

export const EndScene = ({ cta, url }: { cta: string; url: string }) => {
  const u = useUnit();
  const logo = useProgress(0, dur.long);
  return (
    <Frame center>
      <div style={{ opacity: logo, scale: String(0.85 + logo * 0.15), marginBottom: 40 * u }}>
        <Img src={staticFile("logo.svg")} style={{ width: 170 * u, height: 170 * u, filter: `drop-shadow(0 0 ${30 * u}px ${c.veil})` }} />
      </div>
      <Headline text={cta} size={88} delay={10} />
      <Rise delay={22}>
        <div style={{ fontFamily: mono, fontSize: 48 * u, color: c.phos, marginTop: 24 * u }}>{url}</div>
      </Rise>
    </Frame>
  );
};

export const Caption = ({ text }: { text: string }) => {
  const u = useUnit();
  const portrait = usePortrait();
  const p = useProgress(4, dur.short);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: (portrait ? 330 : 54) * u }}>
      <div
        style={{
          opacity: p,
          maxWidth: "80%",
          fontFamily: sans,
          fontSize: 34 * u,
          lineHeight: 1.3,
          textAlign: "center",
          color: c.ink,
          backgroundColor: "rgba(8,13,15,0.8)",
          padding: `${10 * u}px ${22 * u}px`,
          borderRadius: 10 * u,
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};
