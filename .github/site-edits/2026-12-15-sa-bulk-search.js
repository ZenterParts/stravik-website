// Site edit: South Africa store list (assets/sa-home.js, sa-home.css).
//  1. The OE numbers leave the description (they stay in "More info" and in search).
//  2. Bulk search: a "Bulk search" button opens a panel where a store pastes many numbers at once (OE numbers and/or
//     cross-references such as GUD, MANN, NGK, SABS numbers, or Stravik numbers), one per line or separated by commas.
//     Each number is matched by the Supabase function stravik_sa_lookup(p_numbers) against the store's own range;
//     found parts are listed with price and a quantity box (the same cart as the list), and numbers not found are listed.
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const BULK = String.raw`
  // ---------- bulk search: many OE / cross-reference numbers at once, matched in this store's range ----------
  {const old=document.getElementById("slb");if(old)old.remove();}
  const bz=document.createElement("div");bz.className="sld slb";bz.id="slb";bz.hidden=true;
  bz.innerHTML='<div class="sld-back" data-close></div><aside class="sld-panel" role="dialog" aria-modal="true" aria-labelledby="slb-t" tabindex="-1"><header class="sld-head"><div class="sld-ti"><div class="sld-pn" id="slb-t">Bulk search</div><div class="sld-desc">Paste OE numbers and/or cross-references (GUD, MANN, NGK, SABS ...), one per line or separated by commas.</div></div><button type="button" class="sld-x" data-close aria-label="Close bulk search">×</button></header>'+
    '<div class="sld-body"><textarea class="slb-in" rows="7" aria-label="Numbers to search" placeholder="17801-0C010&#10;GUD AG1136R&#10;MANN C 22 024"></textarea><div class="slb-go"><button type="button" class="btn gold" data-go>Search</button><button type="button" class="linkbtn" data-clear>Clear</button><span class="slb-n" role="status"></span></div><div class="slb-out"></div></div></aside>';
  document.body.appendChild(bz);
  const bin=bz.querySelector(".slb-in"),bout=bz.querySelector(".slb-out"),bn=bz.querySelector(".slb-n");
  let bback=null,bbusy=false;
  function bopen(from){bback=from||document.activeElement;bz.hidden=false;document.documentElement.classList.add("sld-lock");requestAnimationFrame(()=>requestAnimationFrame(()=>bz.classList.add("in")));bin.focus();}
  function bclose(){if(bz.hidden)return;bz.classList.remove("in");document.documentElement.classList.remove("sld-lock");setTimeout(()=>{if(!bz.classList.contains("in"))bz.hidden=true;},230);if(bback&&bback.isConnected)bback.focus({preventScroll:true});}
  L.closeBulk=bclose;
  if(!L.hcBulk){L.hcBulk=true;window.addEventListener("hashchange",()=>{if(L.closeBulk)L.closeBulk();});}
  const nums=t=>{const seen=new Set(),out=[];String(t||"").split(/[\n\r,;\t]+/).map(s=>s.trim()).filter(Boolean).forEach(s=>{const k=s.toUpperCase().replace(/[^A-Z0-9]/g,"");if(k&&!seen.has(k)){seen.add(k);out.push(s.slice(0,60));}});return out;};
  const asText=h=>h.via==="OE"?"OE "+h.num+(h.brand?" ("+h.brand+")":""):h.via==="Stravik"?"Stravik part number":h.via==="Cross-reference"?h.num:sabs(h.via)+" "+h.num;
  function brow(q,r,h){
    const n=inCart().get(r.pn)||0;
    return '<tr class="slb-row'+(n?" on":"")+'" data-pn="'+esc(r.pn)+'"><td class="slb-q">'+esc(q)+'</td><td><b>'+esc(r.pn)+'</b><span>'+esc(r.desc)+'</span></td><td>'+esc(asText(h))+'</td><td class="n"><b>'+esc(money(r.price))+'</b></td>'+
      '<td><div class="sl-qty"><button type="button" data-step="-1" aria-label="One less of '+esc(r.pn)+'"'+(n?"":" disabled")+'>−</button><input type="text" inputmode="numeric" maxlength="5" value="'+(n||"")+'" placeholder="0" aria-label="Quantity of '+esc(r.pn)+' in your cart"><button type="button" data-step="1" aria-label="One more of '+esc(r.pn)+'">+</button></div></td></tr>';
  }
  async function bsearch(){
    const list=nums(bin.value);
    if(!list.length){bn.textContent="Paste at least one number.";bout.innerHTML="";return;}
    if(list.length>300){bn.textContent="Up to 300 numbers at a time. You pasted "+num(list.length)+".";return;}
    if(bbusy)return;bbusy=true;bn.textContent="Searching "+num(list.length)+(list.length===1?" number…":" numbers…");
    try{
      const c=await SD().client(),r=await c.rpc("stravik_sa_lookup",{p_numbers:list});if(r.error)throw r.error;
      const res=(r.data&&r.data.results)||[],byPn=new Map(rows.map(x=>[x.pn,x])),found=[],miss=[];
      res.forEach(x=>{const hs=(x.hits||[]).filter(h=>byPn.has(h.pn));if(hs.length)hs.forEach(h=>found.push(brow(x.q,byPn.get(h.pn),h)));else miss.push(x.q);});
      bn.textContent=num(res.length-miss.length)+" of "+num(res.length)+(res.length===1?" number":" numbers")+" found in your range";
      bout.innerHTML=(found.length?'<div class="slb-scroll"><table class="slb-tab"><thead><tr><th>Your number</th><th>Stravik part</th><th>Found as</th><th class="n">Price excl. VAT</th><th>Quantity</th></tr></thead><tbody>'+found.join("")+"</tbody></table></div>":"")+
        (miss.length?'<div class="slb-miss"><b>Not found in your range ('+num(miss.length)+")</b><p>"+miss.map(esc).join(", ")+'</p><p class="sl-dim">Check the number, or ask us for a price with the <a href="#/request">request for price form</a>.</p></div>':"");
    }catch(e){console.error(e);bn.textContent="The search could not be run. Try again.";}
    finally{bbusy=false;}
  }
  function bq(w,n){
    dq(w,n);n=inCart().get(w.dataset.pn)||0;
    bz.querySelectorAll("tr.slb-row").forEach(tr=>{if(tr.dataset.pn!==w.dataset.pn)return;tr.classList.toggle("on",n>0);if(tr!==w){tr.querySelector("input").value=n||"";tr.querySelector("[data-step='-1']").disabled=!n;}});
  }
  bz.addEventListener("click",e=>{
    if(e.target.closest("[data-close]")){bclose();return;}
    if(e.target.closest("[data-go]")){bsearch();return;}
    if(e.target.closest("[data-clear]")){bin.value="";bout.innerHTML="";bn.textContent="";bin.focus();return;}
    if(e.target.closest('a[href^="#/"]')){bclose();return;}
    const b=e.target.closest("button[data-step]");if(b){const w=b.closest("tr.slb-row");bq(w,(inCart().get(w.dataset.pn)||0)+Number(b.dataset.step));}
  });
  bz.addEventListener("input",e=>{const i=e.target.closest(".sl-qty input");if(i){i.value=i.value.replace(/\D/g,"");bq(i.closest("tr.slb-row"),i.value);}});
  bz.addEventListener("focusin",e=>{const i=e.target.closest(".sl-qty input");if(i)i.select();});
  bz.addEventListener("keydown",e=>{
    if(e.key==="Escape"){e.preventDefault();bclose();return;}
    if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)&&e.target===bin){e.preventDefault();bsearch();}
  });
  root.querySelector("#slbulk").onclick=e=>bopen(e.currentTarget);
`;
const CSS = `
/* bulk search panel (sa-home.js): uses the details panel's frame (.sld) */
.slb .sld-panel{width:min(920px,100%)}
.slb-in{width:100%;font:inherit;font-size:15px;padding:10px 12px;border:1.5px solid var(--line);border-radius:6px;background:var(--card);color:var(--ink);resize:vertical;min-height:120px}
.slb-in:focus{border-color:var(--gold);outline:none}
.slb-go{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;margin:12px 0 4px}
.slb-n{color:var(--muted);font-size:14.5px}
.slb-scroll{overflow-x:auto;margin-top:12px;border:1px solid var(--line);border-radius:8px}
.slb-tab{width:100%;border-collapse:collapse;font-size:14.5px}
.slb-tab th{text-align:left;font-size:12.5px;font-weight:600;color:var(--muted);background:var(--paper);padding:8px 10px;white-space:nowrap}
.slb-tab td{padding:9px 10px;border-top:1px solid var(--line);vertical-align:top}
.slb-tab td span{display:block;font-size:13px;color:var(--muted)}
.slb-tab .n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.slb-tab td.slb-q{font-weight:600;overflow-wrap:anywhere;min-width:110px}
.slb-tab tbody tr:nth-child(even):not(.on){background:color-mix(in srgb,var(--paper) 80%,var(--card))}
.slb-row.on td{background:var(--gold-tint)}
.slb-miss{margin-top:16px;padding:12px 14px;border:1px dashed var(--line);border-radius:8px}
.slb-miss p{margin-top:6px;word-break:break-word}
`;
const E = [
  ["assets/sa-home.js", [
    ['<button type="button" class="btn line sl-btn" id="slall"></button>', '<button type="button" class="btn line sl-btn" id="slbulk">Bulk search</button><button type="button" class="btn line sl-btn" id="slall"></button>'],
    ['(oe?`<span class="sl-t"><b>OE</b> ${esc(cut(oe,170))}</span>`:"")+', ''],
    ['  let tm=0;root.querySelector("#slq").oninput=', BULK.replace(/^\n/, "") + '  let tm=0;root.querySelector("#slq").oninput=']]],
  ["assets/sa-home.css", [["\n.sl-empty{", CSS + ".sl-empty{"]]],
  ["index.html", [["/assets/sa-home.js?v=15\"", "/assets/sa-home.js?v=16\""], ["/assets/sa-home.css?v=7\"", "/assets/sa-home.css?v=8\""]]]];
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
console.log("Store list: OE numbers only in More info; bulk search by OE and cross-reference numbers");
