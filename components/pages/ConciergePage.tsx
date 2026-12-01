"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { EvenComponent } from "@/components/ds/DsLoader";
import { useOpenEnquiry } from "@/lib/useOpenEnquiry";

const CLIENT_TYPES = [
  "Families",
  "Founders",
  "Executives",
  "Private offices",
  "Athletes",
  "Creatives",
  "Collectors",
];

const SERVICES = [
  {
    img: "/images/concierge/private-dining-luxury-travel-experience.webp",
    alt: "Couple enjoying a private seaside dining experience during a luxury holiday",
    title: "Dining & Reservations",
    pos: "object-[center_75%]",
    sub: "From the table you want to the plans around it.",
  },
  {
    img: "/images/concierge/private-chauffeur-luxury-car-service.webp",
    alt: "Private chauffeur driving a luxury Mercedes for a personalised travel service",
    title: "Private Transport",
    pos: "object-[center_55%]",
    sub: "Drivers, helicopters, aviation and everything in between.",
  },
  {
    img: "/images/concierge/private-yacht-luxury-travel.webp",
    alt: "Private luxury yacht cruising in clear Mediterranean waters",
    title: "Experiences & Access",
    pos: "object-[center_60%]",
    sub: "The right experiences, arranged personally.",
  },
  {
    img: "/images/concierge/private-events-luxury-concierge.webp",
    alt: "Elegant private event dinner arranged by a luxury concierge service",
    title: "Events & Celebrations",
    pos: "object-[center_70%]",
    sub: "From intimate occasions to private events.",
  },
  {
    img: "/images/concierge/private-wellness-luxury-concierge.webp",
    alt: "Private wellness treatment arranged as part of a luxury concierge service",
    title: "Wellness & Personal Services",
    pos: "object-[center_55%]",
    sub: "Treatments, trainers, beauty and in-residence services.",
  },
  {
    img: "/images/concierge/courchevel-private-winter-experiences.webp",
    alt: "Family horse riding in the snow during a private winter experience in Courchevel",
    title: "Family Arrangements",
    pos: "object-[center_65%]",
    sub: "Childcare, instructors and plans for every generation.",
  },
  {
    img: "/images/concierge/private-jet-luxury-travel.webp",
    alt: "Private jet in flight for luxury private air travel",
    title: "Last-Minute Requests",
    pos: "object-[58%_center]",
    sub: "When plans change, we move with them.",
  },
];

