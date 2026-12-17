// Orbiting Icons, free from Velox Themes. More sections and components: https://veloxthemes.com/components/orbiting-icons?utm_source=shadcn&utm_medium=registry
// Copyright (c) 2026 Velox Themes. MIT License, full text in LICENSE beside this file.
// Geometry is computed in a 720x400 design space (centre 360,200) and scaled to the rendered width,
// so the SVG viewBox and the orbs stay in step.
const SVG_NS = "http://www.w3.org/2000/svg";
const NOMINAL = 720;
const CX = 360;
const CY = 200;
const RING_FRACTION = 196 / 720;
const MIN_SCALE = 0.74;
const ACTIVE_REACH = 32;
const ACTIVE_SCALE = 1.08;
const IDLE_DRIFT = 5;
const FLOAT_DRIFT = 12;
const RELEASE_FACTOR = 1.25;
const ELEV_SPAN = (7 * Math.PI) / 180;
const ROLL_SPAN = (9 * Math.PI) / 180;
const PULSE_LEN = 150;
const PULSE_SEGMENTS = 24;
const PULSE_HOT = [248, 56, 42];
const PULSE_COLD = [217, 217, 217];
const SCRAMBLE_MS = 560;
const SCRAMBLE_SWAP = 55;
// Matches the CSS fade-out of a name that changes sides.
const SIDE_SWAP_MS = 170;
const FEATURE_MS = 300;
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&$@*";
const TAU = Math.PI * 2;

const glyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
const lerp = (from, to, amount) => from + (to - from) * amount;
const ease = t => t * t * (3 - 2 * t);

