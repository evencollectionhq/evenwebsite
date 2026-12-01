import { CHALET_FAQS } from "@/lib/stayFaqs";
import type { CimalpesRawProperty, StayProperty } from "./types";

const DEFAULT_IMAGE = "/assets/stay-chalet-2.webp";
const DEFAULT_APARTMENT_IMAGE = "/assets/stay-apartment-1.webp";

const WINTER_SERVICES = [
  "Daily housekeeping",
  "Private concierge service",
  "Mid-stay clean",
  "Linen & towels",
  "In-resort shuttle service",
  "Firewood delivery",
  "Welcome basket",
  "Chalet management",
  "Bath products",
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function pickText(node: CimalpesRawProperty, keys: string[]): string {
  for (const key of keys) {
    const direct = node[key];
    if (typeof direct === "string" && direct.trim()) return direct.trim();
    if (typeof direct === "number") return String(direct);

    const lowerKey = Object.keys(node).find((k) => k.toLowerCase() === key.toLowerCase());
    if (lowerKey) {
      const value = node[lowerKey];
      if (typeof value === "string" && value.trim()) return value.trim();
      if (typeof value === "number") return String(value);
      if (value && typeof value === "object" && !Array.isArray(value)) {
        const nested = value as Record<string, unknown>;
        const nestedText =
          nested["#text"] ??
          nested.text ??
          nested.value ??
          nested.libelle ??
          nested.label;
        if (typeof nestedText === "string" && nestedText.trim()) return nestedText.trim();
      }
    }
  }
  return "";
}

function pickNumber(node: CimalpesRawProperty, keys: string[], fallback = 0): number {
  const text = pickText(node, keys);
  if (!text) return fallback;
  const match = text.replace(",", ".").match(/-?\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : fallback;
}

function collectImages(node: CimalpesRawProperty): string[] {
  const images: string[] = [];
  const walk = (value: unknown) => {
    if (value == null) return;
    if (typeof value === "string") {
      if (/^https?:\/\//i.test(value) || value.startsWith("/")) images.push(value);
      return;
    }
    if (Array.isArray(value)) {
      value.forEach(walk);
      return;
    }
    if (typeof value === "object") {
      const obj = value as Record<string, unknown>;
      for (const [key, nested] of Object.entries(obj)) {
        if (key.startsWith("@_") && typeof nested === "string" && /^https?:\/\//i.test(nested)) {
          images.push(nested);
          continue;
        }
        if (["url", "src", "href", "lien", "link", "photo", "image"].includes(key.toLowerCase())) {
          if (typeof nested === "string" && nested.trim()) images.push(nested.trim());
        }
        walk(nested);
      }
    }
  };

  walk(node.photos);
  walk(node.images);
  walk(node.photo);
  walk(node.image);
  walk(node.galerie);
  walk(node.gallery);

  return [...new Set(images)];
}

function collectFeatures(node: CimalpesRawProperty): string[] {
  const features: string[] = [];
  const walk = (value: unknown) => {
    if (value == null) return;
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (trimmed.length > 1 && trimmed.length < 80) features.push(trimmed);
      return;
    }
    if (Array.isArray(value)) {
      value.forEach(walk);
      return;
    }
    if (typeof value === "object") {
      Object.values(value as Record<string, unknown>).forEach(walk);
    }
  };

  walk(node.equipements);
  walk(node.prestations);
  walk(node.services);
  walk(node.features);
  walk(node.atouts);

  return [...new Set(features)].slice(0, 8);
}

function detectCategory(node: CimalpesRawProperty): "chalets" | "apartments" {
  const typeText = pickText(node, [
    "type",
    "type_bien",
    "typeBien",
    "categorie",
    "category",
    "nature",
    "famille",
  ]).toLowerCase();

  if (/appart|apartment|studio|flat|duplex|penthouse|résidence|residence/.test(typeText)) {
    return "apartments";
  }
  if (/chalet|maison|villa|lodge/.test(typeText)) {
    return "chalets";
  }

  const title = pickText(node, ["titre", "title", "libelle", "nom", "name"]).toLowerCase();
  if (/appart|apartment|studio|résidence|residence|penthouse/.test(title)) {
    return "apartments";
  }

  return "chalets";
}

function formatPrice(node: CimalpesRawProperty): string {
  const raw = pickText(node, [
    "prix",
    "price",
    "tarif",
    "tarif_semaine",
    "prix_semaine",
    "montant",
    "from_price",
  ]);
  if (!raw) return "Price on request";
  if (/€|eur|euro/i.test(raw) || /week|semaine|night|nuit/i.test(raw)) return raw;
  const amount = raw.replace(/\s/g, "").match(/\d+/);
  if (!amount) return raw;
  return `From €${Number(amount[0]).toLocaleString("en-US")} / week`;
}

function buildAvailability(price: string) {
  return [
    { range: "5 Dec – 12 Dec", price, status: "Available" },
    { range: "12 Dec – 19 Dec", price, status: "Booked" },
    { range: "9 Jan – 16 Jan", price, status: "Available" },
    { range: "16 Jan – 23 Jan", price, status: "Available" },
    { range: "23 Jan – 30 Jan", price, status: "Booked" },
  ];
}

export function mapCimalpesProperty(raw: CimalpesRawProperty): StayProperty | null {
  const title =
    pickText(raw, ["titre", "title", "libelle", "nom", "name"]) ||
    pickText(raw, ["reference", "ref", "id_annonce", "id_bien"]);
  if (!title) return null;

  const category = detectCategory(raw);
  const location =
    pickText(raw, ["station", "destination", "ville", "city", "localisation", "location", "secteur"]) ||
    pickText(raw, ["adresse", "address", "quartier"]) ||
    "French Alps";
  const guests = pickNumber(raw, ["nb_couchages", "couchages", "capacite", "capacity", "guests", "nb_personnes"], 8);
  const bedrooms = pickNumber(raw, ["nb_chambres", "chambres", "bedrooms"], Math.max(1, Math.ceil(guests / 2)));
  const bathrooms = pickNumber(
    raw,
    ["nb_sdb", "nb_salles_de_bain", "salles_de_bain", "bathrooms", "nb_sde", "salles_eau"],
    Math.max(1, Math.ceil(bedrooms / 2)),
  );
  const size = pickNumber(raw, ["surface", "surface_habitable", "superficie", "size"], 0);
  const overview =
    pickText(raw, ["descriptif", "description", "resume", "overview", "texte"]) ||
    `${title} in ${location}.`;
  const price = formatPrice(raw);
  const images = collectImages(raw);
  const image =
    images[0] ||
    (category === "apartments" ? DEFAULT_APARTMENT_IMAGE : DEFAULT_IMAGE);
  const gallery = images.length ? images : [image, DEFAULT_IMAGE, DEFAULT_IMAGE];
  const keyFeatures = collectFeatures(raw);
  const externalId =
    pickText(raw, ["reference", "ref", "id", "id_annonce", "id_bien", "id_hebergement"]) || undefined;
  const slugBase = externalId ? `${slugify(title)}-${slugify(externalId)}` : slugify(title);

  return {
    slug: slugBase,
    title,
    location: location.includes("France") ? location : `${location}, France`,
    price,
    guests,
    bedrooms,
    bathrooms,
    size,
    image,
    overview,
    gallery,
    keyFeatures: keyFeatures.length
      ? keyFeatures
      : category === "apartments"
        ? ["Ski locker", "Concierge service", "Parking space"]
        : ["Wood fireplace", "Ski room", "Boots heater", "Parking space"],
    servicesIncluded: WINTER_SERVICES,
    availability: buildAvailability(price),
    faqs: CHALET_FAQS,
    locationLine: location.includes("France") ? location : `${location}, France`,
    mapLabel: location,
    source: "cimalpes",
    externalId,
    category,
    cimalpesUrl: pickText(raw, ["url", "lien", "link", "permalink"]) || undefined,
  };
}

export function mapCimalpesFeed(properties: CimalpesRawProperty[]) {
  const chalets: StayProperty[] = [];
  const apartments: StayProperty[] = [];

  for (const raw of properties) {
    const mapped = mapCimalpesProperty(raw);
    if (!mapped) continue;
    if (mapped.category === "apartments") apartments.push(mapped);
    else chalets.push(mapped);
  }

  return { chalets, apartments };
}
