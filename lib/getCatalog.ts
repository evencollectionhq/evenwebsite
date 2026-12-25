import { getCimalpesStays } from "@/lib/cimalpes/client";
import { enrichStayFromCimalpesPage } from "@/lib/cimalpes/enrichProperty";
import { withLiveAvailability } from "@/lib/cimalpes/availability";
import { buildWinterSeasonTabs, seasonTabs, STAYS, slugify } from "@/lib/catalog";
import { getOwnProperties, mergeWithApi } from "@/lib/ownProperties";
import type { StayProperty } from "@/lib/cimalpes/types";
import { withTownLocation } from "@/lib/townName";
import { CHALET_FAQS, VILLA_FAQS } from "@/lib/stayFaqs";
import { getHotelsBySeason } from "@/lib/ownHotels";
import { getRestaurantsBySeason } from "@/lib/ownRestaurants";

export type MergedWinterStays = {
  chalets: StayProperty[];
  apartments: StayProperty[];
  source: "cimalpes" | "static";
  cimalpesCount: number;
  ownCount: number;
  fetchedAt?: string;
  error?: string;
};

/** Applied after the feed cache, so approved copy and FAQs reach every property straight away. */
function presentStay(stay: StayProperty): StayProperty {
  return {
    ...withTownLocation(stay),
    overview: stay.overview.replace(/s*Available through Cimalpes.?/i, "").replace(/cimalpes/gi, "EVEN"),
    faqs: stay.category === "villas" ? VILLA_FAQS : CHALET_FAQS,
  };
}

function tagStatic<T extends Record<string, unknown>>(items: T[]): (T & { source: "static" })[] {
  return items.map((item) => ({ ...item, source: "static" as const }));
}

/** Winter stays: our own Supabase chalets/apartments first, then live Cimalpes API properties. */
export async function getMergedWinterStays(): Promise<MergedWinterStays> {
  const stays = await loadWinterStays();
  return {
    ...stays,
    chalets: stays.chalets.map(presentStay),
    apartments: stays.apartments.map(presentStay),
  };
}

async function loadWinterStays(): Promise<MergedWinterStays> {
  const [feed, own] = await Promise.all([getCimalpesStays(), getOwnProperties()]);
  const ownWinter = own.properties.filter((p) => p.season === "winter");
  const ownChalets = ownWinter.filter((p) => p.category === "chalets");
  const ownApartments = ownWinter.filter((p) => p.category === "apartments");
  const cimalpesCount = feed.chalets.length + feed.apartments.length;
  const apiReturnedData = (feed.unfilteredCount ?? cimalpesCount) > 0;
  const error = [feed.error, own.error].filter(Boolean).join("; ") || undefined;

  if (apiReturnedData) {
    return {
      chalets: mergeWithApi(ownChalets, feed.chalets),
      apartments: mergeWithApi(ownApartments, feed.apartments),
      source: "cimalpes",
      cimalpesCount,
      ownCount: ownWinter.length,
      fetchedAt: feed.fetchedAt,
      error,
    };
  }

  // API unavailable: our own properties still show; sample data only fills an otherwise empty tab.
  return {
    chalets: ownChalets.length ? ownChalets : tagStatic(STAYS.winter.chalets as StayProperty[]),
    apartments: ownApartments.length ? ownApartments : tagStatic(STAYS.winter.apartments as StayProperty[]),
    source: "static",
    cimalpesCount: 0,
    ownCount: ownWinter.length,
    fetchedAt: feed.fetchedAt,
    error,
  };
}

export async function getWinterSeasonTabs() {
  const [stays, hotels, restaurants] = await Promise.all([
    getMergedWinterStays(),
    getHotelsBySeason(),
    getRestaurantsBySeason(),
  ]);
  return buildWinterSeasonTabs(stays.chalets, stays.apartments, {
    duplicateCards: stays.source !== "cimalpes" && stays.ownCount === 0,
    hotels: hotels.winter,
    restaurants: restaurants.winter,
  });
}

/** Summer villas: our own Supabase villas (sample villas only if there are none). */
export async function getSummerVillas(): Promise<StayProperty[]> {
  const own = await getOwnProperties();
  return own.properties
    .filter((p) => p.season === "summer" && p.category === "villas")
    .map(presentStay);
}

export async function getSummerSeasonTabs() {
  const [villas, hotels, restaurants] = await Promise.all([
    getSummerVillas(),
    getHotelsBySeason(),
    getRestaurantsBySeason(),
  ]);
  return seasonTabs("summer", {
    ...(villas.length ? { villas } : {}),
    hotels: hotels.summer,
    restaurants: restaurants.summer,
  });
}

export async function findLiveProperty(
  season: "winter" | "summer",
  category: string,
  slug: string,
): Promise<StayProperty | null> {
  const cleaned = slug.replace(/-(ii|iii)$/i, "");
  const match = (list: StayProperty[]) =>
    list.find((p) => p.slug === cleaned || slugify(p.title) === cleaned) ?? null;

  if (season === "summer") {
    return category === "villas" ? match(await getSummerVillas()) : null;
  }
  if (category !== "chalets" && category !== "apartments") return null;
  const stays = await getMergedWinterStays();
  const found = match(category === "chalets" ? stays.chalets : stays.apartments);
  if (!found) return null;
  if (found.source !== "cimalpes" || !found.cimalpesUrl) return found;
  const enriched = presentStay(await withLiveAvailability(await enrichStayFromCimalpesPage(found)));
  // The listing names the village ("Courchevel - 1850"); the detail page only says "Courchevel".
  const town = found.location === "Courchevel" ? enriched.location : found.location;
  return { ...enriched, location: town, locationLine: town };
}

export async function getCourchevelHighlights(limit = 3) {
  const stays = await getMergedWinterStays();
  const all = [...stays.chalets, ...stays.apartments];
  const courchevel = all.filter((p) => /courchevel/i.test(`${p.location} ${p.title}`));
  const picks = (courchevel.length ? courchevel : all).slice(0, limit);
  return { picks, total: all.length, source: stays.source };
}
