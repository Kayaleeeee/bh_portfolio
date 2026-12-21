import { WorkGallery } from "components/WorkGallery";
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
        <ImageList>
          {filmData.sceenImageSrcList.map((imageSource, index) => (
            <Image
              key={imageSource}
              src={require(`images/film${imageSource}`)}
              alt={`${filmData.title} — still ${index + 1}`}
              loading={index === 0 ? "eager" : "lazy"}
              decoding="async"
            />
          ))}
        </ImageList>
      ) : (
        <Status>This film could not be found.</Status>
      )}
      <Back to="/film">← All films</Back>
    </WorkGallery>
  );
};

const ImageList = styled.div`
  display: flex;
  flex-direction: column;
  gap: clamp(16px, 2.6vw, 40px);
  width: min(100%, 1280px);
  margin: 0 auto;
`;

const Image = styled.img`
  display: block;
  width: 100%;
  height: auto;
`;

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
