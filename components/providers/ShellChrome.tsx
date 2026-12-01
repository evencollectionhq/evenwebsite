"use client";

import Link from "next/link";
import { useEven } from "@/components/ds/DsLoader";
import { Bone } from "@/components/ds/Skeletons";

export function NavPlaceholder() {
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--color-border)] bg-[var(--color-bg-surface,#fff)]">
      <div className="mx-auto flex h-[72px] max-w-[1500px] items-center justify-between px-6 lg:px-12">
        <Link
          href="/"
          className="font-body text-[11px] uppercase tracking-[0.28em] text-[var(--color-text-primary)]"
        >
          EVEN
        </Link>
        <nav className="hidden items-center gap-8 md:flex" aria-hidden>
          <Bone className="h-2 w-16 rounded" />
          <Bone className="h-2 w-16 rounded" />
          <Bone className="h-2 w-16 rounded" />
        </nav>
        <Bone className="h-9 w-28 rounded-[2px]" />
      </div>
    </header>
  );
}

export function FooterPlaceholder() {
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-bg-surface,#fff)] py-12">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-12">
        <div className="flex flex-wrap gap-8">
          <Bone className="h-2 w-24 rounded" />
          <Bone className="h-2 w-32 rounded" />
          <Bone className="h-2 w-28 rounded" />
        </div>
      </div>
    </footer>
  );
}

export function ShellChrome({
  children,
}: {
  children: React.ReactNode;
}) {
  const { ready } = useEven();

  if (ready) {
    return <>{children}</>;
  }

  return (
    <>
      <NavPlaceholder />
      {children}
      <FooterPlaceholder />
    </>
  );
}
