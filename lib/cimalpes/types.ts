export type CimalpesRawProperty = Record<string, unknown>;

export type CimalpesFeedResult = {
  fetchedAt: string;
  properties: CimalpesRawProperty[];
  error?: string;
};

export type StayProperty = {
  slug: string;
  title: string;
  location: string;
  price: string;
  guests: number;
  bedrooms: number;
  bathrooms: number;
  size: number;
  image: string;
  overview: string;
  gallery: string[];
  keyFeatures: string[];
  servicesIncluded: string[];
  availability: { range: string; price: string; status: string }[];
  faqs: { q: string; a: string }[];
  locationLine: string;
  mapLabel: string;
  lat?: number;
  lng?: number;
  /** "even" = our own property (Supabase + Cloudinary); "cimalpes" = live API, read-only. */
  source: "cimalpes" | "static" | "even";
  externalId?: string;
  category: "chalets" | "apartments" | "villas";
  cimalpesUrl?: string;
  /** "Prix sur demande" listings that Cimalpes ranks above its most expensive priced ones. */
  premiumOnRequest?: boolean;
  /** Listed whatever its price (owners EVEN works with directly). */
  alwaysListed?: boolean;
  /** Free arrival days from the partner calendar (ISO dates), for the enquiry date picker. */
  arrivalDays?: string[];
};
