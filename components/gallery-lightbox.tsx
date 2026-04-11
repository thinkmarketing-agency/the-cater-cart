"use client";

import { useEffect, useState } from "react";

type Photo = {
  src: string;
  alt: string;
};

export function GalleryLightbox({ photos }: { photos: Photo[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) {
      return;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveIndex(null);
      }

      if (event.key === "ArrowRight") {
        setActiveIndex((current) => (current === null ? 0 : (current + 1) % photos.length));
      }

      if (event.key === "ArrowLeft") {
        setActiveIndex((current) => (current === null ? 0 : (current - 1 + photos.length) % photos.length));
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex, photos.length]);

  const currentIndex = activeIndex ?? 0;
  const activePhoto = activeIndex === null ? null : photos[currentIndex];

  return (
    <>
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {photos.map((photo, index) => (
          <button
            key={photo.src}
            type="button"
            onClick={() => setActiveIndex(index)}
            className="mb-4 block w-full break-inside-avoid overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 text-left shadow-sm shadow-black/30"
          >
            <img
              src={photo.src}
              alt={photo.alt}
              loading="lazy"
              className="h-auto w-full transition duration-300 hover:scale-[1.01]"
            />
          </button>
        ))}
      </div>

      {activePhoto ? (
        <div className="fixed inset-0 z-[70] bg-black/95 px-4 py-4 md:px-8 md:py-6" role="dialog" aria-modal="true">
          <div className="mx-auto flex h-full max-w-7xl flex-col">
            <div className="mb-3 flex items-center justify-between gap-4 text-sm text-zinc-300">
              <p>
                {currentIndex + 1} / {photos.length}
              </p>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                className="rounded-full border border-zinc-700 px-3 py-1.5 text-xs uppercase tracking-[0.16em] hover:bg-zinc-900"
              >
                Close
              </button>
            </div>

            <div className="relative flex-1 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">
              <img src={activePhoto.src} alt={activePhoto.alt} className="h-full w-full object-contain" />

              <button
                type="button"
                onClick={() => setActiveIndex((currentIndex - 1 + photos.length) % photos.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 px-3 py-2 text-sm font-semibold text-black shadow-lg hover:bg-white"
                aria-label="Previous photo"
              >
                ←
              </button>

              <button
                type="button"
                onClick={() => setActiveIndex((currentIndex + 1) % photos.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 px-3 py-2 text-sm font-semibold text-black shadow-lg hover:bg-white"
                aria-label="Next photo"
              >
                →
              </button>
            </div>

            <div className="mt-3 overflow-x-auto">
              <div className="flex gap-2 pb-1">
                {photos.map((photo, index) => (
                  <button
                    key={`${photo.src}-thumb`}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    className={`overflow-hidden rounded-lg border ${
                      index === currentIndex ? "border-white" : "border-zinc-700"
                    }`}
                    aria-label={`View photo ${index + 1}`}
                  >
                    <img src={photo.src} alt="" aria-hidden="true" className="h-14 w-14 object-cover md:h-16 md:w-16" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
