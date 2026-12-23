import React, { ReactNode, useEffect, useState } from "react";
import { Credit, parseCredits, readContent } from "apis/portfolioAdmin";
import { Link, NavLink, useParams } from "react-router-dom";
import styled from "styled-components";

export type Still = { src: string; fallbackSrc?: string; alt?: string };

type ProjectPageProps = {
  title: string;
  category: "Commercial" | "Film";
  children: ReactNode;
  after?: ReactNode;
  description?: string;
};

export const ProjectPage = ({ title, category, children, after, description }: ProjectPageProps) => {
  const { id } = useParams();
  const [savedCredits, setSavedCredits] = useState<{ key: string; value: Credit[] }>();
  const creditKey = "credits:" + category.toLowerCase() + ":" + (id || "");
  useEffect(() => {
    if (!id) return;
    let active = true;
    readContent(creditKey).then(value => {
      const credits = parseCredits(value);
      if (active && credits !== null) setSavedCredits({ key: creditKey, value: credits });
    }).catch(() => {});
    return () => { active = false; };
  }, [id, creditKey]);
  const credits = savedCredits && savedCredits.key === creditKey ? savedCredits.value : null;
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <Page>
      <Header>
        <Back to={category === "Film" ? "/film" : "/commercial"}>← Back</Back>
        <Identity to="/">Byeonghwi Min<small>Director of Photography</small></Identity>
        <MenuToggle type="button" aria-expanded={menuOpen} aria-controls="project-nav" onClick={() => setMenuOpen(open => !open)}>{menuOpen ? "Close" : "Menu"}</MenuToggle>
        <Navigation id="project-nav" data-open={menuOpen} aria-label="Portfolio">
          <NavLink to="/commercial">Commercial</NavLink>
          <NavLink to="/film">Film</NavLink>
          <NavLink to="/contacts">Contact</NavLink>
        </Navigation>
      </Header>
      {children}
      <ProjectHeading>
        <span>{category}</span>
        <h1>{title}</h1>
      </ProjectHeading>
      {credits !== null ? (
        credits.length > 0 && <Credits aria-label="Credits">
          <h2>Credits</h2>
          <dl>{credits.map((credit, index) => (
            <CreditRow key={index}><dt>{credit.role}</dt><dd>{credit.name}</dd></CreditRow>
          ))}</dl>
        </Credits>
      ) : description && <Description>{description}</Description>}
      {after}
    </Page>
  );
};

export type ExtraVideo = { id: string; title: string; poster?: Still; video: ReactNode; aspectRatio: number };

type ProjectViewerProps = {
  title: string;
  stills: Still[];
  poster?: Still;
  video?: ReactNode;
  aspectRatio?: number;
  extraVideos?: ExtraVideo[];
};

const StillImage = ({ still, alt, lazy = false }: { still: Still; alt: string; lazy?: boolean }) => (
  <img src={still.src} alt={alt} loading={lazy ? "lazy" : "eager"} decoding="async" draggable={false}
    onError={event => {
      if (still.fallbackSrc && event.currentTarget.getAttribute("src") !== still.fallbackSrc) {
        event.currentTarget.src = still.fallbackSrc;
      }
    }}
  />
);

