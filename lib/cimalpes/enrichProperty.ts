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

function absoluteImage(src: string): string {
  if (!src) return "";
  if (src.startsWith("http")) return src;
  return `${BASE}${src.startsWith("/") ? src : `/${src}`}`;
}

/** Prefer largest cache size; keep unique photo filenames. */
export function extractGallery(html: string): string[] {
  const matches = [...html.matchAll(/\/cache\/photos\/(\d+)\/(photos_bien_[^"'>\s]+?\.(?:webp|jpg|jpeg|png))/gi)];
  const best = new Map<string, { size: number; path: string }>();

  for (const m of matches) {
    const size = Number(m[1]);
    const file = m[2];
    // Skip floor plans
    if (/_etage_|_plan\./i.test(file)) continue;
    const prev = best.get(file);
    if (!prev || size > prev.size) {
      best.set(file, { size, path: `/cache/photos/${size}/${file}` });
    }
  }

  // Stable order: prefer numeric suffix order when possible
  const entries = [...best.values()].sort((a, b) => a.path.localeCompare(b.path, undefined, { numeric: true }));
  const urls = entries.map((e) => absoluteImage(e.path));
  return [...new Set(urls)];
}

function extractProductDetail(html: string): Record<string, string> {
  const blockMatch = html.match(/'productDetail'\s*:\s*\[\s*\{([\s\S]*?)\}\s*\]/);
  if (!blockMatch) return {};

  const block = blockMatch[1];
  const out: Record<string, string> = {};
  const re = /'([a-zA-Z0-9_]+)'\s*:\s*'((?:\\'|[^'])*)'/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(block))) {
    out[m[1]] = m[2].replace(/\\'/g, "'").trim();
  }
  return out;
}

function extractLdDescription(html: string): string {
  const ldMatch = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i);
  if (!ldMatch) return "";
  try {
    // description may contain raw HTML entities; extract field loosely
    const descMatch = ldMatch[1].match(/"description"\s*:\s*"([\s\S]*?)"\s*,\s*"/);
    if (descMatch) {
      const raw = descMatch[1]
        .replace(/\\"/g, '"')
        .replace(/\\n/g, " ")
        .replace(/\\\//g, "/");
      return decodeHtml(raw);
    }
  } catch {
    /* ignore */
  }
  return "";
}

function extractMetaDescription(html: string): string {
  const m = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
  return m ? decodeHtml(m[1]) : "";
}

function splitFeatures(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => decodeHtml(s).replace(/\s+/g, " ").trim())
    .filter((s) => s.length > 1 && s.length < 80);
}

function formatPriceFromAmount(amount: string): string {
  const n = Number(amount.replace(/\s/g, ""));
  if (!Number.isFinite(n) || n <= 0) return "";
  return `From €${n.toLocaleString("en-US")} / week`;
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
    return /'productDetail'/.test(html) ? html : null;
  } catch {
    return null;
  }
}

async function enrichStayFromCimalpesPageUncached(
  property: StayProperty,
): Promise<StayProperty> {
  if (!property.cimalpesUrl) return property;

  try {
    const response = await fetch(property.cimalpesUrl, {
      next: { revalidate: 3600 },
      headers: {
        Accept: "text/html",
        "User-Agent": "EVEN-Website/1.0",
      },
    });
    if (!response.ok) return property;

    const frenchHtml = await response.text();
    const html = (await fetchEnglishPage(frenchHtml)) ?? frenchHtml;
    const gallery = extractGallery(html);
    const detail = extractProductDetail(html);
    const overview = (
      extractLdDescription(html) ||
      extractMetaDescription(html) ||
      property.overview
    ).replace(/cimalpes/gi, "EVEN");
    const coords = html.match(/initcarte\(\s*'(-?[\d.]+)'\s*,\s*'(-?[\d.]+)'/);

    const features = detail.caracteristiques
      ? splitFeatures(detail.caracteristiques)
      : property.keyFeatures;

    const surface = Number(detail.surface) || property.size;
    const bedrooms = Number(detail.chambres) || property.bedrooms;
    const adults = Number(detail.adultes) || 0;
    const enfants = Number(detail.enfants) || 0;
    const guests =
      adults + enfants > 0 ? adults + enfants : property.guests;
    const priceFromDetail = detail.price ? formatPriceFromAmount(detail.price) : "";
    const location =
      detail.localisation
        ? `${detail.localisation}${detail.emplacement ? ` - ${detail.emplacement}` : ""}, France`
        : property.location;

    const image = gallery[0] || property.image;
    const uniqueGallery =
      gallery.length > 0
        ? gallery
        : [...new Set(property.gallery.filter(Boolean))];

    return {
      ...property,
      location,
      locationLine: location,
      mapLabel: detail.localisation || property.mapLabel,
      lat: coords ? Number(coords[1]) : undefined,
      lng: coords ? Number(coords[2]) : undefined,
      price: priceFromDetail || property.price,
      guests,
      bedrooms,
      bathrooms: Math.max(1, Math.ceil(bedrooms / 2)),
      size: surface,
      image,
      gallery: uniqueGallery.length ? uniqueGallery : [image],
      overview,
      keyFeatures: features.length ? features : property.keyFeatures,
      availability: [
        {
          range: "Weekly rental",
          price: priceFromDetail || property.price,
          status: "On request",
        },
        ...property.availability.filter(
          (a) => a.range !== "On request" && a.range !== "Weekly rental",
        ),
      ].slice(0, 6),
      externalId: detail.id || property.externalId,
    };
  } catch {
    return property;
  }
}

export async function enrichStayFromCimalpesPage(
  property: StayProperty,
): Promise<StayProperty> {
  if (!property.cimalpesUrl) return property;
  const key = property.externalId || property.slug;
  return unstable_cache(
    () => enrichStayFromCimalpesPageUncached(property),
    [`cimalpes-detail-v4-${key}`],
    { revalidate: 3600 },
  )();
}
