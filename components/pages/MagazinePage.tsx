"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ARCHIVE,
  ARTICLE_PAGE,
  CATEGORIES,
  featuredArticle,
  selectedStories,
  type MagazineArticle,
} from "@/lib/magazine";

function fold(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

/** Title and excerpt reserve two lines each, so the date sits level across a row whatever the text length. */
function ArticleCard({ article, className = "" }: { article: MagazineArticle; className?: string }) {
  return (
    <Link href={`/magazine/${article.slug}`} className={`group flex flex-col h-full ${className}`}>
      <div className="relative overflow-hidden aspect-[3/2]">
        <Image
          src={article.image}
          alt={article.imageAlt}
          fill
          className="object-cover transition-transform duration-[1200ms] group-hover:scale-[1.03]"
          sizes="33vw"
        />
      </div>
      <p className="font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-muted)] mt-5 mb-2">
        {article.category}
      </p>
      <h3
        className="font-editorial font-normal text-[19px] lg:text-[22px] leading-[1.3] tracking-[-0.01em] text-[var(--color-text-primary)] group-hover:opacity-70 transition-opacity duration-300 line-clamp-2"
        style={{ minHeight: "2.6em" }}
      >
        {article.title}
      </h3>
      <p
        className="text-[15px] lg:text-[16px] leading-[1.7] text-[var(--color-text-muted)] mt-3 line-clamp-2"
        style={{ minHeight: "3.4em" }}
      >
        {article.excerpt}
      </p>
      <p
        className="font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-muted)] pt-6"
        style={{ marginTop: "auto" }}
      >
        {article.meta.replace(/s*·s*/, " · ")}
      </p>
    </Link>
  );
}

export default function MagazinePage() {
  const [filter, setFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const needle = fold(query.trim());
    return ARCHIVE.filter(
      (a) =>
        (filter === "All" || a.category === filter) &&
        (!needle || fold(`${a.title} ${a.excerpt} ${a.category}`).includes(needle)),
    );
  }, [filter, query]);

  const visible = filtered.slice(0, page * ARTICLE_PAGE);
  const canMore = visible.length < filtered.length;

  const featured = featuredArticle();
  const selected = selectedStories();

  return (
    <div className="bg-[var(--color-bg-surface)]">
      <header className="mx-auto max-w-[1280px] px-6 lg:px-12 pt-28 lg:pt-36 pb-12 lg:pb-16">
        <p className="font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-muted)] mb-4">
          Magazine
        </p>
        <h1 className="font-editorial font-normal text-[34px] lg:text-[48px] leading-[1.1] tracking-[-0.02em] text-[var(--color-text-primary)] max-w-[18ch]">
          The EVEN Magazine
        </h1>
        <p className="text-[16px] leading-[1.7] text-[var(--color-text-muted)] mt-6 max-w-[520px]">
          Destinations, stays and the quieter details of how private travel
          actually works.
        </p>
      </header>

      <section className="mx-auto max-w-[1280px] px-6 lg:px-12 pb-16 lg:pb-24">
        <Link href={`/magazine/${featured.slug}`} className="group block">
          <div className="relative overflow-hidden aspect-[4/5] sm:aspect-[16/9] lg:aspect-[2.2/1]">
            <Image
              src={featured.image}
              alt={featured.imageAlt}
              fill
              loading="eager"
              fetchPriority="high"
              className="object-cover transition-transform duration-[1200ms] group-hover:scale-[1.02]"
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-[rgba(2,16,31,0.35)]" />
            <div className="absolute inset-0 bg-gradient-to-t from-[rgba(2,16,31,0.9)] via-[rgba(2,16,31,0.4)] to-transparent" />
            <div className="absolute bottom-0 left-0 p-6 sm:p-8 lg:p-12 max-w-[640px]">
              <p className="font-medium uppercase text-[10px] tracking-[0.28em] text-white/75 mb-3">
                {featured.category}
              </p>
              <h2 className="font-editorial text-[22px] sm:text-[26px] lg:text-[36px] leading-[1.15] text-white">
                {featured.title}
              </h2>
              <p className="text-[14px] sm:text-[15px] text-white/80 mt-3 leading-[1.6] sm:leading-[1.7] line-clamp-3 sm:line-clamp-none">
                {featured.excerpt}
              </p>
            </div>
          </div>
        </Link>
      </section>

      <section className="mx-auto max-w-[1280px] px-6 lg:px-12 pb-16 lg:pb-24">
        <h2 className="font-editorial text-[26px] lg:text-[34px] text-[var(--color-text-primary)] mb-10">
          Selected Stories
        </h2>
        <div className="flex md:grid md:grid-cols-3 gap-6 lg:gap-9 overflow-x-auto md:overflow-visible [scrollbar-width:none]">
          {selected.map((a) => (
            <ArticleCard key={a.slug} article={a} className="shrink-0 w-[78vw] sm:w-[340px] md:w-auto" />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-6 lg:px-12 pb-16 lg:pb-[88px]">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
          <div>
            <p className="font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-muted)]">
              The Archive
            </p>
            <h2 className="font-editorial font-normal leading-[1.1] tracking-[-0.015em] text-[26px] lg:text-[34px] text-[var(--color-text-primary)] mt-4">
              Explore
            </h2>
          </div>
          <label className="relative flex items-center gap-3 w-full lg:w-[340px] border-b border-[var(--color-border)] pb-3 focus-within:border-[var(--color-text-primary)] transition-colors duration-300">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              className="w-4 h-4 shrink-0 text-[var(--color-text-muted)]"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <span className="sr-only">Search the archive</span>
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search destinations, guides, insights"
              className="w-full bg-transparent rounded-none border-0 text-[15px] lg:text-[16px] leading-[1.7] font-body text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none"
            />
          </label>
        </div>

        <div className="relative mt-10 lg:mt-14 border-b border-[var(--color-border)]">
          <div className="flex md:flex-wrap gap-x-8 md:gap-x-9 gap-y-4 overflow-x-auto md:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pr-12 md:pr-0">
            {["All", ...CATEGORIES].map((c) => {
              const active = filter === c;
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setFilter(c);
                    setPage(1);
                  }}
                  className={`font-medium uppercase text-[10px] tracking-[0.28em] pb-4 -mb-px shrink-0 whitespace-nowrap border-b transition-colors duration-300 ${
                    active
                      ? "text-[var(--color-text-primary)] border-[var(--color-text-primary)]"
                      : "text-[var(--color-text-muted)] border-transparent hover:text-[var(--color-text-primary)]"
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
          {/* Hints that the category row scrolls on small screens */}
          <div
            aria-hidden
            className="md:hidden pointer-events-none absolute right-0 top-0 bottom-px w-14 bg-gradient-to-l from-[var(--color-bg-surface)] via-[color-mix(in_srgb,var(--color-bg-surface)_75%,transparent)] to-transparent"
          />
        </div>

        {visible.length === 0 && (
          <p className="mt-10 lg:mt-14 text-[15px] lg:text-[16px] leading-[1.7] text-[var(--color-text-muted)]">
            No articles match your search.
          </p>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-14 mt-10 lg:mt-14">
          {visible.map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </div>
        {canMore && (
          <div className="flex justify-center mt-16 lg:mt-20">
            <button
              type="button"
              onClick={() => setPage((p) => p + 1)}
              className="luxury-btn-outline"
            >
              Explore More
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
