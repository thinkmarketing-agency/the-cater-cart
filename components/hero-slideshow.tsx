"use client";

const heroSlides = [
  "/assets/images/cater-cart-1.jpg",
  "/assets/images/cater-cart-4.jpg",
  "/assets/images/cater-cart-6.jpg",
  "/assets/images/cater-cart-48.jpg",
  "/assets/images/cater-cart-49.jpg",
];

export function HeroSlideshow() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {heroSlides.map((src, index) => (
        <div
          key={src}
          className="absolute inset-0 bg-cover bg-center opacity-0 [animation:hero-fade_30s_infinite]"
          style={{
            backgroundImage: `url(${src})`,
            animationDelay: `${index * 6}s`,
          }}
        />
      ))}

      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/35 to-black/60" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_rgba(0,0,0,0.18)_55%,_rgba(0,0,0,0.42)_100%)]" />
    </div>
  );
}
