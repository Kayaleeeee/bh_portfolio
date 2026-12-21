import { ProjectPage, ProjectViewer } from "components/StillGallery";
import React, { useEffect, useMemo } from "react";
import { useParams } from "react-router-dom";
import styled from "styled-components";
import { getFilmData } from "./data";

export const FilmDetailPage = () => {
  const { id } = useParams();
  const filmData = useMemo(() => getFilmData(Number(id)), [id]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  return (
    <ProjectPage title={filmData?.title || "Film"} category="Film">
      {filmData ? (
        <ProjectViewer
          key={id}
          title={filmData.title}
          stills={filmData.sceenImageSrcList.map(imageSource => ({
            src: require(`images/film${imageSource}`),
          }))}
        />
      ) : (
        <Status>This film could not be found.</Status>
      )}
    </ProjectPage>
  );
};

const Status = styled.p`
  color: #b6b6b6;
`;

