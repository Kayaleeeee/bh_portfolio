import styled from "styled-components";
import { getVimeoVideo } from "apis/vimeo";
import { parseStills, readContent } from "apis/portfolioAdmin";
import { defaultCommercialStills } from "pages/portfolioDefaults";
import { ProjectPage, ProjectViewer, Still } from "components/StillGallery";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  SAMSUNG_MAIN_ID,
  SAMSUNG_BUDS_TITLE,
  SAMSUNG_FILTER_LIST,
} from "./CommercialListPage";

type VimeoVideo = {
  uri?: string;
  name: string;
  width?: number;
  height?: number;
  description?: string;
  embed?: { html?: string };
  pictures?: { sizes?: { width: number; link: string }[] };
};


const getRatio = (video: VimeoVideo) => {
  const nativeRatio = Number(video.width) / Number(video.height);
  return Number.isFinite(nativeRatio) && nativeRatio > 0 ? nativeRatio : 16 / 9;
};



const getPoster = (video: VimeoVideo): Still | undefined => {
  const sizes = video.pictures?.sizes || [];
  const thumbnail = sizes.find(size => size.width >= 1920) || sizes[sizes.length - 1];
  if (!thumbnail?.link) return undefined;
  const base = thumbnail.link.match(/^(https:\/\/i\.vimeocdn\.com\/video\/[^/?]+)_\d+(?:x\d+)?(?:\?.*)?$/)?.[1];
  return { src: base ? base + "_1920" : thumbnail.link, fallbackSrc: thumbnail.link };
};

const fetchVideo = async (id: string): Promise<VimeoVideo | null> => {
  try {
    const { data } = await getVimeoVideo(id);
    return data;
  } catch {
    return null;
  }
};

const Player = ({ video, fill = false, autoPlay = false }: { video: VimeoVideo; fill?: boolean; autoPlay?: boolean }) => {
  const ratio = getRatio(video);
  const embed = video.embed?.html;
  if (!embed) return <Status>This video is currently unavailable.</Status>;
  let playerUrl: string | undefined;
  if (autoPlay) {
    const frame = new DOMParser().parseFromString(embed, "text/html").querySelector("iframe");
    try {
      const url = new URL(frame?.getAttribute("src") || "", "https://player.vimeo.com");
      if (url.origin === "https://player.vimeo.com" && url.pathname.startsWith("/video/")) {
        url.searchParams.set("autoplay", "1");
        playerUrl = url.toString();
      }
    } catch { /* use the existing embed when it cannot be parsed */ }
  }
  return (
    <VimeoEmbed data-fill={fill} style={{ "--video-ratio": ratio } as React.CSSProperties}>
      {playerUrl ? (
        <iframe src={playerUrl} title={video.name} allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowFullScreen />
      ) : (
        <div className="original-embed" dangerouslySetInnerHTML={{ __html: embed }} />
      )}
    </VimeoEmbed>
  );
};

export const CommercialDetailPage = () => {
  const { id } = useParams();
  const [result, setResult] = useState<{ id: string; video: VimeoVideo | null }>();
  const [storedStills, setStoredStills] = useState<{ id: string; values: string[] }>();
  const [extras, setExtras] = useState<VimeoVideo[]>([]);
  const [extrasLoaded, setExtrasLoaded] = useState(false);
  const isSamsungMain = id === SAMSUNG_MAIN_ID;
  const data = result?.id === id ? result?.video : undefined;

  useEffect(() => {
    if (!id) return;
    window.scrollTo(0, 0);
    let active = true;
    setExtras([]);
    setExtrasLoaded(false);
    readContent("commercial:" + id).then(value => {
      const values = parseStills(value);
      if (active && values) setStoredStills({ id, values });
    }).catch(() => {});
    fetchVideo(id).then((video) => {
      if (active) setResult({ id, video });
    });
    if (isSamsungMain) {
      Promise.all(SAMSUNG_FILTER_LIST.map(fetchVideo)).then((videos) => {
        if (active) {
          setExtras(videos.filter((video): video is VimeoVideo => video !== null));
          setExtrasLoaded(true);
        }
      });
    }
    return () => { active = false; };
  }, [id, isSamsungMain]);

  const title = data ? (isSamsungMain ? SAMSUNG_BUDS_TITLE : data.name) : "Commercial";

  return (
    <ProjectPage
      title={title}
      category="Commercial"
      after={data && (
        <Content>
          {!data.embed?.html && <Status>This video is currently unavailable.</Status>}
          {data.description && <Description>{data.description}</Description>}
          {isSamsungMain && extrasLoaded && extras.filter(video => video.embed?.html).length < SAMSUNG_FILTER_LIST.length && <Status>Some videos could not be loaded. Please try refreshing.</Status>}
        </Content>
      )}
    >
      {data === undefined ? (
        <Status role="status">Loading video…</Status>
      ) : data === null ? (
        <Status role="status">This video could not be loaded.</Status>
      ) : (
        <ProjectViewer
          key={id}
          title={title}
          poster={getPoster(data)}
          stills={(storedStills && storedStills.id === id ? storedStills.values : defaultCommercialStills[id || ""] || []).map(src => ({ src }))}
          video={data.embed?.html ? <Player video={data} fill autoPlay /> : undefined}
          aspectRatio={getRatio(data)}
          extraVideos={isSamsungMain ? extras.filter(video => video.embed?.html).map((video, index) => ({
            id: video.uri || String(index),
            title: video.name,
            poster: getPoster(video),
            video: <Player key={video.uri || index} video={video} fill autoPlay />,
            aspectRatio: getRatio(video),
          })) : undefined}
        />
      )}
    </ProjectPage>
  );
};

const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: clamp(24px, 4vw, 60px);
  align-items: center;
  width: 100%;
  margin-top: clamp(20px, 3vw, 48px);
`;

const VimeoEmbed = styled.div`
  position: relative;
  width: min(100%, 1280px, calc(76vh * var(--video-ratio)));
  aspect-ratio: var(--video-ratio);
  background: #101010;
  overflow: hidden;
  &[data-fill="true"] { position: absolute; inset: 0; margin: auto; width: auto; height: 100%; max-width: 100%; aspect-ratio: var(--video-ratio); }
  &[data-fill="true"] > div { width: 100% !important; }
  .original-embed, .original-embed > div {
    position: absolute !important;
    inset: 0;
    padding: 0 !important;
    height: 100% !important;
  }
  iframe {
    display: block;
    position: absolute !important;
    inset: 0;
    width: 100% !important;
    height: 100% !important;
    border: 0;
  }
  @media (max-width: 620px) {
    width: min(100%, calc(76vh * var(--video-ratio)));
    &[data-fill="true"] { width: auto; }
  }
`;

const Description = styled.div`
  width: min(100%, 1280px);
  color: #d1d1cf;
  font-size: clamp(14px, 1.1vw, 17px);
  line-height: 1.65;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;

const Status = styled.p`
  color: #b6b6b6;
  margin: 24px 0;
`;

