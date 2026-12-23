// Transfer fleets: details in Supabase (`transfers`), images on Cloudinary.
// Falls back to the local Business Inventory when the table is empty / missing.
import { INVENTORY } from "@/lib/inventory";
import { cldResize } from "@/lib/cloudinary";

export const OWN_TRANSFERS_TAG = "own-transfers";

export type TransferSeason = "winter" | "summer";
export type TransferType = "car" | "helicopter" | "jet";

export type TransferRow = {
  id: string;
  slug: string;
  name: string;
  season: TransferSeason;
  type: TransferType;
  description: string;
  passengers: number;
  luggage: string;
  speed_or_engine: string;
  engine: string;
  duration: string;
  price: string;
  images: string[] | null;
  sort_order: number;
  published: boolean;
};

export type TransferModel = {
  name: string;
  description: string;
  passengers: number;
  luggage: string;
  speedOrEngine: string;
  engine?: string;
  duration: string;
  price: string;
  image: string;
  images: string[];
};

export type ModelsBySeason = Record<
  TransferSeason,
  Record<TransferType, TransferModel[]>
>;

function rowToModel(row: TransferRow): TransferModel {
  const images = (row.images || [])
    .filter((u) => typeof u === "string" && u.trim())
    .map((u) => cldResize(u, 1200));
  return {
    name: row.name,
    description: row.description || "",
    passengers: Number(row.passengers) || 0,
    luggage: row.luggage || "",
    speedOrEngine: row.speed_or_engine || "",
    engine: row.engine || "",
    duration: row.duration || "",
    price: row.price || "",
    image: images[0] || "",
    images,
  };
}

function emptyModels(): ModelsBySeason {
  return {
    winter: { car: [], helicopter: [], jet: [] },
    summer: { car: [], helicopter: [], jet: [] },
  };
}

function fromInventory(): ModelsBySeason {
  // Inventory is a deep `as const` object; copy into mutable ModelsBySeason shape.
  const raw = INVENTORY.models as unknown as ModelsBySeason | undefined;
  if (!raw) return emptyModels();
  const out = emptyModels();
  for (const season of ["winter", "summer"] as const) {
    for (const type of ["car", "helicopter", "jet"] as const) {
      out[season][type] = (raw[season]?.[type] || []).map((m) => ({
        name: m.name,
        description: m.description || "",
        passengers: Number(m.passengers) || 0,
        luggage: m.luggage || "",
        speedOrEngine: m.speedOrEngine || "",
        engine: m.engine || "",
        duration: m.duration || "",
        price: m.price || "",
        image: m.image || "",
        images: Array.isArray(m.images) ? [...m.images] : m.image ? [m.image] : [],
      }));
    }
  }
  return out;
}

function fromRows(rows: TransferRow[]): ModelsBySeason {
  const out = emptyModels();
  for (const row of rows) {
    if (!out[row.season]?.[row.type]) continue;
    out[row.season][row.type].push(rowToModel(row));
  }
  return out;
}

/**
 * Photo order for aircraft whose source images don't lead with the exterior, so the jet itself is
 * always the main photo (1-based positions in the source list; unlisted photos keep their order after).
 */
const JET_PHOTO_ORDER: Record<string, number[]> = {
  "Citation XLS+": [2, 3, 1],
  "Citation Excel": [3, 1, 4],
};

function withJetPhotoFirst(models: ModelsBySeason): ModelsBySeason {
  for (const season of ["winter", "summer"] as const) {
    models[season].jet = models[season].jet.map((model) => {
      const order = JET_PHOTO_ORDER[model.name];
      if (!order) return model;
      const lead = order.map((n) => model.images[n - 1]).filter(Boolean);
      const images = [...lead, ...model.images.filter((_, i) => !order.includes(i + 1))];
      return { ...model, image: images[0] || model.image, images };
    });
  }
  return models;
}

/**
 * The client's winter-only photos (uploaded by scripts/fix-winter-transfer-photos.mjs). Kept in code
 * so winter pages show them whichever database the site reads. "replace": the other photos are
 * summer scenery; "lead": the winter photo goes first, the rest are season-neutral.
 */
const CLD = "https://res.cloudinary.com/ahi26wg0/image/upload";
const WINTER_PHOTOS: Record<string, { mode: "replace" | "lead"; images: string[] }> = {
  "Airbus H125": { mode: "replace", images: [`${CLD}/v1797890437/even/transfers/winter/helicopter/airbus-h125/01.webp`] },
  "Airbus H130": { mode: "replace", images: [`${CLD}/v1797890439/even/transfers/winter/helicopter/airbus-h130/01.webp`] },
  "Airbus AS355": { mode: "replace", images: [`${CLD}/v1797890440/even/transfers/winter/helicopter/airbus-as355/01.webp`] },
  "Airbus EC135": { mode: "replace", images: [`${CLD}/v1797890441/even/transfers/winter/helicopter/airbus-ec135/01.webp`] },
  "Bell 429": { mode: "replace", images: [`${CLD}/v1797890448/even/transfers/winter/helicopter/bell-429/01.png`] },
  "Mercedes G Class": { mode: "lead", images: [`${CLD}/v1797890451/even/transfers/winter/car/mercedes-g-class/01.jpg`] },
  "Mercedes V Class Luxe": { mode: "lead", images: [`${CLD}/v1797890452/even/transfers/winter/car/mercedes-v-class-luxe/01.jpg`] },
};

function withWinterPhotos(models: ModelsBySeason): ModelsBySeason {
  for (const type of ["car", "helicopter", "jet"] as const) {
    models.winter[type] = models.winter[type].map((model) => {
      const fix = WINTER_PHOTOS[model.name];
      if (!fix) return model;
      const winter = fix.images.map((u) => cldResize(u, 1200));
      const isWinter = (u: string) => u.includes("/transfers/winter/");
      const images = fix.mode === "replace" ? winter : [...winter, ...model.images.filter((u) => !isWinter(u))];
      return { ...model, image: images[0], images };
    });
  }
  return models;
}

/** Published transfer fleets grouped like MODELS_BY_SEASON. Never throws. */
export async function getTransferModels(): Promise<ModelsBySeason> {
  return withWinterPhotos(withJetPhotoFirst(await loadTransferModels()));
}

async function loadTransferModels(): Promise<ModelsBySeason> {
  const fallback = fromInventory();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return fallback;

  try {
    const res = await fetch(
      `${url}/rest/v1/transfers?select=*&published=eq.true&order=sort_order.asc,id.asc`,
      {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        next: { revalidate: 3600, tags: [OWN_TRANSFERS_TAG] },
      },
    );
    if (!res.ok) return fallback;
    const rows = (await res.json()) as TransferRow[];
    if (!Array.isArray(rows) || rows.length === 0) return fallback;
    return fromRows(rows);
  } catch {
    return fallback;
  }
}
