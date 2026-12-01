// Builds the hotel + restaurant catalogue from the client's "Business Inventory" Drive export
// (guides + seasonal photos) and matches every record to its photo folder. Writes nothing
// remote; the upload step reads the JSON this produces.
//
//   node scripts/inventory/build-catalog.mjs
//
// Inputs (both parts of the split Drive download):
//   google drive data/11-17-2026/.../Business Inventory   (part 1: guides + most photos)
//   google drive data/_work/part2/Business Inventory     (part 2, unzipped from 11-14-2026/*.zip)
// Output: google drive data/_work/catalog.json  (+ a matching report on stdout)
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { EXCLUDED_LOCATIONS, detailLocation, fold, generalLocation } from "./locations.mjs";

const DRIVE = "google drive data";
const WORK = `${DRIVE}/_work`;
const ROOTS = [
  `${DRIVE}/11-17-2026/Business Inventory-20261116T233744Z-1-001/Business Inventory`,
  `${WORK}/part2/Business Inventory`,
];
const PART2_ZIP = `${DRIVE}/11-14-2026/Business Inventory-20261114T111138Z-1-002.zip`;
if (!fs.existsSync(ROOTS[1]) && fs.existsSync(PART2_ZIP)) {
  fs.mkdirSync(`${WORK}/part2`, { recursive: true });
  execFileSync("unzip", ["-q", "-o", PART2_ZIP, "-d", `${WORK}/part2`], { stdio: "ignore" });
}

/** Guide names whose photo folder is named differently. */
const ALIASES = {
  "Naros Italian Cuisine": ["Naros Myconian Avaton"],
  "JustMe Porto Cervo": ["Just Me Porto Cervo"],
};
const IMG = /\.(jpe?g|png|webp|avif)$/i;

// ---------------------------------------------------------------- guides
execFileSync("node", ["scripts/inventory/extract-guides.mjs", `${ROOTS[0]}/Guides`, `${WORK}/guides.json`], {
  stdio: "ignore",
});
const guides = JSON.parse(fs.readFileSync(`${WORK}/guides.json`, "utf8"));
const guide = (prefix) => guides[Object.keys(guides).find((k) => k.startsWith(prefix))];

