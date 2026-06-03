import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { sampleMenus } from "@/data/menus";

export const metadata: Metadata = {
  title: "Sample Menus",
  description:
    "Browse Cater Cart's sample catering menus for weddings, private events, and corporate gatherings in Bend, Oregon.",
  alternates: { canonical: "/menus" },
  openGraph: {
    title: "Sample Menus | Cater Cart",
    description:
      "Browse Cater Cart's sample catering menus for weddings, private events, and corporate gatherings in Bend, Oregon.",
    url: "/menus",
    images: ["/assets/images/cater-cart-41.jpg"],
  },
};

export default function MenusPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <SiteHeader />

      <section className="px-6 pb-16 pt-12 text-center md:pt-16">
        <div className="mx-auto max-w-4xl">
          <p className="mb-4 text-sm uppercase tracking-[0.3em] text-zinc-400">Catering Menus</p>
          <h1 className="flex items-center justify-center gap-3 text-4xl leading-tight text-white md:gap-5 md:text-6xl">
            <Image
              src="/assets/images/cater-cart-icon-white-clear.png"
              alt=""
              aria-hidden="true"
              width={49}
              height={49}
              className="h-[2.05rem] w-[2.05rem] md:h-[3.05rem] md:w-[3.05rem]"
            />
            <span>Sample Menus</span>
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
            Browse our sample menus to get a feel for what we offer. Every menu can be tailored to fit your event,
            guest count, and preferences.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {sampleMenus.map((menu) => (
            <Link
              key={menu.slug}
              href={`/menus/${menu.slug}`}
              className="group flex flex-col rounded-[24px] border border-zinc-800 bg-zinc-950 p-6 shadow-lg shadow-black/30 transition hover:border-zinc-600 hover:bg-zinc-900"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">{menu.category}</p>
                  <h2 className="mt-1 text-2xl leading-tight text-white">
                    {menu.title}
                    {menu.titleLine2 && <><br />{menu.titleLine2}</>}
                  </h2>
                </div>
                <div className="shrink-0 text-right">
                  {menu.priceLabel ? (
                    <p className="max-w-[12rem] text-sm font-medium leading-snug text-zinc-300">
                      {menu.priceLabel}
                    </p>
                  ) : (
                    <>
                      <p className="text-2xl font-semibold text-white">${menu.pricePerPerson}</p>
                      <p className="text-sm text-zinc-400">per person</p>
                    </>
                  )}
                </div>
              </div>

              <ul className="mt-4 flex-1 space-y-2">
                {(menu.previewSections ? menu.sections.slice(0, menu.previewSections) : menu.sections).map((section) => (
                  <li key={section.heading} className="flex items-center gap-2 text-base text-zinc-400">
                    <span className="h-1 w-1 shrink-0 rounded-full bg-zinc-600" />
                    <span>{section.heading}</span>
                    {section.choiceNote && (
                      <span className="ml-auto text-sm italic text-zinc-600">{section.choiceNote}</span>
                    )}
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex items-center gap-2 text-[1.05rem] font-semibold text-white">
                <span>View Menu</span>
                <span className="transition group-hover:translate-x-1">→</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
