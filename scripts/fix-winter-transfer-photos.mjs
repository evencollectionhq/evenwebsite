// Give winter transfer models their own winter photos.
//
// The original migration uploaded both seasons to even/transfers/<type>/<slug>/NN, so winter rows
// ended up showing the summer pictures. This uploads the client's winter-only photos to
// even/transfers/winter/<type>/<slug>/NN and updates only the matching winter rows in Supabase.
//
//   node scripts/fix-winter-transfer-photos.mjs [--dry-run]
import fs from "fs";
import path from "path";
import { createHash } from "crypto";

const DRY = process.argv.includes("--dry-run");
const SRC =
  "google drive data/11-17-2026/Business Inventory-20261116T233744Z-1-001/Business Inventory/Seasonal Content Photos/Winter/Transfers";

// mode "replace": winter photo(s) only (the existing ones are summer scenery).
// mode "lead": winter photo first, then the existing (season-neutral) photos.
const FIXES = [
  { type: "helicopter", slug: "airbus-h125", mode: "replace", files: ["Helicopters/Airbus H125/Private-transfer-Courchevel-Helicopter-H125.webp"] },
  { type: "helicopter", slug: "airbus-h130", mode: "replace", files: ["Helicopters/Airbus H130/Private-transfer-Courchevel-Helicopter-h130.webp"] },
  { type: "helicopter", slug: "airbus-as355", mode: "replace", files: ["Helicopters/Airbus AS355/Private-transfer-Courchevel-Helicopter-AS355.webp"] },
  { type: "helicopter", slug: "airbus-ec135", mode: "replace", files: ["Helicopters/Airbus EC135/Private-transfer-Courchevel-Helicopter-EC135.webp"] },
  { type: "helicopter", slug: "bell-429", mode: "replace", files: ["Helicopters/Bell 429/Private-transfer-Courchevel-Helicopter-Bell-429.jpg.png"] },
  { type: "car", slug: "mercedes-g-class", mode: "lead", files: ["Cars/Mercedes G Class/Private-transfer-Courchevel-Mercedes-G-Class.jpg"] },
  { type: "car", slug: "mercedes-v-class-luxe", mode: "lead", files: ["Cars/Mercedes V Class Luxe/Private-transfer-Courchevel-Mercedes-V-Class-Luxe.jpg"] },
];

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
    .update(Object.keys(p).sort().map((k) => `${k}=${p[k]}`).join("&") + env.CLOUDINARY_API_SECRET)
    .digest("hex");

async function upload(filePath, publicId) {
  const params = { public_id: publicId, overwrite: "true", timestamp: String(Math.floor(Date.now() / 1000)) };
  const form = new FormData();
  form.append("file", new Blob([fs.readFileSync(filePath)]), path.basename(filePath));
  for (const [k, v] of Object.entries(params)) form.append(k, v);
  form.append("api_key", env.CLOUDINARY_API_KEY);
  form.append("signature", sign(params));
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, { method: "POST", body: form });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error?.message || res.status);
  return json.secure_url;
}

const ids = FIXES.map((f) => `winter-${f.type}-${f.slug}`);
const res = await fetch(`${SB}/rest/v1/transfers?select=id,images&id=in.(${ids.join(",")})`, { headers: sbHeaders });
if (!res.ok) throw new Error(`Supabase read failed ${res.status}: ${await res.text()}`);
const current = Object.fromEntries((await res.json()).map((r) => [r.id, r.images || []]));

const missing = ids.filter((id) => !(id in current));
if (missing.length) throw new Error(`Winter rows not found: ${missing.join(", ")}`);
for (const f of FIXES) for (const file of f.files) {
  if (!fs.existsSync(path.join(SRC, file))) throw new Error(`Missing winter photo: ${file}`);
}

fs.mkdirSync("supabase/backups", { recursive: true });
const backup = `supabase/backups/transfers-winter-before-photo-fix-${new Date().toISOString().slice(0, 10)}.json`;
fs.writeFileSync(backup, JSON.stringify(current, null, 2));
console.log(`Backed up ${ids.length} winter rows to ${backup}`);

for (const f of FIXES) {
  const id = `winter-${f.type}-${f.slug}`;
  const winterUrls = [];
  for (let i = 0; i < f.files.length; i++) {
    const publicId = `even/transfers/winter/${f.type}/${f.slug}/${String(i + 1).padStart(2, "0")}`;
    winterUrls.push(DRY ? `https://res.cloudinary.com/${CLOUD}/image/upload/${publicId}` : await upload(path.join(SRC, f.files[i]), publicId));
  }
  const images = f.mode === "replace" ? winterUrls : [...winterUrls, ...current[id].filter((u) => !winterUrls.includes(u))];
  console.log(`${DRY ? "would set" : "set"} ${id}: ${current[id].length} -> ${images.length} photos (${f.mode})`);
  if (DRY) continue;
  const up = await fetch(`${SB}/rest/v1/transfers?id=eq.${id}`, {
    method: "PATCH",
    headers: { ...sbHeaders, Prefer: "return=minimal" },
    body: JSON.stringify({ images, updated_at: new Date().toISOString() }),
  });
  if (!up.ok) throw new Error(`Supabase update failed for ${id} (${up.status}): ${await up.text()}`);
}
console.log(DRY ? "Dry run complete — nothing uploaded or changed." : "Winter transfer photos updated.");
