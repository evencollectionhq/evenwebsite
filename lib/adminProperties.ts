// Server-only: create / update / delete OUR properties (Supabase `villas` + Cloudinary).
// API (Cimalpes) properties are never written here.
import { revalidatePath, revalidateTag } from "next/cache";
import { slugify } from "@/lib/catalog";
import { deletePropertyImages, uploadPropertyImage } from "@/lib/cloudinary";
import { OWN_PROPERTIES_TAG, categoryOf, type Category, type Season, type VillaRow } from "@/lib/ownProperties";

const MAX_IMAGES = 15;
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

function sb() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase is not configured");
  return {
    url: `${url}/rest/v1/villas`,
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
  };
}

/** Columns added by supabase/migrations/20261009_villas_category_published.sql. */
const OPTIONAL_COLUMNS = ["category", "published"] as const;

async function request(path: string, init: RequestInit): Promise<VillaRow[]> {
  const { url, headers } = sb();
  const res = await fetch(`${url}${path}`, {
    ...init,
    headers: { ...headers, Prefer: "return=representation", ...(init.headers || {}) },
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text();
    const err = new Error(`Supabase ${res.status}: ${text}`) as Error & { missingColumn?: boolean };
    // PGRST204 = column not in schema cache (migration not run yet)
    err.missingColumn = res.status === 400 && /PGRST204|column/.test(text);
    throw err;
  }
  return res.status === 204 ? [] : ((await res.json()) as VillaRow[]);
}

/** Write, retrying without the optional columns if the migration hasn't been applied. */
async function write(path: string, method: "POST" | "PATCH", body: Record<string, unknown>) {
  try {
    return { rows: await request(path, { method, body: JSON.stringify(body) }), migrated: true };
  } catch (err) {
    if (!(err as { missingColumn?: boolean }).missingColumn) throw err;
    const legacy = { ...body };
    for (const c of OPTIONAL_COLUMNS) delete legacy[c];
    return { rows: await request(path, { method, body: JSON.stringify(legacy) }), migrated: false };
  }
}

function refresh() {
  revalidateTag(OWN_PROPERTIES_TAG, { expire: 0 });
  revalidatePath("/winter", "layout");
  revalidatePath("/summer", "layout");
}

export async function listAll(): Promise<(VillaRow & { category: Category })[]> {
  const rows = await request("?select=*&order=season.asc,homepage_order.asc,created_at.asc", { method: "GET" });
  return rows.map((r) => ({ ...r, category: categoryOf(r) }));
}

export type PropertyInput = {
  name: string;
  location: string;
  season: Season;
  category: Category;
  guests: number;
  bedrooms: number;
  price_from: number;
  description: string;
  about: string;
  features: string[];
  services: string[];
  published: boolean;
  show_on_homepage: boolean;
  homepage_order: number;
};

export function parseInput(form: FormData): PropertyInput {
  const text = (k: string) => String(form.get(k) ?? "").trim();
  const num = (k: string, min = 0) => Math.max(min, Math.round(Number(text(k)) || 0));
  const list = (k: string) => text(k).split(/\n|,/).map((s) => s.trim()).filter(Boolean);
  const season = text("season") === "winter" ? "winter" : "summer";
  const rawCat = text("category");
  const category: Category = season === "summer" ? "villas" : rawCat === "apartments" ? "apartments" : "chalets";
  const input: PropertyInput = {
    name: text("name"),
    location: text("location"),
    season,
    category,
    guests: num("guests", 1),
    bedrooms: num("bedrooms", 0),
    price_from: num("price_from", 0),
    description: text("description"),
    about: text("about"),
    features: list("features"),
    services: list("services"),
    published: form.get("published") === "on" || form.get("published") === "true",
    show_on_homepage: form.get("show_on_homepage") === "on" || form.get("show_on_homepage") === "true",
    homepage_order: num("homepage_order", 0),
  };
  if (!input.name) throw new Error("Name is required.");
  if (!input.location) throw new Error("Location is required.");
  if (!input.description) throw new Error("Description is required.");
  return input;
}

function newFiles(form: FormData): File[] {
  const files = form.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  for (const f of files) {
    if (!f.type.startsWith("image/")) throw new Error(`${f.name} is not an image.`);
    if (f.size > MAX_IMAGE_BYTES) throw new Error(`${f.name} is larger than 10 MB.`);
  }
  return files;
}

async function uniqueSlug(name: string): Promise<string> {
  const base = slugify(name) || "property";
  const taken = new Set((await request("?select=slug", { method: "GET" })).map((r) => r.slug));
  let slug = base;
  for (let i = 2; taken.has(slug); i++) slug = `${base}-${i}`;
  return slug;
}

export async function createProperty(form: FormData) {
  const input = parseInput(form);
  const files = newFiles(form);
  if (files.length > MAX_IMAGES) throw new Error(`Up to ${MAX_IMAGES} images.`);
  const slug = await uniqueSlug(input.name);

  const uploaded = [];
  try {
    for (const f of files) uploaded.push(await uploadPropertyImage(f, slug));
    const now = new Date().toISOString();
    const result = await write("", "POST", {
      id: slug,
      slug,
      ...input,
      images: uploaded.map((u) => u.url),
      created_at: now,
      updated_at: now,
    });
    refresh();
    return { row: result.rows[0], migrated: result.migrated };
  } catch (err) {
    // Don't leave orphaned uploads behind if the row wasn't saved.
    await deletePropertyImages(uploaded.map((u) => u.url));
    throw err;
  }
}

export async function updateProperty(id: string, form: FormData) {
  const [current] = await request(`?id=eq.${encodeURIComponent(id)}&select=*`, { method: "GET" });
  if (!current) throw new Error("Property not found.");
  const input = parseInput(form);
  const keep = JSON.parse(String(form.get("keepImages") || "[]")) as string[];
  const existing = (current.images || []).filter((u) => keep.includes(u));
  const files = newFiles(form);
  if (existing.length + files.length > MAX_IMAGES) throw new Error(`Up to ${MAX_IMAGES} images.`);

  const uploaded = [];
  try {
    for (const f of files) uploaded.push(await uploadPropertyImage(f, current.slug));
    const ordered = keep.filter((u) => existing.includes(u));
    const result = await write(`?id=eq.${encodeURIComponent(id)}`, "PATCH", {
      ...input,
      images: [...ordered, ...uploaded.map((u) => u.url)],
      updated_at: new Date().toISOString(),
    });
    // Saved: now it's safe to remove images that were taken off the property.
    await deletePropertyImages((current.images || []).filter((u) => !keep.includes(u)));
    refresh();
    return { row: result.rows[0], migrated: result.migrated };
  } catch (err) {
    await deletePropertyImages(uploaded.map((u) => u.url));
    throw err;
  }
}

export async function deleteProperty(id: string) {
  const rows = await request(`?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
  if (!rows.length) throw new Error("Property not found.");
  await deletePropertyImages(rows[0].images || []);
  refresh();
}
