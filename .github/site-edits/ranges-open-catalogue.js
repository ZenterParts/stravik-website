// The overview pages of braking, chassis system, shock absorbers and gas springs are gone: each range opens its catalogue
// (assets/stdcat-ranges.js), and every old address is forwarded there. The general braking part types (no Stravik numbers)
// come off the menu. The gas spring measuring guide moves to the gas spring catalogue. Braking gets the ECE R90 line.
const fs = require("fs"), path = require("path");
function edit(file, from, to, times) {
  const s = fs.readFileSync(file, "utf8"); const n = s.split(from).length - 1;
  if (n !== (times || 1)) throw new Error(file + ": expected " + (times || 1) + " match, found " + n + " for: " + from.slice(0, 90));
  fs.writeFileSync(file, s.split(from).join(to));
}
const S = "assets/stdcat.js", R = "assets/stdcat-ranges.js", A = "assets/app.js", C = "assets/common.js";
// ---- the catalogue pages
edit(S, `<h1>\${esc(c.title)}</h1>\n`, `<h1>\${esc(c.title)}</h1>\n        \${c.note?\`<p class="sc-note">\${esc(c.note)}</p>\`:""}\n`);
edit(S, `<section class="sc-res" aria-label="Results">\n`, `<section class="sc-res" aria-label="Results">\n      \${c.guide?c.guide():""}\n`);
fs.appendFileSync("assets/stdcat.css", `
/* a statement under the range name (braking: ECE R90), and a fold-out guide above the results (gas springs) */
.sc-note{font-size:17px;line-height:1.45;font-weight:600;color:#fff;margin:0 0 8px;max-width:64ch}
.sc-guide{border:1px solid #e3ddd1;border-radius:10px;background:#fff;margin:0 0 18px}
.sc-guide summary{cursor:pointer;padding:14px 18px;font-weight:600}
.sc-guide .gsguide{padding:4px 18px 18px}
`);
edit(R, `icon:"disc",title:"Brakes",tab:"Brake catalogue"`, `icon:"disc",title:"Braking systems",tab:"Brake catalogue"`);
edit(R, `crumbs:crumbs("Braking systems","#/products/braking-system"),`, `crumbs:[["Our products","#/products"]],\n  note:"We prioritise safety and reliability, with key braking products certified to ECE\u00a0R90 standards.",\n  `);
edit(R, `crumbs:crumbs("Chassis system","#/products/steering-suspension"),`, `crumbs:[["Our products","#/products"]],`);
edit(R, `title:"Shock absorbers",tab:"Shock absorber catalogue",one:"part",many:"parts",cat:"Shock Absorbers",data:"/shock-absorbers.json",\n  crumbs:crumbs("Shock absorbers","#/products/shock-absorbers"),`, `title:"Shock absorbers",tab:"Shock absorber catalogue",one:"part",many:"parts",cat:"Shock Absorbers",data:"/shock-absorbers.json",\n  crumbs:[["Our products","#/products"]],`);
edit(R, `crumbs:crumbs("Shock absorbers","#/products/shock-absorbers"),hero:"/assets/img/gas-springs-hero.svg"`, `crumbs:[["Our products","#/products"]],guide:gsGuide,hero:"/assets/img/gas-springs-hero.svg"`);
edit(R, `const GAS={\n`, `// how to match an old gas spring by its size
function gsGuide(){
  const g=GS_SPRING({len:480,stroke:190,rod:"8",body:"18",scale:1,cy:62,pad:20,dims:true,id:"ovg"});
  return \`<details class="sc-guide"><summary>No number on the old gas spring? Match it by size</summary><div class="gsguide"><div class="gsdraw"><svg viewBox="0 0 \${g.w} \${g.h+10}" role="img" aria-label="Gas spring dimensions: A extended length, B stroke, rod and body diameter">\${g.svg}</svg></div>
    <div><ul class="checks"><li><span><b>A, extended length:</b> centre to centre of the end fittings, fully extended</span></li><li><span><b>B, stroke:</b> how far the rod travels</span></li><li><span><b>Force:</b> printed on the body, in newtons (N)</span></li><li><span><b>Rod and body Ø:</b> diameter of the rod and of the cylinder</span></li></ul>
    <p style="margin-top:12px">Replace gas springs in pairs and check the end fittings match.</p></div></div></details>\`;
}
const GAS={\n`);
edit(R, `function forward(){\n  const [path,qs]=location.hash.replace(/^#/,"").split("?"),parts=path.split("/").filter(Boolean),m=MOVED[parts[0]];\n`,
`// the ranges' old overview pages (#/products/<range>, with or without a part type) and the general braking part pages
// (#/product/<part type>, all but the brake pad compounds) open the catalogue
const OVERVIEW={"braking-system":"brakes","steering-suspension":"steering","shock-absorbers":"shock-absorbers","gas-springs":"gas-springs"};
const OLDPART={"brake-discs-rotors":"brake-discs","brake-shoes":"brake-shoes"};
const BRPARTS=new Set(CATALOG.find(c=>c.id==="braking-system").types.flatMap(t=>t.subs.map(s=>slug(s[0]))));
function forward(){
  let [path,qs]=location.hash.replace(/^#/,"").split("?"),parts=path.split("/").filter(Boolean);
  if(parts[0]==="products"&&OVERVIEW[parts[1]])parts=[OVERVIEW[parts[1]]];
  else if(parts[0]==="product"&&parts[1]!=="brake-pads"&&BRPARTS.has(parts[1]))parts=["brakes"].concat(OLDPART[parts[1]]||[]);
  const m=MOVED[parts[0]];
`);
// ---- the menu
edit(C, `    {name:"Brake calipers",href:"/#/product/brake-calipers"},\n`, "");
edit(C, `    {name:"Brake drums",href:"/#/product/brake-drums"},\n    {name:"Brake hoses",href:"/#/product/brake-hose-flexible"},\n`, "");
edit(C, "    {name:\"More braking parts\",href:\"/#/products/braking-system\",kids:BRK.types.map(t=>({name:t.name,href:`/#/products/braking-system/${slug(t.name)}`}))},\n", "");
edit(C, `const BRK=CATALOG.find(c=>c.id==="braking-system");\n`, "");
// ---- home page, products page, new to range
edit(A, `text:"Brake pads in three compounds, discs, shoes, hydraulics, electronic control and parking brake parts."`, `text:"Brake pads, discs, shoes and commercial vehicle pads, each with its OE numbers, size and the vehicles it fits."`);
edit(A, `<a class="fam-cat" href="\${f.href}">About the range →</a>`, `<a class="fam-cat" href="\${f.href}">\${/-catalogue$/.test(f.href)?"Open the catalogue":"About the range"} →</a>`);
edit(A, `"Braking System",esc(B.intro),`, `"Braking Systems","Brake pads, discs, shoes and commercial vehicle pads, each with its Stravik number, OE numbers, size and the vehicles it fits.",`);
["braking-system", "steering-suspension", "shock-absorbers", "gas-springs"].forEach(k => {
  edit(A, `<a class="btn gold" href="#/products/${k}">About the range</a>`, `<a class="btn gold" href="#/products/${k}">Open the catalogue</a>`);
});
edit(A, `href:"#/products/braking-system",cta:"About the range"`, `href:"#/products/braking-system",cta:"Open the catalogue"`);
edit(A, `href:"#/products/steering-suspension",cta:"About the range"`, `href:"#/products/steering-suspension",cta:"Open the catalogue"`);
edit(A, `href:"#/products/gas-springs",cta:"About the range"`, `href:"#/products/gas-springs",cta:"Open the catalogue"`);
edit(A, `,\n  {cat:"Brakes",when:"2026",title:"Braking system parts",text:"New lines across friction, hydraulics, electronic control and the parking brake, from wear sensors and wheel cylinders to ABS sensors.",href:"#/products/braking-system",cta:"View the range",icon:"disc",count:"brk"}];`, `];`);
edit(A, `const related=p.type.subs.filter(x=>x!==p).slice(0,4);`, `const related=[];   // the other braking part types have no page of their own`);
// ---- every link goes straight to the catalogue (part pages are rebuilt from tools/build-pages.js and index.html)
const TO = [["#/products/braking-system", "#/brake-catalogue"], ["#/products/steering-suspension", "#/steering-catalogue"], ["#/products/shock-absorbers", "#/shock-absorber-catalogue"], ["#/products/gas-springs", "#/gas-spring-catalogue"]];
const links = f => { let s = fs.readFileSync(f, "utf8"); const b = s; TO.forEach(([a, z]) => { ['"', "'"].forEach(q => { s = s.split(a + q).join(z + q); }); }); if (s !== b) fs.writeFileSync(f, s); };
[A, C, "tools/build-pages.js"].forEach(links);
(function walk(d) { fs.readdirSync(d, { withFileTypes: true }).forEach(e => { const p = path.join(d, e.name);
  if (e.isDirectory()) { if (!/^(part|filter|node_modules|\.git|\.github|admin|tools)$/.test(e.name)) walk(p); } else if (/\.html$/.test(e.name)) links(p); }); })(".");
