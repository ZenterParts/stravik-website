// Site edit: South Africa store list (assets/sa-home.js). In the Batteries range the technical details move out of
// the description into their own columns, in this order after the description: Type (with the series), Ah, CCA (EN),
// L × W × H mm, Case (with DIN / JIS), Layout. The link under each part is now "More info ›" (opens the details panel).
// The list is wider on large screens (up to 1480 px) so the extra columns fit; on phones the columns become labelled
// cells. Other ranges keep the details line as before.
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const HELPERS = String.raw`const sabs=t=>String(t==null?"":t).replace(/\bSAB\b/g,"SABS");
// battery technical details as columns (Batteries range): [label, class]
const kv=s=>{const m={};String(s||"").split("; ").forEach(p=>{const k=p.indexOf(": ");if(k>0)m[p.slice(0,k)]=p.slice(k+2);});return m;};
const SPEC_COLS=[["Type",""],["Ah","sl-n"],["CCA (EN)","sl-n"],["L × W × H mm","sl-n"],["Case",""],["Layout",""]];
function specCells(i){
  if(!i||!i[0])return SPEC_COLS.map(()=>"");
  const m=kv(i[0]),cg=m["Case group"]||"",g=/^DIN/.test(cg)?"DIN":/^JIS/.test(cg)?"JIS":"",mm=v=>String(v||"").replace(/\s*mm$/,""),sub=t=>t?'<span class="sl-sub">'+esc(t)+"</span>":"";
  return [esc(String(m.Technology||"").replace(" (maintenance free)",""))+sub(m.Series),
    esc(String(m.Capacity||"").replace(/\s*Ah$/i,"")),
    esc(String(m.CCA||"").replace(/\s*A\b.*$/,"")),
    m.Length?esc(mm(m.Length)+" × "+mm(m.Width)+" × "+mm(m.Height)):"",
    esc(m.Case||"")+sub(g),
    esc(m.Layout||"")];
}
const specTds=i=>specCells(i).map((h,k)=>'<td class="sl-sp '+SPEC_COLS[k][1]+'" data-l="'+SPEC_COLS[k][0]+'">'+h+"</td>").join("");`;
const INFO_OLD = "function infoHtml(i,pn){\n  if(!i)return \"\";\n  const oe=(i[1]||[]).join(\", \"),xr=sabs((i[2]||[]).join(\", \")),dw=/(^|; )Drawing: /.test(i[0]||\"\");\n  return (i[0]?`<span class=\"sl-t\">${esc(i[0])}</span>`:\"\")+(oe?`<span class=\"sl-t\"><b>OE</b> ${esc(cut(oe,170))}</span>`:\"\")+(xr?`<span class=\"sl-t\"><b>Replaces</b> ${esc(xr)}</span>`:\"\")+\n    `<button type=\"button\" class=\"sl-det\" data-det=\"${esc(pn)}\">${i[4]?\"Vehicle applications, technical details\":\"Technical details\"}${dw?\" and drawing\":\"\"} ›</button>`;\n}";
const INFO_NEW = String.raw`function infoHtml(i,pn,bat){
  // bat: Batteries range, where the technical details are columns and the SABS number has its own column
  if(!i)return "";
  const oe=(i[1]||[]).join(", "),xr=sabs((i[2]||[]).join(", ")),dw=/(^|; )Drawing: /.test(i[0]||""),what=(i[4]?"vehicle applications, technical details":"technical details")+(dw?" and drawing":"");
  return (!bat&&i[0]?` + "`<span class=\"sl-t\">${esc(i[0])}</span>`" + String.raw`:"")+(oe?` + "`<span class=\"sl-t\"><b>OE</b> ${esc(cut(oe,170))}</span>`" + String.raw`:"")+(!bat&&xr?` + "`<span class=\"sl-t\"><b>Replaces</b> ${esc(xr)}</span>`" + String.raw`:"")+
    '<button type="button" class="sl-det" data-det="'+esc(pn)+'" title="'+what.charAt(0).toUpperCase()+what.slice(1)+'" aria-label="More info on '+esc(pn)+": "+what+'">More info ›</button>';
}`;
const CSS = `
/* Batteries range: technical details as columns; the list is wider on large screens so they fit */
.sl-head .wrap,.sl .wrap{width:min(1480px,100% - 40px)}
.sl-table.sl-bat th,.sl-table.sl-bat td{padding-left:9px;padding-right:9px}
.sl-table.sl-bat th:first-child,.sl-table.sl-bat td:first-child{padding-left:16px}
.sl-table.sl-bat th:last-child,.sl-table.sl-bat td:last-child{padding-right:16px}
.sl-bat .sl-desc{min-width:170px}
.sl-table.sl-bat th:nth-child(2){white-space:nowrap}
.sl-table.sl-bat th{white-space:normal;vertical-align:bottom;line-height:1.3}
.sl-table.sl-bat td[data-l="Available"]{white-space:normal;min-width:78px}
.sl-sp{white-space:nowrap}
.sl-table td.sl-sp{font-size:14px}
.sl-bat .sl-qty button{width:34px}
.sl-bat .sl-qty input{width:50px}
.sl-table td.sl-sp[data-l="Type"]{white-space:normal;min-width:84px}
@media (min-width:1500px){.sl-table td.sl-sp[data-l="Type"]{white-space:nowrap}}
.sl-sub{display:block;font-size:12.5px;color:var(--muted)}
@media (max-width:860px){
  .sl-table td.sl-sp{text-align:left;white-space:normal}
  .sl-table td.sl-sp::before{content:attr(data-l);display:block;font-size:12.5px;color:var(--muted);font-weight:500}
  .sl-table.sl-bat td,.sl-table.sl-bat td:first-child,.sl-table.sl-bat td:last-child{padding:0}
}
`;
const E = [
  ["assets/sa-home.js", [
    ['const sabs=t=>String(t==null?"":t).replace(/\\bSAB\\b/g,"SABS");', HELPERS],
    [INFO_OLD, INFO_NEW],
    ['  function row(r,cart){\n    const n=cart.get(r.pn)||0,', '  function row(r,cart){\n    const bat=r.range==="Batteries",n=cart.get(r.pn)||0,'],
    ['<div class="sl-info" data-info="${esc(r.pn)}">${infoHtml(L.info&&L.info[r.pn],r.pn)}</div></td>',
     '<div class="sl-info" data-info="${esc(r.pn)}"${bat?" data-bat":""}>${infoHtml(L.info&&L.info[r.pn],r.pn,bat)}</div></td>${bat?specTds(L.info&&L.info[r.pn]):""}'],
    ['<div class="sl-scroll"><table class="sl-table"><thead><tr><th>Part</th><th class="sl-n">SABS no.<span class="sl-th2">Customer code</span></th><th>Description</th>',
     '<div class="sl-scroll"><table class="sl-table${rg==="Batteries"?" sl-bat":""}"><thead><tr><th>Part</th><th class="sl-n">SABS no.<span class="sl-th2">Customer code</span></th><th>Description</th>${rg==="Batteries"?SPEC_COLS.map(c=>`<th${c[1]?` class="${c[1]}"`:""}>${c[0]}</th>`).join(""):""}'],
    ['box.querySelectorAll("[data-info]").forEach(el=>{el.innerHTML=infoHtml(i[el.dataset.info],el.dataset.info);});',
     'box.querySelectorAll("[data-info]").forEach(el=>{const bat=el.hasAttribute("data-bat");el.innerHTML=infoHtml(i[el.dataset.info],el.dataset.info,bat);const tr=el.closest("tr");if(bat&&tr){const c=specCells(i[el.dataset.info]);tr.querySelectorAll("td.sl-sp").forEach((td,k)=>{td.innerHTML=c[k];});}});']]],
  ["assets/sa-home.css", [["\n.sl-empty{", CSS + ".sl-empty{"]]],
  ["index.html", [["/assets/sa-home.js?v=9\"", "/assets/sa-home.js?v=10\""], ["/assets/sa-home.css?v=5\"", "/assets/sa-home.css?v=6\""]]]];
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
console.log("South Africa store list: battery technical details as columns, More info link");
