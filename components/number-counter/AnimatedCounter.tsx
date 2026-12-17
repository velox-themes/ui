// Number Counter, free from Velox Themes. More sections and components: https://veloxthemes.com/components/number-counter?utm_source=shadcn&utm_medium=registry
// Copyright (c) 2026 Velox Themes. MIT License, full text in LICENSE beside this file.
"use client";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import "./AnimatedCounter.css";

type Props = {
  start?: number;
  end?: number;
  speed?: number;
  loop?: boolean;
  increment?: "integer" | "decimal";
  separator?: "comma" | "period" | "none";
  prefix?: string;
  suffix?: string;
  startOnViewport?: boolean;
  restartOnViewport?: boolean;
  style?: CSSProperties;
  prefixStyle?: CSSProperties;
  suffixStyle?: CSSProperties;
};

// Runs before paint in the browser, so reduced motion shows the final value from the first frame.
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const BASE_STYLE: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 4,
  // Design system roles (--vx-*) when a block sets them, otherwise the original look (as the Copy HTML).
  fontFamily: "var(--vx-font-display, Inter, sans-serif)",
  fontSize: "var(--vx-display-size, 120px)",
  fontWeight: "var(--vx-display-weight, 500)" as CSSProperties["fontWeight"],
  lineHeight: "var(--vx-display-leading, 1)",
  letterSpacing: "var(--vx-display-tracking, -.07em)",
  color: "var(--vx-text, #D3D3D3)",
};

/** Stepped counter; speed is milliseconds per step, not total duration. */
export default function AnimatedCounter({
  start = 0,
  end = 100,
  speed = 50,
  loop = false,
  increment = "integer",
  separator = "comma",
  prefix = "",
  suffix = "",
  startOnViewport = false,
  restartOnViewport = false,
  style,
  prefixStyle,
  suffixStyle,
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const [count, setCount] = useState(start);
  useBrowserLayoutEffect(() => {
    const target = ref.current;
    if (!target) return;
    const from = Number.isFinite(start) ? start : 0;
    const to = Number.isFinite(end) ? end : 100;
    const delay = Math.max(16, Number.isFinite(speed) ? speed : 50);
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let value = from;
    let visible = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      clearTimeout(timer);
      if (media.matches || from === to || (startOnViewport && !visible) || (value === to && !loop)) return;
      timer = setTimeout(() => {
        if (value === to) {
          value = from;
        } else {
          const step = (increment === "decimal" ? 0.1 : 1) * Math.sign(to - from);
          const next = Number((value + step).toFixed(2));
          value = step > 0 ? Math.min(next, to) : Math.max(next, to);
        }
        setCount(value);
        schedule();
      }, delay);
    };
    const reset = () => {
      value = media.matches ? to : from;
      setCount(value);
      schedule();
    };
    const observer = new IntersectionObserver(([entry]) => {
      const entered = entry.isIntersecting && !visible;
      visible = entry.isIntersecting;
      if (entered && restartOnViewport) reset();
      else schedule();
    });
    reset();
    observer.observe(target);
    media.addEventListener("change", reset);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      media.removeEventListener("change", reset);
    };
  }, [start, end, speed, loop, increment, startOnViewport, restartOnViewport]);
  const format = (value: number) => {
    if (separator === "none") return value.toFixed(increment === "decimal" ? 1 : 0);
    const text = value.toLocaleString("en-US", { maximumFractionDigits: 2 });
    return separator === "period" ? text.replace(/,/g, ".") : text;
  };
  return (
    <span ref={ref} role="img" aria-label={`${prefix}${format(Number.isFinite(end) ? end : 100)}${suffix}`} style={{ ...BASE_STYLE, ...style }}>
      {prefix && <span aria-hidden="true" style={prefixStyle}>{prefix}</span>}
      <span aria-hidden="true">{format(count)}</span>
      {suffix && <span aria-hidden="true" style={suffixStyle}>{suffix}</span>}
    </span>
  );
}
