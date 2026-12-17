/** Starts the carousel's drag, keyboard, ruler and sound on its root element and returns the cleanup. gap is a fraction of a card width. */
export function initWaveCarousel(root: HTMLElement, options: { gap: number; falloff: number; smallest: number; snap: number }): () => void;
