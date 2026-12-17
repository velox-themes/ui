// Wave Carousel, free from Velox Themes. More sections and components: https://veloxthemes.com/components/wave-carousel?utm_source=shadcn&utm_medium=registry
// Copyright (c) 2026 Velox Themes. MIT License, full text in LICENSE beside this file.
"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import { initWaveCarousel } from "./initWaveCarousel.js";
import "./WaveCarousel.css";

type Font = { fontFamily: string; fontWeight: number; fontSize: number; letterSpacing: number };

// Default images: free photos from Lummi (lummi.ai), kept in the velox-themes/ui repository. Pass your own
// with the images prop.
const SRC = "https://cdn.jsdelivr.net/gh/velox-themes/ui@main/images/wave-carousel";
const IMAGES = ["surreal-composition", "gradient-spheres", "purple-shapes", "blue-torus", "red-blocks", "archway", "sculptural-form"]
  .map(name => `${SRC}/${name}.webp`);

export type WaveCarouselProps = {
  cards?: number;
  images?: string[];
  font?: Font;
  text1?: string;
  text2?: string;
  text3?: string;
  text4?: string;
  text5?: string;
  text6?: string;
  text7?: string;
  cardWidth?: number;
  gap?: number;
  radius?: number;
  falloff?: number;
  smallest?: number;
  snap?: number;
  edgeFade?: boolean;
  ruler?: boolean;
  sound?: boolean;
  volume?: number;
  background?: string;
  ink?: string;
  tick?: string;
  className?: string;
  style?: CSSProperties;
};

export default function WaveCarousel({
  cards = 7,
  images = IMAGES,
  font,
  text1 = "Surreal",
  text2 = "Spheres",
  text3 = "Shapes",
  text4 = "Torus",
  text5 = "Blocks",
  text6 = "Archway",
  text7 = "Sculpture",
  cardWidth = 560,
  gap = 2.8,
  radius,
  falloff = 0.76,
  smallest = 0.55,
  snap = 500,
  edgeFade = true,
  ruler = true,
  sound = true,
  volume = 40,
  background,
  ink,
  tick,
  className = "",
  style,
}: WaveCarouselProps) {
  const root = useRef<HTMLDivElement>(null);
  const count = Math.round(Math.min(7, Math.max(3, cards)));
  const titles = [text1, text2, text3, text4, text5, text6, text7].slice(0, count);
  const start = Math.floor((count - 1) / 2);
  const tickCount = (count - 1) * 7 + 1;
  // These are read once by the helper: a change rebuilds the markup and starts it again.
  const layout = JSON.stringify([count, gap, falloff, smallest, snap, titles]);
  useEffect(() => {
    if (root.current) return initWaveCarousel(root.current, { gap: gap / 100, falloff, smallest, snap });
  }, [layout]); // eslint-disable-line react-hooks/exhaustive-deps
  const vars = {
    "--wave-carousel-card-max": `${cardWidth}px`,
    "--wave-carousel-radius": radius === undefined ? undefined : `${radius}px`,
    "--wave-carousel-bg": background,
    "--wave-carousel-ink": ink,
    "--wave-carousel-tick": tick,
    "--wave-carousel-font": font && `"${font.fontFamily}"`,
    "--wave-carousel-font-weight": font?.fontWeight,
    "--wave-carousel-font-size": font && `${font.fontSize}px`,
    "--wave-carousel-font-spacing": font && `${font.letterSpacing}px`,
  } as CSSProperties;
  return (
    <div key={layout} ref={root} className={`velox-wave-carousel ${className}`} style={{ ...vars, ...style }} role="region" aria-roledescription="carousel" aria-label="Image carousel" data-edge-fade={edgeFade} data-ruler={ruler} data-sound={sound} data-volume={volume}>
      <div className="velox-wave-carousel__stage">
        <ul className="velox-wave-carousel__track">
          {titles.map((title, i) => (
            <li key={i} className="velox-wave-carousel__slide">
              <button className="velox-wave-carousel__card" type="button" aria-current={i === start ? "true" : undefined}>
                <img className="velox-wave-carousel__image" src={images[i % images.length]} alt="" width="1120" height="841" draggable="false" />
                <span className="velox-wave-carousel__title">{title}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="velox-wave-carousel__indicator" style={{ "--ruler": `${tickCount * 8 - 6}px` } as CSSProperties}>
        <div className="velox-wave-carousel__ruler" aria-hidden="true">
          {Array.from({ length: tickCount }, (_, j) => (
            <span key={j} className={j % 7 === 0 ? "velox-wave-carousel__tick velox-wave-carousel__tick--mark" : "velox-wave-carousel__tick"} />
          ))}
        </div>
        <p className="velox-wave-carousel__label" aria-live="polite">
          <span className="velox-wave-carousel__bracket" aria-hidden="true">[</span>
          <span className="velox-wave-carousel__name">{titles[start]}</span>
          <span className="velox-wave-carousel__bracket" aria-hidden="true">]</span>
        </p>
      </div>
      <span className="velox-wave-carousel__fade velox-wave-carousel__fade--start" aria-hidden="true" />
      <span className="velox-wave-carousel__fade velox-wave-carousel__fade--end" aria-hidden="true" />
    </div>
  );
}
