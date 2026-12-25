import { CHALET_FAQS } from "@/lib/stayFaqs";
import { ALL_DESTINATION_SLUGS, ALLOWED_RESORT_SLUGS, MIN_APARTMENT_WEEKLY_PRICE_EUR, MIN_WEEKLY_PRICE_EUR, parseWeeklyPrice } from "./catalogFilters";
import type { StayProperty } from "./types";

const BASE = "https://cimalpes.com";

/** Chalet listing pages: approved resorts only (apartments use ALL_DESTINATION_SLUGS). */
const DESTINATIONS = [...ALLOWED_RESORT_SLUGS];

const WINTER_SERVICES = [
  "Daily housekeeping",
  "Private concierge service",
  "Mid-stay clean",
  "Linen & towels",
  "In-resort shuttle service",
  "Firewood delivery",
  "Welcome basket",
  "Chalet management",
  "Bath products",
];

function decodeHtml(text: string): string {
  return text
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&([a-z]+);/gi, " ")
    .trim();
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function slugFromHref(href: string): string {
  const parts = href.replace(/\/$/, "").split("/").filter(Boolean);
  const last = parts[parts.length - 1] || "";
  if (last === "chalets" || last === "appartements") return "";
  return last;
}

function parseNumber(text: string, pattern: RegExp): number {
  const m = text.match(pattern);
  return m ? Number(m[1].replace(/\s/g, "")) : 0;
}

function parsePrice(html: string): string {
  const cleaned = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const m = cleaned.match(/(\d[\d\s]*)\s*€/);
  if (!m) return "Price on request";
  const amount = Number(m[1].replace(/\s/g, ""));
  return `From €${amount.toLocaleString("en-US")} / week`;
}

function absoluteImage(src: string): string {
  if (!src) return "/assets/stay-chalet-2.webp";
  if (src.startsWith("http")) return src;
  return `${BASE}${src.startsWith("/") ? src : `/${src}`}`;
}

function detectCategory(href: string, title: string, fallback: "chalets" | "apartments"): "chalets" | "apartments" {
  const h = href.toLowerCase();
  const t = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

  // Product URL is authoritative (listing pages mix both types).
  if (/appartement|apartment|\/appart\b/.test(h)) return "apartments";
  if (/\/chalet-|\/chalet\/|chalet-[a-z0-9]/.test(h)) return "chalets";

  if (/^(appartement|apartment|residence|studio|penthouse|duplex)\b/.test(t)) {
    return "apartments";
  }
  if (/^chalet\b/.test(t)) return "chalets";

  return fallback;
}

function parseProductBlock(
  block: string,
  fallbackCategory: "chalets" | "apartments",
): StayProperty | null {
  // Prefer the property deep-link over any listing/index href in the card.
  const hrefMatch =
    block.match(/href="(\/fr\/location-[^"]+\/(?:chalet|appartement)[^"]*)"/i) ||
    block.match(/href="(\/fr\/location[^"]+)"/i);
  const titleMatch = block.match(/class="titleproduct"[^>]*>\s*([^<]+)/);
  const locationMatch = block.match(/class="lieuproduct"[^>]*>\s*([^<]+)/);
  const detailMatch = block.match(/class="detailproduct"[^>]*>\s*([\s\S]*?)<\/p>/);
  const priceMatch = block.match(/class="prixproduct"[^>]*>([\s\S]*?)<\/p>/);
  const imgMatch = block.match(/<img[^>]+src="([^"]+)"[^>]+alt="([^"]*)"/);

  if (!hrefMatch || !titleMatch) return null;
  // Listing pages also show properties for sale ("1 490 000 €") — keep weekly rentals only.
  if (!priceMatch || !/semaine|week/i.test(priceMatch[1])) return null;

  const href = hrefMatch[1];
  const pathSlug = slugFromHref(href);
  const title = decodeHtml(titleMatch[1].trim());
  if (!title || !pathSlug) return null;
  const category = detectCategory(href, title, fallbackCategory);

  const locationRaw = decodeHtml((locationMatch?.[1] || "").trim());
  const location = locationRaw.includes("France")
    ? locationRaw
    : `${locationRaw.replace(/\s*\(\d+\)\s*$/, "").trim()}, France`;

  const detail = detailMatch?.[1] || "";
  const guests = parseNumber(detail, /(\d+)\s*voyageurs/i) || 8;
  const bedrooms = parseNumber(detail, /(\d+)\s*chambres/i) || Math.max(1, Math.ceil(guests / 2));
  const size = parseNumber(detail, /(\d+)\s*m/i);
  const price = priceMatch ? parsePrice(priceMatch[1]) : "Price on request";
  const image = absoluteImage(imgMatch?.[1] || "");
  const slug = slugify(title);

  const idMatch = block.match(/data-bien-id="(\d+)"/);
  const externalId = idMatch?.[1];

  return {
    slug,
    title,
    location,
    price,
    guests,
    bedrooms,
    bathrooms: Math.max(1, Math.ceil(bedrooms / 2)),
    size,
    image,
    overview: `${title} in ${location}.`,
    gallery: [image],
    keyFeatures: category === "apartments"
      ? ["Ski locker", "Concierge service", "Parking space"]
      : ["Wood fireplace", "Ski room", "Mountain views", "Parking space"],
    servicesIncluded: WINTER_SERVICES,
    availability: [{ range: "On request", price, status: "Available" }],
    faqs: CHALET_FAQS,
    locationLine: location,
    mapLabel: locationRaw.split("-")[0]?.trim() || location,
    source: "cimalpes",
    externalId,
    category,
    cimalpesUrl: `${BASE}${href}`,
  };
}

