import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";

const frames = [
  {
    id: "1253182795", title: "ACE COMBAT 8", position: "49%",
    still: "2234536341-4dbbe7d48184815cf1132104feeecfc6acfeff36839ea1d55a502719dbd3c932-d",
  },
  {
    id: "1255082178", title: "PHARMA21 — Find Your Key", position: "50%",
    still: "2240121261-7d7615aac1e12fd1cfb870836c1ae0a4213efae4433be9838c5f8370816d611f-d",
  },
  {
    id: "1089015770", title: "KILIAN PARIS X CHA JOOYOUNG", position: "63%",
    still: "2240154647-1f91ffbf7c94952f32e70228ce1c64d39f998b07290ebe7bed1124045023ad0a-d",
  },
  {
    id: "1070415839", title: "권진아 — The Dreamest", position: "50%",
    still: "2240162905-edfbb998d12321a009fe8344f1de4311a3f5165c551724482859f4012b521314-d",
  },
  {
    id: "1129473552", title: "잔나비 — 첫사랑은 안녕히", position: "50%",
    still: "2072872378-7ed3c4e74627a070a5e059db67adcd6bf6eb1785b6f00d394bd89e35e37e61ac-d",
  },
  {
    id: "1154202271", title: "TXT 범규 — I Love You", position: "50%",
    still: "2240161548-42e69c770ceb97e8c92ed863a78c25fd28b05418ca5ee718181ca43945fb3bf1-d",
  },
];
const number = (value: number) => String(value).padStart(2, "0");

const HomePage = () => {
  const [index, setIndex] = useState(0);
  const ring = useRef<HTMLSpanElement>(null);
  const current = frames[index];
  const [playing, setPlaying] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setIndex((i) => (i + 1) % frames.length);
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [index, playing]);

  const step = (delta: number) => {
    setPlaying(false);
    setIndex((i) => (i + delta + frames.length) % frames.length);
  };

  return (
    <Stage aria-label="Selected work">
      {frames.map(({ id, still, position }, i) => (
        <div key={id} className="frame" data-work={id} data-active={i === index}>
          {id === "1255082178" && (
            <div className="sky" style={{ backgroundImage: `url(https://i.vimeocdn.com/video/${still}_1920)` }} />
          )}
          <img
            src={`https://i.vimeocdn.com/video/${still}_1920`}
            style={{ objectPosition: position === "50%" ? undefined : position + " center" }}
            alt=""
          />
        </div>
      ))}
      <Link className="screen" to={`/commercial/${current.id}`}
        aria-label={`View ${current.title}`}
        onPointerMove={(event) => {
          const el = ring.current;
          if (!el || event.pointerType !== "mouse") return;
          el.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
          el.dataset.visible = "true";
        }}
        onPointerLeave={() => ring.current?.removeAttribute("data-visible")}
      >
        <span ref={ring} className="ring" aria-hidden="true" />
      </Link>
      <header>
        <h1>Byeonghwi Min<small>Director of Photography</small></h1>
        <nav aria-label="Portfolio">
          <Link to="/commercial">Commercial</Link>
          <Link to="/film">Film</Link>
          <Link to="/contacts">Contact</Link>
        </nav>
      </header>
      <footer>
        <section aria-live={playing ? "off" : "polite"}>
          <span>Selected work　{number(index + 1)} / {number(frames.length)}</span>
          <strong>{current.title}</strong>
        </section>
        <div>
          <button aria-label="Previous frame" onClick={() => step(-1)}>←</button>
          <button onClick={() => setPlaying((p) => !p)}>
            {playing ? "Pause" : "Play"}
          </button>
          <button aria-label="Next frame" onClick={() => step(1)}>→</button>
        </div>
      </footer>
    </Stage>
  );
};

export default HomePage;

