// Site edit, 21 Dec 2026: the box under the Stravik battery number is the store's invoice reference, not a PO number.
// Outside South Africa it is the only invoice field (the separate "Invoice number" box is hidden there); in South Africa, where
// the battery is identified by its serial number, the "Invoice number" box stays in the Sale section.
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const files = {};
const get = p => (files[p] = files[p] || fs.readFileSync(p, "utf8"));
function rep(p, a, b) {
  const s = get(p);
  if (s.split(a).length !== 2) { console.error("Text not found exactly once in " + p + ": " + a.slice(0, 90)); process.exit(1); }
  files[p] = s.replace(a, () => b);
}
const BP = "tools/build-pages.js", WJ = "assets/warranty.js";
rep(BP, `<label for="w_po">PO number</label>`, `<label for="w_po">Invoice reference</label>`);
rep(BP, ` placeholder="Your PO number for this battery"><div class="err">Enter the PO number you created for the sale of this battery.</div>`,
` maxlength="60"><div class="err">Enter your invoice reference for the sale of this battery.</div>`);
rep(BP, `spellcheck="false" maxlength="40" maxlength="60">`, `spellcheck="false" maxlength="60">`);
rep(BP, `and your PO number for the sale. No registration`, `and your invoice reference for the sale. No registration`);
rep(BP, `<div class="full wpair"><div><label for="w_inv">Invoice number</label>`, `<div class="full wpair"><div id="w_invrow"><label for="w_inv">Invoice number</label>`);
rep(WJ, `and the store's PO number for the sale (one registration per battery number and PO for each seller).`,
`and the store's invoice reference for the sale (one registration per battery number and invoice reference for each seller).`);
rep(WJ, `everywhere else: the Stravik battery number and the store's PO number for the sale.`,
`everywhere else: the Stravik battery number and the store's invoice reference for the sale (box w_po, saved as po_no and invoice_no).`);
rep(WJ, `function sync(){const c=$("w_country").value,ns=needSn();show($("w_snrow"),ns);show($("w_porow"),!ns&&!!c);`,
`function sync(){const c=$("w_country").value,ns=needSn();show($("w_snrow"),ns);show($("w_porow"),!ns&&!!c);show($("w_invrow"),ns);`);
rep(WJ, `?" PO "+$("w_po").value.trim():"")`, `?" inv "+$("w_po").value.trim():"")`);
rep(WJ, `  req("w_inv",clean($("w_inv").value).length>=1);`, `  if(needSn())req("w_inv",clean($("w_inv").value).length>=1);`);
rep(WJ, `invoice_no:v("w_inv"),`, `invoice_no:needSn()?v("w_inv"):v("w_po"),`);
rep(WJ, `"PO number: "+j.po_no,`, `"Invoice reference: "+j.po_no,`);
rep(WJ, `:"PO "+esc(j.po_no)}`, `:"invoice "+esc(j.po_no)}`);
for (const [p, s] of Object.entries(files)) fs.writeFileSync(p, s);
console.log("Warranty form: invoice reference instead of PO number");
