import { unstable_cache } from "next/cache";
import { filterEligibleApartments, filterEligibleStays } from "./catalogFilters";
import { parseCimalpesXml } from "./parseFeed";
import { mapCimalpesFeed } from "./mapProperty";
import { fetchCimalpesPublicCatalog } from "./publicCatalog";
import type { CimalpesFeedResult } from "./types";

function getConfig() {
  const feedUrl = process.env.CIMALPES_FEED_URL?.trim();
  const login = process.env.CIMALPES_LOGIN?.trim();
  const password = process.env.CIMALPES_PASS?.trim();
  return { feedUrl, login, password };
}

export async function fetchCimalpesFeed(): Promise<CimalpesFeedResult & { chalets: ReturnType<typeof mapCimalpesFeed>["chalets"]; apartments: ReturnType<typeof mapCimalpesFeed>["apartments"] }> {
  const { feedUrl, login, password } = getConfig();

  if (!feedUrl || !login || !password) {
    return {
      fetchedAt: new Date().toISOString(),
      properties: [],
      chalets: [],
      apartments: [],
      error: "Missing Cimalpes environment variables",
    };
  }

  const url = new URL(feedUrl);
  url.searchParams.set("login", login);
  url.searchParams.set("pass", password);

  try {
    const response = await fetch(url.toString(), {
      next: { revalidate: 3600 },
      headers: {
        Accept: "application/xml, text/xml, */*",
        "User-Agent": "EVEN-Website/1.0",
      },
    });

    const xml = await response.text();
    const parsed = parseCimalpesXml(xml);
    const mapped = mapCimalpesFeed(parsed.properties);

    return {
      ...parsed,
      chalets: mapped.chalets,
      apartments: mapped.apartments,
      error: parsed.error || (!parsed.properties.length ? undefined : undefined),
    };
  } catch (err) {
    return {
      fetchedAt: new Date().toISOString(),
      properties: [],
      chalets: [],
      apartments: [],
      error: err instanceof Error ? err.message : "Failed to fetch Cimalpes feed",
    };
  }
}

export const getCimalpesStays = unstable_cache(
  async () => {
    const feed = await fetchCimalpesFeed();
    let chalets = feed.chalets;
    let apartments = feed.apartments;
    let source: "partner-xml" | "public-catalog" = "partner-xml";

    if (chalets.length + apartments.length === 0) {
      const publicCatalog = await fetchCimalpesPublicCatalog();
      chalets = publicCatalog.chalets;
      apartments = publicCatalog.apartments;
      source = "public-catalog";
    }

    const unfilteredCount = chalets.length + apartments.length;
    const filteredChalets = filterEligibleStays(chalets);
    // Apartments: every destination, €20k+ / week (client request 2026-10-09).
    const filteredApartments = filterEligibleApartments(apartments);

    return {
      chalets: filteredChalets,
      apartments: filteredApartments,
      fetchedAt: feed.fetchedAt,
      error: feed.error,
      count: filteredChalets.length + filteredApartments.length,
      unfilteredCount,
      source,
    };
  },
  ["cimalpes-stays-v10"],
  { revalidate: 3600, tags: ["cimalpes"] },
);
