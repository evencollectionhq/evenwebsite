// One-off: copy every `villas` image that isn't already on our Cloudinary into
// even/properties/<slug>/ and rewrite the row's `images` array. Back up the table first
// (supabase/backups). A row is only updated when all of its images uploaded successfully.
//
//   node scripts/migrate-villa-images-to-cloudinary.mjs [--dry-run]
import fs from "fs";
import { createHash } from "crypto";

const env = Object.fromEntries(
  fs.readFileSync(".env.local", "utf8").split(/\r?\n/)
    .filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]),
);
const DRY = process.argv.includes("--dry-run");
const SB = env.NEXT_PUBLIC_SUPABASE_URL;
const sbHeaders = { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}` };
const CLOUD = env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

const sign = (p) => createHash("sha1")
  .update(Object.keys(p).sort().map((k) => `${k}=${p[k]}`).join("&") + env.CLOUDINARY_API_SECRET)
  .digest("hex");

async function upload(remoteUrl, slug, index) {
  const params = { public_id: String(index + 1).padStart(2, "0"), folder: `even/properties/${slug}`,
    overwrite: "true", timestamp: String(Math.floor(Date.now() / 1000)) };
  const form = new FormData();
  form.append("file", remoteUrl);
  for (const [k, v] of Object.entries(params)) form.append(k, v);
  form.append("api_key", env.CLOUDINARY_API_KEY);
  form.append("signature", sign(params));
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, { method: "POST", body: form });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error?.message || res.status);
  return json.secure_url;
}

const rows = await (await fetch(`${SB}/rest/v1/villas?select=id,slug,images`, { headers: sbHeaders })).json();
for (const row of rows) {
  const images = Array.isArray(row.images) ? row.images : [];
  if (images.every((u) => u.startsWith(`https://res.cloudinary.com/${CLOUD}/`))) {
    console.log(`${row.slug}: already on Cloudinary`);
    continue;
  }
  try {
    const next = [];
    for (const [i, url] of images.entries()) {
      next.push(url.startsWith(`https://res.cloudinary.com/${CLOUD}/`) ? url : DRY ? `(would upload) ${url}` : await upload(url, row.slug, i));
    }
    if (DRY) { console.log(row.slug, next); continue; }
    const res = await fetch(`${SB}/rest/v1/villas?id=eq.${encodeURIComponent(row.id)}`, {
      method: "PATCH",
      headers: { ...sbHeaders, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ images: next, updated_at: new Date().toISOString() }),
    });
    if (!res.ok) throw new Error(`Supabase update ${res.status}: ${await res.text()}`);
    console.log(`${row.slug}: ${next.length} images migrated`);
  } catch (err) {
    console.error(`${row.slug}: NOT migrated (row left unchanged) — ${err.message}`);
  }
}
