import React, { useEffect, useRef } from "react";
import { BrowserRouter } from "react-router-dom";
import { Navigation } from "router";
import styled, { createGlobalStyle } from "styled-components";

function App() {
  const ring = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const hide = () => {
      ring.current?.removeAttribute("data-visible");
      document.body.removeAttribute("data-custom-cursor");
    };
    const move = (event: PointerEvent) => {
      const el = ring.current;
      const target = event.target;
      const nativeTarget = target instanceof Element && target.closest("input, textarea, select, [contenteditable]:not([contenteditable=\"false\"]), iframe");
      if (!el || event.pointerType !== "mouse" || !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches || nativeTarget || window.location.pathname.startsWith("/admin")) {
        hide();
        return;
      }
      el.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      el.dataset.visible = "true";
      document.body.dataset.customCursor = "true";
    };
    const leave = (event: PointerEvent) => {
      if (!event.relatedTarget || event.relatedTarget instanceof HTMLIFrameElement) hide();
    };

    window.addEventListener("pointermove", move, { passive: true, capture: true });
    window.addEventListener("pointerout", leave, true);
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerout", leave, true);
      window.removeEventListener("blur", hide);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);

  return (
    <div className="App">
      <BrowserRouter basename="/">
        <AppContainer>
          <Navigation />
        </AppContainer>
      </BrowserRouter>
      <CursorStyle />
      <CursorDot ref={ring} aria-hidden="true" />
    </div>
  );
}

export default App;

const AppContainer = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 0 auto;
  padding: 0;
`;

const CursorStyle = createGlobalStyle`
  @media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
    body[data-custom-cursor="true"], body[data-custom-cursor="true"] * { cursor: none !important; }
  }
`;

const CursorDot = styled.span`
  display: none;
  @media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
    display: block;
    box-sizing: border-box;
    position: fixed;
    top: -5px;
    left: -5px;
    width: 10px;
    height: 10px;
    background: #fff;
    border-radius: 50%;
    box-shadow: 0 0 3px #0005;
    pointer-events: none;
    z-index: 10000;
    opacity: 0;
    transition: opacity 120ms ease;
    &[data-visible="true"] {
      opacity: 1;
      transition: opacity 120ms ease;
    }
  }
`;
