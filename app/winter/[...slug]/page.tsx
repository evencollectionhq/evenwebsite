import type { Metadata } from "next";
import { DetailRouter } from "@/components/catalog/DetailRouter";
import { HOTELS, EXPERIENCES, TRANSFER_TYPES } from "@/lib/catalog";
import { findLiveProperty, getMergedWinterStays } from "@/lib/getCatalog";
import type { StayProperty } from "@/lib/cimalpes/types";

type Props = { params: Promise<{ slug: string[] }> };

export const revalidate = 3600;

export async function generateStaticParams() {
  const stays = await getMergedWinterStays();
  const params: { slug: string[] }[] = [];

  for (const p of stays.chalets) {
    params.push({ slug: ["stay", "chalets", p.slug] });
  }
  for (const p of stays.apartments) {
    params.push({ slug: ["stay", "apartments", p.slug] });
  }
  for (const h of HOTELS.winter as { slug: string }[]) {
    params.push({ slug: ["hotel", h.slug] });
  }
  for (const kind of ["restaurants", "activities", "events"] as const) {
    for (const e of EXPERIENCES.winter[kind] as { slug: string }[]) {
      params.push({ slug: ["experience", kind, e.slug] });
    }
  }
  for (const t of TRANSFER_TYPES as { type: string }[]) {
    params.push({ slug: ["move", t.type] });
  }
  return params;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const segments = slug || [];
  const [kind, category, propertySlug] = segments;

  if (kind === "stay" && category && propertySlug) {
    const property = await findLiveProperty("winter", category, propertySlug);
    if (property) {
      return {
        title: property.title,
        description: property.overview.slice(0, 160),
      };
    }
  }

  return { title: slug?.slice(-1)[0]?.replace(/-/g, " ") || "Winter" };
}

export default async function WinterDetailPage({ params }: Props) {
  const { slug } = await params;
  const segments = slug || [];
  const [kind, category, propertySlug] = segments;

  let liveProperty: StayProperty | null = null;
  let related: StayProperty[] = [];

  if (kind === "stay" && category && propertySlug) {
    liveProperty = await findLiveProperty("winter", category, propertySlug);
    if (liveProperty) {
      const stays = await getMergedWinterStays();
      const list = category === "chalets" ? stays.chalets : stays.apartments;
      related = list.filter((p) => p.slug !== liveProperty?.slug).slice(0, 8);
    }
  }

  return (
    <DetailRouter
      season="winter"
      segments={segments}
      liveProperty={liveProperty}
      related={related}
    />
  );
}
