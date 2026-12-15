// Site edit: products page (#/products, assets/app.js productsHome). New card order, four to a row on wide screens:
//   1. Filters, Spark Plugs, Batteries, Clutch Kits
//   2. Starter Motors, Alternators, Horns, Bulbs
//   3. Ignition Coils, Gas Springs, Water Pumps, Wiper Blades
//   4. Steering and Suspension, Braking System, Shock Absorbers (centred)
// The Steering & Suspension card is titled "Steering and Suspension" (was "Chassis System"), on this page only.
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const E = [
  ["assets/app.js", [
    ['"ball","Chassis System","Ball joints', '"ball","Steering and Suspension","Ball joints'],
    ['// in page order. On wide screens the rows are 4, 3 (centred: pcat-row2 starts it), 4, 4 - see .pcats-all in site.css',
     '// in page order. On wide screens the rows are 4, 4, 4, 3 (the last row centred: pcat-row2 starts it) - see .pcats-all in site.css'],
    ['const ORD=["Filters","Alternators","Bulbs","Horns","Starters","Ignition Coils","Spark Plugs","Batteries","Brakes","Steering & Suspension","Shock Absorbers","Gas Springs","Clutch Kits","Water Pumps","Wiper Blades"]',
     'const ORD=["Filters","Spark Plugs","Batteries","Clutch Kits","Starters","Alternators","Horns","Bulbs","Ignition Coils","Gas Springs","Water Pumps","Wiper Blades","Steering & Suspension","Brakes","Shock Absorbers"]'],
    ["return i===4?h.replace('class=\"pcat','class=\"pcat pcat-row2'):h;", "return i===12?h.replace('class=\"pcat','class=\"pcat pcat-row2'):h;"]]],
  ["assets/site.css", [["/* all ranges shown, 4 per row: rows of 4, 3 (centred, starting at the pcat-row2 card), 4, 4 */",
    "/* all ranges shown, 4 per row: rows of 4, 4, 4, 3 (the last row centred, starting at the pcat-row2 card) */"]]]];
const out = {};
for (const [f, list] of E) {
  let s = fs.readFileSync(f, "utf8");
  for (const [a, b] of list) {
    const n = s.split(a).length - 1;
    if (n !== 1) { console.error(f + ": expected once, found " + n + ": " + a.slice(0, 90)); process.exit(1); }
    s = s.replace(a, () => b);
  }
  out[f] = s;
}
for (const f in out) fs.writeFileSync(f, out[f]);
console.log("Products page: new card order, Steering and Suspension");
