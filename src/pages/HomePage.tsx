import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";

const frames = [
  "4.png", "1.webp", "2.webp", "3.png",
  "5.webp", "6.png", "7.png", "8.png",
];
const number = (value: number) => String(value).padStart(2, "0");

const HomePage = () => {
  const [index, setIndex] = useState(0);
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
    <Stage aria-label="Selected frames">
      {frames.map((file, i) => (
        <picture key={file} data-active={i === index}>
          <source media="(max-width: 699px)"
            srcSet={require(`images/home/mobile/${file.split(".")[0]}.webp`)} />
          <img src={require(`images/home/${file}`)}
            alt={i === index ? `Cinematography by Byeonghwi Min, frame ${i + 1}` : ""} />
        </picture>
      ))}
      <header>
        <h1>Byeonghwi Min<small>Director of Photography</small></h1>
        <nav aria-label="Portfolio">
          <Link to="/commercial">Commercial</Link>
          <Link to="/film">Film</Link>
          <Link to="/contacts">Contact</Link>
        </nav>
      </header>
      <footer>
        <span aria-live={playing ? "off" : "polite"}>
          Frame {number(index + 1)} / {number(frames.length)}
        </span>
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

  picture, img, &::before {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  picture {
    z-index: -2;
    opacity: 0;
    transition: opacity 1.2s ease-in-out;
  }
  picture[data-active="true"] { opacity: 1; }
  &::before {
    content: "";
    z-index: -1;
    background: linear-gradient(#000a, transparent 27%, transparent 76%, #0009);
  }
  header, footer, nav, footer div {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  header { align-items: flex-start; }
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
    nav { gap: 24px; font-size: 13px; }
    &::before {
      background: linear-gradient(#000b, transparent 36%, transparent 75%, #000a);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    picture, a, button { transition: none; }
  }
`;
