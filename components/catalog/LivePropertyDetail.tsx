"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { EvenComponent } from "@/components/ds/DsLoader";
import { PropertyGallery } from "@/components/catalog/PropertyGallery";
import { SkiMap } from "@/components/catalog/SkiMap";
import type { StayProperty } from "@/lib/cimalpes/types";

const OVERVIEW_PREVIEW_LINES = 6;
const FEATURES_PREVIEW = 12;

function MoreToggle({
  expanded,
  onClick,
  more,
  less,
}: {
  expanded: boolean;
  onClick: () => void;
  more: string;
  less: string;
}) {
  return (
    <button
      type="button"
      aria-expanded={expanded}
      onClick={onClick}
      className="mt-5 font-body font-medium uppercase text-[10px] tracking-[0.28em] pb-1 border-b border-[var(--color-border-strong)] text-[var(--color-text-primary)] hover:text-[var(--color-action-accent)] transition-colors duration-300"
    >
      {expanded ? less : more}
    </button>
  );
}

/** Clamps long descriptions; the toggle only appears when the text actually overflows. */
function ExpandableOverview({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);

  useLayoutEffect(() => {
    const measure = () => {
      const el = ref.current;
      if (el && !expanded) setOverflows(el.scrollHeight > el.clientHeight + 1);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [text, expanded]);

  return (
    <>
      <p
        ref={ref}
        className="max-w-2xl"
        style={{
          fontSize: "16px",
          lineHeight: "1.7",
          fontWeight: 400,
          color: "var(--color-text-muted)",
          ...(expanded
            ? {}
            : {
                display: "-webkit-box",
                WebkitBoxOrient: "vertical" as const,
                WebkitLineClamp: OVERVIEW_PREVIEW_LINES,
                overflow: "hidden",
              }),
        }}
      >
        {text}
      </p>
      {overflows ? (
        <MoreToggle
          expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
          more="See more"
          less="See less"
        />
      ) : null}
    </>
  );
}

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="mt-16">
      <p
        className="uppercase mb-6"
        style={{
          fontSize: "11px",
          letterSpacing: "0.14em",
          color: "var(--color-text-muted)",
          fontWeight: 500,
        }}
      >
        {label}
      </p>
      {children}
    </section>
  );
}

