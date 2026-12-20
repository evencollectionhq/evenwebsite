import type { StayProperty } from "./types";

/** Resorts shown on the winter stay catalogue (API-sourced properties only). */
export const ALLOWED_RESORT_SLUGS = [
  "courchevel",
  "meribel",
  "val-d-isere",
  "megeve",
] as const;

/** Apartments are listed from every Cimalpes destination, from €20k / week. */
export const ALL_DESTINATION_SLUGS = [
  "courchevel", "meribel", "megeve", "val-d-isere", "les-2-alpes", "chamonix", "tignes",
  "val-thorens", "les-menuires", "morzine", "la-rosiere", "les-arcs", "serre-chevalier",
  "les-saisies", "alpe-d-huez", "saint-martin-de-belleville", "crest-voland", "saint-gervais-mont-blanc",
] as const;

/** Chalets: the four resorts above, from €20k / week. Apartments: every destination, from €20k / week. */
export const MIN_WEEKLY_PRICE_EUR = 20000;

/** Partner properties we don't list, by page slug. Bump the cache key in client.ts when editing. */
const HIDDEN_SLUGS = new Set(["chalet-pow-pow"]);

function isHidden(property: StayProperty): boolean {
  return HIDDEN_SLUGS.has(property.slug);
}

export function parseWeeklyPrice(price: string): number | null {
  const match = String(price || "")
    .replace(/\u20ac/gi, "€")
    .match(/(\d[\d\s.,]*)/);
  if (!match) return null;
  const amount = parseInt(match[1].replace(/[\s.,]/g, ""), 10);
  return Number.isFinite(amount) ? amount : null;
}

function normalizeResortText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’`]/g, "'");
}

/** Listed weekly price of €20k+ ("price on request" listings are excluded). */
export function meetsMinPrice(property: StayProperty): boolean {
  const weeklyPrice = parseWeeklyPrice(property.price);
  return weeklyPrice !== null && weeklyPrice >= MIN_WEEKLY_PRICE_EUR;
}

export function matchesAllowedResort(location: string, title = ""): boolean {
  const text = normalizeResortText(`${location} ${title}`);
  return (
    text.includes("courchevel") ||
    text.includes("meribel") ||
    /val\s*d'?isere/.test(text) ||
    text.includes("megeve")
  );
}

export function isEligibleApiStay(property: StayProperty): boolean {
  if (!matchesAllowedResort(property.location, property.title)) return false;
  return meetsMinPrice(property);
}

export function filterEligibleStays(properties: StayProperty[]): StayProperty[] {
  return properties.filter((p) => !isHidden(p) && isEligibleApiStay(p));
}

/** Apartments: any destination, weekly price at or above MIN_WEEKLY_PRICE_EUR. */
export function filterEligibleApartments(properties: StayProperty[]): StayProperty[] {
  return properties.filter((p) => !isHidden(p) && meetsMinPrice(p));
}
