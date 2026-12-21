import { getVimeoDataList } from "apis/vimeo";
import InfiniteScroll from "components/InfiniteScrollWrapper";
import { Loader } from "components/Loader";
import { WorkGallery, WorkGrid, WorkCard } from "components/WorkGallery";
import React, { useCallback, useEffect, useRef, useState } from "react";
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
        <WorkGrid>
          {portfolioList.map((portfolio) => {
            const videoId: string = portfolio.uri.replace("/videos/", "");
            if (SAMSUNG_FILTER_LIST.includes(videoId.toString())) return null;

            const sizes = portfolio.pictures.sizes;
            const thumbnail = sizes.find((size: { width: number }) => size.width >= 960)
              || sizes[sizes.length - 1];
            const src = thumbnail?.link || sizes[0]?.link || "";
            const vimeoStill = src.match(/^(https:\/\/i\.vimeocdn\.com\/video\/[^/?]+)_480x270(?:\?.*)?$/);
            const srcSet = vimeoStill
              ? `${src} 480w, ${vimeoStill[1]}_960 960w, ${vimeoStill[1]}_1280 1280w`
              : undefined;
            return (
              <WorkCard
                key={videoId}
                to={`/commercial/${videoId}`}
                title={videoId === SAMSUNG_MAIN_ID ? SAMSUNG_BUDS_TITLE : portfolio.name}
                src={src}
                srcSet={srcSet}
              />
            );
          })}
        </WorkGrid>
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
