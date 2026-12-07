"use client";

import { useEffect, useRef } from "react";

export default function ParallaxBackdrop() {
  const spotlightRef = useRef<HTMLDivElement>(null);
  const dotMatrixRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animationFrame: number | null = null;

    const resetLayers = () => {
      if (spotlightRef.current) {
        spotlightRef.current.style.transform = "translate3d(-50%, 0, 0)";
      }
      if (dotMatrixRef.current) {
        dotMatrixRef.current.style.transform = "translate3d(0, 0, 0)";
      }
    };

    const updateLayers = () => {
      if (reducedMotion.matches) {
        resetLayers();
        return;
      }
      if (animationFrame !== null) return;

      animationFrame = window.requestAnimationFrame(() => {
        animationFrame = null;
        const scrollOffset = Math.max(0, window.scrollY);
        const spotlightOffset = Math.min(scrollOffset * 0.06, 110);
        const dotOffset = Math.min(scrollOffset * 0.12, 180);

        if (spotlightRef.current) {
          spotlightRef.current.style.transform = `translate3d(-50%, ${spotlightOffset}px, 0)`;
        }
        if (dotMatrixRef.current) {
          dotMatrixRef.current.style.transform = `translate3d(0, ${dotOffset}px, 0)`;
        }
      });
    };

    const handleMotionPreferenceChange = () => {
      if (reducedMotion.matches) {
        if (animationFrame !== null) {
          window.cancelAnimationFrame(animationFrame);
          animationFrame = null;
        }
        resetLayers();
      } else {
        updateLayers();
      }
    };

    window.addEventListener("scroll", updateLayers, { passive: true });
    reducedMotion.addEventListener("change", handleMotionPreferenceChange);
    updateLayers();

    return () => {
      window.removeEventListener("scroll", updateLayers);
      reducedMotion.removeEventListener("change", handleMotionPreferenceChange);
      if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <div aria-hidden="true" className="spatial-backdrop">
      <div ref={spotlightRef} className="spatial-spotlight" />
      <div ref={dotMatrixRef} className="spatial-dots" />
      <div className="spatial-grid" />
      <div className="spatial-fade" />
    </div>
  );
}
