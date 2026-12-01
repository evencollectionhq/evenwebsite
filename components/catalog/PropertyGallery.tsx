"use client";

import { useEffect, useRef, useState } from "react";
import { EvenComponent } from "@/components/ds/DsLoader";

/**
 * Partner (API) photos are 2000px originals (~200 KB, ~2 s each), which made the gallery look stuck.
 * Serve them through Next's image optimizer (resized + cached, nothing persisted). Cloudinary URLs
 * are already sized by their transformation.
 */
const OPT_WIDTHS = [128, 640, 828, 1200, 1920];
export function optimizedSrc(src: string, width: number): string {
  if (!/^https?:\/\//.test(src) || src.includes("res.cloudinary.com")) return src;
  const w = OPT_WIDTHS.find((x) => x >= width) ?? 1920;
  return `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;
}

function preload(src: string) {
  const img = new Image();
  img.decoding = "async";
  img.src = src;
}

function Lightbox({
  images,
  title,
  startIndex,
  onClose,
}: {
  images: string[];
  title: string;
  startIndex: number;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(startIndex);
  const [loaded, setLoaded] = useState<Record<number, boolean>>({});
  const thumbsRef = useRef<HTMLDivElement>(null);
  const full = (i: number) => optimizedSrc(images[i], 1200);

  // Keep the current thumbnail in view when a gallery has more photos than fit on screen.
  useEffect(() => {
    thumbsRef.current?.children[index]?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [index]);

  // Warm the photos either side so Next / Prev feel instant.
  useEffect(() => {
    if (images.length < 2) return;
    preload(full((index + 1) % images.length));
    preload(full((index - 1 + images.length) % images.length));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, images]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setIndex((i) => (i + 1) % images.length);
      if (e.key === "ArrowLeft") setIndex((i) => (i - 1 + images.length) % images.length);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [images.length, onClose]);

  return (
    <div
      className="fixed inset-0 z-[80] flex flex-col bg-black/92"
      style={{ height: "100dvh" }}
      onClick={(e) => {
        // The dark area closes the gallery; the photo, thumbnails, arrows and counter don't.
        if (!(e.target as Element).closest("img, button, p")) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} gallery`}
    >
      <div className="flex items-center justify-between px-6 py-4 text-white">
        <p className="text-[11px] tracking-[0.2em] uppercase opacity-80">
          {String(index + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="text-[11px] tracking-[0.2em] uppercase hover:opacity-70 transition-opacity"
          aria-label="Close gallery"
        >
          Close
        </button>
      </div>

      <div className="relative flex-1 flex items-center justify-center px-4 pb-6 min-h-0">
        {images.length > 1 && (
          <button
            type="button"
            onClick={() => setIndex((i) => (i - 1 + images.length) % images.length)}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white text-[11px] tracking-[0.2em] uppercase"
            aria-label="Previous photo"
          >
            ‹ Prev
          </button>
        )}
        {!loaded[index] && (
          <div
            className="even-skeleton even-lightbox-skeleton"
            aria-hidden
          />
        )}
        {/* key: drop the previous photo immediately instead of showing it until the next one loads */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={index}
          src={full(index)}
          alt={`${title} ${index + 1}`}
          onLoad={() => setLoaded((m) => ({ ...m, [index]: true }))}
          onError={() => setLoaded((m) => ({ ...m, [index]: true }))}
          className={`max-h-full max-w-full object-contain transition-opacity duration-200 ${loaded[index] ? "opacity-100" : "opacity-0"}`}
        />
        {images.length > 1 && (
          <button
            type="button"
            onClick={() => setIndex((i) => (i + 1) % images.length)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white text-[11px] tracking-[0.2em] uppercase"
            aria-label="Next photo"
          >
            Next ›
          </button>
        )}
      </div>

      {images.length > 1 && (
        <div
          ref={thumbsRef}
          className="flex gap-2 overflow-x-auto px-6 pb-5 scrollbar-hide shrink-0"
          style={{ width: "fit-content", maxWidth: "100%", margin: "0 auto" }}
        >
          {images.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              onClick={() => setIndex(i)}
              className={`relative shrink-0 w-16 h-12 overflow-hidden border ${
                i === index ? "border-white" : "border-transparent opacity-60 hover:opacity-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={optimizedSrc(src, 128)} alt="" loading="lazy" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function PropertyGallery({ images, title }: { images: string[]; title: string }) {
  const gallery = images.length ? images : [];
  const [lightbox, setLightbox] = useState<number | null>(null);

  if (!gallery.length) return null;

  const main = gallery[0];
  const tiles = gallery.slice(1, 3);
  const viewAllBg = gallery[Math.min(3, gallery.length - 1)] || gallery[gallery.length - 1];
  const shownCount = 1 + tiles.length;
  const extraCount = Math.max(gallery.length - shownCount, 0);
  const sideRows = Math.max(2, tiles.length + 1);

  return (
    <>
      <EvenComponent name="MobileGallery" images={gallery.map((src) => optimizedSrc(src, 828))} title={title} />

      <div className="mt-4 hidden lg:grid grid-cols-[1.7fr_1fr] gap-3 aspect-[19/9]">
        <button
          type="button"
          onClick={() => setLightbox(0)}
          className="overflow-hidden h-full block group cursor-pointer bg-[var(--color-bg-accent)]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={optimizedSrc(main, 1200)}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
          />
        </button>

        <div
          className="grid gap-3 h-full min-h-0"
          style={{ gridTemplateRows: `repeat(${sideRows}, minmax(0, 1fr))` }}
        >
          {tiles.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              onClick={() => setLightbox(i + 1)}
              className="overflow-hidden min-h-0 block group cursor-pointer bg-[var(--color-bg-accent)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={optimizedSrc(src, 640)}
                alt={`${title} ${i + 2}`}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
              />
            </button>
          ))}

          <button
            type="button"
            onClick={() => setLightbox(0)}
            className="overflow-hidden min-h-0 relative flex flex-col items-center justify-center cursor-pointer bg-[var(--color-bg-accent)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={optimizedSrc(viewAllBg, 640)}
              alt=""
              aria-hidden
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/50 backdrop-blur-[3px]" />
            <span className="relative text-white text-[11px] tracking-[0.2em] uppercase">
              See more
            </span>
            <span className="relative text-white text-[10px] mt-1 opacity-75">
              {extraCount > 0 ? `+${extraCount}` : gallery.length} photos
            </span>
          </button>
        </div>
      </div>

      {lightbox !== null && (
        <Lightbox
          images={gallery}
          title={title}
          startIndex={lightbox}
          onClose={() => setLightbox(null)}
        />
      )}
    </>
  );
}
