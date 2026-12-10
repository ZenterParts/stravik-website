// Autobarn (and other network) head offices: up to 5 compared prices per part, each with its brand ("+ Add brand", × to remove).
// The price-list download has "Suggested price 1..5" / "Brand 1..5" columns and the upload reads them (older files still work).
// Database: stravik_suggest_prices now takes {pn, prices:[{price, brand}]} (migration price_suggestions_multi_brand).
const fs = require("fs");
const P = ".github/site-edit-parts/";
let s = fs.readFileSync("assets/autobarn.js", "utf8");
const a = s.indexOf("// a suggestion is a price and the brand it was compared with."), e1 = s.indexOf("async function loadSug(){"), b = s.indexOf("\n", e1) + 1;
const r0 = s.indexOf("// reads \"Stravik PN\""), END = "  return out;\n}\n", r1 = s.indexOf(END, r0) + END.length;
if (a < 0 || e1 < 0 || r0 < 0 || r1 < END.length || !(a < b && b < r0)) throw new Error("autobarn.js anchors not found");
s = s.slice(0, a) + fs.readFileSync(P + "ab-sug-block.js", "utf8") + s.slice(b, r0) + fs.readFileSync(P + "ab-sug-read.js", "utf8") + s.slice(r1);
fs.writeFileSync("assets/autobarn.js", s); console.log("edited assets/autobarn.js");
function edit(f, pairs) { let t = fs.readFileSync(f, "utf8");
  for (const [x, y] of pairs) { const n = t.split(x).length - 1; if (n !== 1) throw new Error(f + ": expected 1 match for " + x.slice(0, 80) + ", found " + n); t = t.replace(x, () => y); }
  fs.writeFileSync(f, t); console.log("edited " + f); }
edit("assets/autobarn.css", [[".ab-brand{width:150px;text-align:left}",
  ".ab-brand{width:150px;text-align:left}\n.ab-pairs{min-width:310px}\n.ab-pair{display:flex;gap:6px;align-items:center;margin:0 0 6px}\n.ab-x{flex:none;width:28px;height:28px;border:1px solid var(--line);border-radius:6px;background:var(--card);color:var(--muted,#6b726b);font-size:16px;line-height:1;cursor:pointer}\n.ab-x:hover{border-color:#b3261e;color:#b3261e}\n.ab-more{font-size:13px}"]]);
for (const f of ["autobarn/index.html", "network/index.html"]) edit(f, [["/assets/autobarn.js?v=9", "/assets/autobarn.js?v=10"], ["/assets/autobarn.css?v=7", "/assets/autobarn.css?v=8"]]);
for (const f of fs.readdirSync(P).filter(x => x.startsWith("ab-sug-"))) fs.unlinkSync(P + f);