/** "#rgb", "#rgba", "#rrggbb", "#rrggbbaa" or "rgb(r g b / a)" to [r, g, b, alpha 0-1]. */
function parseColour(text, fallback) {
  const value = String(text).trim();
  const hex = value.match(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (hex) {
    const digits = hex[1].length <= 4 ? [...hex[1]].map(c => c + c) : hex[1].match(/../g);
    const [r, g, b, a = 255] = digits.map(part => parseInt(part, 16));
    return [r, g, b, a / 255];
  }
  if (!/^rgba?\(/i.test(value) && typeof document !== "undefined") {
    const paint = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (paint) {
      paint.fillStyle = "#000";
      paint.fillStyle = value;
      paint.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = paint.getImageData(0, 0, 1, 1).data;
      if (paint.fillStyle !== "#000000" || /^(?:#0{3,8}|black)$/i.test(value)) return [r, g, b, a / 255];
    }
  }
  const parts = value.match(/-?[\d.]+%?/g);
  if (!parts || parts.length < 3) return [...fallback, 1];
  const alpha = parts[3] === undefined ? 1 : parts[3].endsWith("%") ? parseFloat(parts[3]) / 100 : Number(parts[3]);
  return [...parts.slice(0, 3).map(Number), Math.min(1, Math.max(0, alpha))];
}

export function initRotatingOrbs(root) {
  const owner = root.ownerDocument;
  const host = owner.defaultView;
  const pulseLayer = root.querySelector(".velox-rotating-orbs__pulse");
  const hub = root.querySelector(".velox-rotating-orbs__hub");
  const orbits = [...root.querySelectorAll(".velox-rotating-orbs__orbit")];
  const strings = [...root.querySelectorAll(".velox-rotating-orbs__string")];
  const buttons = orbits.map(orbit => orbit.querySelector(".velox-rotating-orbs__satellite"));
  // Looked up each time: the markup may replace a name element when its text changes.
  const nameOf = i => orbits[i].querySelector(".velox-rotating-orbs__name");
  const total = orbits.length;
  const stringRest = strings.map(line => [line.getAttribute("x2"), line.getAttribute("y2")]);
  const orbitRest = orbits.map(orbit => [orbit.style.transform, orbit.style.zIndex]);
  const abort = new AbortController();
  const { signal } = abort;
  const observers = [];
  const reduced = host.matchMedia("(prefers-reduced-motion: reduce)");
  const coarse = host.matchMedia("(hover: none), (pointer: coarse)");
  const settings = { period: 24000, elev: 0, push: 52, pulse: 1700 };
  const push = orbits.map(() => ({ x: 0, y: 0, tx: 0, ty: 0 }));
  const scales = orbits.map(() => 1);
  // Each orb's eased share of the active look, and (hover or focus only) of pushing its neighbours aside.
  const feature = orbits.map(() => 0);
  const spread = orbits.map(() => 0);
  const labelWidths = orbits.map(() => 0);
  const pulseParts = [];
  let count = total;
  let step = TAU / count;
  let angle = 0;
  let speed = 1;
  let elev = 0;
  let roll = 0;
  let elevTarget = 0;
  let rollTarget = 0;
  let focusTarget = null;
  let active = -1;
  let activeByFocus = false;
  // In orbit mode the front orb is featured by itself; a hover or focus takes over from it.
  let activeByAuto = false;
  let featuredBefore = false;
  // The side the active name belongs on, and the side it shows on: a change fades it out first.
  let activeSide = null;
  let shownSide = null;
  let sideSwapAt = -1;
  // Where the active orb would rest if it were not active: hover release is measured from here.
  let hotBase = null;
  let pulseT = 0;
  let clock = 0;
  let scramble = null;
  let mode = "orbit";
  let busyUntil = 0;
  let onScreen = false;
  let scale = 1;
  let ring = 196;
  let orbPx = 84;
  let hubPx = 104;
  let width = NOMINAL;
  let frame = 0;
  let last = 0;

  const stop = () => {
    if (frame) host.cancelAnimationFrame(frame);
    frame = 0;
  };
  const dispose = () => {
    abort.abort();
    observers.forEach(observer => observer.disconnect());
    stop();
    settleName();
    for (const part of pulseParts) part.remove();
    strings.forEach((line, i) => {
      line.setAttribute("x2", stringRest[i][0]);
      line.setAttribute("y2", stringRest[i][1]);
    });
    orbits.forEach((orbit, i) => {
      orbit.style.transform = orbitRest[i][0];
      orbit.style.zIndex = orbitRest[i][1];
      buttons[i].style.removeProperty("transform");
      buttons[i].style.removeProperty("--rotating-orbs-sat-scale");
      nameOf(i)?.style.removeProperty("--rotating-orbs-sat-scale");
      buttons[i].removeAttribute("data-active");
      buttons[i].removeAttribute("data-side");
      buttons[i].removeAttribute("data-swapping");
      buttons[i].setAttribute("aria-pressed", "false");
    });
  };

  const still = () => reduced.matches || coarse.matches;
  const awake = () => onScreen && !still();

  // Each pulse segment keeps a fixed colour and opacity and only moves along the path, so the
  // gradient follows the curve; the chosen colour's own alpha scales the whole trail.
  const paintPulse = ([red, green, blue, alpha]) => {
    pulseParts.forEach((part, k) => {
      const ratio = k / (PULSE_SEGMENTS - 1);
      const rgb = [red, green, blue].map((channel, j) => Math.round(channel + (PULSE_COLD[j] - channel) * ratio));
      part.setAttribute("stroke", `rgb(${rgb.join(",")})`);
      part.setAttribute("stroke-opacity", ((1 - ratio) * alpha).toFixed(3));
    });
  };

  const readSettings = () => {
    const style = host.getComputedStyle(root);
    const num = (name, fallback) => {
      const value = parseFloat(style.getPropertyValue(name));
      return Number.isFinite(value) ? value : fallback;
    };
    settings.period = Math.max(1, num("--rotating-orbs-speed", 24)) * 1000;
    const elevBefore = settings.elev;
    settings.elev = (Math.max(1, num("--rotating-orbs-tilt", 30)) * Math.PI) / 180;
    // A new tilt moves the pointer parallax's target with it; without frames the pose takes it at once.
    elevTarget += settings.elev - elevBefore;
    if (!awake()) elev = elevTarget;
    settings.push = num("--rotating-orbs-push", 52);
    settings.pulse = Math.max(100, num("--rotating-orbs-pulse-time", 1.7) * 1000);
    mode = root.dataset.motion || "orbit";
    // Leaving orbit ends the featured orb, so float and static rest until hovered.
    if (mode !== "orbit" && activeByAuto) setActive(-1, false);
    count = Math.max(2, Math.min(total, parseInt(root.dataset.count, 10) || total));
    step = TAU / count;
    if (active >= count) setActive(-1, false);
    paintPulse(parseColour(style.getPropertyValue("--rotating-orbs-pulse"), PULSE_HOT));
  };

  // The active name's width decides its side: measured on activation and whenever text, font or settings change.
  const measureLabel = () => {
    if (active >= 0 && scramble?.index !== active) labelWidths[active] = nameOf(active).offsetWidth;
  };
  const measure = () => {
    const box = root.getBoundingClientRect();
    if (!box.width) return;
    width = box.width;
    scale = width / NOMINAL;
    orbPx = buttons[0].offsetWidth || 84;
    hubPx = hub.offsetWidth || 104;
    // Below the orb's size floor the ring opens out to match the orbs, up to what still fits across.
    ring = Math.min(width / 2 - orbPx / 2 - 6, Math.max(width * RING_FRACTION, orbPx * 1.9)) / scale;
  };

  // One pass of the whole figure. motion is false for the still poses (reduced motion, coarse pointers).
  const depthZ = [], shownScale = [], shownName = [], shownPlace = [];
  let stackOrder = "";
  const render = motion => {
    const sinE = Math.sin(elev);
    const cosR = Math.cos(roll);
    const sinR = Math.sin(roll);
    const half = width / 2;
    // Back orbs rise clear of the hub: a flat ring needs the most lift and a steep one none.
    const clearance = hubPx / 2 / scale + ((orbPx * MIN_SCALE) / 2 / scale) * 1.3;
    const lift = Math.max(0, clearance - ring * sinE);
    let hot = null;
    const base = [];
    for (let i = 0; i < count; i++) {
      const a = angle + i * step;
      const sa = Math.sin(a);
      const bx = ring * Math.cos(a);
      const by = ring * sa * sinE;
      const depth = (sa + 1) / 2;
      base.push({ x: bx * cosR - by * sinR, y: bx * sinR + by * cosR - lift * (1 - depth), depth });
    }
    const weights = base.map((spot, i) => motion ? ease(feature[i]) : (i === active ? 1 : 0));
    const spreads = base.map((spot, i) => motion ? ease(spread[i]) : 0);
    for (let i = 0; i < count; i++) {
      const spot = base[i];
      if (motion) {
        // The active orb reaches outward along its string; a hovered or focused one also pushes its neighbours.
        const away = Math.hypot(spot.x, spot.y) || 1;
        push[i].tx = (spot.x / away) * ACTIVE_REACH * weights[i];
        push[i].ty = (spot.y / away) * ACTIVE_REACH * weights[i];
        for (let j = 0; j < count; j++) {
          if (j === i || !spreads[j] || spreads[i] === 1) continue;
          const dx = spot.x - base[j].x;
          const dy = spot.y - base[j].y;
          const distance = Math.hypot(dx, dy) || 1;
          const falloff = Math.max(0, 1 - distance / (ring * 1.35));
          push[i].tx += (dx / distance) * settings.push * falloff * spreads[j];
          push[i].ty += (dy / distance) * settings.push * falloff * spreads[j];
        }
        push[i].x = lerp(push[i].x, push[i].tx, 0.35);
        push[i].y = lerp(push[i].y, push[i].ty, 0.35);
      } else {
        push[i].x = push[i].tx = 0;
        push[i].y = push[i].ty = 0;
      }
      let x = spot.x + push[i].x;
      let y = spot.y + push[i].y;
      // Once the ring has stopped, the waiting orbs keep drifting on mismatched periods.
      if (motion && active !== i && (mode === "float" || (mode === "orbit" && active >= 0))) {
        const idle = (1 - speed) * (mode === "float" ? FLOAT_DRIFT : IDLE_DRIFT);
        x += Math.sin(clock / 2600 + i * 1.7) * idle;
        y += Math.cos(clock / 3100 + i * 2.3) * idle;
      }
      const depthScale = MIN_SCALE + (1 - MIN_SCALE) * spot.depth;
      const wanted = depthScale * (motion ? 1 + (ACTIVE_SCALE - 1) * weights[i] : 1);
      scales[i] = motion ? lerp(scales[i], wanted, 0.35) : wanted;
      const place = `translate(-50%, -50%) translate(${(x * scale).toFixed(2)}px, ${(y * scale).toFixed(2)}px)`;
      if (shownPlace[i] !== place) { shownPlace[i] = place; orbits[i].style.transform = place; }
      depthZ[i] = 10000 + Math.round(spot.depth * 80000);
      // Each value is written only when it changes. The label's counter-scale goes on the label itself, its only
      // reader: set on the satellite it would restyle the whole satellite, icon and all, every frame. React can
      // swap the label element (it is keyed by its text), so a new element is written too.
      const scaleText = scales[i].toFixed(4);
      const name = nameOf(i);
      if (shownScale[i] !== scaleText || shownName[i] !== name) {
        shownScale[i] = scaleText;
        shownName[i] = name;
        buttons[i].style.transform = `scale(${scaleText})`;
        (name || buttons[i]).style.setProperty("--rotating-orbs-sat-scale", scaleText);
      }
      if (i === active) {
        // The name goes outward unless it would leave the box; its side is held while it shows.
        const orbRadius = (orbPx / 2) * scales[i];
        const px = x * scale;
        const reach = orbRadius + width * 0.014 + labelWidths[i];
        const fits = side => side === "right" ? px + reach <= half : half + px >= reach;
        if (!activeSide) activeSide = px >= 0 ? "right" : "left";
        const other = activeSide === "right" ? "left" : "right";
        if (!fits(activeSide) && fits(other)) activeSide = other;
        if (!shownSide || !motion) {
          shownSide = activeSide;
          sideSwapAt = -1;
          buttons[i].removeAttribute("data-swapping");
        } else if (activeSide !== shownSide) {
          if (sideSwapAt < 0) {
            sideSwapAt = clock;
            buttons[i].setAttribute("data-swapping", "");
          } else if (clock - sideSwapAt >= SIDE_SWAP_MS) {
            shownSide = activeSide;
            sideSwapAt = -1;
            buttons[i].removeAttribute("data-swapping");
          }
        } else if (sideSwapAt >= 0) {
          sideSwapAt = -1;
          buttons[i].removeAttribute("data-swapping");
        }
        if (shownSide === "left") { if (!buttons[i].hasAttribute("data-side")) buttons[i].setAttribute("data-side", "left"); }
        else buttons[i].removeAttribute("data-side");
        hot = { x, y, r: (orbPx / 2) * scales[i] / scale };
        hotBase = { x: spot.x, y: spot.y, r: (orbPx / 2) * depthScale / scale };
      }
      strings[i].setAttribute("x2", (CX + x).toFixed(2));
      strings[i].setAttribute("y2", (CY + y).toFixed(2));
    }
    if (active < 0) hotBase = null;
    // Only the stacking order is visible: the orbs among themselves and each against the hub (50000), the strings (1)
    // and the pulse (95000), which they never reach. Writing a z-index restyles the whole ring, so the values are
    // written only when that order changes; they are the same values every frame would write.
    let order = "";
    const ranked = depthZ.slice(0, count).map((z, i) => i).sort((a, b) => depthZ[a] - depthZ[b] || a - b);
    for (const i of ranked) order += `${i}${Math.sign(depthZ[i] - 50000)},`;
    if (order !== stackOrder) {
      stackOrder = order;
      for (let i = 0; i < count; i++) orbits[i].style.zIndex = String(depthZ[i]);
    }

    drawPulse(hot, motion);
  };

  // One path (hub rim, out along the string, a full lap of the orb's rim) with a comet travelling it.
  const drawPulse = (hot, motion) => {
    if (!hot || !motion) {
      for (const part of pulseParts) part.removeAttribute("d");
      return;
    }
    const away = Math.hypot(hot.x, hot.y) || 1;
    const ux = hot.x / away;
    const uy = hot.y / away;
    const hubRadius = hubPx / 2 / scale;
    const sx = CX + hot.x;
    const sy = CY + hot.y;
    // The rim is four quarter arcs, not two halves. A half arc's centre is worked
    // out again from its rounded ends, and a tiny rounding moves it by whole units,
    // which made the ring shake as the orb moved. A quarter arc's centre holds still.
    const r = hot.r;
    const rim = [[-ux, -uy], [uy, -ux], [ux, uy], [-uy, ux], [-ux, -uy]]
      .map(([px, py]) => `${(sx + px * r).toFixed(2)} ${(sy + py * r).toFixed(2)}`);
    const radius = r.toFixed(2);
    const d = `M${(CX + ux * hubRadius).toFixed(2)} ${(CY + uy * hubRadius).toFixed(2)}L${rim[0]}`
      + rim.slice(1).map(point => `A${radius} ${radius} 0 0 1 ${point}`).join("");
    const strokeWidth = (2.2 / scale).toFixed(2);
    pulseParts[0].setAttribute("d", d);
    const length = pulseParts[0].getTotalLength();
    const segment = PULSE_LEN / PULSE_SEGMENTS;
    // The head runs from the path start to one comet length past the end, so the trail draws in and clears.
    const headAt = pulseT * (length + PULSE_LEN);
    pulseParts.forEach((part, k) => {
      part.setAttribute("d", d);
      part.setAttribute("stroke-width", strokeWidth);
      // Segments overlap by 0.6 so no seam shows where the path curves.
      part.setAttribute("stroke-dasharray", `${(segment + 0.6).toFixed(2)} ${(length + PULSE_LEN).toFixed(1)}`);
      part.setAttribute("stroke-dashoffset", ((k + 1) * segment - headAt).toFixed(2));
    });
  };

  // The orb nearest the viewer: largest sin(angle) on the ring.
  const frontIndex = () => {
    let best = 0;
    for (let i = 1; i < count; i++) if (Math.sin(angle + i * step) > Math.sin(angle + best * step)) best = i;
    return best;
  };

  const tick = now => {
    frame = 0;
    if (signal.aborted) return;
    const delta = Math.min(50, last ? now - last : 16);
    last = now;
    clock += delta;
    if (mode === "orbit" && (active < 0 || activeByAuto)) {
      const front = frontIndex();
      if (front !== active) setActive(front, false, true);
    }
    const speedTarget = mode === "orbit" && (active < 0 || activeByAuto) ? 1 : 0;
    speed = lerp(speed, speedTarget, 0.12);
    if (speed < 0.002 && speedTarget === 0) speed = 0;
    pulseT = active >= 0 ? (pulseT + delta / settings.pulse) % 1 : 0;
    elevTarget = Math.max(0.02, Math.min(settings.elev + ELEV_SPAN, elevTarget));
    elev = lerp(elev, elevTarget, 0.1);
    roll = lerp(roll, rollTarget, 0.1);
    if (focusTarget !== null) {
      angle = lerp(angle, focusTarget, 0.12);
      if (Math.abs(angle - focusTarget) < 0.002) {
        angle = focusTarget;
        focusTarget = null;
      }
    } else if (speed > 0) {
      angle += (root.dataset.direction === "counterclockwise" ? -1 : 1) * (TAU / settings.period) * delta * speed;
    }
    // A pending focus target may lie outside 0..2π: wrap only once it is reached.
    if (focusTarget === null) angle = ((angle % TAU) + TAU) % TAU;
    const toward = (value, target) => target > value ? Math.min(1, value + delta / FEATURE_MS) : Math.max(0, value - delta / FEATURE_MS);
    for (let i = 0; i < total; i++) {
      feature[i] = toward(feature[i], i === active ? 1 : 0);
      spread[i] = toward(spread[i], i === active && !activeByAuto ? 1 : 0);
    }
    runScramble();
    render(true);
    // Orbit and float never settle; static stops once it has finished reacting.
    if (mode === "static" && active < 0 && !scramble && clock >= busyUntil) return;
    schedule();
  };

  const schedule = () => {
    if (!frame && awake() && !signal.aborted) frame = host.requestAnimationFrame(tick);
  };
  const wake = () => {
    if (!awake()) return;
    busyUntil = clock + 900;
    last = 0;
    schedule();
  };
  const refresh = () => {
    if (still() || !awake()) render(false);
    else wake();
  };

  // Letting go: an orb still at the front goes back to being featured (no replayed reveal); otherwise it rests.
  const release = () => {
    if (active >= 0 && mode === "orbit" && awake() && frontIndex() === active) {
      activeByFocus = false;
      activeByAuto = true;
      wake();
    } else setActive(-1, false);
  };

  // Still pose: no frame is ever scheduled under reduced motion or on a coarse pointer.
  const rest = () => {
    stop();
    if (activeByAuto) setActive(-1, false);
    settleName();
    speed = 0;
    elev = elevTarget = settings.elev;
    roll = rollTarget = 0;
    focusTarget = null;
    render(false);
  };
  const sync = () => {
    if (still()) rest();
    else if (awake()) wake();
    else stop();
  };

  // The name settles from random glyphs into its text; a name element replaced meanwhile keeps its own text.
  // Either way the settled text is measured again, since the side choice depends on its width.
  function settleName() {
    if (!scramble) return;
    const label = nameOf(scramble.index);
    if (label.textContent === scramble.last) label.textContent = scramble.real;
    scramble = null;
    measureLabel();
  }
  const runScramble = () => {
    if (!scramble) return;
    const label = nameOf(scramble.index);
    if (label.textContent !== scramble.last) {
      scramble = null;
      measureLabel();
      return;
    }
    const { real, settleAt, shown } = scramble;
    const raw = Math.min(1, (clock - scramble.start) / SCRAMBLE_MS);
    if (raw >= 1) {
      settleName();
      return;
    }
    const eased = ease(raw);
    if (clock - scramble.swapped >= SCRAMBLE_SWAP) {
      scramble.swapped = clock;
      for (let i = 0; i < real.length; i++) if (eased < settleAt[i]) shown[i] = glyph();
    }
    let text = "";
    for (let i = 0; i < real.length; i++) text += eased >= settleAt[i] || real[i] === " " ? real[i] : shown[i];
    if (text !== scramble.last) {
      label.textContent = text;
      scramble.last = text;
    }
  };

  function setActive(index, byFocus, byAuto = false) {
    if (active === index) {
      activeByFocus = Boolean(byFocus);
      activeByAuto = index >= 0 && byAuto;
      return;
    }
    settleName();
    if (active >= 0) {
      buttons[active].removeAttribute("data-active");
      buttons[active].removeAttribute("data-swapping");
    }
    if (index >= 0) labelWidths[index] = nameOf(index).offsetWidth;
    active = index;
    activeSide = null;
    shownSide = null;
    sideSwapAt = -1;
    hotBase = null;
    activeByFocus = Boolean(byFocus);
    activeByAuto = index >= 0 && byAuto;
    pulseT = 0;
    if (index >= 0) buttons[index].setAttribute("data-active", "");
    // The orb featured when the ring first appears shows already named; later handovers and hovers scramble in.
    const quiet = byAuto && !featuredBefore;
    if (byAuto) featuredBefore = true;
    if (index >= 0 && awake() && !quiet) {
      const real = nameOf(index).textContent;
      // Each character settles at its own, roughly left-to-right moment.
      const settleAt = Array.from(real, (unused, i) => (i / Math.max(1, real.length - 1)) * 0.68 + Math.random() * 0.26);
      scramble = { index, start: clock, swapped: clock, real, settleAt, shown: Array.from(real, glyph), last: real };
    }
    refresh();
  }

  try {
    pulseParts.push(...Array.from({ length: PULSE_SEGMENTS }, () => pulseLayer.appendChild(owner.createElementNS(SVG_NS, "path"))));
    buttons.forEach((button, i) => {
      button.addEventListener("pointerenter", event => {
        // Naming is a state, not an animation, so it also works under reduced motion.
        if (event.pointerType === "touch") return;
        // An active orb keeps the pointer until it is left, and a focused one keeps its hold until blur.
        if (active >= 0 && active !== i && !activeByAuto) return;
        if (active === i && activeByFocus) return;
        setActive(i, false);
      }, { signal });
      button.addEventListener("pointerleave", () => {
        // With motion on the orb slides under a resting cursor, so release is by distance (root pointermove).
        if (!awake() && active === i && !activeByFocus && !activeByAuto) release();
      }, { signal });
      button.addEventListener("focus", () => {
        if (!button.matches(":focus-visible")) return;
        setActive(i, true);
        if (awake() && mode === "orbit") {
          // Bring the focused orb to the front so it can be seen.
          const front = Math.PI / 2 - i * step;
          const delta = ((front - angle + Math.PI) % TAU + TAU) % TAU - Math.PI;
          focusTarget = angle + delta;
          wake();
        }
      }, { signal });
      button.addEventListener("blur", () => {
        if (active !== i || !activeByFocus) return;
        // Hover and focus share the pose: a still-hovered orb stays active.
        if (button.matches(":hover")) activeByFocus = false;
        else release();
      }, { signal });
      button.addEventListener("click", () => {
        buttons.forEach((other, j) => other.setAttribute("aria-pressed", String(j === i)));
        // A coarse pointer has no hover, so the tap names the orb.
        if (coarse.matches) setActive(i, false);
        root.dispatchEvent(new CustomEvent("orbselect", { bubbles: true, detail: { index: i, name: button.getAttribute("aria-label") } }));
      }, { signal });
    });

    root.addEventListener("pointermove", event => {
      if (event.pointerType === "touch" || still()) return;
      const box = root.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const nx = Math.max(-1, Math.min(1, ((event.clientX - box.left) / box.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((event.clientY - box.top) / box.height) * 2 - 1));
      rollTarget = nx * ROLL_SPAN;
      elevTarget = settings.elev + ny * ELEV_SPAN;
      // Release by distance from the orb's resting centre, which does not move as it activates: no flicker at the rim.
      if (active >= 0 && !activeByFocus && !activeByAuto && hotBase) {
        const cx = (event.clientX - box.left - box.width / 2) / scale;
        const cy = (event.clientY - box.top - box.height / 2) / scale;
        if (Math.hypot(cx - hotBase.x, cy - hotBase.y) > hotBase.r * RELEASE_FACTOR + ACTIVE_REACH) release();
      }
      wake();
    }, { signal });
    root.addEventListener("pointerleave", () => {
      rollTarget = 0;
      elevTarget = settings.elev;
      if (active >= 0 && !activeByFocus && !activeByAuto) release();
      else wake();
    }, { signal });
    reduced.addEventListener("change", sync, { signal });
    coarse.addEventListener("change", sync, { signal });

    // Settings are custom properties and data attributes on the root: re-read them whenever those change.
    const settingsObserver = new MutationObserver(() => {
      readSettings();
      measure();
      measureLabel();
      refresh();
    });
    observers.push(settingsObserver);
    settingsObserver.observe(root, { attributes: true, attributeFilter: ["style", "data-direction", "data-count", "data-motion"] });
    for (const page of [owner.documentElement, owner.body]) if (page) settingsObserver.observe(page, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    const resizeObserver = new ResizeObserver(() => {
      measure();
      refresh();
    });
    observers.push(resizeObserver);
    resizeObserver.observe(root);
    // A name element replaced or rewritten from outside; the scramble's own writes are skipped.
    const relabel = () => {
      if (active < 0 || scramble?.index === active) return;
      measureLabel();
      refresh();
    };
    const nameObserver = new MutationObserver(relabel);
    observers.push(nameObserver);
    nameObserver.observe(root.querySelector(".velox-rotating-orbs__ring"), { childList: true, characterData: true, subtree: true });
    owner.fonts?.addEventListener("loadingdone", relabel, { signal });
    const screenObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    observers.push(screenObserver);
    screenObserver.observe(root);

    readSettings();
    measure();
    elev = elevTarget = settings.elev;
    render(false);
    sync();
    // A remount starts from what the DOM shows: a focused or hovered orb stays active.
    const held = buttons.findIndex(button => button.matches(":focus-visible"));
    const hovered = buttons.findIndex(button => button.matches(":hover"));
    if (held >= 0 && held < count) setActive(held, true);
    else if (hovered >= 0 && hovered < count) setActive(hovered, false);
  } catch (error) {
    dispose();
    throw error;
  }
  return dispose;
}