export default function ConciergePage() {
  const openEnquiry = useOpenEnquiry();
  const railRef = useRef<HTMLDivElement>(null);

  /** Scroll the "What We Handle" rail by one card. */
  const stepRail = (dir: 1 | -1) => {
    const el = railRef.current;
    if (!el) return;
    const card = el.querySelector("article");
    const gap = parseFloat(getComputedStyle(el).columnGap) || 24;
    el.scrollBy({ left: dir * (card ? card.offsetWidth + gap : el.clientWidth * 0.8), behavior: "smooth" });
  };

  return (
    <>
      <div className="even-tall-hero">
        <EvenComponent
        name="HeroSection"
        image="/images/concierge/private-luxury-safari-concierge-services.webp"
        imageAlt="Family enjoying a private safari experience with a luxury travel concierge"
        title="Private Concierge Services"
        subtitle="Private travel and lifestyle management, from stays and reservations to experiences, transfers and everything around them."
        height="medium"
      />
      </div>

      <section className="py-16 lg:py-[88px] bg-[var(--color-bg-surface)]">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-12 text-center">
          <p className="font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-muted)]">
            Who We Work With
          </p>
          <h2 className="font-editorial font-normal leading-[1.1] tracking-[-0.015em] text-[26px] lg:text-[34px] text-[var(--color-text-primary)] mt-4 max-w-[22ch] mx-auto">
            Our clients are not looking for a travel agent.
          </h2>
          <div className="flex flex-col gap-5 mt-8 max-w-[620px] mx-auto">
            <p className="text-[15px] lg:text-[16px] leading-[1.7] text-[var(--color-text-muted)]">
              They already know where they want to go. What they need is someone who
              handles everything around it, quickly, discreetly and without having to
              explain themselves twice.
            </p>
            <p className="text-[15px] lg:text-[16px] leading-[1.7] text-[var(--color-text-muted)]">
              We work with a select number of private clients, families and their
              teams, allowing every relationship to remain personal.
            </p>
          </div>
          <ul className="flex flex-col mt-10 lg:mt-14 lg:flex-row lg:flex-nowrap lg:items-stretch lg:justify-center">
            {CLIENT_TYPES.map((type) => (
              <li
                key={type}
                className="flex w-full items-center justify-between py-4 border-b border-[var(--color-border)] lg:w-auto lg:shrink-0 lg:flex-col lg:justify-start lg:py-0 lg:px-3 xl:px-6 lg:border-b-0 lg:border-l lg:first:border-l-0"
              >
                <span className="font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-primary)] whitespace-nowrap">
                  {type}
                </span>
                <span
                  className="block w-6 lg:w-8 h-px bg-[var(--color-border-strong)] lg:mt-3"
                  aria-hidden
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-16 lg:py-[88px] bg-[var(--color-bg-surface)]">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-12 mb-10 lg:mb-14 flex items-end justify-between gap-6">
          <div>
            <p className="font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-muted)] mb-4">
              What We Handle
            </p>
            <h2 className="font-editorial font-normal leading-[1.1] tracking-[-0.015em] text-[26px] lg:text-[34px] text-[var(--color-text-primary)]">
              Everything around your stay.
            </h2>
          </div>
          <div className="hidden md:flex items-center gap-3 shrink-0">
            {([-1, 1] as const).map((dir) => (
              <button
                key={dir}
                type="button"
                onClick={() => stepRail(dir)}
                aria-label={dir < 0 ? "Previous services" : "Next services"}
                className="w-11 h-11 shrink-0 inline-flex items-center justify-center rounded-[2px] border border-[var(--color-border)] bg-transparent text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)] transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]"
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
                  <path d={dir < 0 ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
                </svg>
              </button>
            ))}
          </div>
        </div>
        <div className="md:mx-auto md:max-w-[1280px] md:px-6 lg:px-12">
          <div
            ref={railRef}
            className="flex gap-6 lg:gap-8 overflow-x-auto scroll-smooth snap-x snap-mandatory scroll-pl-6 md:scroll-pl-0 px-6 md:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {SERVICES.map((s) => (
              <article
                key={s.title}
                className="w-[78vw] sm:w-[340px] md:w-[calc((100%_-_3rem)/3)] lg:w-[calc((100%_-_4rem)/3)] shrink-0 snap-start"
              >
                <div className="relative overflow-hidden aspect-[4/5]">
                  <Image
                    src={s.img}
                    alt={s.alt}
                    fill
                    sizes="(max-width:640px) 78vw, (max-width:768px) 340px, 33vw"
                    className={`object-cover ${s.pos}`}
                  />
                </div>
                <h3 className="font-editorial font-normal text-[19px] lg:text-[22px] leading-[1.3] tracking-[-0.01em] text-[var(--color-text-primary)] mt-5">
                  {s.title}
                </h3>
                <p className="text-[14px] lg:text-[15px] leading-[1.65] text-[var(--color-text-muted)] mt-3">
                  {s.sub}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-[88px] bg-[var(--color-bg-accent)]">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div>
            <p className="font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-muted)]">
              The Even Difference
            </p>
            <h2 className="font-editorial font-normal leading-[1.1] tracking-[-0.015em] text-[26px] lg:text-[34px] text-[var(--color-text-primary)] mt-6">
              One point of contact.
            </h2>
          </div>
          <div className="flex flex-col gap-7">
            {[
              "Available when it matters, not only during business hours.",
              "Every arrangement confirmed before you ask for an update.",
              "One team coordinating everything from beginning to end.",
            ].map((t) => (
              <p
                key={t}
                className="text-[16px] leading-[1.7] text-[var(--color-text-primary)] pl-6 border-l border-[var(--color-border-strong)]"
              >
                {t}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-[88px] bg-[var(--color-bg-surface)]">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-12">
          <p className="font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-muted)] mb-4">
            Getting Started
          </p>
          <h2 className="font-editorial font-normal leading-[1.1] tracking-[-0.015em] text-[26px] lg:text-[34px] text-[var(--color-text-primary)] mb-10 lg:mb-14">
            How It Begins
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-14">
            {[
              ["01", "Reach out", "Tell us what you have in mind, even if the details are not yet decided."],
              ["02", "We take it from there", "We shape the right options and coordinate everything around them."],
              ["03", "Everything is handled", "From the first confirmation to the moment you return home."],
            ].map(([n, t, d]) => (
              <div key={n} className="pt-6 border-t border-[var(--color-border)]">
                <p className="font-medium text-[10px] tracking-[0.28em] text-[var(--color-text-muted)] mb-5">
                  {n}
                </p>
                <h3 className="font-editorial font-normal text-[22px] lg:text-[26px] leading-[1.25] tracking-[-0.012em] text-[var(--color-text-primary)] mb-3">
                  {t}
                </h3>
                <p className="text-[15px] lg:text-[16px] leading-[1.7] text-[var(--color-text-muted)]">
                  {d}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-[88px] bg-[var(--color-bg-surface)]">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-12">
          <div className="relative overflow-hidden min-h-[440px] lg:min-h-[580px] flex items-center justify-center">
            <Image
              src="/images/concierge/luxury-safari-lodge-africa.webp"
              alt="Luxury safari lodge overlooking the African landscape at sunset"
              fill
              className="object-cover"
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[rgba(2,16,31,0.78)] via-[rgba(2,16,31,0.7)] to-[rgba(2,16,31,0.62)]" />
            <div className="relative text-center px-7 lg:px-16 py-14 lg:py-20 max-w-[760px] flex flex-col items-center">
              <p className="font-medium uppercase text-[10px] tracking-[0.28em] text-white/70">
                Private Concierge
              </p>
              <h2 className="font-editorial font-normal leading-[1.1] tracking-[-0.015em] text-[26px] lg:text-[34px] text-white mt-5 lg:mt-6">
                Tell us what you have in mind.
              </h2>
              <p className="text-[16px] leading-[1.7] text-white/75 mt-6 lg:mt-7 max-w-[460px]">
                We&apos;ll take care of everything from there.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4 mt-9 lg:mt-11">
                <button
                  type="button"
                  onClick={openEnquiry}
                  className="font-medium uppercase text-[10px] tracking-[0.28em] leading-none rounded-[2px] inline-flex items-center h-12 px-8 even-cta-frost text-white border"
                >
                  Quick Enquiry
                </button>
                <Link
                  href="/membership"
                  className="font-medium uppercase text-[10px] tracking-[0.28em] leading-none rounded-[2px] inline-flex items-center h-12 px-8 text-white border border-white/35 hover:bg-white/10 transition-colors"
                >
                  Explore Membership
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
