// Upserts hotels and restaurants into Supabase from the built catalogue + uploaded photos.
// Hotels or restaurants that are no longer in the guides are unpublished, never deleted.
//
//   node scripts/inventory/write-supabase.mjs [--dry-run] [--only=hotels|restaurants]
//
// Run scripts/inventory/backup-supabase.mjs first; restaurants need
// supabase/migrations/20261117_restaurants.sql applied once in the Supabase SQL editor.
import fs from "node:fs";
import { SB, sbGet, sbHeaders } from "./env.mjs";

const DRY = process.argv.includes("--dry-run");
const ONLY = (process.argv.find((a) => a.startsWith("--only=")) || "").split("=")[1];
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
const BLURB = {
  "Courchevel 1850": "In the heart of Courchevel and the Trois Vallées, the world's largest ski area.",
  "Courchevel 1650": "In Courchevel Moriond, at the heart of the Trois Vallées ski area.",
  Gstaad: "In the Bernese Oberland, in one of Switzerland's most discreet alpine villages.",
  "St. Moritz": "Above the frozen lake of St. Moritz, in the sunlit Engadine valley.",
  Dolomites: "Among the UNESCO-listed peaks of the Italian Dolomites.",
  "Val d'Isère": "In Val d'Isère, at the heart of the Espace Killy ski area.",
  "Saint-Tropez": "On the Saint-Tropez peninsula, between the village and the beaches of Ramatuelle.",
  "Côte d'Azur": "On the French Riviera, between Cannes, Cap d'Antibes and Cap-Ferrat.",
  Monaco: "On the Monegasque coast, steps from Monte-Carlo.",
  Ibiza: "On the Balearic island of Ibiza, between quiet coves and the old town.",
  Mykonos: "On Mykonos, overlooking the Aegean in the heart of the Cyclades.",
  Sardinia: "On Sardinia's coastline, around the Costa Smeralda.",
  "Amalfi Coast & Capri": "On the Amalfi Coast and Capri, above the Tyrrhenian Sea.",
};
const PLACEHOLDERS = {
  hotels: {
    winter: ["/assets/stay-hotel-1.webp", "/assets/property-winter-2.webp", "/assets/property-winter-1.webp"],
    summer: ["/assets/stay-hotel-summer-1.webp", "/assets/property-summer-1.webp", "/assets/property-summer-2.webp"],
  },
  restaurants: {
    winter: ["/assets/exp-restaurant-1.webp", "/assets/lifestyle-ski.webp"],
    summer: ["/assets/exp-restaurant-summer.webp", "/assets/lifestyle-coastal.webp"],
  },
};
const withCountry = (general) => (COUNTRY[general] && COUNTRY[general] !== general ? `${general}, ${COUNTRY[general]}` : general);

function hotelRow(h, season, i) {
  const p = photos[`hotels/${season}/${h.slug}`] || { gallery: [], rooms: {} };
  const pics = [...p.gallery, ...Object.values(p.rooms).filter((u) => !p.gallery.includes(u))];
  const fill = PLACEHOLDERS.hotels[season];
  while (pics.length < 3) pics.push(fill[pics.length % fill.length]);
  const overview =
    h.overview ||
    `${h.title} opens in ${h.general}. Our concierge can register your interest and secure priority access ahead of the opening season.`;
  return {
    id: `${season}-${h.slug}`,
    slug: h.slug,
    title: h.title,
    season,
    region: h.region,
    location: withCountry(h.general),
    location_line: h.locationLine,
    location_blurb: BLURB[h.general] || "",
    category: h.category,
    features: h.features,
    price: null,
    price_unit: "night",
    overview,
    highlights: (h.highlights.length ? h.highlights : h.features).slice(0, 6),
    key_features: h.features,
    gallery: { main: pics[0], alt1: pics[1], alt2: pics[2], all: pics },
    suites: h.suites.map((s, k) => ({ name: s.name, description: s.description, image: p.rooms[s.name] || pics[(k + 1) % pics.length] })),
    dining: h.dining,
    spa: h.spa || {},
    coming_soon: Boolean(h.comingSoon),
    sort_order: i + 1,
    published: true,
    updated_at: new Date().toISOString(),
  };
}

function restaurantRow(r, season, i) {
  const p = photos[`restaurants/${season}/${r.slug}`] || { gallery: [] };
  const fill = PLACEHOLDERS.restaurants[season];
  const gallery = p.gallery.length ? p.gallery : [fill[i % fill.length]];
  return {
    id: `${season}-${r.slug}`,
    slug: r.slug,
    title: r.title,
    season,
    region: r.region,
    location: withCountry(r.general),
    location_line: r.locationLine,
    cuisine: "",
    opening_times: r.opening,
    features: r.features,
    overview: r.overview,
    image: gallery[0],
    gallery,
    sort_order: i + 1,
    published: true,
    updated_at: new Date().toISOString(),
  };
}

async function upsert(table, rows) {
  for (let i = 0; i < rows.length; i += 50) {
    const res = await fetch(`${SB}/rest/v1/${table}?on_conflict=id`, {
      method: "POST",
      headers: { ...sbHeaders, Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify(rows.slice(i, i + 50)),
    });
    if (!res.ok) throw new Error(`${table} upsert ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
}

async function unpublishMissing(table, keepIds) {
  const live = await sbGet(`${table}?select=id,title,published`);
  if (!live.ok) throw new Error(`${table} read ${live.status}`);
  const gone = live.body.filter((r) => r.published && !keepIds.has(r.id));
  for (const r of gone) {
    if (DRY) continue;
    const res = await fetch(`${SB}/rest/v1/${table}?id=eq.${encodeURIComponent(r.id)}`, {
      method: "PATCH",
      headers: { ...sbHeaders, Prefer: "return=minimal" },
      body: JSON.stringify({ published: false }),
    });
    if (!res.ok) throw new Error(`${table} unpublish ${r.id} ${res.status}`);
  }
  return gone.map((r) => r.title);
}

for (const [table, build] of [["hotels", hotelRow], ["restaurants", restaurantRow]]) {
  if (ONLY && ONLY !== table) continue;
  const rows = ["winter", "summer"].flatMap((s) => cat[table][s].map((x, i) => build(x, s, i)));
  const withPhotos = rows.filter((r) => String(r.image || r.gallery?.main || "").includes("cloudinary")).length;
  console.log(`${table}: ${rows.length} rows (${withPhotos} with Cloudinary photos)${DRY ? " [dry run]" : ""}`);
  if (!DRY) await upsert(table, rows);
  const removed = await unpublishMissing(table, new Set(rows.map((r) => r.id)));
  console.log(`  ${DRY ? "would unpublish" : "unpublished"} (not in guides): ${removed.join(" | ") || "none"}`);
}
