// Suggested prices: a head office now names the brand it compared with each suggested price ("Brand you compared").
// Price list tab: a brand box next to each suggested price, required when a price is given; the Excel download and
// upload carry a "Brand you compared" column. Admin Networks > Suggested prices shows the brand and downloads it.
const fs = require("fs");
function edit(file, pairs) {
  let s = fs.readFileSync(file, "utf8");
  for (const [from, to] of pairs) {
    const n = s.split(from).length - 1;
    if (n !== 1) { console.error(file + ": expected the text once, found it " + n + " times: " + from.slice(0, 90)); process.exit(1); }
    s = s.split(from).join(to);
  }
  fs.writeFileSync(file, s);
}
const AB = "assets/autobarn.js";
const src = fs.readFileSync(AB, "utf8");
const a = src.indexOf('const sugOf=pn=>H.dirty.has(pn)?H.dirty.get(pn):(H.sug.has(pn)?String(H.sug.get(pn)):"");');
const b = src.indexOf("async function loadSug(){");
const c = src.indexOf("\n", b) + 1;
if (a < 0 || b < a) { console.error(AB + ": price list code not found"); process.exit(1); }
const PART = ".github/site-edit-parts/2026-12-06-price-brand.txt";   // the new price list code, sent next to this script
const NEW = fs.readFileSync(PART, "utf8");
let s = src.slice(0, a) + NEW + src.slice(c);
// the original panePrices/saveSug sat between sugOf and loadSug and were replaced above
fs.writeFileSync(AB, s);
fs.unlinkSync(PART);
edit(AB, [
  ['let cp=0,cs=0;ws.getRow(1).eachCell((c,i)=>{const h=String(val(c)||"").toLowerCase().replace(/[^a-z]/g,"");if(h==="stravikpn"||h==="part"||h==="partnumber")cp=i;if(h.indexOf("suggested")>=0)cs=i;});',
   'let cp=0,cs=0,cb=0;ws.getRow(1).eachCell((c,i)=>{const h=String(val(c)||"").toLowerCase().replace(/[^a-z]/g,"");if(h==="stravikpn"||h==="part"||h==="partnumber")cp=i;if(h.indexOf("suggested")>=0)cs=i;if(h.indexOf("brand")>=0)cb=i;});'],
  ['if(Number.isFinite(p)&&p>0)out.push({pn,price:Math.round(p*100)/100});});',
   'if(Number.isFinite(p)&&p>0)out.push({pn,price:Math.round(p*100)/100,brand:cb?String(val(row.getCell(cb))||"").trim().slice(0,60):""});});'],
]);
edit("assets/autobarn.css", [[".ab-sug.dirty{", ".ab-brand{width:150px;text-align:left}\n.ab-sug.dirty{"]]);
// pages: new versions
edit("autobarn/index.html", [["/assets/autobarn.js?v=8", "/assets/autobarn.js?v=9"], ["/assets/autobarn.css?v=6", "/assets/autobarn.css?v=7"]]);
edit("network/index.html", [["/assets/autobarn.js?v=8", "/assets/autobarn.js?v=9"], ["/assets/autobarn.css?v=6", "/assets/autobarn.css?v=7"]]);
// admin: show and download the brand
edit("admin/m-networks.js", [
  ["widths: [30, 14, 50, 16, 16, 16, 12, 18, 30], head: ['Head office', 'Stravik PN', 'Description', 'Range', 'Their price excl. VAT', 'Suggested price excl. VAT', 'Difference %', 'Date', 'Note'],",
   "widths: [30, 14, 50, 16, 16, 16, 20, 12, 18, 30], head: ['Head office', 'Stravik PN', 'Description', 'Range', 'Their price excl. VAT', 'Suggested price excl. VAT', 'Brand compared', 'Difference %', 'Date', 'Note'],"],
  ["Number(x.suggested_price), d == null ? '' : Math.round(d * 10) / 10,", "Number(x.suggested_price), x.brand || '', d == null ? '' : Math.round(d * 10) / 10,"],
  ["{ label: 'Suggested', num: true, render: function (x) { return '<b>' + rand2(x.suggested_price) + '</b>'; } },",
   "{ label: 'Suggested', num: true, render: function (x) { return '<b>' + rand2(x.suggested_price) + '</b>'; } }, { label: 'Brand compared', render: function (x) { return x.brand ? esc(x.brand) : '<span class=\"muted\">Not given</span>'; } },"],
]);
