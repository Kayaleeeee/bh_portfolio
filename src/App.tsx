import React, { useEffect, useRef } from "react";
import { BrowserRouter } from "react-router-dom";
import { Navigation } from "router";
import styled from "styled-components";

function App() {
  const ring = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const hide = () => ring.current?.removeAttribute("data-visible");
    const move = (event: PointerEvent) => {
      const el = ring.current;
      if (!el || event.pointerType !== "mouse") {
        hide();
        return;
      }
      el.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      el.dataset.visible = "true";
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
      <CursorRing ref={ring} aria-hidden="true" />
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

const CursorRing = styled.span`
  display: none;
  @media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
    display: block;
    box-sizing: border-box;
    position: fixed;
    top: -12px;
    left: -12px;
    width: 24px;
    height: 24px;
    border: 1px solid #fff;
    border-radius: 50%;
    box-shadow: 0 0 3px #0005;
    pointer-events: none;
    z-index: 10000;
    opacity: 0;
    transition: opacity 120ms ease;
    &[data-visible="true"] {
      opacity: 1;
      transition: transform 120ms ease-out, opacity 120ms ease;
    }
  }
`;
