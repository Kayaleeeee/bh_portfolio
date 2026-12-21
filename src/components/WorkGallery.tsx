import React, { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import styled from "styled-components";

type GalleryProps = {
  title: string;
  detail?: boolean;
  children: ReactNode;
};

export const WorkGallery = ({ title, detail = false, children }: GalleryProps) => (
  <Gallery data-detail={detail}>
    <GalleryHeader>
      <Identity to="/">
        Byeonghwi Min
        <small>Director of Photography</small>
      </Identity>
      <nav aria-label="Portfolio">
        <NavLink to="/commercial">Commercial</NavLink>
        <NavLink to="/film">Film</NavLink>
        <NavLink to="/contacts">Contact</NavLink>
      </nav>
    </GalleryHeader>
    <h1>{title}</h1>
    {children}
  </Gallery>
);

type WorkCardProps = {
  to: string;
  title: string;
  src: string;
  srcSet?: string;
  sourceSizes?: string;
  aspectRatio?: number;
  fallbackSrc?: string;
  poster?: boolean;
  wide?: boolean;
};

export const WorkCard = ({ to, title, src, srcSet, sourceSizes, aspectRatio, fallbackSrc, poster = false, wide = false }: WorkCardProps) => (
  <Card to={to}>
    <Picture data-format={poster ? "poster" : wide ? "wide" : "still"} style={aspectRatio ? { aspectRatio } : undefined}>
      <img
        src={src}
        srcSet={srcSet}
        sizes={srcSet ? sourceSizes || "(max-width: 700px) 95vw, 48vw" : undefined}
        alt=""
        loading="lazy"
        decoding="async"
        onError={(event) => {
          if (event.currentTarget.hasAttribute("srcset")) {
            event.currentTarget.removeAttribute("srcset");
            event.currentTarget.src = src;
          } else if (fallbackSrc && event.currentTarget.getAttribute("src") !== fallbackSrc) {
            event.currentTarget.src = fallbackSrc;
          }
        }}
      />
    </Picture>
    <Caption>{title}</Caption>
  </Card>
);

const Gallery = styled.main`
  box-sizing: border-box;
  width: 100%;
  max-width: 1800px;
  min-height: 100vh;
  margin: 0 auto;
  padding: clamp(20px, 3.5vw, 64px) clamp(16px, 2.6vw, 44px) 80px;
  color: #f5f5f3;
  font: 14px/1.4 "Helvetica Neue", Arial, sans-serif;
  h1 {
    margin: clamp(46px, 7vw, 110px) 0 clamp(26px, 3vw, 48px);
    font: 400 clamp(42px, 6vw, 92px)/1 Georgia, serif;
    letter-spacing: -.045em;
    overflow-wrap: anywhere;
  }
  &[data-detail="true"] h1 {
    margin: clamp(40px, 5vw, 70px) 0 clamp(22px, 3vw, 42px);
    font-size: clamp(30px, 4vw, 64px);
    line-height: 1.1;
  }
`;

const GalleryHeader = styled.header`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  a {
    color: inherit;
    text-decoration: none;
  }
  nav {
    display: flex;
    flex-wrap: wrap;
    gap: clamp(18px, 2.6vw, 50px);
  }
  nav a {
    padding: 9px 0;
    color: #b6b6b6;
    transition: color 180ms ease;
  }
  nav a:hover, nav a[aria-current="page"] { color: #fff; }
  nav a[aria-current="page"] { box-shadow: inset 0 -1px #fff; }
  @media (max-width: 620px) {
    flex-direction: column;
    gap: 14px;
    nav { gap: 24px; }
  }
`;

const Identity = styled(Link)`
  font: 400 clamp(24px, 2vw, 36px)/1.05 Georgia, serif;
  letter-spacing: -.035em;
  small {
    display: block;
    margin-top: 8px;
    font: 11px/1.3 "Helvetica Neue", Arial, sans-serif;
    letter-spacing: .08em;
  }
`;

const Card = styled(Link)`
  min-width: 0;
  display: block;
  color: inherit;
  text-decoration: none;
  &:hover img, &:focus-visible img { transform: scale(1.025); }
  &:hover span, &:focus-visible span { color: #fff; }
  &:focus-visible { outline: 2px solid white; outline-offset: 4px; }
  @media (prefers-reduced-motion: reduce) {
    &:hover img, &:focus-visible img { transform: none; }
  }
`;

const Picture = styled.div`
  overflow: hidden;
  background: #141414;
  aspect-ratio: 16 / 9;
  &[data-format="poster"] { aspect-ratio: 7 / 10; }
  &[data-format="wide"] { aspect-ratio: 64 / 27; }
  &[data-format="poster"] img { object-fit: contain; }
  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 550ms ease;
  }
  @media (prefers-reduced-motion: reduce) {
    img { transition: none; }
  }
`;

const Caption = styled.span`
  display: block;
  margin-top: 10px;
  color: #c9c9c9;
  overflow-wrap: anywhere;
  font-size: clamp(12px, 1vw, 15px);
  transition: color 180ms ease;
`;

export const WorkGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  column-gap: clamp(12px, 1.2vw, 22px);
  row-gap: clamp(25px, 2.8vw, 42px);
  & > * { grid-column: span 2; }
  &:not([data-film="true"]) > :nth-child(5n+1),
  &:not([data-film="true"]) > :nth-child(5n+2),
  &[data-film="true"] > :nth-child(n+4) {
    grid-column: span 3;
  }
  @media (max-width: 900px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    & > *, &:not([data-film="true"]) > :nth-child(n),
    &[data-film="true"] > :nth-child(n) { grid-column: span 1; }
  }
  @media (max-width: 560px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;
