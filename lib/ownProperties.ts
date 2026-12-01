import { CHALET_FAQS, VILLA_FAQS } from "@/lib/stayFaqs";
// Our own properties: details in Supabase (`villas` table), images on Cloudinary.
// Read with the public anon key; writes go through the admin routes with the service role.
import type { StayProperty } from "@/lib/cimalpes/types";
import { cldResize, usableImageUrls } from "@/lib/cloudinary";

export const OWN_PROPERTIES_TAG = "own-properties";

export type Season = "winter" | "summer";
export type Category = "chalets" | "apartments" | "villas";

/** Row shape of public.villas (category/published added by the 2026-10-09 migration). */
export type VillaRow = {
  id: string;
  slug: string;
  name: string;
  location: string;
  guests: number;
  bedrooms: number;
  price_from: number | string;
  description: string;
  about: string | null;
  features: string[] | null;
  services: string[] | null;
  images: string[] | null;
  season: Season;
  category?: Category | null;
  published?: boolean | null;
  show_on_homepage: boolean;
  homepage_order: number;
  created_at: string;
  updated_at: string;
};

const PLACEHOLDER: Record<Category, string> = {
  chalets: "/assets/stay-chalet-2.webp",
  apartments: "/assets/stay-apartment-1.webp",
  villas: "/assets/stay-villa-summer-1.webp",
};

const SERVICES: Record<Season, string[]> = {
  winter: ["Daily housekeeping", "Private concierge service", "Linen & towels", "Welcome basket", "In-resort shuttle service"],
  summer: ["Daily housekeeping", "Private concierge service", "Linen & towels", "Welcome basket", "Pool maintenance"],
};

export function categoryOf(row: Pick<VillaRow, "category" | "season" | "name">): Category {
  if (row.category === "chalets" || row.category === "apartments" || row.category === "villas") return row.category;
  if (row.season === "summer") return "villas";
  return /appartement|apartment|penthouse|studio/i.test(row.name) ? "apartments" : "chalets";
}

function formatPrice(value: number | string): string {
  const n = Number(value) || 0;
  return n > 0 ? `From €${n.toLocaleString("en-US")} / week` : "Price on request";
}

export function rowToProperty(row: VillaRow): StayProperty & { season: Season } {
  const category = categoryOf(row);
  // Villa photos were removed from Cloudinary — skip dead URLs and use local placeholders.
  const images = usableImageUrls(row.images).map((u) => cldResize(u, 1600));
  const gallery = images.length ? images : [PLACEHOLDER[category]];
  const location = row.location?.trim() || "";
  const country = /france|switzerland|italy|spain|greece|monaco/i.test(location) ? "" : ", France";
  const bedrooms = Number(row.bedrooms) || 0;
  return {
    slug: row.slug,
    title: row.name,
    location: location ? `${location}${country}` : "",
    price: formatPrice(row.price_from),
    guests: Number(row.guests) || 0,
    bedrooms,
    bathrooms: Math.max(1, Math.ceil(bedrooms / 2)),
    size: 0,
    image: images.length ? cldResize(images[0], 900) : PLACEHOLDER[category],
    overview: [row.description, row.about].filter(Boolean).join("\n\n"),
    gallery,
    keyFeatures: row.features || [],
    servicesIncluded: row.services?.length ? row.services : SERVICES[row.season] || SERVICES.winter,
    availability: [],
    faqs: category === "villas" ? VILLA_FAQS : CHALET_FAQS,
    locationLine: location ? `${location}${country}` : "",
    mapLabel: location.split(/[-,]/)[0]?.trim() || location,
    source: "even",
    externalId: undefined,
    category,
    season: row.season,
  };
}

export type OwnPropertiesResult = { properties: (StayProperty & { season: Season })[]; error?: string };

/** Published own properties. Never throws: on failure the site keeps showing API properties. */
export async function getOwnProperties(): Promise<OwnPropertiesResult> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return { properties: [], error: "Supabase is not configured" };
  try {
    const res = await fetch(`${url}/rest/v1/villas?select=*&order=homepage_order.asc,created_at.asc`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      next: { revalidate: 300, tags: [OWN_PROPERTIES_TAG] },
    });
    if (!res.ok) throw new Error(`Supabase ${res.status}`);
    const rows = (await res.json()) as VillaRow[];
    return { properties: rows.filter((r) => r.published !== false && r.slug && r.name).map(rowToProperty) };
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    console.error("[own-properties] falling back to API-only listings:", error);
    return { properties: [], error };
  }
}

const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

/**
 * Own properties first, then API properties that don't duplicate one of ours
 * (same slug or same name). API items are passed through untouched.
 */
export function mergeWithApi<T extends StayProperty>(own: StayProperty[], api: T[]): (T | StayProperty)[] {
  const slugs = new Set(own.map((p) => p.slug));
  const names = new Set(own.map((p) => norm(p.title)));
  const seen = new Set<string>();
  const out: (T | StayProperty)[] = [...own];
  for (const p of api) {
    const key = p.externalId || p.slug;
    if (slugs.has(p.slug) || names.has(norm(p.title)) || seen.has(key)) continue;
    seen.add(key);
    out.push(p);
  }
  return out;
}
