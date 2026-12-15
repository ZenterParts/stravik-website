// Site edit: South Africa store list (assets/sa-home.js). The SAB column is now "SABS no.", with the battery's
// customer code (e.g. SV646A) under the SABS number; cross-references and fitment codes read "SABS 646".
// The catalogue page and customer code leave the technical details line (stravik_sa_parts_info), and the customer code
// arrives as the 8th element of each stravik_sa_stock() row. Search finds the customer code too.
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const E = [
  ["assets/sa-home.js", [
    ['sab:x[6]||"",price:p', 'sab:x[6]||"",cc:x[7]||"",price:p'],
    ['const cut=', 'const sabs=t=>String(t==null?"":t).replace(/\\bSAB\\b/g,"SABS");\nconst cut='],
    ['xr=(i[2]||[]).join(", "),dw=', 'xr=sabs((i[2]||[]).join(", ")),dw='],
    ['(i[2]||[]).join(" ")', 'sabs((i[2]||[]).join(" "))'],
    ['r.pn+" "+r.sab+" "+r.desc', 'r.pn+" "+r.sab+" "+r.cc+" "+r.desc'],
    ['placeholder="Part number, SAB number, description, OE number or vehicle"', 'placeholder="Part number, SABS number, customer code, description or vehicle"'],
    ['<td class="sl-n sl-sab" data-l="SAB no.">${esc(r.sab)}</td>', '<td class="sl-n sl-sab" data-l="SABS no.">${esc(r.sab)}${r.cc?`<span class="sl-cc">${esc(r.cc)}</span>`:""}</td>'],
    ['<th class="sl-n">SAB no.</th>', '<th class="sl-n">SABS no.<span class="sl-th2">Customer code</span></th>'],
    ['dapps=d.apps||[];', 'dapps=(d.apps||[]).map(a=>{const b=a.slice();if(b[3])b[3]=sabs(b[3]);return b;});'],
    ['chips(d.xr)', 'chips(d.xr.map(sabs))'],
    ['Filter by make, model, year or SAB number', 'Filter by make, model, year or SABS number']]],
  ["assets/sa-home.css", [[".sl-dim{color:var(--muted)}",
    ".sl-dim{color:var(--muted)}\n.sl-cc{display:block;margin-top:2px;font-size:12.5px;font-weight:500;color:var(--muted)}\n.sl-th2{display:block;font-size:11.5px;font-weight:500}"]]],
  ["index.html", [["/assets/sa-home.js?v=8\"", "/assets/sa-home.js?v=9\""], ["/assets/sa-home.css?v=4\"", "/assets/sa-home.css?v=5\""]]]];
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
console.log("South Africa store list: SABS no. with the customer code under it");
