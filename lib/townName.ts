/**
 * Reduces a stay's location to the town alone, e.g. "Courchevel 1850", "Val d'Isère", "St Moritz".
 *
 * Feed locations arrive as "Courchevel - Départ à ski,proche du centre, France": the resort plus a
 * placement note and country. Courchevel listings rarely carry the altitude in that field, so it is
 * looked up in the title, listing URL and description.
 */

type LocatedStay = {
  location?: string;
  title?: string;
  overview?: string;
  cimalpesUrl?: string;
};

const COURCHEVEL_LEVELS = ["1850", "1650", "1550", "1300"] as const;

/** Areas and landmarks that only exist in one Courchevel village. */
const COURCHEVEL_AREAS: [RegExp, string][] = [
  [/jardin alpin|chenus|bellecote|nogentil|cospillot|pralong|altiport|croisette|rhodos|plantret/, "1850"],
  [/moriond/, "1650"],
  [/courchevel[\s-]*village/, "1550"],
  [/le praz/, "1300"],
];

/** Canonical spelling for towns whose feed spelling varies. */
const CANONICAL: [RegExp, string][] = [
  [/^val d'?isere$/, "Val d'Isère"],
  [/^megeve$/, "Megève"],
  [/^meribel$/, "Méribel"],
  [/^meribel[\s-]mottaret$/, "Méribel-Mottaret"],
  [/^(st\.?|saint)[\s-]moritz$/, "St Moritz"],
  [/^(st\.?|saint)[\s-]tropez$/, "Saint-Tropez"],
  [/^la tania$/, "La Tania"],
];

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’`]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function courchevelLevel(sources: string[]): string | null {
  for (const source of sources) {
    const text = normalize(source);
    const level = text.match(/courchevel[\s-]*(1850|1650|1550|1300)/)?.[1];
    if (level) return level;
  }
  for (const source of sources) {
    const text = normalize(source);
    for (const [pattern, level] of COURCHEVEL_AREAS) {
      if (pattern.test(text)) return level;
    }
  }
  return null;
}

export function townName(stay: LocatedStay): string {
  const raw = String(stay.location || "")
    .replace(/courchevel\s*-\s*(\d{4})/i, "Courchevel $1")
    .trim();
  if (!raw) return "";

  // Town is everything before the first " - " placement note or ", Country".
  const town = raw.split(/\s+-\s+|,/)[0].replace(/\s*\(.*?\)\s*/g, " ").trim();
  const key = normalize(town);

  if (key.startsWith("courchevel")) {
    const inline = COURCHEVEL_LEVELS.find((l) => key.includes(l));
    if (inline) return `Courchevel ${inline}`;
    const level = courchevelLevel([
      stay.location || "",
      stay.title || "",
      stay.cimalpesUrl || "",
      stay.overview || "",
    ]);
    return level ? `Courchevel ${level}` : "Courchevel";
  }

  for (const [pattern, name] of CANONICAL) {
    if (pattern.test(key)) return name;
  }
  return town;
}

export function withTownLocation<T extends LocatedStay>(stay: T): T {
  const location = townName(stay);
  return location ? { ...stay, location, locationLine: location } : stay;
}
