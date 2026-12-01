// Hotels: details in Supabase (`hotels`), images on Cloudinary.
// Falls back to local Business Inventory when the table is empty / missing.
import { INVENTORY } from "@/lib/inventory";
import { cldResize } from "@/lib/cloudinary";
import { withTownLocation } from "@/lib/townName";

export const OWN_HOTELS_TAG = "own-hotels";

export type HotelSeason = "winter" | "summer";

export type HotelRow = {
  id: string;
  slug: string;
  title: string;
  season: HotelSeason;
  region: string;
  location: string;
  location_line: string;
  location_blurb: string;
  category: string;
  features: string[] | null;
  price: number | null;
  price_unit: string;
  overview: string;
  highlights: string[] | null;
  key_features: string[] | null;
  gallery: Record<string, unknown> | null;
  suites: unknown[] | null;
  dining: unknown[] | null;
  spa: Record<string, unknown> | null;
  coming_soon: boolean;
  sort_order: number;
  published: boolean;
};

/** Shape expected by the DS / catalog (`HOTELS`). */
export type HotelCatalogItem = {
  slug: string;
  title: string;
  season: HotelSeason;
  region: string;
  location: string;
  locationLine: string;
  locationBlurb: string;
  category: string;
  features: string[];
  price: number | null;
  priceUnit: string;
  overview: string;
  highlights: string[];
  keyFeatures: string[];
  gallery: Record<string, unknown>;
  suites: unknown[];
  dining: unknown[];
  spa: Record<string, unknown>;
  comingSoon: boolean;
};

export type HotelsBySeason = Record<HotelSeason, HotelCatalogItem[]>;

function resizeDeep(value: unknown): unknown {
  if (typeof value === "string" && value.includes("res.cloudinary.com")) {
    return cldResize(value, 1400);
  }
  if (Array.isArray(value)) return value.map(resizeDeep);
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = resizeDeep(v);
    return out;
  }
  return value;
}

function rowToHotel(row: HotelRow): HotelCatalogItem {
  const gallery = (resizeDeep(row.gallery || {}) as Record<string, unknown>) || {};
  const suites = (resizeDeep(row.suites || []) as unknown[]) || [];
  return {
    slug: row.slug,
    title: row.title,
    season: row.season,
    region: row.region || "",
    location: row.location || "",
    locationLine: row.location_line || row.location || "",
    locationBlurb: row.location_blurb || "",
    category: row.category || "",
    features: row.features || [],
    price: row.price == null ? null : Number(row.price),
    priceUnit: row.price_unit || "night",
    overview: row.overview || "",
    highlights: row.highlights || [],
    keyFeatures: row.key_features || row.features || [],
    gallery,
    suites,
    dining: (row.dining as unknown[]) || [],
    spa: (row.spa as Record<string, unknown>) || {},
    comingSoon: Boolean(row.coming_soon),
  };
}

function fromInventory(): HotelsBySeason {
  return {
    winter: [...(INVENTORY.hotels.winter as unknown as HotelCatalogItem[])],
    summer: [...(INVENTORY.hotels.summer as unknown as HotelCatalogItem[])],
  };
}

/** Published hotels grouped like catalog HOTELS. Never throws. */
export async function getHotelsBySeason(): Promise<HotelsBySeason> {
  const hotels = await loadHotelsBySeason();
  // `location` is the general filter location; `locationLine` keeps the exact place for the hotel page.
  const present = (h: HotelCatalogItem) => ({ ...withTownLocation(h), locationLine: h.locationLine || h.location });
  return {
    winter: hotels.winter.map(present),
    summer: hotels.summer.map(present),
  };
}

async function loadHotelsBySeason(): Promise<HotelsBySeason> {
  const fallback = fromInventory();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return fallback;

  try {
    const res = await fetch(
      `${url}/rest/v1/hotels?select=*&published=eq.true&order=sort_order.asc`,
      {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        next: { revalidate: 3600, tags: [OWN_HOTELS_TAG] },
      },
    );
    if (!res.ok) return fallback;
    const rows = (await res.json()) as HotelRow[];
    if (!Array.isArray(rows) || rows.length === 0) return fallback;

    const out: HotelsBySeason = { winter: [], summer: [] };
    for (const row of rows) {
      if (row.season !== "winter" && row.season !== "summer") continue;
      out[row.season].push(rowToHotel(row));
    }
    if (!out.winter.length && !out.summer.length) return fallback;
    return out;
  } catch {
    return fallback;
  }
}
