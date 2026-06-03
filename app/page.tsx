import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

import { ContactCardPopup } from "@/components/contact-card-popup";
import { HeroSlideshow } from "@/components/hero-slideshow";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import corporateServiceImage from "@/public/assets/images/cater-cart-39.jpg";
import customMenuImage from "@/public/assets/images/cater-cart-41.jpg";
import eventPreviewFour from "@/public/assets/images/cater-cart-43.jpg";
import heroPreviewOne from "@/public/assets/images/cater-cart-1.jpg";
import eventPreviewThree from "@/public/assets/images/cater-cart-17.jpg";
import privateEventsImage from "@/public/assets/images/cater-cart-23.jpg";
import eventPreviewFive from "@/public/assets/images/cater-cart-24.jpg";
import eventPreviewSix from "@/public/assets/images/cater-cart-31.jpg";
import eventPreviewSeven from "@/public/assets/images/cater-cart-49.jpg";
import weddingServiceImage from "@/public/assets/images/cater-cart-20.jpg";

export const metadata: Metadata = {
  title: "Custom Catering in Bend, Oregon",
  description:
    "Cater Cart provides custom catering for weddings, private events, and corporate gatherings in Bend, Oregon. Fresh, locally-inspired menus tailored to your event.",
  keywords: [
    "catering Bend Oregon",
    "wedding catering Bend",
    "event catering Bend Oregon",
    "private chef Bend",
    "Central Oregon catering",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Cater Cart | Custom Catering in Bend, Oregon",
    description:
      "Cater Cart provides custom catering for weddings, private events, and corporate gatherings in Bend, Oregon. Fresh, locally-inspired menus tailored to your event.",
    url: "/",
    images: ["/assets/images/cater-cart-49.jpg"],
  },
};

const services = [
  {
    title: "Wedding Catering",
    description:
      "Refined wedding menus designed around your style, venue, and guest experience in Bend and across Central Oregon.",
    image: weddingServiceImage,
  },
  {
    title: "Private Events",
    description:
      "Thoughtful catering for milestone dinners, birthdays, and celebrations with seasonal ingredients and attentive service.",
    image: privateEventsImage,
  },
  {
    title: "Corporate Catering",
    description:
      "Reliable, elevated catering for business lunches, retreats, and company gatherings throughout Bend, Oregon.",
    image: corporateServiceImage,
  },
  {
    title: "Custom Menus",
    description:
      "Every menu is built from scratch to match your event goals, dietary needs, and preferred service style.",
    image: customMenuImage,
  },
];

