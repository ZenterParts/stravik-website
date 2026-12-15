// Site edit, whole website:
//  1. Stravik watermark on every page (cart, account, orders, catalogues, part pages, range pages, store list, head
//     office ...): assets/common.js adds one fixed .sv-wm to each page. Not on the public home page (body.wm-off, set
//     by assets/app.js; a South African store's home, its price list, keeps it) or the warranty form (it has its own).
//     The store list and head office pages no longer add their own, so it is never doubled.
//  2. Every page header (.pagehead, except the photo headers .phero) is the navy band with the battery-label waves and
//     the gold line, as on the head office dashboard and the store list, with light text.
//  3. Order form (assets/dealer.js): mandatory fields marked with *.
// Then rebuilds the range pages (node tools/range-pages.js) so they load the new shared files.
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs"), cp = require("child_process");
const WM = `
// Stravik watermark on every page (style: .sv-wm in site.css): a faint Stravik mark that stays in place while the page
// scrolls; clicks pass through it. Not on the public home page (body.wm-off, set by app.js) or the warranty form,
// which has its own.
(function(){
  if(/^\\/warranty\\//.test(location.pathname))return;
  function add(){if(document.querySelector(".sv-wm"))return;var d=document.createElement("div");d.className="sv-wm";d.setAttribute("aria-hidden","true");document.body.appendChild(d);}
  if(document.body)add();else document.addEventListener("DOMContentLoaded",add);
})();
`;
const CSS = `

/* Every page header: the navy band with the Stravik battery-label waves and the gold line (as on the head office
   dashboard and the store list), light text. Photo headers (.phero) keep their photo. */
.pagehead:not(.phero){background:#0b1a33 url(/assets/img/label-waves.svg) center bottom/cover no-repeat;border-bottom:4px solid #a97c42;color:#fff}
.pagehead:not(.phero)::after{display:none}
.pagehead:not(.phero) h1,.pagehead:not(.phero) h2{color:#fff}
.pagehead:not(.phero) p{color:#d6dbe6}
.pagehead:not(.phero) p a{color:#e2bd7f}
.pagehead:not(.phero) .eyebrow-d{color:#d3a864}
.pagehead:not(.phero) .crumbs{color:rgba(255,255,255,.72)}
.pagehead:not(.phero) .crumbs a{color:#d3a864}
.pagehead:not(.phero) .tabs a{background:rgba(3,17,31,.55);border-color:rgba(255,255,255,.3);color:#fff}
.pagehead:not(.phero) .tabs a:hover{background:rgba(255,255,255,.16)}
.pagehead:not(.phero) .tabs a[aria-current="true"]{background:#fff;color:#0b203d;border-color:#fff}
.pagehead:not(.phero) h1,.pagehead:not(.phero) p,.pagehead:not(.phero) .crumbs,.pagehead:not(.phero) .eyebrow-d{text-shadow:0 1px 3px rgba(5,14,30,.85),0 0 12px rgba(5,14,30,.7)}
/* the watermark is not shown on the public home page */
body.wm-off .sv-wm{display:none}
/* mandatory form fields */
.req{color:#c0392b;margin-left:3px;font-weight:700}`;
const E = [
  ["assets/site.css", [["@media (prefers-color-scheme: dark){:root:not([data-theme=\"light\"]) .sv-wm{opacity:.18}}",
    "@media (prefers-color-scheme: dark){:root:not([data-theme=\"light\"]) .sv-wm{opacity:.18}}" + CSS]]],
  ["assets/common.js", [["cartPaint();\nwindow.STV={Cart,cartPaint,toast,clampQty,ddSet,ddBtn,nav,menuBtn,esc,menu};\n})();\n",
    "cartPaint();\nwindow.STV={Cart,cartPaint,toast,clampQty,ddSet,ddBtn,nav,menuBtn,esc,menu};\n})();\n" + WM]]],
  ["assets/app.js", [
    ['if(!parts.length){if(!(window.StravikSA&&StravikSA.home(app,route)))home();}',
     'if(!parts.length){const sa=!!(window.StravikSA&&StravikSA.home(app,route));if(!sa)home();document.body.classList.toggle("wm-off",!sa);}'],
    ['document.body.classList.toggle("sc-wide",key==="stdcat");', 'document.body.classList.toggle("sc-wide",key==="stdcat");if(key!=="home")document.body.classList.remove("wm-off");']]],
  ["assets/sa-home.js", [['<section class="block sa-body sl"><div class="sv-wm" aria-hidden="true"></div><div class="wrap" id="sl">', '<section class="block sa-body sl"><div class="wrap" id="sl">']]],
  ["assets/autobarn.js", [['<div class="sv-wm" aria-hidden="true"></div><div class="wrap ab-dash">', '<div class="wrap ab-dash">']]],
  ["assets/dealer.js", [
    ['<label for="o_po">Your order / PO reference</label>', '<label for="o_po">Your order / PO reference<span class="req" aria-hidden="true">*</span></label>'],
    ['<label for="o_rd">Requested delivery date</label>', '<label for="o_rd">Requested delivery date<span class="req" aria-hidden="true">*</span></label>'],
    ['<label for="o_cn">Contact name</label>', '<label for="o_cn">Contact name<span class="req" aria-hidden="true">*</span></label>'],
    ['<label for="o_ph">Contact phone</label>', '<label for="o_ph">Contact phone<span class="req" aria-hidden="true">*</span></label>'],
    ['<label for="o_as">Deliver to</label>', '<label for="o_as">Deliver to<span class="req" aria-hidden="true">*</span></label>'],
    ['<label for="o_ad">Delivery address for this order</label>', '<label for="o_ad">Delivery address for this order<span class="req" aria-hidden="true">*</span></label>'],
    ['<p class="note">Your order request goes to our fulfilment centre', '<p class="note"><span class="req" style="margin:0 3px 0 0">*</span>Required. Your order request goes to our fulfilment centre']]],
  ["index.html", [["/assets/sa-home.js?v=13\"", "/assets/sa-home.js?v=14\""]]],
  ["network/index.html", [["/assets/autobarn.js?v=16\"", "/assets/autobarn.js?v=17\""]]],
  ["autobarn/index.html", [["/assets/autobarn.js?v=16\"", "/assets/autobarn.js?v=17\""]]]];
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
cp.execSync("node tools/range-pages.js", { stdio: "inherit" });
console.log("Watermark on every page, wave headers everywhere, required fields marked");
