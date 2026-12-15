// Site edit: the Stravik watermark behind the price lists (store list and head office price list) is now in the
// Stravik colours (navy and gold, no longer grey) and a bit bolder. Clicks still pass through it.
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const E = [
  ["assets/site.css", [
    ["background:url(/assets/img/logo-mark.webp) center/contain no-repeat;opacity:.06;filter:grayscale(1);z-index:15;pointer-events:none}",
     "background:url(/assets/img/logo-mark.webp) center/contain no-repeat;opacity:.13;z-index:15;pointer-events:none}"],
    [':root[data-theme="dark"] .sv-wm{opacity:.08;filter:grayscale(1) brightness(2.2)}',
     ':root[data-theme="dark"] .sv-wm{opacity:.18}'],
    ['@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) .sv-wm{opacity:.08;filter:grayscale(1) brightness(2.2)}}',
     '@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) .sv-wm{opacity:.18}}']]]];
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
console.log("Price list watermark: Stravik colours, bolder");
