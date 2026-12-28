import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ARCHIVE,
  findArticle,
  relatedArticles,
  type MagazineImage,
} from "@/lib/magazine";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return ARCHIVE.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = findArticle(slug);
  if (!article) return { title: "Article" };
  return {
    title: { absolute: article.seoTitle },
    description: article.metaDescription,
    alternates: { canonical: `/magazine/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.metaDescription,
      images: [{ url: article.hero.src, width: article.hero.width, height: article.hero.height, alt: article.hero.alt }],
    },
  };
}

function Credit({ img }: { img: MagazineImage }) {
  if (!img.credit) return null;
  return (
    <figcaption className="mt-3 text-[11px] tracking-[0.06em] text-[var(--color-text-muted)]">
      {img.creditUrl ? (
        <a
          href={img.creditUrl}
          target="_blank"
          rel="noopener"
          className="underline decoration-[var(--color-text-muted)]/50 underline-offset-2 transition-colors hover:text-[var(--color-text-primary)] hover:decoration-current"
        >
          {img.credit}
        </a>
      ) : (
        img.credit
      )}
    </figcaption>
  );
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = findArticle(slug);
  if (!article) notFound();

  const related = relatedArticles(article);
  const { hero } = article;

  return (
    <article className="bg-[var(--color-bg-surface)]">
      <header className="mx-auto max-w-[820px] px-6 lg:px-12 pt-28 lg:pt-36 pb-10">
        <p className="font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-muted)] mb-4">
          <Link href="/magazine" className="hover:text-[var(--color-text-primary)]">
            Magazine
          </Link>
          <span className="mx-2">/</span>
          {article.category}
        </p>
        <h1 className="font-editorial font-normal text-[32px] lg:text-[44px] leading-[1.15] tracking-[-0.02em] text-[var(--color-text-primary)]">
          {article.title}
        </h1>
        <p className="text-[16px] leading-[1.7] text-[var(--color-text-muted)] mt-6">
          {article.excerpt}
        </p>
        <p className="text-[12px] tracking-[0.14em] uppercase text-[var(--color-text-muted)] mt-6">
          {[article.location, article.meta].filter(Boolean).join(" · ")}
        </p>
      </header>

      <figure className="mx-auto max-w-[1080px] px-6 lg:px-12 mb-12">
        <div className="relative aspect-[16/9] overflow-hidden">
          <Image
            src={hero.src}
            alt={hero.alt}
            fill
            loading="eager"
            fetchPriority="high"
            className="object-cover"
            sizes="(max-width:1080px) 100vw, 1080px"
          />
        </div>
        <Credit img={hero} />
      </figure>

      <div className="mx-auto max-w-[680px] px-6 lg:px-12 pb-16 text-[16px] lg:text-[17px] leading-[1.8] text-[var(--color-text-primary)]">
        {article.body.map((b, i) => {
          switch (b.type) {
            case "heading":
              return (
                <h2
                  key={i}
                  className="font-editorial font-normal text-[24px] lg:text-[28px] leading-[1.25] tracking-[-0.01em] mt-12 mb-4"
                >
                  {b.text}
                </h2>
              );
            case "paragraph":
              return (
                <p key={i} className="mb-6">
                  {b.text}
                </p>
              );
            case "image":
              return (
                <figure key={i} className="my-10">
                  <Image
                    src={b.src}
                    alt={b.alt}
                    width={b.width}
                    height={b.height}
                    className="w-full h-auto"
                    sizes="(max-width:680px) 100vw, 680px"
                  />
                  <Credit img={b} />
                </figure>
              );
            case "link":
              return (
                <aside key={i} className="my-8 border-l border-[var(--color-border-strong)] pl-5">
                  <p className="font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-muted)] mb-1">
                    Read next
                  </p>
                  <Link
                    href={`/magazine/${b.slug}`}
                    className="font-editorial text-[18px] lg:text-[20px] leading-[1.35] hover:text-[var(--color-action-accent)]"
                  >
                    {b.title}
                  </Link>
                </aside>
              );
          }
        })}
      </div>

      <section className="border-t border-[var(--color-border)] py-16 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-12">
          <h2 className="font-editorial text-[26px] lg:text-[34px] text-[var(--color-text-primary)] mb-10">
            Continue Reading
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {related.map((a) => (
              <Link key={a.slug} href={`/magazine/${a.slug}`} className="group block">
                <div className="relative aspect-[3/2] overflow-hidden">
                  <Image
                    src={a.image}
                    alt={a.imageAlt}
                    fill
                    className="object-cover group-hover:scale-[1.03] transition-transform duration-1000"
                    sizes="(max-width:768px) 100vw, 33vw"
                  />
                </div>
                <p className="font-medium uppercase text-[10px] tracking-[0.28em] text-[var(--color-text-muted)] mt-5 mb-2">
                  {a.category}
                </p>
                <h3 className="font-editorial text-[19px] text-[var(--color-text-primary)]">
                  {a.title}
                </h3>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </article>
  );
}
