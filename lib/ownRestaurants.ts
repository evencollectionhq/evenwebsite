// Restaurants: details in Supabase (`restaurants`), photos on Cloudinary.
// Falls back to the bundled Business Inventory when the table is empty or missing.
import { EXPERIENCES, RESTAURANT_FAQ } from "@/lib/catalog";
import { cldResize } from "@/lib/cloudinary";

export const OWN_RESTAURANTS_TAG = "own-restaurants";

export type RestaurantSeason = "winter" | "summer";

type RestaurantRow = {
  id: string;
  slug: string;
  title: string;
  season: RestaurantSeason;
  region: string;
  location: string;
  location_line: string;
  cuisine: string;
  opening_times: string[] | null;
  features: string[] | null;
  overview: string;
  image: string;
  gallery: string[] | null;
  sort_order: number;
  published: boolean;
};

/** Shape the catalogue and the restaurant pages expect (same as EXPERIENCES[season].restaurants). */
export type RestaurantItem = {
  slug: string;
  kind: "restaurants";
  season: RestaurantSeason;
  title: string;
  region: string;
  /** General location used by the filters and listing cards ("Saint-Tropez"). */
  location: string;
  /** Exact place shown on the restaurant page ("Pampelonne Beach, Ramatuelle, Saint-Tropez"). */
  locationLine: string;
  cuisine: string;
  openingTimes: string[];
  features: string[];
  overview: string;
  offers: string[];
  image: string;
  gallery: string[];
  faqs: { q: string; a: string }[];
};

export type RestaurantsBySeason = Record<RestaurantSeason, RestaurantItem[]>;

const resize = (src: string, width: number) => (src.includes("res.cloudinary.com") ? cldResize(src, width) : src);

function rowToItem(row: RestaurantRow): RestaurantItem {
  const gallery = (row.gallery || []).map((g) => resize(g, 1400));
  const image = resize(row.image || gallery[0] || "", 900);
  const features = row.features || [];
  const openingTimes = row.opening_times || [];
  // "Highlights" on the restaurant page: every filter value (features, then opening times).
  const offers = [...new Set([...features, ...openingTimes].map((s) => s.trim()).filter(Boolean))];
  return {
    slug: row.slug,
    kind: "restaurants",
    season: row.season,
    title: row.title,
    region: row.region || "",
    location: row.location || "",
    locationLine: row.location_line || row.location || "",
    cuisine: row.cuisine || "",
    openingTimes,
    features,
    overview: row.overview || "",
    offers,
    image,
    gallery: gallery.length ? gallery : [image],
    faqs: RESTAURANT_FAQ,
  };
}

function fromInventory(): RestaurantsBySeason {
  return {
    winter: EXPERIENCES.winter.restaurants as unknown as RestaurantItem[],
    summer: EXPERIENCES.summer.restaurants as unknown as RestaurantItem[],
  };
}

/** Published restaurants grouped by season. Never throws. */
export async function getRestaurantsBySeason(): Promise<RestaurantsBySeason> {
  const fallback = fromInventory();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return fallback;

  try {
    const res = await fetch(`${url}/rest/v1/restaurants?select=*&published=eq.true&order=sort_order.asc,id.asc&limit=1000`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      next: { revalidate: 3600, tags: [OWN_RESTAURANTS_TAG] },
    });
    if (!res.ok) return fallback;
    const rows = (await res.json()) as RestaurantRow[];
    if (!Array.isArray(rows) || rows.length === 0) return fallback;

    const out: RestaurantsBySeason = { winter: [], summer: [] };
    for (const row of rows) {
      if (row.season === "winter" || row.season === "summer") out[row.season].push(rowToItem(row));
    }
    return {
      winter: out.winter.length ? out.winter : fallback.winter,
      summer: out.summer.length ? out.summer : fallback.summer,
    };
  } catch {
    return fallback;
  }
}
