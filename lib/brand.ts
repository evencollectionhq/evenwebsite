// Brand content (from the brand manual + branding research) and brand imagery.
// Text: Supabase `brand_assets` (kind=content) with lib/brand-content.json fallback.
// Photography: Cloudinary brand folder was cleared — do not serve dead URLs.
import fallback from "@/lib/brand-content.json";
import { cldResize, usableImageUrls } from "@/lib/cloudinary";

export type BrandItem = { title: string; text: string };
export type BrandSection = { key: string; title: string; paragraphs: string[]; items: BrandItem[] };
export type BrandImage = { name: string; role: string; url: string };
export type BrandContent = { sections: Record<string, BrandSection>; photography: BrandImage[] };

type Row = { kind: string; name: string; role: string; value: string; url: string; meta: { items?: BrandItem[]; internal?: boolean } };

function fromJson(): BrandContent {
  const sections: Record<string, BrandSection> = {};
  for (const s of fallback.sections as { key: string; title: string; en?: string[]; items?: BrandItem[]; internal?: boolean }[]) {
    if (s.internal) continue;
    sections[s.key] = { key: s.key, title: s.title, paragraphs: s.en ?? [], items: s.items ?? [] };
  }
  // Brand photos were removed from Cloudinary; About page hides this strip when empty.
  return { sections, photography: [] };
}

/** Public brand sections + photography. Never throws; falls back to the bundled JSON. */
export async function getBrandContent(): Promise<BrandContent> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const base = fromJson();
  if (!url || !key) return base;
  try {
    const res = await fetch(`${url}/rest/v1/brand_assets?select=kind,name,role,value,url,meta&kind=in.(content,image)&order=sort_order.asc`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      next: { revalidate: 3600, tags: ["brand"] },
    });
    if (!res.ok) return base; // table not created yet
    const rows = (await res.json()) as Row[];
    const sections = { ...base.sections };
    for (const r of rows.filter((r) => r.kind === "content" && !r.meta?.internal)) {
      sections[r.role] = {
        key: r.role,
        title: r.name,
        paragraphs: r.value ? r.value.split(/\n{2,}/) : [],
        items: r.meta?.items ?? [],
      };
    }
    const photography = rows
      .filter((r) => r.kind === "image" && r.role === "photography" && usableImageUrls([r.url]).length > 0)
      .map((r) => ({ name: r.name, role: r.role, url: cldResize(r.url, 900) }));
    return { sections, photography };
  } catch {
    return base;
  }
}
