"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EvenComponent } from "@/components/ds/DsLoader";

const TABS = [
  {
    label: "Lifestyle Management",
    image: "/images/membership/family-luxury-stay-lifestyle-management.webp",
    alt: "Family enjoying time together during a private luxury stay",
    body: "Beyond travel, we coordinate the people, services and arrangements that keep your day-to-day life running smoothly.",
    chips: ["Household & Staff", "Family & Education", "Health & Wellness", "Property & Relocation"],
  },
  {
    label: "Travel Planning",
    image: "/images/membership/private-helicopter-coastal-travel.webp",
    alt: "View of the coastline from a private helicopter",
    body: "From a weekend away to a full season of travel, we plan and coordinate every journey around you.",
    chips: ["Stays", "Private Aviation", "Yachts & Transport", "Itineraries & Experiences"],
  },
  {
    label: "Access & Reservations",
    image: "/images/membership/courchevel-mountain-restaurant-dining.webp",
    alt: "Guests dining at a mountain restaurant in Courchevel",
    body: "From the right table to the most exclusive events, we use our network to open doors and secure access wherever possible.",
    chips: ["Restaurants & Beach Clubs", "Sporting Events", "Fashion & Culture", "Private Events & Experiences"],
  },
  {
    label: "Member Benefits",
    image: "/images/membership/luxury-seaside-hotel-stay.webp",
    alt: "Guest enjoying a luxury seaside hotel stay",
    body: "Preferential rates and added privileges through the hotels, properties and partners we work with.",
    chips: ["Preferential Rates", "Room & Suite Upgrades", "Hotel & Resort Benefits", "Flexible Arrival & Departure"],
  },
];

const LEVELS = [
  {
    title: "Signature",
    body: "For those who want dedicated support for their travel throughout the year.",
    items: ["Travel planning and coordination", "Access to curated experiences", "Concierge support on request"],
  },
  {
    title: "Prestige",
    body: "For frequent travellers who want every journey managed through one ongoing relationship.",
    items: [
      "Ongoing travel and lifestyle management",
      "Dedicated personal concierge",
      "Priority access and upgrades",
      "Global support, whenever required",
    ],
  },
  {
    title: "Sovereign",
    body: "For those who want EVEN to manage not only their travel, but their wider lifestyle.",
    items: [
      "Personal team of specialists",
      "Unlimited global support",
      "Access to private networks and opportunities",
      "Tailored solutions across all areas of life",
    ],
  },
];

/** Copy from EVEN_Membership_Case_Studies.docx. */
const PROOFS = [
  {
    tag: "Event Access",
    title: "Monaco Grand Prix VIP Paddock access secured",
    sub: "Exclusive access to one of the world’s most prestigious sporting events, with every arrangement handled.",
    img: "/images/membership/handled/monaco-grand-prix-vip-paddock-access.webp",
    alt: "VIP hospitality terrace overlooking the Monaco Grand Prix circuit, with Formula 1 cars and luxury yachts in the harbour.",
  },
  {
    tag: "Private Aviation",
    title: "Private jet and helicopter transfers arranged overnight for an exclusive party in Ibiza",
    sub: "From the initial request to arrival in Ibiza, every detail coordinated for a seamless journey.",
    img: "/images/membership/handled/private-jet-charter-luxury-travel.webp",
    alt: "White private jet flying over the Mediterranean Sea, representing exclusive private aviation and luxury travel arrangements.",
  },
  {
    tag: "Travel Management",
    title: "Over 10 international trips across four continents for a single client",
    sub: "Flights, accommodation, transfers and travel arrangements managed through one dedicated point of contact.",
    img: "/images/membership/handled/luxury-travel-management-private-villa.webp",
    alt: "Luxury Mediterranean villa with a private infinity pool overlooking the sea.",
  },
  {
    tag: "Private Residences",
    title: "Off-market chalet secured in Courchevel during peak season",
    sub: "A last-minute request fulfilled through our network of trusted property partners.",
    img: "/images/membership/handled/courchevel-luxury-chalet-private-residence.webp",
    alt: "Luxury chalet living room in Courchevel featuring panoramic windows, alpine interiors and views of the snow-covered French Alps.",
  },
  {
    tag: "Exclusive Events",
    title: "Private access to Europe’s most exclusive summer events",
    sub: "Invitations and arrangements coordinated across multiple destinations throughout the summer season.",
    img: "/images/membership/handled/exclusive-fashion-show-vip-event-access.webp",
    alt: "Model walking the runway at an exclusive fashion show, with guests seated alongside the catwalk.",
  },
];

