import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GuideFooter, GuideHeader } from "@/components/guide/GuideHeader";
import { type GuideSearch, byRegion, getGuideRestaurants, guideHref, isBranded, isSeason, neutralPhoto, seasonLabel } from "@/lib/guide";

type Props = { params: Promise<{ season: string }>; searchParams: GuideSearch };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { season } = await params;
  return { title: isSeason(season) ? `${seasonLabel(season)} restaurants` : "Restaurants" };
}

const slugId = (region: string) => region.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-");

export default async function GuideSeason({ params, searchParams }: Props) {
  const { season } = await params;
  if (!isSeason(season)) notFound();
  const branded = await isBranded(searchParams);
  const regions = byRegion(await getGuideRestaurants(season));

  return (
    <>
      <GuideHeader branded={branded} season={season} />
      <section className="mx-auto max-w-[1280px] px-6 pt-14 lg:px-12">
        <h1 className="font-editorial text-[38px] leading-tight text-[var(--color-text-primary)] md:text-[48px]">{seasonLabel(season)} restaurants</h1>
        <nav className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
          {regions.map(([region, items]) => (
            <a key={region} href={`#${slugId(region)}`} className="font-body text-[11px] uppercase tracking-[0.18em] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]">
              {region} <span className="opacity-60">({items.length})</span>
            </a>
          ))}
        </nav>

        {regions.map(([region, items]) => (
          <div key={region} id={slugId(region)} className="scroll-mt-6 pt-14">
            <h2 className="border-b border-[var(--color-border)] pb-3 font-body text-[12px] uppercase tracking-[0.24em] text-[var(--color-text-primary)]">{region}</h2>
            <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((r) => (
                <Link key={r.slug} href={guideHref(`/guide/${season}/${r.slug}`, branded)} className="group block">
                  <div className="aspect-[4/3] overflow-hidden rounded-[2px] bg-[var(--color-bg-subtle,#f4f4f4)]">
                    {r.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={neutralPhoto(r.image, 800)} alt={r.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                    ) : null}
                  </div>
                  <p className="mt-4 font-editorial text-[22px] leading-snug text-[var(--color-text-primary)]">{r.title}</p>
                  <p className="mt-1 font-body text-[11px] uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
                    {[r.location, r.cuisine].filter(Boolean).join(" · ")}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </section>
      <GuideFooter branded={branded} />
    </>
  );
}
