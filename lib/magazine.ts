// Generated content: run `python scripts/import-magazine.py "<Even Magazine folder>"` to refresh.
import data from "./magazine-articles.json";

export type MagazineImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  credit?: string;
  creditUrl?: string;
};

export type MagazineBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | ({ type: "image" } & MagazineImage)
  | { type: "link"; slug: string; title: string };

type RawArticle = {
  id: number;
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  readTime: string;
  location: string;
  intent: string;
  seoTitle: string;
  metaDescription: string;
  hero: MagazineImage;
  body: MagazineBlock[];
};

export type MagazineArticle = RawArticle & {
  meta: string;
  image: string;
  imageAlt: string;
};

export const CATEGORIES = [
  "Insider Notes",
  "Destinations",
  "Experiences",
  "Stays",
  "Guides",
  "Lifestyle",
] as const;

export const ARTICLE_PAGE = 6;

export const ARCHIVE: MagazineArticle[] = [...(data as RawArticle[])]
  .sort((a, b) => a.id - b.id)
  .map((a) => ({
    ...a,
    meta: `${a.readTime} read`,
    image: a.hero.src,
    imageAlt: a.hero.alt,
  }));

const BY_SLUG = new Map(ARCHIVE.map((a) => [a.slug, a]));
const BY_ID = new Map(ARCHIVE.map((a) => [a.id, a]));

export function findArticle(slug: string) {
  return BY_SLUG.get(slug) ?? null;
}

const pick = (ids: number[]) =>
  ids.map((id) => BY_ID.get(id)).filter(Boolean) as MagazineArticle[];

export const featuredArticle = () => BY_ID.get(1) ?? ARCHIVE[0];
export const selectedStories = () => pick([8, 6, 10]);
export const featuredJournal = () => pick([2, 3, 13]);

/** Articles this one links to first, then others from the same category, then the rest. */
export function relatedArticles(article: MagazineArticle, count = 3) {
  const linked = article.body.flatMap((b) => (b.type === "link" ? [b.slug] : []));
  const ranked = [
    ...(linked.map((s) => BY_SLUG.get(s)).filter(Boolean) as MagazineArticle[]),
    ...ARCHIVE.filter((a) => a.category === article.category),
    ...ARCHIVE,
  ];
  const seen = new Set([article.slug]);
  return ranked.filter((a) => !seen.has(a.slug) && seen.add(a.slug)).slice(0, count);
}
