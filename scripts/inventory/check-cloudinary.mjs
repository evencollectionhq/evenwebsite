// Read-only check that the Cloudinary credentials work and how much room the account has.
//   node scripts/inventory/check-cloudinary.mjs
import { env } from "./env.mjs";

const cloud = env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const auth = "Basic " + Buffer.from(`${env.CLOUDINARY_API_KEY}:${env.CLOUDINARY_API_SECRET}`).toString("base64");
const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/usage`, { headers: { Authorization: auth } });
if (!res.ok) {
  console.log("Cloudinary:", res.status, (await res.text()).slice(0, 200));
  process.exit(1);
}
const u = await res.json();
const mb = (b) => (b / 1024 / 1024).toFixed(0) + " MB";
console.log({
  plan: u.plan,
  credits: u.credits,
  storage: u.storage && mb(u.storage.usage),
  bandwidth: u.bandwidth && mb(u.bandwidth.usage),
  resources: u.resources,
  transformations: u.transformations,
});
const list = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/resources/image/upload?prefix=even/&max_results=10`, {
  headers: { Authorization: auth },
});
const j = await list.json();
console.log("sample existing:", (j.resources || []).map((r) => r.public_id));
