// a suggestion is a list of up to 5 comparisons for a part: a price excl. VAT and the brand it was compared with.
// H.sug: saved pn -> [{p, b}]; H.dirty: changed pn -> [{p, b}] (strings, as typed)
const MAXC=5;
const savedL=pn=>(H.sug.get(pn)||[]).map(x=>({p:String(x.p),b:x.b||""}));
const filled=l=>l.filter(x=>x.p!==""||String(x.b||"").trim()!=="");
const listOf=pn=>H.dirty.has(pn)?H.dirty.get(pn):savedL(pn);
const okP=v=>v===""||/^\d+(\.\d{1,4})?$/.test(v);
const normP=v=>String(v||"").trim().replace(/^R\s*/i,"").replace(/\s/g,"").replace(",",".");
const pairBad=x=>!okP(x.p)||(x.p!==""&&!x.b.trim())||(x.p===""&&x.b.trim()!=="");
const dupOf=l=>{const s=new Set(),d=new Set();filled(l).forEach(x=>{const k=x.b.trim().toLowerCase();if(!k)return;if(s.has(k))d.add(k);s.add(k);});return d;};
const keyOf=l=>filled(l).map(x=>(x.p===""?"":String(Number(x.p)))+"|"+x.b.trim().toLowerCase()).sort().join("~");
function setList(pn,l){if(keyOf(l)===keyOf(savedL(pn)))H.dirty.delete(pn);else H.dirty.set(pn,l);}
const hasSug=pn=>filled(listOf(pn)).some(x=>x.p!=="");
const listBad=pn=>{const l=filled(listOf(pn));return l.some(pairBad)||dupOf(l).size>0||l.length>MAXC;};
const pairHtml=(pn,x,d)=>`<div class="ab-pair"><input class="ab-sug ab-p${d?" dirty":""}${okP(x.p)?"":" bad"}" inputmode="decimal" placeholder="Price" aria-label="Your suggested price for ${esc(pn)}, excl. VAT" value="${esc(x.p)}"><input class="ab-sug ab-brand${d?" dirty":""}" list="abBrands" maxlength="60" placeholder="Brand" aria-label="The brand you compared for ${esc(pn)}" value="${esc(x.b)}"><button type="button" class="ab-x" aria-label="Remove this price">×</button></div>`;
function panePrices(){
  const rows=priceRows(),vatPct=Math.round((SD().state.prices&&Number(SD().state.prices.vat)||0)*100),by=new Map();
  rows.forEach(r=>{if(!by.has(r.range))by.set(r.range,[]);by.get(r.range).push(r);});
  const q=(H.ptext||"").trim().toLowerCase(),hit=r=>!q||(r.pn+" "+(r.desc||"")).toLowerCase().indexOf(q)>=0;
  const all=[].concat(...Array.from(H.sug.values()),...Array.from(H.dirty.values()));
  const brands=Array.from(new Set(all.map(x=>String(x.b||"").trim()).filter(Boolean))).sort((a,b)=>a.localeCompare(b));
  P().innerHTML=!rows.length?empty("No price list yet","Your prices appear here as soon as the South African range is priced for your account."):
   `<div class="ab-filters"><label class="grow">Search<input id="ptext" type="search" placeholder="Part number or description" value="${esc(H.ptext||"")}"></label>
      <button type="button" class="btn line small" id="pall">${H.ranges.size===by.size?"Close all ranges":"Open all ranges"}</button>
      <button type="button" class="btn line small" id="pdl">Download price list</button><button type="button" class="btn line small" id="pup">Upload suggested prices</button><input type="file" id="pfile" accept=".xlsx" hidden></div>
    <p class="ab-lead">Tell us where a price should be. Type a price excl. VAT next to a part and the brand you compared it with. You can add up to ${MAXC} brands per part with “+ Add brand”. Or download the list, fill in the “Suggested price” and “Brand” columns (1 to ${MAXC}) and upload it. We use your prices to check ours against the market; they do not change a price.</p>
    <datalist id="abBrands">${brands.map(x=>`<option value="${esc(x)}">`).join("")}</datalist>
    ${Array.from(by.keys()).sort().map(rg=>{const list=by.get(rg).filter(hit),open=q?list.length>0:H.ranges.has(rg),exp=list.map(r=>r.exp).filter(Boolean).sort()[0],n=list.filter(r=>hasSug(r.pn)).length;
      if(q&&!list.length)return "";
      return `<details class="ab-range" data-range="${esc(rg)}"${open?" open":""}><summary><b>${esc(rg)}</b><span>${num(list.length)} ${list.length===1?"part":"parts"}</span>${exp&&!list.some(r=>r.avail>0)?`<span>Expected ${esc(monthOf(exp))}</span>`:""}${n?`<span class="ab-pill ok">${num(n)} suggested</span>`:""}</summary>
        ${open?`<div class="ab-scroll"><table class="ab-table prices"><thead><tr><th>Part</th><th>Description</th><th class="n">Available</th><th class="n">Price excl. VAT</th><th class="n">VAT ${vatPct}%</th><th class="n">Price incl. VAT</th><th>Your suggested prices excl. VAT, and the brand compared</th></tr></thead><tbody>${list.map(r=>{const d=H.dirty.has(r.pn),l=filled(listOf(r.pn)),ps=l.length?l:[{p:"",b:""}];
          return `<tr data-pn="${esc(r.pn)}"><td class="no"><a href="/part/${esc(r.pn)}/">${esc(r.pn)}</a></td><td>${esc(r.desc||"")}</td><td class="n">${r.avail>0?num(r.avail):`<span class="ab-dim">${r.order?"On order":"0"}</span>`}</td><td class="n">${esc(money(r.price))}</td><td class="n">${esc(money(r.vat))}</td><td class="n">${esc(money(r.incl))}</td><td class="ab-pairs">${ps.map(x=>pairHtml(r.pn,x,d)).join("")}<button type="button" class="linkbtn ab-more"${ps.length>=MAXC?" hidden":""}>+ Add brand</button></td></tr>`;}).join("")}</tbody></table></div>`:""}</details>`;}).join("")}
    <div class="ab-save" id="psave"${H.dirty.size?"":" hidden"}><span id="pcount"></span><button type="button" class="btn gold" id="pgo">Save suggested prices</button><button type="button" class="linkbtn" id="pundo">Undo changes</button></div>`;
  if(!rows.length)return;
  const paintSave=()=>{const b=P().querySelector("#psave");b.hidden=!H.dirty.size;P().querySelector("#pcount").textContent=H.dirty.size+(H.dirty.size===1?" part changed":" parts changed")+", not saved";};
  paintSave();
  P().querySelectorAll("details.ab-range").forEach(dt=>dt.addEventListener("toggle",()=>{const k=dt.dataset.range;if(q)return;if(dt.open===H.ranges.has(k))return;if(dt.open)H.ranges.add(k);else H.ranges.delete(k);panePrices();}));
  P().querySelector("#pall").onclick=()=>{if(H.ranges.size===by.size)H.ranges.clear();else by.forEach((v,k)=>H.ranges.add(k));panePrices();};
  let tm=0;P().querySelector("#ptext").oninput=e=>{H.ptext=e.target.value;clearTimeout(tm);tm=setTimeout(()=>{const pos=e.target.selectionStart;panePrices();const n=P().querySelector("#ptext");n.focus();try{n.setSelectionRange(pos,pos);}catch(x){}},250);};
  // read a part's prices from its row, store them and show what is changed or wrong
  const readRow=tr=>{const pn=tr.dataset.pn,l=Array.from(tr.querySelectorAll(".ab-pair")).map(dv=>({p:normP(dv.querySelector(".ab-p").value),b:dv.querySelector(".ab-brand").value}));setList(pn,l);paintRow(tr,false);paintSave();};
  const paintRow=(tr,strict)=>{const pn=tr.dataset.pn,d=H.dirty.has(pn),l=Array.from(tr.querySelectorAll(".ab-pair")).map(dv=>({dv,p:normP(dv.querySelector(".ab-p").value),b:dv.querySelector(".ab-brand").value})),dup=dupOf(l);
    l.forEach(x=>{const pi=x.dv.querySelector(".ab-p"),bi=x.dv.querySelector(".ab-brand");[pi,bi].forEach(i=>i.classList.toggle("dirty",d));pi.classList.toggle("bad",!okP(x.p)||((strict||d)&&x.p===""&&x.b.trim()!==""));
      bi.classList.toggle("bad",(strict||d)&&((x.p!==""&&!x.b.trim())||dup.has(x.b.trim().toLowerCase())));});
    const m=tr.querySelector(".ab-more");if(m)m.hidden=l.length>=MAXC;};
  P().oninput=e=>{const tr=e.target.closest("tr[data-pn]");if(tr&&e.target.closest(".ab-sug"))readRow(tr);};
  P().onclick=e=>{const tr=e.target.closest("tr[data-pn]");if(!tr)return;
    if(e.target.closest(".ab-more")){const td=tr.querySelector(".ab-pairs");if(td.querySelectorAll(".ab-pair").length>=MAXC)return;
      td.querySelector(".ab-more").insertAdjacentHTML("beforebegin",pairHtml(tr.dataset.pn,{p:"",b:""},H.dirty.has(tr.dataset.pn)));const ps=td.querySelectorAll(".ab-pair");ps[ps.length-1].querySelector(".ab-p").focus();paintRow(tr,false);return;}
    const x=e.target.closest(".ab-x");if(x){const dv=x.closest(".ab-pair"),td=tr.querySelector(".ab-pairs");
      if(td.querySelectorAll(".ab-pair").length>1)dv.remove();else{dv.querySelector(".ab-p").value="";dv.querySelector(".ab-brand").value="";}readRow(tr);}};
  P().querySelector("#pundo").onclick=()=>{H.dirty.clear();panePrices();};
  P().querySelector("#pgo").onclick=saveSug;
  const head=["Stravik PN","Description","Range","Available","Price excl. VAT","VAT "+vatPct+"%","Price incl. VAT"],widths=[14,56,16,12,14,12,14];
  for(let i=1;i<=MAXC;i++){head.push("Suggested price "+i,"Brand "+i);widths.push(16,20);}
  P().querySelector("#pdl").onclick=()=>xlsx([{name:"Price list",widths,head,
    rows:rows.slice().sort((a,b)=>a.range.localeCompare(b.range)||a.pn.localeCompare(b.pn)).map(r=>{const l=filled(listOf(r.pn)),o=[r.pn,r.desc||"",r.range,r.avail,r.price,r.vat,r.incl];
      for(let i=0;i<MAXC;i++){const x=l[i];o.push(x&&x.p!==""&&okP(x.p)?Number(x.p):"",x?x.b:"");}return o;})}],"Stravik_"+fileName(NAME)+"_price_list.xlsx");
  const file=P().querySelector("#pfile");P().querySelector("#pup").onclick=()=>file.click();
  file.onchange=async()=>{const f=file.files[0];file.value="";if(!f)return;
    try{const got=await readSug(f),known=new Set(rows.map(r=>r.pn));let n=0,skip=0;
      got.forEach(g=>{if(!known.has(g.pn)){skip++;return;}const was=H.dirty.has(g.pn);setList(g.pn,g.list.slice(0,MAXC).map(x=>({p:String(x.price),b:x.brand})));if(H.dirty.has(g.pn)&&!was)n++;});
      by.forEach((v,k)=>{if(v.some(r=>H.dirty.has(r.pn)))H.ranges.add(k);});
      const miss=Array.from(H.dirty.keys()).filter(listBad).length;
      panePrices();toast(n?n+(n===1?" part":" parts")+" with suggested prices read from the file. Check them and save."+(miss?" "+miss+" still need a brand for each price (or have the same brand twice).":"")+(skip?" "+skip+" part numbers are not on your price list.":""):"No new suggested prices in the file.");
    }catch(e){toast(msg(e));}};
}
async function saveSug(){
  const ch=Array.from(H.dirty);
  if(ch.some(x=>listBad(x[0]))){P().querySelectorAll("tr[data-pn]").forEach(tr=>{if(H.dirty.has(tr.dataset.pn)){const pn=tr.dataset.pn,l=Array.from(tr.querySelectorAll(".ab-pair")).map(dv=>({dv,p:normP(dv.querySelector(".ab-p").value),b:dv.querySelector(".ab-brand").value})),dup=dupOf(l);
      l.forEach(x=>{x.dv.querySelector(".ab-p").classList.toggle("bad",!okP(x.p)||(x.p===""&&x.b.trim()!==""));x.dv.querySelector(".ab-brand").classList.toggle("bad",(x.p!==""&&!x.b.trim())||dup.has(x.b.trim().toLowerCase()));});}});
    toast("Check the parts marked in red: each price needs a number such as 125.50 and its brand, and each brand only once per part.");return;}
  const btn=P().querySelector("#pgo");btn.disabled=true;btn.textContent="Saving…";
  try{
    const r=must(await C.rpc("stravik_suggest_prices",{p:ch.map(x=>({pn:x[0],prices:filled(x[1]).map(y=>({price:y.p,brand:y.b.trim()}))}))}));
    H.dirty.clear();await loadSug();panePrices();
    toast("Saved "+(r.saved||0)+(r.saved===1?" suggested price":" suggested prices")+(r.removed?", removed "+r.removed:"")+". Thank you.");
  }catch(e){toast(msg(e));btn.disabled=false;btn.textContent="Save suggested prices";}
}
async function loadSug(){const m=new Map();must(await C.rpc("stravik_my_price_suggestions")).forEach(x=>{if(!m.has(x[0]))m.set(x[0],[]);m.get(x[0]).push({p:Number(x[1]),b:x[4]||""});});H.sug=m;}
