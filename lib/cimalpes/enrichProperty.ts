import { unstable_cache } from "next/cache";
import type { StayProperty } from "./types";

const BASE = "https://cimalpes.com";

const NAMED: Record<string, string> = {
  nbsp: " ", amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", rsquo: "’", lsquo: "‘",
  rdquo: "”", ldquo: "“", hellip: "…", ndash: "–", mdash: "—", laquo: "«",
  raquo: "»", euro: "€", deg: "°", sup2: "²", sup3: "³", oelig: "œ",
  OElig: "Œ", aelig: "æ", szlig: "ß", middot: "·", bull: "•", times: "×",
};
const ACCENTS: Record<string, string> = { acute: "\u0301", grave: "\u0300", circ: "\u0302", uml: "\u0308", cedil: "\u0327", tilde: "\u0303", ring: "\u030A" };

function decodeEntity(name: string): string | null {
  if (name in NAMED) return NAMED[name];
  const m = name.match(/^([a-zA-Z])(acute|grave|circ|uml|cedil|tilde|ring)$/);
  return m ? (m[1] + ACCENTS[m[2]]).normalize("NFC") : null;
}

/** Decodes named + numeric entities; repeats so double-encoded feed text (&amp;ecirc;) resolves. */
function decodeHtml(text: string): string {
  let out = text;
  for (let i = 0; i < 3 && /&[#a-z0-9]+;/i.test(out); i++) {
    out = out
      .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
      .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
      .replace(/&([a-z][a-z0-9]*);/gi, (m, name) => decodeEntity(name) ?? m);
  }
  return out.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

/** Size the partner pages use. Their 2000px files take 3-12 s each, past the image optimizer's 7 s limit. */
const PHOTO_WIDTH = 837;

/**
 * Photos in the order the page shows them. Files are "bien_<id>_<name>" since the partner's
 * late-2026 redesign ("photos_bien_<id>_<name>" before that).
 */
export function extractGallery(html: string): string[] {
  const files = [...html.matchAll(/\/cache\/photos\/\d+\/((?:photos_)?bien_[^"'>\s]+?\.(?:webp|jpg|jpeg|png))/gi)]
    .map((m) => m[1])
    // Skip floor plans
    .filter((file) => !/_etage_|_plan\./i.test(file));
  return [...new Set(files)].map((file) => `${BASE}/cache/photos/${PHOTO_WIDTH}/${file}`);
}

/** Short intro plus the paragraphs of the "Read more" popup. */
function extractOverview(html: string): string {
  const intro = html.match(/<p id="truncate-description-bien">([\s\S]*?)<\/p>/)?.[1] ?? "";
  const popup = html.match(/<div class="modpopup[^"]*" id="description-bien">[\s\S]*?<div class="rows col1x">([\s\S]*?)<\/div>/)?.[1] ?? "";
  return [intro, ...[...popup.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => m[1])]
    .map(decodeHtml)
    .filter(Boolean)
    .join("\n\n");
}

/** Equipment popup, minus the groups that aren't selling points (towel dryers, pet rules, cots). */
function extractFeatures(html: string): string[] {
  const start = html.indexOf('<div id="modal-equipements"');
  if (start < 0) return [];
  const out: string[] = [];
  for (const group of html.slice(start).split('<div class="equipements">').slice(1)) {
    const title = decodeHtml(group.match(/<p class="h3-popup">([\s\S]*?)<\/p>/)?.[1] ?? "");
    if (/^(bathroom|other|on request)$/i.test(title)) continue;
    const list = group.slice(0, group.indexOf("</ul>"));
    for (const m of list.matchAll(/class="infosservice">([\s\S]*?)<\/span>/g)) out.push(decodeHtml(m[1]));
  }
  return [...new Set(out.filter(Boolean))];
}

/** Listings are catalogued under /fr/; each page links its English version via hreflang. */
async function fetchEnglishPage(frenchHtml: string): Promise<string | null> {
  const href = frenchHtml.match(/<link[^>]*href="([^"]+)"[^>]*hreflang="en"/i)?.[1];
  if (!href) return null;
  try {
    const response = await fetch(new URL(href, BASE), {
      next: { revalidate: 3600 },
      headers: {
        Accept: "text/html",
        "User-Agent": "EVEN-Website/1.0",
      },
    });
    if (!response.ok) return null;
    const html = await response.text();
    return html.includes('id="truncate-description-bien"') ? html : null;
  } catch {
    return null;
  }
}

/** Throws when the page can't be read, so a temporary failure is never cached as a one-photo listing. */
async function enrichStayFromCimalpesPageUncached(
  property: StayProperty,
  url: string,
): Promise<StayProperty> {
  const response = await fetch(url, {
    next: { revalidate: 3600 },
    headers: {
      Accept: "text/html",
      "User-Agent": "EVEN-Website/1.0",
    },
  });
  if (!response.ok) throw new Error(`partner page ${response.status}`);

  const frenchHtml = await response.text();
  const html = (await fetchEnglishPage(frenchHtml)) ?? frenchHtml;
  const gallery = extractGallery(html);
  if (!gallery.length) throw new Error("no photos found on partner page (layout changed?)");

  const features = extractFeatures(html);
  const overview = extractOverview(html).replace(/cimalpes/gi, "EVEN");
  const coords = html.match(/initcarte\(\s*'(-?[\d.]+)'\s*,\s*'(-?[\d.]+)'/);
  const town = decodeHtml(html.match(/<div id="title-map">[\s\S]*?<p class="line">([\s\S]*?)<\/p>/)?.[1] ?? "");
  const location = town ? `${town}, France` : property.location;
  const bathrooms = Number(html.match(/<div id="title-chambre">[\s\S]*?(\d+)\s*(?:Bathrooms?|Salles? de bains?)/i)?.[1]);

  return {
    ...property,
    location,
    locationLine: location,
    mapLabel: town.split(" - ")[0] || property.mapLabel,
    lat: coords ? Number(coords[1]) : undefined,
    lng: coords ? Number(coords[2]) : undefined,
    bathrooms: bathrooms || property.bathrooms,
    image: gallery[0],
    gallery,
    overview: overview || property.overview,
    keyFeatures: features.length ? features : property.keyFeatures,
    availability: [{ range: "Weekly rental", price: property.price, status: "On request" }],
  };
}

export async function enrichStayFromCimalpesPage(
  property: StayProperty,
): Promise<StayProperty> {
  const url = property.cimalpesUrl;
  if (!url) return property;
  const key = property.externalId || property.slug;
  try {
    return await unstable_cache(
      () => enrichStayFromCimalpesPageUncached(property, url),
      [`cimalpes-detail-v6-${key}`],
      { revalidate: 3600 },
    )();
  } catch (err) {
    console.error(`[cimalpes] ${property.slug}: showing listing data only —`, err instanceof Error ? err.message : err);
    return property;
  }
}