export const ProjectViewer = ({ title, stills, poster, video, aspectRatio = 16 / 9, extraVideos = [] }: ProjectViewerProps) => {
  const hasVideo = Boolean(video);
  const [selected, setSelected] = useState(hasVideo ? -1 : 0);
  const [playing, setPlaying] = useState(false);
  const primarySelected = hasVideo && selected === -1;
  const extraSelected = selected <= -2 ? extraVideos[-selected - 2] : undefined;
  const videoSelected = primarySelected || Boolean(extraSelected);
  const current = extraSelected ? extraSelected.poster : primarySelected ? poster || stills[0] : stills[selected] || poster;
  const selectedVideo = extraSelected ? extraSelected.video : video;
  const selectedTitle = extraSelected ? extraSelected.title : title;
  const selectedRatio = extraSelected ? extraSelected.aspectRatio : aspectRatio;
  const showRail = extraVideos.length > 0 || (stills.length > 0 && (hasVideo || stills.length > 1));

  const choose = (index: number) => {
    setSelected(index);
    setPlaying(false);
  };

  return (
    <Viewer data-rail={showRail} aria-label={title + " media"}>
      <Stage style={{ "--stage-ratio": selectedRatio } as React.CSSProperties}>
        {videoSelected && playing ? selectedVideo : (
          <>
            {current && <MainImage><StillImage key={current.src} still={current} alt={current.alt || selectedTitle} /></MainImage>}
            {videoSelected && <Play type="button" onClick={() => setPlaying(true)} aria-label={"Play " + selectedTitle}><span aria-hidden="true">▶</span></Play>}
          </>
        )}
      </Stage>
      {showRail && (
        <RailSlot>
          <Rail aria-label="Choose a still or video">
            {hasVideo && (
              <Thumbnail type="button" data-video="true" aria-label="Show video" aria-pressed={primarySelected} onClick={() => choose(-1)}>
                {(poster || stills[0]) && <StillImage still={poster || stills[0]} alt="" lazy />}
                <VideoBadge>▶ Video</VideoBadge>
              </Thumbnail>
            )}
            {extraVideos.map((item, index) => (
              <Thumbnail key={item.id} type="button" data-video="true" aria-label={"Show video: " + item.title} aria-pressed={selected === -index - 2} onClick={() => choose(-index - 2)}>
                {item.poster && <StillImage still={item.poster} alt="" lazy />}
                <VideoBadge>▶ Video {index + 2}</VideoBadge>
              </Thumbnail>
            ))}
            {stills.map((still, index) => (
              <Thumbnail key={still.src} type="button" aria-label={"Show still " + (index + 1)} aria-pressed={selected === index} onClick={() => choose(index)}>
                <StillImage still={still} alt="" lazy />
              </Thumbnail>
            ))}
          </Rail>
        </RailSlot>
      )}
    </Viewer>
  );
};

const Page = styled.main`
  box-sizing: border-box;
  width: 100%;
  max-width: 1900px;
  min-height: 100vh;
  padding: clamp(16px, 2.5vw, 38px) clamp(16px, 2.6vw, 44px) 64px;
  margin: 0 auto;
  color: #f5f5f3;
  font: 14px/1.4 "Helvetica Neue", Arial, sans-serif;
`;

const Header = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  margin-bottom: clamp(20px, 3vw, 48px);
  a { color: inherit; text-decoration: none; }
  @media (max-width: 760px) {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    gap: 12px;
    margin-bottom: clamp(22px, 5vw, 42px);
  }
`;

const Back = styled(Link)`
  white-space: nowrap;
  padding: 10px 0;
  &:hover { opacity: .7; }
`;

const Identity = styled(Link)`
  font: 400 clamp(20px, 1.9vw, 31px)/1.05 Georgia, serif;
  letter-spacing: -.035em;
  text-align: center;
  small { display: block; margin-top: 5px; font: 10px/1.2 "Helvetica Neue", Arial, sans-serif; letter-spacing: .06em; }
  @media (max-width: 410px) { font-size: 18px; small { font-size: 9px; } }
