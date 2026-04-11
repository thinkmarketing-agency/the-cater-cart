import Image from "next/image";
import type { Metadata } from "next";

import { MenuBuilderDemo } from "@/components/menu-builder-demo";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Custom Menu Builder",
  description:
    "Use Cater Cart’s custom menu builder to explore dishes, estimate pricing, and plan your Bend, Oregon event.",
  alternates: {
    canonical: "/build-menu",
  },
  openGraph: {
    title: "Custom Menu Builder | Cater Cart",
    description:
      "Use Cater Cart’s custom menu builder to explore dishes, estimate pricing, and plan your Bend, Oregon event.",
    url: "/build-menu",
    images: ["/assets/images/cater-cart-41.jpg"],
  },
};

export default function BuildMenuPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <SiteHeader />

      <section className="px-6 pb-14 pt-12 text-center md:pt-16">
        <div className="mx-auto max-w-4xl">
          <p className="mb-4 text-sm uppercase tracking-[0.3em] text-zinc-400">Interactive Quote Builder</p>
          <h1 className="flex items-center justify-center gap-3 text-4xl leading-tight md:gap-5 md:text-6xl">
            <Image
              src="/assets/images/cater-cart-icon-white-clear.png"
              alt=""
              aria-hidden="true"
              width={36}
              height={36}
              className="h-6 w-6 md:h-9 md:w-9"
            />
            <span>Custom Menu Builder</span>
            <Image
              src="/assets/images/cater-cart-icon-white-clear.png"
              alt=""
              aria-hidden="true"
              width={36}
              height={36}
              className="h-6 w-6 md:h-9 md:w-9"
            />
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-zinc-300 md:text-xl">
            Explore sample dishes, adjust guest count, build a draft menu, and preview a catering estimate — all with
            the front-end experience working now.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        <MenuBuilderDemo />
      </section>

      <SiteFooter />
    </main>
  );
}
