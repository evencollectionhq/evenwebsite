import { Suspense } from "react";
import type { Metadata } from "next";
import { SeasonPage } from "@/components/catalog/SeasonPage";
import { CatalogSkeleton } from "@/components/ds/Skeletons";
import { getWinterSeasonTabs } from "@/lib/getCatalog";

export const metadata: Metadata = {
  title: "Winter Collection",
  description:
    "Luxury chalets, ski hotels and private experiences across the Alps' most exclusive ski destinations.",
};

export const revalidate = 3600;

export default async function WinterRoute() {
  const tabs = await getWinterSeasonTabs();

  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <SeasonPage season="winter" tabs={tabs} />
    </Suspense>
  );
}
