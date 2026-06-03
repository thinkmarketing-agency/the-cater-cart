import Image from "next/image";
import type { Metadata } from "next";

import { GalleryLightbox } from "@/components/gallery-lightbox";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Browse recent Cater Cart events, weddings, and catered gatherings in Bend and across Central Oregon.",
  alternates: {
    canonical: "/gallery",
  },
  openGraph: {
    title: "Gallery | Cater Cart",
    description:
      "Browse recent Cater Cart events, weddings, and catered gatherings in Bend and across Central Oregon.",
    url: "/gallery",
    images: ["/assets/images/cater-cart-43.jpg"],
  },
};

const photoFiles = [
  "cater-cart-17.jpg",
  "cater-cart-3.jpg",
  "cater-cart-28.jpg",
  "cater-cart-1.jpg",
  "cater-cart-43.jpg",
  "cater-cart-9.jpg",
  "cater-cart-24.jpg",
  "cater-cart-36.jpg",
  "cater-cart-14.jpg",
  "cater-cart-31.jpg",
  "cater-cart-21.jpg",
  "cater-cart-7.jpg",
  "cater-cart-45.jpg",
  "cater-cart-12.jpg",
  "cater-cart-26.jpg",
  "cater-cart-40.jpg",
  "cater-cart-5.jpg",
  "cater-cart-18.jpg",
  "cater-cart-33.jpg",
  "cater-cart-10.jpg",
  "cater-cart-22.jpg",
  "cater-cart-47.jpg",
  "cater-cart-2.jpg",
  "cater-cart-29.jpg",
  "cater-cart-15.jpg",
  "cater-cart-38.jpg",
  "cater-cart-6.jpg",
  "cater-cart-41.jpg",
  "cater-cart-11.jpg",
  "cater-cart-25.jpg",
  "cater-cart-49.jpg",
  "cater-cart-4.jpg",
  "cater-cart-32.jpg",
  "cater-cart-13.jpg",
  "cater-cart-19.jpg",
  "cater-cart-44.jpg",
  "cater-cart-8.jpg",
  "cater-cart-27.jpg",
  "cater-cart-34.jpg",
  "cater-cart-16.jpg",
  "cater-cart-46.jpg",
  "cater-cart-20.jpg",
  "cater-cart-30.jpg",
  "cater-cart-42.jpg",
  "cater-cart-23.jpg",
  "cater-cart-35.jpg",
  "cater-cart-48.jpg",
  "cater-cart-37.jpg",
  "cater-cart-39.jpg",
];

const photos = photoFiles.map((fileName, index) => ({
  src: `/assets/images/${fileName}`,
  alt: `Cater Cart gallery photo ${index + 1} in Bend, Oregon`,
}));

export default function GalleryPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <SiteHeader />

      <section className="px-6 pb-16 pt-12 text-center md:pt-16">
        <div className="mx-auto max-w-4xl">
          <p className="mb-4 text-sm uppercase tracking-[0.3em] text-zinc-400">Recent Events</p>
          <h1 className="flex items-center justify-center gap-3 text-4xl leading-tight text-white md:gap-5 md:text-6xl">
            <Image
              src="/assets/images/cater-cart-icon-white-clear.png"
              alt=""
              aria-hidden="true"
              width={49}
              height={49}
              className="h-[2.05rem] w-[2.05rem] md:h-[3.05rem] md:w-[3.05rem]"
            />
            <span>Cater Cart Gallery</span>
            <Image
              src="/assets/images/cater-cart-icon-white-clear.png"
              alt=""
              aria-hidden="true"
              width={49}
              height={49}
              className="h-[2.05rem] w-[2.05rem] md:h-[3.05rem] md:w-[3.05rem]"
            />
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-zinc-300 md:text-xl">
            A look at weddings, private dinners, and catered gatherings from Bend and across Central Oregon.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        <GalleryLightbox photos={photos} />
      </section>

      <SiteFooter />
    </main>
  );
}
