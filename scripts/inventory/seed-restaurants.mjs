// Seeds the Supabase `restaurants` table from lib/inventory.ts and uploads the client's
// restaurant photos to Cloudinary (even/restaurants/<season>/<slug>/01..08).
//
//   npx tsx scripts/inventory/seed-restaurants.mjs <photoMap.json> [--dry-run]
//
// photoMap.json: { "<absolute photo folder>": "<restaurant slug>", ... } for one season
// (default winter; pass --season=summer for summer folders). Restaurants without a photo
// folder keep their current placeholder images. Upserts on id, so re-running is safe;
// Cloudinary uploads use fixed public ids and overwrite.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { INVENTORY } from "../../lib/inventory.ts";

const DRY = process.argv.includes("--dry-run");
const SEASON = (process.argv.find((a) => a.startsWith("--season=")) || "--season=winter").split("=")[1];
const MAP_FILE = process.argv.slice(2).find((a) => !a.startsWith("--"));
const MAX = 8;
const IMG = /\.(jpe?g|png|webp|avif)$/i;

const env = Object.fromEntries(
  fs.readFileSync(".env.local", "utf8").split(/\r?\n/)
    .filter((l) => l.includes("=") && !l.trim().startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]),
);
const SB = env.NEXT_PUBLIC_SUPABASE_URL;
const SBH = { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}` };

function sign(params) {
  const base = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&");
  return createHash("sha1").update(base + env.CLOUDINARY_API_SECRET).digest("hex");
}

async function upload(file, publicId) {
  if (DRY) return `dry://${publicId}`;
  // Read bytes first: sharp can't open Windows paths with decomposed accents.
  const body = await sharp(fs.readFileSync(file), { failOn: "none" })
    .rotate()
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();
  const params = { overwrite: "true", public_id: publicId, timestamp: Math.floor(Date.now() / 1000) };
  const form = new FormData();
  form.append("file", new Blob([body], { type: "image/webp" }), "photo.webp");
  for (const [k, v] of Object.entries(params)) form.append(k, String(v));
  form.append("api_key", env.CLOUDINARY_API_KEY);
  form.append("signature", sign(params));
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`, {
      method: "POST",
      body: form,
    });
    if (res.ok) return (await res.json()).secure_url;
    if (attempt >= 4) throw new Error(`upload ${publicId}: ${res.status} ${(await res.text()).slice(0, 200)}`);
    await new Promise((r) => setTimeout(r, 1500 * attempt));
  }
}

const walk = (d) =>
  fs.readdirSync(d, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]))
    .filter((f) => IMG.test(f))
    .sort();

// ---------------------------------------------------------------- photos
const photos = {};
if (MAP_FILE) {
  const map = JSON.parse(fs.readFileSync(MAP_FILE, "utf8"));
  const jobs = Object.entries(map).flatMap(([dir, slug]) =>
    walk(dir).slice(0, MAX).map((f, i) => ({ slug, i, f, id: `even/restaurants/${SEASON}/${slug}/${String(i + 1).padStart(2, "0")}` })),
  );
  console.log(`${Object.keys(map).length} restaurants, ${jobs.length} photos${DRY ? " (dry run)" : ""}`);
  const failures = [];
  let done = 0;
  const worker = async () => {
    for (let j; (j = jobs.shift()); ) {
      try {
        (photos[j.slug] ||= [])[j.i] = await upload(j.f, j.id);
      } catch (e) {
        failures.push(e.message);
      }
      if (++done % 50 === 0) console.log(`  ${done} uploaded`);
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  for (const k of Object.keys(photos)) photos[k] = photos[k].filter(Boolean);
  console.log(`uploaded ${done}, failures ${failures.length}`);
  if (failures.length) console.log(failures.slice(0, 10).join("\n"));
}

// ---------------------------------------------------------------- rows
// Keep photos already stored in Supabase for restaurants this run doesn't touch.
const live = await fetch(`${SB}/rest/v1/restaurants?select=id,image,gallery`, { headers: SBH }).then((r) => r.json());
const liveById = new Map(live.map((r) => [r.id, r]));

const rows = [];
for (const season of ["winter", "summer"]) {
  INVENTORY.restaurants[season].forEach((r, i) => {
    const id = `${season}-${r.slug}`;
    const fresh = season === SEASON ? photos[r.slug] : undefined;
    const kept = liveById.get(id);
    const gallery = fresh?.length ? fresh : kept?.gallery?.length ? kept.gallery : r.gallery;
    rows.push({
      id,
      slug: r.slug,
      title: r.title,
      season,
      region: r.region,
      location: r.location,
      location_line: r.location,
      cuisine: r.cuisine || "",
      opening_times: r.openingTimes || [],
      features: r.features || [],
      overview: r.overview || "",
      image: gallery[0],
      gallery,
      sort_order: i + 1,
      published: true,
      updated_at: new Date().toISOString(),
    });
  });
}

const withPhotos = rows.filter((r) => r.image.includes("res.cloudinary.com")).length;
console.log(`${rows.length} restaurants, ${withPhotos} with real photos`);
if (DRY) process.exit(0);
for (let i = 0; i < rows.length; i += 50) {
  const res = await fetch(`${SB}/rest/v1/restaurants?on_conflict=id`, {
    method: "POST",
    headers: { ...SBH, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(rows.slice(i, i + 50)),
  });
  if (!res.ok) throw new Error(`upsert ${res.status}: ${(await res.text()).slice(0, 300)}`);
}
console.log("upserted");
