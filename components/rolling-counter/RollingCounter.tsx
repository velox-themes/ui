// Rolling Counter, free from Velox Themes. More sections and components: https://veloxthemes.com/components/rolling-counter?utm_source=shadcn&utm_medium=registry
// Copyright (c) 2026 Velox Themes. MIT License, full text in LICENSE beside this file.
"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import { mount } from "./rolling-counter.js";
import "./rolling-counter.css";

export type RollingCounterProps = {
  /** Number font. Default {"fontFamily":"Geist","fontWeight":600,"fontSize":96,"letterSpacing":-3.84}. */
  numberFont?: { fontFamily: string; fontWeight: number; fontSize: number; letterSpacing: number };
  /** Prefix. Default "$". */
  prefix?: string;
  /** Number. Default "24,900". */
  number?: string;
  /** Suffix. Default "". */
  suffix?: string;
  /** Roll time. Default 1.4. */
  rollTime?: number;
  /** Bounce. Default 15. */
  bounce?: number;
  /** Extra spins. Default 2. */
  spins?: number;
  /** Replay. Default "once". */
  replay?: "once" | "always";
  /** Background. Default "#f1f1f1". */
  background?: string;
  /** Number. Default "#0a0a0a". */
  numberColor?: string;
  /** Prefix and suffix. Default "#a0a0a0". */
  affixColor?: string;
};

type Control = { id: keyof RollingCounterProps; images?: boolean; font?: boolean; var?: string; suffix?: string; attr?: string; text?: string; remount?: boolean; default: unknown };
// How each prop reaches the markup: a CSS variable, an attribute or an element's text. An images
// list fills every <img data-image-index="i"> with picture i % list.length.
const CONTROLS: Control[] = [
  {
    "id": "numberFont",
    "font": true,
    "var": "--rolling-counter-font",
    "default": {
      "fontFamily": "Geist",
      "fontWeight": 600,
      "fontSize": 96,
      "letterSpacing": -3.84
    }
  },
  {
    "id": "prefix",
    "text": ".velox-rolling-counter__prefix",
    "default": "$"
  },
  {
    "id": "number",
    "text": ".velox-rolling-counter__number",
    "remount": true,
    "default": "24,900"
  },
  {
    "id": "suffix",
    "text": ".velox-rolling-counter__suffix",
    "default": ""
  },
  {
    "id": "rollTime",
    "var": "--rolling-counter-roll-time",
    "default": 1.4
  },
  {
    "id": "bounce",
    "var": "--rolling-counter-bounce",
    "default": 15
  },
  {
    "id": "spins",
    "var": "--rolling-counter-spins",
    "default": 2
  },
  {
    "id": "replay",
    "attr": "data-replay",
    "default": "once"
  },
  {
    "id": "background",
    "var": "--rolling-counter-bg",
    "default": "#f1f1f1"
  },
  {
    "id": "numberColor",
    "var": "--rolling-counter-ink",
    "default": "#0a0a0a"
  },
  {
    "id": "affixColor",
    "var": "--rolling-counter-affix",
    "default": "#a0a0a0"
  }
];

/** A setting left unset keeps the stylesheet's value, so the page's design-system roles (--vx-*) show through. */
function clear(root: HTMLElement, control: Control) {
  for (const suffix of control.font ? ["", "-weight", "-size", "-spacing", "-size-value"] : [""]) root.style.removeProperty(control.var + suffix);
}

function apply(root: HTMLElement, control: Control, value: unknown) {
  // A font: the quoted family plus weight, size, spacing and plain-number size variables (load a non-default Google font in the page).
  if (control.font) {
    const font = value as { fontFamily: string; fontWeight: number; fontSize: number; letterSpacing: number };
    root.style.setProperty(control.var!, `"${font.fontFamily}"`);
    root.style.setProperty(`${control.var}-weight`, String(font.fontWeight));
    root.style.setProperty(`${control.var}-size`, `${font.fontSize}px`);
    root.style.setProperty(`${control.var}-spacing`, `${font.letterSpacing}px`);
    root.style.setProperty(`${control.var}-size-value`, String(font.fontSize));
  } else if (control.var) root.style.setProperty(control.var, `${value}${control.suffix ?? ""}`);
  else if (control.attr) root.setAttribute(control.attr, String(value));
  else if (control.text) root.querySelectorAll(control.text).forEach(element => { element.textContent = String(value); });
  else if (control.images) root.querySelectorAll<HTMLImageElement>("img[data-image-index]").forEach(image => {
    // Assigning the same source still reloads the image: skip unchanged ones.
    const list = value as string[], next = list[Number(image.dataset.imageIndex) % list.length];
    if (image.getAttribute("src") !== next) image.src = next;
  });
}

/** Rolling Counter. The behaviour lives in rolling-counter.js; this file renders the markup and passes props in. */
export default function RollingCounter(props: RollingCounterProps) {
  const root = useRef<HTMLElementTagNameMap["div"]>(null);
  const values = CONTROLS.map(control => props[control.id] ?? control.default);
  const key = JSON.stringify(CONTROLS.map((control, i) => props[control.id] === undefined ? null : values[i]));
  const remountKey = JSON.stringify(CONTROLS.map((control, i) => control.remount ? values[i] : null));
  // Settings first: mount reads some of them once, and re-runs when those change.
  useEffect(() => { CONTROLS.forEach((control, i) => control.var && props[control.id] === undefined ? clear(root.current!, control) : apply(root.current!, control, values[i])); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => mount(root.current!), [remountKey]);
  return (
    <div className="velox-rolling-counter" data-replay="once" ref={root}>
      <p className="velox-rolling-counter__value"><span className="velox-rolling-counter__affix velox-rolling-counter__prefix">$</span><span className="velox-rolling-counter__number">24,900</span><span className="velox-rolling-counter__digits" aria-hidden="true"></span><span className="velox-rolling-counter__affix velox-rolling-counter__suffix"></span></p>
    </div>
  );
}
