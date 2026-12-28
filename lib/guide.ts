// White-label restaurant guide (/guide): same restaurant data as the main site, no EVEN branding
// unless the link asks for it with ?brand=even.
import { getRestaurantsBySeason, type RestaurantItem, type RestaurantSeason } from "@/lib/ownRestaurants";

export const GUIDE_SEASONS: RestaurantSeason[] = ["winter", "summer"];

export type GuideSearch = Promise<{ [key: string]: string | string[] | undefined }>;

export async function isBranded(searchParams: GuideSearch): Promise<boolean> {
  return (await searchParams).brand === "even";
}

/** Keeps the branding choice on every guide link. */
export function guideHref(path: string, branded: boolean): string {
  return branded ? `${path}?brand=even` : path;
}

export function isSeason(value: string): value is RestaurantSeason {
  return value === "winter" || value === "summer";
}

/**
 * Restaurant photos live under even/restaurants/ on Cloudinary; the guide loads them through
 * /media/<transform>/r/… (a rewrite in next.config.ts) so no address on the page names EVEN.
 */
export function neutralPhoto(src: string, width: number): string {
  const rest = src.match(/^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/.*?even\/restaurants\/(.+)$/)?.[1];
  return rest ? `/media/f_auto,q_auto,c_limit,w_${width}/r/${rest}` : src;
}

export async function getGuideRestaurants(season: RestaurantSeason): Promise<RestaurantItem[]> {
  return (await getRestaurantsBySeason())[season];
}

/** Restaurants grouped by region, regions in the order they first appear. */
export function byRegion(items: RestaurantItem[]): [string, RestaurantItem[]][] {
  const groups = new Map<string, RestaurantItem[]>();
  for (const item of items) {
    const region = item.region || item.location || "Other";
    groups.set(region, [...(groups.get(region) || []), item]);
  }
  return [...groups.entries()];
}

export const seasonLabel = (s: RestaurantSeason) => (s === "winter" ? "Winter" : "Summer");
