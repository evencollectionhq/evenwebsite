// Location rules agreed with the client (Nov 2026):
//  - Filters use one general location per destination.
//    Winter: Courchevel (split by village), Méribel, Val Thorens, Val d'Isère, Megève, St. Moritz,
//            Gstaad, Verbier, Zermatt, Dolomites
//    Summer: Saint-Tropez, Côte d'Azur, Monaco, Ibiza, Mykonos, Sardinia, Amalfi Coast & Capri
//  - Listing pages show the exact place too, from specific to general:
//    "Pampelonne Beach, Ramatuelle, Saint-Tropez".

export const fold = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[’`]/g, "'");

/** [pattern on the exact location, general location] — first match wins. */
const SUMMER_TOWNS = [
  [/saint-tropez|st\.? ?tropez|ramatuelle|pampelonne|croix-valmer|gassin|grimaud/, "Saint-Tropez"],
  [/monte-?carlo|monaco|roquebrune|cap-martin|larvotto/, "Monaco"],
  [/antibes|cap-ferrat|cap ferrat|cannes|eze|tourrettes|beaulieu|villefranche|nice|mougins|sainte-marguerite|juan-les-pins|menton|valbonne|saint-paul/, "Côte d'Azur"],
];

const WINTER_TOWNS = [
  [/courchevel\s*1850|jardin alpin|altiport courchevel|sommet de la loze/, "Courchevel 1850"],
  [/courchevel\s*1650|moriond|belvedere/, "Courchevel 1650"],
  [/courchevel\s*1550|courchevel village/, "Courchevel 1550"],
  [/le praz|courchevel\s*1300/, "Courchevel Le Praz"],
  [/la tania/, "Courchevel La Tania"],
  [/meribel/, "Méribel"],
  [/val thorens/, "Val Thorens"],
  [/tignes|val d'?isere/, "Val d'Isère"],
  [/megeve/, "Megève"],
  [/st\.? ?moritz|champfer|celerina|suvretta|corviglia|silvaplana|pontresina/, "St. Moritz"],
  [/gstaad|saanen|schonried|feutersoey|rougemont|zweisimmen/, "Gstaad"],
  [/verbier/, "Verbier"],
  [/zermatt/, "Zermatt"],
  [/cortina|alta badia|corvara|san cassiano|colfosco|arabba|col margherita|la villa|pralongia|palmschoss|bressanone|brixen|dolomit|sella|val gardena|cinque torri/, "Dolomites"],
];

const SUMMER_REGION = {
  "st. tropez": "Saint-Tropez",
  monaco: "Monaco",
  ibiza: "Ibiza",
  mykonos: "Mykonos",
  sardinia: "Sardinia",
  "amalfi coast": "Amalfi Coast & Capri",
  "amalfi coast & capri": "Amalfi Coast & Capri",
};
const WINTER_REGION = {
  courchevel: "Courchevel 1850",
  "st. moritz": "St. Moritz",
  gstaad: "Gstaad",
  dolomites: "Dolomites",
  dolomiti: "Dolomites",
  "val d'isere": "Val d'Isère",
};

/** Places the client asked to drop (Saint-Martin-de-Belleville is outside every filter). */
export const EXCLUDED_LOCATIONS = [/saint-martin-de-belleville/];

/** The general (filter) location for a record. Riviera towns are decided by town, not guide section. */
export function generalLocation(season, region, exact) {
  const where = fold(exact);
  const towns = season === "winter" ? WINTER_TOWNS : SUMMER_TOWNS;
  for (const [re, name] of towns) if (re.test(where)) return name;
  const regions = season === "winter" ? WINTER_REGION : SUMMER_REGION;
  return regions[fold(region)] || region;
}

/** Bits of a guide location that describe the slope or altitude rather than a place. */
const NOT_A_PLACE = /\d[\d,.]*\s*m\b|on the slopes|foot of the slopes|on the mountain|chairlift|gondola|by sea|by boat|slope side|on the piste|intermediate station|mid-station/i;

const titleCase = (s) => s.replace(/(^|\s)([a-zà-ÿ])/g, (m, a, b) => a + b.toUpperCase());

/**
 * "Ramatuelle (Pampelonne Beach)" + "Saint-Tropez" -> "Pampelonne Beach, Ramatuelle, Saint-Tropez".
 * Repeats are dropped, so "Gstaad" + "Gstaad" -> "Gstaad".
 */
export function detailLocation(exact, general) {
  // "2,112 m" is one altitude, not two places.
  const raw = String(exact || "").trim().replace(/(\d),(\d{3})/g, "$1$2");
  const inner = [];
  const outer = raw.replace(/\(([^)]*)\)/g, (_, x) => {
    inner.push(...x.split(/\s*[,;]\s*/));
    return " ";
  });
  const parts = [
    ...inner,
    ...outer.split(/\s*[,–—]\s*|\s+-\s+/),
  ]
    .map((p) => p.trim())
    .filter((p) => p && !NOT_A_PLACE.test(p))
    .map((p) => (/^[a-z]/.test(p) ? titleCase(p) : p));

  const g = fold(general);
  const out = [];
  // The general location always comes last, so it is dropped here and re-added below.
  for (const p of parts) if (fold(p) !== g && !out.some((o) => fold(o) === fold(p))) out.push(p);
  // ...unless a more specific part already names it ("Mykonos Town" covers "Mykonos").
  if (!out.some((p) => fold(p).includes(g))) out.push(general);
  // "Courchevel 1850" already says Courchevel; keep the most specific form only.
  return out.filter((p, i) => !out.some((o, j) => j !== i && fold(o) !== fold(p) && fold(o).startsWith(fold(p) + " "))).join(", ");
}
