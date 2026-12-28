import { Suspense } from "react";
import type { Metadata } from "next";
import { SeasonPage } from "@/components/catalog/SeasonPage";
import { CatalogSkeleton } from "@/components/ds/Skeletons";
import { getSummerSeasonTabs } from "@/lib/getCatalog";

export const metadata: Metadata = {
  title: "Summer Collection",
  description:
    "Private villas, coastal hotels and experiences from the Riviera to the islands.",
};

export const revalidate = 300;

export default async function SummerRoute() {
  const tabs = await getSummerSeasonTabs();

  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <SeasonPage season="summer" tabs={tabs} />
    </Suspense>
  );
}