const REGION_RE = /^[A-ZÀ-Ý][A-ZÀ-Ý .'’&/()–-]+:$/;
const titleRegion = (r) => {
  const s = r.replace(/:$/, "").trim();
  return (
    { "ST. TROPEZ": "St. Tropez", "ST. MORITZ": "St. Moritz", "VAL D'ISÈRE": "Val d'Isère",
      "AMALFI COAST": "Amalfi Coast", "AMALFI COAST & CAPRI": "Amalfi Coast & Capri" }[s] ||
    s.charAt(0) + s.slice(1).toLowerCase()
  );
};
const splitList = (s) => s.split(/,\s*/).map((x) => x.trim().replace(/\.$/, "")).filter(Boolean);
const slugify = (s) => fold(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

function parseHotels(lines) {
  const hotels = [];
  let h = null, region = null, sec = null, pending = null;
  for (const l of lines) {
    if (REGION_RE.test(l)) { region = titleRegion(l); h = null; continue; }
    let m = l.match(/^Hotel Name:\s*(.*)/);
    if (m) {
      const name = m[1].trim();
      h = null;
      if (region && name && !/^hotel 1$/i.test(name)) {
        h = { title: name, region, location: "", category: "", features: [], highlights: [], suites: [],
              dining: [], spa: null, overview: "" };
        hotels.push(h);
      }
      sec = null; pending = null; continue;
    }
    if (!h) continue;
    if ((m = l.match(/^Location:\s*(.*)/))) { h.location = m[1].trim(); continue; }
    if ((m = l.match(/^Category:\s*(.*)/))) { h.category = m[1].trim(); continue; }
    if ((m = l.match(/^Filters or features:\s*(.*)/))) { h.features = splitList(m[1]); continue; }
    if (/^Highlights:?$/.test(l)) { sec = "hl"; continue; }
    if (l.startsWith("Rooms & Suites")) { sec = "rooms"; pending = null; continue; }
    if (l === "Dining") { sec = "dining"; pending = null; continue; }
    if (l === "Spa") { sec = "spa"; pending = null; continue; }
    if ((m = l.match(/^(?:Short )?Description about the hotel:\s*(.*)/i))) { sec = "desc"; h.overview = m[1].trim(); continue; }
    const text = l.replace(/^-\s+/, "");
    if (sec === "hl") h.highlights.push(text.replace(/\.$/, ""));
    else if (sec === "rooms" || sec === "dining" || sec === "spa") {
      if (pending === null) pending = text;
      else {
        const item = { name: pending, description: text };
        if (sec === "rooms") h.suites.push(item);
        else if (sec === "dining") h.dining.push(item);
        else if (!h.spa) h.spa = item;
        pending = null;
      }
    } else if (sec === "desc") h.overview = `${h.overview} ${l}`.trim();
  }
  for (const x of hotels) {
    x.comingSoon = /opening/i.test(x.location) || /to be opened/i.test(x.title);
    x.title = x.title.replace(/\s*-\s*TO BE OPENED/i, "").trim();
    x.location = x.location.replace(/\s*—.*$/, "").trim();
    const cat = x.category.split(",")[0].trim();
    x.category = { "Iconic Hotels": "Iconic Hotel", "Boutique Hotels": "Boutique Hotel", "Luxury resorts": "Luxury Resort" }[cat] || cat || "Luxury Resort";
  }
  return hotels;
}

const SUMMER_REST_REGIONS = new Set(["ST. TROPEZ", "MONACO", "IBIZA", "MYKONOS", "SARDINIA", "AMALFI COAST & CAPRI"]);
function parseSummerRestaurants(lines) {
  const out = [];
  let r = null, region = null;
  for (const l of lines) {
    if (SUMMER_REST_REGIONS.has(l)) { region = titleRegion(l); continue; }
    if (!region) continue;
    let m = l.match(/^\d+\.\s*(.+)/);
    if (m) { r = { title: m[1].trim(), region, location: "", opening: [], features: [], overview: "" }; out.push(r); continue; }
    if (!r) continue;
    if ((m = l.match(/^Location:\s*(.*)/))) r.location = m[1].trim();
    else if ((m = l.match(/^Opening time:\s*(.*)/))) r.opening = splitList(m[1]);
    else if ((m = l.match(/^Filters or features:\s*(.*)/))) r.features = splitList(m[1]);
    else if ((m = l.match(/^Short Description:\s*(.*)/))) r.overview = m[1].trim();
    else if (r.overview) r.overview = `${r.overview} ${l}`.trim();
  }
  return out;
}

// Winter guide (Nov 2026 layout): plain region headings, "N. Restaurant name: X", then fields.
const WINTER_REST_REGIONS = new Set(["Courchevel", "St. Moritz", "Gstaad", "Dolomites", "Val d'Isère"]);
function parseWinterRestaurants(lines) {
  const out = [];
  let r = null, region = null, inDesc = false;
  for (const l of lines) {
    if (WINTER_REST_REGIONS.has(l)) { region = l; r = null; inDesc = false; continue; }
    let m = l.match(/^\d+\.\s*Restaurant name:\s*(.+)/i);
    if (m && region) { r = { title: m[1].trim(), region, location: "", opening: [], features: [], overview: "" }; out.push(r); inDesc = false; continue; }
    if (!r) continue;
    if ((m = l.match(/^Location:\s*(.*)/))) r.location = m[1].trim();
    else if ((m = l.match(/^Opening time:\s*(.*)/))) r.opening = splitList(m[1]);
    else if ((m = l.match(/^Filters or features:\s*(.*)/))) r.features = splitList(m[1]);
    else if ((m = l.match(/^Short Description:\s*(.*)/i))) { r.overview = m[1].trim(); inDesc = true; }
    else if (inDesc) r.overview = `${r.overview} ${l}`.trim();
  }
  // "Akari (it was Nama before)" -> "Akari", keeping "Nama" to find its photo folder.
  for (const x of out) {
    const former = x.title.match(/\((?:it was|formerly)\s+([^)]*?)(?:\s+before)?\)/i);
    if (former) x.aliases = [former[1].trim()];
    x.title = x.title.replace(/\s*\((?:it was|formerly)[^)]*\)/i, "").trim();
  }
  return out;
}

// ---------------------------------------------------------------- photos
const natural = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
const walkFiles = (d) =>
  fs.existsSync(d)
    ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
        const p = path.join(d, e.name);
        if (e.name.startsWith(".") || e.name === "__MACOSX") return [];
        return e.isDirectory() ? walkFiles(p) : [p];
      })
    : [];

