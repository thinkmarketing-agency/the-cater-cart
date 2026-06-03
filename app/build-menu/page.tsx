import Image from "next/image";
import type { Metadata } from "next";

import { MenuBuilderDemo } from "../../components/menu-builder-demo";
import { ContactCardPopup } from "@/components/contact-card-popup";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { sampleMenus } from "@/data/menus";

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

export default async function BuildMenuPage() {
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
              width={49}
              height={49}
              className="h-[2.05rem] w-[2.05rem] md:h-[3.05rem] md:w-[3.05rem]"
            />
            <span>Custom Menu Builder</span>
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
            Explore sample dishes, adjust guest count, build a draft menu, and preview a catering estimate. If
            you&apos;re not sure what you want or need guidance, contact us and we&apos;ll help you plan the right menu.
          </p>
          <ContactCardPopup
            buttonLabel="Contact Us"
            buttonClassName="mt-6 inline-flex rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition hover:opacity-90"
          />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        <MenuBuilderDemo menus={sampleMenus} />
      </section>

      <SiteFooter />
    </main>
  );
}
