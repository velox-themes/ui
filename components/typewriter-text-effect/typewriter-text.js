// Typewriter Text Effect, free from Velox Themes. More sections and components: https://veloxthemes.com/components/typewriter-text-effect?utm_source=shadcn&utm_medium=registry
// Copyright (c) 2026 Velox Themes. MIT License, full text in LICENSE beside this file.
// mount(root) runs once per instance and returns a cleanup that undoes everything.
// The middle word of the headline types one letter at a time, holds, erases letter by
// letter, waits a moment and types the next word.
// Words, count and timings are read live from the markup and CSS variables, so a
// control panel can change them without remounting. Nothing runs off screen.
export function mount(root) {
  const typed = root.querySelector(".velox-typewriter-text__typed");
  const sources = [...root.querySelectorAll(".velox-typewriter-text__word")];
  if (!typed || !sources.length) return () => {};

  const original = typed.textContent;
  const controller = new AbortController();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  const number = (property, fallback) => {
    const value = parseFloat(getComputedStyle(root).getPropertyValue(property));
    return Number.isFinite(value) ? value : fallback;
  };
  const words = () => {
    const count = Math.min(sources.length, Math.max(1, Math.round(number("--typewriter-text-count", 3))));
    const list = sources.slice(0, count).map(source => source.textContent.trim()).filter(Boolean);
    return list.length ? list : [original];
  };

  let index = 0;
  let deleting = false; // the markup already shows the first word in full, so it starts by resting
  let retype = false; // erasing an edited word: type the same word again, not the next one
  let timer = 0;
  let visible = false;

  const show = text => { if (typed.textContent !== text) typed.textContent = text; };
  const setState = state => { if (root.getAttribute("data-state") !== state) root.setAttribute("data-state", state); };

  // Decide the next wait and what happens when it ends, in this order:
  // type a letter, rest on the full word, erase a letter, rest on the empty line, next word.
  const plan = () => {
    const list = words();
    if (index >= list.length) index = 0;
    const target = list[index];
    const shown = typed.textContent;
    if (!deleting) {
      if (target.startsWith(shown) && shown.length < target.length) {
        return ["typing", number("--typewriter-text-type-speed", 80), () => show(target.slice(0, shown.length + 1))];
      }
      if (shown === target) return ["idle", number("--typewriter-text-hold", 2) * 1000, () => { deleting = true; }];
      deleting = true; // the word was edited: erase it, then type it again
      retype = true;
    }
    if (shown.length > 0) return ["typing", number("--typewriter-text-delete-speed", 50), () => show(shown.slice(0, -1))];
    return ["idle", number("--typewriter-text-gap", 0.2) * 1000, () => {
      deleting = false;
      if (retype) retype = false; else index = (index + 1) % list.length;
    }];
  };
  const stop = () => { if (timer) { window.clearTimeout(timer); timer = 0; } };
  const tick = () => {
    stop();
    const [state, delay, act] = plan();
    setState(state); // the cursor stays solid while letters change and blinks while resting
    timer = window.setTimeout(() => { timer = 0; act(); tick(); }, Math.max(10, delay));
  };

  // Reduced motion: the first word, in full, with a still cursor.
  const settle = () => {
    stop();
    index = 0;
    deleting = false;
    retype = false;
    show(words()[0]);
    setState("idle");
  };
  const run = () => {
    if (reduced.matches) return settle();
    if (visible) tick(); else stop();
  };

  const observer = new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    root.setAttribute("data-visible", String(visible));
    run();
  });
  observer.observe(root);

  // A word edited while it is typed or rests on screen is retyped straight away.
  const wordWatcher = new MutationObserver(() => {
    if (reduced.matches) return settle();
    if (!deleting && visible) tick(); // re-plan toward the edited word
  });
  for (const source of sources) wordWatcher.observe(source, { characterData: true, childList: true, subtree: true });

  reduced.addEventListener("change", run, { signal: controller.signal });

  setState("idle");
  if (reduced.matches) settle();

  return () => {
    stop();
    controller.abort();
    observer.disconnect();
    wordWatcher.disconnect();
    typed.textContent = original;
    root.removeAttribute("data-state");
    root.removeAttribute("data-visible");
  };
}
