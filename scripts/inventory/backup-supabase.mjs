// Saves a full copy of the live catalogue tables to supabase/backups before an import.
//   node scripts/inventory/backup-supabase.mjs
import fs from "node:fs";
import { sbGet } from "./env.mjs";

const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
for (const table of ["hotels", "restaurants"]) {
  const r = await sbGet(`${table}?select=*`);
  if (!r.ok) {
    console.log(`${table}: not available (${r.status}) ${String(r.body).slice(0, 160)}`);
    continue;
  }
  const file = `supabase/backups/${table}-before-import-${stamp}.json`;
  fs.writeFileSync(file, JSON.stringify(r.body, null, 1));
  const seasons = r.body.reduce((m, x) => ((m[x.season] = (m[x.season] || 0) + 1), m), {});
  console.log(`${table}: ${r.body.length} rows ${JSON.stringify(seasons)} -> ${file}`);
}
