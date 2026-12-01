"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { EvenComponent, HeroSkeleton } from "@/components/ds/DsLoader";
import { useOpenEnquiry } from "@/lib/useOpenEnquiry";
import { HomeTestimonials } from "@/components/home/HomeDsSections";
import { featuredJournal } from "@/lib/magazine";
import { HOME_CHALETS, HOME_HOTELS, HOME_VILLAS } from "@/lib/catalog-home";
import { townName } from "@/lib/townName";

type StayTab = "chalets" | "villas" | "hotels";

type StaySlide = {
  slug: string;
  title: string;
  location: string;
  image: string;
  href: string;
};

/** Matches EVEN Website.dc.html STAY_HOTELS + STAY_COPY / HREFS / LABELS. */
const STAY_HOTELS = HOME_HOTELS;

const STAY_COPY: Record<StayTab, string> = {
  chalets:
    "Private luxury chalets in the mountains, with the slopes at your doorstep and everything you need within.",
  villas:
    "Private luxury villas in the sun, where mornings start by the pool and the sea is never far away.",
  hotels:
    "Luxury hotels in remarkable settings, with thoughtful service and everything taken care of from the moment you arrive.",
};

const STAY_HREFS: Record<StayTab, string> = {
  chalets: "/winter?tab=Stay&sub=chalets",
  villas: "/summer?tab=Stay&sub=villas",
  hotels: "/winter?tab=Stay&sub=hotels",
};

const STAY_LABELS: Record<StayTab, string> = {
  chalets: "View all chalets",
  villas: "View all villas",
  hotels: "View all hotels",
};

const STAY_DETAIL_BASE: Record<StayTab, string> = {
  chalets: "/winter/stay/chalets/",
  villas: "/summer/stay/villas/",
  hotels: "/winter/hotel/",
};

function placeLabel(location: string) {
  return townName({ location });
}

function useQuickEnquiry() {
  return useOpenEnquiry();
}

