"use client";

import { useCallback, useEffect, useState } from "react";
import { WhatsAppIcon } from "@/components/providers/WhatsAppIcon";
import { usePathname, useRouter } from "next/navigation";

type Section = {
  key: string;
  /** Text of the tab button that opens the section. */
  tab: string;
  eyebrow: string;
  text: string;
  image: string;
  alt: string;
  whatsapp: string;
  /** Page to go to when the dialog is closed on a direct visit. */
  exit: (season: string) => string;
  matches: (url: URL) => boolean;
};

const seasonOf = (url: URL) => (url.pathname.startsWith("/summer") ? "summer" : "winter");

/**
 * Sections that aren't live yet. Events and summer activities only have placeholder photos
 * and sample text, so they stay hidden until the client's real content arrives.
 */
const SECTIONS: Section[] = [
  {
    key: "villas",
    tab: "villas",
    eyebrow: "Private Villas",
    text: "Our collection of private villas in the Mediterranean is being curated. Speak to your concierge for villas available this season.",
    image: "/images/home/luxury-villa-private-pool-sea-view.webp",
    alt: "Luxury villa with private pool and sea views",
    whatsapp: "Hello EVEN, I'd like to hear about your private villas.",
    exit: (season) => `/${season}?tab=Stay`,
    matches: (url) => url.pathname.includes("/stay/villas") || url.searchParams.get("sub") === "villas",
  },
  {
    key: "events",
    tab: "events",
    eyebrow: "Events",
    text: "Our calendar of events is being curated. Speak to your concierge for access to this season's events.",
    image: "/images/about/private-events-monaco-luxury-access.webp",
    alt: "Private event access in Monaco",
    whatsapp: "Hello EVEN, I'd like to hear about upcoming events.",
    exit: (season) => `/${season}?tab=Experience`,
    matches: (url) => url.pathname.includes("/experience/events") || url.searchParams.get("sub") === "events",
  },
  {
    key: "summer-activities",
    tab: "activities",
    eyebrow: "Summer Activities",
    text: "Our summer activities are being curated. Speak to your concierge for experiences available this season.",
    image: "/images/home/private-yacht-mediterranean-summer.webp",
    alt: "Private yacht in the Mediterranean in summer",
    whatsapp: "Hello EVEN, I'd like to hear about your summer activities.",
    exit: () => "/summer?tab=Experience",
    matches: (url) =>
      seasonOf(url) === "summer" &&
      (url.pathname.includes("/experience/activities") || url.searchParams.get("sub") === "activities"),
  },
];

function sectionFor(href: string | null): Section | null {
  if (!href) return null;
  try {
    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin) return null;
    return SECTIONS.find((s) => s.matches(url)) ?? null;
  } catch {
    return null;
  }
}

/**
 * Any click on a hidden section's tab, link or card opens a "Coming soon" dialog with a
 * WhatsApp contact instead of navigating. Direct visits get the dialog too, and closing it
 * leaves the hidden page.
 */
export function ComingSoon() {
  const pathname = usePathname();
  const router = useRouter();
  // direct: opened by landing on a hidden page rather than by a click.
  const [state, setState] = useState<{ section: Section; direct: boolean } | null>(null);
  const open = state?.section ?? null;

  const close = useCallback(() => {
    if (state?.direct) router.replace(state.section.exit(seasonOf(new URL(window.location.href))));
    setState(null);
  }, [state, router]);

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;
    const section = sectionFor(window.location.href);
    // The address bar is outside React; read it once per route change.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (section) setState({ section, direct: true });
  }, [pathname]);

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest) return;
      const a = target.closest("a[href]") as HTMLAnchorElement | null;
      const button = a ? null : (target.closest("button") as HTMLButtonElement | null);
      const label = button?.textContent?.trim().toLowerCase();
      const page = new URL(window.location.href);
      const section = a
        ? sectionFor(a.getAttribute("href"))
        : (label &&
            SECTIONS.find((s) => {
              if (s.tab !== label) return false;
              // The Activities tab is only hidden on summer pages.
              return s.key !== "summer-activities" || seasonOf(page) === "summer";
            })) ||
          null;
      if (!section) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      setState({ section, direct: false });
    };
    // Window capture runs before the document-level navigation bridge.
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  if (!open) return null;

  return (
    <div className="even-villas-modal" role="dialog" aria-modal="true" aria-labelledby="even-coming-soon-title" onClick={close}>
      <div className="even-villas-card" onClick={(e) => e.stopPropagation()}>
        <div className="even-villas-media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={open.image} alt={open.alt} />
          <button type="button" className="even-villas-close" aria-label="Close" onClick={close}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="even-villas-body">
          <p className="even-villas-eyebrow">{open.eyebrow}</p>
          <h2 id="even-coming-soon-title" className="even-villas-title">Coming Soon</h2>
          <p className="even-villas-text">{open.text}</p>
          <a
            href={`https://wa.me/33612717197?text=${encodeURIComponent(open.whatsapp)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="even-villas-cta"
          >
            <WhatsAppIcon size={20} />
            Contact us on WhatsApp
          </a>
          <button type="button" className="even-villas-later" onClick={close}>
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
}
