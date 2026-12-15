// Site edit: head office dashboard tabs in the order Stores, Price list, Orders, Parts ordered, Launch dates (All Star last),
// and the dashboard opens on Stores. A link with #orders, #prices and so on still opens that tab.
"use strict";
const fs = require("fs");
const E = [
  ["assets/autobarn.js", [
    ["const TABS=[[\"orders\",\"Orders\"],[\"stores\",\"Stores\"],[\"products\",\"Parts ordered\"],[\"prices\",\"Price list\"],[\"launch\",\"Launch dates\"],[\"allstar\",\"All Star\"]];",
     "const TABS=[[\"stores\",\"Stores\"],[\"prices\",\"Price list\"],[\"orders\",\"Orders\"],[\"products\",\"Parts ordered\"],[\"launch\",\"Launch dates\"],[\"allstar\",\"All Star\"]];"],
    ["const H={data:null,sug:new Map(),dirty:new Map(),tab:\"orders\",",
     "const H={data:null,sug:new Map(),dirty:new Map(),tab:\"stores\","]]],
  ["network/index.html", [["/assets/autobarn.js?v=12\"", "/assets/autobarn.js?v=13\""]]],
  ["autobarn/index.html", [["/assets/autobarn.js?v=12\"", "/assets/autobarn.js?v=13\""]]]];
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
console.log("Head office tabs: Stores, Price list, Orders, Parts ordered, Launch dates");
