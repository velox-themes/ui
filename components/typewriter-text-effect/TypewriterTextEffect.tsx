// Typewriter Text Effect, free from Velox Themes. More sections and components: https://veloxthemes.com/components/typewriter-text-effect?utm_source=shadcn&utm_medium=registry
// Copyright (c) 2026 Velox Themes. MIT License, full text in LICENSE beside this file.
"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import { mount } from "./typewriter-text.js";
import "./typewriter-text.css";

export type TypewriterTextEffectProps = {
  /** Heading font (default in the prop table above). */
  headingFont?: { fontFamily: string; fontWeight: number; fontSize: number; letterSpacing: number };
  /** Text before (default in the prop table above). */
  prefix?: string;
  /** Text after (default in the prop table above). */
  suffix?: string;
  /** Alignment (default in the prop table above). */
  align?: "left" | "center";
  /** Word count (default in the prop table above). */
  wordCount?: number;
  /** Typed word font (default in the prop table above). */
  wordFont?: { fontFamily: string; fontWeight: number; fontSize: number; letterSpacing: number };
  /** Typed word style (default in the prop table above). */
  wordStyle?: "italic" | "normal";
  /** Word 1 (default in the prop table above). */
  word1?: string;
  /** Word 2 (default in the prop table above). */
  word2?: string;
  /** Word 3 (default in the prop table above). */
  word3?: string;
  /** Word 4 (default in the prop table above). */
  word4?: string;
  /** Word 5 (default in the prop table above). */
  word5?: string;
  /** Typing speed (default in the prop table above). */
  typeSpeed?: number;
  /** Erasing speed (default in the prop table above). */
  deleteSpeed?: number;
  /** Hold time (default in the prop table above). */
  hold?: number;
  /** Pause between words (default in the prop table above). */
  gap?: number;
  /** Cursor (default in the prop table above). */
  cursor?: "on" | "off";
  /** Cursor width (default in the prop table above). */
  cursorWidth?: number;
  /** Cursor height (default in the prop table above). */
  cursorHeight?: number;
  /** Cursor radius (default in the prop table above). */
  cursorRadius?: number;
  /** Background (default in the prop table above). */
  background?: string;
  /** Heading (default in the prop table above). */
  ink?: string;
  /** Typed word (default in the prop table above). */
  wordInk?: string;
  /** Cursor (default in the prop table above). */
  cursorColor?: string;
};

type Control = { id: keyof TypewriterTextEffectProps; images?: boolean; font?: boolean; var?: string; suffix?: string; attr?: string; text?: string; remount?: boolean; default: unknown };
// How each prop reaches the markup: a CSS variable, an attribute or an element's text. An images
// list fills every <img data-image-index="i"> with picture i % list.length.
const CONTROLS: Control[] = [
  {"id":"headingFont","font":true,"var":"--typewriter-text-heading-font","default":{"fontFamily":"Libre Caslon Condensed","fontWeight":400,"fontSize":72,"letterSpacing":0}},
  {"id":"prefix","text":".velox-typewriter-text__prefix","default":"Write"},
  {"id":"suffix","text":".velox-typewriter-text__suffix","default":""},
  {"id":"align","attr":"data-align","default":"center"},
  {"id":"wordCount","var":"--typewriter-text-count","default":3},
  {"id":"wordFont","font":true,"var":"--typewriter-text-word-font","default":{"fontFamily":"Libre Caslon Condensed","fontWeight":400,"fontSize":72,"letterSpacing":0}},
  {"id":"wordStyle","attr":"data-word-style","default":"italic"},
  {"id":"word1","text":".velox-typewriter-text__word--1","default":"Smarter"},
  {"id":"word2","text":".velox-typewriter-text__word--2","default":"Easier"},
  {"id":"word3","text":".velox-typewriter-text__word--3","default":"Faster"},
  {"id":"word4","text":".velox-typewriter-text__word--4","default":"Clearer"},
  {"id":"word5","text":".velox-typewriter-text__word--5","default":"Bolder"},
  {"id":"typeSpeed","var":"--typewriter-text-type-speed","default":80},
  {"id":"deleteSpeed","var":"--typewriter-text-delete-speed","default":50},
  {"id":"hold","var":"--typewriter-text-hold","default":2},
  {"id":"gap","var":"--typewriter-text-gap","default":0.2},
  {"id":"cursor","attr":"data-cursor","default":"on"},
  {"id":"cursorWidth","var":"--typewriter-text-cursor-width","suffix":"px","default":6},
  {"id":"cursorHeight","var":"--typewriter-text-cursor-height","default":100},
  {"id":"cursorRadius","var":"--typewriter-text-cursor-radius","suffix":"px","default":0},
  {"id":"background","var":"--typewriter-text-bg","default":"#020202"},
  {"id":"ink","var":"--typewriter-text-ink","default":"#f2f2f2"},
  {"id":"wordInk","var":"--typewriter-text-word-ink","default":"#f2f2f2"},
  {"id":"cursorColor","var":"--typewriter-text-cursor","default":"#ff733a"}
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

/** Typewriter Text Effect. The behaviour lives in typewriter-text.js; this file renders the markup and passes props in. */
export default function TypewriterTextEffect(props: TypewriterTextEffectProps) {
  const root = useRef<HTMLElementTagNameMap["div"]>(null);
  const values = CONTROLS.map(control => props[control.id] ?? control.default);
  const key = JSON.stringify(CONTROLS.map((control, i) => props[control.id] === undefined ? null : values[i]));
  const remountKey = JSON.stringify(CONTROLS.map((control, i) => control.remount ? values[i] : null));
  // Settings first: mount reads some of them once, and re-runs when those change.
  useEffect(() => { CONTROLS.forEach((control, i) => control.var && props[control.id] === undefined ? clear(root.current!, control) : apply(root.current!, control, values[i])); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => mount(root.current!), [remountKey]);
  return (
    <div className="velox-typewriter-text" data-align="center" data-cursor="on" data-word-style="italic" ref={root}>
      <h2 className="velox-typewriter-text__heading">
        <span className="velox-typewriter-text__line">
          <span className="velox-typewriter-text__prefix">Write</span>
          <span className="velox-typewriter-text__typing" aria-hidden="true"><span className="velox-typewriter-text__typed">Smarter</span><span className="velox-typewriter-text__cursor"></span></span>
          <span className="velox-typewriter-text__words">
            <span className="velox-typewriter-text__word velox-typewriter-text__word--1">Smarter</span>
            <span className="velox-typewriter-text__word velox-typewriter-text__word--2" aria-hidden="true">Easier</span>
            <span className="velox-typewriter-text__word velox-typewriter-text__word--3" aria-hidden="true">Faster</span>
            <span className="velox-typewriter-text__word velox-typewriter-text__word--4" aria-hidden="true">Clearer</span>
            <span className="velox-typewriter-text__word velox-typewriter-text__word--5" aria-hidden="true">Bolder</span>
          </span>
        </span>
        <span className="velox-typewriter-text__suffix"></span>
      </h2>
    </div>
  );
}
