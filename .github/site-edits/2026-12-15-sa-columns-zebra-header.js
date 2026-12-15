// Site edit: South Africa store list (assets/sa-home.js, sa-home.css) and head office price list (assets/autobarn.css).
//  1. Technical details as columns in every range with a column set (as already for batteries): Bulbs, Filters,
//     Gas Springs, Ignition Coils, Spark Plugs, Water Pumps, Wiper Blades. Everything else stays in "More info".
//     Ranges without a column set keep the details line.
//  2. Alternate rows shaded (white, then light beige), as in the Excel lists; a part in the cart stays gold.
//     Also on the head office price list.
//  3. The store page header gets the navy band with the battery-label waves, as on the head office dashboard.
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const COLS = String.raw`const specTds=i=>specCells(i).map((h,k)=>'<td class="sl-sp '+SPEC_COLS[k][1]+'" data-l="'+SPEC_COLS[k][0]+'">'+h+"</td>").join("");
// technical details as columns for the other ranges: [heading, value from the details]; the rest stays in "More info"
const one=(m,...ks)=>{for(const k of ks)if(m[k])return m[k];return "";};
const RCOLS={
  "Bulbs":[["Bulb",m=>m["Bulb"]],["Type",m=>m["Bulb type"]],["Range",m=>m["Range"]],["Voltage",m=>m["Voltage"]],["Wattage",m=>m["Wattage"]],["Base",m=>m["Base"]],["ECE approval",m=>m["ECE approval"]]],
  "Filters":[["Filter type",m=>m["Filter type"]],["Height",m=>m["Height"]],["Outer Ø",m=>one(m,"Outer diameter","Ø")],["Inner Ø",m=>one(m,"Inside diameter","Inner Diameter 1")],["L × W",m=>m.Length&&m.Width?String(m.Length).replace(/\s*mm$/,"")+" × "+m.Width:""],["Thread",m=>one(m,"Thread","Thread Size 1")]],
  "Gas Springs":[["Extended length",m=>m["Extended length"]],["Stroke",m=>m["Stroke"]],["Force",m=>m["Force"]],["Rod Ø",m=>m["Rod Ø"]],["Body Ø",m=>m["Body Ø"]],["Position",m=>m["Position"]]],
  "Ignition Coils":[["Connector",m=>m["Connector"]],["Ignition module",m=>m["Ignition module"]]],
  "Spark Plugs":[["Plug type",m=>m["Plug type"]],["Electrode gap",m=>m["Electrode gap"]]],
  "Water Pumps":[["Drive",m=>m["Drive"]],["Impeller",m=>m["Impeller"]],["Impeller Ø",m=>m["Impeller Ø"]],["Blades",m=>m["Blades"]],["Housing",m=>m["Housing material"]],["Pulley",m=>m["Pulley fitted"]==="Yes"&&m["Pulley Ø"]?"Yes, "+m["Pulley Ø"]:m["Pulley fitted"]]],
  "Wiper Blades":[["Blade type",m=>m["Blade type"]],["Range",m=>m["Range / tier"]],["Size",m=>m["Size"]],["Length",m=>m["Length"]]]};
const hasCols=rg=>rg==="Batteries"||!!RCOLS[rg];
const colHeads=rg=>rg==="Batteries"?SPEC_COLS:RCOLS[rg].map(c=>[c[0],""]);
function rangeCells(rg,i){
  if(rg==="Batteries")return specCells(i);
  const cs=RCOLS[rg];if(!i||!i[0])return cs.map(()=>"");
  // a number keeps its unit on the same line (173 mm, 12 V), and so does a size (290 × 150 mm)
  const m=kv(i[0]);return cs.map(c=>esc(String(c[1](m)||"").replace(/(\d) (?=[A-Za-zØ°"%])/g,"$1 ").replace(/ × /g," × ")));
}
const rangeTds=(rg,i)=>{const h=colHeads(rg);return rangeCells(rg,i).map((x,k)=>'<td class="sl-sp '+h[k][1]+'" data-l="'+h[k][0]+'">'+x+"</td>").join("");};`;
const CSS = `
/* every range with columns; alternate rows shaded as in the Excel lists (a part in the cart stays gold) */
.sl-table.sl-bat td.sl-sp:not(.sl-n){white-space:normal;min-width:64px}
.sl-table tbody tr.sl-row:nth-child(even):not(.on){background:color-mix(in srgb,var(--paper) 80%,var(--card))}
/* store page header: the navy band with the battery-label waves, as on the head office dashboard */
.pagehead.sl-head{background:#0b1a33 url(/assets/img/label-waves.svg) center bottom/cover no-repeat;border-bottom:4px solid #a97c42}
.pagehead.sl-head::after{display:none}
.pagehead.sl-head h1{color:#fff}
.pagehead.sl-head p{color:#d6dbe6}
.pagehead.sl-head .eyebrow-d{color:#d3a864}
.pagehead.sl-head h1,.pagehead.sl-head p,.pagehead.sl-head .eyebrow-d{text-shadow:0 1px 3px rgba(5,14,30,.85),0 0 12px rgba(5,14,30,.7)}
`;
const E = [
  ["assets/sa-home.js", [
    [`const specTds=i=>specCells(i).map((h,k)=>'<td class="sl-sp '+SPEC_COLS[k][1]+'" data-l="'+SPEC_COLS[k][0]+'">'+h+"</td>").join("");`, COLS],
    ['function infoHtml(i,pn,bat){', 'function infoHtml(i,pn,bat,cols){'],
    ['(!bat&&i[0]?', '(!bat&&!cols&&i[0]?'],
    ['const bat=r.range==="Batteries",n=cart.get(r.pn)||0,', 'const bat=r.range==="Batteries",cols=hasCols(r.range),n=cart.get(r.pn)||0,'],
    ['<div class="sl-info" data-info="${esc(r.pn)}"${bat?" data-bat":""}>${infoHtml(L.info&&L.info[r.pn],r.pn,bat)}</div></td>${bat?specTds(L.info&&L.info[r.pn]):""}',
     '<div class="sl-info" data-info="${esc(r.pn)}"${bat?" data-bat":""}${cols?` data-cols="${esc(r.range)}"`:""}>${infoHtml(L.info&&L.info[r.pn],r.pn,bat,cols)}</div></td>${cols?rangeTds(r.range,L.info&&L.info[r.pn]):""}'],
    ['<table class="sl-table${rg==="Batteries"?" sl-bat":""}">', '<table class="sl-table${hasCols(rg)?" sl-bat":""}">'],
    ['${rg==="Batteries"?SPEC_COLS.map(c=>`<th${c[1]?` class="${c[1]}"`:""}>${c[0]}</th>`).join(""):""}',
     '${hasCols(rg)?colHeads(rg).map(c=>`<th${c[1]?` class="${c[1]}"`:""}>${c[0]}</th>`).join(""):""}'],
    ['box.querySelectorAll("[data-info]").forEach(el=>{const bat=el.hasAttribute("data-bat");el.innerHTML=infoHtml(i[el.dataset.info],el.dataset.info,bat);const tr=el.closest("tr");if(bat&&tr){const c=specCells(i[el.dataset.info]);tr.querySelectorAll("td.sl-sp").forEach((td,k)=>{td.innerHTML=c[k];});}});',
     'box.querySelectorAll("[data-info]").forEach(el=>{const bat=el.hasAttribute("data-bat"),rg=el.dataset.cols;el.innerHTML=infoHtml(i[el.dataset.info],el.dataset.info,bat,!!rg);const tr=el.closest("tr");if(rg&&tr){const c=rangeCells(rg,i[el.dataset.info]);tr.querySelectorAll("td.sl-sp").forEach((td,k)=>{td.innerHTML=c[k];});}});']]],
  ["assets/sa-home.css", [["\n.sl-empty{", CSS + ".sl-empty{"]]],
  ["assets/autobarn.css", [[".ab-stat b,.ab-stat span{text-shadow:0 1px 3px rgba(5,14,30,.85),0 0 12px rgba(5,14,30,.7)}",
    ".ab-stat b,.ab-stat span{text-shadow:0 1px 3px rgba(5,14,30,.85),0 0 12px rgba(5,14,30,.7)}\n/* price list: alternate rows shaded, as in the Excel lists */\n.ab-table.prices tbody tr:nth-child(even){background:color-mix(in srgb,var(--paper) 80%,var(--card))}"]]],
  ["index.html", [["/assets/sa-home.js?v=12\"", "/assets/sa-home.js?v=13\""], ["/assets/sa-home.css?v=6\"", "/assets/sa-home.css?v=7\""]]],
  ["network/index.html", [["/assets/autobarn.css?v=10\"", "/assets/autobarn.css?v=11\""]]],
  ["autobarn/index.html", [["/assets/autobarn.css?v=10\"", "/assets/autobarn.css?v=11\""]]]];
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
console.log("Store list: columns for every range, shaded rows, waves header; head office price list: shaded rows");
