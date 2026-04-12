import Image from "next/image";
import type { Metadata } from "next";

import { MenuBuilderDemo } from "@/components/menu-builder-demo";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { MenuData } from "@/app/api/menu/route";

const SHEET_ID = "1hMFzKkWic7U__ZJlN5WKC2F3VxQnWqs9pHVib2rulJ4";
const BASE = `https://opensheet.elk.sh/${SHEET_ID}`;

async function fetchMenuData(): Promise<MenuData> {
  try {
    const [rawItems, rawStyles, rawEvents] = await Promise.all([
      fetch(`${BASE}/menu_items`, { next: { revalidate: 300 } }).then((r) => r.json()),
      fetch(`${BASE}/service_styles`, { next: { revalidate: 300 } }).then((r) => r.json()),
      fetch(`${BASE}/event_types`, { next: { revalidate: 300 } }).then((r) => r.json()),
    ]);

    const menuItems = (rawItems as Array<Record<string, string>>)
      .filter((row) => row.active === "TRUE" && row.id && row.name)
      .map((row) => ({
        id: row.id,
        name: row.name,
        category: row.category,
        description: row.description,
        pricePerPerson: Number(row.price_per_person) || 0,
        tags: row.tags ? row.tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
      }));

    const serviceStyles = (rawStyles as Array<Record<string, string>>)
      .filter((row) => row.active === "TRUE" && row.label)
      .map((row, i) => ({
        id: `style-${i}`,
        label: row.label,
        priceModifier: Number(row.price_modifier) || 0,
        modifierType: (row.modifier_type === "per_person" ? "per_person" : "flat") as "flat" | "per_person",
      }));

    const eventTypes = (rawEvents as Array<Record<string, string>>)
      .filter((row) => row.active === "TRUE" && row.label)
      .map((row) => ({ label: row.label }));

    return { menuItems, serviceStyles, eventTypes };
  } catch {
    return { menuItems: [], serviceStyles: [], eventTypes: [] };
  }
}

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
  const { menuItems, serviceStyles, eventTypes } = await fetchMenuData();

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
        <MenuBuilderDemo menuItems={menuItems} serviceStyles={serviceStyles} eventTypes={eventTypes} />
      </section>

      <SiteFooter />
    </main>
  );
}