export function LivePropertyDetail({
  property,
  season,
  category,
  related = [],
}: {
  property: StayProperty;
  season: "winter" | "summer";
  category: "chalets" | "apartments" | "villas";
  related?: StayProperty[];
}) {
  const catLabel = category === "chalets" ? "Chalets" : category === "apartments" ? "Apartments" : "Villas";
  const features = [...new Set(property.keyFeatures)];
  const [showAllFeatures, setShowAllFeatures] = useState(false);

  useEffect(() => {
    document.body.setAttribute("data-hero", "light");
    return () => document.body.removeAttribute("data-hero");
  }, []);

  return (
    <>
      <section className="bg-white pt-5 pb-16 lg:pt-[88px] lg:pb-[88px]">
        <div className="mx-auto max-w-[1500px] px-6 lg:px-12">
          <Link
            href={`/${season}?tab=Stay&sub=${category}`}
            className="qe-back inline-flex items-center gap-2 text-[10px] tracking-[0.28em] uppercase text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
          >
            Back to {catLabel}
          </Link>

          <div
            className="even-detail-grid mt-4 lg:mt-8 grid grid-cols-1 lg:grid-cols-[1fr_320px]"
            style={{ columnGap: "48px", rowGap: "0px" }}
          >
            <div className="min-w-0" style={{ gridColumn: "1 / -1", gridRow: "1" }}>
              <h1
                className="font-editorial font-normal leading-[1.12] tracking-tight"
                style={{ fontSize: "clamp(28px, 4.6vw, 38px)", color: "var(--color-text-primary)" }}
              >
                {property.title}
              </h1>
              <p
                className="mt-3 font-body font-medium uppercase"
                style={{ fontSize: "10.5px", letterSpacing: "0.22em", color: "var(--color-text-muted)" }}
              >
                {property.location}
              </p>
            </div>

            <div className="min-w-0" style={{ gridColumn: "1", gridRow: "2" }}>
              <PropertyGallery images={property.gallery} title={property.title} />

              <div className="qe-specs mt-5 flex flex-wrap gap-x-6 gap-y-2" style={{ color: "var(--color-text-muted)" }}>
                <span>{property.guests} Guests</span>
                <span>{property.bedrooms} Bedrooms</span>
                <span>{property.bathrooms} Bathrooms</span>
                {property.size ? <span>{property.size} m²</span> : null}
              </div>

              <Block label="Overview">
                <ExpandableOverview text={property.overview} />
              </Block>

              {property.keyFeatures.length > 0 && (
                <Block label="Key Features">
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-4">
                    {features.slice(0, showAllFeatures ? undefined : FEATURES_PREVIEW).map((feature) => (
                      <div
                        key={feature}
                        className="flex items-center gap-2.5"
                        style={{ fontSize: "14px", lineHeight: "1.7", color: "var(--color-text-primary)" }}
                      >
                        <span
                          style={{
                            width: "4px",
                            height: "4px",
                            borderRadius: "50%",
                            background: "var(--color-action-accent)",
                            flex: "0 0 auto",
                          }}
                        />
                        {feature}
                      </div>
                    ))}
                  </div>
                  {features.length > FEATURES_PREVIEW ? (
                    <MoreToggle
                      expanded={showAllFeatures}
                      onClick={() => setShowAllFeatures((v) => !v)}
                      more={`View all ${features.length} features`}
                      less="View fewer features"
                    />
                  ) : null}
                </Block>
              )}

              {property.servicesIncluded.length > 0 && (
                <Block label="Services Included">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-3">
                    {[...new Set(property.servicesIncluded)].map((service) => (
                      <div
                        key={service}
                        className="flex items-center gap-3"
                        style={{ fontSize: "14px", lineHeight: "1.7", color: "var(--color-text-primary)" }}
                      >
                        <span
                          style={{
                            width: "4px",
                            height: "4px",
                            borderRadius: "50%",
                            background: "var(--color-text-muted)",
                            flex: "0 0 auto",
                          }}
                        />
                        {service}
                      </div>
                    ))}
                  </div>
                </Block>
              )}

              {category !== "villas" && property.availability.length > 0 && (
                <Block label="Availability & Pricing">
                  <div className="divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]">
                    {property.availability.map((row) => (
                      <div
                        key={`${row.range}-${row.price}`}
                        className="grid grid-cols-3 items-center py-4"
                        style={{ fontSize: "14px", lineHeight: "1.7" }}
                      >
                        <span>{row.range}</span>
                        <span>{row.price}</span>
                        <span className="justify-self-end">{row.status}</span>
                      </div>
                    ))}
                  </div>
                </Block>
              )}

              {property.faqs.length > 0 && (
                <Block label="FAQ">
                  <div className="border-t border-[var(--color-border)]">
                    {property.faqs.map((faq) => (
                      <details key={faq.q} className="border-b border-[var(--color-border)] py-4">
                        <summary className="cursor-pointer text-[15px] text-[var(--color-text-primary)]">
                          {faq.q}
                        </summary>
                        <p className="mt-3 text-[15px] leading-[1.7] text-[var(--color-text-muted)]">{faq.a}</p>
                      </details>
                    ))}
                  </div>
                </Block>
              )}

              <Block label="Location">
                <p style={{ fontSize: "15px", lineHeight: "1.7", color: "var(--color-text-primary)" }}>
                  {property.locationLine}
                </p>
                {property.lat != null && property.lng != null ? (
                  <SkiMap lat={property.lat} lng={property.lng} label={property.title} />
                ) : null}
              </Block>
            </div>

            <div className="hidden lg:block" style={{ gridColumn: "2", gridRow: "2", marginTop: "16px" }}>
              <aside style={{ position: "sticky", top: "90px" }} id="enquiry">
                <EvenComponent
                  name="EnquiryFormProperty"
                  price={property.price}
                  season={season}
                  category={category}
                  subjectTitle={property.title}
                  arrivalDays={property.arrivalDays}
                />
              </aside>
            </div>
          </div>

          {related.length > 0 && (
            <div className="mt-20">
              <h2 className="font-editorial text-[26px] text-[var(--color-text-primary)] mb-8">
                You may also like
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {related.slice(0, 3).map((item) => (
                  <Link key={item.slug} href={`/${season}/stay/${category}/${item.slug}`}>
                    <EvenComponent
                      name="PropertyCard"
                      image={item.image}
                      title={item.title}
                      location={item.location}
                      price={item.price}
                      guests={item.guests}
                      bedrooms={item.bedrooms}
                      size={item.size}
                    />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <EvenComponent
        name="EnquiryFormPropertySheet"
        price={property.price}
        season={season}
        category={category}
        subjectTitle={property.title}
        arrivalDays={property.arrivalDays}
      />
    </>
  );
}
