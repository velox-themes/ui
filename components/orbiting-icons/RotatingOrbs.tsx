// Orbiting Icons, free from Velox Themes. More sections and components: https://veloxthemes.com/components/orbiting-icons?utm_source=shadcn&utm_medium=registry
// Copyright (c) 2026 Velox Themes. MIT License, full text in LICENSE beside this file.
"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import { initRotatingOrbs } from "./initRotatingOrbs.js";
import "./RotatingOrbs.css";

type Font = { fontFamily: string; fontWeight: number; fontSize: number; letterSpacing: number };
type Path = { d: string; opacity?: number; stroke?: number };
type Glyph = { vb: string; paths: Path[] };

const BOLT: Path[] = [{ d: "M13.4 2.5 4.8 12.2a.7.7 0 0 0 .52 1.16h4.04l-1.3 7.38a.46.46 0 0 0 .8.38l8.9-9.9a.7.7 0 0 0-.52-1.17h-4.2l1.1-6.95a.46.46 0 0 0-.8-.6Z" }];
// The authored icons, 24×24; stroke is a stroke width.
const ICONS: Path[][] = [
  [{ d: "M12 2.6 21 7.5 12 12.4 3 7.5Z", opacity: 0.32 }, { d: "M3 7.5 12 12.4V21.6L3 16.7Z" }, { d: "M21 7.5 12 12.4V21.6L21 16.7Z", opacity: 0.72 }],
  [{ d: "M6 4.2h12a3.4 3.4 0 0 1 3.4 3.4v8.8a3.4 3.4 0 0 1 -3.4 3.4h-12a3.4 3.4 0 0 1 -3.4 -3.4v-8.8a3.4 3.4 0 0 1 3.4 -3.4Z", stroke: 2.1 }, { d: "M7.6 9.4 10.6 12l-3 2.6", stroke: 2.1 }, { d: "M13.2 14.8h3.4", stroke: 2.1 }],
  [{ d: "M12 2.8v18.4M2.8 12h18.4M5.5 5.5l13 13M18.5 5.5l-13 13", stroke: 2.1 }],
  [{ d: "M12 2.4 22 7.6 12 12.8 2 7.6Z" }, { d: "M12 15.1 3.9 10.9 2 11.9 12 17.1l10-5.2-1.9-1Z", opacity: 0.6 }, { d: "M12 19.4 3.9 15.2 2 16.2 12 21.4l10-5.2-1.9-1Z", opacity: 0.3 }],
  [{ d: "M3.4 12v0.1M8 7.6v8.8M12.8 3.6v16.8M17.6 7.2v9.6M22 11.1v1.8", stroke: 2.4 }],
  [{ d: "M12 7.4a4.6 4.6 0 1 0 0 9.2 4.6 4.6 0 0 0 0-9.2Z" }, { d: "M19.3 8.2c2.1.9 3.4 2.2 3.4 3.8 0 2.9-4.8 5.2-10.7 5.2S1.3 14.9 1.3 12c0-1.6 1.3-2.9 3.4-3.8", stroke: 2 }],
  [{ d: "M12 1.8 14.1 9 21.3 11.1 14.1 13.2 12 20.4 9.9 13.2 2.7 11.1 9.9 9Z" }],
  BOLT,
];
// Where each orb rests before the helper runs and after cleanup (x, y in the 720×400 design space).
const REST = [
  { x: 196, y: 0, depth: 0.87, z: 50000 },
  { x: 60.6, y: 93.2, depth: 0.994, z: 88042 },
  { x: -158.6, y: 57.6, depth: 0.946, z: 73511 },
  { x: -158.6, y: -57.6, depth: 0.794, z: 26489 },
  { x: 60.6, y: -93.2, depth: 0.746, z: 11958 },
  { x: -138.6, y: -69.3, depth: 0.778, z: 21716 },
  { x: 0, y: -98, depth: 0.74, z: 10000 },
  { x: 138.6, y: -69.3, depth: 0.778, z: 21716 },
];

/** An icon setting: "" keeps the authored icon; otherwise bare path data or { vb, mode, w, d[] } JSON. */
function glyphOf(text: string, authored: Path[]): Glyph {
  const fallback = { vb: "0 0 24 24", paths: authored };
  if (!text) return fallback;
  if (!text.startsWith("{")) return { vb: "0 0 24 24", paths: [{ d: text }] };
  try {
    const icon = JSON.parse(text);
    const d: string[] = Array.isArray(icon.d) ? icon.d.filter((entry: unknown) => typeof entry === "string" && entry.trim()) : [];
    const stroke = icon.mode === "stroke" ? Number(icon.w) || 2 : undefined;
    return d.length ? { vb: typeof icon.vb === "string" ? icon.vb : "0 0 24 24", paths: d.map(entry => ({ d: entry, stroke })) } : fallback;
  } catch {
    return fallback;
  }
}

function Icon({ glyph }: { glyph: Glyph }) {
  return (
    <svg className="velox-rotating-orbs__glyph" viewBox={glyph.vb} focusable="false">
      {glyph.paths.map((path, i) => path.stroke ? (
        <path key={i} d={path.d} fill="none" stroke="currentColor" strokeWidth={path.stroke} strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path key={i} d={path.d} fill="currentColor" opacity={path.opacity} />
      ))}
    </svg>
  );
}

