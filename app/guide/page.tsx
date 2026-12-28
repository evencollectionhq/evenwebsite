import Link from "next/link";
import { GuideFooter, GuideHeader } from "@/components/guide/GuideHeader";
import { GUIDE_SEASONS, type GuideSearch, getGuideRestaurants, guideHref, isBranded, neutralPhoto, seasonLabel } from "@/lib/guide";

export default async function GuideHome({ searchParams }: { searchParams: GuideSearch }) {
  const branded = await isBranded(searchParams);
  const seasons = await Promise.all(
    GUIDE_SEASONS.map(async (season) => ({ season, items: await getGuideRestaurants(season) })),
  );

  return (
    <>
      <GuideHeader branded={branded} />
      <section className="mx-auto max-w-[1280px] px-6 pt-16 lg:px-12">
        <h1 className="font-editorial text-[40px] leading-tight text-[var(--color-text-primary)] md:text-[52px]">Restaurant Guide</h1>
        <p className="mt-4 max-w-xl font-body text-[15px] leading-[1.8] text-[var(--color-text-muted)]">
          A curated selection of restaurants across the Alps and the Mediterranean.
        </p>
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
          {seasons.map(({ season, items }) => (
            <Link key={season} href={guideHref(`/guide/${season}`, branded)} className="group block">
              <div className="aspect-[4/3] overflow-hidden rounded-[2px] bg-[var(--color-bg-subtle,#f4f4f4)]">
                {items[0]?.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={neutralPhoto(items[0].image, 1200)} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                ) : null}
              </div>
              <p className="mt-4 font-editorial text-[26px] text-[var(--color-text-primary)]">{seasonLabel(season)}</p>
              <p className="font-body text-[12px] uppercase tracking-[0.2em] text-[var(--color-text-muted)]">{items.length} restaurants</p>
            </Link>
          ))}
        </div>
      </section>
      <GuideFooter branded={branded} />
    </>
  );
}
