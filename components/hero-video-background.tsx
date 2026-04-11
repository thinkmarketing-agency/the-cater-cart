"use client";

import { useState } from "react";

export function HeroVideoBackground() {
  const [isLoopTransitioning, setIsLoopTransitioning] = useState(false);

  return (
    <>
      <video
        autoPlay
        muted
        loop
        playsInline
        onTimeUpdate={(event) => {
          const video = event.currentTarget;

          if (!video.duration || Number.isNaN(video.duration)) {
            return;
          }

          const timeRemaining = video.duration - video.currentTime;

          if (timeRemaining < 0.55 && !isLoopTransitioning) {
            setIsLoopTransitioning(true);
          }

          if (video.currentTime < 0.2 && isLoopTransitioning) {
            setIsLoopTransitioning(false);
          }
        }}
        className="absolute inset-0 h-full w-full object-cover object-center opacity-60 [animation:hero-pan_18s_ease-in-out_infinite_alternate]"
      >
        <source src="/assets/images/cater-cart-hero.mp4" type="video/mp4" />
      </video>

      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/35 to-black/55" />
      <div
        className={`absolute inset-0 bg-black transition-opacity duration-1000 ${
          isLoopTransitioning ? "opacity-18" : "opacity-0"
        }`}
      />
    </>
  );
}
