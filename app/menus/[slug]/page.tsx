import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { PrintButton } from "@/components/print-button";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { sampleMenus } from "@/data/menus";

export function generateStaticParams() {
  return sampleMenus.map((menu) => ({ slug: menu.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const menu = sampleMenus.find((m) => m.slug === slug);
  if (!menu) return {};
  const name = [menu.title, menu.titleLine2].filter(Boolean).join(" ");
  const pricing = menu.pricingType === "platter" ? "Prices vary by item and platter size."
    : menu.pricePerPerson > 0 ? `Starting at $${menu.pricePerPerson} per person.`
    : "Prices vary by selection.";
  return {
    title: `${name} Menu`,
    description: `Explore the ${name} catering menu from Cater Cart in Bend, Oregon. ${pricing}`,
    alternates: { canonical: `/menus/${menu.slug}` },
  };
}

export default async function MenuDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const menu = sampleMenus.find((m) => m.slug === slug);
  if (!menu) notFound();

  return (
    <main className="min-h-screen bg-black text-white print:bg-white print:text-black">
      {/* Screen header — hidden when printing */}
      <div className="print:hidden">
        <SiteHeader />
      </div>

      {/* Print-only header */}
      <div className="hidden print:flex print:items-center print:justify-between print:border-b print:border-zinc-200 print:pb-6 print:mb-10">
        <Image
          src="/assets/images/cater-cart-horizontal-clear.png"
          alt="Cater Cart"
          width={180}
          height={52}
          className="h-auto w-[150px]"
        />
        <div className="text-right">
          <p className="text-sm text-zinc-500">thecatercart.com</p>
          <p className="text-sm text-zinc-500">541-728-3720</p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-6 pb-20 pt-12 md:pt-16 print:px-0 print:pt-0">
        {/* Back link — screen only */}
        <Link
          href="/menus"
          className="print:hidden mb-8 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
        >
          ← All Menus
        </Link>

        {/* Menu title + price */}
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between print:mt-0 print:flex-row print:items-end print:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-zinc-400 print:text-zinc-500">
              {menu.category}
            </p>
            <h1 className="mt-1 text-4xl leading-tight text-white md:text-5xl print:text-black print:text-4xl">
              {menu.title}
              {menu.titleLine2 && <><br />{menu.titleLine2}</>}
            </h1>
          </div>
          <div className="sm:text-right print:text-right">
            {menu.priceLabel ? (
              <p className="max-w-[18rem] text-sm font-medium leading-snug text-zinc-300 print:max-w-none print:text-base print:text-zinc-600">
                {menu.priceLabel}
              </p>
            ) : (
              <>
                <p className="text-3xl font-semibold text-white print:text-black">${menu.pricePerPerson}</p>
                <p className="text-sm text-zinc-400 print:text-zinc-500">per person</p>
              </>
            )}
          </div>
        </div>

        {/* Print button — screen only */}
        <div className="mt-6 mb-10 print:hidden">
          <PrintButton />
        </div>

        {/* Divider */}
        <div className="border-t border-zinc-700 print:border-zinc-300" />

        {/* Sections */}
        <div className="mt-10 space-y-10 print:mt-8 print:space-y-8">
          {menu.sections.map((section, idx) => (
            <div key={section.heading}>
              {/* Section heading row */}
              <div className="mb-4 flex items-baseline justify-between gap-4">
                  <h2 className="text-sm font-semibold uppercase tracking-[0.3em] text-zinc-400 print:text-zinc-500">
                  {section.heading}
                </h2>
                {section.choiceNote && (
                    <span className="text-sm italic text-amber-400 print:text-zinc-600">
                    {section.choiceNote}
                  </span>
                )}
              </div>

              {/* Items */}
              <ul className="space-y-4 print:space-y-3">
                {section.items.map((item) => (
                  <li key={item.name} className="flex items-start gap-3.5">
                    <span className="mt-[0.5rem] h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-600 print:bg-zinc-400" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[1.2rem] leading-snug text-white print:text-black print:font-semibold print:text-lg">
                          {item.name}
                        </p>
                        {item.addon && (
                          <span className="rounded-full border border-zinc-700 px-3 py-0.5 text-sm text-zinc-400 print:border-zinc-300 print:text-zinc-500">
                            {item.addon}
                          </span>
                        )}
                      </div>
                      {item.description && (
                        <p className="mt-1 text-base leading-relaxed text-zinc-400 print:text-zinc-500">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>

              {/* Flavors sub-list */}
              {section.flavors && section.flavors.length > 0 && (
                <div className="mt-5 ml-5 border-l-2 border-zinc-800 pl-4 print:border-zinc-200">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-zinc-500 print:text-zinc-400">
                    Flavors
                  </p>
                  <ul className="space-y-1.5">
                    {section.flavors.map((flavor) => (
                      <li key={flavor} className="flex items-start gap-2 text-base text-zinc-400 print:text-zinc-600">
                        <span className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full bg-zinc-700 print:bg-zinc-400" />
                        {flavor}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Section divider (skip after last) */}
              {idx < menu.sections.length - 1 && (
                <div className="mt-8 border-t border-zinc-800/50 print:border-zinc-100 print:mt-6" />
              )}
            </div>
          ))}
        </div>

        {/* Footer note */}
        <p className="mt-12 text-sm text-zinc-500 print:mt-8 print:text-xs print:text-zinc-400">
          Pricing and availability subject to change. Contact us to discuss customizations for your event.
          <span className="print:inline hidden"> · thecatercart@gmail.com · 541-728-3720</span>
        </p>
      </div>

      {/* Screen footer — hidden when printing */}
      <div className="print:hidden">
        <SiteFooter />
      </div>
    </main>
  );
}
