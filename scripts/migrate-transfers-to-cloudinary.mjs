// Upload transfer fleet images to Cloudinary (even/transfers/<type>/<slug>/)
// and upsert model details into Supabase `transfers`.
//
 //   node scripts/migrate-transfers-to-cloudinary.mjs [--dry-run] [--skip-upload]
//
// Prerequisites: run supabase/migrations/20261009_transfers.sql in the Supabase SQL editor once.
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

const slugify = (s) =>
  String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const sign = (p) =>
  createHash("sha1")
    .update(
      Object.keys(p)
        .sort()
        .map((k) => `${k}=${p[k]}`)
        .join("&") + env.CLOUDINARY_API_SECRET,
    )
    .digest("hex");

function parseModels() {
  const src = fs.readFileSync("lib/inventory.ts", "utf8");
  const start = src.indexOf('"models":');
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

async function ensureTable() {
  const res = await fetch(`${SB}/rest/v1/transfers?select=id&limit=1`, {
    headers: { apikey: sbHeaders.apikey, Authorization: sbHeaders.Authorization },
  });
  if (res.ok) return true;
  const text = await res.text();
  if (res.status === 404 || /Could not find the table|PGRST205/i.test(text)) {
    console.error("\nSupabase table public.transfers is missing.");
    console.error("Open the Supabase SQL editor and run:");
    console.error("  supabase/migrations/20261009_transfers.sql");
    console.error("Then re-run this script.\n");
    return false;
  }
  throw new Error(`Supabase check failed ${res.status}: ${text}`);
}

const models = parseModels();
const urlCache = new Map(); // local path -> cloudinary url
const rows = [];
let sort = 0;

for (const season of ["winter", "summer"]) {
  const byType = models[season] || {};
  for (const type of ["car", "helicopter", "jet"]) {
    const list = byType[type] || [];
    for (const m of list) {
      const slug = slugify(m.name);
      const localImages = Array.isArray(m.images) && m.images.length ? m.images : m.image ? [m.image] : [];
      const cloudImages = [];

      for (let i = 0; i < localImages.length; i++) {
        const local = localImages[i];
        const abs = path.join("public", local.replace(/^\//, ""));
        if (!fs.existsSync(abs)) {
          console.warn(`missing file: ${abs}`);
          continue;
        }
        const publicId = `even/transfers/${type}/${slug}/${String(i + 1).padStart(2, "0")}`;
        if (urlCache.has(publicId)) {
          cloudImages.push(urlCache.get(publicId));
          continue;
        }
        if (DRY || SKIP_UPLOAD) {
          const placeholder = `https://res.cloudinary.com/${CLOUD}/image/upload/${publicId}`;
          urlCache.set(publicId, placeholder);
          cloudImages.push(placeholder);
          console.log(`would upload ${local} -> ${publicId}`);
        } else {
          const url = await uploadLocal(abs, publicId);
          urlCache.set(publicId, url);
          cloudImages.push(url);
          console.log(`uploaded ${local}`);
        }
      }

      sort += 1;
      rows.push({
        id: `${season}-${type}-${slug}`,
        slug,
        name: m.name,
        season,
        type,
        description: m.description || "",
        passengers: Number(m.passengers) || 0,
        luggage: m.luggage || "",
        speed_or_engine: m.speedOrEngine || "",
        engine: m.engine || "",
        duration: m.duration || "",
        price: m.price || "",
        images: cloudImages,
        sort_order: sort,
        published: true,
        updated_at: new Date().toISOString(),
      });
    }
  }
}

fs.mkdirSync("supabase/backups", { recursive: true });
const backupPath = `supabase/backups/transfers-cloudinary-${new Date().toISOString().slice(0, 10)}.json`;
fs.writeFileSync(backupPath, JSON.stringify(rows, null, 2));
console.log(`\nWrote backup ${backupPath} (${rows.length} rows, ${urlCache.size} unique uploads)`);

if (DRY) {
  console.log("Dry run complete — no Supabase writes.");
  process.exit(0);
}

const ok = await ensureTable();
if (!ok) process.exit(2);

const res = await fetch(`${SB}/rest/v1/transfers?on_conflict=id`, {
  method: "POST",
  headers: { ...sbHeaders, Prefer: "resolution=merge-duplicates,return=minimal" },
  body: JSON.stringify(rows),
});
if (!res.ok) {
  console.error(`Supabase upsert failed (${res.status}): ${(await res.text()).slice(0, 500)}`);
  process.exit(1);
}
console.log(`Upserted ${rows.length} transfer rows into Supabase.`);
