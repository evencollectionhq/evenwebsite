"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

const PIN = `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="42" viewBox="0 0 30 42" aria-hidden="true"><path d="M15 0C6.7 0 0 6.7 0 15c0 11 15 27 15 27s15-16 15-27C30 6.7 23.3 0 15 0z" fill="#0f2340"/><circle cx="15" cy="15" r="5.5" fill="#fff"/></svg>`;

/** Street map with ski runs and lifts drawn on top, pinned at the property. */
export function SkiMap({ lat, lng, label }: { lat: number; lng: number; label: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    let map: import("leaflet").Map | undefined;

    // Leaflet touches `window` on import, so it can only load in the browser.
    import("leaflet").then(({ default: L }) => {
      if (cancelled || !ref.current) return;
      map = L.map(ref.current, { scrollWheelZoom: false }).setView([lat, lng], 16);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 18,
        className: "even-map-base",
      }).addTo(map);
      L.tileLayer("https://tiles.opensnowmap.org/pistes/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.opensnowmap.org/">OpenSnowMap</a>',
        maxZoom: 18,
      }).addTo(map);
      L.marker([lat, lng], {
        title: label,
        alt: label,
        icon: L.divIcon({ html: PIN, className: "", iconSize: [30, 42], iconAnchor: [15, 42] }),
      }).addTo(map);
    });

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [lat, lng, label]);

  return (
    <div
      ref={ref}
      role="region"
      aria-label={`Ski map of ${label}`}
      className="mt-5 w-full h-[320px] sm:h-[420px] lg:h-[480px] bg-[var(--color-bg-accent)]"
      style={{ isolation: "isolate" }}
    />
  );
}