`;

const Navigation = styled.nav`
  display: flex;
  gap: clamp(12px, 2vw, 30px);
  a { color: #aaa; padding: 10px 0; }
  a:hover, a[aria-current="page"] { color: #fff; }
  @media (max-width: 760px) {
    display: none;
    grid-column: 1 / -1;
    justify-content: flex-end;
    &[data-open="true"] { display: flex; }
  }
`;

const MenuToggle = styled.button`
  display: none;
  color: inherit;
  background: none;
  border: 0;
  padding: 10px 0;
  font: inherit;
  cursor: pointer;
  @media (max-width: 760px) { display: block; }
`;

const Viewer = styled.section`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: stretch;
  gap: clamp(8px, 1vw, 16px);
  &[data-rail="true"] { grid-template-columns: minmax(0, 1fr) minmax(130px, 18%); }
  @media (max-width: 760px) {
    &[data-rail="true"] { grid-template-columns: minmax(0, 1fr); }
  }
`;

const Stage = styled.div`
  position: relative;
  display: grid;
  place-items: center;
  width: 100%;
  aspect-ratio: var(--stage-ratio);
  max-height: calc(100vh - 150px);
  max-height: calc(100dvh - 150px);
  min-width: 0;
  overflow: hidden;
  background: #101010;
  @media (max-width: 760px) {
    max-height: 65vh;
    max-height: 65dvh;
  }
`;

const MainImage = styled.div`
  position: absolute;
  inset: 0;
  img { width: 100%; height: 100%; display: block; object-fit: contain; }
`;

const Play = styled.button`
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  span {
    display: grid;
    place-items: center;
    box-sizing: border-box;
    width: 44px;
    height: 44px;
    padding-left: 3px;
    margin: auto;
    border-radius: 50%;
    background: rgba(0, 0, 0, .52);
    color: #fff;
    font-size: 15px;
  }
  &:focus-visible { outline: 2px solid #fff; outline-offset: -4px; }
`;

const RailSlot = styled.div`
  position: relative;
  min-width: 0;
  @media (max-width: 760px) { min-height: 0; }
`;

const Rail = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: clamp(8px, .8vw, 12px);
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: thin;
  scrollbar-color: #777 transparent;
  overscroll-behavior-y: contain;
  @media (max-width: 760px) {
    position: static;
    flex-direction: row;
    overflow-x: auto;
    overflow-y: hidden;
    padding-bottom: 5px;
    scroll-snap-type: x proximity;
    overscroll-behavior-x: contain;
    overscroll-behavior-y: auto;
  }
`;

const Thumbnail = styled.button`
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  flex: 0 0 auto;
  border: 0;
  padding: 0;
  background: #181818;
  cursor: pointer;
  overflow: hidden;
  opacity: .65;
  transition: opacity 180ms ease;
  img { width: 100%; height: 100%; display: block; object-fit: cover; }
  &[data-video="true"] img { object-fit: contain; }
  &:hover, &:focus-visible, &[aria-pressed="true"] { opacity: 1; }
  &[aria-pressed="true"]::after, &:focus-visible::after {
    content: "";
    position: absolute;
    inset: 0;
    box-shadow: inset 0 0 0 2px #fff;
    pointer-events: none;
  }
  @media (max-width: 760px) {
    flex: 0 0 clamp(92px, 24vw, 160px);
    width: auto;
    scroll-snap-align: start;
  }
`;

const VideoBadge = styled.span`
  position: absolute;
  left: 6px;
  bottom: 6px;
  color: #fff;
  background: #000a;
  padding: 4px 6px;
  font-size: 10px;
`;

const ProjectHeading = styled.div`
  margin-top: clamp(32px, 4vw, 64px);
  span { color: #aaa; font-size: 12px; letter-spacing: .05em; }
  h1 {
    margin: 6px 0 0;
    font: 700 clamp(36px, 6vw, 96px)/1.05 "Helvetica Neue", Arial, sans-serif;
    letter-spacing: -.035em;
    overflow-wrap: anywhere;
  }
`;

const Credits = styled.section`
  margin-top: clamp(56px, 7vw, 110px);
  h2 { margin: 0 0 clamp(24px, 3vw, 44px); font: 600 clamp(25px, 3vw, 44px)/1.15 "Helvetica Neue", Arial, sans-serif; }
  dl { margin: 0; }
`;

const CreditRow = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 24px;
  border-bottom: 1px solid #3a3a3a;
  padding: clamp(15px, 1.7vw, 24px) 0;
  font-size: clamp(14px, 1.35vw, 20px);
  line-height: 1.4;
  dt { color: #999; overflow-wrap: anywhere; }
  dd { margin: 0; color: #f5f5f3; text-align: right; white-space: pre-wrap; overflow-wrap: anywhere; }
  @media (max-width: 500px) { grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr); gap: 12px; }
`;

const Description = styled.div`
  margin-top: clamp(32px, 4vw, 60px);
  color: #d1d1cf;
  font-size: clamp(14px, 1.1vw, 17px);
  line-height: 1.65;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;
