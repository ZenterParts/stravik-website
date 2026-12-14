// "Steering & suspension" is now "Chassis system" everywhere visitors see it (titles, tabs, cards, crumbs, footer).
// The catalogue's data keys ("Steering & Suspension", /steering-suspension addresses) stay as they are.
// The footer's product list and the Products page follow the menu order: Filters, Electrical, Batteries first.
const fs = require("fs"), path = require("path");
function rep(t, f, x, y, min) { const n = t.split(x).length - 1; if (n < (min || 1)) throw new Error(f + ": expected " + (min || 1) + "+ of " + x.slice(0, 70) + ", found " + n); return t.split(x).join(y); }
function edit(f, list) { let t = fs.readFileSync(f, "utf8"); for (const [x, y, min] of list) t = rep(t, f, x, y, min); fs.writeFileSync(f, t); console.log("edited " + f); }

edit("assets/app.js", [
  ['<h2>Steering &amp; suspension <span>', '<h2>Chassis system <span>'],
  ['{id:"ss",name:"Steering & suspension",', '{id:"ss",name:"Chassis system",'],
  ['title:"Steering and suspension catalogue"', 'title:"Chassis system catalogue"'],
  ['Steering &amp; suspension catalogue', 'Chassis system catalogue', 3],
  ['Steering &amp; Suspension', 'Chassis System', 6],
  ['Steering & suspension catalogue', 'Chassis system catalogue', 3],
  ['"Steering & Suspension | Stravik"', '"Chassis System | Stravik"'],
  ['notMine("Steering and suspension parts")', 'notMine("Chassis system parts")'],
  ['brake, steering and suspension parts', 'brake and chassis system parts'],
  ['Search the steering and suspension catalogue', 'Search the chassis system catalogue'],
  ['<p>Braking, steering and suspension, shock absorbers, filters and batteries', '<p>Filters, electrical parts, batteries, braking, chassis systems and shock absorbers'],
  // Products page tabs in the menu order
  ['[["","All products"],["braking-system","Braking System"],["steering-suspension","Chassis System"],["shock-absorbers","Shock Absorbers"],["filters","Filters"],["gas-springs","Gas Springs"],["batteries","Batteries"]]',
   '[["","All products"],["filters","Filters"],["batteries","Batteries"],["braking-system","Braking System"],["steering-suspension","Chassis System"],["shock-absorbers","Shock Absorbers"],["gas-springs","Gas Springs"]]'],
  // Products page cards in the menu order (the 5th card starts the centred row of three)
  ['  // priced-only: the customer\'s catalogues that have parts for them, each with its number of parts',
   '  const ORD=["Filters","Alternators","Bulbs","Horns","Starters","Ignition Coils","Spark Plugs","Batteries","Brakes","Steering & Suspension","Shock Absorbers","Gas Springs","Clutch Kits","Water Pumps","Wiper Blades"],oi=n=>{const i=ORD.indexOf(n);return i<0?99:i;};\n' +
   '  RANGES.sort((a,b)=>oi(a[0])-oi(b[0])).forEach((r,i)=>{const f=r[1];r[1]=m=>{const h=f(m).replace(" pcat-row2","");return i===4?h.replace(\'class="pcat\',\'class="pcat pcat-row2\'):h;};});\n' +
   '  // priced-only: the customer\'s catalogues that have parts for them, each with its number of parts'],
]);
edit("assets/stdcat-ranges.js", [['title:"Steering & suspension",tab:"Steering & suspension catalogue"', 'title:"Chassis system",tab:"Chassis system catalogue"'], ['crumbs("Steering & suspension"', 'crumbs("Chassis system"']]);
edit("tools/build-pages.js", [['["/#/products/steering-suspension", "Steering & suspension"]', '["/#/products/steering-suspension", "Chassis system"]'], ['Steering and suspension parts come in the Navy', 'Chassis system parts come in the Navy']]);
edit("assets/sa-home.js", [['<h3>${esc(r.range)}</h3>', '<h3>${esc(r.range==="Steering & Suspension"?"Chassis System":r.range)}</h3>'], ['View ${esc(r.range.toLowerCase())}', 'View ${esc((r.range==="Steering & Suspension"?"Chassis System":r.range).toLowerCase())}']]);

// footer: every page except the part pages (the build writes those from index.html)
const OLD = '<li><a href="/#/products/braking-system">Braking systems</a></li><li><a href="/#/products/steering-suspension">Steering &amp; suspension</a></li><li><a href="/#/products/shock-absorbers">Shock absorbers</a></li><li><a href="/#/products/filters">Filters</a></li><li><a href="/#/products">Electrical</a></li><li><a href="/batteries/">Batteries</a></li><li><a href="/#/water-pumps">Engine cooling</a></li><li><a href="/#/wiper-blades">Wiper systems</a></li>';
const NEW = '<li><a href="/#/products/filters">Filters</a></li><li><a href="/#/products">Electrical</a></li><li><a href="/batteries/">Batteries</a></li><li><a href="/#/products/braking-system">Braking systems</a></li><li><a href="/#/products/steering-suspension">Chassis system</a></li><li><a href="/#/products/shock-absorbers">Shock absorbers</a></li><li><a href="/#/clutch-kits">Transmission</a></li><li><a href="/#/water-pumps">Engine cooling</a></li><li><a href="/#/wiper-blades">Wiper systems</a></li>';
let n = 0;
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
  const p = path.join(d, e.name);
  if (e.isDirectory()) { if (![".git", ".github", "node_modules", "part", "tools"].includes(e.name)) walk(p); }
  else if (e.name.endsWith(".html")) { const t = fs.readFileSync(p, "utf8"); if (t.includes(OLD)) { fs.writeFileSync(p, t.split(OLD).join(NEW)); n++; } } } })(".");
if (!n || !fs.readFileSync("index.html", "utf8").includes(NEW)) throw new Error("footer not updated");
console.log("footer updated in " + n + " pages");