export default function MembershipPage() {
  const router = useRouter();
  const [tab, setTab] = useState(0);
  const [proof, setProof] = useState(0);
  const active = TABS[tab];

  return (
    <>
      <div className="even-tall-hero">
        <EvenComponent
        name="HeroSection"
        image="/images/membership/luxury-travel-membership-private-concierge.webp"
        imageAlt="Luxury travel membership with private concierge service and personalised experiences worldwide"
        title="Your Private Travel & Lifestyle Office"
        subtitle="A lasting relationship built around how you travel and live."
        ctaText="Apply for Membership"
        onCtaClick={() => router.push("/apply")}
        height="medium"
      />
      </div>

      <section className="py-16 lg:py-[88px] bg-[var(--color-bg-surface)]">
        <div className="mx-auto max-w-[1080px] px-6 lg:px-12 text-center">
          <p className="font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-muted)] mb-4">
            Who It&apos;s For
          </p>
          <h2 className="font-editorial font-normal leading-[1.1] tracking-[-0.015em] text-[26px] lg:text-[34px] text-[var(--color-text-primary)] max-w-[24ch] mx-auto">
            For those who travel often enough to want things handled differently.
          </h2>
          <div className="flex flex-col gap-5 mt-8 lg:mt-10 max-w-[720px] mx-auto">
            <p className="text-[15px] lg:text-[16px] leading-[1.7] text-[var(--color-text-muted)]">
              You value having one team that already knows how you travel, what you prefer
              and what matters to you.
            </p>
            <p className="text-[15px] lg:text-[16px] leading-[1.7] text-[var(--color-text-muted)]">
              Instead of starting again with every trip, you have an ongoing relationship
              ready whenever you need it.
            </p>
          </div>
          <p className="font-editorial text-[22px] leading-[1.5] text-[var(--color-text-primary)] mt-10 lg:mt-14">
            That is what Membership is designed for.
          </p>
        </div>
      </section>

      <section className="pt-12 lg:pt-[64px] pb-0 bg-[var(--color-bg-accent)] border-t border-[var(--color-border)]">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-12">
          <p className="font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-muted)] mb-4">
            What We Do
          </p>
          <h2 className="font-editorial font-normal leading-[1.1] tracking-[-0.015em] text-[26px] lg:text-[34px] text-[var(--color-text-primary)]">
            What Membership Covers
          </h2>
          <p className="text-[15px] lg:text-[16px] leading-[1.7] text-[var(--color-text-muted)] mt-5 max-w-[560px]">
            Four areas of support, managed through one relationship with EVEN.
          </p>
          <div className="flex overflow-x-auto mt-10 lg:mt-14 border-t border-[var(--color-border)] [scrollbar-width:none]">
            {TABS.map((t, i) => (
              <button
                key={t.label}
                type="button"
                onClick={() => setTab(i)}
                className={`shrink-0 px-5 py-4 font-medium uppercase text-[10px] tracking-[0.18em] border-b-2 transition-colors ${
                  i === tab
                    ? "text-[var(--color-text-primary)] border-[var(--color-text-primary)]"
                    : "text-[var(--color-text-muted)] border-transparent hover:text-[var(--color-action-accent)]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div className="relative h-[560px] lg:h-[520px] overflow-hidden">
          <Image src={active.image} alt={active.alt} fill className="object-cover" sizes="100vw" />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to top right, rgba(2,24,44,0.94) 0%, rgba(2,24,44,0.66) 46%, rgba(2,24,44,0.12) 100%)",
            }}
          />
          <div className="absolute inset-0 flex items-end lg:items-center">
            <div className="mx-auto w-full max-w-[1280px] px-6 lg:px-12 pb-12 lg:pb-0">
              <h3 className="font-editorial font-normal text-[22px] lg:text-[26px] leading-[1.25] tracking-[-0.012em] text-white">
                {active.label}
              </h3>
              <p className="text-[15px] lg:text-[16px] leading-[1.7] text-white/75 mt-4 mb-7 max-w-[560px]">
                {active.body}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 max-w-[640px]">
                {active.chips.map((c) => (
                  <span
                    key={c}
                    className="text-[11px] tracking-[0.14em] uppercase text-white py-3 border-t border-white/18"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-[88px] bg-[var(--color-bg-accent)]">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-12">
          <p className="font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-muted)] mb-4">
            Levels
          </p>
          <h2 className="font-editorial font-normal leading-[1.1] tracking-[-0.015em] text-[26px] lg:text-[34px] text-[var(--color-text-primary)]">
            Membership Levels
          </h2>
          <p className="text-[16px] leading-[1.7] text-[var(--color-text-muted)] mt-5 max-w-[720px] mb-10 lg:mb-14">
            Three levels of membership, designed around how much you want EVEN to manage.
          </p>
          <div className="flex gap-6 lg:gap-9 overflow-x-auto snap-x md:grid md:grid-cols-3 md:overflow-visible [scrollbar-width:none]">
            {LEVELS.map((l) => (
              <article
                key={l.title}
                className="luxury-card flex flex-col p-8 lg:p-10 w-[88%] shrink-0 snap-start md:w-auto border border-[var(--color-border)] bg-[var(--color-bg-surface)]"
              >
                <h3 className="font-editorial font-normal text-[22px] lg:text-[26px] leading-[1.25] tracking-[-0.012em] text-[var(--color-text-primary)] mb-4">
                  {l.title}
                </h3>
                <p className="text-[15px] lg:text-[16px] leading-[1.7] text-[var(--color-text-muted)] mb-8 lg:mb-10">
                  {l.body}
                </p>
                <ul className="flex flex-col gap-3">
                  {l.items.map((item) => (
                    <li
                      key={item}
                      className="text-[15px] lg:text-[16px] leading-[1.7] text-[var(--color-text-primary)] pb-3 border-b border-[var(--color-border)]"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <div className="flex flex-col items-center text-center gap-6 mt-10 lg:mt-14">
            <p className="text-[15px] lg:text-[16px] leading-[1.7] text-[var(--color-text-muted)]">
              Membership details and availability are discussed privately.
            </p>
            <Link href="/apply" className="luxury-btn-primary text-center">
              Apply for Membership
            </Link>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-[56px] bg-[var(--color-bg-surface)]">
        <div className="mx-auto max-w-[1080px] px-6 lg:px-12">
          <header className="text-center">
            <h2 className="font-editorial font-normal leading-[1.1] tracking-[-0.015em] text-[26px] lg:text-[34px] text-[var(--color-text-primary)]">
              What We&apos;ve Handled
            </h2>
            <p className="text-[15px] lg:text-[16px] leading-[1.7] text-[var(--color-text-muted)] mt-3">
              A look at the requests our clients trust EVEN to manage.
            </p>
          </header>
          {/* Slides share one grid cell, so the section keeps the height of the tallest and only cross-fades. */}
          <div className="mt-7 lg:mt-9 grid">
            {PROOFS.map((item, i) => (
              <div
                key={item.title}
                aria-hidden={i !== proof}
                className={`col-start-1 row-start-1 h-full transition-opacity duration-500 ease-out ${
                  i === proof ? "opacity-100" : "opacity-0 pointer-events-none invisible"
                }`}
              >
                <div className="h-full grid grid-cols-1 grid-rows-[1fr_auto] lg:grid-rows-1 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-6 lg:gap-9 items-center">
                  <div className="self-stretch flex flex-col lg:pr-6 lg:pt-10 lg:pb-2">
                    <p className="font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-muted)] mb-3">
                      <span className="text-[var(--color-text-primary)]">{String(i + 1).padStart(2, "0")}</span> — {item.tag}
                    </p>
                    <h3 className="font-editorial font-normal text-[22px] lg:text-[26px] leading-[1.25] tracking-[-0.012em] text-[var(--color-text-primary)]">
                      {item.title}
                    </h3>
                    <p className="text-[15px] lg:text-[16px] leading-[1.7] text-[var(--color-text-muted)] mt-3">
                      {item.sub}
                    </p>
                    <div className="flex items-center gap-1 mt-auto pt-7 -ml-[14px]">
                      <button
                        type="button"
                        aria-label="Previous"
                        onClick={() => setProof((p) => (p - 1 + PROOFS.length) % PROOFS.length)}
                        className="w-11 h-11 shrink-0 inline-flex items-center justify-center bg-transparent border-0 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors duration-300"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <path d="m15 18-6-6 6-6" />
                        </svg>
                      </button>
                      <span className="relative block w-[160px] h-px mx-2 bg-[var(--color-border)]" aria-hidden>
                        <span
                          className="absolute top-0 h-px bg-[var(--color-text-primary)] transition-[left] duration-500"
                          style={{ left: `${(proof * 100) / PROOFS.length}%`, width: `${100 / PROOFS.length}%` }}
                        />
                      </span>
                      <button
                        type="button"
                        aria-label="Next"
                        onClick={() => setProof((p) => (p + 1) % PROOFS.length)}
                        className="w-11 h-11 shrink-0 inline-flex items-center justify-center bg-transparent border-0 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors duration-300"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <path d="m9 18 6-6-6-6" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <div className="relative overflow-hidden aspect-[16/10] lg:aspect-[16/9] lg:max-h-[300px]">
                    <Image
                      src={item.img}
                      alt={item.alt}
                      fill
                      className="object-cover"
                      sizes="(max-width:1024px) 100vw, 50vw"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-[88px] bg-[var(--color-bg-surface)]">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-12">
          <div className="relative overflow-hidden min-h-[400px] flex items-center justify-center">
            <Image
              src="/images/membership/luxury-seaside-terrace-champagne.webp"
              alt="Champagne overlooking the Mediterranean from a private seaside terrace"
              fill
              className="object-cover"
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-[rgba(2,16,31,0.7)]" />
            <div className="relative text-center px-6 py-16 max-w-[640px]">
              <h2 className="font-editorial text-[26px] lg:text-[34px] text-white leading-[1.1]">
                Apply for Private Membership
              </h2>
              <p className="text-white/75 mt-5 text-[16px] leading-[1.7]">
                Begin a conversation about how EVEN can manage your travel and lifestyle.
              </p>
              <Link href="/apply" className="luxury-btn-light inline-flex mt-8">
                Begin Application
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
