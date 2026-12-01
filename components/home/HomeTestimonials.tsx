"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

/** Matches the TestimonialsSection in the client's EVEN Website design file. */
const TESTIMONIALS = [
  {
    image: "/images/home/testimonials/testimonial-st-tropez-port.webp",
    alt: "View from a private boat overlooking a marina with sailing yachts and waterfront residences in Saint-Tropez.",
    location: "St. Tropez, Summer",
    quote:
      "Everything was perfect. We loved the hotels, restaurants and beach clubs, and we felt so welcomed everywhere we went. The surprise you arranged was incredibly special. We had time to relax, enjoy ourselves and reconnect as a couple.",
    client: "Client, New York",
  },
  {
    image: "/images/home/testimonials/testimonial-courchevel-chalet.webp",
    alt: "Aerial view of a mountain chalet surrounded by snow-covered pine forests and ski slopes in Courchevel.",
    location: "Courchevel, Winter",
    quote:
      "Thank you for such a wonderful week with our family. Your patience, kindness and the way you made everyone feel comfortable made such a difference. We enjoyed every moment together.",
    client: "Client, São Paulo",
  },
  {
    image: "/images/home/testimonials/testimonial-capri-faraglioni.webp",
    pos: "center 88%",
    alt: "Private luxury yacht cruising past the iconic Faraglioni rock formations in Capri, Italy.",
    location: "Multi-Destination, Summer",
    quote: "Nothing would have been possible without you. You make everything easy and so much more fun.",
    client: "Client, Miami",
  },
  {
    image: "/images/home/testimonials/testimonial-st-moritz-night.webp",
    pos: "center 85%",
    alt: "Panoramic evening view of St. Moritz, with illuminated alpine buildings, a frozen lake and snow-covered mountains.",
    location: "St. Moritz, Winter",
    quote:
      "You truly felt like friends rather than a team organising our holiday. Your warmth and kindness made every moment memorable, and having you there made everything feel so easy. I’m so thankful our paths crossed.",
    client: "Client, Abu Dhabi",
  },
  {
    image: "/images/home/testimonials/testimonial-ibiza-villa.webp",
    alt: "Private villa in Ibiza featuring a swimming pool, landscaped gardens and sunset views over the surrounding hills.",
    location: "Ibiza, Summer",
    quote:
      "Thank you for taking care of all the arrangements and the little details that made our stay so special. The thoughtful gifts were such a lovely surprise. A week to remember.",
    client: "Client, Riyadh",
  },
];

const AUTOPLAY_MS = 7000;

export default function HomeTestimonials() {
  const [index, setIndex] = useState(0);
  const total = TESTIMONIALS.length;
  const prev = () => setIndex((i) => (i - 1 + total) % total);
  const next = () => setIndex((i) => (i + 1) % total);

  // Restarts whenever the slide changes, so using the arrows gives a full 7 seconds on that slide.
  useEffect(() => {
    const id = setTimeout(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % total);
    }, AUTOPLAY_MS);
    return () => clearTimeout(id);
  }, [index, total]);

  const drag = useRef<{ x: number; y: number } | null>(null);
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(e.clientY - d.y)) return;
    if (dx < 0) next();
    else prev();
  };

  return (
    <section className="py-16 lg:py-[88px]">
      <div className="mx-auto max-w-6xl px-6 lg:px-12">
        <div className="text-center mb-10">
          <p className="uppercase font-medium text-[10px] tracking-[0.25em] text-[var(--color-text-muted)] mb-4">
            Testimonials
          </p>
          <h2 className="font-editorial font-normal leading-[1.15] text-[26px] lg:text-[34px] text-[var(--color-text-primary)] mb-3">
            Why Clients Return
          </h2>
          <p className="text-[16px] leading-[1.78] text-[var(--color-text-muted)]">
            Experiences shared by those who travel with EVEN.
          </p>
        </div>

        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Testimonials"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              prev();
            }
            if (e.key === "ArrowRight") {
              e.preventDefault();
              next();
            }
          }}
          className="relative mx-auto max-w-[640px] outline-none"
        >
          {/* Slides share one grid cell, so the section keeps the height of the longest quote. */}
          <div className="grid" aria-live="polite">
            {TESTIMONIALS.map((t, i) => (
              <div
                key={t.location}
                aria-hidden={i !== index}
                className={`col-start-1 row-start-1 transition-[opacity,visibility] duration-500 ${
                  i === index ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"
                }`}
              >
                <div
                  className="testimonial-image relative overflow-hidden w-full rounded-[2px] touch-pan-y select-none"
                  onPointerDown={(e) => {
                    drag.current = { x: e.clientX, y: e.clientY };
                  }}
                  onPointerUp={onPointerUp}
                  onPointerCancel={() => {
                    drag.current = null;
                  }}
                >
                  <Image
                    src={t.image}
                    alt={t.alt}
                    fill
                    draggable={false}
                    sizes="(max-width:688px) 100vw, 640px"
                    className="object-cover"
                    style={t.pos ? { objectPosition: t.pos } : undefined}
                  />
                </div>
                <p className="font-body font-medium uppercase text-center text-[11px] tracking-[0.12em] text-[var(--color-text-muted)] mt-4 mb-2.5">
                  {t.location}
                </p>
                <blockquote
                  className="font-body font-light text-center mx-auto max-w-[560px] text-[16px] lg:text-[18px] leading-[1.75] tracking-[0.005em] text-[var(--color-text-primary)] mb-4"
                  style={{ minHeight: "3em" }}
                >
                  “{t.quote}”
                </blockquote>
                <p className="font-body text-center text-[13px] text-[var(--color-text-muted)] mb-6">{t.client}</p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-1">
            <SliderArrow dir={-1} onClick={prev} label="Previous testimonial" />
            <span className="relative block w-[160px] h-px mx-2 bg-[var(--color-border)]" aria-hidden>
              <span
                className="absolute top-0 h-px bg-[var(--color-text-primary)] transition-[left] duration-500"
                style={{ left: `${(index * 100) / total}%`, width: `${100 / total}%` }}
              />
            </span>
            <SliderArrow dir={1} onClick={next} label="Next testimonial" />
          </div>
        </div>
      </div>
    </section>
  );
}

function SliderArrow({ dir, onClick, label }: { dir: 1 | -1; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="w-11 h-11 shrink-0 inline-flex items-center justify-center bg-transparent border-0 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={dir < 0 ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
      </svg>
    </button>
  );
}
