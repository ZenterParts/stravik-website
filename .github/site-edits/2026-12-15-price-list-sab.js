// Site edit: SAB number column in the South African price lists.
// Head office price list (assets/autobarn.js, /network/ and /autobarn/) and its Excel download; store price list
// (assets/sa-home.js). The SAB number(s) come from stravik_sa_stock() as the 7th item of each stock row.
// The store list also stops saying "On order" for a part with nothing on order (batteries are in the range before stock).
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const E = [
  ["assets/autobarn.js", [
    ["  // stock rows: [part, available, on order, expected, range, description]\n  return sa.stock.filter(x=>pm.has(x[0])).map(x=>{const p=Number(pm.get(x[0]).p);return {pn:x[0],avail:Number(x[1]||0),order:Number(x[2]||0),exp:x[3],range:x[4],desc:x[5],price:p,",
     "  // stock rows: [part, available, on order, expected, range, description, SAB number(s)]\n  return sa.stock.filter(x=>pm.has(x[0])).map(x=>{const p=Number(pm.get(x[0]).p);return {pn:x[0],avail:Number(x[1]||0),order:Number(x[2]||0),exp:x[3],range:x[4],desc:x[5],sab:x[6]||\"\",price:p,"],
    ["const q=(H.ptext||\"\").trim().toLowerCase(),hit=r=>!q||(r.pn+\" \"+(r.desc||\"\")).toLowerCase().indexOf(q)>=0;",
     "const q=(H.ptext||\"\").trim().toLowerCase(),hit=r=>!q||(r.pn+\" \"+(r.sab||\"\")+\" \"+(r.desc||\"\")).toLowerCase().indexOf(q)>=0;"],
    ["placeholder=\"Part number or description\" value=\"${esc(H.ptext||\"\")}\">",
     "placeholder=\"Part number, SAB number or description\" value=\"${esc(H.ptext||\"\")}\">"],
    ["<table class=\"ab-table prices\"><thead><tr><th>Part</th><th>Description</th>",
     "<table class=\"ab-table prices\"><thead><tr><th>Part</th><th>SAB no.</th><th>Description</th>"],
    ["<td class=\"no\"><a href=\"/part/${esc(r.pn)}/\">${esc(r.pn)}</a></td><td>${esc(r.desc||\"\")}</td><td class=\"n\">${r.avail>0?num(r.avail):`<span class=\"ab-dim\">${r.order?\"On order\":\"0\"}</span>`}</td><td class=\"n\">${esc(money(r.price))}</td>",
     "<td class=\"no\"><a href=\"/part/${esc(r.pn)}/\">${esc(r.pn)}</a></td><td>${esc(r.sab||\"\")}</td><td>${esc(r.desc||\"\")}</td><td class=\"n\">${r.avail>0?num(r.avail):`<span class=\"ab-dim\">${r.order?\"On order\":\"0\"}</span>`}</td><td class=\"n\">${esc(money(r.price))}</td>"],
    ["const head=[\"Stravik PN\",\"Description\",\"Range\",\"Available\",\"Price excl. VAT\",\"VAT \"+vatPct+\"%\",\"Price incl. VAT\"],widths=[14,56,16,12,14,12,14];",
     "const head=[\"Stravik PN\",\"SAB no.\",\"Description\",\"Range\",\"Available\",\"Price excl. VAT\",\"VAT \"+vatPct+\"%\",\"Price incl. VAT\"],widths=[14,10,56,16,12,14,12,14];"],
    ["o=[r.pn,r.desc||\"\",r.range,r.avail,r.price,r.vat,r.incl];",
     "o=[r.pn,r.sab||\"\",r.desc||\"\",r.range,r.avail,r.price,r.vat,r.incl];"]]],
  ["assets/sa-home.js", [
    ["return {pn:x[0],avail:Number(x[1]||0),order:Number(x[2]||0),exp:x[3],range:x[4],desc:x[5]||\"\",price:p,",
     "return {pn:x[0],avail:Number(x[1]||0),order:Number(x[2]||0),exp:x[3],range:x[4],desc:x[5]||\"\",sab:x[6]||\"\",price:p,"],
    ["return !t||(r.pn+\" \"+r.desc+\" \"+infoText(L.info&&L.info[r.pn])).toLowerCase().indexOf(t)>=0;",
     "return !t||(r.pn+\" \"+r.sab+\" \"+r.desc+\" \"+infoText(L.info&&L.info[r.pn])).toLowerCase().indexOf(t)>=0;"],
    ["placeholder=\"Part number, description, OE number or vehicle\"",
     "placeholder=\"Part number, SAB number, description, OE number or vehicle\""],
    ["`<span class=\"sl-dim\">${r.order&&r.exp?\"Expected \"+esc(month(r.exp)):\"On order\"}</span>`",
     "`<span class=\"sl-dim\">${r.order&&r.exp?\"Expected \"+esc(month(r.exp)):r.order?\"On order\":\"Not in stock yet\"}</span>`"],
    ["      <td class=\"sl-pn\"><a href=\"${esc(cartItem(r).link)}\">${esc(r.pn)}</a></td>\n",
     "      <td class=\"sl-pn\"><a href=\"${esc(cartItem(r).link)}\">${esc(r.pn)}</a></td>\n      <td class=\"sl-n sl-sab\" data-l=\"SAB no.\">${esc(r.sab)}</td>\n"],
    ["stocked=list.some(r=>r.avail>0),inc=",
     "stocked=list.some(r=>r.avail>0),ordered=list.some(r=>r.order>0),inc="],
    ["<span>${stocked?\"In stock\":exp?\"Expected \"+esc(month(exp)):\"On order\"}</span>",
     "<span>${stocked?\"In stock\":exp?\"Expected \"+esc(month(exp)):ordered?\"On order\":\"Not in stock yet\"}</span>"],
    ["<table class=\"sl-table\"><thead><tr><th>Part</th><th>Description</th>",
     "<table class=\"sl-table\"><thead><tr><th>Part</th><th class=\"sl-n\">SAB no.</th><th>Description</th>"]]],
  ["index.html", [["/assets/sa-home.js?v=5\"", "/assets/sa-home.js?v=6\""]]],
  ["network/index.html", [["/assets/autobarn.js?v=10\"", "/assets/autobarn.js?v=11\""]]],
  ["autobarn/index.html", [["/assets/autobarn.js?v=10\"", "/assets/autobarn.js?v=11\""]]]];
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
console.log("SAB number column added to the head office and store price lists");
