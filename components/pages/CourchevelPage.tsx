"use client";

import Image from "next/image";
import Link from "next/link";
import { EvenComponent } from "@/components/ds/DsLoader";
import { useOpenEnquiry } from "@/lib/useOpenEnquiry";
import type { StayProperty } from "@/lib/cimalpes/types";

const FALLBACK = [
  {
    image: "/assets/stay-chalet-2.webp",
    title: "Chalet Bellecôte",
    location: "Courchevel 1850, Jardin Alpin",
    price: "From €120,000 / week",
    guests: 12,
    bedrooms: 6,
    size: 850,
    slug: "chalet-bellecote",
    category: "chalets" as const,
  },
  {
    image: "/assets/property-winter-2.webp",
    title: "Chalet Ariondaz",
    location: "Courchevel 1650, ski-in",
    price: "From €48,000 / week",
    guests: 8,
    bedrooms: 4,
    size: 420,
    slug: "chalet-ariondaz",
    category: "chalets" as const,
  },
  {
    image: "/assets/stay-apartment-1.webp",
    title: "Le Praz Residence",
    location: "Courchevel Le Praz, village centre",
    price: "From €26,000 / week",
    guests: 6,
    bedrooms: 3,
    size: 240,
    slug: "le-praz-residence",
    category: "apartments" as const,
  },
];

