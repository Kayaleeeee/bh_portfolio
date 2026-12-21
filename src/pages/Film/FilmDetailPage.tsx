import { WorkGallery } from "components/WorkGallery";
import { StillGallery } from "components/StillGallery";
import React, { useEffect, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import styled from "styled-components";
import { getFilmData } from "./data";

export const FilmDetailPage = () => {
  const { id } = useParams();
  const filmData = useMemo(() => getFilmData(Number(id)), [id]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  return (
    <WorkGallery title={filmData?.title || "Film"} detail>
      {filmData ? (
        <StillGallery
          key={id}
          title={filmData.title}
          stills={filmData.sceenImageSrcList.map(imageSource => ({
            src: require(`images/film${imageSource}`),
          }))}
        />
      ) : (
        <Status>This film could not be found.</Status>
      )}
      <Back to="/film">← All films</Back>
    </WorkGallery>
  );
};

const Status = styled.p`
  color: #b6b6b6;
`;

const Back = styled(Link)`
  display: inline-block;
  color: #f5f5f3;
  text-decoration: none;
  margin-top: clamp(32px, 5vw, 72px);
  padding: 10px 0;
  &:hover, &:focus-visible { text-decoration: underline; text-underline-offset: 4px; }
`;
