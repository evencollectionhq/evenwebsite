import Link from "next/link";
import { GUIDE_SEASONS, guideHref, seasonLabel } from "@/lib/guide";
import type { RestaurantSeason } from "@/lib/ownRestaurants";

/** Neutral by default; shows the EVEN logo only on ?brand=even links. */
export function GuideHeader({ branded, season }: { branded: boolean; season?: RestaurantSeason }) {
  return (
    <header className="border-b border-[var(--color-border)] bg-[var(--color-bg-surface,#fff)]">
      <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-6 px-6 lg:px-12">
        <Link href={guideHref("/guide", branded)} className="flex items-center gap-4">
          {branded ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src="/assets/even-logo-dark.svg" alt="EVEN" className="h-7 w-auto" />
          ) : null}
          <span className="font-body text-[11px] uppercase tracking-[0.28em] text-[var(--color-text-primary)]">
            Restaurant Guide
          </span>
        </Link>
        <nav className="flex items-center gap-6">
          {GUIDE_SEASONS.map((s) => (
            <Link
              key={s}
              href={guideHref(`/guide/${s}`, branded)}
              className={`font-body text-[11px] uppercase tracking-[0.2em] ${
                s === season ? "text-[var(--color-text-primary)] underline underline-offset-8" : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
              }`}
            >
              {seasonLabel(s)}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function GuideFooter({ branded }: { branded: boolean }) {
  if (!branded) return <div className="h-16" aria-hidden />;
  return (
    <footer className="mt-20 border-t border-[var(--color-border)] py-10">
      <p className="mx-auto max-w-[1280px] px-6 font-body text-[11px] uppercase tracking-[0.2em] text-[var(--color-text-muted)] lg:px-12">
        Curated by EVEN
      </p>
    </footer>
  );
}