function parseListingHtml(html: string, fallbackCategory: "chalets" | "apartments"): StayProperty[] {
  const blocks = html.split(/<div class="product"/).slice(1);
  const out: StayProperty[] = [];

  for (const chunk of blocks) {
    const block = `<div class="product"${chunk}`;
    const property = parseProductBlock(block, fallbackCategory);
    if (property) out.push(property);
  }

  return out;
}

async function fetchListing(path: string): Promise<string> {
  const response = await fetch(`${BASE}${path}`, {
    next: { revalidate: 3600 },
    headers: {
      Accept: "text/html",
      "User-Agent": "EVEN-Website/1.0",
    },
  });
  if (!response.ok) return "";
  return response.text();
}

/**
 * Cimalpes search, sorted by price (high to low), paged until prices drop below the minimum.
 * Resort listing pages only surface ~24 properties each, so most premium ones are only found here.
 */
async function fetchPremiumFromSearch(type: "chalet" | "appartement", category: "chalets" | "apartments") {
  const out: StayProperty[] = [];
  for (let page = 1; page <= 20; page++) {
    const html = await fetchListing(
      `/fr/recherche-location/?tri=${encodeURIComponent("Prix décroissant")}&nbrVoyageurs=0&type_bien[]=${type}&page_nb=${page}`,
    );
    const items = parseListingHtml(html, category);
    if (!items.length) break;
    for (const item of items) {
      if (parseWeeklyPrice(item.price) === null) item.premiumOnRequest = true;
      out.push(item);
    }
    const prices = items.map((i) => parseWeeklyPrice(i.price)).filter((n): n is number => n !== null);
    const min = category === "apartments" ? MIN_APARTMENT_WEEKLY_PRICE_EUR : MIN_WEEKLY_PRICE_EUR;
    if (prices.length && Math.min(...prices) < min) break;
  }
  return out;
}

/**
 * Partner listings we always show, read from their own pages. They're "Price on request", so the
 * listing scrape (weekly prices only) never finds them. EVEN also deals with these owners directly.
 */
export const DIRECT_LISTINGS: { path: string; category: "chalets" | "apartments" }[] = [
  { path: "/en/rental-courchevel/appartement-penthouse-n3/", category: "apartments" },
  { path: "/en/rental-courchevel/appartement-the-suite/", category: "apartments" },
  { path: "/en/rental-courchevel/appartement-the-residence/", category: "apartments" },
];

