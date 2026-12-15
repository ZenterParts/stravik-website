// Site edit: parts on order for South Africa (the container 1 launch batteries) say "Coming soon" in the store's
// price list (assets/sa-home.js) and the head office price list (assets/autobarn.js), with the month when a date is set.
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const E = [
  ["assets/sa-home.js", [
    ["`<span class=\"sl-dim\">${r.order&&r.exp?\"Expected \"+esc(month(r.exp)):r.order?\"On order\":\"Not in stock yet\"}</span>`",
     "`<span class=\"sl-dim\">${r.order?(r.exp?\"Coming soon, \"+esc(month(r.exp)):\"Coming soon\"):\"Not in stock yet\"}</span>`"],
    ["<span>${stocked?\"In stock\":exp?\"Expected \"+esc(month(exp)):ordered?\"On order\":\"Not in stock yet\"}</span>",
     "<span>${stocked?\"In stock\":ordered?(exp?\"Coming soon, \"+esc(month(exp)):\"Coming soon\"):\"Not in stock yet\"}</span>"]]],
  ["assets/autobarn.js", [
    ["`<span class=\"ab-dim\">${r.order?\"On order\":\"0\"}</span>`",
     "`<span class=\"ab-dim\">${r.order?(r.exp?\"Coming soon, \"+esc(monthOf(r.exp)):\"Coming soon\"):\"0\"}</span>`"]]],
  ["index.html", [["/assets/sa-home.js?v=6\"", "/assets/sa-home.js?v=7\""]]],
  ["network/index.html", [["/assets/autobarn.js?v=11\"", "/assets/autobarn.js?v=12\""]]],
  ["autobarn/index.html", [["/assets/autobarn.js?v=11\"", "/assets/autobarn.js?v=12\""]]]];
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
console.log("Coming soon on the parts on order (store and head office price lists)");
