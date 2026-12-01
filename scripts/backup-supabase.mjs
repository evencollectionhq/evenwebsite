// Full Supabase backup via the REST API (no pg_dump needed).
//
//   node scripts/backup-supabase.mjs [outDir]
//
// Writes to backup/supabase-<date>/ by default:
//   data/<table>.json   every row of every public table
//   schema.sql          CREATE TABLE statements rebuilt from the live API schema
//   migrations/         copy of supabase/migrations (RLS policies, indexes, triggers)
//   storage/<bucket>/   every storage object (if any buckets exist)
//   auth-users.json     auth users (if any)
//   manifest.json       row counts + source project
import fs from "fs";
import path from "path";

const env = Object.fromEntries(
  fs.readFileSync(".env.local", "utf8").split(/\r?\n/)
    .filter((l) => l.includes("=") && !l.trim().startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]),
);
const URL_ = env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = env.SUPABASE_SERVICE_ROLE_KEY;
if (!URL_ || !KEY) throw new Error("NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY missing in .env.local");
const H = { apikey: KEY, Authorization: `Bearer ${KEY}` };

const OUT = process.argv[2] || path.join("backup", `supabase-${new Date().toISOString().slice(0, 10)}`);
const write = (rel, data) => {
  const p = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, typeof data === "string" || Buffer.isBuffer(data) ? data : JSON.stringify(data, null, 2) + "\n");
};

async function get(url, headers = {}) {
  const r = await fetch(url, { headers: { ...H, ...headers } });
  if (!r.ok) throw new Error(`${r.status} ${url}: ${await r.text()}`);
  return r;
}

const PG_TYPE = { int16: "smallint", int32: "integer", int64: "bigint", float: "real", double: "double precision", string: "text" };
const pgType = (d) => PG_TYPE[d.format] ?? d.format ?? PG_TYPE[d.type] ?? d.type;

function columnSql(name, def, required) {
  let type = pgType(def);
  if (def.type === "array" && def.items) type = `${pgType(def.items)}[]`;
  const parts = [`"${name}"`, type];
  if (def.default !== undefined) {
    const d = def.default;
    parts.push(`default ${typeof d === "string" && !/\(|^(true|false|-?\d+(\.\d+)?)$/.test(d) ? `'${d.replace(/'/g, "''")}'` : d}`);
  }
  if (required) parts.push("not null");
  if (def.description?.includes("<pk/>")) parts.push("primary key");
  const fk = def.description?.match(/<fk table='([^']+)' column='([^']+)'\/>/);
  if (fk) parts.push(`references public."${fk[1]}"("${fk[2]}")`);
  return parts.join(" ");
}

async function backupTables(spec) {
  const counts = {};
  const ddl = [`-- Rebuilt from ${URL_} on ${new Date().toISOString()}`,
    "-- Column types/defaults/PKs only. Apply migrations/ afterwards for RLS, indexes and triggers.", ""];
  for (const [table, def] of Object.entries(spec.definitions || {})) {
    const req = new Set(def.required || []);
    ddl.push(`create table if not exists public."${table}" (`,
      Object.entries(def.properties).map(([c, d]) => "  " + columnSql(c, d, req.has(c))).join(",\n"),
      ");", "");

    const rows = [];
    for (let from = 0; ; from += 1000) {
      const r = await get(`${URL_}/rest/v1/${table}?select=*`, { Range: `${from}-${from + 999}`, "Range-Unit": "items" });
      const page = await r.json();
      rows.push(...page);
      if (page.length < 1000) break;
    }
    write(`data/${table}.json`, rows);
    counts[table] = rows.length;
    console.log(`  table ${table}: ${rows.length} rows`);
  }
  write("schema.sql", ddl.join("\n"));
  return counts;
}

async function listObjects(bucket, prefix = "") {
  const r = await fetch(`${URL_}/storage/v1/object/list/${bucket}`, {
    method: "POST",
    headers: { ...H, "Content-Type": "application/json" },
    body: JSON.stringify({ prefix, limit: 10000, offset: 0 }),
  });
  const items = await r.json();
  const files = [];
  for (const it of items) {
    const p = prefix ? `${prefix}/${it.name}` : it.name;
    if (it.id) files.push(p);
    else files.push(...(await listObjects(bucket, p)));
  }
  return files;
}

async function backupStorage() {
  const buckets = await (await get(`${URL_}/storage/v1/bucket`)).json();
  write("storage/buckets.json", buckets);
  const counts = {};
  for (const b of buckets) {
    const files = await listObjects(b.id);
    for (const f of files) {
      const r = await get(`${URL_}/storage/v1/object/${b.id}/${f.split("/").map(encodeURIComponent).join("/")}`);
      write(`storage/${b.id}/${f}`, Buffer.from(await r.arrayBuffer()));
    }
    counts[b.id] = files.length;
    console.log(`  bucket ${b.id}: ${files.length} files`);
  }
  return counts;
}

async function backupAuth() {
  const users = [];
  for (let page = 1; ; page++) {
    const r = await fetch(`${URL_}/auth/v1/admin/users?page=${page}&per_page=1000`, { headers: H });
    if (!r.ok) return null;
    const { users: batch = [] } = await r.json();
    users.push(...batch);
    if (batch.length < 1000) break;
  }
  if (users.length) write("auth-users.json", users);
  console.log(`  auth users: ${users.length}`);
  return users.length;
}

const spec = await (await get(`${URL_}/rest/v1/`, { Accept: "application/openapi+json" })).json();
console.log(`Backing up ${URL_} -> ${OUT}`);
const tables = await backupTables(spec);
const storage = await backupStorage();
const authUsers = await backupAuth();
write("rpc-functions.txt", Object.keys(spec.paths).filter((p) => p.startsWith("/rpc/")).map((p) => p.slice(5)).join("\n") + "\n");
const migrations = fs.readdirSync("supabase/migrations").sort();
for (const f of migrations) {
  write(`migrations/${f}`, fs.readFileSync(path.join("supabase/migrations", f)));
}
// One file to paste into the new project's SQL editor: migrations (RLS, indexes, checks)
// first, then schema.sql to create any table that has no migration.
write("setup.sql", [
  ...migrations.map((f) => `-- ===== ${f} =====\n${fs.readFileSync(path.join("supabase/migrations", f), "utf8")}`),
  `-- ===== schema.sql (tables without a migration) =====\n${fs.readFileSync(path.join(OUT, "schema.sql"), "utf8")}`,
  `-- ===== privileges (new projects grant nothing by default) =====
-- The site reads with the anon/publishable key and writes only with the service/secret key.
alter table public.restaurants enable row level security;
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant select on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to service_role;
notify pgrst, 'reload schema';
`,
].join("\n\n"));
write("manifest.json", { source: URL_, createdAt: new Date().toISOString(), tables, storage, authUsers });
console.log("done");