async function fetchDirectListing(entry: (typeof DIRECT_LISTINGS)[number]): Promise<StayProperty | null> {
  const html = await fetchListing(entry.path);
  const heading = html.match(/<h1[^>]*>\s*([^<]+?)\s*(?:<|$)/)?.[1] ?? "";
  const name = decodeHtml(heading.replace(/\s+-\s+Rental in .*$/i, "")).replace(/^Apartment\b/i, "Appartement");
  if (!name) return null;
  const slug = slugFromHref(entry.path);
  const town = decodeHtml(html.match(/<div id="title-map">[\s\S]*?<p class="line">([\s\S]*?)<\/p>/)?.[1] ?? "");
  const location = `${town || "Courchevel"}, France`;
  const guests = Number(html.match(/(\d+)\s*Guests/i)?.[1]) || 2;
  const bedrooms = Number(html.match(/(\d+)\s*Bedrooms?/i)?.[1]) || Math.max(1, Math.ceil(guests / 2));
  const bathrooms = Number(html.match(/(\d+)\s*Bathrooms?/i)?.[1]) || Math.max(1, Math.ceil(bedrooms / 2));
  const photo = html.match(/\/cache\/photos\/\d+\/((?:photos_)?bien_[^"'>\s]+?\.(?:webp|jpg|jpeg|png))/i)?.[1];
  const image = photo ? `${BASE}/cache/photos/837/${photo}` : "";
  return {
    slug,
    title: name,
    location,
    price: "Price on request",
    guests,
    bedrooms,
    bathrooms,
    size: 0,
    image,
    overview: `${name} in ${location}.`,
    gallery: image ? [image] : [],
    keyFeatures: ["Ski locker", "Concierge service", "Parking space"],
    servicesIncluded: WINTER_SERVICES,
    availability: [{ range: "On request", price: "Price on request", status: "Available" }],
    faqs: CHALET_FAQS,
    locationLine: location,
    mapLabel: town.split(" - ")[0] || "Courchevel",
    source: "cimalpes",
    externalId: html.match(/name="id_bien" value="(\d+)"/)?.[1],
    category: entry.category,
    cimalpesUrl: `${BASE}${entry.path}`,
    alwaysListed: true,
  };
}

export async function fetchCimalpesPublicCatalog(): Promise<{
  chalets: StayProperty[];
  apartments: StayProperty[];
  fetchedAt: string;
}> {
  const basePaths = [
    ...DESTINATIONS.map((d) => ({ category: "chalets" as const, path: `/fr/location-${d}/chalets/` })),
    ...ALL_DESTINATION_SLUGS.map((d) => ({ category: "apartments" as const, path: `/fr/location-${d}/appartements/` })),
  ];

  const basePages = await Promise.all(
    basePaths.map(async (p) => ({ ...p, html: await fetchListing(p.path) })),
  );

  // Each index page only shows ~24 properties (cheapest first). The sub-listings it links
  // to (chalets-12-personnes, chalets-piscine, …) surface the premium properties.
  const seen = new Set(basePaths.map((p) => p.path));
  const subPaths: { category: "chalets" | "apartments"; path: string }[] = [];
  for (const page of basePages) {
    const [, , resort, kind] = page.path.split("/");
    const pattern = new RegExp(`href="(?:${BASE})?(/fr/${resort}/${kind}-[a-z0-9-]+/)"`, "g");
    for (const m of page.html.matchAll(pattern)) {
      if (seen.has(m[1])) continue;
      seen.add(m[1]);
      subPaths.push({ category: page.category, path: m[1] });
    }
  }

  const subPages = await Promise.all(
    subPaths.map(async (p) => ({ ...p, html: await fetchListing(p.path) })),
  );
  const pages = [...basePages, ...subPages];
  const [premiumChalets, premiumApartments] = await Promise.all([
    fetchPremiumFromSearch("chalet", "chalets"),
    fetchPremiumFromSearch("appartement", "apartments"),
  ]);

  const chaletMap = new Map<string, StayProperty>();
  const apartmentMap = new Map<string, StayProperty>();

  for (const page of pages) {
    const items = parseListingHtml(page.html, page.category);
    for (const item of items) {
      const key = item.externalId || item.slug;
      if (item.category === "apartments") {
        chaletMap.delete(key);
        if (!apartmentMap.has(key)) apartmentMap.set(key, item);
      } else {
        apartmentMap.delete(key);
        if (!chaletMap.has(key)) chaletMap.set(key, item);
      }
    }
  }

  for (const item of [...premiumChalets, ...premiumApartments]) {
    const key = item.externalId || item.slug;
    const map = item.category === "apartments" ? apartmentMap : chaletMap;
    const existing = map.get(key);
    if (!existing) map.set(key, item);
    else if (item.premiumOnRequest) existing.premiumOnRequest = true;
  }

  const direct = (await Promise.all(DIRECT_LISTINGS.map(fetchDirectListing))).filter((p): p is StayProperty => !!p);
  for (const item of direct) {
    const map = item.category === "apartments" ? apartmentMap : chaletMap;
    const key = item.externalId || item.slug;
    const existing = map.get(key);
    if (existing) existing.alwaysListed = true;
    else map.set(key, item);
  }

  return {
    chalets: [...chaletMap.values()],
    apartments: [...apartmentMap.values()],
    fetchedAt: new Date().toISOString(),
  };
}
