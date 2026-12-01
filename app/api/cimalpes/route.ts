import { NextResponse } from "next/server";
import { fetchCimalpesFeed, getCimalpesStays } from "@/lib/cimalpes/client";

export const revalidate = 3600;

export async function GET() {
  const feed = await fetchCimalpesFeed();
  const cached = await getCimalpesStays();
  return NextResponse.json({
    fetchedAt: feed.fetchedAt,
    count: cached.count,
    chalets: cached.chalets.length,
    apartments: cached.apartments.length,
    source: cached.source,
    partnerXmlCount: feed.chalets.length + feed.apartments.length,
    error: feed.error,
    properties: [...cached.chalets, ...cached.apartments].slice(0, 20).map((p) => ({
      slug: p.slug,
      title: p.title,
      location: p.location,
      category: p.category,
      price: p.price,
      guests: p.guests,
      bedrooms: p.bedrooms,
      externalId: p.externalId,
      cimalpesUrl: p.cimalpesUrl,
    })),
  });
}
