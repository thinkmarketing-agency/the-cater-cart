"use client";

import { useMemo, useState } from "react";

import type { SampleMenu, MenuItemEntry } from "@/data/menus";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

type Props = {
  menus: SampleMenu[];
};

type SelectedPlatterSize = "small" | "medium" | "large";

type SelectedMenu = {
  slug: string;
  sectionChoices?: Record<string, string[]>;
  platterItems?: PlatterSelection[];
};

type SizePriceMap = {
  small?: number;
  medium?: number;
  large?: number;
};

type PlatterSelection = {
  sectionHeading: string;
  itemName: string;
  size: SelectedPlatterSize;
  price: number;
  quantity: number;
};

function displayTitle(menu: SampleMenu) {
  return menu.titleLine2 ? `${menu.title} ${menu.titleLine2}` : menu.title;
}

function parsePrice(text?: string): number | null {
  if (!text) return null;
  const match = text.match(/\$\s*(\d+(?:\.\d+)?)/);
  if (!match) return null;
  return Number(match[1]);
}

function parsePlatterItemPrices(item: { name: string; description?: string; addon?: string }): SizePriceMap {
  const prices: SizePriceMap = {};
  const itemText = `${item.name} ${item.description ?? ""} ${item.addon ?? ""}`;

  const smMatch = itemText.match(/(?:\bsm\.?|\bsmall)\b\.?\s*\$\s*(\d+)/i);
  if (smMatch) prices.small = Number(smMatch[1]);

  const mdMatch = itemText.match(/(?:\bmed\.?|\bmd\b|\bmedium)\b\.?\s*\$\s*(\d+)/i);
  if (mdMatch) prices.medium = Number(mdMatch[1]);

  const lgMatch = itemText.match(/(?:\blg\.?|\blarge)\b\.?\s*\$\s*(\d+)/i);
  if (lgMatch) prices.large = Number(lgMatch[1]);

  return prices;
}

function parsePlatterSectionPrices(choiceNote?: string): SizePriceMap {
  if (!choiceNote) return {};

  const prices: SizePriceMap = {};
  const normalized = choiceNote.toLowerCase();

  const smMatch = normalized.match(/(?:\bsm\b|\bsmall\b)\s*\$\s*(\d+)/i);
  if (smMatch) prices.small = Number(smMatch[1]);

  const mdMatch = normalized.match(/(?:\bmed\b|\bmd\b|\bmedium\b)\s*\$\s*(\d+)/i);
  if (mdMatch) prices.medium = Number(mdMatch[1]);

  const lgMatch = normalized.match(/(?:\blg\b|\blarge\b)\s*\$\s*(\d+)/i);
  if (lgMatch) prices.large = Number(lgMatch[1]);

  return prices;
}

function firstAvailableSize(prices: SizePriceMap): SelectedPlatterSize {
  if (prices.small !== undefined) return "small";
  if (prices.medium !== undefined) return "medium";
  return "large";
}

function availableSizes(prices: SizePriceMap) {
  return ([
    { key: "small", label: "Sm", price: prices.small },
    { key: "medium", label: "Md", price: prices.medium },
    { key: "large", label: "Lg", price: prices.large },
  ] as const).filter((option) => option.price !== undefined);
}

function lowestPerPersonPrice(menu: SampleMenu): number {
  if (menu.pricePerPerson > 0) return menu.pricePerPerson;

  let best = Number.POSITIVE_INFINITY;
  for (const section of menu.sections) {
    for (const item of section.items) {
      const parsed = parsePrice(item.addon) ?? parsePrice(item.description) ?? parsePrice(item.name);
      if (parsed && /person|pp|each/i.test(`${item.addon ?? ""} ${item.description ?? ""} ${item.name}`)) {
        best = Math.min(best, parsed);
      }
    }
    const sectionParsed = parsePrice(section.choiceNote);
    if (sectionParsed && /person|pp|each/i.test(section.choiceNote ?? "")) {
      best = Math.min(best, sectionParsed);
    }
  }

  return Number.isFinite(best) ? best : 0;
}

function parsePerPersonPriceFromText(text?: string): number | null {
  if (!text) return null;
  if (!/person|pp|each/i.test(text)) return null;
  return parsePrice(text);
}

function entreeItemPrice(item: MenuItemEntry): number {
  return parsePrice(item.addon) ?? 0;
}

function perPersonAddon(item: MenuItemEntry | undefined): number {
  if (!item?.addon) return 0;
  if (!/\+\$|\+\s*\$|\/\s*person|\/\s*pp/i.test(item.addon)) return 0;
  return parsePrice(item.addon) ?? 0;
}

function selectedFamilyStylePrice(menu: SampleMenu, selection: SelectedMenu): number {
  const sectionChoices = selection.sectionChoices ?? {};
  const entreeName = sectionChoices["Entree"]?.[0];
  if (!entreeName) return 0;

  const starchName = sectionChoices["Starch"]?.[0];
  const saladName = sectionChoices["Salad"]?.[0];
  const soupSelected = Boolean(sectionChoices["Starter Soup Add-On"]?.length);

  const entreeSections = menu.sections.filter((section) => /entrees?|entr\u00e9es?/i.test(section.heading));
  const entreeItem = entreeSections.flatMap((s) => s.items).find((item) => item.name === entreeName);
  const starchItem = menu.sections.find((s) => s.heading === "Starch")?.items.find((item) => item.name === starchName);
  const saladItem = menu.sections.find((s) => s.heading === "Salad")?.items.find((item) => item.name === saladName);

  return (
    entreeItemPrice(entreeItem ?? { name: "" }) +
    perPersonAddon(starchItem) +
    perPersonAddon(saladItem) +
    (soupSelected ? 4 : 0)
  );
}

