"use client";

import { EvenComponent } from "@/components/ds/DsLoader";
import { LivePropertyDetail } from "@/components/catalog/LivePropertyDetail";
import type { StayProperty } from "@/lib/cimalpes/types";

type Season = "winter" | "summer";

export function DetailRouter({
  season,
  segments,
  liveProperty,
  related = [],
}: {
  season: Season;
  segments: string[];
  liveProperty?: StayProperty | null;
  related?: StayProperty[];
}) {
  const [kind, a, b] = segments;

  if (kind === "stay" && a && b && liveProperty) {
    return (
      <LivePropertyDetail
        property={liveProperty}
        season={season}
        category={a as "chalets" | "apartments" | "villas"}
        related={related}
      />
    );
  }

  if (kind === "stay" && a && b) {
    return (
      <EvenComponent name="PropertyDetail" season={season} category={a} slug={b} />
    );
  }
  if (kind === "hotel" && a) {
    return <EvenComponent name="HotelDetail" season={season} slug={a} />;
  }
  if (kind === "experience" && a && b) {
    return (
      <EvenComponent name="ExperienceDetail" season={season} kind={a} slug={b} />
    );
  }
  if (kind === "move" && a) {
    return <EvenComponent name="TransferDetail" season={season} type={a} />;
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-32 text-center">
      <p className="font-editorial text-[28px] text-[var(--color-text-primary)]">
        Page not found
      </p>
      <a href={`/${season}`} className="luxury-btn-primary inline-flex mt-8">
        Back to {season}
      </a>
    </div>
  );
}
