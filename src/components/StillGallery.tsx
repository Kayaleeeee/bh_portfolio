import React, { useRef, useState } from "react";
import styled from "styled-components";

export type Still = { src: string; fallbackSrc?: string; alt?: string };

type StillGalleryProps = {
  title: string;
  stills: Still[];
  aspectRatio?: number;
};

export const StillGallery = ({ title, stills, aspectRatio = 16 / 9 }: StillGalleryProps) => {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const goTo = (index: number) => {
    const el = track.current;
    if (!el) return;
    const next = Math.max(0, Math.min(stills.length - 1, index));
    el.scrollTo({
      left: next * el.clientWidth,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  if (!stills.length) return null;

  return (
    <Gallery aria-label={title + " stills"}>
      <Toolbar>
        <h2>Stills</h2>
        {stills.length > 1 && (
          <Controls>
            <span aria-live="polite">{String(active + 1).padStart(2, "0")} / {String(stills.length).padStart(2, "0")}</span>
            <button type="button" aria-label="Previous still" disabled={active === 0} onClick={() => goTo(active - 1)}>←</button>
            <button type="button" aria-label="Next still" disabled={active === stills.length - 1} onClick={() => goTo(active + 1)}>→</button>
          </Controls>
        )}
      </Toolbar>
      <Track
        ref={track}
        style={{ "--still-ratio": aspectRatio } as React.CSSProperties}
        onScroll={(event) => {
          const el = event.currentTarget;
          if (el.clientWidth) setActive(Math.min(stills.length - 1, Math.max(0, Math.round(el.scrollLeft / el.clientWidth))));
        }}
      >
        {stills.map((still, index) => (
          <Slide key={still.src}>
            <img
              src={still.src}
              alt={still.alt || title + " — still " + (index + 1)}
              loading={index < 2 ? "eager" : "lazy"}
              decoding="async"
              draggable={false}
              onError={(event) => {
                if (still.fallbackSrc && event.currentTarget.getAttribute("src") !== still.fallbackSrc) {
                  event.currentTarget.src = still.fallbackSrc;
                }
              }}
            />
          </Slide>
        ))}
      </Track>
    </Gallery>
  );
};

const Gallery = styled.section`
  width: min(100%, 1280px);
  margin: 0 auto;
  min-width: 0;
`;

const Toolbar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
  h2 {
    margin: 0;
    color: #ddd;
    font: 400 clamp(13px, 1.2vw, 16px)/1.3 "Helvetica Neue", Arial, sans-serif;
  }
`;

const Controls = styled.div`
  display: flex;
  align-items: center;
  gap: clamp(8px, 1.5vw, 20px);
  color: #b6b6b6;
  span { font: 12px/1.2 monospace; font-variant-numeric: tabular-nums; }
  button {
    min-width: 44px;
    min-height: 44px;
    padding: 0;
    background: transparent;
    border: 0;
    color: #fff;
    font: 24px/1 Arial, sans-serif;
    cursor: pointer;
    transition: opacity 180ms ease;
  }
  button:hover:not(:disabled) { opacity: .65; }
  button:disabled { opacity: .28; cursor: default; }
  button:focus-visible { outline: 1px solid white; outline-offset: 2px; }
`;

const Track = styled.div`
  display: flex;
  width: 100%;
  aspect-ratio: var(--still-ratio);
  max-height: 72vh;
  overflow-x: auto;
  overflow-y: hidden;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
  overscroll-behavior-x: contain;
`;

const Slide = styled.div`
  flex: 0 0 100%;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  scroll-snap-align: start;
  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
`;
