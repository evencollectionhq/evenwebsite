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

/**
 * The partner's own price for one stay ("9 605 €,11 300 €,2 401 €,tag": price, old price, deposit, tag).
 * Empty for "price on request" properties.
 */
async function fetchStayPrice(externalId: string, from: string, to: string): Promise<string | null> {
  try {
    const q = new URLSearchParams({ action: "prix_bien", id_bien: externalId, devise: "EUR", date_debut: from, date_fin: to });
    const res = await fetch(`https://cimalpes.com/fr/ajax/?${q}`, {
      next: { revalidate: 3600, tags: ["cimalpes"] },
      headers: { Accept: "text/plain, */*", "User-Agent": "EVEN-Website/1.0" },
    });
    if (!res.ok) return null;
    const amount = Number((await res.text()).split(",")[0].replace(/[^\d]/g, ""));
    return amount > 0 ? `€${amount.toLocaleString("en-US")} / week` : null;
  } catch {
    return null;
  }
}

/** Runs the jobs a few at a time, so one page doesn't hit the partner with a burst. */
async function inBatches<T, R>(items: T[], size: number, job: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = [];
  for (let i = 0; i < items.length; i += size) out.push(...(await Promise.all(items.slice(i, i + size).map(job))));
  return out;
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
 * Available or Booked. `price` is the fallback shown on free weeks; `weekPrice` the week's own price.
 */
export function buildAvailabilityChart(days: string[], price: string, now = Date.now(), weekPrice: Record<string, string> = {}): Row[] {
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
      price: open ? weekPrice[iso] || price : "—",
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
  // Each free week's own price from the partner (falls back to the "From" price when it has none).
  const week = (iso: string) => new Date(utc(iso) + 7 * DAY).toISOString().slice(0, 10);
  const weekPrice: Record<string, string> = {};
  if (/\d/.test(property.price)) {
    const upcoming = [...new Set(days)].sort().slice(0, 30);
    const prices = await inBatches(upcoming, 4, (iso) => fetchStayPrice(property.externalId!, iso, week(iso)));
    upcoming.forEach((iso, i) => { if (prices[i]) weekPrice[iso] = prices[i]!; });
  }
  const rows = buildAvailabilityChart(days, price, Date.now(), weekPrice);
  const availability = rows.length ? rows : [{ range: "This season", price: "—", status: "Fully booked" }];
  return { ...property, availability, arrivalDays: days };
}