const Stage = styled.main`
  position: relative;
  isolation: isolate;
  width: 100%;
  height: 100vh;
  height: 100dvh;
  min-height: 260px;
  box-sizing: border-box;
  padding: clamp(20px, 3.5vw, 64px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: #101010;
  color: #fff;
  font: 14px/1.3 "Helvetica Neue", Arial, sans-serif;
  text-shadow: 0 1px 5px #0009;

  .frame, img, &::before {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .frame {
    overflow: hidden;
    z-index: -2;
    opacity: 0;
    transition: opacity 1.2s ease-in-out;
  }
  .frame[data-active="true"] { opacity: 1; }
  .sky { display: none; }
  /* Crop out the letterbox bars baked into the 2.35:1 bridge still. */
  .frame[data-work="1154202271"] img {
    top: -17%;
    height: 134%;
  }
  @media (max-width: 700px) and (orientation: portrait) {
    .frame[data-work="1070415839"] img { object-position: 55% center; }
    .frame[data-work="1154202271"] img { object-position: 34% center; }
    .frame[data-work="1129473552"] img {
      object-position: calc(50% + 15vh) center;
      object-position: calc(50% + 15dvh) center;
    }
    /* Keep the entire silhouette in view. Extend only the top 5% of sky. */
    .frame[data-work="1255082178"] img {
      top: auto;
      height: min(100%, 137.8125vw);
      object-position: 35.86% center;
    }
  }
  @media (max-width: 700px) and (max-aspect-ratio: 320/441) {
    /* Blend within the empty sky; overlap past the mask to cover fractional pixels. */
    .frame[data-work="1255082178"] img {
      -webkit-mask-image: linear-gradient(transparent, #000 3vw);
      mask-image: linear-gradient(transparent, #000 3vw);
    }
    .sky {
      display: block;
      position: absolute;
      inset: 0 0 calc(137.8125vw - 4vw);
      background-size: 245% 2000%;
      background-position: 35.86% top;
      transform: scaleY(-1);
    }
  }
  &::before {
    content: "";
    z-index: -1;
    background: linear-gradient(#000a, transparent 27%, transparent 65%, #000c);
  }
  header, footer, nav, footer div {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  header, footer { pointer-events: none; }
  header { align-items: flex-start; }
  a, button { pointer-events: auto; }
  a.screen {
    position: absolute;
    inset: 0;
    padding: 0;
    overflow: hidden;
    z-index: 0;
  }
  a.screen:hover { opacity: 1; }
  a.screen:focus-visible { outline: 2px solid white; outline-offset: -6px; }
  header, footer { position: relative; z-index: 1; }
  .ring { display: none; }
  @media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
    .ring {
      display: block;
      position: absolute;
      top: -20px;
      left: -20px;
      width: 38px;
      height: 38px;
      pointer-events: none;
      border: 1px solid rgba(255,255,255,.8);
      box-shadow: 0 0 8px #0002;
      border-radius: 50%;
      opacity: 0;
      transition: opacity 180ms;
    }
    .ring[data-visible] {
      opacity: 1;
      transition: transform 150ms ease-out, opacity 180ms;
    }
  }
  footer strong {
    display: block;
    margin-top: 8px;
    font: 400 clamp(20px, 2vw, 34px)/1.2 Georgia, serif;
    letter-spacing: -.02em;
  }
  h1 {
    margin: 0;
    font: 400 clamp(24px, 2vw, 36px)/1.05 Georgia, serif;
    letter-spacing: -0.035em;
  }
  small {
    display: block;
    margin-top: 8px;
    font: 11px/1.3 "Helvetica Neue", Arial, sans-serif;
    letter-spacing: 0.08em;
  }
  nav { gap: clamp(18px, 2.6vw, 50px); }
  a, button {
    color: inherit;
    font: inherit;
    text-shadow: inherit;
    cursor: pointer;
    text-decoration: none;
    transition: opacity 250ms ease;
  }
  a { padding: 12px 0; }
  a:hover, button:hover { opacity: 0.72; }
  footer span {
    font: 11px/1.2 monospace;
    text-transform: uppercase;
    letter-spacing: 0.1em;
  }
  button {
    border: none;
    padding: 0;
    min-width: 44px;
    height: 44px;
    background: transparent;
    font-size: 20px;
  }
  button:nth-child(2) { font-size: 12px; }
  footer div { margin-right: -12px; }
  @media (max-width: 620px) {
    header { flex-direction: column; gap: 6px; }
    footer { align-items: flex-start; flex-direction: column; gap: 8px; }
    footer div { margin-left: -12px; }
    nav { gap: 24px; font-size: 13px; }
    &::before {
      background: linear-gradient(#000b, transparent 36%, transparent 66%, #000c);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .frame, a, button { transition: none; }
  }
`;
