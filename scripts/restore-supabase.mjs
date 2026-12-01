// Restore a backup made by scripts/backup-supabase.mjs into another Supabase project.
//
//   1. New project → SQL Editor → run <backupDir>/setup.sql   (creates tables, RLS, indexes)
//   2. TARGET_SUPABASE_URL=https://xxx.supabase.co TARGET_SUPABASE_SERVICE_ROLE_KEY=... \
//        node scripts/restore-supabase.mjs backup/supabase-YYYY-MM-DD
//   3. Update NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY / SUPABASE_SERVICE_ROLE_KEY
//      in .env.local and on Vercel.
//
// Upserts on primary key, so re-running is safe.
import fs from "fs";
import path from "path";

const DIR = process.argv[2];
const URL_ = process.env.TARGET_SUPABASE_URL?.replace(/\/$/, "");
const KEY = process.env.TARGET_SUPABASE_SERVICE_ROLE_KEY;
if (!DIR || !fs.existsSync(path.join(DIR, "manifest.json"))) throw new Error("usage: node scripts/restore-supabase.mjs <backupDir>");
if (!URL_ || !KEY) throw new Error("set TARGET_SUPABASE_URL and TARGET_SUPABASE_SERVICE_ROLE_KEY");

const manifest = JSON.parse(fs.readFileSync(path.join(DIR, "manifest.json"), "utf8"));
if (manifest.source.replace(/\/$/, "") === URL_) throw new Error("target is the same project as the backup source");
const H = { apikey: KEY, Authorization: `Bearer ${KEY}` };

async function req(method, url, body, headers = {}) {
  const r = await fetch(url, { method, headers: { ...H, ...headers }, body });
  if (!r.ok) throw new Error(`${r.status} ${method} ${url}: ${await r.text()}`);
  return r;
}

console.log(`Restoring ${DIR} -> ${URL_}`);

for (const table of Object.keys(manifest.tables)) {
  const rows = JSON.parse(fs.readFileSync(path.join(DIR, "data", `${table}.json`), "utf8"));
  for (let i = 0; i < rows.length; i += 500) {
    await req("POST", `${URL_}/rest/v1/${table}`, JSON.stringify(rows.slice(i, i + 500)), {
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    });
  }
  const r = await req("GET", `${URL_}/rest/v1/${table}?select=*&limit=1`, undefined, { Prefer: "count=exact" });
  const total = r.headers.get("content-range")?.split("/")[1];
  console.log(`  table ${table}: ${rows.length} restored, ${total} now in target`);
}

const bucketsFile = path.join(DIR, "storage", "buckets.json");
const buckets = fs.existsSync(bucketsFile) ? JSON.parse(fs.readFileSync(bucketsFile, "utf8")) : [];
for (const b of buckets) {
  await fetch(`${URL_}/storage/v1/bucket`, {
    method: "POST",
    headers: { ...H, "Content-Type": "application/json" },
    body: JSON.stringify({ id: b.id, name: b.name, public: b.public, file_size_limit: b.file_size_limit, allowed_mime_types: b.allowed_mime_types }),
  }); // 409 if it already exists — fine
  const root = path.join(DIR, "storage", b.id);
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  const files = fs.existsSync(root) ? walk(root) : [];
  for (const f of files) {
    const key = path.relative(root, f).split(path.sep).map(encodeURIComponent).join("/");
    await req("POST", `${URL_}/storage/v1/object/${b.id}/${key}`, fs.readFileSync(f), { "x-upsert": "true" });
  }
  console.log(`  bucket ${b.id}: ${files.length} files`);
}

if (manifest.authUsers) {
  console.log(`  ! ${manifest.authUsers} auth users in backup/auth-users.json are NOT restored automatically (passwords can't be exported via API).`);
}
console.log("done");
