/**
 * Loading skeletons with a soft shimmer sweep (see `.even-skeleton` in globals.css).
 * Pure markup — safe to use from server components (loading.tsx) and client fallbacks.
 */

type BoneProps = { className?: string; dark?: boolean };

/** A single shimmering placeholder block. */
export function Bone({ className = "", dark = false }: BoneProps) {
  return (
    <span
      className={`even-skeleton block ${dark ? "even-skeleton--dark" : ""} ${className}`}
      aria-hidden
    />
  );
}

function LoadingLabel() {
  return <span className="sr-only">Loading…</span>;
}

export function HeroSkeleton({ height = "full" }: { height?: "full" | "medium" }) {
  const minH = height === "full" ? "even-hero even-hero--full" : "even-hero even-hero--medium";
  return (
    <section
      className={`relative ${minH} overflow-hidden even-skeleton even-skeleton--hero`}
      aria-busy="true"
    >
      <LoadingLabel />
      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(2,16,31,0.45),transparent_60%)]" />
      <div className="absolute bottom-16 left-6 right-6 lg:left-12 max-w-xl space-y-4">
        <Bone dark className="h-3 w-32 rounded-sm" />
        <Bone dark className="h-10 w-full max-w-md rounded-sm" />
        <Bone dark className="h-4 w-2/3 rounded-sm" />
        <Bone dark className="mt-6 h-11 w-40 rounded-[2px]" />
      </div>
    </section>
  );
}

export function CardSkeleton() {
  return (
    <div className="bg-[var(--color-bg-surface,#fff)]" aria-hidden>
      <Bone className="aspect-[4/3] w-full" />
      <div className="space-y-3 pt-5">
        <Bone className="h-2.5 w-24 rounded-sm" />
        <Bone className="h-5 w-3/4 rounded-sm" />
        <Bone className="h-3 w-1/2 rounded-sm" />
        <div className="flex gap-4 pt-2">
          <Bone className="h-3 w-16 rounded-sm" />
          <Bone className="h-3 w-16 rounded-sm" />
        </div>
      </div>
    </div>
  );
}

export function SectionSkeleton({ className = "py-16 lg:py-24" }: { className?: string }) {
  return (
    <section className={`${className} bg-[var(--color-bg-surface)]`} aria-busy="true">
      <LoadingLabel />
      <div className="mx-auto max-w-[1280px] px-6 lg:px-12 space-y-6">
        <Bone className="h-3 w-40 rounded-sm" />
        <Bone className="h-8 w-72 max-w-full rounded-sm" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    </section>
  );
}

/** Season catalogue: hero, tab bar, filters and a grid of property cards. */
export function CatalogSkeleton() {
  return (
    <div aria-busy="true">
      <LoadingLabel />
      <HeroSkeleton height="medium" />
      <div className="mx-auto max-w-[1500px] px-6 lg:px-12">
        <div className="flex gap-8 border-b border-[var(--color-border)] py-6">
          <Bone className="h-3 w-14 rounded-sm" />
          <Bone className="h-3 w-14 rounded-sm" />
          <Bone className="h-3 w-20 rounded-sm" />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 py-6">
          <div className="flex gap-3">
            <Bone className="h-9 w-24 rounded-[2px]" />
            <Bone className="h-9 w-28 rounded-[2px]" />
          </div>
          <Bone className="h-9 w-32 rounded-[2px]" />
        </div>
        <div className="grid grid-cols-1 gap-x-6 gap-y-12 pb-24 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Property / hotel / experience detail: gallery, content column and enquiry sidebar. */
export function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-[1500px] px-6 pb-24 pt-28 lg:px-12" aria-busy="true">
      <LoadingLabel />
      <div className="grid h-[44vh] min-h-[280px] grid-cols-1 gap-2 md:grid-cols-[2fr_1fr]">
        <Bone className="h-full w-full" />
        <div className="hidden grid-rows-2 gap-2 md:grid">
          <Bone className="h-full w-full" />
          <Bone className="h-full w-full" />
        </div>
      </div>
      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-[1fr_400px]">
        <div className="space-y-5">
          <Bone className="h-3 w-40 rounded-sm" />
          <Bone className="h-10 w-3/4 rounded-sm" />
          <div className="flex gap-6 py-2">
            <Bone className="h-4 w-20 rounded-sm" />
            <Bone className="h-4 w-20 rounded-sm" />
            <Bone className="h-4 w-20 rounded-sm" />
          </div>
          <div className="space-y-3 pt-6">
            <Bone className="h-3 w-full rounded-sm" />
            <Bone className="h-3 w-full rounded-sm" />
            <Bone className="h-3 w-11/12 rounded-sm" />
            <Bone className="h-3 w-4/5 rounded-sm" />
          </div>
        </div>
        <FormSkeleton />
      </div>
    </div>
  );
}

/** Enquiry form card. */
export function FormSkeleton() {
  return (
    <div className="space-y-4 border border-[var(--color-border)] p-6" aria-hidden>
      <Bone className="h-6 w-1/2 rounded-sm" />
      <Bone className="h-11 w-full rounded-[2px]" />
      <div className="grid grid-cols-2 gap-3">
        <Bone className="h-11 w-full rounded-[2px]" />
        <Bone className="h-11 w-full rounded-[2px]" />
      </div>
      <Bone className="h-11 w-full rounded-[2px]" />
      <Bone className="h-12 w-full rounded-[2px]" />
    </div>
  );
}

/** Generic block (maps, media) at a given aspect ratio. */
export function MediaSkeleton({ className = "aspect-[2/1]" }: { className?: string }) {
  return (
    <div className={`w-full ${className}`} aria-busy="true">
      <LoadingLabel />
      <Bone className="h-full w-full" />
    </div>
  );
}
