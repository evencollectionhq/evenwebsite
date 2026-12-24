// Updates restaurant details (exact location, features, opening times, description) from the
// client's guides without touching photos a restaurant already has. Restaurants with no photos get
// the ones matched in the Drive; restaurants missing from the table are added. Nothing is unpublished.
//
//   SB=<supabase url> KEY=<service/secret key> node scripts/inventory/sync-restaurant-details.mjs [--dry-run]
//
// SB/KEY default to .env.local. Reads google drive data/_work/catalog.json and photos.json
// (built by build-catalog.mjs and upload-photos.mjs). Backs up the table before writing.
import fs from "node:fs";

const DRY = process.argv.includes("--dry-run");
const env = Object.fromEntries(
  (fs.existsSync(".env.local") ? fs.readFileSync(".env.local", "utf8") : "")
    .split(/\r?\n/)
    .filter((l) => l.includes("=") && !l.trim().startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]),
);
const SB = process.env.SB || env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.KEY || env.SUPABASE_SERVICE_ROLE_KEY;
if (!SB || !KEY) throw new Error("Set SB and KEY, or fill .env.local");
const H = { apikey: KEY, "Content-Type": "application/json" };
if (!KEY.startsWith("sb_")) H.Authorization = `Bearer ${KEY}`; // legacy JWT keys need both headers

const WORK = "google drive data/_work";
const cat = JSON.parse(fs.readFileSync(`${WORK}/catalog.json`, "utf8"));
const photos = JSON.parse(fs.readFileSync(`${WORK}/photos.json`, "utf8"));

const COUNTRY = {
  "Courchevel 1850": "France", "Courchevel 1650": "France", "Méribel": "France", "Val Thorens": "France",
  "Val d'Isère": "France", "Megève": "France", "St. Moritz": "Switzerland", Gstaad: "Switzerland",
  Verbier: "Switzerland", Zermatt: "Switzerland", Dolomites: "Italy", "Saint-Tropez": "France",
  "Côte d'Azur": "France", Monaco: "Monaco", Ibiza: "Spain", Mykonos: "Greece", Sardinia: "Italy",
  "Amalfi Coast & Capri": "Italy",
};
const PLACEHOLDER = { winter: "/assets/exp-restaurant-1.webp", summer: "/assets/exp-restaurant-summer.webp" };
const withCountry = (g) => (COUNTRY[g] && COUNTRY[g] !== g ? `${g}, ${COUNTRY[g]}` : g);
const hasPhotos = (row) => (row?.gallery || []).some((u) => String(u).includes("cloudinary"));

const res = await fetch(`${SB}/rest/v1/restaurants?select=*`, { headers: H });
if (!res.ok) throw new Error(`read ${res.status}: ${await res.text()}`);
const live = await res.json();
const byId = new Map(live.map((r) => [r.id, r]));
const bySlug = new Map(live.map((r) => [`${r.season}/${r.slug}`, r]));

fs.mkdirSync("supabase/backups", { recursive: true });
const host = new URL(SB).hostname.split(".")[0];
const backup = `supabase/backups/restaurants-${host}-before-details-${new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19)}.json`;
fs.writeFileSync(backup, JSON.stringify(live, null, 1));
console.log(`Backed up ${live.length} rows to ${backup}`);

const updates = [];
const inserts = [];
let photosAdded = 0;
const now = new Date().toISOString();
for (const season of ["winter", "summer"]) {
  cat.restaurants[season].forEach((r, i) => {
    const mine = photos[`restaurants/${season}/${r.slug}`]?.gallery || [];
    const details = {
      title: r.title,
      region: r.region,
      location: withCountry(r.general),
      location_line: r.locationLine,
      opening_times: r.opening,
      features: r.features,
      overview: r.overview,
      updated_at: now,
    };
    const row = byId.get(`${season}-${r.slug}`) || bySlug.get(`${season}/${r.slug}`);
    if (row) {
      // Keep the row's own keys so the upsert's insert half satisfies NOT NULL columns.
      const patch = { id: row.id, slug: row.slug, season: row.season, sort_order: row.sort_order, published: row.published, ...details };
      if (!hasPhotos(row) && mine.length) {
        Object.assign(patch, { image: mine[0], gallery: mine });
        photosAdded++;
      }
      updates.push(patch);
    } else {
      const gallery = mine.length ? mine : [PLACEHOLDER[season]];
      inserts.push({
        id: `${season}-${r.slug}`, slug: r.slug, season, cuisine: "", ...details,
        image: gallery[0], gallery, sort_order: 1000 + i, published: true,
      });
    }
  });
}

const sample = updates.find((u) => u.id === "winter-le-coin-savoyard");
console.log(`updates: ${updates.length} (photos added to ${photosAdded}), new restaurants: ${inserts.length} [${inserts.map((r) => r.title).join(", ")}]`);
console.log("Le Coin Savoyard ->", JSON.stringify({ location_line: sample?.location_line, features: sample?.features, opening_times: sample?.opening_times }));
const untouched = live.filter((r) => !updates.some((u) => u.id === r.id)).map((r) => `${r.season}: ${r.title}`);
console.log(`left as they are (not in the guides): ${untouched.join(" | ") || "none"}`);
if (DRY) {
  console.log("Dry run: nothing written.");
  process.exit(0);
}

// Group by key set: PostgREST bulk upserts need every object in a batch to have the same keys.
const groups = new Map();
for (const u of updates) {
  const k = Object.keys(u).sort().join(",");
  if (!groups.has(k)) groups.set(k, []);
  groups.get(k).push(u);
}
for (const rows of [...groups.values(), inserts]) {
  for (let i = 0; i < rows.length; i += 50) {
    const r = await fetch(`${SB}/rest/v1/restaurants?on_conflict=id`, {
      method: "POST",
      headers: { ...H, Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify(rows.slice(i, i + 50)),
    });
    if (!r.ok) throw new Error(`write ${r.status}: ${(await r.text()).slice(0, 300)}`);
  }
}
console.log("Restaurant details updated.");
