"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { EvenComponent } from "@/components/ds/DsLoader";
import EvenWorldMap from "@/components/EvenWorldMap";
import type { BrandContent } from "@/lib/brand";

const WORLD = [
  {
    href: "/winter",
    img: "/images/about/luxury-chalet-courchevel-winter-private-stays.webp",
    alt: "Luxury chalet surrounded by snow in Courchevel",
    pos: "object-center",
    tag: "Private Stays",
    title: "Alpine Chalets",
  },
  {
    href: "/summer",
    img: "/images/about/luxury-villa-mediterranean-sea-view-private-stays.webp",
    alt: "Luxury Mediterranean villa with private pool overlooking the sea",
    pos: "object-[center_70%]",
    tag: "Private Stays",
    title: "Mediterranean Villas",
  },
  {
    href: "/concierge-services",
    img: "/images/about/private-aviation-mountain-transfer-luxury-travel.webp",
    alt: "Private aircraft flying above snow-covered mountains",
    pos: "object-[center_65%]",
    tag: "Aviation",
    title: "Private transfers",
  },
  {
    href: "/concierge-services",
    img: "/images/about/private-dining-experience-luxury-travel.webp",
    alt: "Private dining table prepared for an intimate evening experience",
    pos: "object-[center_45%]",
    tag: "Experiences",
    title: "Dining experiences",
  },
  {
    href: "/concierge-services",
    img: "/images/about/private-events-monaco-luxury-access.webp",
    alt: "Luxury sports cars outside an exclusive venue in Monaco",
    pos: "object-[center_75%]",
    tag: "Access",
    title: "Private Events",
  },
];

const PRINCIPLES = [
  {
    title: "Personal by Design",
    text: "We take the time to understand how you travel, what you value and the details you prefer not to repeat.",
  },
  {
    title: "Relationships Matter",
    text: "The right relationships give us access, flexibility and people we can trust on the ground.",
  },
  {
    title: "One Point of Contact",
    text: "From the first plan to the last-minute request, everything is managed through one relationship.",
  },
];

const REGIONS = [
  {
    season: "Winter",
    title: "The Alps",
    places: [
      ["Courchevel", "France"],
      ["St. Moritz", "Switzerland"],
      ["Gstaad", "Switzerland"],
      ["Megève", "France"],
      ["Verbier", "Switzerland"],
      ["Zermatt", "Switzerland"],
      ["Cortina d'Ampezzo", "Italy"],
    ],
  },
  {
    season: "Summer",
    title: "The Mediterranean",
    places: [
      ["Saint-Tropez", "France"],
      ["Ibiza", "Spain"],
      ["Mykonos", "Greece"],
      ["Monaco", "Monaco"],
      ["Porto Cervo", "Italy"],
      ["Amalfi Coast", "Italy"],
      ["Portofino", "Italy"],
    ],
  },
  {
    season: "Year-Round",
    title: "Around the World",
    places: [
      ["Dubai", "UAE"],
      ["Maldives", "Indian Ocean"],
      ["Seychelles", "Indian Ocean"],
      ["Cape Town & Safari", "South Africa"],
      ["Phuket & Koh Samui", "Thailand"],
      ["St. Barth", "Caribbean"],
      ["New York & Aspen", "USA"],
    ],
  },
] as const;

