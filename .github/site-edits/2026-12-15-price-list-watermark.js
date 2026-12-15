// Site edit: Stravik watermark behind the price lists. A large, faint Stravik mark sits in the middle of the screen
// and stays in place while the list scrolls (position:fixed, clicks pass through it). Shown on:
//  - the South Africa store list (assets/sa-home.js), for every store of every network (Battery HQ, AutoBarn, ...)
//  - the head office price list tab (assets/autobarn.js), for every head office
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const CSS = `

/* Stravik watermark behind the price lists (sa-home.js store list, autobarn.js head office price list) */
.sv-wm{position:fixed;inset:0;margin:auto;width:min(64vw,560px);height:min(58vw,500px);background:url(/assets/img/logo-mark.webp) center/contain no-repeat;opacity:.06;filter:grayscale(1);z-index:15;pointer-events:none}
:root[data-theme="dark"] .sv-wm{opacity:.08;filter:grayscale(1) brightness(2.2)}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) .sv-wm{opacity:.08;filter:grayscale(1) brightness(2.2)}}
`;
const E = [
  ["assets/site.css", [[".bdsc{margin:0 0 6px;font-family:var(--display);letter-spacing:.02em;color:var(--ink,#0b203d)}",
    ".bdsc{margin:0 0 6px;font-family:var(--display);letter-spacing:.02em;color:var(--ink,#0b203d)}" + CSS.replace(/\n$/, "")]]],
  ["assets/sa-home.js", [['<section class="block sa-body sl"><div class="wrap" id="sl">',
    '<section class="block sa-body sl"><div class="sv-wm" aria-hidden="true"></div><div class="wrap" id="sl">']]],
  ["assets/autobarn.js", [['priced for your account."):\n   `<div class="ab-filters">',
    'priced for your account."):\n   `<div class="sv-wm" aria-hidden="true"></div><div class="ab-filters">']]],
  ["index.html", [["/assets/sa-home.js?v=10\"", "/assets/sa-home.js?v=11\""]]],
  ["network/index.html", [["/assets/autobarn.js?v=13\"", "/assets/autobarn.js?v=14\""]]],
  ["autobarn/index.html", [["/assets/autobarn.js?v=13\"", "/assets/autobarn.js?v=14\""]]]];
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
console.log("Stravik watermark behind the store list and the head office price list");
