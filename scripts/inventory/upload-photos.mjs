// Resizes each matched photo and uploads it to Cloudinary under a fixed name, so re-running
// only uploads what is missing.
//
//   node scripts/inventory/upload-photos.mjs [--dry-run]
//
// Hotels:      even/hotels/<slug>/01..10 and even/hotels/<slug>/room-<suite>
// Restaurants: even/restaurants/<season>/<slug>/01..08
// Reads  google drive data/_work/catalog.json
// Writes google drive data/_work/photos.json  ({ "<kind>/<season>/<slug>": { gallery, rooms } })
import fs from "node:fs";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { env } from "./env.mjs";
import { fold } from "./locations.mjs";

const DRY = process.argv.includes("--dry-run");
const WORK = "google drive data/_work";
const MANIFEST = `${WORK}/photos.json`;
const cat = JSON.parse(fs.readFileSync(`${WORK}/catalog.json`, "utf8"));
const done = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, "utf8")) : {};
const uploaded = new Map(Object.entries(done.__files || {}));

const CLOUD = env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const MAX_HOTEL = 10;
const MAX_RESTAURANT = 8;
const slugify = (s) => fold(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const words = (s) => new Set(fold(s).replace(/[^a-z0-9]+/g, " ").split(" ").filter((w) => w.length > 1));

function sign(params) {
  const base = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&");
  return createHash("sha1").update(base + env.CLOUDINARY_API_SECRET).digest("hex");
}

async function upload(file, publicId) {
  const key = `${publicId}|${fs.statSync(file).size}`;
  if (uploaded.has(key)) return uploaded.get(key);
  if (DRY) return `dry://${publicId}`;
  // Read the bytes first: sharp can't open Windows paths with decomposed accents ("Mélézin").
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
    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, { method: "POST", body: form });
    if (res.ok) {
      const url = (await res.json()).secure_url;
      uploaded.set(key, url);
      return url;
    }
    if (attempt >= 4) throw new Error(`upload ${publicId}: ${res.status} ${(await res.text()).slice(0, 200)}`);
    await new Promise((r) => setTimeout(r, 1500 * attempt));
  }
}

/** Picks the room photo whose path best matches a suite name ("Deluxe Room" -> ".../Deluxe Room/1.jpg"). */
function roomPhoto(suite, rooms, used) {
  const want = words(suite.name);
  let best = null, score = 0;
  for (const f of rooms) {
    if (used.has(f)) continue;
    const have = words(f.split(/[\\/]rooms?[\\/]/i).pop());
    let hit = 0;
    for (const w of want) if (have.has(w)) hit++;
    const s = hit / want.size;
    if (s > score) { score = s; best = f; }
  }
  return score >= 0.5 ? best : null;
}

function plan() {
  const jobs = [];
  for (const season of ["winter", "summer"]) {
    for (const h of cat.hotels[season]) {
      const general = h.photos.general.length ? h.photos.general : h.photos.rooms;
      const gallery = general.slice(0, MAX_HOTEL).map((f, i) => [f, `even/hotels/${h.slug}/${String(i + 1).padStart(2, "0")}`]);
      const used = new Set(general.slice(0, MAX_HOTEL));
      const rooms = {};
      for (const s of h.suites) {
        const f = roomPhoto(s, h.photos.rooms, used) || h.photos.rooms.find((x) => !used.has(x));
        if (f) {
          used.add(f);
          rooms[s.name] = [f, `even/hotels/${h.slug}/room-${slugify(s.name)}`];
        }
      }
      jobs.push({ key: `hotels/${season}/${h.slug}`, gallery, rooms });
    }
    for (const r of cat.restaurants[season]) {
      const gallery = r.photos.general
        .slice(0, MAX_RESTAURANT)
        .map((f, i) => [f, `even/restaurants/${season}/${r.slug}/${String(i + 1).padStart(2, "0")}`]);
      jobs.push({ key: `restaurants/${season}/${r.slug}`, gallery, rooms: {} });
    }
  }
  return jobs;
}

const jobs = plan();
const total = jobs.reduce((n, j) => n + j.gallery.length + Object.keys(j.rooms).length, 0);
console.log(`${jobs.length} listings, ${total} photos${DRY ? " (dry run)" : ""}`);

const out = {};
let count = 0;
const save = () => fs.writeFileSync(MANIFEST, JSON.stringify({ ...out, __files: Object.fromEntries(uploaded) }, null, 1));
const queue = jobs.flatMap((j) => [
  ...j.gallery.map(([f, id], i) => ({ j, f, id, put: (url) => ((out[j.key] ||= { gallery: [], rooms: {} }).gallery[i] = url) })),
  ...Object.entries(j.rooms).map(([name, [f, id]]) => ({ j, f, id, put: (url) => ((out[j.key] ||= { gallery: [], rooms: {} }).rooms[name] = url) })),
]);
for (const j of jobs) out[j.key] ||= { gallery: [], rooms: {} };

const failures = [];
async function worker() {
  while (queue.length) {
    const t = queue.shift();
    try {
      t.put(await upload(t.f, t.id));
    } catch (e) {
      failures.push(`${t.id}: ${e.message}`);
    }
    if (++count % 50 === 0) {
      save();
      console.log(`${count}/${total}`);
    }
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
for (const v of Object.values(out)) v.gallery = v.gallery.filter(Boolean);
save();
console.log(`done ${count}/${total}, failures ${failures.length}`);
if (failures.length) console.log(failures.slice(0, 20).join("\n"));
