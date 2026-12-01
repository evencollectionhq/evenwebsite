"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { isKnownAppPath, isLightHeader, isDetailPath } from "@/lib/routes";

/**
 * Intercepts DS Navbar/Footer <a> clicks so TanStack memory router never
 * takes over — Next.js App Router owns real URLs.
 * Also syncs body[data-hero] / body[data-mobile-bar] for DS chrome.
 */
export function NavigationBridge() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const light = isLightHeader(pathname);
    if (light) document.body.setAttribute("data-hero", "light");
    else document.body.removeAttribute("data-hero");

    if (isDetailPath(pathname)) document.body.setAttribute("data-mobile-bar", "");
    else document.body.removeAttribute("data-mobile-bar");
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (!target?.closest) return;
      const a = target.closest("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("#"))
        return;
      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (!isKnownAppPath(url.pathname) && !url.pathname.startsWith("/winter") && !url.pathname.startsWith("/summer") && !url.pathname.startsWith("/magazine") && !url.pathname.startsWith("/destinations"))
        return;
      e.preventDefault();
      e.stopPropagation();
      const next = url.pathname + url.search;
      if (next !== window.location.pathname + window.location.search) {
        router.push(next);
      }
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  return null;
}
