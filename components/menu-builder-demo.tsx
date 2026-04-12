"use client";

import { useMemo, useState } from "react";
import type { MenuItem, ServiceStyle, EventType } from "@/app/api/menu/route";

// Hardcoded fallbacks — used when Google Sheets has no active items

const FALLBACK_MENU_ITEMS: MenuItem[] = [
  { id: "burrata-crostini", name: "Burrata Crostini", category: "Appetizers", description: "Grilled bread, local tomatoes, basil oil, and whipped burrata.", pricePerPerson: 8, tags: ["Vegetarian", "Popular"] },
  { id: "bacon-dates", name: "Bacon-Wrapped Dates", category: "Appetizers", description: "Sweet Medjool dates stuffed with chèvre and finished crisp.", pricePerPerson: 7, tags: ["Gluten-Free"] },
  { id: "little-gem-caesar", name: "Little Gem Caesar", category: "Salads", description: "Parmesan, crispy breadcrumbs, lemon, and house caesar dressing.", pricePerPerson: 5, tags: ["Classic"] },
  { id: "strawberry-arugula", name: "Strawberry Arugula Salad", category: "Salads", description: "Seasonal berries, goat cheese, candied pecans, champagne vinaigrette.", pricePerPerson: 6, tags: ["Vegetarian", "Seasonal"] },
  { id: "wild-salmon", name: "Wild Salmon", category: "Entrées", description: "Roasted salmon with lemon herb butter and a bright spring finish.", pricePerPerson: 19, tags: ["Gluten-Free", "Popular"] },
  { id: "rosemary-chicken", name: "Rosemary Chicken", category: "Entrées", description: "Herb-marinated chicken breast with white wine pan sauce.", pricePerPerson: 17, tags: ["Crowd Favorite"] },
  { id: "braised-short-rib", name: "Braised Short Rib", category: "Entrées", description: "Slow-braised beef with red wine reduction for more elevated events.", pricePerPerson: 22, tags: ["Premium"] },
  { id: "vegetable-risotto", name: "Spring Vegetable Risotto", category: "Entrées", description: "Creamy risotto with asparagus, peas, parmesan, and herbs.", pricePerPerson: 15, tags: ["Vegetarian"] },
  { id: "fingerling-potatoes", name: "Herb Fingerling Potatoes", category: "Sides", description: "Roasted fingerlings tossed with sea salt, olive oil, and herbs.", pricePerPerson: 4, tags: ["Vegan", "Gluten-Free"] },
  { id: "charred-vegetables", name: "Charred Seasonal Vegetables", category: "Sides", description: "A colorful mix of market vegetables with citrus and herbs.", pricePerPerson: 5, tags: ["Vegan", "Seasonal"] },
  { id: "berry-shortcake", name: "Berry Shortcake Cups", category: "Desserts", description: "Layered whipped cream, vanilla cake, and fresh berries.", pricePerPerson: 6, tags: ["Popular"] },
  { id: "flourless-torte", name: "Flourless Chocolate Torte", category: "Desserts", description: "Rich chocolate torte with whipped cream and berry garnish.", pricePerPerson: 7, tags: ["Gluten-Free"] },
  { id: "lemonade-tea", name: "Signature Lemonade + Iced Tea", category: "Beverages", description: "Fresh-batched nonalcoholic beverage station for guests.", pricePerPerson: 3, tags: ["Refreshment"] },
];

const FALLBACK_SERVICE_STYLES: ServiceStyle[] = [
  { id: "buffet", label: "Buffet", priceModifier: 0, modifierType: "flat" },
  { id: "family-style", label: "Family Style", priceModifier: 0, modifierType: "flat" },
  { id: "plated", label: "Plated Dinner", priceModifier: 0, modifierType: "flat" },
  { id: "passed", label: "Passed Appetizers", priceModifier: 0, modifierType: "flat" },
];