/** Summer hotel photos come as one zip per hotel; unpack each once into _work. */
function unpackHotelZips() {
  const dirs = [];
  for (const root of ROOTS) {
    const base = `${root}/Seasonal Content Photos/Summer/Accommodation/Hotel`;
    for (const zip of walkFiles(base).filter((f) => f.endsWith(".zip"))) {
      const region = path.basename(path.dirname(zip));
      const dest = path.join(WORK, "hotel-zips", region, path.basename(zip, ".zip"));
      if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
        execFileSync("unzip", ["-q", "-o", zip, "-d", dest], { stdio: "ignore" });
      }
      dirs.push({ region, name: path.basename(zip, ".zip"), dir: dest });
    }
  }
  return dirs;
}

/** Item folders: <section>/<Region>/<Item>/... across both download parts. */
function itemFolders(section) {
  const items = new Map();
  for (const root of ROOTS) {
    const base = `${root}/Seasonal Content Photos/${section}`;
    if (!fs.existsSync(base)) continue;
    for (const region of fs.readdirSync(base, { withFileTypes: true }).filter((e) => e.isDirectory())) {
      const rdir = path.join(base, region.name);
      for (const item of fs.readdirSync(rdir, { withFileTypes: true }).filter((e) => e.isDirectory())) {
        const key = `${region.name}/${item.name}`;
        const entry = items.get(key) || { region: region.name, name: item.name, dirs: [] };
        entry.dirs.push(path.join(rdir, item.name));
        items.set(key, entry);
      }
    }
  }
  return [...items.values()];
}

