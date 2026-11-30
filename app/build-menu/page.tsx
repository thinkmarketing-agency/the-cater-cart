import type { Metadata } from "next";

import { MenuBuilderDemo } from "../../components/menu-builder-demo";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { sampleMenus } from "@/data/menus";

const title = "Catering Menu Builder";
const description = "Build a catering menu for your Bend, Oregon event. Compare meals, appetizers, and platters, estimate your food budget, and request a quote.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/build-menu" },
  openGraph: {
    title: `${title} | Cater Cart`,
    description,
    url: "/build-menu",
    images: ["/assets/images/cater-cart-49.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | Cater Cart`,
    description,
    images: ["/assets/images/cater-cart-49.jpg"],
  },
};

export default function BuildMenuPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <SiteHeader />

      <section className="px-4 pb-5 pt-6 text-center md:pb-10 md:pt-12">
        <h1 className="text-4xl leading-tight md:text-6xl">Build Your Catering Menu</h1>
        <p className="mx-auto mt-2 max-w-xl text-base text-zinc-300 md:text-lg">
          Plan a menu for your guest count and budget.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-3 pb-12 sm:px-6">
        <MenuBuilderDemo menus={sampleMenus} />
      </section>

      <div className="pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-0">
        <SiteFooter />
      </div>
    </main>
  );
}
