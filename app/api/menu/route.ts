import { NextResponse } from "next/server";

const SHEET_ID = "1hMFzKkWic7U__ZJlN5WKC2F3VxQnWqs9pHVib2rulJ4";
const BASE = `https://opensheet.elk.sh/${SHEET_ID}`;

export type MenuItem = {
  id: string;
  name: string;
  category: string;
  description: string;
  pricePerPerson: number;
  tags: string[];
};

export type ServiceStyle = {
  id: string;
  label: string;
  priceModifier: number;
  modifierType: "flat" | "per_person";
};

export type EventType = {
  label: string;
};

export type MenuData = {
  menuItems: MenuItem[];
  serviceStyles: ServiceStyle[];
  eventTypes: EventType[];
};

type RawMenuItem = {
  id: string;
  name: string;
  category: string;
  description: string;
  price_per_person: string;
  tags: string;
  active: string;
};

type RawServiceStyle = {
  label: string;
  price_modifier: string;
  modifier_type: string;
  active: string;
};

type RawEventType = {
  label: string;
  active: string;
};

async function fetchSheet<T>(tab: string): Promise<T[]> {
  const res = await fetch(`${BASE}/${tab}`, {
    next: { revalidate: 300 },
  });
  if (!res.ok) throw new Error(`Failed to fetch ${tab}: ${res.status}`);
  return res.json() as Promise<T[]>;
}

export async function GET() {
  try {
    const [rawItems, rawStyles, rawEvents] = await Promise.all([
      fetchSheet<RawMenuItem>("menu_items"),
      fetchSheet<RawServiceStyle>("service_styles"),
      fetchSheet<RawEventType>("event_types"),
    ]);

    const menuItems: MenuItem[] = rawItems
      .filter((row) => row.active === "TRUE" && row.id && row.name)
      .map((row) => ({
        id: row.id,
        name: row.name,
        category: row.category,
        description: row.description,
        pricePerPerson: Number(row.price_per_person) || 0,
        tags: row.tags
          ? row.tags.split(",").map((t) => t.trim()).filter(Boolean)
          : [],
      }));

    const serviceStyles: ServiceStyle[] = rawStyles
      .filter((row) => row.active === "TRUE" && row.label)
      .map((row, i) => ({
        id: `style-${i}`,
        label: row.label,
        priceModifier: Number(row.price_modifier) || 0,
        modifierType: row.modifier_type === "per_person" ? "per_person" : "flat",
      }));

    const eventTypes: EventType[] = rawEvents
      .filter((row) => row.active === "TRUE" && row.label)
      .map((row) => ({ label: row.label }));

    return NextResponse.json({ menuItems, serviceStyles, eventTypes } satisfies MenuData);
  } catch (err) {
    console.error("[/api/menu]", err);
    return NextResponse.json(
      { menuItems: [], serviceStyles: [], eventTypes: [] } satisfies MenuData,
      { status: 200 },
    );
  }
}
