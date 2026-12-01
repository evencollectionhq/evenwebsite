// Upload hotel images to Cloudinary (even/hotels/<slug>/) and upsert details into Supabase `hotels`.
//
//   node scripts/migrate-hotels-to-cloudinary.mjs [--dry-run] [--skip-upload]
//
// Prerequisites: run supabase/migrations/20261009_hotels.sql in the Supabase SQL editor once.
import fs from "fs";
import path from "path";
import { createHash } from "crypto";

const DRY = process.argv.includes("--dry-run");
const SKIP_UPLOAD = process.argv.includes("--skip-upload");

const env = Object.fromEntries(
  fs
    .readFileSync(".env.local", "utf8")
    .split(/\r?\n/)
    .filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]),
);

const CLOUD = env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const SB = env.NEXT_PUBLIC_SUPABASE_URL;
const sbHeaders = {
  apikey: env.SUPABASE_SERVICE_ROLE_KEY,
  Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
  "Content-Type": "application/json",
};

const sign = (p) =>
  createHash("sha1")
    .update(
      Object.keys(p)
        .sort()
        .map((k) => `${k}=${p[k]}`)
        .join("&") + env.CLOUDINARY_API_SECRET,
    )
    .digest("hex");

function parseHotels() {
  const src = fs.readFileSync("lib/inventory.ts", "utf8");
  const start = src.indexOf('"hotels":');
  const slice = src.slice(start);
  let i = slice.indexOf("{");
  let depth = 0;
  let end = -1;
  for (let p = i; p < slice.length; p++) {
    if (slice[p] === "{") depth++;
    else if (slice[p] === "}") {
      depth--;
      if (depth === 0) {
        end = p;
        break;
      }
    }
  }
  return JSON.parse(slice.slice(i, end + 1));
}

function collectLocalPaths(hotel) {
  const out = new Set();
  const walk = (v) => {
    if (typeof v === "string" && v.startsWith("/inventory/hotels/")) out.add(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  walk(hotel);
  return [...out];
}

function publicIdFor(localPath) {
  // /inventory/hotels/<slug>/<file>.webp -> even/hotels/<slug>/<file>
  const rel = localPath.replace(/^\/inventory\/hotels\//, "");
  const noExt = rel.replace(/\.[a-z0-9]+$/i, "");
  return `even/hotels/${noExt}`;
}

async function uploadLocal(filePath, publicId) {
  const params = {
    public_id: publicId,
    overwrite: "true",
    timestamp: String(Math.floor(Date.now() / 1000)),
  };
  const form = new FormData();
  form.append("file", new Blob([fs.readFileSync(filePath)]), path.basename(filePath));
  for (const [k, v] of Object.entries(params)) form.append(k, v);
  form.append("api_key", env.CLOUDINARY_API_KEY);
  form.append("signature", sign(params));
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, {
    method: "POST",
    body: form,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error?.message || res.status);
  return json.secure_url;
}

function rewriteUrls(value, map) {
  if (typeof value === "string") return map.get(value) || value;
  if (Array.isArray(value)) return value.map((v) => rewriteUrls(v, map));
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = rewriteUrls(v, map);
    return out;
  }
  return value;
}

async function ensureTable() {
  const res = await fetch(`${SB}/rest/v1/hotels?select=id&limit=1`, {
    headers: { apikey: sbHeaders.apikey, Authorization: sbHeaders.Authorization },
  });
  if (res.ok) return true;
  const text = await res.text();
  if (res.status === 404 || /Could not find the table|PGRST205/i.test(text)) {
    console.error("\nSupabase table public.hotels is missing.");
    console.error("Open the Supabase SQL editor and run:");
    console.error("  supabase/migrations/20261009_hotels.sql");
    console.error("Then re-run: node scripts/seed-hotels.mjs\n");
    return false;
  }
  throw new Error(`Supabase check failed ${res.status}: ${text}`);
}

const hotelsBySeason = parseHotels();
const urlCache = new Map(); // local path -> cloudinary url
const rows = [];
let sort = 0;
let uploaded = 0;

for (const season of ["winter", "summer"]) {
  for (const hotel of hotelsBySeason[season] || []) {
    const locals = collectLocalPaths(hotel);
    for (const local of locals) {
      if (urlCache.has(local)) continue;
      const abs = path.join("public", local.replace(/^\//, ""));
      const publicId = publicIdFor(local);
      if (!fs.existsSync(abs)) {
        console.warn(`missing file: ${abs}`);
        continue;
      }
      if (DRY || SKIP_UPLOAD) {
        urlCache.set(local, `https://res.cloudinary.com/${CLOUD}/image/upload/${publicId}`);
        console.log(`would upload ${local}`);
      } else {
        const url = await uploadLocal(abs, publicId);
        urlCache.set(local, url);
        uploaded += 1;
        if (uploaded % 10 === 0) console.log(`uploaded ${uploaded} images…`);
      }
    }

    const rewritten = rewriteUrls(hotel, urlCache);
    sort += 1;
    rows.push({
      id: `${season}-${hotel.slug}`,
      slug: hotel.slug,
      title: hotel.title,
      season,
      region: hotel.region || "",
      location: hotel.location || "",
      location_line: hotel.locationLine || hotel.location || "",
      location_blurb: hotel.locationBlurb || "",
      category: hotel.category || "",
      features: hotel.features || [],
      price: hotel.price == null ? null : Number(hotel.price),
      price_unit: hotel.priceUnit || "night",
      overview: hotel.overview || "",
      highlights: hotel.highlights || [],
      key_features: hotel.keyFeatures || hotel.features || [],
      gallery: rewritten.gallery || {},
      suites: rewritten.suites || [],
      dining: rewritten.dining || [],
      spa: rewritten.spa || {},
      coming_soon: Boolean(hotel.comingSoon),
      sort_order: sort,
      published: true,
      updated_at: new Date().toISOString(),
    });
  }
}

fs.mkdirSync("supabase/backups", { recursive: true });
const backupPath = `supabase/backups/hotels-cloudinary-${new Date().toISOString().slice(0, 10)}.json`;
fs.writeFileSync(backupPath, JSON.stringify(rows, null, 2));
console.log(`\nWrote ${backupPath} (${rows.length} hotels, ${urlCache.size} images)`);

if (DRY) {
  console.log("Dry run complete.");
  process.exit(0);
}

const ok = await ensureTable();
if (!ok) {
  console.log("Images/backup ready. Create the table, then: node scripts/seed-hotels.mjs");
  process.exit(2);
}

// Upsert in chunks to avoid large payloads
const CHUNK = 25;
for (let i = 0; i < rows.length; i += CHUNK) {
  const chunk = rows.slice(i, i + CHUNK);
  const res = await fetch(`${SB}/rest/v1/hotels?on_conflict=id`, {
    method: "POST",
    headers: { ...sbHeaders, Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(chunk),
  });
  if (!res.ok) {
    console.error(`Upsert failed (${res.status}): ${(await res.text()).slice(0, 500)}`);
    process.exit(1);
  }
  console.log(`Upserted hotels ${i + 1}–${i + chunk.length}`);
}
console.log(`Done. ${rows.length} hotels in Supabase with Cloudinary images.`);
