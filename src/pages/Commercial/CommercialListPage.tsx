import { getVimeoDataList } from "apis/vimeo";
import InfiniteScroll from "components/InfiniteScrollWrapper";
import { Loader } from "components/Loader";
import { WorkGallery, WorkCard } from "components/WorkGallery";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styled from "styled-components";

export const SAMSUNG_FILTER_LIST = [
  "1018930545",
  "1018930962",
  "1018931272",
  "1018924859",
  "1018929441",
  "1018930036",
];

export const SAMSUNG_MAIN_ID = "1018930220";
export const SAMSUNG_BUDS_TITLE = "SAMSUNG Galaxy Buds3 Pro";

type CommercialCard = {
  id: string;
  title: string;
  src: string;
  srcSet?: string;
  fallbackSrc?: string;
  ratio: number;
};

type WorkRow = { cards: CommercialCard[]; width: number };

// Vimeo can encode a scope frame inside a 16:9 thumbnail.
// Match the visible picture area so object-fit crops only the letterbox.
const STILL_ASPECT_RATIOS: Record<string, number> = {
  "1154202271": 2048 / 872,
};

const makeRows = (cards: CommercialCard[]): WorkRow[] => {
  const rows: WorkRow[] = [];
  let start = 0;
  while (start < cards.length) {
    const target = rows.length % 2 === 0 ? 32 / 9 : 48 / 9;
    let end = start;
    let sum = 0;
    while (end < cards.length && end - start < 3 && sum < target * 0.85) {
      // Preserve the existing grouping of landscape/portrait cards.
      sum += cards[end].ratio > 1 ? 16 / 9 : cards[end].ratio;
      end++;
    }
    rows.push({
      cards: cards.slice(start, end),
      width: end === cards.length ? Math.min(100, sum / target * 100) : 100,
    });
    start = end;
  }
  return rows;
};

export const CommercialListPage = () => {
  const [portfolioList, setPortfolioList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  const initialRequest = useRef(false);
  const [isLast, setIsLast] = useState(false);
  const [searchParams, setSearchParams] = useState({
    per_page: 6,
    page: 1,
  });

  const fetchMore = useCallback(
    (searchParams) => {
      setIsLoading(true);

      getVimeoDataList(searchParams)
        .then(({ data }) => {
          if (data.data.length <= 0 || portfolioList.length >= data.total) {
            setIsLast(true);
          } else {
            setIsLast(false);
            setSearchParams((prev) => ({ ...prev, page: prev.page + 1 }));
          }

          setPortfolioList((prev) => prev.concat(data.data));
        })
        .catch(() => setIsLast(true))
        .finally(() => {
          setIsInitialLoading(false);
          setIsLoading(false);
        });
    },
    [portfolioList]
  );

  useEffect(() => {
    if (initialRequest.current) return;
    initialRequest.current = true;
    fetchMore({ per_page: 6, page: 1 });
  }, [fetchMore]);

  const rows = useMemo(() => {
    const cards: CommercialCard[] = portfolioList
      .filter((portfolio) => !SAMSUNG_FILTER_LIST.includes(portfolio.uri.replace("/videos/", "")))
      .map((portfolio) => {
        const id: string = portfolio.uri.replace("/videos/", "");
        const originalRatio = Number(portfolio.width) / Number(portfolio.height);
        const ratio = STILL_ASPECT_RATIOS[id] ??
          (Number.isFinite(originalRatio) && originalRatio > 0 ? originalRatio : 16 / 9);
        const sizes = portfolio.pictures?.sizes || [];
        const thumbnail = sizes.find((size: { width: number }) => size.width >= 960)
          || sizes[sizes.length - 1];
        const src = thumbnail?.link || sizes[0]?.link || "";
        const vimeoStill = src.match(/^(https:\/\/i\.vimeocdn\.com\/video\/[^/?]+)_\d+(?:x\d+)?(?:\?.*)?$/);
        const stillBase = vimeoStill?.[1];
        const srcSet = stillBase
          ? [480, 768, 960, 1280, 1920].map((width) => `${stillBase}_${width} ${width}w`).join(", ")
          : undefined;
        return {
          id,
          title: id === SAMSUNG_MAIN_ID ? SAMSUNG_BUDS_TITLE : portfolio.name,
          src: stillBase ? `${stillBase}_960` : src,
          fallbackSrc: stillBase ? src : undefined,
          srcSet,
          ratio,
        };
      });
    return makeRows(cards);
  }, [portfolioList]);

  return (
    <WorkGallery title="Commercial">
      {isInitialLoading && (
        <LoaderWrapper>
          <Loader />
        </LoaderWrapper>
      )}
      <InfiniteScroll
        isLast={isLast}
        isLoading={isLoading && !isInitialLoading}
        fetchMore={() => {
          if (!isInitialLoading && !isLoading) fetchMore(searchParams);
        }}
      >
        <Rows>
          {rows.map((row) => (
            <Row
              key={row.cards[0].id}
              style={{
                "--work-columns": row.cards.map((card) => `minmax(0, ${card.ratio}fr)`).join(" "),
                "--work-width": `${row.width}%`,
              } as React.CSSProperties}
            >
              {row.cards.map((card) => {
                const rowRatio = row.cards.reduce((sum, item) => sum + item.ratio, 0);
                const desktopShare = row.width * card.ratio / rowRatio;
                const sourceSizes = `(max-width: 700px) calc(100vw - 32px), (max-width: 1800px) ${desktopShare.toFixed(2)}vw, ${Math.ceil(1800 * desktopShare / 100)}px`;
                return <WorkCard
                  key={card.id}
                  to={`/commercial/${card.id}`}
                  title={card.title}
                  src={card.src}
                  srcSet={card.srcSet}
                  sourceSizes={sourceSizes}
                  aspectRatio={card.ratio}
                  fallbackSrc={card.fallbackSrc}
                />;
              })}
            </Row>
          ))}
        </Rows>
      </InfiniteScroll>
    </WorkGallery>
  );
};

const LoaderWrapper = styled.div`
  width: 100%;
  height: 180px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const Rows = styled.div`
  display: flex;
  flex-direction: column;
  gap: clamp(25px, 2.8vw, 42px);
`;

const Row = styled.div`
  display: grid;
  width: var(--work-width, 100%);
  grid-template-columns: var(--work-columns);
  align-items: start;
  gap: clamp(12px, 1.2vw, 22px);
  @media (max-width: 700px) {
    width: 100%;
    grid-template-columns: minmax(0, 1fr);
    gap: clamp(25px, 2.8vw, 42px);
  }
`;
