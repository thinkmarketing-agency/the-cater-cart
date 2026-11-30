"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import type { SampleMenu, MenuItemEntry, MenuSection, PlatterSize, PlatterPrices } from "@/data/menus";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

type Props = {
  menus: SampleMenu[];
};

type SelectedMenu = {
  slug: string;
  servings?: Record<string, number>; // Saved drafts from before per-variety quantities.
  appetizerServings?: Record<string, Record<string, number>>;
  sectionChoices?: Record<string, string[]>;
  platterItems?: PlatterSelection[];
};

type PlatterSelection = {
  sectionHeading: string;
  itemName: string;
  size: PlatterSize;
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

function availableSizes(prices: PlatterPrices) {
  return ([
    { key: "small", label: "Small", price: prices.small },
    { key: "medium", label: "Medium", price: prices.medium },
    { key: "large", label: "Large", price: prices.large },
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
  if (!item?.addon || item.optionalUpgrade) return 0;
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
    (starchItem?.optionalUpgrade && sectionChoices["Starch upgrade"]?.includes(starchItem.optionalUpgrade.label)
      ? starchItem.optionalUpgrade.pricePerPerson : 0) +
    perPersonAddon(saladItem) +
    (soupSelected ? 4 : 0)
  );
}

function selectedPerPersonPrice(menu: SampleMenu, selection: SelectedMenu): number {
  if (menu.pricePerPerson > 0) {
    let baseRate = menu.pricePerPerson;
    let upgrades = 0;
    for (const section of menu.sections) {
      const chosen = selection.sectionChoices?.[section.heading] ?? [];
      for (const item of section.items) {
        if (!chosen.includes(item.name)) continue;
        baseRate = item.baseRatePerPerson ?? baseRate;
        upgrades += item.upgradePerPerson ?? 0;
      }
    }
    return baseRate + upgrades;
  }

  if (menu.slug === "family-style-meals") {
    return selectedFamilyStylePrice(menu, selection);
  }

  const sectionChoices = selection.sectionChoices ?? {};
  let total = 0;

  for (const [sectionHeading, selectedItems] of Object.entries(sectionChoices)) {
    if (!selectedItems.length) continue;

    const section = menu.sections.find((s) => s.heading === sectionHeading);
    if (!section) continue;

    const sectionRate = section.pricePerPerson;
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
  const hasPerSectionPricing = menu.sections.some((s) => s.pricePerPerson);
  if (hasPerSectionPricing) return total;

  return total > 0 ? total : lowestPerPersonPrice(menu);
}

const menuGroups = ["Meals", "Appetizers", "Sides & salads"] as const;
type MenuGroup = (typeof menuGroups)[number];

function groupForMenu(menu: SampleMenu): MenuGroup {
  if (menu.category === "Hors D'oeuvres") return "Appetizers";
  return menu.pricingType === "platter" ? "Sides & salads" : "Meals";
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

const bbqDescriptions: Record<string, string> = {
  "classic-bbq": "Spare ribs, BBQ chicken, baked beans, mac & cheese, and bread",
  "upscale-bbq": "Two proteins, baked beans, mac & cheese, and your choice of potato, salad, and bread",
};

const draftKey = "cater-cart-menu-draft-v1";

function normalizeSearch(value: string) {
  return value.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

function restoreDraftMenu(selection: SelectedMenu): SelectedMenu {
  const correctedName = (name: string) =>
    name.replace("Cous Cous", "Couscous").replace("Crostinis", "Crostini").replace("Gruyere", "Gruyère");
  return {
    ...selection,
    sectionChoices: selection.sectionChoices && Object.fromEntries(
      Object.entries(selection.sectionChoices).map(([section, items]) => [section, items.map(correctedName)]),
    ),
    appetizerServings: selection.appetizerServings && Object.fromEntries(
      Object.entries(selection.appetizerServings).map(([section, quantities]) => [
        section, Object.fromEntries(Object.entries(quantities).map(([name, count]) => [correctedName(name), count])),
      ]),
    ),
    platterItems: selection.platterItems?.map((item) => ({ ...item, itemName: correctedName(item.itemName) })),
  };
}

function guestNumber(value: string | null) {
  const count = Number(value);
  return value && /^\d+$/.test(value) && Number.isSafeInteger(count) && count > 0 ? count : null;
}

function platterOptionsFor(menu: SampleMenu) {
  return menu.sections.flatMap((section) =>
    section.items.flatMap((item) => {
      const prices = item.platterPrices ?? section.platterPrices;
      return prices ? [{
        sectionHeading: section.heading,
        itemName: item.name,
        description: item.description?.replace(/^Sm\.? \$\d+ · (?:(?:Md|Med)\.? \$\d+ · )?Lg\.? \$\d+(?: · )?/, ""),
        prices,
      }] : [];
    }),
  );
}

function platterPrice(menu: SampleMenu, item: PlatterSelection) {
  const section = menu.sections.find((entry) => entry.heading === item.sectionHeading);
  const dish = section?.items.find((entry) => entry.name === item.itemName);
  return (dish?.platterPrices ?? section?.platterPrices)?.[item.size] ?? 0;
}

function servingLabel(menu: SampleMenu, size: PlatterSize, quantity = 1) {
  const range = menu.platterServings?.[size];
  return range ? `Serves ${range[0] * quantity}–${range[1] * quantity}` : null;
}

const minimumAppetizerServings = 20;

function appetizerCount(selection: SelectedMenu | undefined, section: string, item: string) {
  const saved = selection?.appetizerServings?.[section]?.[item] ?? selection?.servings?.[section];
  return Number.isSafeInteger(saved) && saved! >= minimumAppetizerServings ? saved! : minimumAppetizerServings;
}

function perPersonLines(menu: SampleMenu, selection: SelectedMenu, guests: number | null) {
  if (!menu.sections.some((section) => section.pricePerPerson)) {
    return [{ label: displayTitle(menu), rate: selectedPerPersonPrice(menu, selection), count: guests }];
  }

  return menu.sections.flatMap((section) => {
    const rate = section.pricePerPerson;
    if (!rate) return [];
    const selected = selection.sectionChoices?.[section.heading] ?? [];
    return section.items.filter((item) => selected.includes(item.name)).map((item) => ({
      label: item.name === section.heading ? section.heading : `${section.heading} · ${item.name}`,
      rate,
      count: appetizerCount(selection, section.heading, item.name),
    }));
  });
}

function AppetizerQuantity({ label, count, onChange }: { label: string; count: number; onChange: (count: number) => void }) {
  const [input, setInput] = useState<string | null>(null);

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-label={`Decrease servings for ${label}`}
        disabled={count <= minimumAppetizerServings}
        onClick={() => onChange(count - 1)}
        className="h-11 w-11 rounded-full border border-zinc-700 disabled:opacity-40"
      >
        −
      </button>
      <input
        type="text"
        inputMode="numeric"
        aria-label={`Servings for ${label}`}
        value={input ?? count}
        onChange={(event) => {
          const value = event.target.value;
          if (!/^\d*$/.test(value)) return;
          setInput(value);
          const quantity = guestNumber(value);
          if (quantity !== null && quantity >= minimumAppetizerServings) onChange(quantity);
        }}
        onBlur={() => setInput(null)}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
        className="h-11 w-20 rounded-lg border border-zinc-700 bg-black px-2 text-center text-base"
      />
      <button
        type="button"
        aria-label={`Increase servings for ${label}`}
        disabled={count >= Number.MAX_SAFE_INTEGER}
        onClick={() => onChange(count + 1)}
        className="h-11 w-11 rounded-full border border-zinc-700 disabled:opacity-40"
      >
        +
      </button>
    </div>
  );
}

function cateringEmailLink(subject: string, body: string) {
  // Mailto uses CRLF line endings in the encoded message body.
  const mailBody = body.replace(/\r\n|\r|\n/g, "\r\n");
  return `mailto:thecatercart@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailBody)}`;
}

function EmailActions({ subject, body, label }: { subject: string; body: string; label: string }) {
  const [copiedBody, setCopiedBody] = useState("");
  const [copyFailed, setCopyFailed] = useState(false);
  const href = cateringEmailLink(subject, body);

  return (
    <div className="space-y-2">
      <a href={href} className="flex min-h-11 items-center justify-center rounded-full bg-black px-4 text-center text-sm font-semibold text-white">
        {label}
      </a>
      <p className="text-xs text-zinc-600">Opens a draft in your email app for you to send.</p>
      <button
        type="button"
        className="min-h-11 text-sm font-semibold underline underline-offset-4"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(body);
            setCopiedBody(body);
            setCopyFailed(false);
          } catch {
            setCopyFailed(true);
          }
        }}
      >
        Copy email text
      </button>
      <p role="status" className="text-sm text-zinc-600">
        {copyFailed ? "Copy is unavailable in this browser. You can still open the email draft."
          : copiedBody === body ? "Copied. Paste it into an email to thecatercart@gmail.com." : ""}
      </p>
    </div>
  );
}

export function MenuBuilderDemo({ menus }: Props) {
  const [guestCount, setGuestCount] = useState("");
  const [budget, setBudget] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const configurator = useRef<HTMLDialogElement>(null);
  const review = useRef<HTMLDialogElement>(null);
  const reviewButton = useRef<HTMLButtonElement>(null);
  const configureButton = useRef<HTMLElement | null>(null);
  const catalogCardHeight = useRef(0);
  const returnToReview = useRef(false);
  const [activeGroup, setActiveGroup] = useState<MenuGroup>("Meals");
  const [draftMenus, setDraftMenus] = useState<SelectedMenu[]>([]);
  const [openMenuSlug, setOpenMenuSlug] = useState<string | null>(null);
  const [workingSelections, setWorkingSelections] = useState<Record<string, SelectedMenu>>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let savedCount = "";
    try {
      const saved = JSON.parse(localStorage.getItem(draftKey) ?? "null");
      if (Array.isArray(saved?.menus)) setDraftMenus(saved.menus.map(restoreDraftMenu));
      if (typeof saved?.guestCount === "string") savedCount = saved.guestCount;
      if (typeof saved?.budget === "string") setBudget(saved.budget);
    } catch {
      // Browser storage can be unavailable.
    }
    const incoming = guestNumber(new URLSearchParams(window.location.search).get("guests"));
    setGuestCount(incoming ? String(incoming) : savedCount);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(draftKey, JSON.stringify({ guestCount, budget, menus: draftMenus }));
    } catch {
      // The draft remains available in memory.
    }
  }, [loaded, guestCount, budget, draftMenus]);

  useEffect(() => {
    const dialog = openMenuSlug ? configurator.current : reviewOpen ? review.current : null;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = overflow; };
  }, [openMenuSlug, reviewOpen]);

  const query = normalizeSearch(searchTerm);
  const filteredMenus = menus.filter((menu) => {
    if (!query) return groupForMenu(menu) === activeGroup;

    const searchable = [
      displayTitle(menu),
      menu.category,
      groupForMenu(menu),
      ...menu.sections.flatMap((section) => [section.heading, ...section.items.map((item) => item.name)]),
    ].join(" ");
    return normalizeSearch(searchable).includes(query);
  });

  const selectedMenuDetails = useMemo(
    () =>
      draftMenus
        .map((s) => ({ selection: s, menu: menus.find((m) => m.slug === s.slug) }))
        .filter((x) => Boolean(x.menu)) as Array<{ selection: SelectedMenu; menu: SampleMenu }>,
    [menus, draftMenus],
  );

  const guests = guestNumber(guestCount);
  const pricedLines = selectedMenuDetails.flatMap(({ menu, selection }) =>
    menu.pricingType === "per-person" ? perPersonLines(menu, selection, guests) : []);
  const needsGuests = pricedLines.some((line) => line.count === null);
  const platterTotal = selectedMenuDetails.reduce((total, { menu, selection }) =>
    total + (selection.platterItems ?? []).reduce((sum, item) => sum + platterPrice(menu, item) * item.quantity, 0), 0);
  const estimatedTotal = platterTotal + pricedLines.reduce((total, line) => total + line.rate * (line.count ?? 0), 0);

  const budgetTarget = guestNumber(budget);
  const remainingBudget = budgetTarget === null ? null : budgetTarget - estimatedTotal;
  const budgetStatus = remainingBudget === null ? null
    : needsGuests && remainingBudget >= 0 ? "Add guest count to compare budget"
    : remainingBudget < 0 ? `${currency.format(-remainingBudget)} over budget`
    : remainingBudget === 0 ? "At budget"
    : `${currency.format(remainingBudget)} left`;
  const activeBbq = draftMenus.find((selection) => bbqDescriptions[selection.slug]);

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
    configureButton.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const card = document.getElementById(`configure-${menu.slug}`)?.closest("article");
    catalogCardHeight.current = card?.getBoundingClientRect().height ?? 0;
    returnToReview.current = reviewOpen;
    if (reviewOpen) review.current?.close();
    setReviewOpen(false);
    setWorkingSelections((current) => ({ ...current, [menu.slug]: getInitialSelection(menu) }));
    setOpenMenuSlug(menu.slug);
  };

  const closeConfigurator = () => {
    configurator.current?.close();
    setOpenMenuSlug(null);
    if (returnToReview.current) {
      setReviewOpen(true);
      return;
    }
    requestAnimationFrame(() => {
      const trigger = configureButton.current;
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
      else (document.getElementById(`configure-${openMenuSlug}`) ?? reviewButton.current)?.focus({ preventScroll: true });
    });
  };

  const closeReview = () => {
    review.current?.close();
    setReviewOpen(false);
    reviewButton.current?.focus({ preventScroll: true });
  };

  const saveToDraft = (menu: SampleMenu, working = workingSelections[menu.slug] ?? getInitialSelection(menu)) => {

    setDraftMenus((current) => {
      const exists = current.some((s) => s.slug === menu.slug);
      if (exists) {
        return current.map((s) => (s.slug === menu.slug ? working : s));
      }
      return [...current, working];
    });

  };

  const chooseBbq = (menu: SampleMenu, selection = getInitialSelection(menu)) => {
    setDraftMenus((current) => {
      const next = { ...selection };
      const previous = current.find((selection) => bbqDescriptions[selection.slug]);
      const previousSalad = previous?.sectionChoices?.Salad?.[0];
      const salad = menu.sections.find((section) => section.heading === "Salad");
      if (!next.sectionChoices?.Salad?.length && previousSalad && salad?.items.some((item) => item.name === previousSalad)) {
        next.sectionChoices = { ...next.sectionChoices, Salad: [previousSalad] };
      }
      return [...current.filter((selection) => !bbqDescriptions[selection.slug]), next];
    });
  };

  const chooseBbqSalad = (slug: string, item: string) => {
    setDraftMenus((current) => current.map((selection) => selection.slug === slug
      ? { ...selection, sectionChoices: { ...selection.sectionChoices, Salad: item ? [item] : [] } }
      : selection));
  };

  const removeFromDraft = (slug: string) => {
    setDraftMenus((current) => current.filter((s) => s.slug !== slug));
    if (openMenuSlug === slug) {
      setOpenMenuSlug(null);
    }
  };

  const updatePlatter = (
    slug: string,
    sectionHeading: string,
    itemName: string,
    update: (item?: PlatterSelection) => PlatterSelection | undefined,
  ) => {
    setDraftMenus((current) => {
      const selection = current.find((entry) => entry.slug === slug);
      const items = [...(selection?.platterItems ?? [])];
      const index = items.findIndex((item) => item.sectionHeading === sectionHeading && item.itemName === itemName);
      const next = update(items[index]);
      if (index >= 0) items.splice(index, 1, ...(next ? [next] : []));
      else if (next) items.push(next);
      if (!items.length) return current.filter((entry) => entry.slug !== slug);
      const updated = { ...selection, slug, platterItems: items };
      return selection ? current.map((entry) => entry.slug === slug ? updated : entry) : [...current, updated];
    });
  };

  const changeQuantity = (slug: string, item: PlatterSelection, delta: number) => {
    updatePlatter(slug, item.sectionHeading, item.itemName, (current) =>
      current ? { ...current, quantity: Math.max(1, current.quantity + delta) } : undefined);
  };

  const updateAppetizer = (slug: string, heading: string, item: string, count: number | null) => {
    if (count !== null && (!Number.isSafeInteger(count) || count < minimumAppetizerServings)) return;
    setDraftMenus((current) => {
      const previous = current.find((entry) => entry.slug === slug);
      const sectionChoices = { ...previous?.sectionChoices };
      const appetizerServings = { ...previous?.appetizerServings };
      const quantities = { ...appetizerServings[heading] };
      const choices = sectionChoices[heading] ?? [];

      if (count === null) {
        sectionChoices[heading] = choices.filter((choice) => choice !== item);
        delete quantities[item];
      } else {
        sectionChoices[heading] = choices.includes(item) ? choices : [...choices, item];
        quantities[item] = count;
      }

      if (sectionChoices[heading].length) appetizerServings[heading] = quantities;
      else {
        delete sectionChoices[heading];
        delete appetizerServings[heading];
      }

      if (!Object.keys(sectionChoices).length) return current.filter((entry) => entry.slug !== slug);
      const updated = { ...previous, slug, sectionChoices, appetizerServings };
      return previous ? current.map((entry) => entry.slug === slug ? updated : entry) : [...current, updated];
    });
  };

  const toggleWorkingSectionChoice = (
    menu: SampleMenu,
    sectionHeading: string,
    itemName: string,
    choiceCount: number | null,
  ) => {
    setWorkingSelections((current) => {
      const existing = current[menu.slug] ?? getInitialSelection(menu);
      const sectionChoices = { ...(existing.sectionChoices ?? {}) };
      const selected = sectionChoices[sectionHeading] ?? [];
      if (sectionHeading === "Starch") delete sectionChoices["Starch upgrade"];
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

      return {
        ...current,
        [menu.slug]: nextSelection,
      };
    });
  };

  const isInDraft = (slug: string) => draftMenus.some((s) => s.slug === slug);

  const resetBuilder = () => {
    setGuestCount("");
    setBudget("");
    setActiveGroup("Meals");
    setDraftMenus([]);
    setOpenMenuSlug(null);
    setWorkingSelections({});
    setSearchTerm("");
    setMessage("");
  };

  const renderPlatter = (menu: SampleMenu, option: ReturnType<typeof platterOptionsFor>[number]) => {
    const current = getDraftSelection(menu.slug)?.platterItems?.find(
      (item) => item.sectionHeading === option.sectionHeading && item.itemName === option.itemName,
    );
    const activeSize = current?.size;
    const prices = option.prices;
    const sizes = availableSizes(prices);
    const quantity = current?.quantity ?? 0;

    return (
      <div key={`${option.sectionHeading}-${option.itemName}`} className="pt-1">
        <div className="flex items-start justify-between gap-3">
          <div>
            {option.description && <p className="mt-1 text-xs text-zinc-400">{option.description}</p>}
          </div>
          {current && (
            <button
              type="button"
              onClick={() => updatePlatter(menu.slug, option.sectionHeading, option.itemName, () => undefined)}
              className="min-h-11 rounded-full border border-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-400 hover:bg-zinc-900"
            >
              Remove
            </button>
          )}
        </div>

        <div className="mt-3 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${Math.max(sizes.length, 1)}, minmax(0, 1fr))` }}>
          {sizes.map((opt) => (
            <button
              key={opt.key}
              type="button"
              aria-pressed={activeSize === opt.key}
              onClick={() => updatePlatter(menu.slug, option.sectionHeading, option.itemName, (item) => ({
                sectionHeading: option.sectionHeading,
                itemName: option.itemName,
                size: opt.key,
                quantity: item?.quantity ?? 1,
              }))}
              className={`min-h-11 rounded-xl border px-1 py-2 text-xs font-semibold ${
                activeSize === opt.key
                  ? "border-white bg-white text-black"
                  : "border-zinc-700 text-zinc-200 hover:bg-zinc-900"
              }`}
            >
              {opt.label}
              <div className="mt-1 text-[11px] normal-case">
                {opt.price !== undefined && currency.format(opt.price)}
                <div>{servingLabel(menu, opt.key)}</div>
              </div>
            </button>
          ))}
        </div>

        {current && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-950 px-2 py-2">
            <div className="text-sm text-zinc-300">
              {currency.format(platterPrice(menu, current) * quantity)}
              <div className="text-xs">{servingLabel(menu, current.size, quantity)}</div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={`Decrease ${option.itemName} quantity`}
                disabled={quantity === 1}
                onClick={() => changeQuantity(menu.slug, current, -1)}
                className="min-h-11 min-w-11 rounded-full border border-zinc-700 text-xs font-semibold text-zinc-200 disabled:opacity-40 hover:bg-zinc-900"
              >
                -
              </button>
              <span className="min-w-8 text-center text-sm font-semibold text-white">{quantity}</span>
              <button
                type="button"
                aria-label={`Increase ${option.itemName} quantity`}
                onClick={() => changeQuantity(menu.slug, current, 1)}
                className="min-h-11 min-w-11 rounded-full border border-zinc-700 text-xs font-semibold text-zinc-200 disabled:opacity-40 hover:bg-zinc-900"
              >
                +
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderPlatterRow = (menu: SampleMenu, option: ReturnType<typeof platterOptionsFor>[number]) => {
    const selected = getDraftSelection(menu.slug)?.platterItems?.find(
      (item) => item.sectionHeading === option.sectionHeading && item.itemName === option.itemName,
    );
    const startingPrice = Math.min(...Object.values(option.prices));
    return (
      <details key={`${option.sectionHeading}-${option.itemName}`} className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-1">
        <summary className="min-h-11 cursor-pointer py-2.5 text-sm font-semibold focus-visible:outline-amber-400">
          {option.itemName}{" "}
          <span className="ml-2 font-normal text-zinc-300">
            {selected
              ? `${selected.quantity} × ${selected.size} · ${currency.format(platterPrice(menu, selected) * selected.quantity)}`
              : `From ${currency.format(startingPrice)} · Choose size`}
          </span>
        </summary>
        <div className="pb-2">{renderPlatter(menu, option)}</div>
      </details>
    );
  };

  const defaultAppetizerServings = Math.max(guests ?? minimumAppetizerServings, minimumAppetizerServings);

  const renderAppetizerRow = (menu: SampleMenu, section: MenuSection) => {
    const rate = section.pricePerPerson;
    if (!rate) return null;
    const selection = getDraftSelection(menu.slug);
    const selected = selection?.sectionChoices?.[section.heading] ?? [];
    const subtotal = selected.reduce((total, item) => total + rate * appetizerCount(selection, section.heading, item), 0);

    return (
      <details key={section.heading} className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-1">
        <summary className="min-h-11 cursor-pointer py-2.5 text-sm font-semibold focus-visible:outline-amber-400">
          {section.heading}{" "}
          <span className="ml-2 font-normal text-zinc-300">
            {currency.format(rate)}/serving
            {selected.length > 0 && ` · ${currency.format(subtotal)} selected`}
          </span>
        </summary>
        <div className="grid gap-2 pb-2 pt-1">
          {section.items.map((item) => {
            const added = selected.includes(item.name);
            const count = appetizerCount(selection, section.heading, item.name);
            return (
              <div key={item.name} className="space-y-2 rounded-lg border border-zinc-800 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="min-w-0 text-sm">{item.name}</p>
                  {added ? (
                    <button type="button" aria-label={`Remove ${item.name}`} onClick={() => updateAppetizer(menu.slug, section.heading, item.name, null)} className="min-h-11 text-sm text-zinc-300 underline">
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Add ${item.name}`}
                      onClick={() => updateAppetizer(menu.slug, section.heading, item.name, defaultAppetizerServings)}
                      className="min-h-11 rounded-full bg-white px-4 text-sm font-semibold text-black"
                    >
                      Add
                    </button>
                  )}
                </div>
                {added && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <AppetizerQuantity label={item.name} count={count} onChange={(quantity) => updateAppetizer(menu.slug, section.heading, item.name, quantity)} />
                    <span className="text-sm text-zinc-200">{currency.format(count * rate)}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </details>
    );
  };

  const selectionCount = selectedMenuDetails.reduce((count, { menu, selection }) => {
    if (menu.pricingType === "platter") return count + (selection.platterItems?.length ?? 0);
    if (menu.sections.some((section) => section.pricePerPerson)) {
      return count + perPersonLines(menu, selection, guests).length;
    }
    return count + 1;
  }, 0);

  const eventDetails = [
    guests ? `Guests: ${guests}` : "Guest count: To be confirmed",
    budgetTarget !== null ? `Target budget: ${currency.format(budgetTarget)}` : "",
  ].filter(Boolean).join("\n");
  const menuSummary = selectedMenuDetails.map(({ menu, selection }) => {
    const name = displayTitle(menu);
    if (menu.pricingType === "platter") {
      const platters = (selection.platterItems ?? []).map((item) =>
        `- ${item.quantity} × ${item.size} ${item.itemName} — ${currency.format(platterPrice(menu, item) * item.quantity)}`);
      return [name, ...platters].join("\n");
    }

    const pricedByServing = menu.sections.some((section) => section.pricePerPerson);
    const pricing = perPersonLines(menu, selection, guests).flatMap(({ label, rate, count }) => {
      const unit = pricedByServing ? "serving" : "person";
      const price = `${currency.format(rate)}/${unit}`;
      const amount = count === null ? `${price} (guest count pending)` : `${count} × ${price} = ${currency.format(rate * count)}`;
      return pricedByServing ? [`- ${label}`, `  ${amount}`] : [`- ${amount}`];
    });
    const choices = pricedByServing ? [] :
      Object.entries(selection.sectionChoices ?? {}).flatMap(([section, items]) =>
        items.length ? [`- ${section === "Entree" ? "Entrée" : section}: ${items.join(", ")}`] : []);
    return [name, ...pricing, ...choices].join("\n");
  });

  const requestBody = [
    "Hi Cater Cart,",
    message.trim() || "I'd like a quote for the menu below.",
    ["--- MENU QUOTE REQUEST ---", eventDetails].join("\n"),
    menuSummary.join("\n\n"),
    `${needsGuests ? "Priced subtotal" : "Estimated food total"}: ${currency.format(estimatedTotal)}`,
    "Please confirm availability, portions, and final pricing.",
  ].join("\n\n");
  const inquiryBody = [
    "Hi Cater Cart, I'd like help choosing a menu for my event.",
    guests || budgetTarget !== null ? eventDetails : "",
  ].filter(Boolean).join("\n\n");
  const contactLink = guests !== null && budgetTarget !== null
    ? cateringEmailLink("Catering planning inquiry", inquiryBody)
    : null;

  const Review = reviewOpen ? "dialog" : "aside";
  const shownMenus = !openMenuSlug || filteredMenus.some((menu) => menu.slug === openMenuSlug)
    ? filteredMenus
    : [...filteredMenus, ...menus.filter((menu) => menu.slug === openMenuSlug)];

  return (
    <div className="grid min-w-0 grid-cols-1 items-start gap-4 pb-20 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:pb-0">
      <div className="min-w-0 space-y-4">
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-end gap-2 rounded-2xl border border-zinc-800 bg-zinc-950 px-3 py-3 sm:gap-4 sm:px-4">
          <label className="min-w-0 space-y-1 text-sm font-semibold">
            <span>Guests</span>
            <input
              type="text"
              inputMode="numeric"
              aria-label="Guest count"
              value={guestCount}
              placeholder="e.g. 40"
              onChange={(event) => {
                const value = event.target.value;
                if (!value || guestNumber(value)) setGuestCount(value);
              }}
              className="block min-h-11 w-full rounded-xl border border-zinc-700 bg-black px-2 text-base text-white sm:px-3"
            />
          </label>
          <label className="min-w-0 space-y-1 text-sm font-semibold">
            <span>Budget <span className="font-normal text-zinc-400">(optional)</span></span>
            <input
              type="text"
              inputMode="numeric"
              aria-label="Budget in dollars"
              value={budget}
              placeholder="e.g. $1,000"
              onChange={(event) => {
                const value = event.target.value.replace(/[$,]/g, "");
                if (!value || guestNumber(value)) setBudget(value);
              }}
              className="block min-h-11 w-full rounded-xl border border-zinc-700 bg-black px-2 text-base text-white sm:px-3"
            />
          </label>
          <button type="button" onClick={resetBuilder} className="min-h-11 px-2 text-sm text-zinc-400 hover:text-white">
            Reset
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-zinc-800 px-1 pb-2">
          <div>
            <p className="text-sm text-zinc-300">Not sure what to serve?</p>
            {!contactLink && <p id="contact-requirements" className="mt-1 text-xs text-zinc-400">Enter your guest count and budget to email Cater Cart.</p>}
          </div>
          {contactLink ? (
            <a href={contactLink} className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
              Email Cater Cart
            </a>
          ) : (
            <button type="button" disabled aria-describedby="contact-requirements" className="min-h-11 cursor-not-allowed text-sm font-semibold text-zinc-500">
              Email Cater Cart
            </button>
          )}
        </div>

        <section aria-label="Menu catalog" className="min-w-0">
          <div className="mb-3 space-y-3">
            <div role="group" aria-label="Menu categories" className="grid grid-cols-3 gap-1 rounded-xl bg-zinc-900 p-1">
              {menuGroups.map((group) => (
                <button
                  key={group}
                  type="button"
                  aria-pressed={!query && activeGroup === group}
                  onClick={() => {
                    setActiveGroup(group);
                    setSearchTerm("");
                  }}
                  className={`min-h-11 rounded-lg px-1 text-sm font-semibold focus-visible:outline-amber-400 ${!query && activeGroup === group ? "bg-white text-black" : "text-zinc-300 hover:text-white"}`}
                >
                  {group}
                </button>
              ))}
            </div>
            <input
              type="search"
              aria-label="Search all menus and dishes"
              placeholder="Search all menus and dishes"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="min-h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-base text-white placeholder-zinc-500 focus-visible:outline-amber-400"
            />
            {query && <h2 className="text-lg">Search results</h2>}
          </div>

          <div className="min-w-0">
            <div className="grid min-w-0 grid-cols-1 gap-3">
              {shownMenus.length ? (
                shownMenus.map((menu) => {
                  const selected = isInDraft(menu.slug);
                  const isOpen = openMenuSlug === menu.slug;
                  const isFamilyStyle = menu.slug === "family-style-meals";
                  const working = menu.pricingType === "platter"
                    ? getInitialSelection(menu)
                    : workingSelections[menu.slug] ?? getInitialSelection(menu);
                  const platterOptions = menu.pricingType === "platter" ? platterOptionsFor(menu) : [];
                  const Card = isOpen ? "dialog" : "article";
                  const quickAdd = menu.pricingType === "per-person" && menu.pricePerPerson > 0 && !selected;
                  const choosableSections = menu.sections.filter((section) => parseChoiceCount(section.choiceNote));
                  const entreeSections = isFamilyStyle
                    ? menu.sections.filter((section) => /entr[eé]es?/i.test(section.heading))
                    : [];
                  const starchSection = isFamilyStyle ? menu.sections.find((section) => section.heading === "Starch") : undefined;
                  const saladSection = isFamilyStyle ? menu.sections.find((section) => section.heading === "Salad") : undefined;
                  const soupItem = isFamilyStyle
                    ? menu.sections
                        .find((section) => section.heading === "Also Included")
                        ?.items.find((item) => item.name === "Starter Soup Add-On")
                    : undefined;

                  const isPerPersonAppetizer = menu.pricingType === "per-person" && groupForMenu(menu) === "Appetizers";
                  if (!isOpen && (menu.pricingType === "platter" || isPerPersonAppetizer)) {
                    const matchingDishes = query && !normalizeSearch(`${displayTitle(menu)} ${menu.category} ${groupForMenu(menu)}`).includes(query)
                      ? platterOptions.filter((option) => normalizeSearch(`${option.sectionHeading} ${option.itemName}`).includes(query))
                      : platterOptions;
                    const visibleDishes = matchingDishes.length ? matchingDishes : platterOptions;
                    const matchingSections = isPerPersonAppetizer && query
                      ? menu.sections.filter((section) => normalizeSearch(`${section.heading} ${section.items.map((item) => item.name).join(" ")}`).includes(query))
                      : menu.sections;
                    const visibleSections = matchingSections.length ? matchingSections : menu.sections;
                    return (
                      <article key={menu.slug} aria-label={displayTitle(menu)} className="space-y-2 rounded-2xl border border-zinc-800 bg-black p-3 sm:p-4">
                        <h3 className="text-xl">{displayTitle(menu)}</h3>
                        {isPerPersonAppetizer && <p className="text-sm text-zinc-300">Mix and match varieties. Each starts at your guest count or {minimumAppetizerServings} servings, whichever is higher. Adjust each quantity after adding.</p>}
                        {isPerPersonAppetizer
                          ? visibleSections.map((section) => renderAppetizerRow(menu, section))
                          : visibleDishes.map((option) => renderPlatterRow(menu, option))}
                      </article>
                    );
                  }

                  const bbq = bbqDescriptions[menu.slug];
                  if (!isOpen && bbq) {
                    const current = getDraftSelection(menu.slug);
                    const salad = menu.sections.find((section) => section.heading === "Salad");
                    const rate = current ? selectedPerPersonPrice(menu, current) : menu.pricePerPerson;
                    const swapping = activeBbq && !selected;
                    return (
                      <article key={menu.slug} aria-label={menu.title} className={`rounded-2xl border ${selected ? "border-zinc-500 bg-zinc-900" : "border-zinc-800 bg-zinc-950"}`}>
                        <div className="space-y-3 p-3 sm:p-4">
                          <div>
                            <h3 className="text-2xl">{menu.title}</h3>
                            <p className="mt-1 text-sm text-zinc-300">{bbq}</p>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="text-sm font-semibold">
                              {currency.format(rate)}/person
                              {guests && <span className="text-zinc-300"> · {currency.format(rate * guests)} for {guests}</span>}
                            </div>
                            {!selected && (
                              <button type="button" onClick={() => chooseBbq(menu)} className="min-h-11 rounded-full bg-white px-4 text-sm font-semibold text-black">
                                {swapping ? `Swap to ${menu.title}` : `Add ${menu.title}`}
                              </button>
                            )}
                          </div>
                          {selected && salad && (
                            <label className="block text-sm font-semibold">
                              Choose your included salad
                              <select
                                value={current?.sectionChoices?.Salad?.[0] ?? ""}
                                onChange={(event) => chooseBbqSalad(menu.slug, event.target.value)}
                                className="mt-1 block min-h-11 w-full rounded-xl border border-zinc-700 bg-black px-3 text-base"
                              >
                                <option value="">Decide later</option>
                                {salad.items.map((item) => <option key={item.name}>{item.name}</option>)}
                              </select>
                            </label>
                          )}
                          <button
                            id={`configure-${menu.slug}`}
                            type="button"
                            onClick={() => openConfigurator(menu)}
                            className="min-h-11 text-left text-sm text-zinc-300 underline underline-offset-4"
                          >
                            {selected ? "Edit meal choices" : "See choices"}
                          </button>
                        </div>
                      </article>
                    );
                  }

                  return (
                    <div key={menu.slug} style={isOpen && catalogCardHeight.current ? { minHeight: catalogCardHeight.current } : undefined}>
                    <Card
                      ref={isOpen ? configurator : undefined}
                      aria-label={displayTitle(menu)}
                      onCancel={isOpen ? (event) => { event.preventDefault(); closeConfigurator(); } : undefined}
                      className={`rounded-2xl border border-zinc-800 bg-black p-4 text-white ${isOpen
                        ? "fixed inset-x-0 bottom-0 top-auto m-0 max-h-[90dvh] w-full max-w-full overflow-y-auto break-words overscroll-contain rounded-b-none backdrop:bg-black/70 sm:inset-0 sm:m-auto sm:max-w-2xl sm:rounded-2xl sm:p-6"
                        : ""}`}
                    >
                      {isOpen && (
                        <button
                          type="button"
                          autoFocus
                          onClick={closeConfigurator}
                          className="mb-3 inline-flex min-h-11 items-center rounded-full border border-zinc-700 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-zinc-200 hover:bg-zinc-900"
                        >
                          Close
                        </button>
                      )}

                      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                        <div className="min-w-0">
                          <h3 className="mt-1 text-xl text-white">{displayTitle(menu)}</h3>
                        </div>
                        <div className="min-w-0 text-left sm:text-right">
                          {menu.pricingType === "per-person" ? (
                            <>
                              {isFamilyStyle && !working.sectionChoices?.["Entree"]?.length ? (
                                <>
                                  <p className="text-sm font-semibold text-white">from $21</p>
                                  <p className="text-xs text-zinc-400">Choose an entrée to see pricing</p>
                                </>
                              ) : (() => {
                                const price = selectedPerPersonPrice(menu, working);
                                const hasPerSectionPricing = menu.sections.some((s) => s.pricePerPerson);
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
                              <p className="text-sm text-zinc-300">Priced by platter size</p>
                            </>
                          )}
                        </div>
                      </div>

                      {isOpen && menu.pricingType === "platter" && (
                        <div className="mt-4 space-y-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-400">
                            Pick platter items, size and quantity.
                          </p>
                          {guests && <p className="text-sm text-zinc-400">Planning for {guests} guests</p>}
                          <div className="space-y-3">
                            {platterOptions.map((option) => renderPlatterRow(menu, option))}
                          </div>
                        </div>
                      )}

                      {isOpen && isFamilyStyle && (
                        <div className="mt-4 space-y-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-400">
                              Choose an entrée, a starch, and a salad. Add soup if you like.
                            </p>
                            {working.sectionChoices?.["Entree"]?.length ? (
                              <p className="text-sm font-semibold text-white">
                                {currency.format(selectedFamilyStylePrice(menu, working))}/pp
                              </p>
                            ) : null}
                          </div>

                          <div className="rounded-xl border border-zinc-800 bg-black p-3">
                            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-400">
                              Entrée (choose one)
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
                                          onClick={() => toggleWorkingSectionChoice(menu, "Entree", item.name, 1)}
                                            className={`min-h-11 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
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
                                      onClick={() => toggleWorkingSectionChoice(menu, "Starch", item.name, 1)}
                                      className={`min-h-11 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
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
                              {starchSection.items.filter((item) => item.optionalUpgrade && working.sectionChoices?.Starch?.includes(item.name)).map(({ optionalUpgrade }) => (
                                <label key={optionalUpgrade!.label} className="mt-2 flex min-h-11 items-center gap-2 text-sm">
                                  <input
                                    type="checkbox"
                                    checked={working.sectionChoices?.["Starch upgrade"]?.includes(optionalUpgrade!.label) ?? false}
                                    onChange={() => toggleWorkingSectionChoice(menu, "Starch upgrade", optionalUpgrade!.label, 1)}
                                  />
                                  {optionalUpgrade!.label} (+{currency.format(optionalUpgrade!.pricePerPerson)} per person)
                                </label>
                              ))}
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
                                      onClick={() => toggleWorkingSectionChoice(menu, "Salad", item.name, 1)}
                                      className={`min-h-11 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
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
                                  onClick={() => toggleWorkingSectionChoice(menu, "Starter Soup Add-On", soupItem.name, 1)}
                                  className={`min-h-11 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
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
                                            toggleWorkingSectionChoice(menu, section.heading, item.name, choiceCount!)
                                          }
                                          disabled={disableAdd}
                                          className={`min-h-11 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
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
                        if (isPerPersonAppetizer) {
                          return <div className="mt-4 space-y-2"><p className="text-sm text-zinc-300">Adjust each quantity after adding. Minimum {minimumAppetizerServings} servings per variety.</p>{menu.sections.map((section) => renderAppetizerRow(menu, section))}</div>;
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

                      <div className={`mt-3 flex flex-wrap items-center gap-2 ${isOpen ? "sticky bottom-0 justify-between border-t border-zinc-800 bg-black py-3" : ""}`}>
                        {isOpen && (
                          <div className="text-sm" aria-live="polite">
                            <p className="text-zinc-400">{menu.pricingType === "platter" || isPerPersonAppetizer ? "Menu estimate" : "This selection"}</p>
                            <p className="font-semibold">
                              {menu.pricingType === "platter" || isPerPersonAppetizer
                                ? currency.format(estimatedTotal)
                                : guests
                                  ? currency.format(perPersonLines(menu, working, guests).reduce((total, line) => total + line.rate * (line.count ?? 0), 0))
                                  : `${currency.format(selectedPerPersonPrice(menu, working))}/person`}
                            </p>
                          </div>
                        )}
                        {!isOpen && quickAdd && (
                          <button type="button" onClick={() => saveToDraft(menu, getInitialSelection(menu))} className="min-h-11 rounded-full bg-white px-4 text-sm font-semibold text-black">
                            Add
                          </button>
                        )}
                        {isOpen ? (
                          <button
                            type="button"
                            disabled={menu.pricingType === "per-person" && !isPerPersonAppetizer && selectedPerPersonPrice(menu, working) === 0}
                            onClick={() => {
                              if (bbq && !selected) chooseBbq(menu, working);
                              else if (menu.pricingType === "per-person" && !isPerPersonAppetizer) saveToDraft(menu);
                              closeConfigurator();
                            }}
                            className="min-h-11 rounded-full bg-white px-5 text-sm font-semibold text-black disabled:opacity-40"
                          >
                            {menu.pricingType === "platter" || isPerPersonAppetizer ? "Done" : selected ? "Save changes" : bbq && activeBbq ? `Swap to ${menu.title}` : "Add to menu"}
                          </button>
                        ) : (
                          <button
                            id={`configure-${menu.slug}`}
                            type="button"
                            onClick={() => openConfigurator(menu)}
                            className="min-h-11 rounded-full border border-zinc-700 px-4 text-sm font-semibold text-white hover:bg-zinc-900"
                          >
                            {selected ? "Added · Edit" : menu.pricingType === "platter" ? "Choose platters" : "Customize"}
                          </button>
                        )}
                      </div>
                    </Card>
                    </div>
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

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-zinc-700 bg-zinc-950 px-5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 lg:hidden">
        <div aria-live="polite">
          <p className="break-words text-2xl font-semibold leading-tight">{currency.format(estimatedTotal)}</p>
          <p className={`text-xs ${remainingBudget !== null && remainingBudget < 0 ? "text-amber-300" : "text-zinc-300"}`}>
            {budgetStatus ?? (needsGuests ? "Subtotal · guest count needed" : `${selectionCount} ${selectionCount === 1 ? "selection" : "selections"}`)}
          </p>
        </div>
        <button ref={reviewButton} type="button" onClick={() => setReviewOpen(true)} className="min-h-11 shrink-0 rounded-full bg-white px-4 text-sm font-semibold text-black">
          Review menu
        </button>
      </div>

      <Review
        ref={reviewOpen ? review : undefined}
        aria-label="Review menu"
        onCancel={reviewOpen ? (event) => { event.preventDefault(); closeReview(); } : undefined}
        className={reviewOpen
          ? "fixed inset-x-0 bottom-0 top-auto m-0 max-h-[90dvh] w-full max-w-full overflow-y-auto break-words overscroll-contain rounded-t-3xl bg-white backdrop:bg-black/70 sm:inset-0 sm:m-auto sm:max-w-xl sm:rounded-3xl"
          : "hidden lg:sticky lg:top-28 lg:block lg:max-h-[calc(100dvh-8rem)] lg:overflow-y-auto lg:rounded-[28px]"}
      >
        <div className="bg-white p-5 text-black md:p-7">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-2xl">Review menu</h2>
            {reviewOpen && <button autoFocus type="button" onClick={closeReview} className="min-h-11 rounded-full border border-zinc-300 px-4 text-sm">Back to menu</button>}
          </div>
          <div className="mt-4 rounded-xl bg-zinc-100 p-4" aria-live="polite">
            <p className="text-sm text-zinc-600">{guests ? `${guests} guests` : "Guest count pending"}</p>
            <p className="mt-1 text-2xl font-semibold">{currency.format(estimatedTotal)}</p>
            <p className="text-sm text-zinc-600">{needsGuests ? "Subtotal before unpriced guest servings" : "Estimated event total"}</p>
            {budgetStatus && (
              <p className={`mt-2 text-sm font-semibold ${remainingBudget !== null && remainingBudget < 0 ? "text-amber-900" : "text-green-800"}`}>
                {budgetStatus} · {currency.format(budgetTarget!)} target
              </p>
            )}
          </div>
          {selectedMenuDetails.length ? (
            <ul className="mt-4 space-y-3">
              {selectedMenuDetails.map(({ menu, selection }) => (
                <li key={menu.slug} className="rounded-xl border border-zinc-200 p-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-x-3">
                    <h3 className="font-semibold">{displayTitle(menu)}</h3>
                    <div className="flex gap-3">
                      <button type="button" onClick={() => openConfigurator(menu)} className="min-h-11 underline">Edit<span className="sr-only"> {displayTitle(menu)}</span></button>
                      <button type="button" onClick={() => removeFromDraft(menu.slug)} className="min-h-11 underline">Remove<span className="sr-only"> {displayTitle(menu)}</span></button>
                    </div>
                  </div>
                  {menu.pricingType === "per-person" ? (
                    <>
                      {perPersonLines(menu, selection, guests).map(({ label, rate, count }) => (
                        <p key={label} className="mt-1 text-zinc-700">
                          {label !== displayTitle(menu) && <>{label} · </>}
                          {currency.format(rate)}/{menu.sections.some((section) => section.pricePerPerson) ? "serving" : "person"} {count ? `× ${count} = ${currency.format(rate * count)}` : "· enter guest count"}
                        </p>
                      ))}
                      {!menu.sections.some((section) => section.pricePerPerson) && (
                        <p className="mt-1 text-xs text-zinc-600">{Object.values(selection.sectionChoices ?? {}).flat().join(" · ")}</p>
                      )}
                    </>
                  ) : (selection.platterItems ?? []).map((item) => (
                    <div key={`${item.sectionHeading}-${item.itemName}`} className="mt-2 border-t border-zinc-200 pt-2">
                      <p>{item.itemName}</p>
                      <p className="capitalize text-zinc-600">{item.size} · {currency.format(platterPrice(menu, item))} each</p>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span>{currency.format(platterPrice(menu, item) * item.quantity)}{servingLabel(menu, item.size, item.quantity) && ` · ${servingLabel(menu, item.size, item.quantity)}`}</span>
                        <div className="flex items-center gap-2">
                          <button type="button" disabled={item.quantity === 1} aria-label={`Decrease ${item.itemName} quantity`} onClick={() => changeQuantity(menu.slug, item, -1)} className="h-11 w-11 rounded-full border border-zinc-300 disabled:opacity-40">−</button>
                          <span>{item.quantity}</span>
                          <button type="button" aria-label={`Increase ${item.itemName} quantity`} onClick={() => changeQuantity(menu.slug, item, 1)} className="h-11 w-11 rounded-full border border-zinc-300">+</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-zinc-600">Your selections will appear here as you add food.</p>
          )}

          {selectedMenuDetails.length > 0 && (
            <div className="mt-5 space-y-3 border-t border-zinc-200 pt-4">
              <label className="block text-sm font-semibold">
                Message to Cater Cart (optional)
                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  rows={3}
                  placeholder="Tell us about your event or ask a question."
                  aria-describedby="quote-message-placement"
                  className="mt-1 block w-full rounded-xl border border-zinc-300 px-3 py-2 text-base font-normal"
                />
              </label>
              <p id="quote-message-placement" className="text-sm text-zinc-600">Your message goes above the menu summary in the email.</p>
              <details className="rounded-xl border border-zinc-200">
                <summary className="min-h-11 cursor-pointer px-3 py-3 text-sm font-semibold">Preview email</summary>
                <pre className="whitespace-pre-wrap break-words border-t border-zinc-200 px-3 py-3 font-sans text-sm text-zinc-700">{requestBody}</pre>
              </details>
              <EmailActions subject="Catering menu request" body={requestBody} label="Email menu for a quote" />
            </div>
          )}
        </div>
      </Review>

    </div>
  );
}
