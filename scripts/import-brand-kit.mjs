// Upload the Drive brand kit to Cloudinary (even/brand/...) and record it in Supabase `brand_assets`.
// Idempotent: deterministic public_ids (overwrite) + upsert on id. Writes a local manifest too.
//
//   node scripts/import-brand-kit.mjs "<brand kit folder>" [<folder of images extracted from the manual>]
// PDFs are not uploaded: their content lives in lib/brand-content.json (kind = 'content').
import fs from "fs";
import path from "path";
import { createHash } from "crypto";

const SRC = process.argv[2];
const MANUAL_IMAGES = process.argv[3];
const CONTENT = JSON.parse(fs.readFileSync("lib/brand-content.json", "utf8"));
if (!SRC || !fs.existsSync(SRC)) throw new Error("usage: node scripts/import-brand-kit.mjs <brand kit folder>");

const env = Object.fromEntries(
  fs.readFileSync(".env.local", "utf8").split(/\r?\n/)
    .filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]),
);
const CLOUD = env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const MAX_BYTES = 10 * 1024 * 1024; // Cloudinary per-file limit on this plan
const slug = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const sign = (p) => createHash("sha1")
  .update(Object.keys(p).sort().map((k) => `${k}=${p[k]}`).join("&") + env.CLOUDINARY_API_SECRET).digest("hex");

const GROUPS = [
  { dir: "Logotipos", kind: "logo" },
  { dir: "Elementos", kind: "element" },
  { dir: "Patron de Marca", kind: "pattern" },
  { dir: "Tipografia", kind: "font" },
];
const WEB = /\.(svg|png|jpe?g)$/i;
const FONT = /\.(ttf|otf|woff2?)$/i;

const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full);
    else files.push(full);
  }
})(SRC);

const items = [];
for (const full of files) {
  const rel = path.relative(SRC, full).split(path.sep).join("/");
  const ext = path.extname(full).slice(1).toLowerCase();
  const group = GROUPS.find((g) => rel.startsWith(g.dir + "/"));
  const kind = group?.kind;
  if (!kind) continue; // PDFs / .ai / .eps at the root: content extracted separately
  if (kind !== "font" && !WEB.test(full)) continue; // skip .ai/.eps sources
  if (kind === "font" && !FONT.test(full)) continue;
  const size = fs.statSync(full).size;
  if (size > MAX_BYTES) { console.log(`skip (too large ${Math.round(size / 1e6)} MB): ${rel}`); continue; }
  const name = path.basename(full, path.extname(full)).replace(/\s+/g, " ").trim();
  const variant = rel.split("/").slice(1, -1).filter((p) => !/^1x$/i.test(p)).join("-"); // Jpg / Png / Svg
  const id = `${kind}-${slug(variant ? `${name}-${variant}` : name)}-${ext}`;
  items.push({ id, kind, name, format: ext, rel, full, size });
}

// Images extracted from the brand manual (photography + brand applications), de-duplicated.
const MANUAL_MAP = {
  "p02-1": ["Travel moment — hotel corridor", "photography"],
  "p08-1": ["Primary logo — lounge signage", "application"],
  "p09-1": ["Secondary logo — luggage tag", "application"],
  "p10-1": ["Logomark — travel pillow", "application"],
  "p14-2": ["Group travel — beach pavilion", "photography"],
  "p16-1": ["Concierge meeting", "photography"],
  "p16-2": ["Private jet arrival", "photography"],
  "p25-1": ["Brand pattern — luggage tag", "application"],
  "p26-1": ["Hotel lounge call", "photography"],
  "p26-3": ["Travel mood board", "photography"],
  "p26-5": ["Private jet cabin", "photography"],
  "p28-1": ["Tote bag", "application"],
  "p29-1": ["Luggage tag — pattern", "application"],
  "p30-1": ["Logomark keyring", "application"],
  "p31-1": ["Passport covers", "application"],
};
if (MANUAL_IMAGES && fs.existsSync(MANUAL_IMAGES)) {
  for (const [file, [name, role]] of Object.entries(MANUAL_MAP)) {
    const full = path.join(MANUAL_IMAGES, `${file}.jpg`);
    if (!fs.existsSync(full)) continue;
    items.push({ id: `image-${slug(name)}`, kind: "image", role, name, format: "jpg", rel: `Manual/Manual de Marca Even BC.pdf#${file}`, full, size: fs.statSync(full).size });
  }
}

