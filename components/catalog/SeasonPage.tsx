"use client";

import { useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { EvenComponent } from "@/components/ds/DsLoader";
import { seasonTabs } from "@/lib/catalog";

type Season = "winter" | "summer";

const HERO = {
  winter: {
    image: "/images/winter/luxury-ski-chalets-courchevel.webp",
    alt: "Luxury ski chalets surrounded by snow-covered mountains in Courchevel",
    title: "The Winter Collection",
    subtitle:
      "Luxury chalets, ski hotels and private experiences across the Alps' most exclusive ski destinations.",
  },
  summer: {
    image: "/images/summer/luxury-summer-resort-private-pool.webp",
    alt: "Luxury summer resort with private pool overlooking the sea",
    title: "The Summer Collection",
    subtitle:
      "Private villas, coastal hotels and experiences from the Riviera to the islands.",
  },
} as const;

type TabTree = ReturnType<typeof seasonTabs>;

export function SeasonPage({
  season,
  tabs: tabsProp,
}: {
  season: Season;
  tabs?: TabTree;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabs = useMemo(() => tabsProp ?? seasonTabs(season), [season, tabsProp]);
  const hero = HERO[season];

  const initialTab = searchParams.get("tab") || undefined;
  const initialSub = searchParams.get("sub") || undefined;
  const initialPage = Number(searchParams.get("page") || "1") || 1;

  const onSelect = useCallback(
    (selection: { tab: string; sub: string; page?: number }) => {
      const q = new URLSearchParams();
      q.set("tab", selection.tab);
      q.set("sub", selection.sub);
      if (selection.page && selection.page > 1) q.set("page", String(selection.page));
      router.replace(`/${season}?${q.toString()}`, { scroll: false });
    },
    [router, season],
  );

  return (
    <div className="even-tall-hero">
      <EvenComponent
        key={`${season}-${initialTab ?? "Stay"}-${initialSub ?? "chalets"}`}
        name="CategoryPage"
        heroImage={hero.image}
        heroImageAlt={hero.alt}
        heroTitle={hero.title}
        heroSubtitle={hero.subtitle}
        season={season}
        tabs={tabs}
        initialTab={initialTab}
        initialSub={initialSub}
        initialPage={initialPage}
        onSelect={onSelect}
      />
    </div>
  );
}
