// Site edit:
// 1. Send order request (assets/dealer.js): with VAT, each line shows the unit price excl. VAT, the VAT per unit and the
//    unit price incl. VAT, then the line total excl. VAT (the subtotal, VAT and total below stay as before).
// 2. The PO reference and the requested delivery date are required, like the contact and the delivery address
//    (the database function stravik_place_order refuses an order without them too).
// 3. Battery e-catalogue list (assets/ecat.js, ecat.css): the customer's price moves to the right, next to Add to cart.
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const E = [
  ["assets/dealer.js", [
    ["<div class=\"panel-head\"><h2>Send order request</h2></div>",
     "<div class=\"panel-head\"><h2>Send order request</h2></div><style>.ctable.dot th:nth-child(n+3){text-align:right}@media (max-width:640px){.ctable.dot td[data-l]::before{content:attr(data-l) \": \";color:var(--muted);font-weight:400}}</style>"],
    ["<table class=\"ctable dot\"><thead><tr><th>Part</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead>",
     "<table class=\"ctable dot\"><thead><tr><th>Part</th><th>Qty</th>${VAT()?`<th>Price excl. VAT</th><th>VAT ${Math.round(VAT()*100)}% per unit</th><th>Price incl. VAT</th><th>Total excl. VAT</th>`:`<th>Price</th><th>Total</th>`}</tr></thead>"],
    ["<div><label for=\"o_po\">Your order / PO reference</label><input id=\"o_po\" maxlength=\"60\"></div>",
     "<div><label for=\"o_po\">Your order / PO reference</label><input id=\"o_po\" maxlength=\"60\" required><div class=\"err\">Required.</div></div>"],
    ["<div><label for=\"o_rd\">Requested delivery date (optional)</label><input id=\"o_rd\" type=\"date\" min=\"${new Date(Date.now()+864e5).toISOString().slice(0,10)}\"></div>",
     "<div><label for=\"o_rd\">Requested delivery date</label><input id=\"o_rd\" type=\"date\" min=\"${new Date(Date.now()+864e5).toISOString().slice(0,10)}\" required><div class=\"err\">Required.</div></div>"],
    ["return `<tr><td class=\"no\">${esc(l.i.no)}${cw(l)}<div class=\"dsc\">${esc(l.desc)}</div></td><td>${q}</td><td>${p==null?'<span class=\"dhint\">on request</span>':m(p)}</td><td>${t==null?\"\":m(t)}</td></tr>`;",
     "return `<tr><td class=\"no\">${esc(l.i.no)}${cw(l)}<div class=\"dsc\">${esc(l.desc)}</div></td><td data-l=\"Qty\">${q}</td><td data-l=\"${V?\"Price excl. VAT\":\"Price\"}\">${p==null?'<span class=\"dhint\">on request</span>':m(p)}</td>${V?`<td data-l=\"VAT per unit\">${p==null?\"\":m(r2(p*V))}</td><td data-l=\"Price incl. VAT\">${p==null?\"\":m(r2(p*(1+V)))}</td>`:\"\"}<td data-l=\"${V?\"Total excl. VAT\":\"Total\"}\">${t==null?\"\":m(t)}</td></tr>`;"],
    ["sec.querySelector(\"#dotf\").innerHTML=V?`<tr><td colspan=\"3\">Subtotal</td><td>${m(tot)}${more}</td></tr><tr><td colspan=\"3\">VAT ${Math.round(V*100)}%</td><td>${m(vat)}</td></tr><tr><td colspan=\"3\"><b>Total</b></td><td><b>${m(r2(tot+vat))}</b>${more}</td></tr>`",
     "sec.querySelector(\"#dotf\").innerHTML=V?`<tr><td colspan=\"5\">Subtotal excl. VAT</td><td>${m(tot)}${more}</td></tr><tr><td colspan=\"5\">VAT ${Math.round(V*100)}%</td><td>${m(vat)}</td></tr><tr><td colspan=\"5\"><b>Total incl. VAT</b></td><td><b>${m(r2(tot+vat))}</b>${more}</td></tr>`"],
    ["let first=null;[\"o_cn\",\"o_ph\",\"o_ad\"].forEach(id=>{",
     "let first=null;[\"o_po\",\"o_rd\",\"o_cn\",\"o_ph\",\"o_ad\"].forEach(id=>{"]]],
  ["assets/ecat.js", [
    ["const COLS=[[\"\",\"\",null],[\"pn\",\"Part no.\"],[\"\",\"Your price\",\"n\"],[\"type\",\"Type\"],[\"series\",\"Series\"],[\"box\",\"Case\"],[\"ah\",\"Ah\",\"n\"],[\"cca\",\"CCA\",\"n\"],[\"L\",\"L × W × H\"],[\"layout\",\"Layout\"],[\"hd\",\"Hold-down\"],[\"sab\",\"SAB\"],[\"origin\",\"Made in\"],[\"dwg\",\"Drawing\"],[\"\",\"\",null]];",
     "const COLS=[[\"\",\"\",null],[\"pn\",\"Part no.\"],[\"type\",\"Type\"],[\"series\",\"Series\"],[\"box\",\"Case\"],[\"ah\",\"Ah\",\"n\"],[\"cca\",\"CCA\",\"n\"],[\"L\",\"L × W × H\"],[\"layout\",\"Layout\"],[\"hd\",\"Hold-down\"],[\"sab\",\"SAB\"],[\"origin\",\"Made in\"],[\"dwg\",\"Drawing\"],[\"\",\"Your price\",\"n\"],[\"\",\"\",null]];"],
    ["<td><span class=\"pnl\">${esc(r.pn)}</span></td><td class=\"n\"><span class=\"eprice\" data-p=\"${esc(r.pn)}\"></span></td><td><span class=\"badge",
     "<td><span class=\"pnl\">${esc(r.pn)}</span></td><td><span class=\"badge"],
    ["</td><td><button type=\"button\" class=\"addc\" data-add=\"${esc(r.pn)}\">${addShort(r.pn)}</button></td></tr>`;}",
     "</td><td class=\"n\"><span class=\"eprice\" data-p=\"${esc(r.pn)}\"></span></td><td><button type=\"button\" class=\"addc\" data-add=\"${esc(r.pn)}\">${addShort(r.pn)}</button></td></tr>`;}"]]],
  ["assets/ecat.css", [
    [".np table.list th:nth-child(3),.np table.list td:nth-child(3){display:none}", ".np table.list th:nth-child(14),.np table.list td:nth-child(14){display:none}", "all"]]]];
const out = {};
for (const [f, list] of E) {
  let s = fs.readFileSync(f, "utf8");
  for (const [a, b, all] of list) {
    const n = s.split(a).length - 1;
    if (all ? n < 1 : n !== 1) { console.error(f + ": expected " + (all ? "at least once" : "once") + ", found " + n + ": " + a.slice(0, 90)); process.exit(1); }
    s = all ? s.split(a).join(b) : s.replace(a, () => b);
  }
  out[f] = s;
}
for (const f in out) fs.writeFileSync(f, out[f]);
console.log("Order request: VAT per unit, PO and delivery date required; battery list: price next to Add to cart");