const galleryItems = [
  {
    src: eventPreviewThree,
    alt: "Wedding catering setup in Bend Oregon",
  },
  {
    src: eventPreviewFive,
    alt: "Corporate catering table in Central Oregon",
  },
  {
    src: eventPreviewSix,
    alt: "Private event catering spread in Bend Oregon",
  },
  {
    src: eventPreviewFour,
    alt: "Custom catered dinner event in Bend Oregon",
  },
  {
    src: heroPreviewOne,
    alt: "Buffet service for an event in Bend Oregon",
  },
  {
    src: eventPreviewSeven,
    alt: "Catered gathering in Central Oregon",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-black text-white">
      <SiteHeader />

      <section className="relative min-h-[68vh] overflow-hidden pb-20 pt-12 text-center md:min-h-[78vh] md:pt-16">
        <HeroSlideshow />

        <div className="relative mx-auto max-w-4xl rounded-[28px] border border-white/10 bg-black/30 px-6 py-10 backdrop-blur-[2px] md:px-10 md:py-14">
          <p className="mb-4 text-sm uppercase tracking-[0.3em] text-zinc-300">Bend, Oregon Catering</p>
          <h1 className="flex items-center justify-center gap-3 text-4xl leading-tight text-white md:gap-5 md:text-6xl">
            <Image
              src="/assets/images/cater-cart-icon-white-clear.png"
              alt=""
              aria-hidden="true"
              width={49}
              height={49}
              className="h-[2.05rem] w-[2.05rem] md:h-[3.05rem] md:w-[3.05rem]"
            />
            <span>
              Custom Catering
              <br />
              in Central Oregon
            </span>
            <Image
              src="/assets/images/cater-cart-icon-white-clear.png"
              alt=""
              aria-hidden="true"
              width={49}
              height={49}
              className="h-[2.05rem] w-[2.05rem] md:h-[3.05rem] md:w-[3.05rem]"
            />
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-zinc-200 md:text-xl">
            Thoughtfully crafted menus for weddings, private events, and corporate gatherings across Central Oregon.
          </p>
          <Link
            href="/build-menu"
            className="mt-8 inline-flex rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition hover:opacity-90"
          >
            Build a Menu
          </Link>
        </div>
      </section>

      <section id="services" className="deferred-section mx-auto max-w-6xl px-6 py-20">
        <h2 className="flex items-center justify-center gap-3 text-center text-3xl font-semibold text-white md:gap-4 md:text-4xl">
          <Image
            src="/assets/images/cater-cart-icon-white-clear.png"
            alt=""
            aria-hidden="true"
            width={38}
            height={38}
            className="h-[1.7rem] w-[1.7rem] md:h-[2.35rem] md:w-[2.35rem]"
          />
          <span>Catering Services</span>
          <Image
            src="/assets/images/cater-cart-icon-white-clear.png"
            alt=""
            aria-hidden="true"
            width={38}
            height={38}
            className="h-[1.7rem] w-[1.7rem] md:h-[2.35rem] md:w-[2.35rem]"
          />
        </h2>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {services.map((service) => (
            <article
              key={service.title}
              className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-sm shadow-black/30"
            >
              <Image
                src={service.image}
                alt={service.title}
                fill
                placeholder="blur"
                quality={86}
                sizes="(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/45 to-black/75" />
              <div className="relative min-h-[260px] p-6">
                <h3 className="text-2xl text-white">{service.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-200">{service.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="about" className="deferred-section border-y border-zinc-900 bg-zinc-950 px-6 py-20">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="flex items-center justify-center gap-3 text-3xl font-semibold text-white md:gap-4 md:text-4xl">
            <Image
              src="/assets/images/cater-cart-icon-white-clear.png"
              alt=""
              aria-hidden="true"
              width={38}
              height={38}
              className="h-[1.7rem] w-[1.7rem] md:h-[2.35rem] md:w-[2.35rem]"
            />
            <span>About Cater Cart</span>
            <Image
              src="/assets/images/cater-cart-icon-white-clear.png"
              alt=""
              aria-hidden="true"
              width={38}
              height={38}
              className="h-[1.7rem] w-[1.7rem] md:h-[2.35rem] md:w-[2.35rem]"
            />
          </h2>
          <p className="mt-6 text-lg text-zinc-300">
            Cater Cart is a Bend-based catering company focused on elevated, locally-inspired menus for weddings,
            private dinners, and polished corporate events. We bring a warm, personal touch to every celebration across
            Central Oregon.
          </p>
        </div>
      </section>

      <section id="events" className="deferred-section mx-auto max-w-6xl px-6 py-20">
        <h2 className="mb-12 flex items-center justify-center gap-3 text-center text-3xl font-semibold text-white md:gap-4 md:text-4xl">
          <Image
            src="/assets/images/cater-cart-icon-white-clear.png"
            alt=""
            aria-hidden="true"
            width={38}
            height={38}
            className="h-[1.7rem] w-[1.7rem] md:h-[2.35rem] md:w-[2.35rem]"
          />
          <span>Recent Events</span>
          <Image
            src="/assets/images/cater-cart-icon-white-clear.png"
            alt=""
            aria-hidden="true"
            width={38}
            height={38}
            className="h-[1.7rem] w-[1.7rem] md:h-[2.35rem] md:w-[2.35rem]"
          />
        </h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {galleryItems.map((item) => (
            <figure key={item.alt} className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
              <Image
                src={item.src}
                alt={item.alt}
                placeholder="blur"
                quality={84}
                sizes="(min-width: 768px) 33vw, 50vw"
                className="h-48 w-full object-cover md:h-64"
              />
            </figure>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Link
            href="/gallery"
            className="inline-flex rounded-full border border-zinc-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-900"
          >
            View Full Gallery
          </Link>
        </div>
      </section>

      <section id="contact" className="px-6 py-24 text-center">
        <div className="mx-auto max-w-3xl rounded-[28px] border border-zinc-800 bg-white px-6 py-12 text-black shadow-2xl shadow-black/30 md:px-10">
          <h2 className="flex items-center justify-center gap-3 text-3xl font-semibold md:gap-4 md:text-4xl">
            <Image
              src="/assets/images/cater-cart-icon-grey-clear.png"
              alt=""
              aria-hidden="true"
              width={38}
              height={38}
              className="h-[1.7rem] w-[1.7rem] md:h-[2.35rem] md:w-[2.35rem]"
            />
            <span>Let&apos;s Plan Your Event</span>
            <Image
              src="/assets/images/cater-cart-icon-grey-clear.png"
              alt=""
              aria-hidden="true"
              width={38}
              height={38}
              className="h-[1.7rem] w-[1.7rem] md:h-[2.35rem] md:w-[2.35rem]"
            />
          </h2>
          <p className="mt-4 text-zinc-600">
            Tell us about your date, guest count, and vision, and we&apos;ll craft a custom catering plan for your Bend,
            Oregon event.
          </p>
          <ContactCardPopup />
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
