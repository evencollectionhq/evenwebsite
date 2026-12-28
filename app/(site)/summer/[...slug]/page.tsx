import type { Metadata } from "next";
import { DetailRouter } from "@/components/catalog/DetailRouter";
import { STAYS, HOTELS, EXPERIENCES, TRANSFER_TYPES } from "@/lib/catalog";
import { findLiveProperty, getSummerVillas } from "@/lib/getCatalog";
import type { StayProperty } from "@/lib/cimalpes/types";

type Props = { params: Promise<{ slug: string[] }> };

export async function generateStaticParams() {
  const params: { slug: string[] }[] = [];
  const own = await getSummerVillas();
  for (const p of own.length ? own : (STAYS.summer.villas as { slug: string }[])) {
    params.push({ slug: ["stay", "villas", p.slug] });
  }
  for (const h of HOTELS.summer as { slug: string }[]) {
    params.push({ slug: ["hotel", h.slug] });
  }
  for (const kind of ["restaurants", "activities", "events"] as const) {
    for (const e of EXPERIENCES.summer[kind] as { slug: string }[]) {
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
  return { title: slug?.slice(-1)[0]?.replace(/-/g, " ") || "Summer" };
}

export const revalidate = 300;

export default async function SummerDetailPage({ params }: Props) {
  const { slug } = await params;
  const segments = slug || [];
  const [kind, category, propertySlug] = segments;

  let liveProperty: StayProperty | null = null;
  let related: StayProperty[] = [];
  if (kind === "stay" && category === "villas" && propertySlug) {
    liveProperty = await findLiveProperty("summer", category, propertySlug);
    if (liveProperty) {
      related = (await getSummerVillas()).filter((p) => p.slug !== liveProperty?.slug).slice(0, 8);
    }
  }

  return (
    <DetailRouter season="summer" segments={segments} liveProperty={liveProperty} related={related} />
  );
}
