import { WorkGallery, WorkGrid, WorkCard } from "components/WorkGallery";
import React from "react";

export const FilmListPage = () => {
  const filmList = [
    { name: "있는힘껏", src: require("images/film/film_1/main.JPG") },
    {
      name: "불안은 영혼을 잠식한다",
      src: require("images/film/film_2/main.jpeg"),
    },
    {
      name: "황금마차 떠났다",
      src: require("images/film/film_3/main.jpeg"),
    },
    {
      name: "너의 기억",
      src: require("images/film/film_4/main.jpeg"),
    },
    {
      name: "출장",
      src: require("images/film/film_5/main.jpeg"),
    },
  ];

  return (
    <WorkGallery title="Film">
      <WorkGrid data-film="true">
        {filmList.map((film, index) => (
          <WorkCard
            key={film.name}
            to={`/film/${index + 1}`}
            title={film.name}
            src={film.src}
            poster={index < 3}
            wide={index >= 3}
          />
        ))}
      </WorkGrid>
    </WorkGallery>
  );
};
