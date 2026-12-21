import styled from "styled-components";
import { getVimeoVideo } from "apis/vimeo";
import { WorkGallery } from "components/WorkGallery";
import { StillGallery, Still } from "components/StillGallery";
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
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

// Add original commissioned stills under public/stills/<Vimeo ID> and list them here.
const curatedStills: Record<string, string[]> = {
  "1129473552": ["still_155.jpg", "still_35.jpg", "still_95.jpg", "still_165.jpg", "still_2.jpg"].map(name => "/stills/1129473552/" + name),
};

const getRatio = (video: VimeoVideo) => {
  const nativeRatio = Number(video.width) / Number(video.height);
  return Number.isFinite(nativeRatio) && nativeRatio > 0 ? nativeRatio : 16 / 9;
};

const getStills = (id: string, video: VimeoVideo): Still[] => {
  if (curatedStills[id]) return curatedStills[id].map(src => ({ src }));
  const sizes = video.pictures?.sizes || [];
  const thumbnail = sizes.find(size => size.width >= 1920) || sizes[sizes.length - 1];
  if (!thumbnail?.link) return [];
  const base = thumbnail.link.match(/^(https:\/\/i\.vimeocdn\.com\/video\/[^/?]+)_\d+(?:x\d+)?(?:\?.*)?$/)?.[1];
  return [{ src: base ? base + "_1920" : thumbnail.link, fallbackSrc: thumbnail.link }];
};

const fetchVideo = async (id: string): Promise<VimeoVideo | null> => {
  try {
    const { data } = await getVimeoVideo(id);
    return data;
  } catch {
    return null;
  }
};

const Player = ({ video }: { video: VimeoVideo }) => {
  const ratio = getRatio(video);
  return video.embed?.html ? (
    <VimeoEmbed
      style={{ "--video-ratio": ratio } as React.CSSProperties}
      dangerouslySetInnerHTML={{ __html: video.embed.html }}
    />
  ) : (
    <Status>This video is currently unavailable.</Status>
  );
};

export const CommercialDetailPage = () => {
  const { id } = useParams();
  const [result, setResult] = useState<{ id: string; video: VimeoVideo | null }>();
  const [extras, setExtras] = useState<VimeoVideo[]>([]);
  const isSamsungMain = id === SAMSUNG_MAIN_ID;
  const data = result?.id === id ? result?.video : undefined;

  useEffect(() => {
    if (!id) return;
    window.scrollTo(0, 0);
    let active = true;
    setExtras([]);
    fetchVideo(id).then((video) => {
      if (active) setResult({ id, video });
    });
    if (isSamsungMain) {
      Promise.all(SAMSUNG_FILTER_LIST.map(fetchVideo)).then((videos) => {
        if (active) setExtras(videos.filter((video): video is VimeoVideo => video !== null));
      });
    }
    return () => { active = false; };
  }, [id, isSamsungMain]);

  const title = data ? (isSamsungMain ? SAMSUNG_BUDS_TITLE : data.name) : "Commercial";

  return (
    <WorkGallery title={title} detail>
      {data === undefined ? (
        <Status role="status">Loading video…</Status>
      ) : data === null ? (
        <Status role="status">This video could not be loaded.</Status>
      ) : (
        <Content>
          <Player video={data} />
          <StillGallery key={id} title={title} stills={getStills(id || "", data)} aspectRatio={curatedStills[id || ""] ? 16 / 9 : getRatio(data)} />
          {isSamsungMain && extras.map((video, index) => (
            <Player key={video.uri || index} video={video} />
          ))}
          {data.description && <Description>{data.description}</Description>}
        </Content>
      )}
      <Back to="/commercial">← All commercial work</Back>
    </WorkGallery>
  );
};

const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: clamp(24px, 4vw, 60px);
  align-items: center;
  width: 100%;
`;

const VimeoEmbed = styled.div`
  position: relative;
  width: min(100%, 1280px, calc(76vh * var(--video-ratio)));
  aspect-ratio: var(--video-ratio);
  background: #101010;
  overflow: hidden;
  > div {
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

const Back = styled(Link)`
  display: inline-block;
  color: #f5f5f3;
  text-decoration: none;
  margin-top: clamp(32px, 5vw, 72px);
  padding: 10px 0;
  &:hover, &:focus-visible { text-decoration: underline; text-underline-offset: 4px; }
`;
