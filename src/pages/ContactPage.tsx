import React from "react";
import styled from "styled-components";
import { WorkGallery } from "components/WorkGallery";

const ContactPage = () => (
  <WorkGallery title="Contact">
    <Profile>
      <Portrait
        src={require("images/profile-picture.webp")}
        alt="Byeonghwi Min behind the camera on set"
        width={1000}
        height={486}
      />
      <About>
        <h2>Byeonghwi Min <span lang="ko">민병휘</span></h2>
        <p>
          Byeonghwi Min is a director of photography working across commercials,
          music videos and narrative films. His work explores the relationship
          between light, space and emotion, balancing naturalistic textures
          with carefully composed images.
        </p>
        <Details>
          <div>
            <h3>Inquiries</h3>
            <a href="mailto:alsqudgnl@naver.com">alsqudgnl@naver.com</a>
            <a href="tel:+821030536549">+82 10-3053-6549</a>
          </div>
          <div>
            <h3>Elsewhere</h3>
            <Social>
              <a href="https://www.instagram.com/minbyeonghwi/" target="_blank" rel="noopener noreferrer">Instagram</a>
              <a href="https://vimeo.com/user192123038" target="_blank" rel="noopener noreferrer">Vimeo</a>
              <a href="https://www.youtube.com/playlist?list=PLDBkvfvnit_xLQORwAQ5d12sQd4Y49FgO" target="_blank" rel="noopener noreferrer">YouTube</a>
            </Social>
          </div>
        </Details>
      </About>
    </Profile>
  </WorkGallery>
);

export default ContactPage;

const Profile = styled.section`
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  align-items: start;
  gap: clamp(32px, 5vw, 92px);
  @media (max-width: 850px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 30px;
  }
`;

const Portrait = styled.img`
  width: 100%;
  height: auto;
  display: block;
  object-fit: contain;
`;

const About = styled.div`
  min-width: 0;
  max-width: 640px;
  h2 {
    margin: 0 0 20px;
    font: 400 clamp(25px, 2.5vw, 40px)/1.15 Georgia, serif;
    letter-spacing: -.035em;
  }
  h2 span {
    display: inline-block;
    margin-left: 10px;
    font: 400 14px/1.4 "Helvetica Neue", Arial, sans-serif;
    letter-spacing: 0;
    color: #b6b6b6;
  }
  p {
    margin: 0;
    max-width: 48ch;
    font: 400 clamp(18px, 1.35vw, 22px)/1.55 "Helvetica Neue", Arial, sans-serif;
    letter-spacing: -.025em;
    color: #e4e4e0;
  }
`;

const Details = styled.div`
  margin-top: clamp(24px, 2.5vw, 36px);
  display: grid;
  gap: 24px;
  @media (min-width: 1200px) {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }
  > div {
    border-top: 1px solid #444;
    padding-top: 16px;
  }
  h3 {
    color: #aaa;
    font: 400 12px/1.3 "Helvetica Neue", Arial, sans-serif;
    letter-spacing: .06em;
    text-transform: uppercase;
    margin: 0 0 10px;
  }
  a {
    display: block;
    color: #f5f5f3;
    text-decoration: none;
    line-height: 1.7;
    font-size: 16px;
    overflow-wrap: anywhere;
  }
  a:hover, a:focus-visible {
    text-decoration: underline;
    text-underline-offset: 4px;
  }
`;

const Social = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
`;
