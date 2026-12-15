// Site edit: a store's pages show its network's name above the store name (e.g. "Autobarn"), not the head office
// account's company name (e.g. "Autobarn Head Office (TEST)"). A "(test)" ending on a test network is left off.
//  - store list header (assets/sa-home.js)
//  - a store's page on the network site (assets/autobarn.js store())
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const E = [
  ["assets/sa-home.js", [['${esc(d.head_office||(d.network&&d.network.name)||"South Africa")}',
    '${esc(String((d.network&&d.network.name)||d.head_office||"South Africa").replace(/\\s*\\(test\\)\\s*$/i,""))}']]],
  ["assets/autobarn.js", [['d.head_office?d.head_office:FOR()',
    'd.network&&d.network.name?String(d.network.name).replace(/\\s*\\(test\\)\\s*$/i,""):(d.head_office||FOR())']]],
  ["index.html", [["/assets/sa-home.js?v=14\"", "/assets/sa-home.js?v=15\""]]],
  ["network/index.html", [["/assets/autobarn.js?v=17\"", "/assets/autobarn.js?v=18\""]]],
  ["autobarn/index.html", [["/assets/autobarn.js?v=17\"", "/assets/autobarn.js?v=18\""]]]];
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
console.log("Store pages: network name above the store name");