async function upload(item) {
  const raw = item.kind === "font";
  const publicId = `even/brand/${item.kind}s/${item.id}${raw ? `.${item.format}` : ""}`;
  const params = { overwrite: "true", public_id: publicId, timestamp: String(Math.floor(Date.now() / 1000)) };
  const form = new FormData();
  form.append("file", new Blob([fs.readFileSync(item.full)]), path.basename(item.full));
  for (const [k, v] of Object.entries(params)) form.append(k, v);
  form.append("api_key", env.CLOUDINARY_API_KEY);
  form.append("signature", sign(params));
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/${raw ? "raw" : "image"}/upload`, { method: "POST", body: form });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error?.message || res.status);
  return json;
}

const rows = [];
let order = 0;
for (const item of items.sort((a, b) => a.id.localeCompare(b.id))) {
  try {
    const r = await upload(item);
    rows.push({
      id: item.id, kind: item.kind, name: item.name, role: item.role ?? "", value: item.kind === "font" ? item.name.replace(/-.*$/, "") : "",
      format: item.format, url: r.secure_url, public_id: r.public_id, width: r.width ?? null, height: r.height ?? null,
      bytes: r.bytes ?? item.size, source_path: item.rel, sort_order: order++, meta: {},
    });
    console.log(`ok   ${item.rel}`);
  } catch (err) {
    console.error(`FAIL ${item.rel}: ${err.message}`);
  }
}

// Palette + typography from the brand manual (pages 19–23).
const palette = [
  ["Midnight Navy", "primary", "#02182C", "Pantone 539 CP"],
  ["Deep Blue", "primary", "#1C3A5C", "Pantone 7694 CP"],
  ["Mist", "primary", "#EDEFF0", "Pantone P 179-2 C"],
  ["EVEN Navy", "primary", "#0D2440", "Pantone 533 CP"],
  ["Charcoal", "secondary", "#1C1B19", "Pantone P 179-16 C"],
  ["Stone Grey", "secondary", "#6B6B68", "Pantone P 179-11 C"],
  ["Ivory", "secondary", "#F5F3EF", "Pantone P 179-2 C"],
  ["White", "secondary", "#FFFFFF", "Pantone P 179-1 C"],
];
palette.forEach(([name, role, hex, pantone], i) =>
  rows.push({ id: `color-${slug(name)}`, kind: "color", name, role, value: hex, format: "hex", url: "", public_id: "",
    width: null, height: null, bytes: null, source_path: "Manual/Manual de Marca Even BC.pdf", sort_order: i, meta: { pantone } }));
for (const [family, role, use] of [
  ["Resita", "primary", "Headings — serif, luxury and editorial"],
  ["Altone Medium", "secondary", "Sub-headings and accents"],
  ["Altone Regular", "secondary", "Body copy and longer text"],
]) {
  const file = rows.find((r) => r.kind === "font" && r.name.toLowerCase().startsWith(family.split(" ")[0].toLowerCase()) && (family === "Resita" || r.name.includes(family.split(" ")[1])));
  rows.push({ id: `font-role-${slug(family)}`, kind: "font", name: family, role, value: family, format: file?.format ?? "",
    url: file?.url ?? "", public_id: file?.public_id ?? "", width: null, height: null, bytes: null,
    source_path: "Manual/Manual de Marca Even BC.pdf", sort_order: 100, meta: { use } });
}
const canva = path.join(SRC, "LINK CANVA.pdf");
if (fs.existsSync(canva)) {
  rows.push({ id: "link-canva-templates", kind: "link", name: "Canva brand templates", role: "canva",
    value: "https://www.canva.com/design/DAGwzuLxQq4/vhvjvvarwXGxhhyCzwmqLg/edit", format: "url", url: "", public_id: "",
    width: null, height: null, bytes: null, source_path: "LINK CANVA.pdf", sort_order: 200, meta: {} });
}

CONTENT.sections.forEach((sec, i) =>
  rows.push({ id: `content-${sec.key}`, kind: "content", name: sec.title, role: sec.key, value: (sec.en || []).join("\n\n"),
    format: "text", url: "", public_id: "", width: null, height: null, bytes: null,
    source_path: sec.internal ? CONTENT.source.manual : CONTENT.source.research, sort_order: i,
    meta: { items: sec.items ?? [], es: sec.es ?? "", internal: Boolean(sec.internal) } }));

fs.mkdirSync("supabase/backups", { recursive: true });
fs.writeFileSync("supabase/brand-assets.manifest.json", JSON.stringify(rows, null, 2));
console.log(`\n${rows.length} rows (${rows.filter((r) => r.url).length} Cloudinary files) -> supabase/brand-assets.manifest.json`);

const res = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/brand_assets?on_conflict=id`, {
  method: "POST",
  headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
    "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
  body: JSON.stringify(rows.map((r) => ({ ...r, updated_at: new Date().toISOString() }))),
});
if (res.ok) console.log(`Supabase: upserted ${rows.length} rows into brand_assets`);
else console.log(`Supabase NOT updated (${res.status}): ${(await res.text()).slice(0, 200)}\n` +
  "Run supabase/migrations/20261009_brand_assets.sql in the Supabase SQL editor, then re-run this script.");
