// Builds public/ds/_ds_bundle.layered.css from public/ds/_ds_bundle.css:
//  - the bundle's own Tailwind layers (properties/theme/base/components/utilities) are nested under
//    `@layer ds`, which app/globals.css orders below the app's utilities — so the app's single,
//    correctly-ordered utility set (incl. lib/ds-classes.txt) decides responsive variants;
//  - the bundle's unlayered rules (its deliberate overrides) stay unlayered and keep winning.
//
//   node scripts/build-ds-css.mjs      (re-run whenever _ds_bundle.css changes)
import fs from "fs";
import postcss from "postcss";

const src = fs.readFileSync("public/ds/_ds_bundle.css", "utf8");
const root = postcss.parse(src);
const ds = postcss.atRule({ name: "layer", params: "ds" });
let moved = 0;

root.each((node) => {
  if (node.type === "atrule" && node.name === "layer") {
    if (node.nodes) {
      ds.append(node.clone());
      node.remove();
      moved++;
    } else {
      node.remove(); // bare "@layer a, b;" order statements: ordering lives in app/globals.css
    }
  }
});

// @import / @charset must stay first; insert the ds block right after them.
let anchor = null;
root.each((node) => {
  if (node.type === "atrule" && (node.name === "import" || node.name === "charset")) anchor = node;
});
if (anchor) anchor.after(ds);
else root.prepend(ds);

fs.writeFileSync("public/ds/_ds_bundle.layered.css", root.toString());
console.log(`moved ${moved} layer blocks into @layer ds; unlayered rules kept`);