export type RotatingOrbsProps = {
  orbCount?: number;
  labelFont?: Font;
  icon1?: string;
  name1?: string;
  icon2?: string;
  name2?: string;
  icon3?: string;
  name3?: string;
  icon4?: string;
  name4?: string;
  icon5?: string;
  name5?: string;
  icon6?: string;
  name6?: string;
  icon7?: string;
  name7?: string;
  icon8?: string;
  name8?: string;
  orbSize?: number;
  orbFill?: "gradient" | "solid";
  coreIcon?: string;
  hubSize?: number;
  orbMotion?: "orbit" | "float" | "static";
  speed?: number;
  direction?: "clockwise" | "counterclockwise";
  orbitTilt?: number;
  push?: number;
  pulseTime?: number;
  orb?: string;
  orbShade?: string;
  core?: string;
  pulse?: string;
  connector?: string;
  ink?: string;
  className?: string;
  style?: CSSProperties;
};

export default function RotatingOrbs({
  orbCount = 5,
  labelFont = { fontFamily: "Geist", fontWeight: 500, fontSize: 15, letterSpacing: 0 },
  icon1 = "",
  name1 = "Cube",
  icon2 = "",
  name2 = "Terminal",
  icon3 = "",
  name3 = "Burst",
  icon4 = "",
  name4 = "Layers",
  icon5 = "",
  name5 = "Signal",
  icon6 = "",
  name6 = "Orbit",
  icon7 = "",
  name7 = "Spark",
  icon8 = "",
  name8 = "Bolt",
  orbSize = 11.7,
  orbFill = "gradient",
  coreIcon = "",
  hubSize = 14.5,
  orbMotion = "orbit",
  speed = 24,
  direction = "clockwise",
  orbitTilt = 30,
  push = 52,
  pulseTime = 1.7,
  orb,
  orbShade,
  core,
  pulse,
  connector,
  ink,
  className = "",
  style,
}: RotatingOrbsProps) {
  const root = useRef<HTMLElement>(null);
  const count = Math.round(Math.min(8, Math.max(2, orbCount)));
  const icons = [icon1, icon2, icon3, icon4, icon5, icon6, icon7, icon8];
  const names = [name1, name2, name3, name4, name5, name6, name7, name8];
  // Every setting is live: the helper re-reads the root's custom properties and data attributes when they change.
  useEffect(() => {
    if (root.current) return initRotatingOrbs(root.current);
  }, []);
  const vars = {
    "--rotating-orbs-label-font": `"${labelFont.fontFamily}"`,
    "--rotating-orbs-label-font-weight": labelFont.fontWeight,
    "--rotating-orbs-label-font-spacing": `${labelFont.letterSpacing}px`,
    "--rotating-orbs-label-font-size-value": labelFont.fontSize,
    "--rotating-orbs-orb-size": `${orbSize}cqw`,
    "--rotating-orbs-hub-size": `${hubSize}cqw`,
    "--rotating-orbs-speed": `${speed}s`,
    "--rotating-orbs-tilt": `${orbitTilt}deg`,
    "--rotating-orbs-push": push,
    "--rotating-orbs-pulse-time": `${pulseTime}s`,
    "--rotating-orbs-surface": orb,
    "--rotating-orbs-surface-low": orbShade,
    "--rotating-orbs-accent": core,
    "--rotating-orbs-pulse": pulse,
    "--rotating-orbs-line": connector,
    "--rotating-orbs-ink": ink,
  } as CSSProperties;
  return (
    <section ref={root} className={`velox-rotating-orbs ${className}`} style={{ ...vars, ...style }} data-motion={orbMotion} data-direction={direction} data-orb-fill={orbFill} data-count={count}>
      <svg className="velox-rotating-orbs__lines" viewBox="0 0 720 400" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet">
        {REST.map((rest, i) => (
          <line key={i} className="velox-rotating-orbs__string" x1="360" y1="200" x2={360 + rest.x} y2={200 + rest.y} display={i < count ? undefined : "none"} />
        ))}
      </svg>
      <span className="velox-rotating-orbs__hub" aria-hidden="true">
        <Icon glyph={glyphOf(coreIcon, BOLT)} />
      </span>
      <svg className="velox-rotating-orbs__pulse" viewBox="0 0 720 400" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet" />
      <ul className="velox-rotating-orbs__ring">
        {REST.map((rest, i) => (
          <li key={i} className="velox-rotating-orbs__orbit" style={{ "--rotating-orbs-x": rest.x, "--rotating-orbs-y": rest.y, "--rotating-orbs-depth": rest.depth, zIndex: rest.z, display: i < count ? undefined : "none" } as CSSProperties}>
            <button className="velox-rotating-orbs__satellite" type="button" aria-pressed="false" aria-label={names[i]}>
              <span className="velox-rotating-orbs__mark" aria-hidden="true">
                <Icon glyph={glyphOf(icons[i], ICONS[i])} />
              </span>
              <span key={names[i]} className="velox-rotating-orbs__name" aria-hidden="true">{names[i]}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
