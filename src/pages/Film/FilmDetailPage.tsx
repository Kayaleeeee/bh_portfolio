import { parseStills, readContent } from "apis/portfolioAdmin";
import { ProjectPage, ProjectViewer } from "components/StillGallery";
import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import styled from "styled-components";
import { getFilmData } from "./data";

export const FilmDetailPage = () => {
  const { id } = useParams();
  const filmData = useMemo(() => getFilmData(Number(id)), [id]);

  const [storedStills, setStoredStills] = useState<{ id: string; values: string[] }>();
  useEffect(() => {
    window.scrollTo(0, 0);
    if (!id) return;
    let active = true;
    readContent("film:" + id).then(value => {
      const values = parseStills(value);
      if (active && values) setStoredStills({ id, values });
    }).catch(() => {});
    return () => { active = false; };
  }, [id]);

  return (
    <ProjectPage title={filmData?.title || "Film"} category="Film">
      {filmData ? (
        <ProjectViewer
          key={id}
          title={filmData.title}
          stills={(storedStills && storedStills.id === id ? storedStills.values : filmData.sceenImageSrcList.map(imageSource => require(`images/film${imageSource}`))).map(src => ({ src }))}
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

