"use client";

import { useCallback, useEffect, useState } from "react";
import { WhatsAppIcon } from "@/components/providers/WhatsAppIcon";
import { usePathname } from "next/navigation";

const WHATSAPP_URL =
  "https://wa.me/33612717197?text=" +
  encodeURIComponent("Hello EVEN, I'd like to hear about your private villas.");

/** True for any link that leads to the villas list or a villa page. */
function isVillaHref(href: string | null): boolean {
  if (!href) return false;
  try {
    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin) return false;
    return url.pathname.includes("/stay/villas") || url.searchParams.get("sub") === "villas";
  } catch {
    return false;
  }
}

function isVillaUrl(): boolean {
  return isVillaHref(window.location.href);
}

/**
 * Villas aren't live yet: any click on a villa tab, link or card opens a
 * "Coming soon" dialog with a WhatsApp contact instead of navigating.
 */
export function VillasComingSoon() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  // Direct visits to a villa URL also get the dialog.
  useEffect(() => {
    if (!pathname?.startsWith("/admin") && isVillaUrl()) setOpen(true);
  }, [pathname]);

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest) return;
      const a = target.closest("a[href]") as HTMLAnchorElement | null;
      const button = a ? null : (target.closest("button") as HTMLButtonElement | null);
      const hit = a
        ? isVillaHref(a.getAttribute("href"))
        : !!button && button.textContent?.trim().toLowerCase() === "villas";
      if (!hit) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      setOpen(true);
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
    <div className="even-villas-modal" role="dialog" aria-modal="true" aria-labelledby="even-villas-title" onClick={close}>
      <div className="even-villas-card" onClick={(e) => e.stopPropagation()}>
        <div className="even-villas-media">
          <img src="/images/home/luxury-villa-private-pool-sea-view.webp" alt="Luxury villa with private pool and sea views" />
          <button type="button" className="even-villas-close" aria-label="Close" onClick={close}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="even-villas-body">
          <p className="even-villas-eyebrow">Private Villas</p>
          <h2 id="even-villas-title" className="even-villas-title">Coming Soon</h2>
          <p className="even-villas-text">
            Our collection of private villas in the Mediterranean is being curated. Speak to your concierge
            for villas available this season.
          </p>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="even-villas-cta">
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
