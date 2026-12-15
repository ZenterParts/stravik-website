// Site edit: battery e-catalogue "Show more" button. Its CSS (display:block) overrode the hidden attribute, so a
// customer with a short price list (e.g. 41 batteries, fewer than one page of 48) still saw "Show more (-7 left)",
// and each press made the number more negative. Now the button is hidden whenever everything is already shown.
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const E = [
  ["assets/ecat.css", [
    [".more:hover{background:var(--navy);color:#fff}",
     ".more:hover{background:var(--navy);color:#fff}\n.more[hidden]{display:none}"]]]];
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
console.log("Battery e-catalogue: Show more hidden when all batteries are shown");