function selectedPerPersonPrice(menu: SampleMenu, selection: SelectedMenu): number {
  if (menu.pricePerPerson > 0) return menu.pricePerPerson;

  if (menu.slug === "family-style-meals") {
    return selectedFamilyStylePrice(menu, selection);
  }

  const sectionChoices = selection.sectionChoices ?? {};
  let total = 0;

  for (const [sectionHeading, selectedItems] of Object.entries(sectionChoices)) {
    if (!selectedItems.length) continue;

    const section = menu.sections.find((s) => s.heading === sectionHeading);
    if (!section) continue;

    const sectionRate = parsePerPersonPriceFromText(section.choiceNote);
    if (sectionRate) {
      total += sectionRate;
      continue;
    }

    for (const itemName of selectedItems) {
      const item = section.items.find((i) => i.name === itemName);
      if (!item) continue;

      const itemText = `${item.addon ?? ""} ${item.description ?? ""} ${item.name}`;
      const itemRate = parsePerPersonPriceFromText(itemText);
      if (itemRate) total += itemRate;
    }
  }

  // For menus priced per-section (hors d'oeuvres), return 0 when nothing selected
  const hasPerSectionPricing = menu.sections.some((s) => parsePerPersonPriceFromText(s.choiceNote));
  if (hasPerSectionPricing) return total;

  return total > 0 ? total : lowestPerPersonPrice(menu);
}

function categoryLabel(menu: SampleMenu) {
  return menu.pricingType === "platter" ? "Platter" : "Per-Person";
}

