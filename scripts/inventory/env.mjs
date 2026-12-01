// Reads .env.local for the inventory import scripts (service role key and Cloudinary secret
// never leave this machine).
import fs from "node:fs";

export const env = Object.fromEntries(
  fs
    .readFileSync(".env.local", "utf8")
    .split(/\r?\n/)
    .filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]),
);

export const SB = env.NEXT_PUBLIC_SUPABASE_URL;
export const sbHeaders = {
  apikey: env.SUPABASE_SERVICE_ROLE_KEY,
  Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
  "Content-Type": "application/json",
};

export async function sbGet(pathAndQuery) {
  const res = await fetch(`${SB}/rest/v1/${pathAndQuery}`, { headers: sbHeaders });
  return { ok: res.ok, status: res.status, body: res.ok ? await res.json() : await res.text() };
}
