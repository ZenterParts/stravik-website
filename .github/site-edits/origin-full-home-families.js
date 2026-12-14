// 1) Battery part pages, Technical specifications: the origin in full ("Made in Tunisia"), not the short code (TU).
//    The short codes stay on the cards and chips.
// 2) Home page "Shop by product family": Batteries, Filters and Spark plugs in the first row, then Braking, Chassis system
//    and Shock absorbers. Gas springs are reached through Shock absorbers (as in the menu), so the grid stays 3 + 3.
const fs = require("fs");
function edit(f, pairs) { let t = fs.readFileSync(f, "utf8");
  for (const [x, y] of pairs) { const n = t.split(x).length - 1; if (n !== 1) throw new Error(f + ": expected 1 match for " + x.slice(0, 80) + ", found " + n); t = t.replace(x, () => y); }
  fs.writeFileSync(f, t); console.log("edited " + f); }
edit("tools/build-pages.js", [['["Origin", "Made in " + btOrigin(i.org)]', '["Origin", i.org ? "Made in " + i.org : ""]']]);
let t = fs.readFileSync("assets/app.js", "utf8");
const a = t.indexOf("const FAMILIES=["), b = t.indexOf("}];", a) + 3;
if (a < 0 || b < 3) throw new Error("FAMILIES not found");
const block = t.slice(a, b), line = id => { const m = block.match(new RegExp('\\{id:"' + id + '".*?catText:"[^"]*"\\}')); if (!m) throw new Error("family " + id + " not found"); return m[0]; };
const fl = line("fl").replace('name:"Filtration"', 'name:"Filters"');
const sp = '{id:"sp",name:"Spark plugs",icon:"spark",img:"/assets/img/spark-plugs/card.webp",photo:1,href:"/range/spark-plugs/",text:"Nickel copper, platinum and iridium spark plugs, each with its electrode gap and NGK and OE numbers.",cat:"#/spark-plugs",catText:"Search the catalogue"}';
const NEW = "const FAMILIES=[\n  " + [line("bat"), fl, sp, line("braking"), line("ss"), line("shock")].join(",\n  ") + "];";
t = t.slice(0, a) + NEW + t.slice(b);
fs.writeFileSync("assets/app.js", t); console.log("edited assets/app.js");
