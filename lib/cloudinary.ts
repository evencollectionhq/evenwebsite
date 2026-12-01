// Server-only: reads CLOUDINARY_API_SECRET. Import from route handlers / server code only.
import { createHash } from "crypto";

/** Our own property images live under this Cloudinary folder. API properties are never uploaded. */
export const PROPERTY_FOLDER = "even/properties";

/** Transfer fleet images (active on Cloudinary). Brand/villa folders were cleared. */
export const TRANSFER_FOLDER = "even/transfers";

/** Folders that used to hold assets but are no longer kept on the free Cloudinary plan. */
const RETIRED_FOLDERS = [`${PROPERTY_FOLDER}/`, "even/brand/"] as const;

/** True when the URL points at a Cloudinary folder we no longer host (deleted brand/villa assets). */
export function isRetiredCloudinaryUrl(url: string): boolean {
  if (!url.includes("res.cloudinary.com")) return false;
  return RETIRED_FOLDERS.some((folder) => url.includes(`/${folder}`) || url.includes(`/${folder.replace(/\/$/, "")}/`));
}

/** Drop broken/retired Cloudinary URLs so callers can fall back to local placeholders. */
export function usableImageUrls(urls: string[] | null | undefined): string[] {
  return (urls || []).filter(
    (u) => typeof u === "string" && u.trim() && !isRetiredCloudinaryUrl(u),
  );
}

function config() {
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !key || !secret) throw new Error("Cloudinary is not configured");
  return { cloud, key, secret };
}

function sign(params: Record<string, string>, secret: string) {
  const payload = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1").update(payload + secret).digest("hex");
}

export type UploadedImage = { url: string; publicId: string };

/** Signed upload of a file (or remote URL) into the property folder. */
export async function uploadPropertyImage(
  file: Blob | string,
  slug: string,
): Promise<UploadedImage> {
  const { cloud, key, secret } = config();
  const params: Record<string, string> = {
    folder: `${PROPERTY_FOLDER}/${slug}`,
    timestamp: String(Math.floor(Date.now() / 1000)),
  };
  const form = new FormData();
  form.append("file", file);
  for (const [k, v] of Object.entries(params)) form.append(k, v);
  form.append("api_key", key);
  form.append("signature", sign(params, secret));

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, {
    method: "POST",
    body: form,
  });
  const json = (await res.json()) as { secure_url?: string; public_id?: string; error?: { message: string } };
  if (!res.ok || !json.secure_url || !json.public_id) {
    throw new Error(`Cloudinary upload failed: ${json.error?.message ?? res.status}`);
  }
  return { url: json.secure_url, publicId: json.public_id };
}

/** Public id from one of our delivery URLs, or null for anything that isn't ours. */
export function publicIdFromUrl(url: string): string | null {
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const m = url.match(/^https:\/\/res\.cloudinary\.com\/([^/]+)\/image\/upload\/(?:v\d+\/)?(.+)\.[a-z0-9]+$/i);
  if (!m || m[1] !== cloud || !m[2].startsWith(`${PROPERTY_FOLDER}/`)) return null;
  return m[2];
}

/** Best-effort removal of our own images; never touches anything outside the property folder. */
export async function deletePropertyImages(urls: string[]): Promise<void> {
  const { cloud, key, secret } = config();
  for (const url of urls) {
    const publicId = publicIdFromUrl(url);
    if (!publicId) continue;
    // invalidate: also purge CDN copies so a removed photo stops being served
    const params = { invalidate: "true", public_id: publicId, timestamp: String(Math.floor(Date.now() / 1000)) };
    const form = new FormData();
    for (const [k, v] of Object.entries(params)) form.append(k, v);
    form.append("api_key", key);
    form.append("signature", sign(params, secret));
    await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/destroy`, { method: "POST", body: form }).catch(
      () => undefined,
    );
  }
}

/** Delivery URL resized for listing cards / galleries (auto format + quality). */
export function cldResize(url: string, width: number): string {
  if (!/^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//.test(url)) return url;
  return url.replace("/image/upload/", `/image/upload/f_auto,q_auto,c_limit,w_${width}/`);
}
