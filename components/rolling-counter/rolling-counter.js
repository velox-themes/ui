// Rolling Counter, free from Velox Themes. More sections and components: https://veloxthemes.com/components/rolling-counter?utm_source=shadcn&utm_medium=registry
// Copyright (c) 2026 Velox Themes. MIT License, full text in LICENSE beside this file.
// mount(root) runs once per instance and returns a cleanup that undoes everything.
// Each digit sits on a 0 to 9 strip that rolls up to its value with a spring, the way the Velox
// pricing price rolls; the typed number stays in the page for screen readers. The roll plays when
// the counter scrolls into view, once or every time ("Replay"), and settles at once with reduced motion.

const CELL = 1.1; // em, the height of one digit (--cell in style.css)

// A spring from 0 to 1 as a CSS linear() easing. Same stiffness and damping as Motion's
// { type: "spring", visualDuration, bounce }, which the pricing price uses.
function springEasing(visualDuration, bounce) {
  const omega = (2 * Math.PI) / (visualDuration * 1.2);
  const stiffness = omega * omega;
  const damping = 2 * Math.min(Math.max(1 - bounce, 0.05), 1) * omega;
  const step = 1 / 240;
  const samples = [0];
  let x = 0;
  let v = 0;
  let t = 0;
  while (t < 10) {
    v += (-stiffness * (x - 1) - damping * v) * step;
    x += v * step;
    t += step;
    samples.push(x);
    if (t > visualDuration && Math.abs(1 - x) < 0.0005 && Math.abs(v) < 0.005) break;
  }
  const points = [];
  const count = 48;
  for (let i = 0; i <= count; i += 1) {
    const value = i === count ? 1 : samples[Math.round((i / count) * (samples.length - 1))];
    points.push(Number(value.toFixed(4)));
  }
  // The furthest the spring goes past its target, so each strip can hold enough digits past its end.
  return { duration: t * 1000, easing: `linear(${points.join(", ")})`, peak: Math.max(...points) };
}

const supportsLinear = typeof CSS !== "undefined" && CSS.supports("transition-timing-function", "linear(0, 1)");

function readNumber(style, name, fallback) {
  const value = Number.parseFloat(style.getPropertyValue(name));
  return Number.isFinite(value) ? value : fallback;
}

export function mount(root) {
  const number = root.querySelector(".velox-rolling-counter__number");
  const digits = root.querySelector(".velox-rolling-counter__digits");
  if (!number || !digits) return () => {};
  const abort = new AbortController();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let animations = [];
  let played = false;

  // Builds the strips, shown at their start (all zeros) or at the number's value. `peak` is the easing's furthest
  // point past 1, which sets how many digits past the end each strip needs for the overshoot.
  const build = (atStart, peak = 1) => {
    const spins = Math.round(readNumber(getComputedStyle(root), "--rolling-counter-spins", 2));
    const chars = [...number.textContent.trim()];
    let fromRight = chars.filter(char => /\d/.test(char)).length;
    const strips = [];
    const parts = chars.map(char => {
      if (!/\d/.test(char)) {
        const symbol = document.createElement("span");
        symbol.className = "velox-rolling-counter__symbol";
        symbol.textContent = char;
        return symbol;
      }
      fromRight -= 1;
      // The ones digit spins the most and each digit to its left one turn less, so the number counts up.
      const end = Math.max(spins - fromRight, 0) * 10 + Number(char);
      const frame = document.createElement("span");
      frame.className = "velox-rolling-counter__window";
      const strip = document.createElement("span");
      strip.className = "velox-rolling-counter__strip";
      // Digits past the end for the spring's overshoot: the one-digit window shows cells up to one past the peak.
      const past = Math.floor((peak - 1) * end) + 1;
      for (let digit = 0; digit <= end + past; digit += 1) {
        const cell = document.createElement("span");
        cell.textContent = String(digit % 10);
        strip.append(cell);
      }
      const offset = `translateY(${(-end * CELL).toFixed(3)}em)`;
      strip.style.transform = atStart ? "translateY(0em)" : offset;
      frame.append(strip);
      strips.push({ strip, offset });
      return frame;
    });
    digits.replaceChildren(...parts);
    return strips;
  };

  const stop = () => {
    for (const animation of animations) animation.cancel();
    animations = [];
  };

  const play = () => {
    played = true;
    stop();
    if (reducedMotion.matches) {
      build(false);
      return;
    }
    const style = getComputedStyle(root);
    const rollTime = Math.max(readNumber(style, "--rolling-counter-roll-time", 1.4), 0.1);
    const bounce = Math.min(Math.max(readNumber(style, "--rolling-counter-bounce", 15) / 100, 0), 0.9);
    const spring = supportsLinear
      ? springEasing(rollTime, bounce)
      : { duration: rollTime * 1000, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
    for (const { strip, offset } of build(false, spring.peak ?? 1)) {
      animations.push(strip.animate(
        [{ transform: "translateY(0em)" }, { transform: offset }],
        { duration: spring.duration, easing: spring.easing },
      ));
    }
  };

  const reset = () => {
    stop();
    played = false;
    build(reducedMotion.matches === false);
  };

  build(reducedMotion.matches === false);
  root.setAttribute("data-ready", "");

  const observer = new IntersectionObserver(entries => {
    const entry = entries[entries.length - 1];
    if (entry.intersectionRatio >= 0.35 && !played) play();
    else if (!entry.isIntersecting && played && root.getAttribute("data-replay") === "always") reset();
  }, { threshold: [0, 0.35] });
  // A Velox Library live preview reveals later than it loads; wait for it so the roll is seen.
  if (globalThis.__veloxPreviewPending) {
    addEventListener("velox-preview-visible", () => observer.observe(root), { once: true, signal: abort.signal });
  } else observer.observe(root);

  // Turning reduced motion on mid-roll settles every digit at once.
  reducedMotion.addEventListener("change", () => {
    if (!reducedMotion.matches) return;
    for (const animation of animations) animation.finish();
    if (!played) build(false);
  }, { signal: abort.signal });

  return () => {
    abort.abort();
    observer.disconnect();
    stop();
    digits.replaceChildren();
    root.removeAttribute("data-ready");
  };
}
