import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GuideFooter, GuideHeader } from "@/components/guide/GuideHeader";
import { SkiMap } from "@/components/catalog/SkiMap";
import { type GuideSearch, getGuideRestaurants, guideHref, isBranded, isSeason, neutralPhoto, seasonLabel } from "@/lib/guide";
import WINTER_COORDS_JSON from "@/lib/restaurant-coords.winter.json";

const WINTER_COORDS = WINTER_COORDS_JSON as Record<string, { lat: number; lng: number }>;

type Props = { params: Promise<{ season: string; slug: string }>; searchParams: GuideSearch };

async function find(season: string, slug: string) {
  if (!isSeason(season)) return null;
  return (await getGuideRestaurants(season)).find((r) => r.slug === slug) ?? null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { season, slug } = await params;
  const r = await find(season, slug);
  return r ? { title: r.title, description: r.overview.slice(0, 160) || undefined } : { title: "Restaurant" };
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-[var(--color-border)] pt-8">
      <h2 className="font-body text-[11px] uppercase tracking-[0.24em] text-[var(--color-text-muted)]">{label}</h2>
      <div className="mt-4">{children}</div>
    </div>
  );
}

export default async function GuideRestaurant({ params, searchParams }: Props) {
  const { season, slug } = await params;
  const r = await find(season, slug);
  if (!r || !isSeason(season)) notFound();
  const branded = await isBranded(searchParams);

  // The cover comes in two sizes (card and gallery); compare by file so it shows once.
  const fileOf = (src: string) => neutralPhoto(src, 0).replace(/^\/media\/[^/]+\/r\//, "");
  const photos = [...new Map([r.image, ...r.gallery].filter(Boolean).map((p) => [fileOf(p), p])).values()].slice(0, 5);
  const place = [r.title, r.locationLine || r.location].filter(Boolean).join(", ");
  const spot = season === "winter" ? WINTER_COORDS[r.slug] : undefined;

  return (
    <>
      <GuideHeader branded={branded} season={season} />
      <article className="mx-auto max-w-[1100px] px-6 pt-10 lg:px-12">
        <Link href={guideHref(`/guide/${season}`, branded)} className="font-body text-[11px] uppercase tracking-[0.2em] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]">
          ← {seasonLabel(season)} restaurants
        </Link>
        <h1 className="mt-6 font-editorial text-[38px] leading-tight text-[var(--color-text-primary)] md:text-[50px]">{r.title}</h1>
        <p className="mt-2 font-body text-[12px] uppercase tracking-[0.2em] text-[var(--color-text-muted)]">
          {[r.locationLine || r.location, r.cuisine].filter(Boolean).join(" · ")}
        </p>

        {photos.length > 0 && (
          <div className={`mt-8 grid gap-2 ${photos.length > 1 ? "md:grid-cols-[2fr_1fr]" : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={neutralPhoto(photos[0], 1400)} alt={r.title} className="aspect-[4/3] h-full w-full rounded-[2px] object-cover" />
            {photos.length > 1 && (
              <div className="grid grid-cols-2 gap-2 md:grid-cols-1">
                {photos.slice(1, 3).map((p) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={fileOf(p)} src={neutralPhoto(p, 800)} alt="" loading="lazy" className="aspect-[4/3] h-full w-full rounded-[2px] object-cover" />
                ))}
              </div>
            )}
          </div>
        )}

        <div className="mt-12 grid gap-10">
          {r.overview && (
            <Section label="Overview">
              <p className="whitespace-pre-line font-body text-[15px] leading-[1.85] text-[var(--color-text-primary)]/85">{r.overview}</p>
            </Section>
          )}
          {r.openingTimes.length > 0 && (
            <Section label="Opening Times">
              <p className="font-body text-[15px] leading-[1.85] text-[var(--color-text-primary)]/85">{r.openingTimes.join(" · ")}</p>
            </Section>
          )}
          {r.offers.length > 0 && (
            <Section label="Highlights">
              <ul className="grid grid-cols-2 gap-x-8 gap-y-3 md:grid-cols-3">
                {r.offers.map((o) => (
                  <li key={o} className="font-body text-[14px] text-[var(--color-text-primary)]/85">• {o}</li>
                ))}
              </ul>
            </Section>
          )}
          <Section label="Location">
            <p className="font-body text-[14px] text-[var(--color-text-primary)]/85">{r.locationLine || r.location}</p>
            {spot ? (
              <SkiMap lat={spot.lat} lng={spot.lng} label={r.title} />
            ) : (
              <div className="mt-5 overflow-hidden rounded-[2px] border border-[var(--color-border)]">
                <iframe
                  title={`Map of ${r.title}`}
                  src={`https://www.google.com/maps?q=${encodeURIComponent(place)}&z=16&output=embed`}
                  className="h-[320px] w-full md:h-[420px]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block font-body text-[11px] uppercase tracking-[0.2em] text-[var(--color-text-primary)] underline underline-offset-4"
            >
              Open in Google Maps
            </a>
          </Section>
        </div>
      </article>
      <GuideFooter branded={branded} />
    </>
  );
}
