// Converts the client's "Website Images" folder (google drive data/whatsapp) into optimised
// WebP files under public/images/<page>/, named per "Website Photos Alt Text.docx".
// Usage: node scripts/import-website-images.mjs
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SRC = "google drive data/whatsapp/Website Images";
const OUT = "public/images";

/** [source path relative to SRC, output path relative to OUT] */
const MAP = [
  ["1. Home Page/1. Hero/cash-macanaya-7glsOJnneKQ-unsplash.jpg", "home/luxury-private-residence-pool"],
  ["1. Home Page/2. Collections/luxury-ski-holidays-alps.jpg", "home/luxury-ski-holidays-alps"],
  ["1. Home Page/2. Collections/luxury-villa-private-pool-sea-view.jpg", "home/luxury-villa-private-pool-sea-view"],
  ["1. Home Page/3. Travel & Lifestyle/courchevel-1850-luxury-ski-resort.jpg", "home/courchevel-1850-luxury-ski-resort"],
  ["1. Home Page/3. Travel & Lifestyle/mediterranean-luxury-summer-destination.jpg", "home/mediterranean-luxury-summer-destination"],
  ["1. Home Page/3. Travel & Lifestyle/private-aircraft-luxury-travel.jpg", "home/private-aircraft-luxury-travel"],
  ["1. Home Page/3. Travel & Lifestyle/private-dinner-luxury-travel.jpg", "home/private-dinner-luxury-travel"],
  ["1. Home Page/3. Travel & Lifestyle/private-family-safari-africa.jpg", "home/private-family-safari-africa"],
  ["1. Home Page/3. Travel & Lifestyle/private-yacht-mediterranean-summer.jpg", "home/private-yacht-mediterranean-summer"],
  ["1. Home Page/5. Membership/private-travel-membership-concierge.jpg", "home/private-travel-membership-concierge"],

  ["2. Winter/1. Hero/luxury-ski-chalets-courchevel.jpeg", "winter/luxury-ski-chalets-courchevel"],
  ["2. Winter/2. Move/luxury-private-airport-transfer.jpg", "winter/luxury-private-airport-transfer"],
  ["2. Winter/2. Move/private-helicopter-transfer-alps.jpg", "winter/private-helicopter-transfer-alps"],
  ["2. Winter/2. Move/private-jet-luxury-travel.jpg", "winter/private-jet-luxury-travel"],

  ["3. Summer/1. Hero/luxury-summer-resort-private-pool.avif", "summer/luxury-summer-resort-private-pool"],
  ["3. Summer/2. Move/luxury-private-car-transfer.jpg", "summer/luxury-private-car-transfer"],
  ["3. Summer/2. Move/private-helicopter-transfer-mediterranean.jpg", "summer/private-helicopter-transfer-mediterranean"],
  ["3. Summer/2. Move/private-jet-luxury-travel.jpg", "summer/private-jet-luxury-travel"],

  ["4. Concierge Services/1. Hero/private-luxury-safari-concierge-services.jpg", "concierge/private-luxury-safari-concierge-services"],
  ["4. Concierge Services/2. What we handle/1. Private Transport/Black & white Mercedes interior.jpg", "concierge/private-chauffeur-luxury-car-service"],
  ["4. Concierge Services/2. What we handle/2. Experiences & access/private-yacht-luxury-travel.jpg", "concierge/private-yacht-luxury-travel"],
  ["4. Concierge Services/2. What we handle/3. Events & Celebrations/private-events-luxury-concierge.jpg", "concierge/private-events-luxury-concierge"],
  ["4. Concierge Services/2. What we handle/4. Wellness & Personal Services/private-wellness-luxury-concierge.jpg", "concierge/private-wellness-luxury-concierge"],
  ["4. Concierge Services/2. What we handle/5. Family Arrangements/courchevel-private-winter-experiences.jpg", "concierge/courchevel-private-winter-experiences"],
  ["4. Concierge Services/2. What we handle/6. Last Minute Requests/private-jet-luxury-travel.jpg", "concierge/private-jet-luxury-travel"],
  ["4. Concierge Services/2. What we handle/7. Dining & Reservations/private-dining-luxury-travel-experience.jpg", "concierge/private-dining-luxury-travel-experience"],
  ["4. Concierge Services/3. CTA/luxury-safari-lodge-africa.jpg", "concierge/luxury-safari-lodge-africa"],

  ["5. Membership/1. Hero/luxury-travel-membership-private-concierge.jpg", "membership/luxury-travel-membership-private-concierge"],
  ["5. Membership/2. What we do/1. Lifestyle Management/family-luxury-stay-lifestyle-management.jpg", "membership/family-luxury-stay-lifestyle-management"],
  ["5. Membership/2. What we do/2. Travel Planning/private-helicopter-coastal-travel.jpg", "membership/private-helicopter-coastal-travel"],
  ["5. Membership/2. What we do/3. Access & Reservations/courchevel-mountain-restaurant-dining.webp", "membership/courchevel-mountain-restaurant-dining"],
  ["5. Membership/2. What we do/4. Member Benefits/luxury-seaside-hotel-stay.jpg", "membership/luxury-seaside-hotel-stay"],
  ["5. Membership/4. CTA/luxury-seaside-terrace-champagne.jpg", "membership/luxury-seaside-terrace-champagne"],

  ["6. About/1. Hero/luxury-travel-lifestyle-dubai.webp", "about/luxury-travel-lifestyle-dubai"],
  ["6. About/2. Our World/1. Private Stays - Winter/luxury-chalet-courchevel-winter-private-stays.jpg", "about/luxury-chalet-courchevel-winter-private-stays"],
  ["6. About/2. Our World/2. Private Stays - Summer/luxury-villa-mediterranean-sea-view-private-stays.jpg", "about/luxury-villa-mediterranean-sea-view-private-stays"],
  ["6. About/2. Our World/3. Aviation - Private Transfers/private-aviation-mountain-transfer-luxury-travel.jpg", "about/private-aviation-mountain-transfer-luxury-travel"],
  ["6. About/2. Our World/4. Experiences - Dining Experiences/private-dining-experience-luxury-travel.jpg", "about/private-dining-experience-luxury-travel"],
  ["6. About/2. Our World/5. Access - Private Events/private-events-monaco-luxury-access.jpg", "about/private-events-monaco-luxury-access"],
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
