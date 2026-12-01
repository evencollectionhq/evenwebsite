// Load our own properties from a backup JSON into the Supabase project in .env.local (upsert by id).
//   node scripts/copy-villas.mjs supabase/backups/villas-cloudinary-2026-10-09.json
import fs from "fs";

const file = process.argv[2];
if (!file) throw new Error("usage: node scripts/copy-villas.mjs <backup.json>");
const env = Object.fromEntries(
  fs.readFileSync(".env.local", "utf8").split(/\r?\n/)
    .filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]),
);
const COLS = ["id", "slug", "name", "location", "guests", "bedrooms", "price_from", "description", "about", "features",
  "services", "images", "season", "category", "published", "show_on_homepage", "homepage_order", "created_at", "updated_at"];
const rows = JSON.parse(fs.readFileSync(file, "utf8")).map((r) => {
  const out = Object.fromEntries(COLS.filter((c) => c in r).map((c) => [c, r[c]]));
  out.category ??= r.season === "summer" ? "villas" : "chalets";
  out.published ??= true;
  out.features ??= []; out.services ??= []; out.images ??= [];
  return out;
});

const res = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/villas?on_conflict=id`, {
  method: "POST",
  headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
    "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
  body: JSON.stringify(rows),
});
if (!res.ok) {
  console.error(`Failed (${res.status}): ${(await res.text()).slice(0, 300)}`);
  if (res.status === 404) console.error("Run supabase/migrations/20261009_villas_category_published.sql in the Supabase SQL editor first.");
  process.exit(1);
}
console.log(`upserted ${rows.length} properties into ${new URL(env.NEXT_PUBLIC_SUPABASE_URL).host.split(".")[0]}.villas`);