const FALLBACK_EVENT_TYPES: EventType[] = [
  { label: "Wedding" },
  { label: "Private Event" },
  { label: "Corporate Gathering" },
  { label: "Rehearsal Dinner" },
];

const FALLBACK_SELECTED = ["burrata-crostini", "little-gem-caesar", "wild-salmon", "fingerling-potatoes", "berry-shortcake"];

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

function capitalize(s: string) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

type Props = {
  menuItems?: MenuItem[];
  serviceStyles?: ServiceStyle[];
  eventTypes?: EventType[];
};

export function MenuBuilderDemo({ menuItems: propItems, serviceStyles: propStyles, eventTypes: propEventTypes }: Props) {
  const menuItems = propItems && propItems.length > 0 ? propItems : FALLBACK_MENU_ITEMS;
  const serviceStyles = propStyles && propStyles.length > 0 ? propStyles : FALLBACK_SERVICE_STYLES;
  const eventTypes = propEventTypes && propEventTypes.length > 0 ? propEventTypes : FALLBACK_EVENT_TYPES;

  const usingLiveData = Boolean(propItems && propItems.length > 0);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(menuItems.map((i) => capitalize(i.category))));
    return ["All", ...unique];
  }, [menuItems]);

  const defaultSelected = useMemo(
    () => (usingLiveData ? menuItems.slice(0, 3).map((i) => i.id) : FALLBACK_SELECTED),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const [guestCount, setGuestCount] = useState(55);
  const [eventType, setEventType] = useState(() => eventTypes[0]?.label ?? "Wedding");
  const [serviceStyle, setServiceStyle] = useState(() => serviceStyles[0]?.label ?? "Buffet");
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedItems, setSelectedItems] = useState<string[]>(defaultSelected);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const filteredItems = useMemo(() => {
    if (activeCategory === "All") return menuItems;
    return menuItems.filter((item) => capitalize(item.category) === activeCategory);
  }, [activeCategory, menuItems]);

  const selectedMenuItems = useMemo(
    () => menuItems.filter((item) => selectedItems.includes(item.id)),
    [selectedItems, menuItems],
  );

  const totalPerPerson = selectedMenuItems.reduce((sum, item) => sum + item.pricePerPerson, 0);
  const estimatedTotal = totalPerPerson * Math.max(guestCount || 0, 1);

  const toggleItem = (id: string) => {
    setSelectedItems((current) =>
      current.includes(id) ? current.filter((itemId) => itemId !== id) : [...current, id],
    );
    setSubmitted(false);
  };

  const resetBuilder = () => {
    setGuestCount(55);
    setEventType(eventTypes[0]?.label ?? "Wedding");
    setServiceStyle(serviceStyles[0]?.label ?? "Buffet");
    setActiveCategory("All");
    setSelectedItems(defaultSelected);
    setName("");
    setEmail("");
    setNotes("");
    setSubmitted(false);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="space-y-6">
        <section className="rounded-[28px] border border-zinc-800 bg-zinc-950 p-6 shadow-2xl shadow-black/30 md:p-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-zinc-400">
                {usingLiveData ? "Live Menu Builder" : "Demo Builder"}
              </p>
              <h2 className="mt-2 text-3xl text-white">Plan Your Event Menu</h2>
            </div>
            <button
              type="button"
              onClick={resetBuilder}
              className="rounded-full border border-zinc-700 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-zinc-900"
            >
              Reset
            </button>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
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

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-zinc-200">Event Type</span>
              <select
                value={eventType}
                onChange={(event) => {
                  setEventType(event.target.value);
                  setSubmitted(false);
                }}
                className="w-full rounded-xl border border-zinc-700 bg-black px-4 py-3 text-white outline-none"
              >
                {eventTypes.map((et) => (
                  <option key={et.label}>{et.label}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-zinc-200">Service Style</span>
              <select
                value={serviceStyle}
                onChange={(event) => {
                  setServiceStyle(event.target.value);
                  setSubmitted(false);
                }}
                className="w-full rounded-xl border border-zinc-700 bg-black px-4 py-3 text-white outline-none"
              >
                {serviceStyles.map((ss) => (
                  <option key={ss.id}>{ss.label}</option>
                ))}
              </select>
            </label>
          </div>
        </section>

        <section className="rounded-[28px] border border-zinc-800 bg-zinc-950 p-6 shadow-2xl shadow-black/30 md:p-8">
          <p className="text-xs uppercase tracking-[0.2em] text-zinc-400">Select Dishes</p>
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

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {filteredItems.map((item) => {
              const isSelected = selectedItems.includes(item.id);

              return (
                <article key={item.id} className="rounded-2xl border border-zinc-800 bg-black p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-xl text-white">{item.name}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-zinc-300">{item.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-white">{currency.format(item.pricePerPerson)}</p>
                      <p className="text-xs text-zinc-400">per person</p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                      <span key={tag} className="rounded-full border border-zinc-700 px-2.5 py-1 text-[11px] uppercase tracking-[0.14em] text-zinc-300">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    className={`mt-4 inline-flex rounded-full px-4 py-2 text-sm font-semibold transition ${
                      isSelected ? "bg-white text-black" : "border border-zinc-700 text-white hover:bg-zinc-900"
                    }`}
                  >
                    {isSelected ? "Added to Menu" : "Add to Menu"}
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      </div>

      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-[28px] border border-zinc-800 bg-white p-6 text-black shadow-2xl shadow-black/30 md:p-8">
          <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Live Estimate</p>
          <h2 className="mt-2 text-3xl">Custom Menu Builder</h2>

          <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-zinc-100 p-4 text-sm">
            <div>
              <p className="text-zinc-500">Guests</p>
              <p className="mt-1 font-semibold">{Math.max(guestCount || 0, 1)}</p>
            </div>
            <div>
              <p className="text-zinc-500">Service</p>
              <p className="mt-1 font-semibold">{serviceStyle}</p>
            </div>
            <div>
              <p className="text-zinc-500">Per Person</p>
              <p className="mt-1 font-semibold">{currency.format(totalPerPerson)}</p>
            </div>
            <div>
              <p className="text-zinc-500">Estimated Total</p>
              <p className="mt-1 font-semibold">{currency.format(estimatedTotal)}</p>
            </div>
          </div>

          <div className="mt-5">
            <h3 className="text-lg font-semibold">Selected Dishes</h3>
            {selectedMenuItems.length ? (
              <ul className="mt-3 space-y-2">
                {selectedMenuItems.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 rounded-xl bg-zinc-100 px-3 py-2 text-sm">
                    <span>{item.name}</span>
                    <span className="font-medium">{currency.format(item.pricePerPerson)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-zinc-600">Select dishes from the left to start building your menu.</p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
                placeholder="Dietary needs, venue notes, preferred dishes, timing..."
                className="w-full rounded-xl border border-zinc-300 px-4 py-3 outline-none"
              />
            </div>

            <button type="submit" className="w-full rounded-full bg-black px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90">
              Submit Draft Menu
            </button>
          </form>

          <p className="mt-3 text-xs leading-relaxed text-zinc-500">
            {usingLiveData
              ? "This preview shows your live menu. Submitting will open a quote inquiry with Cater Cart."
              : "Demo mode only: this preview does not send anything yet. It shows how the interactive builder can behave once connected to your live Google Sheet menu."}
          </p>

          {submitted ? (
            <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <p className="font-semibold">Draft menu ready to send.</p>
              <p className="mt-1">
                When the backend is connected, this will send {name || "your"} custom menu for{" "}
                {Math.max(guestCount || 0, 1)} guests to the Cater Cart owner.
              </p>
            </div>
          ) : null}
        </div>
      </aside>
    </div>
  );
}