export default function CourchevelPage({
  properties = [],
  totalCount = 0,
  dataSource = "static",
}: {
  properties?: StayProperty[];
  totalCount?: number;
  dataSource?: "cimalpes" | "static";
}) {
  const openEnquiry = useOpenEnquiry();
  const cards = (properties.length ? properties : FALLBACK).slice(0, 3);
  const totalLabel = totalCount > 0 ? totalCount : 12;
  const heading =
    dataSource === "cimalpes"
      ? `${totalLabel} chalets and apartments`
      : `Twelve chalets in Courchevel`;

  return (
    <>
      <EvenComponent
        name="HeroSection"
        image="/assets/property-winter-1.webp"
        eyebrow="Winter · French Alps"
        title="Luxury Chalets and Hotels in Courchevel"
        subtitle="Twelve residences across 1850, 1650 and Le Praz, with the concierge office five minutes away."
        height="medium"
        ctaText="Make an Enquiry"
        onCtaClick={openEnquiry}
      />

      <section className="py-16 lg:py-[88px] bg-[var(--color-bg-surface)]">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-12 flex flex-wrap gap-10 lg:gap-20">
          <div className="flex-1 min-w-[240px]">
            <p className="font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-muted)]">
              The Destination
            </p>
            <h2 className="font-editorial text-[26px] lg:text-[34px] text-[var(--color-text-primary)] mt-6">
              Courchevel
            </h2>
          </div>
          <div className="flex-[2] min-w-[280px] max-w-[640px] flex flex-col gap-7">
            <p className="text-[16px] lg:text-[17px] leading-[1.75] text-[var(--color-text-primary)]">
              Courchevel is four villages, not one resort, and the difference between
              them decides how your week actually runs. We have worked here since the
              business started, and the selection below reflects that rather than what
              is available to book.
            </p>
            <p className="text-[15px] lg:text-[16px] leading-[1.75] text-[var(--color-text-muted)]">
              Our office is in 1850. When something needs handling during your stay,
              someone is there the same morning, not on a phone line in another country.
            </p>
          </div>
        </div>
      </section>

      <section className="pb-16 lg:pb-[88px] bg-[var(--color-bg-surface)]">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-12">
          <div className="border-t border-[var(--color-border)] pt-12 lg:pt-16 mb-10 lg:mb-14 flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 className="font-editorial text-[26px] lg:text-[34px] text-[var(--color-text-primary)]">
                {heading}
              </h2>
              <p className="text-[15px] text-[var(--color-text-muted)] mt-4 max-w-[520px]">
                {dataSource === "cimalpes"
                  ? "A selection of private chalets and apartments, with every detail handled by our team."
                  : "Each one chosen for a specific kind of trip. Three shown here."}
              </p>
            </div>
            <Link
              href="/winter?tab=Stay&sub=chalets"
              className="font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-primary)] border-b border-[var(--color-border-strong)] pb-1"
            >
              View All
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
            {cards.map((c) => {
              const card = (
                <EvenComponent
                  key={c.slug || c.title}
                  name="PropertyCard"
                  image={c.image}
                  title={c.title}
                  location={c.location}
                  price={c.price}
                  guests={c.guests}
                  bedrooms={c.bedrooms}
                  size={c.size}
                />
              );

              if ("slug" in c && c.slug && "category" in c && c.category) {
                return (
                  <Link key={c.slug} href={`/winter/stay/${c.category}/${c.slug}`}>
                    {card}
                  </Link>
                );
              }

              return card;
            })}
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-32 bg-[var(--color-bg-accent)]">
        <div className="mx-auto max-w-[720px] px-6 lg:px-12">
          <p className="font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-muted)] mb-8">
            Local Knowledge
          </p>
          <h2 className="font-editorial text-[26px] lg:text-[34px] text-[var(--color-text-primary)]">
            Which village you stay in matters more than the chalet
          </h2>
          <div className="flex flex-col gap-7 mt-10 text-[16px] lg:text-[17px] leading-[1.78] text-[var(--color-text-primary)]">
            <p>
              1850 is where the restaurants, the shopping and most of the ski-in
              addresses are. It is also where prices are highest and where the streets
              are busiest in February.
            </p>
            <p>
              1650 is quieter, families do well there, and the Ariondaz gondola puts
              you on the same mountain in twelve minutes. Le Praz is the old village at
              the bottom, with the best restaurants for a long lunch and a cable car
              that takes you back up.
            </p>
            <p className="text-[var(--color-text-muted)]">
              If you are skiing every day with young children, 1650 is usually the
              right answer. If you want to walk to dinner, it is not.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-[88px] bg-[var(--color-bg-surface)]">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-12 flex flex-wrap gap-12 lg:gap-20 items-center">
          <div className="flex-[3] min-w-[280px]">
            <p className="font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-muted)]">
              Handled
            </p>
            <h2 className="font-editorial text-[26px] lg:text-[34px] text-[var(--color-text-primary)] mt-6">
              Everything around the stay
            </h2>
            <p className="text-[15px] lg:text-[16px] leading-[1.75] text-[var(--color-text-muted)] mt-7 max-w-[520px]">
              Tables at Le Chabichou and La Soucoupe, instructors held before the
              season fills, equipment fitted at the chalet, childcare, a driver for
              the week, and the helicopter back to Geneva on the Saturday.
            </p>
            <p className="text-[15px] lg:text-[16px] leading-[1.75] text-[var(--color-text-muted)] mt-5 max-w-[520px]">
              Tell us the shape of the week and we arrange the rest around it.
            </p>
            <Link
              href="/concierge-services"
              className="inline-block font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-primary)] border-b border-[var(--color-border-strong)] pb-1 mt-10"
            >
              Concierge Services
            </Link>
          </div>
          <div className="relative flex-[2] min-w-[260px] aspect-[4/5] overflow-hidden">
            <Image
              src="/assets/exp-restaurant-1.webp"
              alt="Dinner in Courchevel"
              fill
              className="object-cover"
              sizes="40vw"
            />
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-[88px] bg-[var(--color-bg-accent)]">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-12">
          <h2 className="font-editorial text-[26px] lg:text-[34px] text-[var(--color-text-primary)] mb-10">
            Getting here
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {[
              ["Geneva", "Helicopter ~45 min", "Car ~2h 15"],
              ["Chambery", "Helicopter ~25 min", "Car ~1h 20"],
              ["Lyon", "Helicopter ~55 min", "Car ~2h 40"],
            ].map(([city, a, b]) => (
              <div key={city} className="pt-5 border-t border-[var(--color-border)]">
                <h3 className="font-editorial text-[22px] text-[var(--color-text-primary)]">{city}</h3>
                <p className="text-[14px] text-[var(--color-text-muted)] mt-3">{a}</p>
                <p className="text-[14px] text-[var(--color-text-muted)] mt-1">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-[88px] bg-[var(--color-bg-surface)]">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-12 text-center">
          <h2 className="font-editorial text-[26px] lg:text-[34px] text-white bg-[var(--color-bg-dark,#02101f)] py-16 lg:py-24 px-6">
            Planning a winter in Courchevel?
            <span className="block text-[16px] font-body font-normal tracking-normal mt-5 text-white/75">
              Tell us the week and we will take it from there.
            </span>
            <button
              type="button"
              onClick={openEnquiry}
              className="luxury-btn-light inline-flex mt-8"
            >
              Make an Enquiry
            </button>
          </h2>
        </div>
      </section>
    </>
  );
}
