import type { StayProperty } from "./types";

type Row = StayProperty["availability"][number];

/** Arrival days the partner still has free for a property (all one weekday: Saturday or Sunday). */
async function fetchArrivalDays(externalId: string): Promise<string[] | null> {
  try {
    const res = await fetch(`https://cimalpes.com/fr/ajax/?action=dispos_bien&id_bien=${encodeURIComponent(externalId)}`, {
      next: { revalidate: 3600, tags: ["cimalpes"] },
      headers: { Accept: "application/json, text/plain, */*", "User-Agent": "EVEN-Website/1.0" },
    });
    if (!res.ok) return null;
    const data = JSON.parse(await res.text()) as { avalaible_days?: unknown };
    return Array.isArray(data.avalaible_days) ? data.avalaible_days.filter((d): d is string => typeof d === "string") : null;
  } catch {
    return null;
  }
}

const DAY = 86_400_000;
const utc = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "Sat 2 Jan", or "Sat 9 Jan 2027" with the year. */
const fmt = (t: number, year: boolean) => {
  const d = new Date(t);
  return `${WEEKDAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}${year ? ` ${d.getUTCFullYear()}` : ""}`;
};

/**
 * Every week of the season from the next changeover day to the last free arrival, marked
 * Available or Booked. The partner publishes free arrival days only, not prices per week.
 */
export function buildAvailabilityChart(days: string[], price: string, now = Date.now()): Row[] {
  const free = new Set(days);
  const sorted = [...free].sort();
  if (!sorted.length) return [];
  const weekday = new Date(utc(sorted[0])).getUTCDay();
  const today = Math.floor(now / DAY) * DAY;
  let t = today + (((weekday - new Date(today).getUTCDay() + 7) % 7) * DAY);
  const last = utc(sorted[sorted.length - 1]);
  const rows: Row[] = [];
  for (; t <= last && rows.length < 30; t += 7 * DAY) {
    const iso = new Date(t).toISOString().slice(0, 10);
    const open = free.has(iso);
    rows.push({
      range: `${fmt(t, false)} – ${fmt(t + 7 * DAY, true)}`,
      price: open ? price : "—",
      status: open ? "Available" : "Booked",
    });
  }
  return rows;
}

/** Replaces the placeholder availability with the live weekly chart, when the partner answers. */
export async function withLiveAvailability(property: StayProperty): Promise<StayProperty> {
  if (property.source !== "cimalpes" || !property.externalId) return property;
  const days = await fetchArrivalDays(property.externalId);
  if (!days) return property;
  const price = /\d/.test(property.price) ? `From ${property.price.replace(/^from\s+/i, "")}` : "On request";
  const rows = buildAvailabilityChart(days, price);
  const availability = rows.length ? rows : [{ range: "This season", price: "—", status: "Fully booked" }];
  return { ...property, availability, arrivalDays: days };
}
