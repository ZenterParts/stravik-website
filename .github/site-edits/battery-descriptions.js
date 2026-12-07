// Batteries: show the master description (e.g. "STRAVIK BATTERY SMF JIS B19 40AH 300A R+", which carries R+ / L+) in the cart
// and on the battery page (Description tab, plus an R+ / L+ chip). batteries.json now carries it as the 16th field of each part.
const fs = require("fs");
function edit(f, pairs) { let s = fs.readFileSync(f, "utf8");
  for (const [a, b] of pairs) { const n = s.split(a).length - 1; if (n !== 1) throw new Error(f + ": expected 1 match for " + a.slice(0, 80) + ", found " + n); s = s.replace(a, () => b); }
  fs.writeFileSync(f, s); console.log("edited " + f); }
edit("tools/build-pages.js", [
  ['org: p[13] || "", sab: p[14] || [], apps: [] }));', 'org: p[13] || "", sab: p[14] || [], dsc: p[15] || "", apps: [] }));'],
  ['desc: btDesc(i).replace(" 12V", "") + ", " + i.box + " case" + (i.sab.length ? ", SAB " + i.sab.join(" / ") : ""), link: `/part/${i.pn}/`, kind: "bat" };',
   'desc: (i.dsc || btDesc(i).replace(" 12V", "") + ", " + i.box + " case") + (i.sab.length ? ", SAB " + i.sab.join(" / ") : ""), link: `/part/${i.pn}/`, kind: "bat" };'],
  ['<span class="bchip">Made in ${esc(btOrigin(i.org))}</span></div>\n<p class="blede">',
   '<span class="bchip">Made in ${esc(btOrigin(i.org))}</span>${(i.dsc.match(/(?:^|\\s)(R\\+\\/L\\+|R\\+|L\\+)(?=\\s|$)/) || [])[1] ? `<span class="bchip">${esc(i.dsc.match(/(?:^|\\s)(R\\+\\/L\\+|R\\+|L\\+)(?=\\s|$)/)[1])}</span>` : ""}</div>\n<p class="blede">'],
  ['<div class="ppanel" id="description" data-panel="description"><h2>Description</h2><p class="gsub">${esc(i.pn)} · ${esc(BT_SERINFO[i.ser] || i.ser)}</p>',
   '<div class="ppanel" id="description" data-panel="description"><h2>Description</h2>${i.dsc ? `<p class="bdsc"><b>${esc(i.dsc)}</b></p>` : ""}<p class="gsub">${esc(i.pn)} · ${esc(BT_SERINFO[i.ser] || i.ser)}</p>'],
]);
edit("assets/ecat.js", [
  ['sab:(p[14]||[]).join(" / "),_s:p[14]||[]}));', 'sab:(p[14]||[]).join(" / "),_s:p[14]||[],dsc:p[15]||""}));'],
  ['desc:TNAME[r.type]+" "+r.ah+"Ah "+r.cca+"A (EN), "+r.box+" case"+(r.sab?", SAB "+r.sab:""),', 'desc:(r.dsc||TNAME[r.type]+" "+r.ah+"Ah "+r.cca+"A (EN), "+r.box+" case")+(r.sab?", SAB "+r.sab:""),'],
]);
edit("assets/app.js", [
  ['org:p[13]||"",sab:p[14]||[],ord,apps:[]};});', 'org:p[13]||"",sab:p[14]||[],dsc:p[15]||"",ord,apps:[]};});'],
  ['const batItem=i=>({key:i.pn,no:i.pn,cat:"Batteries",desc:batDesc(i)+", "+i.box+" case",link:"/part/"+i.pn+"/",kind:"bat"});',
   'const batItem=i=>({key:i.pn,no:i.pn,cat:"Batteries",desc:(i.dsc||batDesc(i)+", "+i.box+" case")+(i.sab.length?", SAB "+i.sab.join(" / "):""),link:"/part/"+i.pn+"/",kind:"bat"});'],
]);
fs.appendFileSync("assets/site.css", "\n/* battery page: master description line */\n.bdsc{margin:0 0 6px;font-family:var(--display);letter-spacing:.02em;color:var(--ink,#0b203d)}\n");
console.log("edited assets/site.css");