export function HomePage() {
  const openEnquiry = useQuickEnquiry();
  const [tab, setTab] = useState<StayTab>("chalets");
  const trackRef = useRef<HTMLDivElement>(null);
  const [stayIndex, setStayIndex] = useState(0);
  const journal = featuredJournal();

  const stayItems: StaySlide[] = useMemo(() => {
    if (tab === "hotels") {
      return STAY_HOTELS.map((h) => ({
        ...h,
        href: `/${h.season ?? "winter"}/hotel/${h.slug}`,
      }));
    }
    const list = tab === "chalets" ? HOME_CHALETS : HOME_VILLAS;
    return list.map((i) => ({
      slug: i.slug,
      title: i.title,
      location: i.location,
      image: i.image,
      href: STAY_DETAIL_BASE[tab] + i.slug,
    }));
  }, [tab]);

  const stayMax = Math.max(0, stayItems.length - 3);

  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    if (!card) return;
    const step = card.offsetWidth + 32;
    const idx = Math.round(el.scrollLeft / step);
    setStayIndex(Math.max(0, Math.min(stayMax, idx)));
  }, [stayMax]);

  useEffect(() => {
    trackRef.current?.scrollTo({ left: 0 });
  }, [tab]);

  const selectTab = (next: StayTab) => {
    setTab(next);
    setStayIndex(0);
  };

  useEffect(() => {
    measure();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      el.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [measure, stayItems]);

  const stayScrollTo = (index: number) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    if (!card) return;
    const step = card.offsetWidth + (window.matchMedia("(min-width: 1024px)").matches ? 32 : 24);
    const next = Math.max(0, Math.min(stayMax, index));
    el.scrollTo({ left: next * step, behavior: "smooth" });
    setStayIndex(next);
  };

  const stayTabBase =
    "font-medium uppercase text-[10px] tracking-[0.28em] pb-2 border-b transition-colors duration-300 whitespace-nowrap";
  const tabClass = (t: StayTab) =>
    tab === t
      ? `${stayTabBase} text-[var(--color-text-primary)] border-[var(--color-text-primary)]`
      : `${stayTabBase} text-[var(--color-text-muted)] border-transparent hover:text-[var(--color-action-accent)]`;

  const arrowBase =
    "w-12 h-12 shrink-0 hidden md:inline-flex items-center justify-center rounded-[2px] border border-[var(--color-border)] bg-transparent transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]";
  const arrowClass = (disabled: boolean) =>
    disabled
      ? `${arrowBase} text-[var(--color-disabled-text)] cursor-not-allowed`
      : `${arrowBase} text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)]`;

  const prevDisabled = stayIndex <= 0;
  const nextDisabled = stayIndex >= stayMax;

  return (
    <>
      <div className="even-home-hero">
        <EvenComponent
          name="HeroSection"
          image="/images/home/even-luxury-travel-private-experiences.webp"
          imageAlt="Luxury travel experience overlooking the sea from a private resort"
          title="Private stays. Unique experiences. Handled entirely."
          subtitle="Travel and lifestyle, managed personally from beginning to end."
          ctaText="Quick Enquiry"
          onCtaClick={openEnquiry}
          height="full"
          titleFont="editorial"
          fallback={<HeroSkeleton height="full" />}
        />
      </div>

      <section className="py-16 lg:py-[88px] bg-[var(--color-bg-surface)]">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-12">
          <p className="font-body font-medium text-[10px] uppercase tracking-[0.28em] text-[var(--color-text-muted)] mb-4">
            Collections
          </p>
          <h2 className="luxury-heading font-editorial font-normal text-[26px] lg:text-[34px] leading-[1.1] tracking-[-0.015em] text-[var(--color-text-primary)] mb-10 lg:mb-14">
            One Standard. Every Season.
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-9">
            <Link href="/winter" className="group relative block overflow-hidden aspect-[4/3]">
              <Image
                src="/images/home/luxury-ski-holidays-alps.webp"
                alt="Snow-covered mountains and ski slopes in the Alps during winter"
                fill
                sizes="(max-width:768px) 100vw, 50vw"
                className="object-cover object-[center_35%] transition-transform duration-[1200ms] group-hover:scale-[1.03]"
              />
              <div className="absolute inset-x-0 bottom-0 pt-20 bg-gradient-to-t from-[rgba(2,16,31,0.82)] via-[rgba(2,16,31,0.55)] to-transparent p-8">
                <p className="font-body font-medium text-[10px] uppercase tracking-[0.12em] text-[var(--color-text-on-image)]/75 mb-1.5">
                  Winter
                </p>
                <h3 className="font-editorial font-normal text-[26px] lg:text-[30px] leading-[1.2] tracking-[-0.015em] text-[var(--color-text-on-image)]">
                  Alpine Escapes
                </h3>
              </div>
            </Link>
            <Link href="/summer" className="group relative block overflow-hidden aspect-[4/3]">
              <Image
                src="/images/home/luxury-villa-private-pool-sea-view.webp"
                alt="Luxury villa with private pool, palm trees and sea views during summer"
                fill
                sizes="(max-width:768px) 100vw, 50vw"
                className="object-cover object-[center_60%] transition-transform duration-[1200ms] group-hover:scale-[1.03]"
              />
              <div className="absolute inset-x-0 bottom-0 pt-20 bg-gradient-to-t from-[rgba(2,16,31,0.82)] via-[rgba(2,16,31,0.55)] to-transparent p-8">
                <p className="font-body font-medium text-[10px] uppercase tracking-[0.12em] text-[var(--color-text-on-image)]/75 mb-1.5">
                  Summer
                </p>
                <h3 className="font-editorial font-normal text-[26px] lg:text-[30px] leading-[1.2] tracking-[-0.015em] text-[var(--color-text-on-image)]">
                  Coastal Escapes
                </h3>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-[var(--color-bg-surface)] py-16 lg:py-[88px]">
        <header className="mx-auto max-w-[1280px] px-6 lg:px-12 text-center">
          <p className="font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-muted)]">
            Selected for the Season
          </p>
          <h2 className="font-editorial font-normal leading-[1.1] tracking-[-0.015em] text-[26px] lg:text-[34px] text-[var(--color-text-primary)] mt-4">
            Selected Stays
          </h2>
          <p className="text-[16px] leading-[1.7] text-[var(--color-text-muted)] mt-6 max-w-[520px] mx-auto">
            {STAY_COPY[tab]}
          </p>
        </header>

        <div className="bg-[var(--color-bg-surface)] border-b border-[var(--color-border)] mt-10 lg:mt-12">
          <div className="mx-auto max-w-[1280px] px-6 lg:px-12 h-[60px] flex items-center justify-between gap-6">
            <div className="flex items-center gap-7 lg:gap-9 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              <button type="button" onClick={() => selectTab("chalets")} className={tabClass("chalets")}>
                Chalets
              </button>
              <button type="button" onClick={() => selectTab("villas")} className={tabClass("villas")}>
                Villas
              </button>
              <button type="button" onClick={() => selectTab("hotels")} className={tabClass("hotels")}>
                Hotels
              </button>
            </div>
            <div className="hidden md:flex items-center gap-3 shrink-0">
              <button
                type="button"
                aria-label="Previous stays"
                disabled={prevDisabled}
                onClick={() => stayScrollTo(stayIndex - 1)}
                className={arrowClass(prevDisabled)}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>
              <button
                type="button"
                aria-label="Next stays"
                disabled={nextDisabled}
                onClick={() => stayScrollTo(stayIndex + 1)}
                className={arrowClass(nextDisabled)}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div className="md:mx-auto md:max-w-[1280px] md:px-6 lg:px-12">
          <div ref={trackRef} data-stay-track="true" className="even-stay-track">
            {stayItems.map((item) => (
              <Link key={item.slug} href={item.href} className="even-stay-slide group/slide">
                <div className="even-stay-media">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width:640px) 78vw, (max-width:768px) 340px, 33vw"
                    className="object-cover"
                    priority={item.slug === stayItems[0]?.slug}
                  />
                  <div className="absolute inset-x-0 bottom-0 pt-20 bg-gradient-to-t from-[rgba(2,16,31,0.82)] via-[rgba(2,16,31,0.55)] to-transparent p-7 lg:p-8">
                    <p className="font-body font-medium uppercase text-[10px] tracking-[0.12em] text-white/75">
                      {placeLabel(item.location)}
                    </p>
                    <h3 className="font-editorial font-normal text-[26px] lg:text-[30px] leading-[1.2] tracking-[-0.015em] text-white mt-1.5">
                      {item.title}
                    </h3>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="flex justify-center mt-10 lg:mt-12">
          <Link href={STAY_HREFS[tab]} className="luxury-btn-primary">
            {STAY_LABELS[tab]}
          </Link>
        </div>
      </section>

      <section className="py-16 lg:py-[88px] bg-[var(--color-bg-surface)]">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-12">
          <p className="font-body font-medium text-[10px] uppercase tracking-[0.28em] text-[var(--color-text-muted)] mb-4">
            Travel & Lifestyle
          </p>
          <h2 className="luxury-heading font-editorial font-normal text-[26px] lg:text-[34px] leading-[1.1] tracking-[-0.015em] text-[var(--color-text-primary)] mb-10 lg:mb-14">
            Designed Around How You Travel
          </h2>
          <div className="even-lifestyle-grid">
            {[
              {
                href: "/concierge-services",
                img: "/images/home/courchevel-1850-luxury-ski-resort.webp",
                alt: "Aerial winter view of Courchevel 1850 ski resort and the French Alps",
                title: "Ski Holidays in the Alps",
                sub: "Courchevel, Verbier, St. Moritz",
                kind: "wide" as const,
              },
              {
                href: "/concierge-services",
                img: "/images/home/mediterranean-luxury-summer-destination.webp",
                alt: "Luxury yachts in a Mediterranean harbour during a summer evening",
                title: "Mediterranean Summers",
                sub: "The Riviera, Balearics and Greek Islands",
                kind: "wide" as const,
              },
              {
                href: "/concierge-services",
                img: "/images/home/private-dinner-luxury-travel.webp",
                alt: "Private outdoor dinner overlooking the sea during a luxury summer holiday",
                title: "Private Events & Celebrations",
                sub: "Planned from beginning to end",
                kind: "tile" as const,
              },
              {
                href: "/concierge-services",
                img: "/images/home/private-family-safari-africa.webp",
                alt: "Family on a private safari watching an elephant in the African savannah",
                title: "Family Holidays",
                sub: "Considered for every generation",
                kind: "tile" as const,
              },
              {
                href: "/concierge-services",
                img: "/images/home/private-aircraft-luxury-travel.webp",
                alt: "Private twin-engine aircraft ready for departure",
                title: "Last-Minute Getaways",
                sub: "Complex plans, arranged at short notice",
                kind: "tile" as const,
              },
            ].map((c) => (
              <Link
                key={c.title}
                href={c.href}
                className={`even-lifestyle-card ${c.kind === "wide" ? "even-lifestyle-wide" : "even-lifestyle-tile"}`}
              >
                <Image
                  src={c.img}
                  alt={c.alt}
                  fill
                  sizes="(max-width:768px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 pt-20 bg-gradient-to-t from-[rgba(2,16,31,0.82)] via-[rgba(2,16,31,0.55)] to-transparent p-7">
                  <h3 className="font-editorial font-normal text-[26px] lg:text-[30px] leading-[1.2] tracking-[-0.015em] text-white">
                    {c.title}
                  </h3>
                  <p className="font-body text-[14px] lg:text-[15px] leading-[1.65] mt-1.5 text-white/80">
                    {c.sub}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="bg-[var(--color-bg-surface)]">
        <HomeTestimonials />
      </div>

      <section className="py-16 lg:py-[88px] bg-[var(--color-bg-accent)]">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-stretch">
            <div className="relative border border-[var(--color-border-strong)] px-8 lg:px-12 pt-16 lg:pt-20 pb-10 lg:pb-12">
              <span
                className="absolute -top-[26px] left-1/2 -translate-x-1/2 bg-[var(--color-bg-accent)] px-5 text-[var(--color-text-primary)]"
                aria-hidden
              >
                <svg width="34" height="34" viewBox="0 0 5502.6 5361.7" fill="currentColor" aria-hidden>
                  <path d="M5401.4,4170.1c-26.8-6.5-332.7,231.8-498.4,228.5c-122.1-2.8-319.2-132.2-412-210.3c-39.1-32.9-77.2-65.5-114.1-97.5L3841,3563.5c-295.8-272.4-476-544.8-282.3-998.7C3869.8,1836.7,4855,1558.2,4659.5,571.2c-22.8-114.4-246.9-346.5-356.4-408.6c-38.1-21.5-98.4-55.9-100.2-9.8c-0.3,10.1,94.4,125.8,114.4,166c293.9,599-634,1173.9-936.9,1621.3c-209.7,309.3-309.6,761.6-127.3,1103.2c-248.7-131.9-552.2-111.9-811.1-17.8c-262.9,95.6-473.8,274.6-671.2,465.8c-96.9,93.8-190.6,190.6-285.6,282c-125.5,120.5-268.4,283.2-427.7,417.9c-0.3-0.3,0-0.6-0.3-0.9c-86.1,68.3-174,127.9-262.9,171.9c-44.3,21.5-88.6,39.4-132.8,52.3c-6.1,1.8-12.3,3.7-18.4,4.9c-10.4,3.1-21.8,5.8-32.6,8c-0.9,0.3-1.8,0.6-2.5,0.6c-13.2,2.8-26.4,4.9-39.4,6.8c-2.8,0.3-5.5,0.6-8.6,1.2c-14.4,1.5-28.6,2.8-43.3,3.4c-14.2,0.6-28,0.9-42.1,0.3c-2.8,0.3-5.5,0-8.3-0.3c-13.8-0.3-27.7-1.8-42.1-3.4c-12.9-1.9-25.5-4-38.7-6.8c-5.8-0.9-11.4-2.2-16.9-4c-12-2.8-23.7-5.8-35.7-9.8c-26.8-8.3-53.2-18.8-79.9-32c-12.6-6.5-32.6-19.7-54.1-35.7c-4.3-3.1-8.9-6.5-13.2-9.5c-44.9-32.6-92.2-69.5-98.7-69.2c-2.2,0.3-4,0.3-5.5,0.6c-2.2,0.3-3.7,0.6-4.9,1.2c-1.8,0.6-3.1,1.2-4.3,1.8c-22.5,13.8,6.1,63.3,24.9,96.2c22.8,40,68,95.6,122.7,151c83.3,85.8,188.5,171.3,261.4,198.6c19.1,8.6,38.4,15.7,58.1,20.6c0.6,0,0.9,0.3,1.5,0.3c56.6,16,114.1,17.5,172.5,18.8c41.8,1.2,83.6,0,125.8-4c83.6-8,166.3-25.5,246.3-53.2c88.9-30.4,172.5-74.7,251.5-125.5c78.4-50.1,157.7-103.6,228.4-163.9c445.5-377.9,1138-1418.4,1833.8-1088.5c91.9,43.4,235.5,169.1,372,310.5l528.8,534.4c124.5,137.4,232.1,278.3,272.4,365.9c81.8,179,13.8,292.4-67.3,451.7c-20.3,40-127.9,194.3-126.4,206.3c0.3,6.5,30.1,27.1,39.3,40c225.7-264.4,452.6-530.7,711.2-765.3c41.8-38.1,312.7-234,312.4-258.3C5441.1,4205.5,5407.5,4171.4,5401.4,4170.1z" /><circle cx="2476.8" cy="2267.2" r="342.6"></circle>
                </svg>
              </span>
              <p className="font-body font-medium text-[10px] uppercase tracking-[0.28em] text-[var(--color-text-muted)]">
                Membership
              </p>
              <h2 className="luxury-heading font-editorial font-normal text-[26px] lg:text-[34px] leading-[1.1] tracking-[-0.015em] text-[var(--color-text-primary)] mt-4">
                A Dedicated Concierge, Beyond One Trip
              </h2>
              <p className="font-body text-[15px] lg:text-[16px] leading-[1.7] text-[var(--color-text-muted)] mt-5">
                For clients who prefer everything handled. Membership gives you a dedicated team to
                manage your travel throughout the year, from planning each stay to last-minute
                requests and everything that comes up along the way.
              </p>
              <ul className="mt-8 flex flex-col gap-4">
                {[
                  "Priority access to residences and experiences",
                  "Preferred rates and member benefits",
                  "Ongoing travel planning, support and coordination",
                  "Support before, during and after every trip",
                ].map((t) => (
                  <li
                    key={t}
                    className="flex gap-4 font-body text-[15px] lg:text-[16px] leading-[1.7] text-[var(--color-text-primary)]"
                  >
                    <span
                      className="mt-[9px] w-1 h-1 shrink-0 bg-[var(--color-text-muted)]"
                      aria-hidden
                    />
                    {t}
                  </li>
                ))}
              </ul>
              <div className="flex justify-center mt-10 lg:mt-14">
                <Link href="/membership" className="luxury-btn-primary inline-flex">
                  Explore Membership
                </Link>
              </div>
            </div>
            <div className="relative overflow-hidden aspect-[16/10] lg:aspect-auto lg:min-h-[420px]">
              <Image
                src="/images/home/membership-courchevel-transfer.webp"
                alt="Private helicopter waiting with its pilot on the Courchevel helipad"
                fill
                sizes="(max-width:1024px) 100vw, 50vw"
                className="object-cover object-[50%_60%] scale-[1.22] origin-[50%_58%] lg:object-[78%_50%] lg:scale-100"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-[88px] bg-[var(--color-bg-surface)]">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-12">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-10 lg:mb-14">
            <div>
              <p className="font-body font-medium text-[10px] uppercase tracking-[0.28em] text-[var(--color-text-muted)] mb-4">
                Editorial
              </p>
              <h2 className="luxury-heading font-editorial font-normal text-[26px] lg:text-[34px] leading-[1.1] tracking-[-0.015em] text-[var(--color-text-primary)]">
                From the Journal
              </h2>
            </div>
            <Link
              href="/magazine"
              className="font-body font-medium text-[10px] uppercase tracking-[0.28em] text-[var(--color-text-primary)] hover:text-[var(--color-action-accent)] border-b border-[var(--color-border-strong)] pb-1"
            >
              View All Articles
            </Link>
          </div>
          <div className="flex md:grid md:grid-cols-3 gap-6 lg:gap-9 overflow-x-auto md:overflow-visible snap-x -mr-6 pr-6 md:mr-0 md:pr-0 [scrollbar-width:none]">
            {journal.map((a) => (
              <Link
                key={a.slug}
                href={`/magazine/${a.slug}`}
                className="group block shrink-0 snap-start w-[78vw] sm:w-[340px] md:w-auto"
              >
                <div className="relative overflow-hidden aspect-[3/2]">
                  <Image
                    src={a.image}
                    alt={a.imageAlt}
                    fill
                    sizes="(max-width:768px) 78vw, 33vw"
                    className="object-cover transition-transform duration-[1200ms] group-hover:scale-[1.03]"
                  />
                </div>
                <p className="font-body font-medium text-[10px] uppercase tracking-[0.28em] text-[var(--color-text-muted)] mt-5 mb-2">
                  {a.category}
                </p>
                <h3 className="font-editorial font-normal text-[19px] lg:text-[22px] leading-[1.3] tracking-[-0.01em] text-[var(--color-text-primary)] group-hover:text-[var(--color-action-accent)]">
                  {a.title}
                </h3>
                <p className="font-body text-[15px] lg:text-[16px] leading-[1.7] text-[var(--color-text-muted)] mt-3">
                  {a.excerpt}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