const eyebrow = "font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-muted)]";
const h2 =
  "font-editorial font-normal leading-[1.1] tracking-[-0.015em] text-[26px] lg:text-[34px] text-[var(--color-text-primary)]";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export default function AboutPage(_props: { brand: BrandContent }) {
  const railRef = useRef<HTMLDivElement>(null);

  /** Scroll the "Our World" rail by one card. */
  const stepRail = (dir: 1 | -1) => {
    const el = railRef.current;
    if (!el) return;
    const card = el.querySelector("a");
    el.scrollBy({ left: dir * (card ? card.offsetWidth + 24 : el.clientWidth * 0.8), behavior: "smooth" });
  };

  return (
    <>
      <div className="even-about-hero">
        <EvenComponent
          name="HeroSection"
          image="/images/about/luxury-travel-lifestyle-dubai.webp"
          imageAlt="Luxury private residence overlooking the Dubai skyline"
          eyebrow="EVEN Luxury Experiences"
          title="A Private Travel & Lifestyle Company"
          subtitle="Built around personal relationships, trusted access and a more considered way to travel."
          height="tall"
        />
      </div>

      <section className="py-20 lg:py-[120px] bg-[var(--color-bg-surface)]">
        <div className="mx-auto max-w-[820px] px-6 lg:px-12">
          <p className={`${eyebrow} mb-6`}>Our Philosophy</p>
          <h2 className={`${h2} mb-10 lg:mb-12 text-balance`}>Travel should feel personal.</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-14 pt-10 border-t border-[var(--color-border)]">
            <p className="text-[16px] leading-[1.7] text-[var(--color-text-muted)]">
              <strong className="font-medium text-[var(--color-text-primary)]">
                EVEN is a private travel and lifestyle company
              </strong>{" "}
              built around long-standing relationships, personal service and a deep understanding of how our
              clients travel.
            </p>
            <div>
              <p className="text-[16px] leading-[1.7] text-[var(--color-text-muted)] mb-5">
                We manage stays, experiences, transport and the details around them through one trusted point of
                contact.
              </p>
              <p className="text-[16px] leading-[1.7] text-[var(--color-text-primary)]">
                The longer we work together, the less you need to explain.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-[88px] bg-[var(--color-bg-accent)] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] gap-10 lg:gap-14 items-center">
          <div className="px-6 lg:pl-12 lg:pr-0">
            <p className={eyebrow}>Our World</p>
            <h2 className={`${h2} mt-4`}>Every detail. Every season.</h2>
            <p className="text-[15px] lg:text-[16px] leading-[1.7] text-[var(--color-text-muted)] mt-6">
              From alpine winters to Mediterranean summers, we manage the places you stay, the way you move and the
              experiences that shape your time away.
            </p>
            <div className="hidden md:flex items-center gap-3 mt-9">
              {([-1, 1] as const).map((dir) => (
                <button
                  key={dir}
                  type="button"
                  onClick={() => stepRail(dir)}
                  aria-label={dir < 0 ? "Previous" : "Next"}
                  className="w-12 h-12 shrink-0 inline-flex items-center justify-center rounded-[2px] border border-[var(--color-border)] bg-transparent text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)] transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d={dir < 0 ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
                  </svg>
                </button>
              ))}
            </div>
          </div>

          <div
            ref={railRef}
            className="flex gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory pl-6 pr-6 scroll-pl-6 lg:pl-0 lg:pr-12 lg:scroll-pl-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {WORLD.map((w) => (
              <Link
                key={w.title}
                href={w.href}
                className="group relative block shrink-0 snap-start w-[300px] sm:w-[360px] lg:w-[440px] overflow-hidden aspect-[4/5] lg:aspect-[3/4]"
              >
                <Image
                  src={w.img}
                  alt={w.alt}
                  fill
                  sizes="(max-width:640px) 300px, (max-width:1024px) 360px, 440px"
                  className={`object-cover ${w.pos} transition-transform duration-[1200ms] group-hover:scale-[1.03]`}
                />
                <div className="absolute inset-x-0 bottom-0 pt-20 bg-gradient-to-t from-[rgba(2,16,31,0.82)] via-[rgba(2,16,31,0.55)] to-transparent p-7">
                  <p className="font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-on-image-muted)] mb-2">
                    {w.tag}
                  </p>
                  <h3 className="font-editorial font-normal text-[26px] lg:text-[30px] leading-[1.2] tracking-[-0.015em] text-[var(--color-text-on-image)]">
                    {w.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-[88px] bg-[var(--color-bg-surface)]">
        <div className="mx-auto max-w-[860px] px-6 lg:px-12 text-center">
          <p className="font-editorial font-normal text-[26px] lg:text-[34px] leading-[1.5] text-[var(--color-text-primary)]">
            EVEN operates as a private travel office for a select group of clients.
          </p>
          <Link
            href="/membership"
            className="inline-flex items-center gap-2 font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-primary)] hover:text-[var(--color-action-accent)] border-b border-[var(--color-border-strong)] pb-1 mt-10 lg:mt-14"
          >
            Explore Membership →
          </Link>
          <p className="text-[16px] leading-[1.7] text-[var(--color-text-muted)] mt-10 lg:mt-14 text-left">
            Our clients come to us for more than individual bookings. Over time, we learn how they travel, where
            they prefer to stay and the details that matter to them, allowing us to manage each journey with less
            effort on their part.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-[88px] bg-[var(--color-bg-accent)]">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-12">
          <p className={`${eyebrow} mb-4`}>The EVEN Approach</p>
          <h2 className={`${h2} mb-10 lg:mb-14`}>Defined by three principles.</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-14">
            {PRINCIPLES.map((p, i) => (
              <div key={p.title} className="pt-6 border-t border-[var(--color-border)]">
                <p className="font-medium text-[10px] tracking-[0.28em] text-[var(--color-text-muted)] mb-5">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="font-editorial font-normal text-[22px] lg:text-[26px] leading-[1.25] tracking-[-0.012em] text-[var(--color-text-primary)] mb-3">
                  {p.title}
                </h3>
                <p className="text-[15px] lg:text-[16px] leading-[1.7] text-[var(--color-text-muted)]">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-[88px] bg-[var(--color-bg-surface)] border-t border-[var(--color-border)]">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-12">
          <header className="text-center max-w-[720px] mx-auto">
            <p className={eyebrow}>Where We Work</p>
            <h2 className={`${h2} mt-5 lg:mt-6`}>Our Most Popular Destinations</h2>
            <p className="text-[16px] leading-[1.7] text-[var(--color-text-muted)] mt-6">
              These are the destinations our clients request most often, from winter in the Alps to summer in the
              Mediterranean and year-round destinations around the world. Our concierge services are available
              worldwide.
            </p>
          </header>

          <div className="mt-12 lg:mt-16 mx-auto max-w-[1040px]">
            <EvenWorldMap />
          </div>

          <div className="mt-12 lg:mt-16 grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 lg:gap-12">
            {REGIONS.map((r) => (
              <div key={r.season}>
                <p className={eyebrow}>{r.season}</p>
                <h3 className="font-editorial font-normal text-[22px] lg:text-[26px] leading-[1.25] tracking-[-0.012em] text-[var(--color-text-primary)] mt-3">
                  {r.title}
                </h3>
                <ul className="mt-6 border-t border-[var(--color-border)]">
                  {r.places.map(([place, country]) => (
                    <li
                      key={place}
                      className="flex items-baseline justify-between gap-4 py-3.5 border-b border-[var(--color-border)]"
                    >
                      <span className="text-[15px] lg:text-[16px] text-[var(--color-text-primary)]">{place}</span>
                      <span className="font-medium uppercase text-[10px] tracking-[0.2em] text-[var(--color-text-muted)] text-right">
                        {country}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="flex justify-center mt-12 lg:mt-16">
            <Link href="/contact" className="luxury-btn-primary inline-flex">
              Speak with EVEN
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