function photosOf(folder) {
  const files = folder.dirs.flatMap(walkFiles).filter((f) => IMG.test(f));
  const seen = new Set();
  const unique = files.filter((f) => {
    const k = path.basename(f).toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  const isRoom = (f) => /[\\/]rooms?[\\/]/i.test(f);
  return {
    general: unique.filter((f) => !isRoom(f)).sort(natural),
    rooms: unique.filter(isRoom).sort(natural),
  };
}

// ---------------------------------------------------------------- matching
// Words that say where or what a place is, not which one it is: they must not decide a match.
const STOP = new Set(("the a de la le les l il el di du des da by and et at of s " +
  "hotel hotels restaurant restaurants ristorante luxury collection resort spa club beach plage bar lounge " +
  "saint st tropez ramatuelle monte carlo monaco ibiza mykonos sardinia sardegna costa smeralda porto cervo " +
  "capri amalfi positano courchevel meribel moritz gstaad dolomites dolomiti cortina val isere thorens " +
  "palace grand").split(" "));
const tokens = (s) => new Set(fold(s).replace(/[^a-z0-9]+/g, " ").split(" ").filter((t) => t && !STOP.has(t)));
const same = (x, y) => x === y || (x.length > 4 && y.length > 4 && (x.startsWith(y) || y.startsWith(x)));
/** Dice overlap of the distinctive words in a guide name and a folder name (0..1). */
function score(name, folderName) {
  const a = tokens(name), b = tokens(folderName);
  if (!a.size || !b.size) return fold(name) === fold(folderName) ? 1 : 0;
  let hit = 0;
  for (const t of a) if ([...b].some((x) => same(t, x))) hit++;
  return (2 * hit) / (a.size + b.size);
}
/** Guide section and photo-folder region, spelled the same way ("Dolomiti" = "Dolomites", "St.Tropez" = "St. Tropez"). */
const regionKey = (s) => {
  const k = fold(s).replace(/[^a-z]/g, "");
  return { dolomiti: "dolomites", amalficoastcapri: "amalficoast" }[k] || k;
};

/** Two folders for the same place (e.g. "Les Palmiers" and "Club Les Palmiers") become one. */
function mergeTwins(folders) {
  const out = [];
  for (const f of folders) {
    const twin = out.find((o) => regionKey(o.region) === regionKey(f.region) && score(o.name, f.name) >= 0.99);
    if (twin) twin.dirs.push(...f.dirs);
    else out.push({ ...f, dirs: [...f.dirs] });
  }
  return out;
}

/** Pairs every record with its folder, strongest matches first, so a loose match can't take another's folder. */
function assignFolders(recs, folders) {
  const pairs = [];
  recs.forEach((r, i) => {
    for (const name of [r.title, ...(r.aliases || []), ...(ALIASES[r.title] || [])])
      folders.forEach((f, j) => {
        if (regionKey(f.region) !== regionKey(r.region)) return;
        const s = score(name, f.name);
        if (s >= 0.5) pairs.push([s, i, j]);
      });
  });
  pairs.sort((x, y) => y[0] - x[0]);
  const byRec = new Map(), taken = new Set();
  for (const [, i, j] of pairs) {
    if (byRec.has(i) || taken.has(j)) continue;
    byRec.set(i, folders[j]);
    taken.add(j);
  }
  return byRec;
}

// ---------------------------------------------------------------- build
const report = [];
const result = { hotels: { winter: [], summer: [] }, restaurants: { winter: [], summer: [] } };

const summerHotelDirs = unpackHotelZips().map((z) => ({ region: z.region, name: z.name, dirs: [z.dir] }));
// Part 2 also holds unzipped summer hotel folders (The Wild, Le Dune Piscinas): merge by name.
for (const f of itemFolders("Summer/Accommodation/Hotel")) {
  const twin = summerHotelDirs.find((z) => score(f.name, z.name) >= 0.75);
  if (twin) twin.dirs.push(...f.dirs);
  else summerHotelDirs.push(f);
}
const folderSets = {
  hotels: { winter: mergeTwins(itemFolders("Winter/Accommodation/Hotels")), summer: summerHotelDirs },
  restaurants: {
    winter: mergeTwins(itemFolders("Winter/Experience/Restaurants")),
    summer: mergeTwins(itemFolders("Summer/Experience/Restaurants")),
  },
};

const records = {
  hotels: { winter: parseHotels(guide("EVEN Winter Hotels")), summer: parseHotels(guide("EVEN Summer Hotels")) },
  restaurants: {
    winter: parseWinterRestaurants(guide("EVEN Winter Restaurants")),
    summer: parseSummerRestaurants(guide("EVEN Summer Restaurants")),
  },
};

for (const kind of ["hotels", "restaurants"]) {
  for (const season of ["winter", "summer"]) {
    const folders = folderSets[kind][season];
    const used = new Set();
    const slugs = new Set();
    const recs = records[kind][season].filter((r) => {
      if (!EXCLUDED_LOCATIONS.some((re) => re.test(fold(r.location)))) return true;
      report.push(`excluded (client): ${kind}/${season} ${r.title} — ${r.location}`);
      return false;
    });
    const matched = assignFolders(recs, folders);
    for (const [i, r] of recs.entries()) {
      const general = generalLocation(season, r.region, r.location || r.region);
      let slug = slugify(r.title);
      if (slugs.has(slug)) slug = `${slug}-${slugify(general)}`;
      slugs.add(slug);
      const folder = matched.get(i) || null;
      if (folder) used.add(folder);
      const photos = folder ? photosOf(folder) : { general: [], rooms: [] };
      if (!folder) report.push(`no photo folder: ${kind}/${season} ${r.title}`);
      else if (!photos.general.length && !photos.rooms.length) report.push(`empty photo folder: ${kind}/${season} ${r.title} (${folder.name})`);
      result[kind][season].push({
        ...r,
        slug,
        general,
        locationLine: detailLocation(r.location || general, general),
        folder: folder ? `${folder.region}/${folder.name}` : null,
        photos,
      });
    }
    for (const f of folders.filter((f) => !used.has(f))) report.push(`unused photo folder: ${kind}/${season} ${f.region}/${f.name}`);
  }
}

fs.writeFileSync(`${WORK}/catalog.json`, JSON.stringify(result, null, 1));
const count = (k, s) => result[k][s].length;
console.log("hotels", count("hotels", "winter"), count("hotels", "summer"), "| restaurants", count("restaurants", "winter"), count("restaurants", "summer"));
for (const k of ["hotels", "restaurants"]) for (const s of ["winter", "summer"]) {
  const rows = result[k][s];
  const withPhotos = rows.filter((r) => r.photos.general.length + r.photos.rooms.length).length;
  const locs = rows.reduce((m, r) => ((m[r.general] = (m[r.general] || 0) + 1), m), {});
  console.log(`${k}/${s}: ${withPhotos}/${rows.length} with photos | locations ${JSON.stringify(locs)}`);
}
console.log(report.join("\n"));
