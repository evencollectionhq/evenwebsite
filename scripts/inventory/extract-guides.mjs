// Extracts every guide .docx under a "Business Inventory/Guides" folder into paragraph lines
// (Word line breaks split into separate lines), like extract.py but without Python.
//
//   node scripts/inventory/extract-guides.mjs "<.../Business Inventory/Guides>" tmp/guides.json
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const [guidesDir, outFile] = process.argv.slice(2);
if (!guidesDir || !outFile) {
  console.error("usage: extract-guides.mjs <Guides dir> <out.json>");
  process.exit(1);
}

const decode = (s) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, "&");

function paragraphs(xml) {
  const out = [];
  for (const [, body] of xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g).map((m) => [m[0], m[0]])) {
    const lines = [""];
    for (const tok of body.matchAll(/<w:t(?: [^>]*)?>([\s\S]*?)<\/w:t>|<w:(br|cr)\b[^>]*\/>|<w:tab\b[^>]*\/>/g)) {
      if (tok[1] !== undefined) lines[lines.length - 1] += decode(tok[1]);
      else if (tok[2]) lines.push("");
      else lines[lines.length - 1] += " ";
    }
    for (const l of lines) {
      const clean = l.replace(/[⁠​]/g, "").replace(/•/g, "").trim();
      if (clean) out.push(clean);
    }
  }
  return out;
}

const walk = (d) =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(d, e.name);
    return e.isDirectory() ? walk(p) : e.name.endsWith(".docx") ? [p] : [];
  });

const result = {};
for (const file of walk(guidesDir)) {
  const xml = execFileSync("unzip", ["-p", file, "word/document.xml"], { maxBuffer: 1 << 28 }).toString("utf8");
  result[path.basename(file, ".docx")] = paragraphs(xml);
}
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(result, null, 0));
console.log(Object.fromEntries(Object.entries(result).map(([k, v]) => [k, v.length])));
