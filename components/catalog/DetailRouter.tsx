"use client";

import { EvenComponent } from "@/components/ds/DsLoader";
import { LivePropertyDetail } from "@/components/catalog/LivePropertyDetail";
import { SkiMap } from "@/components/catalog/SkiMap";
import WINTER_RESTAURANT_COORDS_JSON from "@/lib/restaurant-coords.winter.json";

/** Restaurant pin positions (OpenStreetMap lookup), keyed by slug. */
const WINTER_RESTAURANT_COORDS = WINTER_RESTAURANT_COORDS_JSON as Record<string, { lat: number; lng: number }>;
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
    // Winter restaurants get the same ski map as chalets; everything else keeps Google Maps.
    const spot = season === "winter" && a === "restaurants" ? WINTER_RESTAURANT_COORDS[b] : undefined;
    return (
      <EvenComponent
        name="ExperienceDetail"
        season={season}
        kind={a}
        slug={b}
        renderMap={spot ? (item: { title: string }) => <SkiMap lat={spot.lat} lng={spot.lng} label={item.title} /> : undefined}
      />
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