function normalizeCategory(category: string) {
  return category.toLowerCase().replace(/[’']/g, "").replace(/\s+/g, " ").trim();
}

function displayCategory(category: string) {
  const normalized = normalizeCategory(category);
  if (normalized === "hors doeuvres") return "Hors D'oeuvres";
  return category;
}

function parseChoiceCount(choiceNote?: string): number | null {
  if (!choiceNote) return null;

  const normalized = choiceNote.toLowerCase();
  const numeric = normalized.match(/choice of\s*(\d+)/i);
  if (numeric) return Number(numeric[1]);

  // "Choice of protein", "Choice of flavor", etc. — treat as unlimited (null means not a choice section)
  // but "choice of <word>" should still make the section interactive with no cap
  if (/choice of\s+[a-z]/i.test(normalized)) return 99;

  return null;
}

function defaultSectionChoices(menu: SampleMenu): Record<string, string[]> {
  const defaults: Record<string, string[]> = {};

  for (const section of menu.sections) {
    const count = parseChoiceCount(section.choiceNote);
    if (!count) continue;
    defaults[section.heading] = [];
  }

  return defaults;
}

function sizePrice(prices: SizePriceMap, size: SelectedPlatterSize) {
  return size === "small" ? prices.small ?? 0 : size === "large" ? prices.large ?? 0 : prices.medium ?? 0;
}

function buildPlatterOptions(menu: SampleMenu) {
  return menu.sections.flatMap((section) => {
    const sectionPrices = parsePlatterSectionPrices(section.choiceNote);

    return section.items.map((item) => {
      const itemPrices = parsePlatterItemPrices(item);
      const prices = sectionPrices.small || sectionPrices.medium || sectionPrices.large ? sectionPrices : itemPrices;

      return {
        sectionHeading: section.heading,
        itemName: item.name,
        description: item.description,
        prices,
      };
    });
  });
}

export function MenuBuilderDemo({ menus }: Props) {
  const [guestCount, setGuestCount] = useState(55);
  const [activeCategory, setActiveCategory] = useState("All");
  const [draftMenus, setDraftMenus] = useState<SelectedMenu[]>([]);
  const [openMenuSlug, setOpenMenuSlug] = useState<string | null>(null);
  const [workingSelections, setWorkingSelections] = useState<Record<string, SelectedMenu>>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const categories = useMemo(() => {
    const unique = Array.from(new Map(menus.map((m) => [normalizeCategory(m.category), displayCategory(m.category)])).values());
    return ["All", ...unique];
  }, [menus]);

  const filteredMenus = useMemo(() => {
    let filtered = menus;

    if (activeCategory !== "All") {
      filtered = filtered.filter((m) => displayCategory(m.category) === activeCategory);
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      filtered = filtered.filter((m) => {
        const text = [
          m.title,
          m.titleLine2 ?? "",
          m.category,
          m.sections.map((s) => `${s.heading} ${s.choiceNote ?? ""}`).join(" "),
        ]
          .join(" ")
          .toLowerCase();
        return text.includes(q);
      });
    }

    return filtered;
  }, [activeCategory, menus, searchTerm]);

  const selectedMenuDetails = useMemo(
    () =>
      draftMenus
        .map((s) => ({ selection: s, menu: menus.find((m) => m.slug === s.slug) }))
        .filter((x) => Boolean(x.menu)) as Array<{ selection: SelectedMenu; menu: SampleMenu }>,
    [menus, draftMenus],
  );

  const estimate = useMemo(() => {
    const guests = Math.max(guestCount || 0, 1);
    let perPersonTotal = 0;
    let platterTotal = 0;

    for (const { selection, menu } of selectedMenuDetails) {
      if (menu.pricingType === "per-person") {
        const price = selectedPerPersonPrice(menu, selection);
        perPersonTotal += price;
      } else {
        platterTotal += (selection.platterItems ?? []).reduce(
          (sum: number, item: PlatterSelection) => {
            const price = Number.isFinite(item.price) ? item.price : 0;
            const quantity = Number.isFinite(item.quantity) ? Math.max(1, item.quantity) : 1;
            return sum + price * quantity;
          },
          0,
        );
      }
    }

    return {
      guests,
      perPersonTotal,
      platterTotal,
      estimatedTotal: perPersonTotal * guests + platterTotal,
    };
  }, [guestCount, selectedMenuDetails]);

  const getDraftSelection = (slug: string) => draftMenus.find((s) => s.slug === slug);

  const getInitialSelection = (menu: SampleMenu): SelectedMenu => {
    const fromDraft = getDraftSelection(menu.slug);
    if (fromDraft) {
      return {
        ...fromDraft,
        sectionChoices: { ...(fromDraft.sectionChoices ?? {}) },
        platterItems: fromDraft.platterItems ? fromDraft.platterItems.map((item) => ({ ...item })) : undefined,
      };
    }

    const baseSelection: SelectedMenu = {
      slug: menu.slug,
      sectionChoices: defaultSectionChoices(menu),
    };

    if (menu.pricingType === "platter") {
      baseSelection.platterItems = [];
    }

    return baseSelection;
  };

  const openConfigurator = (menu: SampleMenu) => {
    setWorkingSelections((current) => {
      if (current[menu.slug]) return current;
      return { ...current, [menu.slug]: getInitialSelection(menu) };
    });
    setOpenMenuSlug(menu.slug);
    setSubmitted(false);
  };

  const closeConfigurator = () => {
    setOpenMenuSlug(null);
  };

  const saveToDraft = (menu: SampleMenu) => {
    const working = workingSelections[menu.slug] ?? getInitialSelection(menu);

    setDraftMenus((current) => {
      const exists = current.some((s) => s.slug === menu.slug);
      if (exists) {
        return current.map((s) => (s.slug === menu.slug ? working : s));
      }
      return [...current, working];
    });

    setSubmitted(false);
  };

  const removeFromDraft = (slug: string) => {
    setDraftMenus((current) => current.filter((s) => s.slug !== slug));
    if (openMenuSlug === slug) {
      setOpenMenuSlug(null);
    }
    setSubmitted(false);
  };

  const setWorkingPlatterSize = (slug: string, platterSize: SelectedPlatterSize) => {
    setWorkingSelections((current) => {
      const existing = current[slug] ?? getDraftSelection(slug) ?? { slug, sectionChoices: {}, platterItems: [] };
      const nextItems = (existing.platterItems ?? []).map((item) => ({ ...item, size: platterSize, price: item.price }));
      return { ...current, [slug]: { ...existing, platterItems: nextItems } };
    });
    setSubmitted(false);
  };

  const getPlatterOptions = (menu: SampleMenu) => buildPlatterOptions(menu);

  const setWorkingPlatterItemSize = (
    menuSlug: string,
    sectionHeading: string,
    itemName: string,
    size: SelectedPlatterSize,
    prices: SizePriceMap,
  ) => {
    setWorkingSelections((current) => {
      const existing = current[menuSlug] ?? { slug: menuSlug, sectionChoices: {}, platterItems: [] };
      const nextItems = [...(existing.platterItems ?? [])];
      const index = nextItems.findIndex((item) => item.sectionHeading === sectionHeading && item.itemName === itemName);
      const entry = {
        sectionHeading,
        itemName,
        size,
        price: sizePrice(prices, size),
        quantity: 1,
      };

      if (index >= 0) {
        nextItems[index] = entry;
      } else {
        nextItems.push(entry);
      }

      const nextSelection = {
        ...existing,
        platterItems: nextItems,
      };

      setDraftMenus((draftCurrent) => {
        const exists = draftCurrent.some((entryDraft) => entryDraft.slug === menuSlug);
        if (exists) {
          return draftCurrent.map((entryDraft) => (entryDraft.slug === menuSlug ? nextSelection : entryDraft));
        }
        return [...draftCurrent, nextSelection];
      });

      return {
        ...current,
        [menuSlug]: nextSelection,
      };
    });
    setSubmitted(false);
  };

  const changePlatterItemQuantity = (menuSlug: string, sectionHeading: string, itemName: string, quantity: number) => {
    setWorkingSelections((current) => {
      const existing = current[menuSlug];
      if (!existing) return current;

      const nextItems = (existing.platterItems ?? []).map((item) =>
        item.sectionHeading === sectionHeading && item.itemName === itemName ? { ...item, quantity: Math.max(1, quantity) } : item,
      );

      const nextSelection = {
        ...existing,
        platterItems: nextItems,
      };

      setDraftMenus((draftCurrent) => {
        const exists = draftCurrent.some((entryDraft) => entryDraft.slug === menuSlug);
        if (exists) {
          return draftCurrent.map((entryDraft) => (entryDraft.slug === menuSlug ? nextSelection : entryDraft));
        }
        return [...draftCurrent, nextSelection];
      });

      return {
        ...current,
        [menuSlug]: nextSelection,
      };
    });
    setSubmitted(false);
  };

  const togglePlatterItem = (
    menuSlug: string,
    sectionHeading: string,
    itemName: string,
    prices: SizePriceMap,
  ) => {
    setWorkingSelections((current) => {
      const existing = current[menuSlug] ?? { slug: menuSlug, sectionChoices: {}, platterItems: [] };
      const nextItems = [...(existing.platterItems ?? [])];
      const index = nextItems.findIndex((item) => item.sectionHeading === sectionHeading && item.itemName === itemName);

      if (index >= 0) {
        nextItems.splice(index, 1);
      } else {
        nextItems.push({
          sectionHeading,
          itemName,
          size: firstAvailableSize(prices),
          price: sizePrice(prices, firstAvailableSize(prices)),
          quantity: 1,
        });
      }

      const nextSelection = {
        ...existing,
        platterItems: nextItems,
      };

      setDraftMenus((draftCurrent) => {
        if (nextItems.length === 0) {
          return draftCurrent.filter((entry) => entry.slug !== menuSlug);
        }

        const exists = draftCurrent.some((entry) => entry.slug === menuSlug);
        if (exists) {
          return draftCurrent.map((entry) => (entry.slug === menuSlug ? nextSelection : entry));
        }
        return [...draftCurrent, nextSelection];
      });

      return { ...current, [menuSlug]: nextSelection };
    });
    setSubmitted(false);
  };

  const toggleWorkingSectionChoice = (
    menu: SampleMenu,
    sectionHeading: string,
    itemName: string,
    choiceCount: number | null,
    syncToDraft = true,
  ) => {
    setWorkingSelections((current) => {
      const existing = current[menu.slug] ?? getInitialSelection(menu);
      const sectionChoices = { ...(existing.sectionChoices ?? {}) };
      const selected = sectionChoices[sectionHeading] ?? [];
      const hasItem = selected.includes(itemName);

      if (hasItem) {
        sectionChoices[sectionHeading] = selected.filter((item) => item !== itemName);
      } else if (choiceCount === 1) {
        sectionChoices[sectionHeading] = [itemName];
      } else if (choiceCount === null) {
        sectionChoices[sectionHeading] = [...selected, itemName];
      } else if (selected.length < choiceCount) {
        sectionChoices[sectionHeading] = [...selected, itemName];
      }

      const nextSelection = {
        ...existing,
        sectionChoices,
      };

      const hasAnySelectedItems = Object.values(sectionChoices).some((items) => items.length > 0);

      if (syncToDraft) {
        setDraftMenus((draftCurrent) => {
          if (!hasAnySelectedItems) {
            return draftCurrent.filter((entry) => entry.slug !== menu.slug);
          }

          const exists = draftCurrent.some((entry) => entry.slug === menu.slug);
          if (exists) {
            return draftCurrent.map((entry) => (entry.slug === menu.slug ? nextSelection : entry));
          }

          return [...draftCurrent, nextSelection];
        });
      }

      return {
        ...current,
        [menu.slug]: nextSelection,
      };
    });
    setSubmitted(false);
  };

  const isInDraft = (slug: string) => draftMenus.some((s) => s.slug === slug);

  const resetBuilder = () => {
    setGuestCount(55);
    setActiveCategory("All");
    setDraftMenus([]);
    setOpenMenuSlug(null);
    setWorkingSelections({});
    setSearchTerm("");
    setName("");
    setEmail("");
    setNotes("");
    setSubmitted(false);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="space-y-6">
        <section className="rounded-[28px] border border-zinc-800 bg-zinc-950 p-6 shadow-2xl shadow-black/30 md:p-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-zinc-400">Live Menu Builder</p>
              <h2 className="mt-2 text-3xl text-white">Build a Draft Menu</h2>
            </div>
            <button
              type="button"
              onClick={resetBuilder}
              className="rounded-full border border-zinc-700 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-zinc-900"
            >
              Reset
            </button>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-zinc-200">Guest Count</span>
              <input
                type="number"
                min="1"
                value={guestCount}
                onChange={(event) => {
                  setGuestCount(Number(event.target.value));
                  setSubmitted(false);
                }}
                className="w-full rounded-xl border border-zinc-700 bg-black px-4 py-3 text-white outline-none"
              />
            </label>

            <div>
              <span className="mb-2 block text-sm font-semibold text-zinc-200">Pricing Model</span>
              <div className="rounded-xl border border-zinc-700 bg-black px-4 py-3 text-sm text-zinc-300">
                Per-person menus + platter size picks
              </div>
            </div>
          </div>
        </section>

        <section className="flex flex-col rounded-[28px] border border-zinc-800 bg-zinc-950 p-6 shadow-2xl shadow-black/30 md:p-8 lg:max-h-[calc(100vh-120px)]">
          <div className="mb-6">
            <p className="text-xs uppercase tracking-[0.2em] text-zinc-400">Select Menus</p>

            <input
              type="text"
              placeholder="Search menu names, categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="mt-4 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3 text-white placeholder-zinc-500 outline-none"
            />

            <div className="mt-4 flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    activeCategory === category
                      ? "bg-white text-black"
                      : "border border-zinc-700 bg-black text-zinc-200 hover:bg-zinc-900"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="-mr-2 flex-1 overflow-y-auto pr-4">
            <div className="grid gap-4 md:grid-cols-2">
              {filteredMenus.length ? (
                filteredMenus.map((menu) => {
                  const selected = isInDraft(menu.slug);
                  const isOpen = openMenuSlug === menu.slug;
                  const isFamilyStyle = menu.slug === "family-style-meals";
                  const working = workingSelections[menu.slug] ?? getInitialSelection(menu);
                  const platterOptions = menu.pricingType === "platter" ? getPlatterOptions(menu) : [];
                  const choosableSections = menu.sections.filter((section) => parseChoiceCount(section.choiceNote));
                  const entreeSections = isFamilyStyle
                    ? menu.sections.filter((section) => /entree|entree|entree|entrées|entrees/i.test(section.heading))
                    : [];
                  const starchSection = isFamilyStyle ? menu.sections.find((section) => section.heading === "Starch") : undefined;
                  const saladSection = isFamilyStyle ? menu.sections.find((section) => section.heading === "Salad") : undefined;
                  const soupItem = isFamilyStyle
                    ? menu.sections
                        .find((section) => section.heading === "Also Included")
                        ?.items.find((item) => item.name === "Starter Soup Add-On")
                    : undefined;

                  return (
                    <article
                      key={menu.slug}
                      className={`rounded-2xl border border-zinc-800 bg-black p-4 ${isOpen ? "md:col-span-2" : ""}`}
                    >
                      {isOpen && (
                        <button
                          type="button"
                          onClick={closeConfigurator}
                          className="mb-3 inline-flex rounded-full border border-zinc-700 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-zinc-200 hover:bg-zinc-900"
                        >
                          Close
                        </button>
                      )}

                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">{displayCategory(menu.category)}</p>
                          <h3 className="mt-1 text-xl text-white">{displayTitle(menu)}</h3>
                          <p className="mt-1 text-xs uppercase tracking-[0.12em] text-amber-400">{categoryLabel(menu)}</p>
                        </div>
                        <div className="shrink-0 text-right">
                          {menu.pricingType === "per-person" ? (
                            <>
                              {isFamilyStyle && !working.sectionChoices?.["Entree"]?.length ? (
                                <>
                                  <p className="text-sm font-semibold text-white">from $21</p>
                                  <p className="text-xs text-zinc-400">select entree to price</p>
                                </>
                              ) : (() => {
                                const price = selectedPerPersonPrice(menu, working);
                                const hasPerSectionPricing = menu.sections.some((s) => parsePerPersonPriceFromText(s.choiceNote));
                                return hasPerSectionPricing && price === 0 ? (
                                  <>
                                    <p className="text-sm font-semibold text-white">Pricing varies</p>
                                    <p className="text-xs text-zinc-400">select items to price</p>
                                  </>
                                ) : (
                                  <>
                                    <p className="text-sm font-semibold text-white">{currency.format(price)}</p>
                                    <p className="text-xs text-zinc-400">/ person</p>
                                  </>
                                );
                              })()}
                            </>
                          ) : (
                            <>
                              <p className="text-sm font-semibold text-white">
                                {menu.priceLabel ?? "Pricing varies"}
                              </p>
                              <p className="text-xs text-zinc-400">choose platter size</p>
                            </>
                          )}
                        </div>
                      </div>

                      {isOpen && menu.pricingType === "platter" && (
                        <div className="mt-4 space-y-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-400">
                            Pick platter items, size and quantity.
                          </p>
                          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-400">
                            {menu.servingGuide ?? "Small platter serves ~15 guests · Large platter serves ~25 guests"}
                          </p>
                          <div className="space-y-3">
                            {platterOptions.map((option) => {
                              const current = working.platterItems?.find(
                                (item) => item.sectionHeading === option.sectionHeading && item.itemName === option.itemName,
                              );
                              const activeSize = current?.size;
                              const prices = option.prices;
                              const sizes = availableSizes(prices);
                              const quantity = current?.quantity ?? 0;

                              return (
                                <div key={`${option.sectionHeading}-${option.itemName}`} className="rounded-xl border border-zinc-800 bg-black p-3">
                                  <div className="flex items-start justify-between gap-3">
                                    <div>
                                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-400">{option.sectionHeading}</p>
                                      <p className="text-sm font-semibold text-white">{option.itemName}</p>
                                      {option.description && <p className="mt-1 text-xs text-zinc-400">{option.description}</p>}
                                    </div>
                                    {current && (
                                      <button
                                        type="button"
                                        onClick={() => togglePlatterItem(menu.slug, option.sectionHeading, option.itemName, prices)}
                                        className="rounded-full border border-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-400 hover:bg-zinc-900"
                                      >
                                        Remove
                                      </button>
                                    )}
                                  </div>

                                  <div className="mt-3 grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.max(sizes.length, 1)}, minmax(0, 1fr))` }}>
                                    {sizes.map((opt) => (
                                      <button
                                        key={opt.key}
                                        type="button"
                                        onClick={() =>
                                          activeSize === opt.key
                                            ? togglePlatterItem(menu.slug, option.sectionHeading, option.itemName, prices)
                                            : setWorkingPlatterItemSize(
                                                menu.slug,
                                                option.sectionHeading,
                                                option.itemName,
                                                opt.key,
                                                prices,
                                              )
                                        }
                                        className={`rounded-xl border px-2 py-2 text-xs font-semibold ${
                                          activeSize === opt.key
                                            ? "border-white bg-white text-black"
                                            : "border-zinc-700 text-zinc-200 hover:bg-zinc-900"
                                        }`}
                                      >
                                        {opt.label}
                                        <div className="mt-1 text-[11px] normal-case">
                                          {opt.price ? currency.format(opt.price) : ""}
                                        </div>
                                      </button>
                                    ))}
                                  </div>

                                  {current && (
                                    <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2">
                                      <div className="text-xs text-zinc-400">Quantity</div>
                                      <div className="flex items-center gap-2">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            changePlatterItemQuantity(menu.slug, option.sectionHeading, option.itemName, quantity - 1)
                                          }
                                          className="rounded-full border border-zinc-700 px-3 py-1 text-xs font-semibold text-zinc-200 hover:bg-zinc-900"
                                        >
                                          -
                                        </button>
                                        <span className="min-w-8 text-center text-sm font-semibold text-white">{quantity}</span>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            changePlatterItemQuantity(menu.slug, option.sectionHeading, option.itemName, quantity + 1)
                                          }
                                          className="rounded-full border border-zinc-700 px-3 py-1 text-xs font-semibold text-zinc-200 hover:bg-zinc-900"
                                        >
                                          +
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {isOpen && isFamilyStyle && (
                        <div className="mt-4 space-y-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-400">
                              Choose one entree, one starch, one salad, and soup add-on yes or no.
                            </p>
                            {working.sectionChoices?.["Entree"]?.length ? (
                              <p className="text-sm font-semibold text-white">
                                {currency.format(selectedFamilyStylePrice(menu, working))}/pp
                              </p>
                            ) : null}
                          </div>

                          <div className="rounded-xl border border-zinc-800 bg-black p-3">
                            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-400">
                              Entree — choose 1
                            </p>
                            <div className="mt-2 space-y-2">
                              {entreeSections.map((section) => (
                                <div key={section.heading}>
                                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">{section.heading}</p>
                                  <div className="mt-1 flex flex-wrap gap-2">
                                    {section.items.map((item) => {
                                      const active = (working.sectionChoices?.["Entree"] ?? []).includes(item.name);
                                      const itemPrice = entreeItemPrice(item);

                                      return (
                                        <button
                                          key={item.name}
                                          type="button"
                                          onClick={() => toggleWorkingSectionChoice(menu, "Entree", item.name, 1, false)}
                                            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                                            active
                                              ? "border-white bg-white text-black"
                                              : "border-zinc-700 text-zinc-200 hover:bg-zinc-900"
                                          }`}
                                        >
                                          {item.name}
                                          {itemPrice > 0 && (
                                            <span className="ml-1.5 font-normal opacity-70">{currency.format(itemPrice)}/pp</span>
                                          )}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {starchSection && (
                            <div className="rounded-xl border border-zinc-800 bg-black p-3">
                              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-400">
                                Starch — choose 1 (included)
                              </p>
                              <div className="mt-2 flex flex-wrap gap-2">
                                {starchSection.items.map((item) => {
                                  const active = (working.sectionChoices?.Starch ?? []).includes(item.name);
                                  const addon = perPersonAddon(item);

                                  return (
                                    <button
                                      key={item.name}
                                      type="button"
                                      onClick={() => toggleWorkingSectionChoice(menu, "Starch", item.name, 1, false)}
                                      className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                                        active
                                          ? "border-white bg-white text-black"
                                          : "border-zinc-700 text-zinc-200 hover:bg-zinc-900"
                                      }`}
                                    >
                                      {item.name}
                                      {addon > 0 && (
                                        <span className="ml-1.5 font-normal opacity-70">+{currency.format(addon)}/pp</span>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {saladSection && (
                            <div className="rounded-xl border border-zinc-800 bg-black p-3">
                              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-400">
                                Salad — choose 1 (included)
                              </p>
                              <div className="mt-2 flex flex-wrap gap-2">
                                {saladSection.items.map((item) => {
                                  const active = (working.sectionChoices?.Salad ?? []).includes(item.name);
                                  const saladAddon = perPersonAddon(item);

                                  return (
                                    <button
                                      key={item.name}
                                      type="button"
                                      onClick={() => toggleWorkingSectionChoice(menu, "Salad", item.name, 1, false)}
                                      className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                                        active
                                          ? "border-white bg-white text-black"
                                          : "border-zinc-700 text-zinc-200 hover:bg-zinc-900"
                                      }`}
                                    >
                                      {item.name}
                                      {saladAddon > 0 && (
                                        <span className="ml-1.5 font-normal opacity-70">+{currency.format(saladAddon)}/pp</span>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {soupItem && (
                            <div className="rounded-xl border border-zinc-800 bg-black p-3">
                              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-400">Soup Add-On</p>
                              <p className="mt-1 text-xs text-zinc-400">{soupItem.addon ?? "+$4 / person"}</p>
                              <div className="mt-2 flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => toggleWorkingSectionChoice(menu, "Starter Soup Add-On", soupItem.name, 1, false)}
                                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                                    (working.sectionChoices?.["Starter Soup Add-On"] ?? []).includes(soupItem.name)
                                      ? "border-white bg-white text-black"
                                      : "border-zinc-700 text-zinc-200 hover:bg-zinc-900"
                                  }`}
                                >
                                  {(working.sectionChoices?.["Starter Soup Add-On"] ?? []).includes(soupItem.name) ? "Yes" : "No"}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {isOpen && menu.pricingType === "per-person" && !isFamilyStyle && choosableSections.length > 0 && (
                        <div className="mt-4 space-y-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                          {menu.sections.map((section) => {
                            const choiceCount = parseChoiceCount(section.choiceNote);
                            const isChoice = choiceCount !== null;
                            const selectedForSection = working.sectionChoices?.[section.heading] ?? [];

                            if (isChoice) {
                              const isUncapped = choiceCount === 99;
                              return (
                                <div key={section.heading}>
                                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-400">
                                    {isUncapped
                                      ? section.choiceNote
                                      : `${section.heading} — choose ${choiceCount} (${selectedForSection.length}/${choiceCount})`}
                                  </p>
                                  <div className="mt-2 flex flex-wrap gap-2">
                                    {section.items.map((item) => {
                                      const active = selectedForSection.includes(item.name);
                                      const disableAdd = !isUncapped && !active && selectedForSection.length >= choiceCount!;

                                      return (
                                        <button
                                          key={item.name}
                                          type="button"
                                          onClick={() =>
                                            toggleWorkingSectionChoice(menu, section.heading, item.name, choiceCount!, false)
                                          }
                                          disabled={disableAdd}
                                          className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                                            active
                                              ? "border-white bg-white text-black"
                                              : disableAdd
                                                ? "border-zinc-800 text-zinc-600"
                                                : "border-zinc-700 text-zinc-200 hover:bg-zinc-900"
                                          }`}
                                        >
                                          {item.name}
                                          {item.addon && (
                                            <span className="ml-1.5 font-normal opacity-70">{item.addon}</span>
                                          )}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            }

                            return (
                              <div key={section.heading}>
                                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-400">
                                  {section.heading} — included
                                </p>
                                <div className="mt-2 flex flex-wrap gap-2">
                                  {section.items.map((item) => (
                                    <span
                                      key={item.name}
                                      className="rounded-full border border-white bg-white px-3 py-1.5 text-xs font-semibold text-black"
                                    >
                                      {item.name}
                                      {item.addon && (
                                        <span className="ml-1.5 font-normal opacity-60">{item.addon}</span>
                                      )}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {isOpen && menu.pricingType === "per-person" && !isFamilyStyle && choosableSections.length === 0 && (() => {
                        const hasPerSectionPricing = menu.sections.some((s) => parsePerPersonPriceFromText(s.choiceNote));

                        if (hasPerSectionPricing) {
                          const runningTotal = selectedPerPersonPrice(menu, working);
                          return (
                            <div className="mt-4 space-y-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                              <div className="flex items-center justify-between">
                                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-400">
                                  Select items to add
                                </p>
                                {runningTotal > 0 && (
                                  <p className="text-sm font-semibold text-white">{currency.format(runningTotal)}/pp</p>
                                )}
                              </div>
                              <div className="space-y-2">
                                {menu.sections.map((section) => {
                                  const sectionPrice = parsePerPersonPriceFromText(section.choiceNote);
                                  const selectedVariants = working.sectionChoices?.[section.heading] ?? [];
                                  const isAdded = selectedVariants.length > 0;
                                  const multiVariant = section.items.length > 1;

                                  return (
                                    <div key={section.heading} className={`rounded-xl border p-3 transition ${
                                      isAdded ? "border-zinc-600 bg-zinc-900" : "border-zinc-800 bg-black"
                                    }`}>
                                      <div className="flex items-center justify-between gap-3">
                                        <div>
                                          <p className="text-sm font-semibold text-white">{section.heading}</p>
                                          {sectionPrice && (
                                            <p className="text-xs text-zinc-400">{currency.format(sectionPrice)}/pp</p>
                                          )}
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            if (isAdded) {
                                              toggleWorkingSectionChoice(menu, section.heading, selectedVariants[0], null, false);
                                            } else if (!multiVariant) {
                                              toggleWorkingSectionChoice(menu, section.heading, section.items[0].name, null, false);
                                            }
                                          }}
                                          className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                                            isAdded
                                              ? "border-white bg-white text-black"
                                              : "border-zinc-700 text-zinc-200 hover:bg-zinc-900"
                                          }`}
                                        >
                                          {isAdded ? "Added ✓" : "Add"}
                                        </button>
                                      </div>
                                      {multiVariant && (
                                        <div className="mt-2 flex flex-wrap gap-2">
                                          {section.items.map((item) => {
                                            const active = selectedVariants.includes(item.name);
                                            return (
                                              <button
                                                key={item.name}
                                                type="button"
                                                onClick={() => toggleWorkingSectionChoice(menu, section.heading, item.name, 1, false)}
                                                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                                                  active
                                                    ? "border-white bg-white text-black"
                                                    : "border-zinc-700 text-zinc-200 hover:bg-zinc-900"
                                                }`}
                                              >
                                                {item.name}
                                              </button>
                                            );
                                          })}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        }

                        return (
                          <div className="mt-4 space-y-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-400">
                              Everything below is included
                            </p>
                            <div className="space-y-3">
                              {menu.sections.map((section) => (
                                <div key={section.heading} className="rounded-xl border border-zinc-800 bg-black p-3">
                                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-400">{section.heading}</p>
                                  <div className="mt-2 flex flex-wrap gap-2">
                                    {(section.items ?? []).map((item) => (
                                      <span
                                        key={item.name}
                                        className="rounded-full border border-white bg-white px-3 py-1.5 text-xs font-semibold text-black"
                                      >
                                        {item.name}
                                        {item.addon && (
                                          <span className="ml-1.5 font-normal opacity-60">{item.addon}</span>
                                        )}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })()}

                      <div className="mt-4 flex flex-wrap gap-2">
                        {isOpen ? (
                          <>
                            {menu.pricingType === "per-person" && (
                              <button
                                type="button"
                                onClick={() => selected ? removeFromDraft(menu.slug) : saveToDraft(menu)}
                                className={`inline-flex rounded-full px-4 py-2 text-sm font-semibold transition ${selected ? "border border-zinc-700 text-white hover:bg-zinc-900" : "bg-white text-black hover:opacity-90"}`}
                              >
                                {selected ? "Remove from Menu" : "Add to Menu"}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={closeConfigurator}
                              className="inline-flex rounded-full border border-zinc-700 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-900"
                            >
                              Close
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => openConfigurator(menu)}
                              className="inline-flex rounded-full border border-zinc-700 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-900"
                            >
                              {selected ? "Edit Menu" : "Configure Menu"}
                            </button>
                            {selected && (
                              <button
                                type="button"
                                onClick={() => removeFromDraft(menu.slug)}
                                className="inline-flex rounded-full border border-zinc-700 px-4 py-2 text-sm font-semibold text-zinc-300 hover:bg-zinc-900"
                              >
                                Remove
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </article>
                  );
                })
              ) : (
                <div className="col-span-full rounded-2xl border border-zinc-700 bg-zinc-900/50 p-8 text-center">
                  <p className="text-zinc-400">No menus found matching your search.</p>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-[28px] border border-zinc-800 bg-white p-6 text-black shadow-2xl shadow-black/30 md:p-8">
          <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Rough Estimate</p>
          <h2 className="mt-2 text-3xl">Custom Menu Builder</h2>

          <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-zinc-100 p-4 text-sm">
            <div>
              <p className="text-zinc-500">Guests</p>
              <p className="mt-1 font-semibold">{estimate.guests}</p>
            </div>
            <div>
              <p className="text-zinc-500">Menus Selected</p>
              <p className="mt-1 font-semibold">{selectedMenuDetails.length}</p>
            </div>
            <div>
              <p className="text-zinc-500">Per-Person Total</p>
              <p className="mt-1 font-semibold">{currency.format(estimate.perPersonTotal)}</p>
            </div>
            <div>
              <p className="text-zinc-500">Platter Total</p>
              <p className="mt-1 font-semibold">{currency.format(estimate.platterTotal)}</p>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
            <p className="text-sm text-zinc-600">Estimated Event Total</p>
            <p className="mt-1 text-2xl font-semibold">{currency.format(estimate.estimatedTotal)}</p>
          </div>

          <div className="mt-5">
            <h3 className="text-lg font-semibold">Selected Menus</h3>
            {selectedMenuDetails.length ? (
              <ul className="mt-3 space-y-2">
                {selectedMenuDetails.map(({ menu, selection }) => {
                  const platterItems = selection.platterItems ?? [];
                  const platterTotalForMenu = platterItems.reduce(
                    (sum: number, item: PlatterSelection) => {
                      const price = Number.isFinite(item.price) ? item.price : 0;
                      const quantity = Number.isFinite(item.quantity) ? Math.max(1, item.quantity) : 1;
                      return sum + price * quantity;
                    },
                    0,
                  );

                  return (
                    <li
                      key={menu.slug}
                      className="flex items-center justify-between gap-3 rounded-xl bg-zinc-100 px-3 py-2 text-sm"
                    >
                      <div>
                        <p>{displayTitle(menu)}</p>
                        <p className="text-xs text-zinc-500">
                          {menu.pricingType === "per-person" ? "per-person" : `${platterItems.length} platter items`}
                        </p>
                        {menu.pricingType === "per-person" && selection.sectionChoices && (
                          <p className="text-xs text-zinc-500">
                            {Object.entries(selection.sectionChoices)
                              .filter(([, values]) => values.length > 0)
                              .map(([section, values]) => `${section}: ${values.join(", ")}`)
                              .join(" · ") || "No options selected yet"}
                          </p>
                        )}
                        {menu.pricingType === "platter" && platterItems.length > 0 && (
                          <p className="text-xs text-zinc-500">
                            {platterItems
                              .map((item) => `${Math.max(1, item.quantity || 1)}x ${item.itemName || "Item"} (${item.size || "size"})`)
                              .join(" · ")}
                          </p>
                        )}
                      </div>
                      <span className="font-medium">
                        {menu.pricingType === "per-person"
                          ? `${currency.format(selectedPerPersonPrice(menu, selection))}/pp`
                          : currency.format(platterTotalForMenu)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-zinc-600">Select menus from the left to start building your draft.</p>
            )}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              setSubmitted(true);
            }}
            className="mt-6 space-y-4"
          >
            <div>
              <label className="mb-2 block text-sm font-semibold text-zinc-700">Your Name</label>
              <input
                type="text"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setSubmitted(false);
                }}
                placeholder="Alex Morgan"
                className="w-full rounded-xl border border-zinc-300 px-4 py-3 outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-zinc-700">Email</label>
              <input
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setSubmitted(false);
                }}
                placeholder="alex@example.com"
                className="w-full rounded-xl border border-zinc-300 px-4 py-3 outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-zinc-700">Notes</label>
              <textarea
                value={notes}
                onChange={(event) => {
                  setNotes(event.target.value);
                  setSubmitted(false);
                }}
                rows={4}
                placeholder="Dietary needs, venue notes, preferred menus, timing..."
                className="w-full rounded-xl border border-zinc-300 px-4 py-3 outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-black px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Submit Draft Menu
            </button>
          </form>

          <p className="mt-3 text-xs leading-relaxed text-zinc-500">
            This is a rough planning estimate for lead qualification. Final quote and portions are confirmed by Cater Cart.
          </p>

          {submitted ? (
            <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <p className="font-semibold">Draft menu ready to send.</p>
              <p className="mt-1">
                When the backend is connected, this will send {name || "your"} draft menu for {estimate.guests} guests to the Cater Cart owner.
              </p>
            </div>
          ) : null}
        </div>
      </aside>
    </div>
  );
}
