// Converts the client's 11-2-2026 home-page image drop into optimised WebP files under
// public/images/home/. Testimonial and membership photos come from the design file's assets/opt.
// Usage: node scripts/import-home-images.mjs
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SRC = "google drive data/11-2-2026/Images/Images/1. Home Page";
const OUT = "public/images/home";

/** [source path relative to SRC, output path relative to OUT] */
const MAP = [
  ["1. Hero/even-luxury-travel-private-experiences.jpg", "even-luxury-travel-private-experiences"],

  ["2. Collections/luxury-ski-holidays-alps.jpg", "luxury-ski-holidays-alps"],
  ["2. Collections/luxury-villa-private-pool-sea-view.jpg", "luxury-villa-private-pool-sea-view"],

  ["3. Travel & Lifestyle/courchevel-1850-luxury-ski-resort.jpg", "courchevel-1850-luxury-ski-resort"],
  ["3. Travel & Lifestyle/mediterranean-luxury-summer-destination.jpg", "mediterranean-luxury-summer-destination"],
  ["3. Travel & Lifestyle/private-aircraft-luxury-travel.jpg", "private-aircraft-luxury-travel"],
  ["3. Travel & Lifestyle/private-dinner-luxury-travel.jpg", "private-dinner-luxury-travel"],
  ["3. Travel & Lifestyle/private-family-safari-africa.jpg", "private-family-safari-africa"],
  ["3. Travel & Lifestyle/private-yacht-mediterranean-summer.jpg", "private-yacht-mediterranean-summer"],

];

for (const [src, out] of MAP) {
  const dest = path.join(OUT, `${out}.webp`);
  await mkdir(path.dirname(dest), { recursive: true });
  const info = await sharp(path.join(SRC, src))
    .rotate()
    .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(dest);
  console.log(`${dest}  ${info.width}x${info.height}  ${Math.round(info.size / 1024)}KB`);
}
