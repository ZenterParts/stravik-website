// Site edit: the store owner's All Star page no longer says what share the Heroes' rewards are ("2% of the product
// value they sold" / "4% launch booster"): not under the Heroes' total, in a Hero's "How it adds up", or in the check
// of a sales report. The rest of each line stays. Each change must match exactly once.
"use strict";
const fs = require("fs");
const E = [
  ["assets/allstar.js", [[
    '<p class="as-sub">${boost?"4% launch booster":"2%"} of the product value they sold${!quarter&&lastM&&lastM.award?" · <b>+R1,000</b> if you stay Store of the Month":""}. You pay your Heroes',
    '<p class="as-sub">${!quarter&&lastM&&lastM.award?"<b>+R1,000</b> if you stay Store of the Month. ":""}You pay your Heroes'],
    // a Hero's "How it adds up" and the check of a sales report: no share either
    [' ${boost?"4% launch booster":"2%"} of the product value of these parts.</p></div>', '</p></div>'],
    ['rewards for your Heroes <b>${esc(rand(c.pool))}</b> (${c.booster?"4% launch booster":"2%"}).', 'rewards for your Heroes <b>${esc(rand(c.pool))}</b>.']]],
  ["allstar/index.html", [['/assets/allstar.js?v=21"', '/assets/allstar.js?v=22"']]],
];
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
console.log("All Star: Heroes' reward share removed from the owner's page");
