import { XMLParser } from "fast-xml-parser";
import type { CimalpesFeedResult, CimalpesRawProperty } from "./types";

const PROPERTY_KEYS = new Set([
  "annonce",
  "annonces",
  "bien",
  "biens",
  "hebergement",
  "hebergements",
  "property",
  "properties",
  "lot",
  "lots",
  "location",
  "locations",
  "produit",
  "produits",
]);

function asArray<T>(value: T | T[] | undefined | null): T[] {
  if (value == null) return [];
  return Array.isArray(value) ? value : [value];
}

function looksLikeProperty(node: unknown): node is Record<string, unknown> {
  if (!node || typeof node !== "object" || Array.isArray(node)) return false;
  const obj = node as Record<string, unknown>;
  const keys = Object.keys(obj).map((k) => k.toLowerCase());
  const signals = [
    "titre",
    "title",
    "libelle",
    "nom",
    "name",
    "reference",
    "ref",
    "id",
    "id_annonce",
    "id_bien",
    "descriptif",
    "description",
    "nb_chambres",
    "chambres",
    "nb_couchages",
    "couchages",
    "surface",
  ];
  return signals.some((s) => keys.includes(s));
}

function collectProperties(node: unknown, out: CimalpesRawProperty[]): void {
  if (node == null) return;

  if (Array.isArray(node)) {
    node.forEach((item) => collectProperties(item, out));
    return;
  }

  if (typeof node !== "object") return;

  const obj = node as Record<string, unknown>;
  for (const [key, value] of Object.entries(obj)) {
    const lower = key.toLowerCase();
    if (PROPERTY_KEYS.has(lower)) {
      asArray(value).forEach((item) => {
        if (looksLikeProperty(item)) out.push(item as CimalpesRawProperty);
        else collectProperties(item, out);
      });
      continue;
    }
    if (looksLikeProperty(value)) {
      out.push(value as CimalpesRawProperty);
      continue;
    }
    collectProperties(value, out);
  }
}

export function parseCimalpesXml(xml: string): CimalpesFeedResult {
  const fetchedAt = new Date().toISOString();

  if (/authentification error|erreur d'authentification/i.test(xml)) {
    return {
      fetchedAt,
      properties: [],
      error: "Authentication failed",
    };
  }

  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    trimValues: true,
    parseTagValue: true,
    parseAttributeValue: false,
  });

  let parsed: unknown;
  try {
    parsed = parser.parse(xml);
  } catch (err) {
    return {
      fetchedAt,
      properties: [],
      error: err instanceof Error ? err.message : "Invalid XML",
    };
  }

  const properties: CimalpesRawProperty[] = [];
  collectProperties(parsed, properties);

  const deduped = new Map<string, CimalpesRawProperty>();
  for (const property of properties) {
    const id = extractId(property);
    deduped.set(id || JSON.stringify(property).slice(0, 120), property);
  }

  return {
    fetchedAt,
    properties: [...deduped.values()],
  };
}

function extractId(node: CimalpesRawProperty): string | undefined {
  const candidates = [
    node.reference,
    node.ref,
    node.id,
    node.id_annonce,
    node.id_bien,
    node.id_hebergement,
    node["@_id"],
    node["@_ref"],
  ];
  for (const c of candidates) {
    if (c != null && String(c).trim()) return String(c).trim();
  }
  return undefined;
}
