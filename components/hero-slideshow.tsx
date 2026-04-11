"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import heroOne from "@/public/assets/images/cater-cart-1.jpg";
import heroFour from "@/public/assets/images/cater-cart-4.jpg";
import heroSix from "@/public/assets/images/cater-cart-6.jpg";
import heroFortyEight from "@/public/assets/images/cater-cart-48.jpg";
import heroFortyNine from "@/public/assets/images/cater-cart-49.jpg";

const heroSlides = [heroOne, heroFour, heroSix, heroFortyEight, heroFortyNine];

export function HeroSlideshow() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCurrentIndex((current) => (current + 1) % heroSlides.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {heroSlides.map((src, index) => (
        <Image
          key={src.src}
          src={src}
          alt=""
          aria-hidden="true"
          fill
          priority={index === 0}
          placeholder="blur"
          quality={88}
          sizes="100vw"
          className={`object-cover transition-all duration-[1800ms] ease-out will-change-transform will-change-opacity ${
            index === currentIndex ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"
          }`}
        />
      ))}

      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/35 to-black/60" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_rgba(0,0,0,0.18)_55%,_rgba(0,0,0,0.42)_100%)]" />
    </div>
  );
}
