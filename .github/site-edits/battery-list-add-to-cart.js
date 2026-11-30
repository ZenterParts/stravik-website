// Battery catalogue: an "Add to cart" button on every row of the list view (not only inside a battery), and the SAB
// number in a battery's cart description, from the catalogue and from the battery pages (/part/...).
// The cart's ordering panel for signed-in customers adds the SAB number too, and adding a part again refreshes its
// description in the cart.
const fs = require("fs");
function edit(file, pairs) {
  let s = fs.readFileSync(file, "utf8");
  for (const [a, b] of pairs) {
    const n = s.split(a).length - 1;
    if (n !== 1) throw new Error(`${file}: expected 1 match, found ${n}: ${a.slice(0, 80)}`);
    s = s.replace(a, () => b);
  }
  fs.writeFileSync(file, s);
  console.log(file + ": updated");
}
edit("assets/ecat.js", [
  ['+r.box+" case",link:"/part/"+r.pn+"/",kind:"bat"});', '+r.box+" case"+(r.sab?", SAB "+r.sab:""),link:"/part/"+r.pn+"/",kind:"bat"});'],
  ['["origin","Made in"],["dwg","Drawing"]];', '["origin","Made in"],["dwg","Drawing"],["","",null]];'],
  ['data-pn="${esc(r.pn)}">${esc(r.dwg)}</button>`:""}</td></tr>`;}',
   'data-pn="${esc(r.pn)}">${esc(r.dwg)}</button>`:""}</td><td><button type="button" class="addc" data-add="${esc(r.pn)}">${addShort(r.pn)}</button></td></tr>`;}'],
  ['const dw=e.target.closest(".dwl");if(dw){openPart(dw.dataset.pn,"d");return;}',
   'const ad=e.target.closest(".addc");if(ad){const r=byPn[ad.dataset.add];if(r){cartAdd(r);addRefresh();}return;}\n  const dw=e.target.closest(".dwl");if(dw){openPart(dw.dataset.pn,"d");return;}'],
  ['const addLabel=pn=>{const n=cqty(pn);return n?"In cart ("+n+") · add 1":"Add to cart";};',
   'const addLabel=pn=>{const n=cqty(pn);return n?"In cart ("+n+") · add 1":"Add to cart";};\nconst addShort=pn=>{const n=cqty(pn);return n?"In cart ("+n+") · +1":"Add to cart";};\nconst addRefresh=()=>$$(".addc").forEach(b=>{b.textContent=addShort(b.dataset.add);});'],
  ['$("#g-add").onclick=()=>{cartAdd(r);$("#g-add").textContent=addLabel(r.pn);};', '$("#g-add").onclick=()=>{cartAdd(r);$("#g-add").textContent=addLabel(r.pn);addRefresh();};'],
  ['addEventListener("storage",()=>{if(!dlg.hidden&&cur){const a=$("#g-add");if(a)a.textContent=addLabel(cur.pn);}});',
   'addEventListener("storage",()=>{addRefresh();if(!dlg.hidden&&cur){const a=$("#g-add");if(a)a.textContent=addLabel(cur.pn);}});'],
]);
edit("assets/ecat.css", [
  ['.dwl{border:1px solid var(--line);background:#fff;border-radius:3px;padding:3px 8px;font-family:var(--disp);font-weight:700;color:var(--db);cursor:pointer}',
   '.dwl{border:1px solid var(--line);background:#fff;border-radius:3px;padding:3px 8px;font-family:var(--disp);font-weight:700;color:var(--db);cursor:pointer}\n.addc{border:0;background:var(--bronze);color:#fff;border-radius:3px;padding:5px 12px;font-family:var(--disp);font-weight:700;font-size:13px;white-space:nowrap;cursor:pointer}\n.addc:hover{background:var(--db)}'],
]);
edit("tools/build-pages.js", [
  ['desc: btDesc(i).replace(" 12V", "") + ", " + i.box + " case", link: `/part/${i.pn}/`, kind: "bat" };',
   'desc: btDesc(i).replace(" 12V", "") + ", " + i.box + " case" + (i.sab.length ? ", SAB " + i.sab.join(" / ") : ""), link: `/part/${i.pn}/`, kind: "bat" };'],
]);
edit("assets/common.js", [
  ['if(ex)ex.qty=clampQty((ex.qty||1)+(qty||1));else', 'if(ex){ex.qty=clampQty((ex.qty||1)+(qty||1));if(it.desc)ex.desc=it.desc;}else'],
]);
edit("assets/dealer.js", [
  ['desc:x.description||i.desc||"",ok:', 'desc:((d,m)=>m&&!/\\bSAB\\b/.test(d)?d+m[0]:d)(x.description||i.desc||"",i.kind==="bat"&&/, SAB [^,]+$/.exec(i.desc||"")),ok:'],
]);
