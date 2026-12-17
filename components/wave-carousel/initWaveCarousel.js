// Wave Carousel, free from Velox Themes. More sections and components: https://veloxthemes.com/components/wave-carousel?utm_source=shadcn&utm_medium=registry
// Copyright (c) 2026 Velox Themes. MIT License, full text in LICENSE beside this file.
const TICK_MIN = 9;
const TICK_MAX = 26;
const TICK_SIGMA = 2.1;
const MARK_EXTRA = 7;
const TICK_BOX = 33;
const TICKS_PER_SLIDE = 7;
const FADE_FROM = 2.4;
const FADE_SPAN = 1.2;
const FLICK_MS = 160;
const SOUND_GAP_MS = 28;
const SOUND_SLEEP_MS = 1000;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const bump = (distance, sigma) => Math.exp(-(distance * distance) / (2 * sigma * sigma));
const easeOut = t => 1 - Math.pow(1 - t, 4);

export function initWaveCarousel(root, { gap, falloff, smallest, snap }) {
  const owner = root.ownerDocument;
  const host = owner.defaultView;
  const abort = new AbortController();
  const { signal } = abort;
  const slides = [...root.querySelectorAll(".velox-wave-carousel__slide")];
  const cards = slides.map(slide => slide.querySelector(".velox-wave-carousel__card"));
  const ticks = [...root.querySelectorAll(".velox-wave-carousel__tick")];
  const label = root.querySelector(".velox-wave-carousel__label");
  const name = root.querySelector(".velox-wave-carousel__name");
  const stage = root.querySelector(".velox-wave-carousel__stage");
  const count = slides.length;
  const authoredName = name.textContent;
  const startIndex = Math.max(0, cards.findIndex(card => card.getAttribute("aria-current") === "true"));
  const names = cards.map(card => card.querySelector(".velox-wave-carousel__title").textContent);
  const scaleAt = distance => smallest + (1 - smallest) * bump(distance, falloff);
  const reducedMotion = host.matchMedia("(prefers-reduced-motion: reduce)");
  let audio = null;
  let noise = null;
  let sleep = 0;
  let lastSound = -Infinity;
  let lastTick = startIndex * TICKS_PER_SLIDE;
  let p = startIndex;
  let target = p;
  let current = startIndex;
  let tween = null;
  let raf = 0;

  // Registered before any listener, so a failed setup still releases everything.
  const dispose = () => {
    abort.abort();
    host.cancelAnimationFrame(raf);
    host.clearTimeout(sleep);
    audio?.close().catch(() => {});
    audio = null;
    root.removeAttribute("data-dragging");
    for (const element of [...slides, ...ticks, label]) element.removeAttribute("style");
    name.textContent = authoredName;
    cards.forEach((card, i) => i === startIndex ? card.setAttribute("aria-current", "true") : card.removeAttribute("aria-current"));
  };

  // Audio may start only after a gesture inside the carousel; data-sound and data-volume are read at play time.
  const soundOn = () => root.dataset.sound !== "false";
  const wake = () => {
    if (!soundOn() || signal.aborted) return;
    if (!audio) {
      try {
        audio = new AudioContext();
      } catch {
        return;
      }
      noise = audio.createBuffer(1, Math.round(audio.sampleRate * 0.03), audio.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 2);
    }
    if (audio.state === "suspended") audio.resume().catch(() => {});
  };
  const click = mark => {
    if (!audio || audio.state === "closed" || !soundOn()) return;
    const volume = clamp(Number(root.dataset.volume) || 0, 0, 100) / 100;
    const now = performance.now();
    if (volume <= 0 || (!mark && now - lastSound < SOUND_GAP_MS)) return;
    lastSound = now;
    const t = audio.currentTime;
    const decay = mark ? 0.05 : 0.025;
    const source = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    const gain = audio.createGain();
    source.buffer = noise;
    filter.type = "bandpass";
    filter.frequency.value = mark ? 1800 : 3200;
    filter.Q.value = 1.2;
    gain.gain.setValueAtTime((mark ? 0.5 : 0.28) * volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    source.connect(filter).connect(gain).connect(audio.destination);
    source.start(t);
    source.stop(t + decay + 0.01);
    if (mark) {
      const tone = audio.createOscillator();
      const toneGain = audio.createGain();
      tone.frequency.value = 640;
      toneGain.gain.setValueAtTime(0.18 * volume, t);
      toneGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      tone.connect(toneGain).connect(audio.destination);
      tone.start(t);
      tone.stop(t + 0.07);
    }
    host.clearTimeout(sleep);
    sleep = host.setTimeout(() => {
      if (audio?.state === "running") audio.suspend().catch(() => {});
    }, SOUND_SLEEP_MS);
  };

  // One position p (a fractional slide index) drives every card, tick and the label.
  const paint = () => {
    const widths = slides.map((_, i) => scaleAt(i - p));
    const offsets = [0];
    for (let i = 1; i < count; i++) offsets[i] = offsets[i - 1] + (widths[i - 1] + widths[i]) / 2 + gap;
    const i0 = clamp(Math.floor(p), 0, count - 2);
    const anchor = offsets[i0] + (p - i0) * (offsets[i0 + 1] - offsets[i0]);
    slides.forEach((slide, i) => {
      const distance = Math.abs(i - p);
      const opacity = 1 - clamp((distance - FADE_FROM) / FADE_SPAN, 0, 1);
      slide.style.transform = `translateX(${((offsets[i] - anchor) * 100).toFixed(2)}%) scale(${widths[i].toFixed(4)})`;
      slide.style.opacity = opacity.toFixed(3);
      slide.style.zIndex = String(100 - Math.round(distance * 10));
      slide.style.visibility = opacity < 0.01 ? "hidden" : "";
    });
    const crest = p * TICKS_PER_SLIDE;
    ticks.forEach((tick, j) => {
      const mark = j % TICKS_PER_SLIDE === 0;
      const height = TICK_MIN + (TICK_MAX - TICK_MIN) * bump(j - crest, TICK_SIGMA) + (mark ? MARK_EXTRA : 0);
      tick.style.transform = `scaleY(${(height / TICK_BOX).toFixed(4)})`;
      if (mark) tick.style.setProperty("--active", clamp(1 - Math.abs(j / TICKS_PER_SLIDE - p), 0, 1).toFixed(3));
    });
    label.style.setProperty("--x", `${(1 + crest * 8).toFixed(2)}px`);
    const tickIndex = Math.round(crest);
    if (tickIndex !== lastTick) {
      lastTick = tickIndex;
      click(tickIndex % TICKS_PER_SLIDE === 0);
    }
    const index = clamp(Math.round(p), 0, count - 1);
    if (index !== current) {
      current = index;
      name.textContent = names[index];
      cards.forEach((card, i) => i === index ? card.setAttribute("aria-current", "true") : card.removeAttribute("aria-current"));
    }
  };

  const frame = now => {
    raf = 0;
    if (signal.aborted) return;
    if (tween) {
      const t = clamp((now - tween.start) / snap, 0, 1);
      p = tween.from + (tween.to - tween.from) * easeOut(t);
      if (t >= 1) tween = null;
    }
    paint();
    if (tween) raf = host.requestAnimationFrame(frame);
  };
  const schedule = () => {
    if (!raf && !signal.aborted) raf = host.requestAnimationFrame(frame);
  };
  const go = index => {
    target = clamp(index, 0, count - 1);
    if (reducedMotion.matches) {
      tween = null;
      p = target;
      paint();
      return;
    }
    tween = { from: p, to: target, start: performance.now() };
    schedule();
  };

  try {
    // No pointer capture: it would retarget the click that follows a press, and clicking a card centres it.
    let down = false;
    let moved = false;
    let startX = 0;
    let startP = 0;
    let lastX = 0;
    let lastT = 0;
    let velocity = 0;
    let pitch = 1;
    stage.addEventListener("pointerdown", event => {
      if (event.button !== 0) return;
      wake();
      down = true;
      moved = false;
      tween = null;
      startX = lastX = event.clientX;
      lastT = event.timeStamp;
      velocity = 0;
      startP = p;
      pitch = slides[0].offsetWidth * ((1 + scaleAt(1)) / 2 + gap) || 1;
    }, { signal });
    host.addEventListener("pointermove", event => {
      if (!down) return;
      const dx = event.clientX - startX;
      if (!moved && Math.abs(dx) > 4) {
        moved = true;
        root.setAttribute("data-dragging", "");
      }
      const dt = event.timeStamp - lastT;
      if (dt > 0) velocity = (event.clientX - lastX) / dt;
      lastX = event.clientX;
      lastT = event.timeStamp;
      if (moved) {
        p = target = clamp(startP - dx / pitch, 0, count - 1);
        schedule();
      }
    }, { signal });
    const release = () => {
      if (!down) return;
      down = false;
      root.removeAttribute("data-dragging");
      if (moved) go(Math.round(p - (velocity / pitch) * FLICK_MS));
      else if (p !== Math.round(p)) go(Math.round(p));
    };
    host.addEventListener("pointerup", release, { signal });
    host.addEventListener("pointercancel", release, { signal });

    cards.forEach((card, i) => {
      // Tab can land on a card the wave moved out of view: a keyboard-focused card comes to the centre.
      card.addEventListener("focus", () => {
        if (card.matches(":focus-visible") && i !== Math.round(target)) {
          wake();
          go(i);
        }
      }, { signal });
      // detail is 0 for keyboard activation, which never follows a drag.
      card.addEventListener("click", event => {
        if (event.detail === 0 || !moved) go(i);
      }, { signal });
    });

    let focusRun = 0;
    root.addEventListener("keydown", event => {
      const index = { ArrowRight: Math.round(target) + 1, ArrowLeft: Math.round(target) - 1, Home: 0, End: count - 1 }[event.key];
      if (index === undefined) return;
      event.preventDefault();
      wake();
      go(index);
      // A far card stays visibility:hidden until the wave brings it in: retry focus for up to 90 frames.
      const card = cards[clamp(index, 0, count - 1)];
      const run = ++focusRun;
      let tries = 0;
      const focusCard = () => {
        const active = owner.activeElement;
        const outside = active && active !== owner.body && !root.contains(active);
        if (signal.aborted || run !== focusRun || outside) return;
        card.focus({ preventScroll: true });
        if (owner.activeElement !== card && ++tries < 90) host.requestAnimationFrame(focusCard);
      };
      focusCard();
    }, { signal });

    // Switching reduced motion on mid-slide lands on the target at once.
    reducedMotion.addEventListener("change", () => {
      if (!reducedMotion.matches || !tween) return;
      tween = null;
      p = target;
      paint();
    }, { signal });

    paint();
  } catch (error) {
    dispose();
    throw error;
  }
  return dispose;
}
