// Upsert transfer rows from the Cloudinary backup into Supabase.
//   node scripts/seed-transfers.mjs [supabase/backups/transfers-cloudinary-YYYY-MM-DD.json]
import fs from "fs";

const file =
  process.argv[2] ||
  fs
    .readdirSync("supabase/backups")
    .filter((f) => f.startsWith("transfers-cloudinary-") && f.endsWith(".json"))
    .sort()
    .at(-1);

if (!file) throw new Error("No transfers-cloudinary-*.json backup found");
const filePath = file.includes("/") || file.includes("\\") ? file : `supabase/backups/${file}`;
const rows = JSON.parse(fs.readFileSync(filePath, "utf8"));

const env = Object.fromEntries(
  fs
    .readFileSync(".env.local", "utf8")
    .split(/\r?\n/)
    .filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]),
);

const SB = env.NEXT_PUBLIC_SUPABASE_URL;
const headers = {
  apikey: env.SUPABASE_SERVICE_ROLE_KEY,
  Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
  "Content-Type": "application/json",
  Prefer: "resolution=merge-duplicates,return=minimal",
};

const check = await fetch(`${SB}/rest/v1/transfers?select=id&limit=1`, {
  headers: { apikey: headers.apikey, Authorization: headers.Authorization },
});
if (!check.ok) {
  console.error("Table public.transfers is missing. Run supabase/migrations/20261009_transfers.sql first.");
  console.error(await check.text());
  process.exit(2);
}

const res = await fetch(`${SB}/rest/v1/transfers?on_conflict=id`, {
  method: "POST",
  headers,
  body: JSON.stringify(rows),
});
if (!res.ok) {
  console.error(`Upsert failed (${res.status}): ${(await res.text()).slice(0, 500)}`);
  process.exit(1);
}
console.log(`Upserted ${rows.length} transfers from ${filePath}`);
