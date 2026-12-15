// Site edit: the SABS number (and the customer code under it) is a South African battery reference, so it shows only
// in the Batteries range.
//  - store list (assets/sa-home.js): the "SABS no. / Customer code" column only in the Batteries table; the search
//    hint mentions SABS numbers and customer codes only when the store has batteries
//  - head office price list (assets/autobarn.js): the "SABS no." column (was "SAB no.") only in the Batteries table,
//    the search hint likewise, and the Excel download has the column only when the list has batteries
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const E = [
  ["assets/sa-home.js", [
    ['<td class="sl-n sl-sab" data-l="SABS no.">${esc(r.sab)}${r.cc?`<span class="sl-cc">${esc(r.cc)}</span>`:""}</td>',
     '${bat?`<td class="sl-n sl-sab" data-l="SABS no.">${esc(r.sab)}${r.cc?`<span class="sl-cc">${esc(r.cc)}</span>`:""}</td>`:""}'],
    ['<th>Part</th><th class="sl-n">SABS no.<span class="sl-th2">Customer code</span></th>',
     '<th>Part</th>${rg==="Batteries"?`<th class="sl-n">SABS no.<span class="sl-th2">Customer code</span></th>`:""}'],
    ['placeholder="Part number, SABS number, customer code, description or vehicle"',
     'placeholder="${names.includes("Batteries")?"Part number, SABS number, customer code, description or vehicle":"Part number, description or vehicle"}"']]],
  ["assets/autobarn.js", [
    ['<th>Part</th><th>SAB no.</th><th>Description</th>', '<th>Part</th>${rg==="Batteries"?"<th>SABS no.</th>":""}<th>Description</th>'],
    ['<td>${esc(r.sab||"")}</td>', '${rg==="Batteries"?`<td>${esc(r.sab||"")}</td>`:""}'],
    ['placeholder="Part number, SAB number or description"', 'placeholder="${by.has("Batteries")?"Part number, SABS number or description":"Part number or description"}"'],
    ['const head=["Stravik PN","SAB no.",', 'const bat=rows.some(r=>r.range==="Batteries"),nob=(x,i)=>bat||i!==1,head=["Stravik PN","SABS no.",'],
    ['P().querySelector("#pdl").onclick=()=>xlsx([{name:"Price list",widths,head,', 'P().querySelector("#pdl").onclick=()=>xlsx([{name:"Price list",widths:widths.filter(nob),head:head.filter(nob),'],
    ['o.push(x&&x.p!==""&&okP(x.p)?Number(x.p):"",x?x.b:"");}return o;})}]', 'o.push(x&&x.p!==""&&okP(x.p)?Number(x.p):"",x?x.b:"");}return o.filter(nob);})}]']]],
  ["index.html", [["/assets/sa-home.js?v=11\"", "/assets/sa-home.js?v=12\""]]],
  ["network/index.html", [["/assets/autobarn.js?v=15\"", "/assets/autobarn.js?v=16\""]]],
  ["autobarn/index.html", [["/assets/autobarn.js?v=15\"", "/assets/autobarn.js?v=16\""]]]];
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
console.log("SABS number only in the Batteries range");
