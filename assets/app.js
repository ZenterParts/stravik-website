(function(){
const EMAIL="info@zenterparts.com";
// Web3Forms access key. Requests go to the inbox this key was created with.
// To deliver to info@zenterparts.com, create a key at web3forms.com with that address and paste it here.
const W3F_KEY="625d53c9-b1e1-4e32-bccb-050ddf714eac";
// catalogue data: the public file, or for approved customers and staff the full catalogue with OE and cross-reference numbers (assets/gate.js)
const catJson=u=>window.StravikData?StravikData.load(u):fetch(u,{cache:"no-cache"}).then(r=>{if(!r.ok)throw new Error("Status "+r.status);return r.json();});
const slug=s=>s.toLowerCase().replace(/&/g,"and").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
// flatten
const ALL=[];
CATALOG.forEach(c=>c.types.forEach(t=>{t.id=slug(t.name);t.subs=t.subs.map(s=>{const o={name:s[0],icon:s[1],desc:s[2],when:s[3],isNew:!!s[4],special:s[5]||null,id:slug(s[0]),type:t,cat:c};ALL.push(o);return o;});}));
const byId=id=>ALL.find(p=>p.id===id);
const app=document.getElementById("app");
const {Cart,cartPaint,toast,clampQty,ddSet,ddBtn,nav,menuBtn}=window.STV;
const card=p=>`<a class="card" href="#/product/${p.id}"><span class="ic">${icon(p.icon)}</span><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p></a>`;

const ARROW=d=>`<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${d?"M6 3l5 5-5 5":"M10 3L5 8l5 5"}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const sliderCtl=()=>`<div class="sl-ctl"><button type="button" class="sl-arrow sl-prev" aria-label="Previous slide">${ARROW(0)}</button><div class="sl-dots"></div><button type="button" class="sl-arrow sl-next" aria-label="Next slide">${ARROW(1)}</button></div>`;
function initSlider(root,ms){
  if(!root)return;
  const slides=[...root.querySelectorAll(".slide")],dots=root.querySelector(".sl-dots");let i=0,t=null;
  dots.innerHTML=slides.map((_,k)=>`<button type="button" aria-label="Show slide ${k+1}"></button>`).join("");
  const db=[...dots.children];
  const show=n=>{i=(n+slides.length)%slides.length;slides.forEach((s,k)=>{const on=k===i;s.classList.toggle("on",on);s.setAttribute("aria-hidden",on?"false":"true");s.inert=!on;});db.forEach((d,k)=>d.setAttribute("aria-current",k===i?"true":"false"));};
  const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stop=()=>{clearInterval(t);t=null;};
  const start=()=>{if(still||t||slides.length<2)return;t=setInterval(()=>{if(!document.body.contains(root)){stop();return;}show(i+1);},ms);};
  const go=n=>{show(n);stop();start();};
  root.querySelector(".sl-prev").addEventListener("click",()=>go(i-1));
  root.querySelector(".sl-next").addEventListener("click",()=>go(i+1));
  db.forEach((d,k)=>d.addEventListener("click",()=>go(k)));
  root.addEventListener("mouseenter",stop);root.addEventListener("mouseleave",start);
  root.addEventListener("focusin",stop);root.addEventListener("focusout",e=>{if(!root.contains(e.relatedTarget))start();});
  let x0=null;
  root.addEventListener("touchstart",e=>{x0=e.touches[0].clientX;},{passive:true});
  root.addEventListener("touchend",e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>45)go(i+(dx<0?1:-1));});
  show(0);start();
}

// ---------- shared: part addresses, years, forms ----------
const partUrl=pn=>"/part/"+encodeURIComponent(pn)+"/";
const filterUrl=pn=>"/filter/"+encodeURIComponent(pn)+"/";
function yearIn(range,y){
  if(!y)return true;const r=String(range||""),n=(r.match(/\d{4}/g)||[]).map(Number);
  if(!n.length)return true;
  if(n.length>=2)return y>=n[0]&&y<=n[1];
  if(/^\s*\d{4}\s*[–-]\s*$/.test(r))return y>=n[0];
  if(/^\s*[–-]\s*\d{4}/.test(r))return y<=n[0];
  return y===n[0];
}
const lc=s=>String(s||"").toLowerCase();

// ---------- priced-only catalogue (assets/dealer.js; database switch "priced_only") ----------
// pfilt() is true only for an approved customer while the switch is on: they see the parts on their price list, in
// their catalogues. For everyone else, and while the switch is off, nothing below changes what is shown.
const SDL=()=>window.StravikDealer||null;
const pfilt=()=>{const D=SDL();return !!(D&&D.filtering&&D.filtering());};
const dready=()=>{const D=SDL();return D&&D.ready?D.ready():Promise.resolve();};
const dpending=()=>{const D=SDL();return !!(D&&D.pending&&D.pending());};
const drev=()=>{const D=SDL();return D&&D.rev?D.rev():0;};
const rangeOk=cat=>{const D=SDL();return !D||!D.range||D.range(cat);};
// a range as this customer sees it: the same data with only their parts, and the counts redone
const PVIEWS=new WeakMap();
function pview(d){
  if(!pfilt())return d;
  const D=SDL(),rev=D.rev(),hit=PVIEWS.get(d);if(hit&&hit.rev===rev)return hit.v;
  const items=d.items.filter(i=>D.visible(i.pn,"N")),v=Object.assign({},d,{items});
  if(d.byPn){v.byPn={};items.forEach(i=>v.byPn[i.pn]=i);}
  if(d.count){v.count={};items.forEach(i=>v.count[i.t]=(v.count[i.t]||0)+1);}
  if(d.mkCount)v.mkCount=d.makes.map((m,ix)=>items.filter(i=>i.mks.includes(ix)).length);
  if(d.series)v.series=[...new Set(items.map(i=>i.ser))].filter(Boolean);
  if(d.vehicles)v.vehicles=d.vehicles.filter(x=>(x[5]||[]).concat(x[6]||[]).some(ix=>d.items[ix]&&D.visible(d.items[ix].pn,"N")));   // batteries: vehicles with a battery left
  if(d.T)v.makes=[...new Set(items.flatMap(i=>i.mk||[]))].sort((a,b)=>a.localeCompare(b));   // filters: makes are names, not indexes
  PVIEWS.set(d,{rev,v});return v;
}
// loaders wait for a signed-in customer's prices, so their list never shows in full first
const viewed=load=>Promise.all([load(),dready()]).then(([d])=>pview(d));
const mkOn=(d,ix)=>!pfilt()||d.mkCount[ix]>0;
const mkN=d=>pfilt()?d.mkCount.filter(Boolean).length:d.makes.length;
const notMine=what=>`<div class="noresults"><p><b>${esc(what)} ${/s$/.test(what)?"aren't":"isn't"} on your price list.</b></p><p style="margin-top:8px">You can still ask us for a price.</p><p style="margin-top:14px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a class="btn gold" href="#/request">Request a part</a><a class="btn line" href="#/products">Your catalogues</a></p></div>`;
// which catalogues the customer has parts in, and how many (e.g. {"Brakes": 120}): worked out once for the whole
// site by assets/dealer.js, which also keeps the Products menu, the footer and every link to a range in step
const rcReady=()=>{const D=SDL();return !!(D&&D.rangesKnown&&D.rangesKnown());};
const RCN=()=>{const D=SDL();return D&&D.rangeN&&D.rangeN()||{};};
const rangeHas=cat=>{const D=SDL();return !D||!D.rangeHas||D.rangeHas(cat);};
function rangeCounts(){const D=SDL();return D&&D.rangeCounts?D.rangeCounts():Promise.resolve(null);}
async function w3fSend(fields,subject,replyto){
  const r=await fetch("https://api.web3forms.com/submit",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},
    body:JSON.stringify(Object.assign({access_key:W3F_KEY,subject,from_name:"Stravik website",replyto},fields))});
  const j=await r.json().catch(()=>({}));
  if(!r.ok||!j.success)throw new Error(j.message||("Status "+r.status));
}
// generic trade form: fields = [[id,label,type,{required,options,placeholder,full,value}]]
function tradeForm(fields,btnText){
  return `<form class="enq" novalidate>${fields.map(([id,label,type,o])=>{o=o||{};
    const req=o.required?" required":"",ph=o.placeholder?` placeholder="${esc(o.placeholder)}"`:"",val=o.value?` value="${esc(o.value)}"`:"";
    const ctl=type==="select"?`<select id="${id}">${o.options.map(x=>`<option${x===o.value?" selected":""}>${esc(x)}</option>`).join("")}</select>`:
      type==="textarea"?`<textarea id="${id}"${req}${ph}>${esc(o.value||"")}</textarea>`:
      `<input id="${id}" type="${type}"${req}${ph}${val}${o.auto?` autocomplete="${o.auto}"`:""}>`;
    return `<div${o.full?' class="full"':""}><label for="${id}">${esc(label)}${o.required?"":` <span class="opt">(optional)</span>`}</label>${ctl}${o.required?`<div class="err">${esc(o.err||"Fill in this field.")}</div>`:""}</div>`;}).join("")}
    <input type="checkbox" id="botcheck" tabindex="-1" autocomplete="off" style="display:none">
    <div class="full" style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><button class="btn gold" type="submit">${esc(btnText)}</button><span class="note">We reply by email.</span></div>
    <div class="full ready" role="status"></div></form>`;
}
function wireTradeForm(form,fields,subjectFn,okHtml){
  const btn=form.querySelector("button[type=submit]"),ready=form.querySelector(".ready"),label=btn.textContent;
  form.addEventListener("submit",async ev=>{ev.preventDefault();let ok=true;
    fields.filter(f=>f[3]&&f[3].required).forEach(([id])=>{const el=form.querySelector("#"+id);const bad=!el.value.trim()||(el.type==="email"&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value));el.classList.toggle("invalid",bad);if(bad&&ok){el.focus();ok=false;}});
    if(!ok)return;
    const data={};fields.forEach(([id,label])=>{data[label]=form.querySelector("#"+id).value.trim();});
    const subject=subjectFn(data);const email=form.querySelector("input[type=email]").value.trim();
    btn.disabled=true;btn.textContent="Sending…";ready.classList.remove("show");
    try{await w3fSend(Object.assign({botcheck:form.querySelector("#botcheck").checked},data),subject,email);
      form.querySelectorAll("input:not([type=checkbox]),textarea").forEach(el=>el.value="");ready.innerHTML=okHtml;}
    catch(err){const body=Object.entries(data).map(([k,v])=>k+": "+v).join("\n");
      ready.innerHTML=`<b>Your message wasn't sent.</b> Check your connection and try again, or <a href="mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}">email it to ${EMAIL}</a> instead.<br><small style="color:var(--muted)">Details: ${esc(err.message||"Could not reach the form service")}</small>`;}
    finally{btn.disabled=false;btn.textContent=label;ready.classList.add("show");}
  });
}
const COUNTRY_HINT="e.g. United Arab Emirates";
const YEARS=(()=>{const a=[],y=new Date().getFullYear()+1;for(let i=y;i>=1980;i--)a.push(i);return a;})();

// ---------- vehicle index (built from both catalogues) ----------
let VIX=null,VIXR=-1;
function vehicleIndex(){
  if(VIX&&VIXR!==drev())VIX=null;   // the customer signed in or out: their makes and models differ
  VIXR=drev();
  return VIX||(VIX=dready().then(()=>{VIXR=drev();return Promise.all([loadSS(),loadFilters(),loadSA(),loadBR(),loadBAT(),loadGS(),loadStd()]).then(([ss,fl,sa,br,bt,gs,std])=>{
    const makes=new Map();const add=(label,model)=>{const k=label.toUpperCase();if(!makes.has(k))makes.set(k,{label,models:new Set()});if(model)makes.get(k).models.add(model);};
    ss.items.forEach(i=>i.apps.forEach(a=>{const m=ss.makes[a.mk];if(m&&!/other makes/i.test(m.label))add(m.label,ssCase(a.veh).replace(/^\s+|\s+$/g,""));}));
    fl.items.forEach(i=>i.apps.forEach(a=>add(a.mk,a.mo)));
    sa.items.forEach(i=>i.apps.forEach(a=>{const m=sa.makes[a.mk];if(m)add(m.label,ssCase(a.mo).trim());}));
    br.items.forEach(i=>i.apps.forEach(a=>{const m=br.makes[a.mk];if(m&&m.veh)add(m.label,a.mo.trim());}));
    (bt.vehicles||[]).forEach(v=>{const m=bt.makes[v[0]];if(m)add(m.label,String(v[1]||"").trim());});
    gs.items.forEach(i=>i.apps.forEach(a=>{const m=gs.makes[a.mk];if(m)add(m.label,ssCase(a.mo).trim());}));
    std.forEach(r=>r.d.items.forEach(i=>i.apps.forEach(a=>add(a.mk,a.any?"":a.mo))));
    const list=[...makes.values()].sort((a,b)=>a.label.localeCompare(b.label));
    return {ss,fl,sa,br,bt,gs,std,makes:list};
  });}).catch(e=>{VIX=null;throw e;}));
}
// a make label matches a catalogue make if equal, or one is part of a "A / B" group label
const mkHit=(want,have)=>{const w=lc(want),h=lc(have);return w===h||h.split(" / ").includes(w)||w.split(" / ").includes(h);};
function vehicleMatch(ix,mk,mo,yr){
  const m=lc(mo).replace(/\s+/g," ").trim(),y=parseInt(yr,10)||0;
  const ss=ix.ss.items.filter(i=>i.apps.some(a=>{const M=ix.ss.makes[a.mk];return M&&mkHit(mk,M.label)&&(!m||lc(a.veh+" "+a.mc).includes(m))&&yearIn(a.yr,y);}));
  const fl=ix.fl.items.filter(i=>i.apps.some(a=>fappOk(a,{mk,m,y})));
  const sa=ix.sa.items.filter(i=>i.apps.some(a=>{const M=ix.sa.makes[a.mk];return M&&mkHit(mk,M.label)&&(!m||lc(a.mo+" "+a.mc).includes(m))&&yearIn(a.yr,y);}));
  const br=ix.br.items.filter(i=>i.apps.some(a=>{const M=ix.br.makes[a.mk];return M&&M.veh&&mkHit(mk,M.label)&&(!m||lc(a.mo).includes(m))&&yearIn(a.yr,y);}));
  const bt=ix.bt.items.filter(i=>i.apps.some(a=>{const M=ix.bt.makes[a.mk];return a.rec&&M&&mkHit(mk,M.label)&&batAppOk(a,{mk:-1,mo:"",mq:m,yr:y,sg:""});}));
  const gs=ix.gs.items.filter(i=>i.apps.some(a=>{const M=ix.gs.makes[a.mk];return M&&mkHit(mk,M.label)&&(!m||lc(a.mo).includes(m))&&yearIn(a.yr,y);}));
  // standard catalogue ranges: a vehicle listed by make only matches when no model is asked for
  const std=ix.std.map(r=>({id:r.id,c:r.c,d:r.d,list:r.d.items.filter(i=>i.apps.some(a=>mkHit(mk,a.mk)&&(!m||(!a.any&&lc([a.mo,a.code,a.ver,a.eng].join(" ")).includes(m)))&&(!y||(y>=a.y0&&y<=a.y1)))).map(i=>({i}))}));
  return {ss,fl,sa,br,bt,gs,std};
}

// ---------- universal number search ----------
function numScore(c,vals){let best=0,hit="";vals.forEach(v=>{const k=fclean(v);if(!k)return;const s=k===c?3:k.startsWith(c)?2:(c.length>=4&&k.includes(c))?1:0;if(s>best){best=s;hit=v;}});return [best,hit];}
function searchAll(q){
  q=pnRenamed(q)||q;   // renumbered parts: an old Stravik number finds the part under its new number
  // a number is also looked up in Supabase (assets/gate.js, StravikData.find), so visitors find parts by OE or cross-reference number
  const c0=fclean(q),nf=c0.length>=3&&/\d/.test(q)&&window.StravikData&&StravikData.find?StravikData.find(q).catch(()=>[]):Promise.resolve([]);
  return Promise.all([loadSS(),loadFilters(),loadSA(),loadBR(),loadBAT(),loadGS(),loadStd(),nf]).then(([ss,fl,sa,br,bt,gs,stdR,hits])=>{
    const c=fclean(q),num=c.length>=3&&/\d/.test(q);let mode="text",S=[],F=[],A=[],B=[],T=[],G=[],std=[];
    if(num){
      ss.items.forEach(i=>{const f=[["Stravik number",[i.pn]],["OE number",i.oe]];let b=[0,"",""];f.forEach(([lab,v])=>{const r=numScore(c,v);if(r[0]>b[0])b=[r[0],r[1],lab];});if(b[0])S.push({i,score:b[0],on:b[2]+" "+b[1]});});
      fl.items.forEach(i=>{const f=[["Stravik number",[i.pn]],["OE / cross-reference",i.n||[]]];let b=[0,"",""];f.forEach(([lab,v])=>{const r=numScore(c,v);if(r[0]>b[0])b=[r[0],r[1],lab];});if(b[0])F.push({i,score:b[0],on:b[2]+" "+b[1]});});
      sa.items.forEach(i=>{const f=[["Stravik number",[i.pn]],["OE number",i.oe]];let b=[0,"",""];f.forEach(([lab,v])=>{const r=numScore(c,v);if(r[0]>b[0])b=[r[0],r[1],lab];});if(b[0])A.push({i,score:b[0],on:b[2]+" "+b[1]});});
      br.items.forEach(i=>{const f=[["Stravik number",[i.pn]],["OE number",i.oe],["WVA number",i.wva]];let b=[0,"",""];f.forEach(([lab,v])=>{const r=numScore(c,v);if(r[0]>b[0])b=[r[0],r[1],lab];});if(b[0])B.push({i,score:b[0],on:b[2]+" "+b[1]});});
      bt.items.forEach(i=>{const f=[["Stravik number",[i.pn]],["SAB number",i.sab]];let b=[0,"",""];f.forEach(([lab,v])=>{const r=numScore(c,v);if(r[0]>b[0])b=[r[0],r[1],lab];});if(b[0]>=2)T.push({i,score:b[0],on:b[2]+" "+b[1]});});
      gs.items.forEach(i=>{const f=[["Stravik number",[i.pn]],["OE number",i.oe],["Cross-reference",i.xr]];let b=[0,"",""];f.forEach(([lab,v])=>{const r=numScore(c,v);if(r[0]>b[0])b=[r[0],r[1],lab];});if(b[0])G.push({i,score:b[0],on:b[2]+" "+b[1]});});
      std=stdR.map(r=>({id:r.id,c:r.c,d:r.d,list:r.d.items.map(i=>{const f=[["Stravik number",[i.pn]],["OE number",i.oe],["Cross-reference",i.xr]];let b=[0,"",""];f.forEach(([lab,v])=>{const x=numScore(c,v);if(x[0]>b[0])b=[x[0],x[1],lab];});return b[0]?{i,score:b[0],on:b[2]+" "+b[1],hit:b[1]}:null;}).filter(Boolean)}));
      if(hits&&hits.length){const H=new Map(hits.map(h=>[String(h.pn).toUpperCase(),h]));
        const add=(arr,items)=>{const have=new Set(arr.map(x=>x.i.pn));(items||[]).forEach(i=>{const h=H.get(String(i.pn||"").toUpperCase());if(h&&!have.has(i.pn))arr.push({i,score:h.num?3:2,on:h.via+" "+(h.num||q),hit:h.num||""});});};
        add(S,ss.items);add(F,fl.items);add(A,sa.items);add(B,br.items);add(T,bt.items);add(G,gs.items);std.forEach(r=>add(r.list,r.d.items));}
      if(S.length||F.length||A.length||B.length||T.length||G.length||std.some(r=>r.list.length))mode="number";
    }
    if(mode==="text"){if(window.svq)q=window.svq(q);const w=lc(q).split(/\s+/).filter(Boolean);std=stdR.map(r=>({id:r.id,c:r.c,d:r.d,list:r.d.items.filter(i=>w.every(t=>i.text.includes(t))).map(i=>({i,score:0}))}));S=ss.items.filter(i=>ssmatch(i,q)).map(i=>({i,score:0}));F=fl.items.filter(i=>fmatch(i,q)).map(i=>({i,score:0}));A=sa.items.filter(i=>samatch(i,q)).map(i=>({i,score:0}));B=br.items.filter(i=>brmatch(i,q)).map(i=>({i,score:0}));T=bt.items.filter(i=>batmatch(i,q)).map(i=>({i,score:0}));G=gs.items.filter(i=>gsmatch(i,q)).map(i=>({i,score:0}));}
    std.forEach(r=>r.list.sort((a,b)=>b.score-a.score));S.sort((a,b)=>b.score-a.score);F.sort((a,b)=>b.score-a.score);A.sort((a,b)=>b.score-a.score);B.sort((a,b)=>b.score-a.score);T.sort((a,b)=>b.score-a.score);G.sort((a,b)=>b.score-a.score);
    const words=lc(q).split(/\s+/).filter(w=>w.length>2);
    const P=words.length?ALL.filter(p=>words.every(w=>lc(p.name+" "+p.type.name+" "+p.cat.name+" "+p.desc).includes(w))):[];
    return {ss,fl,sa,br,bt,gs,S,F,A,B,T,G,P,std,mode};
  });
}

// ---------- results tables ----------
function ssResults(d,list,q,max){
  if(!list.length)return "";const shown=list.slice(0,max);
  return `<div class="rgroup"><h2>Chassis system <span>${list.length.toLocaleString("en-US")} ${list.length===1?"part":"parts"}</span></h2>
  <div class="ftable-wrap"><table class="ftable ss"><thead><tr><th>Stravik no.</th><th>Part</th><th>Fits</th><th>OE numbers</th><th><span class="sr">Cart</span></th></tr></thead><tbody>${shown.map(x=>ssrow(d,x.i,q,-1)).join("")}</tbody></table></div>
  ${list.length>max?`<p class="rmore"><a class="btn line" href="#/steering?q=${encodeURIComponent(q)}">See all ${list.length.toLocaleString("en-US")} in the steering &amp; suspension catalogue</a></p>`:""}</div>`;
}
function flResults(d,list,q,max,v){
  if(!list.length)return "";const shown=list.slice(0,max);
  return `<div class="rgroup"><h2>Filters <span>${list.length} ${list.length===1?"filter":"filters"}</span></h2>
  <div class="ftable-wrap"><table class="ftable"><thead><tr><th>Stravik no.</th><th>Filter</th><th>Fits</th><th>OE / ref. numbers</th><th><span class="sr">Cart</span></th></tr></thead><tbody>${shown.map(x=>frow(d,x.i,q,v)).join("")}</tbody></table></div>
  ${list.length>max?`<p class="rmore"><a class="btn line" href="/filters/?q=${encodeURIComponent(q)}">See all ${list.length} in the filter catalogue</a></p>`:""}</div>`;
}
// standard catalogue ranges (assets/stdcat.js): ignition coils, bulbs, horns, wiper blades, water pumps, alternators, starters, spark plugs, clutch kits
function loadStd(){
  if(!window.StdCat)return Promise.resolve([]);
  return Promise.all([dready()].concat(Object.keys(StdCat.cats).map(id=>StdCat.load(id).then(d=>({id,c:StdCat.cats[id],d})).catch(()=>null))))
    .then(a=>a.slice(1).filter(Boolean).map(r=>StdCat.view?{id:r.id,c:r.c,d:StdCat.view(r.d)}:r));
}
function stdResults(r,q,max,veh){
  const {id,c,list}=r;if(!list.length)return "";const shown=list.slice(0,max),cq=fclean(q);
  // priced-only: one button for each condition (new, reman) that has a price; otherwise the one button as before
  const btn=(i,k)=>{const item=StdCat.cartItem(i,c,k),on=Cart.has(item.key),lab=k&&i.k==="NR"?(k==="R"?"Reman":"New"):"";
    return `<button type="button" class="fadd inline" data-cart-key="${esc(item.key)}"${lab?` data-cart-label="${lab}"`:""} data-item="${esc(JSON.stringify(item))}" data-on="${on}" aria-label="${on?"Remove":"Add"} ${esc(item.key)} ${on?"from":"to"} cart">${on?"✓ "+(lab?lab+" in cart":"In cart"):"Add "+(lab?lab.toLowerCase()+" ":"")+"to cart"}</button>`;};
  const row=x=>{const i=x.i;
    const nums=i.oe.concat(i.xr),hit=cq.length>=3?nums.filter(n=>fclean(n).includes(cq)):[],ord=hit.concat(nums.filter(n=>!hit.includes(n))),sh=ord.slice(0,3);
    const sl=c.specLine?c.specLine(i.s):"",fits=[StdCat.makesText(i),i.yrs].filter(Boolean).join(" · ");
    return `<tr data-href="${partUrl(i.pn)}"><td class="fpn"><a href="${partUrl(i.pn)}">${esc(i.pn)}</a>${StdCat.condTags?StdCat.condTags(i):""}</td>`+
      `<td class="fty"><b>${esc(StdCat.title1(i,c))}</b>${sl?`<span>${esc(sl)}</span>`:""}</td>`+
      `<td class="fveh">${c.vehicles===false?"":esc(fits)}</td>`+
      `<td class="fnum">${sh.length?sh.map(n=>hit.includes(n)?`<mark>${esc(n)}</mark>`:esc(n)).join(", ")+(ord.length>3?` +${ord.length-3} more`:""):""}</td>`+
      `<td class="fact">${pfilt()?StdCat.conds(i).map(k=>btn(i,k)).join(" "):btn(i)}</td></tr>`;};
  const more=veh?`#/${id}?mk=${encodeURIComponent(veh)}`:`#/${id}?q=${encodeURIComponent(q)}`;
  return `<div class="rgroup"><h2>${esc(c.title)} <span>${list.length.toLocaleString("en-US")} ${list.length===1?c.one:c.many}</span></h2>
  <div class="ftable-wrap"><table class="ftable"><thead><tr><th>Stravik no.</th><th>Part</th><th>Fits</th><th>OE / ref. numbers</th><th><span class="sr">Cart</span></th></tr></thead><tbody>${shown.map(row).join("")}</tbody></table></div>
  ${list.length>max?`<p class="rmore"><a class="btn line" href="${more}">See all ${list.length.toLocaleString("en-US")} in the ${esc(c.title.toLowerCase())} catalogue</a></p>`:""}</div>`;
}
const cantFind=(q,veh)=>`<aside class="cantfind"><div><h3>Can't find your part?</h3><p>Send us the vehicle, the OE number or a photo reference and we'll check it for you. Every request also tells us which parts to add to the range.</p></div><a class="btn gold" href="#/request${q||veh?"?"+new URLSearchParams(Object.assign(q?{q}:{},veh?{veh}:{})).toString():""}">Request a part</a></aside>`;

// ---------- search panel (home and Find a part) ----------
function searchPanel(id,params){
  const by=params&&params.get("by")==="vehicle"?"vehicle":"number";
  return `<div class="spanel" data-spanel>
    <div class="stabs" role="tablist"><button type="button" role="tab" data-tab="number" aria-selected="${by==="number"}">Part or OE number</button><button type="button" role="tab" data-tab="vehicle" aria-selected="${by==="vehicle"}">Vehicle</button></div>
    <form class="sp-num" role="search" ${by==="vehicle"?"hidden":""}><label class="sr" for="${id}-q">Stravik, OE or competitor number, or vehicle</label>
      <div class="field"><input id="${id}-q" type="search" autocomplete="off" placeholder="Stravik, OE or competitor number, or vehicle" value="${esc((params&&params.get("q"))||"")}"><button type="submit">Search</button></div>
      <small>For example <a href="#/find?q=45046-09090">45046-09090</a>, <a href="#/find?q=CET-103">CET-103</a>, <a href="#/find?q=17801-0L040">17801-0L040</a> or <a href="#/find?q=hilux%20tie%20rod">Hilux tie rod</a></small></form>
    <form class="sp-veh" ${by==="vehicle"?"":"hidden"}>
      <div class="vgrid"><div><label for="${id}-mk">Make</label><select id="${id}-mk"><option value="">Loading makes…</option></select></div>
      <div><label for="${id}-mo">Model</label><input id="${id}-mo" list="${id}-mol" autocomplete="off" placeholder="e.g. Hilux"><datalist id="${id}-mol"></datalist></div>
      <div><label for="${id}-yr">Year</label><select id="${id}-yr"><option value="">Any year</option>${YEARS.map(y=>`<option>${y}</option>`).join("")}</select></div>
      <div class="vgo"><button class="btn gold" type="submit">Find parts</button></div></div></form>
  </div>`;
}
function wireSearchPanel(root,params){
  const num=root.querySelector(".sp-num"),veh=root.querySelector(".sp-veh");
  const tabs=[...root.querySelectorAll("[data-tab]")];let loaded=false;
  const loadMakes=()=>{if(loaded)return;loaded=true;vehicleIndex().then(ix=>{
    const mk=veh.querySelector("select"),want=params&&params.get("mk");
    mk.innerHTML=`<option value="">Choose a make</option>`+ix.makes.map(m=>`<option${want&&lc(want)===lc(m.label)?" selected":""}>${esc(m.label)}</option>`).join("");
    const fill=()=>{const m=ix.makes.find(x=>x.label===mk.value);veh.querySelector("datalist").innerHTML=m?[...m.models].sort().slice(0,400).map(x=>`<option value="${esc(x)}">`).join(""):"";};
    mk.addEventListener("change",()=>{veh.querySelector("input").value="";fill();});fill();
    if(params&&params.get("mo"))veh.querySelector("input").value=params.get("mo");
    if(params&&params.get("yr"))veh.querySelectorAll("select")[1].value=params.get("yr");
  }).catch(()=>{veh.querySelector("select").innerHTML=`<option value="">Couldn't load makes, refresh to try again</option>`;});};
  const show=t=>{tabs.forEach(b=>b.setAttribute("aria-selected",b.dataset.tab===t));num.hidden=t!=="number";veh.hidden=t!=="vehicle";if(t==="vehicle")loadMakes();};
  tabs.forEach(b=>b.addEventListener("click",()=>show(b.dataset.tab)));
  if(!veh.hidden)loadMakes();
  num.addEventListener("submit",e=>{e.preventDefault();const q=num.querySelector("input").value.trim();if(q)location.hash="#/find?q="+encodeURIComponent(q);else num.querySelector("input").focus();});
  veh.addEventListener("submit",e=>{e.preventDefault();const s=veh.querySelectorAll("select"),mk=s[0].value;if(!mk){s[0].focus();return;}
    const p=new URLSearchParams({by:"vehicle",mk});const mo=veh.querySelector("input").value.trim();if(mo)p.set("mo",mo);if(s[1].value)p.set("yr",s[1].value);location.hash="#/find?"+p.toString();});
}

// ---------- home ----------
const FAMILIES=[
  {id:"bat",name:"Batteries",icon:"battery",img:"/assets/img/batteries/card.webp",photo:1,href:"/batteries/",text:"SMF, EFB, AGM and heavy duty starter batteries for cars, bakkies, trucks, buses and tractors.",cat:"/batteries/catalogue/",catText:"Search the catalogue"},
  {id:"fl",name:"Filters",icon:"f_oil",img:"/assets/img/filters/card.webp",photo:1,href:"/range/filters/",text:"Air, oil, fuel and cabin filters for passenger cars, bakkies, trucks and equipment.",cat:"#/filters",catText:"Search the catalogue"},
  {id:"sp",name:"Spark plugs",icon:"spark",img:"/assets/img/spark-plugs/card.webp",photo:1,href:"/range/spark-plugs/",text:"Nickel copper, platinum and iridium spark plugs, each with its electrode gap and NGK and OE numbers.",cat:"#/spark-plugs",catText:"Search the catalogue"},
  {id:"braking",name:"Braking",icon:"disc",img:"/assets/img/braking/card.webp",photo:1,href:"#/brake-catalogue",text:"Brake pads, discs, shoes and commercial vehicle pads, each with its OE numbers, size and the vehicles it fits.",cat:"#/brakes",catText:"Search the catalogue"},
  {id:"ss",name:"Chassis system",icon:"ball",img:"/assets/img/steering-suspension/card.webp",photo:1,href:"#/steering-catalogue",text:"Ball joints, tie rod ends, rack ends, control arms, stabiliser links, bushes and mounts.",cat:"#/steering",catText:"Search the catalogue"},
  {id:"shock",name:"Shock absorbers",icon:"shock",img:"/assets/img/shock-absorbers/card.webp",photo:1,href:"#/shock-absorber-catalogue",text:"MacPherson struts, shock absorbers, strut cartridges and dampers, matched to OE fit.",cat:"#/shock-absorbers",catText:"Search the catalogue"}];
const famCard=f=>`<article class="fam${f.soon?" soon":""}">${f.soon?`<div class="fam-top">`:`<a class="fam-top" href="${f.href}">`}<div class="fam-pic${f.photo?" photo":""}">${f.img?`<img src="${f.img}" alt="${f.photo?"Stravik "+esc(f.name.toLowerCase()):"Stravik "+esc(f.name.toLowerCase())+" box"}" loading="lazy">`:`<span class="ic">${icon(f.icon)}</span>`}${f.soon?`<span class="fam-soon">Coming soon</span>`:""}</div><div class="fam-body"><h3>${esc(f.name)}</h3><p>${esc(f.text)}</p></div>${f.soon?`</div>`:`</a>`}<a class="fam-cat" href="${f.href}">${/-catalogue$/.test(f.href)?"Open the catalogue":"About the range"} →</a></article>`;
// "Shop by product family". An approved customer on a priced-only list (assets/dealer.js) gets a pointer to the Products
// page instead, which lists the ranges on their account. While a signed-in customer's prices are still on their way
// the section waits, so neither version shows first. Everyone else sees the six family cards.
const FAM_HEAD=`<div><div class="eyebrow-d">Products</div><h2>Shop by product family</h2><p>Choose a family to see its part types, or open a catalogue to search by part, OE or cross-reference number.</p></div><a class="btn line" href="#/products">All products</a>`;
const MINE_HEAD=`<div><h2>Your product ranges</h2><p>See the ranges and prices available on your account.</p></div><a class="btn gold" href="#/products">View your products</a>`;
const famState=()=>dpending()?"wait":pfilt()?"mine":"all";
const famGrid=st=>st==="wait"?`<p class="loading" style="grid-column:1/-1">Loading…</p>`:st==="mine"?"":FAMILIES.map(famCard).join("");
let famsNow="";
function famPaint(){
  const h=app.querySelector(".head[data-famhead]"),g=app.querySelector(".fams[data-fams]"),st=famState();
  if(!h||!g||st===famsNow)return;
  const mineWas=famsNow==="mine";famsNow=st;
  h.style.visibility=st==="wait"?"hidden":"";
  if(st==="mine")h.innerHTML=MINE_HEAD;else if(mineWas)h.innerHTML=FAM_HEAD;
  h.style.marginBottom=st==="mine"?"0":"";
  g.innerHTML=famGrid(st);g.style.display=st==="mine"?"none":"";
  if(st==="all")document.dispatchEvent(new Event("stravik-fams"));
}
document.addEventListener("stravik-ranges",famPaint);
// Season's greeting: banner under the film, and a small link to it in the header on wide screens. Off by itself after SEASON_END.
const SEASON_END=Date.parse("2027-01-11T00:00:00+04:00");
const seasonBanner=()=>Date.now()>=SEASON_END?"":`<section class="season" id="season" aria-label="Season's greetings">
    <img src="/assets/img/season-2026-1200.webp" srcset="/assets/img/season-2026-1200.webp 1200w, /assets/img/season-2026-2400.webp 2400w" sizes="(max-width: 900px) 100vw, 1200px" width="2400" height="1000" alt="Zenter Parts. Merry Christmas and a Happy New Year. Thank you for your trust in 2026. Beyond Limits, Beyond Borders.">
  </section>`;
function seasonChip(){
  const bn=app.querySelector(".season"),bar=document.querySelector("header.site .wrap"),nav=bar&&bar.querySelector("nav.main");
  if(!bn||!nav||bar.querySelector(".season-chip"))return;
  const b=document.createElement("button");b.type="button";b.className="season-chip";
  b.innerHTML='<img src="/assets/img/season-2026-tree.webp" width="38" height="38" alt=""><span>Merry Christmas and a Happy New Year</span>';
  b.addEventListener("click",()=>{const t=app.querySelector(".season");if(t)t.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"});});
  nav.before(b);
}
function home(){
  const st=famsNow=famState();
  app.innerHTML=`
  <section class="hfilm" aria-label="Stravik film">
    <video class="hvideo" muted loop playsinline preload="none" poster="/assets/stravik-film-poster.webp"><source src="/assets/stravik-film-720.mp4" type="video/mp4" media="(max-width: 900px)"><source src="/assets/stravik-film.mp4" type="video/mp4"></video>
    <button type="button" class="hfplay" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg><span>Play film</span></button>
    <button type="button" class="hfsound" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/><path class="on" d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/><path class="off" d="m22 9-6 6M16 9l6 6"/></svg><span>Sound on</span></button>
  </section>
  ${seasonBanner()}
  <section class="hero hcopy">
    <div class="wrap"><div class="copy">
      <h1><span>Stop sure.</span><span>Steer true.</span><span>Ride steady.</span></h1>
      <p class="lede">Precision-engineered brakes, steering, suspension and filters of OE equivalent quality, for workshops, distributors and retailers.</p>
      <div class="actions"><a class="btn gold" href="#/products">Browse products</a><a class="btn line" href="#/contact">Contact us</a></div>
    </div></div>
  </section>

  <section class="block intro"><div class="wrap intro-grid">
    <div class="intro-txt">
      <div class="eyebrow-d">The Stravik range</div>
      <h2>One trusted source for automotive parts</h2>
      <p>Stravik parts are OE equivalent, made in IATF and ISO certified factories. The range offers extensive vehicle coverage, and we supply workshops, distributors and retailers in over 60 countries at competitive value.</p>
      <ul class="checks"><li>OE equivalent, matched to OE fit</li><li>IATF and ISO certified manufacturing</li><li>Online catalogues searchable by OE or cross-reference number</li></ul>
    </div>
    <figure class="intro-pic otr"><img src="/assets/img/home-parts.webp" width="1376" height="768" loading="lazy" alt="Stravik parts: alternator, starter motor, water pump, brake disc and pads, shock absorber, gas springs, ignition coil, horn, oil filter, stabiliser link and wiper blade"><figcaption aria-hidden="true">Own<br>the road.</figcaption></figure>
  </div></section>

  <section class="block paper"><div class="wrap">
    <div class="head" data-famhead${st==="wait"?' style="visibility:hidden"':st==="mine"?' style="margin-bottom:0"':""}>${st==="mine"?MINE_HEAD:FAM_HEAD}</div>
    <div class="fams fams5" data-fams${st==="mine"?' style="display:none"':""}>${famGrid(st)}</div>
  </div></section>`;
  seasonChip();
  const hv=app.querySelector(".hvideo");
  if(hv){const still=matchMedia("(prefers-reduced-motion: reduce)").matches,cn=navigator.connection,save=!!(cn&&cn.saveData),slow=!!(cn&&/(^|-)(2g|3g)$/.test(cn.effectiveType||"")),phone=matchMedia("(max-width: 900px)").matches;
    const sb=app.querySelector(".hfsound"),pb=app.querySelector(".hfplay");
    // phones, slow connections and data saver: the still image and a Play button; the film downloads only when tapped
    if(still||save||slow||phone){if(sb)sb.hidden=true;if(pb){pb.hidden=false;pb.addEventListener("click",()=>{pb.hidden=true;if(sb){sb.hidden=false;sb.setAttribute("aria-pressed","true");sb.querySelector("span").textContent="Sound off";}hv.muted=false;hv.preload="auto";hv.play().catch(()=>{hv.muted=true;if(sb){sb.setAttribute("aria-pressed","false");sb.querySelector("span").textContent="Sound on";}hv.play().catch(()=>{});});});}}
    else{hv.preload="auto";hv.play().catch(()=>{});}
    if(sb)sb.addEventListener("click",()=>{hv.muted=!hv.muted;if(!hv.muted&&hv.paused)hv.play().catch(()=>{});sb.setAttribute("aria-pressed",String(!hv.muted));sb.querySelector("span").textContent=hv.muted?"Sound on":"Sound off";});}
}

// ---------- Find a part ----------
function findPage(params){
  const q=(params.get("q")||"").trim(),byVeh=params.get("by")==="vehicle"&&params.get("mk");
  document.title="Find a part | Stravik";
  app.innerHTML=`<div class="pagehead findhead"><div class="wrap"><div class="crumbs"><a href="#/">Home</a><span>/</span><span>Find a part</span></div>
    <h1>Find a part</h1><p>Search by Stravik number, OE or competitor number, or by vehicle.</p>
    ${searchPanel("f",params)}</div></div>
  <div class="wrap results" id="results">${q||byVeh?`<p class="loading">Searching…</p>`:`<div class="fhelp">
    <div><h3>By number</h3><p>Type the number on the old part, the OE number from the vehicle maker, or a competitor's number. Spaces and dashes don't matter.</p></div>
    <div><h3>By vehicle</h3><p>Pick the make, then type the model. Add the year to narrow it down.</p></div>
    <div><h3>By description</h3><p>Words work too, such as <a href="#/find?q=tie%20rod%20end%20hilux">tie rod end Hilux</a> or <a href="#/find?q=cabin%20filter%20corolla">cabin filter Corolla</a>.</p></div></div>${cantFind("","")}`}</div>`;
  wireSearchPanel(app.querySelector("[data-spanel]"),params);
  const box=app.querySelector("#results");
  const fail=err=>{box.innerHTML=`<div class="noresults"><p>The catalogue didn't load (${esc(err.message)}). Refresh the page to try again.</p></div>`;};
  if(byVeh){
    const mk=params.get("mk"),mo=params.get("mo")||"",yr=params.get("yr")||"";const label=[mk,mo,yr].filter(Boolean).join(" ");
    document.title=`${label} parts | Stravik`;
    vehicleIndex().then(ix=>{const r=vehicleMatch(ix,mk,mo,yr),n=r.ss.length+r.fl.length+r.sa.length+r.br.length+r.bt.length+r.gs.length+r.std.reduce((k,x)=>k+x.list.length,0);
      const sv={mk:ix.sa.makes.findIndex(M=>mkHit(mk,M.label)),mo:"",yr:parseInt(yr,10)||0};
      const bv={mk:ix.br.makes.findIndex(M=>M.veh&&mkHit(mk,M.label)),mo:"",mq:lc(mo).replace(/\s+/g," ").trim(),yr:parseInt(yr,10)||0};
      box.innerHTML=`<p class="rsum"><b>${n.toLocaleString("en-US")}</b> ${n===1?"part fits":"parts fit"} <b>${esc(label)}</b></p>`+
        (n?brResults(ix.br,r.br.map(i=>({i})),"",100,bv)+batResults(ix.bt,r.bt.map(i=>({i})),"",100,{mk:ix.bt.makes.findIndex(M=>mkHit(mk,M.label)),mo:"",mq:bv.mq,yr:bv.yr,sg:""})+ssResults(ix.ss,r.ss.map(i=>({i})),"",100)+saResults(ix.sa,r.sa.map(i=>({i})),"",100,sv)+gsResults(ix.gs,r.gs.map(i=>({i})),"",100,{mk:ix.gs.makes.findIndex(M=>mkHit(mk,M.label)),mo:"",yr:parseInt(yr,10)||0})+flResults(ix.fl,r.fl.map(i=>({i})),"",100,{mk,m:bv.mq,y:bv.yr})+r.std.map(x=>stdResults(x,"",100,(x.d.mkList.find(M=>mkHit(mk,M))||""))).join(""):`<div class="noresults"><p>No parts listed for this vehicle yet. Check the spelling of the model, or try without the year.</p></div>`)+cantFind("",label);
    }).catch(fail);
    return;
  }
  if(!q)return;
  document.title=`${q} | Find a part | Stravik`;
  searchAll(q).then(r=>{const n=r.S.length+r.F.length+r.A.length+r.B.length+r.T.length+r.G.length+r.std.reduce((k,x)=>k+x.list.length,0);
    box.innerHTML=`<p class="rsum"><b>${n.toLocaleString("en-US")}</b> ${n===1?"part matches":"parts match"} <b>“${esc(q)}”</b>${r.mode==="number"?" by number":""}</p>`+
      brResults(r.br,r.B,q,50)+batResults(r.bt,r.T,q,50)+ssResults(r.ss,r.S,q,50)+saResults(r.sa,r.A,q,50)+gsResults(r.gs,r.G,q,50)+flResults(r.fl,r.F,q,50)+r.std.map(x=>stdResults(x,q,50)).join("")+
      (r.P.length?`<div class="rgroup"><h2>Product lines <span>${r.P.length}</span></h2><div class="grid">${r.P.slice(0,8).map(card).join("")}</div></div>`:"")+
      (!n&&!r.P.length?`<div class="noresults"><p>Nothing matches “${esc(q)}”. Check the number, try fewer words, or search by vehicle.</p></div>`:"")+cantFind(q,"");
  }).catch(fail);
}

// ---------- Can't find your part ----------
function requestPage(params){
  const F=[["rn","Your name","text",{required:true,auto:"name",err:"Enter your name."}],["rb","Business name","text",{auto:"organization"}],
    ["re","Email","email",{required:true,auto:"email",err:"Enter an email address like name@company.com."}],["rp","Phone","tel",{auto:"tel"}],
    ["rc","Country","text",{required:true,placeholder:COUNTRY_HINT,auto:"country-name",err:"Enter your country."}],["rt","I am a","select",{options:["Workshop","Parts store","Distributor","Fleet operator","Other"]}],
    ["rv","Vehicle (make, model, year, engine)","text",{required:true,placeholder:"e.g. Toyota Hilux 2016 2.5 D-4D",value:params.get("veh")||"",err:"Tell us the vehicle."}],
    ["rvin","VIN (chassis number)","text",{placeholder:"17 characters, if you have it"}],
    ["rpart","Part needed","text",{required:true,placeholder:"e.g. front lower ball joint, left",err:"Tell us which part you need."}],
    ["roe","OE or other part number","text",{value:params.get("q")||""}],["rq","Quantity","text",{placeholder:"e.g. 20 pcs"}],
    ["rm","Anything else","textarea",{full:true,placeholder:"Position, photos you can send, or where you've seen the part"}]];
  app.innerHTML=`<div class="pagehead"><div class="wrap"><div class="crumbs"><a href="#/">Home</a><span>/</span><a href="#/find">Find a part</a><span>/</span><span>Can't find your part?</span></div>
    <h1>Can't find your part?</h1><p>Tell us what you need. We'll check whether Stravik supplies it, and every request helps us decide which parts to add to the range.</p></div></div>
  <div class="wrap contact">${tradeForm(F,"Send request")}
    <aside class="details"><h3>What helps us find it</h3><ul class="checks"><li>The OE number from the old part or the parts book</li><li>The VIN, so we can confirm the exact model</li><li>The position: front or rear, left or right, upper or lower</li></ul></aside></div>`;
  wireTradeForm(app.querySelector("form"),F,d=>`Part request: ${d["Part needed"]} for ${d["Vehicle (make, model, year, engine)"]}`,`<b>Request sent.</b> Thanks. We'll check the part and reply to the email address you gave us.`);
}

// ---------- New to range (edit NEWS to add entries, newest first) ----------
const NEWS=[
  {cat:"Gas Springs",when:"2026",title:"Stravik gas springs",text:"Gas springs for boots, tailgates, bonnets and rear windows, searchable by Stravik, OE or cross-reference number, by vehicle, or by length, stroke and force.",href:"#/gas-spring-catalogue",cta:"Open the catalogue",img:"/assets/img/gas-springs-hero.svg"},
  {cat:"Batteries",when:"2026",title:"Stravik batteries",text:"SMF, EFB, AGM and heavy duty starter batteries, searchable by Stravik or SAB number, case, capacity or vehicle, with case drawings.",href:"/batteries/",cta:"About the range",img:"/assets/img/batteries/mock_gold.webp"},
  {cat:"Brakes",when:"2026",title:"Brake catalogue",text:"Brake pads, discs, shoes and commercial vehicle pads, each with its Stravik number, OE numbers, size and the vehicles it fits.",href:"#/brake-catalogue",cta:"Open the catalogue",img:"/assets/img/pads-comfort.webp"},
  {cat:"Steering & Suspension",when:"2026",title:"Chassis system catalogue",text:"Ball joints, tie rod ends, rack ends, control arms, stabiliser links, bushes and mounts, each with its OE cross-references and the vehicles it fits.",href:"#/steering-catalogue",cta:"Open the catalogue",img:"/assets/img/ss-box.webp",count:"ss"},
  {cat:"Filters",when:"2026",title:"Stravik filters",text:"Air, oil, fuel and cabin filters for passenger cars, bakkies, trucks and equipment, searchable by OE or cross-reference number.",href:"/range/filters/",cta:"About the range",icon:"f_oil",count:"fl"},
  {cat:"Brakes",when:"2026",title:"Brake pads in three compounds",text:"Ceramic, semi-metallic and low-metallic pads, each in its own colour-coded box, so the counter can match the pad to how the vehicle is driven.",href:"#/product/brake-pads",cta:"Compare compounds",img:"/assets/img/pads-heavy-duty.webp"}];
function newsCard(n){return `<article class="newsc"><a href="${n.href}"><div class="npic">${n.img?`<img src="${n.img}" alt="" loading="lazy">`:`<span class="ic">${icon(n.icon)}</span>`}</div><div class="nbody"><span class="nwhen">${esc(n.when)}</span><h3>${esc(n.title)}</h3><p>${esc(n.text)}</p><span class="ncta">${esc(n.cta)} →</span></div></a></article>`;}
function newPage(){
  // priced-only: the news of the catalogues this customer has parts in (the counts are loaded before this page opens)
  const news=NEWS.filter(x=>!x.cat||rangeHas(x.cat)),brkNew=ALL.filter(p=>p.isNew&&p.cat.id==="braking-system"&&rangeHas("Brakes"));
  app.innerHTML=`<div class="pagehead"><div class="wrap"><div class="crumbs"><a href="#/">Home</a><span>/</span><span>New to range</span></div>
    <h1>New to range</h1><p>The latest additions to the Stravik range. Come back to see what's been added, or ask us about a part you need.</p></div></div>
  <section class="block"><div class="wrap"><div class="news all">${news.length?news.map(newsCard).join(""):`<p class="loading">Nothing new in your catalogues right now.</p>`}</div></div></section>
  ${brkNew.length?`<section class="block paper"><div class="wrap"><div class="head"><div><h2>New braking lines</h2><p>${brkNew.length} part lines added to the braking range.</p></div></div><div class="grid">${brkNew.map(card).join("")}</div></div></section>`:""}
  <section class="block"><div class="wrap">${cantFind("","")}</div></section>`;
}

// ---------- Where to buy ----------
const MARKETS=[["Over 60 countries","Stravik is available for supply in over 60 countries. Ask us about yours."],["Workshops and parts stores","Buy Stravik through a local stockist. Tell us where you are and we'll put you in touch."],["Distributors","Stock Stravik in your market. Tell us about your business and the markets you cover."]];
function wherePage(params){
  const dist=params.get("t")==="distributor";
  const F=[["wt","I want to","select",{options:["Find a Stravik stockist","Become a Stravik distributor"],value:dist?"Become a Stravik distributor":"Find a Stravik stockist",full:true}],
    ["wn","Your name","text",{required:true,auto:"name",err:"Enter your name."}],["wb","Business name","text",{auto:"organization"}],
    ["we","Email","email",{required:true,auto:"email",err:"Enter an email address like name@company.com."}],["wp","Phone","tel",{auto:"tel"}],
    ["wc","Country","text",{required:true,placeholder:COUNTRY_HINT,auto:"country-name",err:"Enter your country."}],["wcity","City","text",{}],
    ["wbt","Business type","select",{options:["Workshop","Parts store","Distributor or wholesaler","Fleet operator","Other"]}],
    ["wr","Product families of interest","text",{placeholder:"e.g. steering & suspension, filters"}],
    ["wm","Message","textarea",{full:true,placeholder:"Markets you cover, current brands, expected volumes"}]];
  app.innerHTML=`<div class="pagehead"><div class="wrap"><div class="crumbs"><a href="#/">Home</a><span>/</span><span>Where to buy</span></div>
    <h1>Where to buy</h1><p>Stravik is sold through the trade: distributors, parts stores and workshops. Tell us where you are and we'll put you in touch with a stockist, or apply to distribute Stravik in your market.</p></div></div>
  <section class="block"><div class="wrap"><div class="markets">${MARKETS.map(m=>`<div><h3>${m[0]}</h3><p>${m[1]}</p></div>`).join("")}</div></div></section>
  <section class="block paper" id="wform"><div class="wrap"><div class="head"><div><h2>${dist?"Become a Stravik distributor":"Find a stockist or become a distributor"}</h2><p>We reply by email with the stockist nearest you, or with the next steps for distributors.</p></div></div>
    <div class="contact">${tradeForm(F,"Send")}<aside class="details"><h3>Distributors</h3><ul class="checks"><li>One supplier for brakes, steering, suspension, shock absorbers and filters</li><li>Online catalogues your counter staff can search by OE number</li><li>Extensive vehicle coverage</li></ul></aside></div></div></section>`;
  wireTradeForm(app.querySelector("form"),F,d=>`${d["I want to"]}: ${d["Business name"]||d["Your name"]}, ${d["Country"]}`,`<b>Message sent.</b> Thanks. We'll reply to the email address you gave us.`);
  if(dist)setTimeout(()=>{const el=document.getElementById("wform");if(el)el.scrollIntoView();},50);
}

const BRAND_VALUES=`<section class="bv" aria-labelledby="bvh"><div class="wrap">
    <h2 id="bvh">Our brand values</h2>
    <p class="lede">Seven values, one name. Every letter of STRAVIK represents the standards we stand by.</p>
    <ol class="acro">
      <li><span class="l" aria-hidden="true">S</span><b>Service</b><span class="d">Responsive support, dependable supply, and partnerships that go further.</span></li>
      <li><span class="l" aria-hidden="true">T</span><b>Trust</b><span class="d">Honest commitments, consistent standards, and confidence in every part.</span></li>
      <li><span class="l" aria-hidden="true">R</span><b>Reliability</b><span class="d">Consistent quality from one order to the next.</span></li>
      <li><span class="l" aria-hidden="true">A</span><b>Availability</b><span class="d">A wide range, ready to supply to customers in over 60 countries.</span></li>
      <li><span class="l" aria-hidden="true">V</span><b>Value</b><span class="d">Competitive pricing without cutting corners on quality.</span></li>
      <li><span class="l" aria-hidden="true">I</span><b>Innovation</b><span class="d">Evolving products and smarter solutions for tomorrow's automotive needs.</span></li>
      <li><span class="l" aria-hidden="true">K</span><b>Knowledge</b><span class="d">Automotive expertise that delivers accurate fitment and the right solution.</span></li>
    </ol>
    <p class="promise"><span>The Right Parts.</span><span>The Right Value.</span><span>Every Time.</span></p>
  </div></section>`;
function about(){
  app.innerHTML=`
  <div class="pagehead"><div class="wrap"><div class="crumbs"><a href="#/">Home</a><span>/</span><span>About us</span></div><h1>About Stravik</h1></div></div>
  <section class="block"><div class="wrap exp-grid">
    <div class="exp-big brandpanel"><img src="/assets/stravik-logo-reversed.webp" width="720" height="300" alt="Stravik"><span class="unit">Own the road.</span></div>
    <div class="exp-txt"><h2>Why Stravik</h2>
      <ul class="checks"><li>Quality-first approach, with OE equivalent parts</li><li>IATF and ISO certified manufacturing</li><li>Extensive vehicle coverage</li><li>Available for supply in over 60 countries</li></ul>
      <div class="actions"><a class="btn ink" href="#/products">Browse products</a><a class="btn line" href="#/contact">Contact us</a></div></div>
  </div></section>
  <section class="block"><div class="wrap about-lead">
    <div class="txt">
      <p class="first">Stravik is built on three decades of expertise supplying quality automotive parts to customers in over 60 countries.</p>
      <p>Every part is OE equivalent, and our manufacturing is IATF and ISO certified, so you can fit our parts with confidence.</p>
      <p>Our key selling points are built on a commitment to quality, reliability, and competitive value. We work with reputable manufacturers worldwide, leveraging advanced manufacturing technologies, strict quality control processes, and proven industry expertise to deliver dependable automotive aftermarket products. By combining consistent product quality, reliable performance, competitive pricing, and efficient supply capabilities, we aim to meet diverse market requirements and provide lasting value to our customers.</p>
    </div>
    <div class="pics" aria-hidden="true"><img class="p1" src="/assets/img/ss-box.webp" alt=""><img class="p2" src="${PADS[2].img}" alt=""></div>
  </div></section>
  <section class="block paper"><div class="wrap mv">
    <div><h2>Our mission</h2><p>To deliver reliable, high-quality automotive aftermarket solutions that keep vehicles moving and businesses growing. At STRAVIK, we are committed to providing dependable products, competitive value, accurate vehicle compatibility, and responsive customer service. Through continuous improvement and a customer-first approach, we strive to build lasting partnerships with distributors, retailers, workshops, and automotive professionals worldwide.</p></div>
    <div><h2>Our vision</h2><p>To become a trusted and recognized name in the global automotive aftermarket, known for quality, reliability, innovation, and exceptional value. STRAVIK aspires to set higher standards in automotive replacement parts by continuously expanding its product range, strengthening global partnerships, and delivering solutions that meet the evolving needs of the automotive industry worldwide.</p></div>
  </div></section>
  ${BRAND_VALUES}
  <section class="block paper"><div class="wrap">
    <div class="values three">
      <div><h3>What we offer</h3><p>Our range offers extensive vehicle coverage, giving workshops, distributors and retailers one reliable source for the parts they need.</p></div>
      <div><h3>Serving markets worldwide</h3><p>We supply customers across a wide range of markets in over 60 countries. Whatever the region, we understand the vehicles on its roads and the parts its customers need, so you get a range that fits your market.</p></div>
      <div><h3>Find your part fast</h3><p>Our online catalogue lets you search the full range by OE number or cross-reference number. Enter the number you have and see the matching Stravik part, with its position and the vehicles it fits.</p>
        <p class="links"><a href="#/brakes">Brake catalogue</a><a href="/batteries/catalogue/">Battery catalogue</a><a href="#/gas-springs">Gas spring catalogue</a><a href="#/steering">Chassis system catalogue</a><a href="/filters/">Filter catalogue</a></p></div>
    </div>
  </div></section>
  <section class="block paper"><div class="wrap">
    <div class="head"><div><h2>Questions about a part?</h2><p>Send us the vehicle and the part you need.</p></div><div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn gold" href="#/products">See our products</a><a class="btn line" href="#/contact">Contact us</a></div></div>
  </div></section>`;
}

const TABCAT={"braking-system":"Brakes","steering-suspension":"Steering & Suspension","shock-absorbers":"Shock Absorbers","filters":"Filters","gas-springs":"Gas Springs","batteries":"Batteries"};
const prodTabs=cur=>[["","All products"],["filters","Filters"],["batteries","Batteries"],["braking-system","Braking System"],["steering-suspension","Chassis System"],["shock-absorbers","Shock Absorbers"],["gas-springs","Gas Springs"]].filter(t=>!t[0]||rangeHas(TABCAT[t[0]])).map(t=>`<a role="listitem" href="#/products${t[0]?"/"+t[0]:""}" aria-current="${(cur||"")===t[0]}">${t[1]}</a>`).join("");
function filtersOverview(){
  app.innerHTML=`<div class="pagehead"><div class="wrap">
    <div class="crumbs"><a href="#/">Home</a><span>/</span><a href="#/products">Our products</a><span>/</span><span>Filters</span></div>
    <h1>Filters</h1><p>Air, oil, fuel and cabin filters under the Stravik name, for passenger cars, bakkies, trucks and equipment.</p>
    <div class="tabs" role="list">${prodTabs("filters")}</div></div></div>
  <section class="fband"><div class="wrap">
    <div><div class="kicker">Catalogue</div><h2>Filter catalogue</h2><p id="fov-lede">Every Stravik filter with its OE numbers, cross-references and vehicles. Search by number, or browse by vehicle make.</p>
      <div style="margin-top:22px"><a class="btn gold" href="/filters/">Open the catalogue</a></div></div>
    <form id="fovq" role="search"><label for="fovi">Search the catalogue</label><div class="field"><input id="fovi" type="search" autocomplete="off" placeholder="OE or cross-reference number, or vehicle"><button type="submit">Search</button></div><small>For example 17801-0L040, Z212 or Hilux</small></form>
  </div></section>
  <section class="block"><div class="wrap"><div class="group" style="margin-bottom:0"><h2>Filter types<span id="fov-n"></span></h2><div class="grid" id="fov-grid"><p class="loading">Loading filter types…</p></div></div></div></section>`;
  app.querySelector("#fovq").addEventListener("submit",e=>{e.preventDefault();const q=app.querySelector("#fovi").value.trim();location.hash="#/filters"+(q?"?q="+encodeURIComponent(q):"");});
  loadFilters().then(d=>{
    if(pfilt()&&!d.items.length){app.querySelector("#fov-grid").innerHTML=notMine("Filters");return;}
    app.querySelector("#fov-n").textContent=`${d.items.length} Stravik part numbers`;
    app.querySelector("#fov-grid").innerHTML=d.types.filter(t=>!pfilt()||FCOUNT(d,t[0])).map(t=>{const n=FCOUNT(d,t[0]);return `<a class="card" href="#/filters/${t[1]}"><span class="ic">${icon(FICON[t[0]])}</span><h3>${esc(t[2])}</h3><p>View in the catalogue</p></a>`;}).join("");
  }).catch(err=>{app.querySelector("#fov-grid").innerHTML=`<div class="noresults"><p>The filter list didn't load (${esc(err.message)}). Refresh the page to try again.</p></div>`;});
}
function productsHome(){
  const B=CATALOG.find(c=>c.id==="braking-system"),S=CATALOG.find(c=>c.id==="shock-absorbers");
  const lines=c=>c.types.reduce((n,t)=>n+t.subs.length,0);
  const pc=(img,ic,name,txt,meta,links,photo,cls)=>`<article class="pcat${cls?" "+cls:""}"><div class="pic${photo?" photo":""}">${img?`<img src="${img}" alt="Stravik ${esc(name)}${photo?"":" packaging"}" loading="lazy">`:`<span class="pic-ic">${icon(ic)}</span>`}</div>
    <div class="body"><h3>${name}</h3><p>${txt}</p>${meta[1]?`<small class="meta">${meta[1]}</small>`:""}<div class="plinks">${links}</div></div></article>`;
  // one card per catalogue: [catalogue (stravik_categories), card(text under the description)]
  // in page order. On wide screens the rows are 4, 4, 4, 3 (the last row centred: pcat-row2 starts it) - see .pcats-all in site.css
  const RANGES=[
    ["Filters",m=>pc("/assets/img/filters/card.webp","f_oil","Filters","Air, oil, fuel and cabin filters for passenger cars, bakkies, trucks and equipment.",["",m],`<a class="btn gold" href="/range/filters/">About the range</a>`,1)],
    ["Spark Plugs",m=>pc("/assets/img/spark-plugs/card.webp","spark","Spark Plugs","Nickel copper, platinum and iridium spark plugs, each with its plug type, electrode gap, NGK and OE numbers and the vehicles it fits.",["",m],`<a class="btn gold" href="/range/spark-plugs/">About the range</a>`,1)],
    ["Batteries",m=>pc("/assets/img/batteries/card.webp","battery","Batteries","SMF, EFB, AGM and heavy duty starter batteries, each with its SAB number, case, capacity and the vehicles it fits.",["",m],`<a class="btn gold" href="#/products/batteries">About the range</a>`,1)],
    ["Clutch Kits",m=>pc("/assets/img/clutch-kits/card.webp","kit","Clutch Kits","Clutch kits and clutch discs for cars, bakkies and light commercials, each with its kit type, OD, splines, OE and cross-reference numbers.",["",m],`<a class="btn gold" href="/range/clutch-kits/">About the range</a>`,1)],
    ["Brakes",m=>pc("/assets/img/braking/card.webp","disc","Braking Systems","Brake pads, discs, shoes and commercial vehicle pads, each with its Stravik number, OE numbers, size and the vehicles it fits.",["",m],`<a class="btn gold" href="#/brake-catalogue">Open the catalogue</a>`,1,"pcat-row2")],
    ["Steering & Suspension",m=>pc("/assets/img/steering-suspension/card.webp","ball","Steering and Suspension","Ball joints, tie rod ends, rack ends, control arms, stabiliser links, bushes and mounts, each with its OE numbers.",["",m],`<a class="btn gold" href="#/steering-catalogue">Open the catalogue</a>`,1)],
    ["Shock Absorbers",m=>pc(S.img,"shock","Shock Absorbers","MacPherson struts, shock absorbers, strut cartridges and dampers, each with its OE numbers and vehicle applications.",["",m],`<a class="btn gold" href="#/shock-absorber-catalogue">Open the catalogue</a>`,1)],
    ["Alternators",m=>pc("/assets/img/alternators/card.webp","alternator","Alternators","Alternators and alternator parts (bearings, brushes, pulleys, regulators, rotors, stators), with vehicle fitment and OE numbers.",["",m],`<a class="btn gold" href="/range/alternators/">About the range</a>`,1)],
    ["Starters",m=>pc("/assets/img/starters/card.webp","starter","Starter Motors","12 V and 24 V starter motors for cars, pickups and light commercials, with vehicle fitment and OE numbers.",["",m],`<a class="btn gold" href="/range/starters/">About the range</a>`,1)],
    ["Ignition Coils",m=>pc("/assets/img/ignition-coils/card.webp","bolt","Ignition Coils","Ignition coils, coil packs and pencil coils for cars, bakkies and motorcycles, each with its connector, OE numbers and vehicles.",["",m],`<a class="btn gold" href="/range/ignition-coils/">About the range</a>`,1)],
    ["Water Pumps",m=>pc("/assets/img/water-pumps/card.webp","pump","Water Pumps","Mechanical and electric water pumps, with vehicle fitment by make, model, year and engine, and their OE and cross-reference numbers.",["",m],`<a class="btn gold" href="/range/water-pumps/">About the range</a>`,1)],
    ["Horns",m=>pc("/assets/img/horns/card.webp","horn","Horns","Disc and trumpet horns for 12 V and 24 V, single or as high and low tone sets, with their Bosch, Fiamm and Hella numbers.",["",m],`<a class="btn gold" href="/range/horns/">About the range</a>`,1)],
    ["Bulbs",m=>pc("/assets/img/bulbs/card.webp","bulb","Bulbs","Halogen, miniature, LED and HID xenon bulbs, each with its bulb type, base, voltage and wattage.",["",m],`<a class="btn gold" href="/range/bulbs/">About the range</a>`,1)],
    ["Gas Springs",m=>pc("/assets/img/gas-springs/card.webp","sa_gas","Gas Springs","Gas springs for boots, tailgates, bonnets and rear windows, each with its length, stroke, force, OE numbers and vehicles.",["",m],`<a class="btn gold" href="#/gas-spring-catalogue">Open the catalogue</a>`,1)],
    ["Wiper Blades",m=>pc("/assets/img/wiper-blades/card.webp","wiper","Wiper Blades","Conventional, flat, hybrid, rear and truck and bus wiper blades from 10\" to 40\", with their OE and Bosch, Denso and Valeo numbers.",["",m],`<a class="btn gold" href="/range/wiper-blades/">About the range</a>`,1)]];
  const ORD=["Filters","Spark Plugs","Batteries","Clutch Kits","Starters","Alternators","Horns","Bulbs","Ignition Coils","Gas Springs","Water Pumps","Wiper Blades","Steering & Suspension","Brakes","Shock Absorbers"],oi=n=>{const i=ORD.indexOf(n);return i<0?99:i;};
  RANGES.sort((a,b)=>oi(a[0])-oi(b[0])).forEach((r,i)=>{const f=r[1];r[1]=m=>{const h=f(m).replace(" pcat-row2","");return i===12?h.replace('class="pcat','class="pcat pcat-row2'):h;};});
  // priced-only: the customer's catalogues that have parts for them, each with its number of parts
  const mine=RANGES.filter(r=>rangeHas(r[0])),cnt=c=>pfilt()&&rcReady()&&RCN()[c]!=null?RCN()[c].toLocaleString("en-US")+(RCN()[c]===1?" part":" parts")+" on your price list":"";
  app.innerHTML=`
  <section class="hero prange" aria-labelledby="prange-h">
    <video class="pvideo" muted loop playsinline preload="metadata" poster="/assets/products-hero-poster.webp" aria-hidden="true"><source src="/assets/products-hero.webm" type="video/webm"><source src="/assets/products-hero.mp4" type="video/mp4"></video>
    <div class="wrap"><div class="copy">
      <h1 id="prange-h">Our products</h1>
      <p class="sub">One source for every system</p>
      <div class="actions"><a class="btn gold" href="#/find">Find a part</a><a class="btn line" href="#/request">Request a part</a></div>
    </div></div>
  </section>
  <section class="block"><div class="wrap">
    <h2 class="sr">Product ranges</h2>
    <div class="pcats${mine.length===RANGES.length?" pcats-all":""}">${mine.length?mine.map(r=>r[1](cnt(r[0]))).join(""):`<p class="loading">There are no parts on your price list yet. Please contact us.</p>`}
    </div>
  </div></section>

  <section class="block paper"><div class="wrap">
    <div class="head" style="margin-bottom:0"><div><h2>Can't find your part?</h2><p>Send us the vehicle and the OE number. We'll check it, and every request helps us decide what to add to the range.</p></div><div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn gold" href="#/request">Request a part</a><a class="btn line" href="#/find">Find a part</a></div></div>
  </div></section>`;
  const pv=app.querySelector(".pvideo");
  if(pv){const still=matchMedia("(prefers-reduced-motion: reduce)").matches,save=navigator.connection&&navigator.connection.saveData;
    if(!still&&!save){pv.preload="auto";pv.play().catch(()=>{});}}
}

function products(catId,typeId,q){
  if(!catId&&!q){productsHome();return;}
  if(pfilt()&&TABCAT[catId]&&catId!=="batteries"&&!rangeHas(TABCAT[catId])){
    app.innerHTML=`<div class="pagehead"><div class="wrap"><div class="crumbs"><a href="#/">Home</a><span>/</span><a href="#/products">Our products</a></div><h1>Our products</h1><div class="tabs" role="list">${prodTabs("")}</div></div></div><div class="wrap" style="padding:40px 0">${notMine("This range")}</div>`;return;}
  if(catId==="filters"){filtersOverview();return;}
  if(catId==="steering-suspension"){ssOverview();return;}
  if(catId==="shock-absorbers"){saOverview();return;}
  if(catId==="batteries"){location.replace("/batteries/");return;}   // the batteries page (landing; the e-catalogue is /batteries/catalogue/)
  if(catId==="gas-springs"){gsOverview();return;}
  const cat=CATALOG.find(c=>c.id===catId);
  const cats=(cat?[cat]:CATALOG).filter(c=>rangeHas(TABCAT[c.id]));
  const heroImg=cat&&cat.id==="braking-system"?"/assets/img/braking/hero.webp":"";
  app.innerHTML=`
  <div class="pagehead${heroImg?" phero":""}">${heroImg?`<img class="phero-img" src="${heroImg}" alt="" width="1584" height="672">`:""}<div class="wrap">
    <div class="crumbs"><a href="#/">Home</a><span>/</span>${cat?`<a href="#/products">Our products</a><span>/</span><span>${esc(cat.name)}</span>`:`<span>Our products</span>`}</div>
    <h1>${cat?esc(cat.name):"Our products"}</h1>
    <p>${cat?esc(cat.intro):"Browse the full Stravik range by system and part type."}</p>
    <div class="tabs" role="list">${prodTabs(cat?cat.id:"")}</div>
  </div></div>
  ${cat&&cat.id==="braking-system"?brBand():""}
  <div class="wrap catalog">
    <aside class="side">
      <div class="tools">
        <label class="sr" for="filter">Filter parts</label>
        <input id="filter" type="search" placeholder="Filter parts" value="${esc(q||"")}">
      </div>
      <nav aria-label="Part types">${cats.map(c=>`<h4>${esc(c.name)}</h4>${c.types.map(t=>`<a href="#/products/${c.id}/${t.id}">${esc(t.name)}</a>`).join("")}<div style="height:18px"></div>`).join("")}</nav>
    </aside>
    <div>${cat?"":`<div class="catcall"><a href="#/brakes"><span class="ic">${icon("disc")}</span><span><b>Brake catalogue</b><small id="cc-br">Search by Stravik or OE number</small></span></a><a href="#/steering"><span class="ic">${icon("ball")}</span><span><b>Chassis system catalogue</b><small id="cc-ss">Search by Stravik or OE number</small></span></a><a href="#/shock-absorbers"><span class="ic">${icon("shock")}</span><span><b>Shock absorber catalogue</b><small id="cc-sa">Search by Stravik or OE number</small></span></a><a href="/filters/"><span class="ic">${icon("f_oil")}</span><span><b>Filter catalogue</b><small id="cc-fl">Search by Stravik, OE or cross-reference number</small></span></a><a href="#/gas-springs"><span class="ic">${icon("sa_gas")}</span><span><b>Gas spring catalogue</b><small id="cc-gs">Search by Stravik, OE or cross-reference number</small></span></a><a href="/batteries/catalogue/"><span class="ic">${icon("battery")}</span><span><b>Battery catalogue</b><small id="cc-bt">Search by Stravik or SAB number, or vehicle</small></span></a></div>`}<div id="groups"></div></div>
  </div>`;
  // priced-only: a catalogue link shows once we know the customer has parts in it
  const ccHide=pfilt();if(ccHide&&!cat)app.querySelectorAll(".catcall a").forEach(a=>{a.hidden=true;});
  const ccShow=(id,d)=>{const e=app.querySelector("#"+id);if(e&&ccHide&&d.items.length)e.closest("a").hidden=false;};
  if(!cat)loadGS().then(d=>{ccShow("cc-gs",d);const e=app.querySelector("#cc-gs");if(e)e.textContent=d.items.length.toLocaleString("en-US")+" gas springs with OE numbers and vehicles";}).catch(()=>{});
  if(!cat)loadBAT().then(d=>{ccShow("cc-bt",d);const e=app.querySelector("#cc-bt");if(e)e.textContent=d.items.length+" batteries with SAB numbers and vehicles";}).catch(()=>{});
  if(!cat)loadBR().then(d=>{ccShow("cc-br",d);const e=app.querySelector("#cc-br");if(e)e.textContent=d.items.length.toLocaleString("en-US")+" pads, discs and shoes with OE numbers";}).catch(()=>{});
  if(!cat){loadSS().then(d=>{ccShow("cc-ss",d);const e=app.querySelector("#cc-ss");if(e)e.textContent=d.items.length.toLocaleString("en-US")+" parts with OE numbers";}).catch(()=>{});
    loadSA().then(d=>{ccShow("cc-sa",d);const e=app.querySelector("#cc-sa");if(e)e.textContent=d.items.length.toLocaleString("en-US")+" parts with OE numbers and vehicles";}).catch(()=>{});
    loadFilters().then(d=>{ccShow("cc-fl",d);const e=app.querySelector("#cc-fl");if(e)e.textContent=d.items.length+" filters with OE and cross-reference numbers";}).catch(()=>{});}
  if(cat&&cat.id==="braking-system")wireBrBand();
  const f=app.querySelector("#filter"),g=app.querySelector("#groups");
  const draw=()=>{const s=f.value.trim().toLowerCase();let total=0;
    g.innerHTML=cats.map(c=>c.types.map(t=>{const list=t.subs.filter(p=>(!s||(p.name+" "+p.desc).toLowerCase().includes(s)));total+=list.length;
      return list.length?`<div class="group" id="g-${t.id}"><h2>${esc(t.name)}<span>${esc(c.name)}</span></h2><div class="grid">${list.map(card).join("")}</div></div>`:"";}).join("")).join("");
    if(!total)g.innerHTML=`<div class="noresults"><p>No parts match your filter.</p><p style="margin-top:12px"><button class="btn line" id="clear">Clear filter</button></p></div>`,g.querySelector("#clear").onclick=()=>{f.value="";draw();};
  };
  f.addEventListener("input",draw);draw();
  app.querySelectorAll(".side nav a").forEach(a=>a.addEventListener("click",e=>{const id=a.getAttribute("href").split("/").pop();const el=document.getElementById("g-"+id);if(el&&cat){e.preventDefault();el.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});}}));
  if(typeId){const el=document.getElementById("g-"+typeId);if(el)setTimeout(()=>el.scrollIntoView(),30);}
}

// braking product lines that have their own part numbers in the brake catalogue
const BRLINK={"brake-pads":"brake-pads","brake-discs-rotors":"brake-discs","brake-shoes":"brake-shoes"};
function product(id,params){
  const p=byId(id);
  if(!p&&id in OLD_SS){location.replace(OLD_SS[id]?"#/steering/"+OLD_SS[id]:"#/steering-catalogue");return;}
  if(p&&p.cat.id==="shock-absorbers"){location.replace("#/shock-absorbers");return;}
  if(!p){notFound();return;}
  const pads=p.special==="pads";
  const start=PADS.find(x=>x.key===params.get("c"))||PADS[0];
  const related=[];   // the other braking part types have no page of their own
  app.innerHTML=`
  <div class="pagehead"><div class="wrap"><div class="crumbs"><a href="#/">Home</a><span>/</span><a href="#/products">Our products</a><span>/</span><a href="#/products/${p.cat.id}">${esc(p.cat.name)}</a><span>/</span><a href="#/products/${p.cat.id}/${p.type.id}">${esc(p.type.name)}</a></div><h1>${esc(p.name)}</h1></div></div>
  <div class="wrap detail">
    <div class="visual" id="vis">${pads?`<img class="box" id="padimg" src="${start.img}" alt="">`:`<div class="big">${icon(p.icon)}</div>${p.cat.img?`<img class="corner" src="${p.cat.img}" alt="">`:""}`}</div>
    <div class="info">
      <div class="type">${esc(p.cat.name)}, ${esc(p.type.name)}</div>
      <p class="desc">${esc(p.desc)}</p>
      ${pads?`<div class="chooser" role="group" aria-label="Choose a compound">${PADS.map(x=>`<button type="button" data-k="${x.key}" aria-pressed="${x===start}">${esc(x.name)}</button>`).join("")}</div><div class="compound-detail" id="cd" aria-live="polite"></div>`:""}
      <div class="replace"><b>When to replace</b><span>${esc(p.when)}</span></div>
      <div class="buy"><div><label for="bq">Quantity</label><input id="bq" type="number" min="1" max="99999" value="1" inputmode="numeric"></div><button type="button" class="btn gold" id="badd">Add to cart</button></div>
      <div class="actions">${BRLINK[p.id]?`<a class="btn line" href="#/brakes/${BRLINK[p.id]}">Find by vehicle or OE number</a>`:""}<a class="btn line" href="#/contact?part=${encodeURIComponent(p.name)}">Ask about fitment</a><a class="btn line" href="#/products/${p.cat.id}/${p.type.id}">More ${esc(p.type.name.toLowerCase())}</a></div>
    </div>
  </div>
  ${related.length?`<section class="block paper related"><div class="wrap"><h2>Also in ${esc(p.type.name)}</h2><div class="grid">${related.map(card).join("")}</div></div></section>`:""}`;
  let cur=pads?start:null;
  app.querySelector("#badd").addEventListener("click",()=>{
    const name=p.name+(cur?" – "+cur.name:""),qty=clampQty(app.querySelector("#bq").value);
    Cart.add({key:"L:"+p.id+(cur?":"+cur.key:""),no:"",name,cat:p.cat.name,desc:p.type.name,link:"#/product/"+p.id+(cur?"?c="+cur.key:""),kind:"line"},qty);
    toast(`${qty} × ${name} added to your cart`);
  });
  if(pads){
    const cd=app.querySelector("#cd"),img=app.querySelector("#padimg");
    const show=x=>{cur=x;img.src=x.img;img.alt="Stravik "+x.name+" brake pads box";cd.innerHTML=`<h3 style="font-size:26px">${esc(x.name)} brake pads</h3><ul class="checks" style="margin-top:14px">${x.feats.map(f=>`<li>${esc(f)}</li>`).join("")}</ul>`;
      app.querySelectorAll(".chooser button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===x.key));};
    app.querySelectorAll(".chooser button").forEach(b=>b.onclick=()=>show(PADS.find(x=>x.key===b.dataset.k)));
    show(start);
  }
}

function contact(params){
  const part=params.get("part")||"";
  app.innerHTML=`
  <div class="pagehead"><div class="wrap"><div class="crumbs"><a href="#/">Home</a><span>/</span><span>Contact us</span></div><h1>Contact us</h1><p>Ask about fitment, pricing or becoming a stockist. Include the vehicle and part and we can answer faster.</p></div></div>
  <div class="wrap contact">
    <form class="enq" novalidate>
      <div><label for="n">Your name</label><input id="n" required autocomplete="name"><div class="err">Enter your name.</div></div>
      <div><label for="b">Business name</label><input id="b" autocomplete="organization"></div>
      <div><label for="e">Email</label><input id="e" type="email" required autocomplete="email"><div class="err">Enter an email address like name@company.com.</div></div>
      <div><label for="ph">Phone</label><input id="ph" type="tel" autocomplete="tel"></div>
      <div><label for="t">I am a</label><select id="t"><option>Workshop</option><option>Parts store</option><option>Fleet operator</option><option>Distributor</option><option>Other</option></select></div>
      <div><label for="v">Vehicle (make, model, year)</label><input id="v" placeholder="e.g. Toyota Hilux 2016"></div>
      <div class="full"><label for="pt">Part</label><select id="pt"><option value="">General enquiry</option>${CATALOG.map(c=>`<optgroup label="${esc(c.name)}">${c.types.flatMap(t=>t.subs).map(s=>`<option ${s.name===part?"selected":""}>${esc(s.name)}</option>`).join("")}</optgroup>`).join("")}<optgroup label="Chassis System">${SS_TYPES.map(t=>`<option ${t[1]===part?"selected":""}>${esc(t[1])}</option>`).join("")}</optgroup><optgroup label="Filters">${["Air filters","Oil filters","Fuel filters","Cabin filters","Filter kits","Coolant filters","Filter housings"].map(n=>`<option ${n===part?"selected":""}>${n}</option>`).join("")}</optgroup></select></div>
      <div class="full"><label for="m">Message</label><textarea id="m" required placeholder="What do you need? Quantities, part numbers or OE numbers help."></textarea><div class="err">Enter a message.</div></div>
      <input type="checkbox" name="botcheck" id="botcheck" tabindex="-1" autocomplete="off" style="display:none">
      <div class="full" style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><button class="btn gold" type="submit" id="sendbtn">Send enquiry</button><span class="note">We reply by email.</span></div>
      <div class="full ready" id="ready" role="status"></div>
    </form>
    <aside class="details"><h3>Get in touch</h3><dl>
      <div><dt>Email</dt><dd><a href="mailto:${EMAIL}">${EMAIL}</a></dd></div>
      <div><dt>Website</dt><dd>www.stravikparts.com</dd></div>
          </dl></aside>
  </div>`;
  const form=app.querySelector("form"),ready=app.querySelector("#ready");
  const ref=params.get("ref");if(ref&&(/^SV(-[A-Z]{3}-\d{4}-\d{2}|[A-Z]{2}\d{4}[LRK]?)$/.test(ref)||/^S[A-Z]{3,4}\d{4}$/.test(ref)||/^(OR|OE|AP|AC|HC|H|DR|DE|DL|GL|GE|GR|R|J)\d{3}$/.test(ref)))form.querySelector("#m").value=`Stravik part number: ${ref}\nQuantity: \n`;
  const btn=form.querySelector("#sendbtn");
  form.addEventListener("submit",async ev=>{ev.preventDefault();let ok=true;
    ["n","e","m"].forEach(id=>{const el=form.querySelector("#"+id);const bad=!el.value.trim()||(id==="e"&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value));el.classList.toggle("invalid",bad);if(bad&&ok){el.focus();ok=false;}});
    if(!ok)return;
    const v=id=>form.querySelector("#"+id).value.trim();
    const subject=`Stravik enquiry: ${v("pt")||"General"}${v("v")?" for "+v("v"):""}`;
    const body=`Name: ${v("n")}\nBusiness: ${v("b")}\nEmail: ${v("e")}\nPhone: ${v("ph")}\nI am a: ${v("t")}\nVehicle: ${v("v")}\nPart: ${v("pt")||"General enquiry"}\n\n${v("m")}`;
    btn.disabled=true;btn.textContent="Sending…";ready.classList.remove("show");
    try{
      const r=await fetch("https://api.web3forms.com/submit",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},
        body:JSON.stringify({access_key:W3F_KEY,subject,from_name:"Stravik website",replyto:v("e"),botcheck:form.querySelector("#botcheck").checked,
          name:v("n"),email:v("e"),business:v("b"),phone:v("ph"),customer_type:v("t"),vehicle:v("v"),part:v("pt")||"General enquiry",message:v("m")})});
      const j=await r.json().catch(()=>({}));
      if(!r.ok||!j.success)throw new Error(j.message||("Status "+r.status));
      form.querySelectorAll("input:not([type=checkbox]),textarea").forEach(el=>el.value="");
      ready.innerHTML=`<b>Enquiry sent.</b> Thanks for getting in touch. We'll reply to the email address you gave us.`;
    }catch(err){
      const href=`mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      ready.innerHTML=`<b>Your enquiry wasn't sent.</b> Check your connection and try again, or <a href="${href}">email it to ${EMAIL}</a> instead.<br><small style="color:var(--muted)">Details: ${esc(err.message||"Could not reach the form service")}</small>`;
    }finally{btn.disabled=false;btn.textContent="Send enquiry";ready.classList.add("show");}
  });
}


// ---------- filters (data in filters.json, built from the Master Data database; no prices) ----------
let FDP=null;
const fclean=s=>String(s||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
function loadFilters(){return viewed(loadFilters0);}
function loadFilters0(){
  return FDP||(FDP=catJson("/filters.json").then(d=>{
    d.T={};d.types.forEach(t=>d.T[t[0]]={code:t[0],slug:t[1],name:t[2],one:t[3]});
    // every vehicle the filter fits: a = [make index, model, model code, engine, fuel, cc, years]
    d.items.forEach(i=>{
      i.keys=[fclean(i.pn)].concat((i.n||[]).map(fclean));
      i.apps=(i.a||[]).map(a=>{const mk=d.makes[a[0]]||"",mo=fmodel(a[1]);return {mk,mo,yr:fyears(a[6]),t:lc([mk,a[1],mo,a[2],a[3]].join(" "))};});
      if(!i.apps.length)i.apps=(i.mk||[]).map(mk=>({mk,mo:fmodel(i.mo),yr:fyears(i.y),t:lc([mk,i.mo,i.e].join(" "))}));
      i.about=lc([i.d,d.T[i.t].one].join(" "));
      i.text=[...new Set(i.apps.map(a=>a.t))].join(" ")+" "+lc([(i.mk||[]).join(" "),i.mo,i.e].join(" "))+" "+i.about;});
    d.makes=[...new Set(d.items.flatMap(i=>i.mk||[]))].sort((a,b)=>a.localeCompare(b));
    return d;}).catch(e=>{FDP=null;throw e;}));
}
// the model without its codes and engine: "COROLLA Compact (_E11_) 1.6 Aut. (AE111_)" -> "COROLLA Compact"; "ALMERA ALMERA" -> "ALMERA"
function fmodel(t){let w=String(t||"").replace(/\s*\(.*$/,"").replace(/\s+\d+[.,]\d.*$/,"").trim().split(/\s+/).filter(Boolean);const h=w.length/2;if(h&&w.length%2===0&&w.slice(0,h).join(" ")===w.slice(h).join(" "))w=w.slice(0,h);return w.join(" ");}
// "02.2000-06.2005", "2002-06", "05.2010 -", "2012" -> [first year, last year]
function fyears(t){const r=String(t||"").trim(),n=(r.match(/\d{4}/g)||[]).map(Number);if(!n.length)return null;if(n.length>1)return [n[0],n[1]];
  const m=/^\d{4}\s*[-–]\s*(\d{2})$/.exec(r);if(m){let y=Math.floor(n[0]/100)*100+Number(m[1]);if(y<n[0])y+=100;return [n[0],y];}
  if(/[-–]\s*$/.test(r))return [n[0],0];if(/^[-–]/.test(r))return [0,n[0]];return [n[0],n[0]];}
const fyIn=(r,y)=>!y||!r||(y>=r[0]&&(!r[1]||y<=r[1]));
const fappOk=(a,v)=>mkHit(v.mk,a.mk)&&(!v.m||a.t.includes(v.m))&&fyIn(a.yr,v.y);
// the vehicles to show in a result: the ones that were searched for, otherwise the makes
function fveh(i,q,v){
  let apps=[];
  if(v)apps=i.apps.filter(a=>fappOk(a,v));
  else if(q){const w=lc(window.svq?window.svq(q):q).split(/\s+/).filter(x=>x&&!i.about.includes(x));if(w.length)apps=i.apps.filter(a=>w.every(x=>a.t.includes(x)));}
  if(!apps.length)return i.apps.length===1&&i.mo?[(i.mk||[]).join(", "),i.mo,i.y].filter(Boolean).join(" · "):(i.mk||[]).join(", ");
  const by=new Map();apps.forEach(a=>{const k=[a.mk,a.mo].filter(Boolean).join(" ");if(!by.has(k))by.set(k,[]);if(a.yr)by.get(k).push([a.yr[0],a.yr[1]||9999]);});
  // ranges that touch are joined; a gap between two generations stays visible
  const out=[...by].map(([k,l])=>{const j=[];l.sort((x,y)=>x[0]-y[0]).forEach(r=>{const p=j[j.length-1];if(p&&r[0]<=p[1]+1)p[1]=Math.max(p[1],r[1]);else j.push(r.slice());});
    return k+(j.length?" "+j.map(r=>r[0]===r[1]?r[0]:(r[0]||"")+"–"+(r[1]===9999?"":r[1])).join(" / "):"");});
  return out.slice(0,3).join(", ")+(out.length>3?" +"+(out.length-3)+" more":"");
}
const FCOUNT=(d,code)=>d.items.filter(i=>i.t===code).length;
const FTYPEW=/^(air|oil|fuel|cabin|coolant|filters?)$/;
function fmatch(i,q){
  if(!q)return true;
  const c=fclean(q);
  if(c.length>=3&&i.keys.some(k=>k.includes(c)))return true;
  const words=(window.svq?window.svq(q):q).toLowerCase().split(/\s+/).filter(Boolean);
  return words.every(w=>(FTYPEW.test(w)?i.about:i.text).includes(w.replace(/^filters$/,"filter"))||(fclean(w).length>=2&&i.keys.some(k=>k.includes(fclean(w)))));
}
// the final filter descriptions already start with the type ("Oil filter, spin-on – H 72 × OD 66 mm"); older ones get the type in front
const fdesc=(d,i)=>{const s=i.d||"";return /filter/i.test(s.slice(0,40))?s:d.T[i.t].one+(s?", "+s.charAt(0).toLowerCase()+s.slice(1):"");};
function frow(d,i,q,v){
  const c=fclean(q),hit=c.length>=3?(i.n||[]).filter(n=>fclean(n).includes(c)):[];
  const nums=hit.concat((i.n||[]).filter(n=>!hit.includes(n))),shown=nums.slice(0,3);
  const veh=fveh(i,q,v);
  const item={key:i.pn,no:i.pn,cat:"Filters",desc:fdesc(d,i),link:"/filter/"+i.pn+"/",kind:"filter"},on=Cart.has(i.pn);
  return `<tr data-href="/filter/${esc(i.pn)}/"><td class="fpn"><a href="/filter/${esc(i.pn)}/">${esc(i.pn)}</a></td>`+
    `<td class="fty">${(()=>{const f=fdesc(d,i),k=f.indexOf(" – ");return k>0?`<b>${esc(f.slice(0,k))}</b> <span>${esc(f.slice(k+3))}</span>`:`<b>${esc(f)}</b>`;})()}</td>`+
    `<td class="fveh">${veh?esc(veh):""}</td>`+
    `<td class="fnum">${shown.length?shown.map(n=>hit.includes(n)?`<mark>${esc(n)}</mark>`:esc(n)).join(", ")+(nums.length>3?` +${nums.length-3} more`:""):""}</td>`+
    `<td class="fact"><button type="button" class="fadd inline" data-cart-key="${esc(i.pn)}" data-item="${esc(JSON.stringify(item))}" data-on="${on}" aria-label="${on?"Remove":"Add"} ${esc(i.pn)} ${on?"from":"to"} cart">${on?"✓ In cart":"Add to cart"}</button></td></tr>`;
}
function fcard(d,i,q){
  const c=fclean(q),hit=c.length>=3?(i.n||[]).filter(n=>fclean(n).includes(c)):[];
  const nums=hit.concat((i.n||[]).filter(n=>!hit.includes(n))),shown=nums.slice(0,4);
  const veh=[(i.mk||[]).join(", "),i.mo,i.y].filter(Boolean).join(" · ");
  const item={key:i.pn,no:i.pn,cat:"Filters",desc:fdesc(d,i),link:"/filter/"+i.pn+"/",kind:"filter"},on=Cart.has(i.pn);
  return `<div class="fcell"><a class="fcard" href="/filter/${i.pn}/"><span class="ic">${icon(FICON[i.t])}</span><span class="pn">${esc(i.pn)}</span><span class="ty">${esc(fdesc(d,i))}</span>`+
    (veh?`<span class="veh"><b>Fits</b> ${esc(veh)}</span>`:"")+
    (shown.length?`<span class="nums"><b>OE / ref.</b> ${shown.map(n=>hit.includes(n)?`<mark>${esc(n)}</mark>`:esc(n)).join(", ")}${nums.length>4?` +${nums.length-4} more`:""}</span>`:"")+`</a>`+
    `<button type="button" class="fadd" data-cart-key="${esc(i.pn)}" data-item="${esc(JSON.stringify(item))}" data-on="${on}" aria-label="${on?"Remove":"Add"} ${esc(i.pn)} ${on?"from":"to"} cart">${on?"✓ In cart":"Add to cart"}</button></div>`;
}
function filtersPage(slugT,params){
  let q=params.get("q")||"",mk=params.get("make")||"",view="list";
  try{if(localStorage.getItem("stravik-fview")==="cards")view="cards";}catch(e){}
  const STEP=()=>view==="list"?100:48;let shown=STEP();
  app.innerHTML=`<div class="pagehead fhead"><div class="wrap"><div class="crumbs"><a href="#/">Home</a><span>/</span><a href="/filters/">Filters</a><span>/</span><span>Catalogue</span></div><h1>Filter catalogue</h1>
    <p>Air, oil, fuel and cabin filters under the Stravik name. Search by Stravik part number, OE number or cross-reference, or pick your vehicle make.</p><div class="tabs" id="ftabs"></div></div></div>
    <div class="wrap catalog"><aside class="side fside"><nav aria-label="Filter types" class="ftypes-nav" id="fnav"></nav></aside>
    <div><div class="fsearch" role="search">
      <label class="fs-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><span class="sr">Search the filter catalogue</span>
        <input id="fq" type="search" autocomplete="off" spellcheck="false" placeholder="${matchMedia("(max-width:600px)").matches?"Part no., OE no. or vehicle":"Search Stravik no., OE or cross-reference no., vehicle or engine"}" value="${esc(q)}">
        <button type="button" class="fs-x" id="fqx" aria-label="Clear search"${q?"":" hidden"}>×</button></label>
      <span class="fs-hint">For example OR001, 17801-0L040, Z212, Hilux or 2.2 TD</span></div>
    <div class="fbar"><div class="fbar-l"><label class="sr" for="fmk">Vehicle make</label><select id="fmk"><option value="">All makes</option></select><p class="fcount" id="fcount" aria-live="polite"></p></div>
      <div class="vtoggle" role="group" aria-label="Show filters as"><button type="button" data-v="list" aria-pressed="${view==="list"}"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M2 3.5h12M2 8h12M2 12.5h12"/></svg>List</button><button type="button" data-v="cards" aria-pressed="${view==="cards"}"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="1"/></svg>Cards</button></div></div>
    <div id="flist"><p class="loading">Loading filters…</p></div></div></div>`;
  loadFilters().then(d=>{
    const T=d.types.find(t=>t[1]===slugT);const code=T?T[0]:"";
    if(T){app.querySelector(".pagehead h1").textContent=T[2];app.querySelector(".crumbs").innerHTML=`<a href="#/">Home</a><span>/</span><a href="/filters/">Filters</a><span>/</span><a href="/filters/">Catalogue</a><span>/</span><span>${esc(T[2])}</span>`;document.title=T[2]+" | Stravik";}
    app.querySelector("#ftabs").innerHTML=`<a href="/filters/" aria-current="${!T}">All filters</a>`+d.types.map(t=>`<a href="#/filters/${t[1]}" aria-current="${t===T}">${esc(t[2])}</a>`).join("");
    app.querySelector("#fnav").innerHTML=`<h4>Filter types</h4><a href="/filters/" aria-current="${!T}">All filters<span>${d.items.length}</span></a>`+d.types.map(t=>`<a href="#/filters/${t[1]}" aria-current="${t===T}">${esc(t[2])}<span>${FCOUNT(d,t[0])}</span></a>`).join("");
    const sel=app.querySelector("#fmk"),inp=app.querySelector("#fq"),list=app.querySelector("#flist"),qx=app.querySelector("#fqx");
    const showX=()=>{qx.hidden=!inp.value;};
    qx.addEventListener("click",()=>{inp.value="";q="";showX();shown=STEP();sync();draw();inp.focus();});
    inp.addEventListener("keydown",e=>{if(e.key==="Escape"&&inp.value){e.preventDefault();qx.click();}});
    sel.innerHTML+=d.makes.map(m=>`<option ${m===mk?"selected":""}>${esc(m)}</option>`).join("");
    const draw=()=>{
      const res=d.items.filter(i=>(!code||i.t===code)&&(!mk||(i.mk||[]).includes(mk))&&fmatch(i,q));
      app.querySelector("#fcount").textContent=`${res.length} ${res.length===1?"filter":"filters"}`;
      const page=res.slice(0,shown);
      list.innerHTML=res.length?(view==="list"
        ?`<div class="ftable-wrap"><table class="ftable"><thead><tr><th>Stravik no.</th><th>Filter</th><th>Fits</th><th>OE / ref. numbers</th><th><span class="sr">Cart</span></th></tr></thead><tbody>${page.map(i=>frow(d,i,q)).join("")}</tbody></table></div>`
        :`<div class="fgrid">${page.map(i=>fcard(d,i,q)).join("")}</div>`)+(res.length>shown?`<div class="more"><button type="button" class="btn line" id="fmore">Show more (${res.length-shown} left)</button></div>`:""):
        `<div class="noresults"><p>No filters match${q?` “${esc(q)}”`:""}${mk?` for ${esc(mk)}`:""}.</p><p style="margin-top:8px">Send us the OE number or the vehicle and we'll check for you.</p><p style="margin-top:14px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn line" id="fclear">Clear search</button><a class="btn gold" href="#/contact?part=${encodeURIComponent(T?T[2]:"Oil filters")}">Ask us</a></p></div>`;
      const more=list.querySelector("#fmore");if(more)more.onclick=()=>{shown+=STEP();draw();};
      const clr=list.querySelector("#fclear");if(clr)clr.onclick=()=>{q="";mk="";inp.value="";sel.value="";showX();sync();draw();inp.focus();};
    };
    const sync=()=>{const p=new URLSearchParams();if(q)p.set("q",q);if(mk)p.set("make",mk);history.replaceState(null,"","#/filters"+(T?"/"+T[1]:"")+(p.toString()?"?"+p:""));};
    let t;inp.addEventListener("input",()=>{showX();clearTimeout(t);t=setTimeout(()=>{q=inp.value.trim();shown=STEP();sync();draw();},150);});
    sel.addEventListener("change",()=>{mk=sel.value;shown=STEP();sync();draw();});
    app.querySelectorAll(".vtoggle button").forEach(b=>b.addEventListener("click",()=>{
      if(view===b.dataset.v)return;view=b.dataset.v;shown=STEP();
      try{localStorage.setItem("stravik-fview",view);}catch(e){}
      app.querySelectorAll(".vtoggle button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.v===view));draw();}));
    list.addEventListener("click",e=>{if(e.target.closest("a,button,input"))return;const tr=e.target.closest("tr[data-href]");if(tr)location.href=tr.dataset.href;});
    draw();
  }).catch(err=>{app.querySelector("#flist").innerHTML=`<div class="noresults"><p>The filter list didn't load (${esc(err.message)}). Refresh the page to try again.</p></div>`;});
}
// ---------- cart page and request for price ----------
// the public (anon) key: from the website it can only call stravik_submit_inquiry, which adds one inquiry and reads nothing back
const SB_URL="https://kyegujgvlsbttyrlibgn.supabase.co",SB_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt5ZWd1amd2bHNidHR5cmxpYmduIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTEyNTQ4NjUsImV4cCI6MjEwNjgzMDg2NX0.qw8n7Y9l8zO-npZ4BDlqK9PvksRQpEVg6BxqEo_MnWs";
function makeRef(){
  const d=new Date(),p=n=>String(n).padStart(2,"0"),chars="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",r=new Uint32Array(4);
  crypto.getRandomValues(r);let s="";for(let i=0;i<4;i++)s+=chars[r[i]%chars.length];
  return "STV-"+String(d.getFullYear()).slice(2)+p(d.getMonth()+1)+p(d.getDate())+"-"+s;
}
function cartPage(){
  const items=Cart.items();
  app.innerHTML=`<div class="pagehead"><div class="wrap"><div class="crumbs"><a href="#/">Home</a><span>/</span><span>Cart</span></div><h1>Your cart</h1>
    <p>${items.length?"Check the parts and quantities, then send us your details. We'll reply with prices and availability.":"Add filters from the catalogue, or brake and chassis system parts from our products, then request a price."}</p></div></div>
  <div class="wrap cartwrap">
    <section class="panel" aria-labelledby="ptitle"><div class="panel-head"><h2 id="ptitle">Parts <span class="muted" id="pcount"></span></h2>${items.length?`<button type="button" class="linkbtn" id="cclear">Remove all</button>`:""}</div>
      <div id="citems"></div>
      ${items.length?`<div class="cfoot"><a href="/filters/">← Add more from the filter catalogue</a> · <a href="#/products">Browse products</a></div>`:""}</section>
    ${items.length?`<section class="panel" aria-labelledby="ftitle"><div class="panel-head"><h2 id="ftitle">Request for price</h2></div>
      <form class="enq" id="rfp" novalidate>
        <div><label for="rn">Full name</label><input id="rn" autocomplete="name" required><div class="err">Enter your name.</div></div>
        <div><label for="rc">Company</label><input id="rc" autocomplete="organization"></div>
        <div><label for="re">Email</label><input id="re" type="email" autocomplete="email" required><div class="err">Enter an email address like name@company.com.</div></div>
        <div><label for="rp">Phone / WhatsApp</label><input id="rp" type="tel" autocomplete="tel" placeholder="+971 50 123 4567" required><div class="err">Enter a phone number.</div></div>
        <div><label for="rco">Country</label><input id="rco" autocomplete="country-name" required><div class="err">Enter your country.</div></div>
        <div><label for="rt">I am a</label><select id="rt"><option>Distributor</option><option>Parts store</option><option>Workshop</option><option>Fleet operator</option><option>Other</option></select></div>
        <div class="full"><label for="rm">Message (optional)</label><textarea id="rm" placeholder="Delivery location, target price, anything else we should know."></textarea></div>
        <input type="checkbox" id="rbot" tabindex="-1" autocomplete="off" style="display:none" aria-hidden="true">
        <div class="full"><button class="btn gold" type="submit" id="rsend">Send request</button></div>
        <p class="note">Your request goes to our sales team at ${EMAIL}.</p>
        <div class="status" id="rstatus" role="alert"></div>
      </form></section>`:""}
  </div>`;
  renderItems();
  const clr=app.querySelector("#cclear");
  if(clr)clr.addEventListener("click",()=>{if(confirm("Remove all parts from your cart?")){Cart.clear();cartPage();}});
  const box=app.querySelector("#citems");
  box.addEventListener("change",e=>{const tr=e.target.closest("tr.item");if(!tr)return;
    if(e.target.matches(".qty input")){const q=clampQty(e.target.value);e.target.value=q;Cart.set(tr.dataset.key,"qty",q);}});
  box.addEventListener("input",e=>{const tr=e.target.closest("tr.item");if(tr&&e.target.matches(".note"))Cart.set(tr.dataset.key,"note",e.target.value);});
  box.addEventListener("click",e=>{const b=e.target.closest(".rm button");if(!b)return;Cart.remove(b.closest("tr.item").dataset.key);
    if(!Cart.items().length)cartPage();else renderItems();});
  const form=app.querySelector("#rfp");if(form)wireRfp(form);
  if(window.StravikDealer)StravikDealer.cart(app);
}
function renderItems(){
  const items=Cart.items(),box=app.querySelector("#citems");
  app.querySelector("#pcount").textContent=items.length?`(${items.length})`:"";
  if(!items.length){box.innerHTML=`<div class="cempty"><p>Your cart is empty.</p><div class="row"><a class="btn gold" href="/filters/">Filter catalogue</a><a class="btn line" href="#/products">Browse products</a></div><p style="margin:18px 0 0">Need something else? <a href="#/contact" style="color:var(--gold-deep)">Send us an enquiry</a>.</p></div>`;return;}
  const groups={},order=[];items.forEach(it=>{const c=it.cat||"Other";if(!groups[c]){groups[c]=[];order.push(c);}groups[c].push(it);});
  box.innerHTML=`<table class="ctable"><thead><tr><th>Part</th><th>Details</th><th>Qty</th><th><span class="sr">Remove</span></th></tr></thead><tbody>`+
    order.map(c=>`<tr class="catrow"><td colspan="4">${esc(c)}</td></tr>`+groups[c].map(it=>`<tr class="item" data-key="${esc(it.key)}">
      <td class="no">${it.link?`<a href="${esc(it.link)}">${esc(it.no||it.name)}</a>`:esc(it.no||it.name)}</td>
      <td class="dsc">${it.no?esc(it.desc):`<label class="nlbl" for="n-${esc(it.key)}">Vehicle or OE number</label><input class="note" id="n-${esc(it.key)}" value="${esc(it.note||"")}" placeholder="e.g. Toyota Hilux 2016 or 04465-0K290">`}</td>
      <td class="qty"><input type="number" min="1" max="99999" inputmode="numeric" value="${it.qty||1}" aria-label="Quantity for ${esc(it.no||it.name)}"></td>
      <td class="rm"><button type="button" class="linkbtn" aria-label="Remove ${esc(it.no||it.name)}">Remove</button></td></tr>`).join("")).join("")+`</tbody></table>`;
}
function wireRfp(form){
  const $=id=>form.querySelector("#"+id),btn=$("rsend"),st=$("rstatus");
  form.addEventListener("submit",async ev=>{
    ev.preventDefault();
    const items=Cart.items(),v=id=>$(id).value.trim();
    const checks=[["rn",x=>x.length>0],["re",x=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x)],["rp",x=>x.replace(/\D/g,"").length>=6],["rco",x=>x.length>0]];
    let first=null;checks.forEach(([id,ok])=>{const el=$(id),good=ok(el.value.trim());el.classList.toggle("invalid",!good);if(!good&&!first)first=el;});
    if(first){first.focus();return;}
    if(!items.length){cartPage();return;}
    const ref=makeRef(),qty=items.reduce((s,it)=>s+(parseInt(it.qty,10)||1),0),who=v("rc")||v("rn");
    const partsText=items.map((it,n)=>`${n+1}. ${it.no?it.no+"  |  "+it.desc:it.name+"  |  "+it.cat+(it.note?"  |  Vehicle / OE: "+it.note:"")}  |  Qty ${it.qty}`).join("\n");
    const subject=`Stravik RFP ${ref} | ${items.length} line${items.length===1?"":"s"} | ${who}`;
    const bodyText=`Inquiry No.: ${ref}\nName: ${v("rn")}\nCompany: ${v("rc")}\nEmail: ${v("re")}\nPhone: ${v("rp")}\nCountry: ${v("rco")}\nI am a: ${v("rt")}\n\nParts (${items.length} lines, ${qty} pcs):\n${partsText}\n\nMessage:\n${v("rm")||"-"}`;
    btn.disabled=true;btn.textContent="Sending…";st.classList.remove("show");
    // also saved in the back end (Inquiries, source "Website"); the email below still goes to the sales inbox
    const saved=fetch(SB_URL+"/rest/v1/rpc/stravik_submit_inquiry",{method:"POST",headers:{"Content-Type":"application/json",apikey:SB_KEY,Authorization:"Bearer "+SB_KEY},
      body:JSON.stringify({payload:{ref,name:v("rn"),company:v("rc"),email:v("re"),phone:v("rp"),country:v("rco"),type:v("rt"),message:v("rm"),botcheck:$("rbot").checked,
        page:location.pathname+location.hash,items:items.map(it=>({no:it.no||"",desc:it.desc||"",name:it.name||"",cat:it.cat||"",note:it.note||"",qty:String(parseInt(it.qty,10)||1)}))}})})
      .then(x=>x.ok).catch(()=>false);
    try{
      const r=await fetch("https://api.web3forms.com/submit",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},
        body:JSON.stringify({access_key:W3F_KEY,subject,from_name:"Stravik website",replyto:v("re"),botcheck:$("rbot").checked,
          "Inquiry number":ref,name:v("rn"),company:v("rc"),email:v("re"),phone:v("rp"),country:v("rco"),customer_type:v("rt"),
          parts_count:`${items.length} lines, ${qty} pcs`,parts:partsText,message:v("rm")||"-"})});
      const j=await r.json().catch(()=>({}));
      if((!r.ok||!j.success)&&!(await saved))throw new Error(j.message||("Status "+r.status));
      const name=v("rn").split(" ")[0],email=v("re");
      Cart.clear();thanks(ref,name,email);
    }catch(err){
      if(await saved){const name=v("rn").split(" ")[0],email=v("re");Cart.clear();thanks(ref,name,email);return;}
      const href=`mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
      st.innerHTML=`<b>Your request wasn't sent.</b> Check your connection and try again, or <a href="${href}">email it to ${EMAIL}</a> instead. Your cart has been kept.<br><small>Details: ${esc(err.message||"Could not reach the form service")}</small>`;
      st.classList.add("show");btn.disabled=false;btn.textContent="Send request";
    }
  });
}
function thanks(ref,name,email){
  app.innerHTML=`<div class="wrap"><section class="thanks" aria-labelledby="tyh">
    <div class="tick" aria-hidden="true"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
    <h1 id="tyh" tabindex="-1">Thank you${name?", "+esc(name):""}</h1>
    <p>Your request for price has been received.</p>
    <div class="refbox"><span>Your inquiry number</span><strong>${esc(ref)}</strong><button type="button" id="cref">Copy</button></div>
    <p>Our sales team will reply to <b style="color:var(--ink)">${esc(email)}</b>. Please quote this number in any correspondence.</p>
    <div class="row"><a class="btn gold" href="/filters/">Back to the filter catalogue</a><a class="btn line" href="#/">Home</a></div></section></div>`;
  toastEl.classList.remove("show");window.scrollTo(0,0);app.querySelector("#tyh").focus();
  app.querySelector("#cref").addEventListener("click",function(){const b=this;(navigator.clipboard?navigator.clipboard.writeText(ref):Promise.reject()).then(()=>{b.textContent="Copied";},()=>{b.textContent="Write it down: "+ref;});});
}

// ---------- steering & suspension catalogue ----------
// Data: steering-suspension.json, published from Supabase (tables stravik_ss_*, function stravik_ss_catalogue()).
// parts: [sv_pn, type, (unused), (unused), position, [oe], oe_hidden_count, [[make index, vehicle, model code, years]]]
const SSI={};SS_TYPES.forEach(t=>SSI[t[0]]={code:t[0],one:t[1],many:t[2],group:t[3],icon:t[4],slug:slug(t[2])});
const SS_GROUPS=["Suspension","Steering","Mountings"];
let SSP=null;
function loadSS(){return viewed(loadSS0);}
function loadSS0(){
  return SSP||(SSP=catJson("/steering-suspension.json").then(raw=>{
    const d={at:raw.at,makes:raw.makes.map(m=>({name:m[0],region:m[1],label:MKL[m[0]]||m[0]}))};
    d.items=raw.parts.map(p=>{
      const it={pn:p[0],t:p[1],pos:p[4]||"",oe:p[5]||[],hid:p[6]||0,apps:(p[7]||[]).map(a=>({mk:a[0],veh:a[1]||"",mc:a[2]||"",yr:a[3]||""}))};
      it.mks=[...new Set(it.apps.map(a=>a.mk))];
      it.keys=[fclean(it.pn)].concat(it.oe.map(fclean));
      const T=SSI[it.t]||{one:"",many:""};
      it.text=[T.one,T.many,it.pos].concat(it.mks.map(i=>d.makes[i].name+" "+d.makes[i].label),it.apps.map(a=>a.veh+" "+a.mc+" "+a.yr)).join(" ").toLowerCase();
      return it;});
    d.byPn={};d.items.forEach(i=>d.byPn[i.pn]=i);
    d.count={};d.items.forEach(i=>d.count[i.t]=(d.count[i.t]||0)+1);
    d.mkCount=d.makes.map((m,ix)=>d.items.filter(i=>i.mks.includes(ix)).length);
    return d;
  }).catch(e=>{SSP=null;throw e;}));
}
function ssmatch(i,q){
  if(!q)return true;
  const c=fclean(q);
  if(c.length>=3&&i.keys.some(k=>k.includes(c)))return true;
  const words=(window.svq?window.svq(q):q).toLowerCase().split(/\s+/).filter(Boolean);
  return words.every(w=>i.text.includes(w)||(fclean(w).length>=2&&i.keys.some(k=>k.includes(fclean(w)))));
}
const ssCase=t=>{t=String(t||"").replace(/[A-Z]{3,}/g,w=>w.toLowerCase());return t.charAt(0).toUpperCase()+t.slice(1);};
const ssPos=i=>ssCase(i.pos);
const ssDesc=i=>(SSI[i.t]?SSI[i.t].one:"")+(i.pos?", "+ssCase(i.pos).replace(/^./,c=>c.toLowerCase()):"");
const ssItem=i=>({key:i.pn,no:i.pn,cat:"Steering & Suspension",desc:ssDesc(i),link:"/part/"+i.pn+"/",kind:"ss"});
function ssHits(i,q){const c=fclean(q);return c.length>=3?i.oe.filter(n=>fclean(n).includes(c)):[];}
function ssNums(i,q,max){
  const hit=ssHits(i,q),nums=hit.concat(i.oe.filter(n=>!hit.includes(n))),shown=nums.slice(0,max),more=nums.length-shown.length+(i.hid||0);
  return shown.length?shown.map(n=>`<span class="n">${hit.includes(n)?`<mark>${esc(n)}</mark>`:esc(n)}</span>`).join(", ")+(more>0?` <span class="n">+${more} more</span>`:""):"";
}
function ssFits(d,i,mkIx){
  const apps=mkIx>=0?i.apps.filter(a=>a.mk===mkIx):i.apps;
  const vehs=[...new Set(apps.map(a=>a.veh).filter(Boolean))];
  const makes=(mkIx>=0?[mkIx]:i.mks).map(x=>d.makes[x].label);
  return {makes:makes.slice(0,3).join(", ")+(makes.length>3?` +${makes.length-3} more`:""),vehs:vehs.slice(0,3).join(", ")+(vehs.length>3?` +${vehs.length-3} more`:"")};
}
function ssCartBtn(i,cls){const on=Cart.has(i.pn);
  return `<button type="button" class="fadd${cls?" "+cls:""}" data-cart-key="${esc(i.pn)}" data-item="${esc(JSON.stringify(ssItem(i)))}" data-on="${on}" aria-label="${on?"Remove":"Add"} ${esc(i.pn)} ${on?"from":"to"} cart">${on?"✓ In cart":"Add to cart"}</button>`;}
function ssrow(d,i,q,mkIx){
  const f=ssFits(d,i,mkIx),T=SSI[i.t]||{one:""};
  return `<tr data-href="/part/${esc(i.pn)}/"><td class="fpn"><a href="/part/${esc(i.pn)}/">${esc(i.pn)}</a></td>`+
    `<td class="fty"><b>${esc(T.one)}</b>${i.pos?` <span>${esc(ssPos(i))}</span>`:""}</td>`+
    `<td class="fveh">${f.makes?`<b class="fmk">${esc(f.makes)}</b>`:""}${f.vehs?` ${esc(f.vehs)}`:""}</td>`+
    `<td class="fnum">${ssNums(i,q,3)}</td>`+
    `<td class="fact">${ssCartBtn(i,"inline")}</td></tr>`;
}
function sscard(d,i,q,mkIx){
  const f=ssFits(d,i,mkIx),T=SSI[i.t]||{one:"",icon:"kit"},nums=ssNums(i,q,4);
  return `<div class="fcell"><a class="fcard" href="/part/${esc(i.pn)}/"><span class="ic">${icon(T.icon)}</span><span class="pn">${esc(i.pn)}</span><span class="ty">${esc(ssDesc(i))}</span>`+
    (f.makes?`<span class="veh"><b>Fits</b> ${esc(f.makes)}${f.vehs?": "+esc(f.vehs):""}</span>`:"")+
    (nums?`<span class="nums"><b>OE</b> ${nums}</span>`:"")+`</a>${ssCartBtn(i)}</div>`;
}
function ssOverview(){
  app.innerHTML=`<div class="pagehead phero"><img class="phero-img" src="/assets/img/steering-suspension/hero.webp" alt="" width="1584" height="672"><div class="wrap">
    <div class="crumbs"><a href="#/">Home</a><span>/</span><a href="#/products">Our products</a><span>/</span><span>Chassis System</span></div>
    <h1>Chassis System</h1><p>Ball joints, tie rod ends, rack ends, control arms, stabiliser links, bushes and mounts with extensive vehicle coverage, each with its OE cross-references.</p>
    <div class="tabs" role="list">${prodTabs("steering-suspension")}</div></div></div>
  <section class="fband"><div class="wrap">
    <div><div class="kicker">Catalogue</div><h2>Chassis system catalogue</h2><p id="sov-lede">Every part with its Stravik number, OE numbers and the vehicles it fits.</p>
      <div style="margin-top:22px"><a class="btn gold" href="#/steering">Open the catalogue</a></div></div>
    <form id="sovq" role="search"><label for="sovi">Search the catalogue</label><div class="field"><input id="sovi" type="search" autocomplete="off" placeholder="Stravik or OE number, or vehicle"><button type="submit">Search</button></div><small>For example SVBJ0087, 43330-29115 or Hilux</small></form>
  </div></section>
  <section class="block"><div class="wrap" id="sov-body"><p class="loading">Loading the catalogue…</p></div></section>`;
  app.querySelector("#sovq").addEventListener("submit",e=>{e.preventDefault();const q=app.querySelector("#sovi").value.trim();location.hash="#/steering"+(q?"?q="+encodeURIComponent(q):"");});
  loadSS().then(d=>{
    if(pfilt()&&!d.items.length){app.querySelector("#sov-body").innerHTML=notMine("Chassis system parts");return;}
    app.querySelector("#sov-lede").textContent=`All ${d.items.length.toLocaleString("en-US")} parts with their Stravik number, OE numbers and the vehicles they fit.`;
    const typeCards=g=>SS_TYPES.filter(t=>t[3]===g&&d.count[t[0]]).map(t=>{const T=SSI[t[0]],n=d.count[t[0]];return `<a class="card" href="#/steering/${T.slug}"><span class="ic">${icon(T.icon)}</span><h3>${esc(T.many)}</h3><p>View in the catalogue</p></a>`;}).join("");
    const regions=[...new Set(d.makes.map(m=>m.region))];
    app.querySelector("#sov-body").innerHTML=SS_GROUPS.map(g=>`<div class="group"><h2>${g}<span>${SS_TYPES.filter(t=>t[3]===g).reduce((s,t)=>s+(d.count[t[0]]||0),0).toLocaleString("en-US")} parts</span></h2><div class="grid">${typeCards(g)}</div></div>`).join("")+
      `<div class="group" style="margin-bottom:0"><h2>Search by vehicle make<span>${mkN(d)} makes</span></h2>`+
      regions.filter(r=>d.makes.some((m,ix)=>m.region===r&&mkOn(d,ix))).map(r=>`<h3 class="mkreg">${esc(r.charAt(0).toUpperCase()+r.slice(1))}</h3><div class="mkgrid">${d.makes.map((m,ix)=>m.region===r&&mkOn(d,ix)?`<a class="mk" href="#/steering?make=${encodeURIComponent(m.name)}">${esc(m.label)}<span>${d.mkCount[ix].toLocaleString("en-US")}</span></a>`:"").join("")}</div>`).join("")+`</div>`;
  }).catch(err=>{app.querySelector("#sov-body").innerHTML=`<div class="noresults"><p>The catalogue didn't load (${esc(err.message)}). Refresh the page to try again.</p></div>`;});
}
function ssPage(slugT,params){
  let q=params.get("q")||"",mkName=params.get("make")||"",view="list";
  try{if(localStorage.getItem("stravik-fview")==="cards")view="cards";}catch(e){}
  const STEP=()=>view==="list"?100:48;let shown=STEP();
  const T0=SS_TYPES.find(t=>slug(t[2])===slugT);let code=T0?T0[0]:"";
  app.innerHTML=`<div class="pagehead fhead"><div class="wrap"><div class="crumbs"><a href="#/">Home</a><span>/</span><a href="#/steering-catalogue">Chassis System</a><span>/</span><span>Catalogue</span></div><h1>Chassis system catalogue</h1>
    <p>Search by Stravik or OE number, vehicle or model code, or pick a make and part type.</p></div></div>
    <div class="wrap catalog"><aside class="side fside"><nav aria-label="Part types" class="ftypes-nav" id="snav"></nav></aside>
    <div><div class="fsearch" role="search">
      <label class="fs-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><span class="sr">Search the chassis system catalogue</span>
        <input id="sq" type="search" autocomplete="off" spellcheck="false" placeholder="${matchMedia("(max-width:600px)").matches?"Part or OE no., or vehicle":"Search Stravik or OE no., vehicle or model code"}" value="${esc(q)}">
        <button type="button" class="fs-x" id="sqx" aria-label="Clear search"${q?"":" hidden"}>×</button></label>
      <span class="fs-hint">For example SVBJ0087, 43330-29115, Hilux or KF40</span></div>
    <div class="fbar"><div class="fbar-l"><label class="sr" for="smk">Vehicle make</label><select id="smk"><option value="">All makes</option></select>
      <label class="sr" for="sty">Part type</label><select id="sty"><option value="">All part types</option></select><p class="fcount" id="scount" aria-live="polite"></p></div>
      <div class="vtoggle" role="group" aria-label="Show parts as"><button type="button" data-v="list" aria-pressed="${view==="list"}"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M2 3.5h12M2 8h12M2 12.5h12"/></svg>List</button><button type="button" data-v="cards" aria-pressed="${view==="cards"}"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="1"/></svg>Cards</button></div></div>
    <div id="slist"><p class="loading">Loading the catalogue…</p></div></div></div>`;
  loadSS().then(d=>{
    const inp=app.querySelector("#sq"),qx=app.querySelector("#sqx"),smk=app.querySelector("#smk"),sty=app.querySelector("#sty"),list=app.querySelector("#slist");
    let mkIx=d.makes.findIndex(m=>m.name===mkName);
    const regions=[...new Set(d.makes.map(m=>m.region))];
    smk.innerHTML=`<option value="">All makes</option>`+regions.map(r=>`<optgroup label="${esc(r.charAt(0).toUpperCase()+r.slice(1))}">${d.makes.map((m,ix)=>m.region===r?`<option value="${ix}"${ix===mkIx?" selected":""}>${esc(m.label)}</option>`:"").join("")}</optgroup>`).join("");
    sty.innerHTML=`<option value="">All part types</option>`+SS_GROUPS.map(g=>`<optgroup label="${g}">${SS_TYPES.filter(t=>t[3]===g&&d.count[t[0]]).map(t=>`<option value="${t[0]}"${t[0]===code?" selected":""}>${esc(t[2])}</option>`).join("")}</optgroup>`).join("");
    const nav=()=>{app.querySelector("#snav").innerHTML=`<h4>Part types</h4><a href="#/steering" aria-current="${!code}">All parts<span>${d.items.length.toLocaleString("en-US")}</span></a>`+
      SS_GROUPS.map(g=>`<h4 style="margin-top:14px">${g}</h4>`+SS_TYPES.filter(t=>t[3]===g&&d.count[t[0]]).map(t=>`<a href="#/steering/${SSI[t[0]].slug}" aria-current="${t[0]===code}">${esc(t[2])}<span>${d.count[t[0]].toLocaleString("en-US")}</span></a>`).join("")).join("");};
    const head=()=>{const T=SSI[code];app.querySelector(".pagehead h1").textContent=T?T.many:"Chassis system catalogue";
      app.querySelector(".crumbs").innerHTML=`<a href="#/">Home</a><span>/</span><a href="#/steering-catalogue">Chassis System</a><span>/</span>`+(T?`<a href="#/steering">Catalogue</a><span>/</span><span>${esc(T.many)}</span>`:`<span>Catalogue</span>`);
      document.title=(T?T.many:"Chassis system catalogue")+" | Stravik";};
    const showX=()=>{qx.hidden=!inp.value;};
    const sync=()=>{const p=new URLSearchParams();if(q)p.set("q",q);if(mkIx>=0)p.set("make",d.makes[mkIx].name);history.replaceState(null,"","#/steering"+(code?"/"+SSI[code].slug:"")+(p.toString()?"?"+p:""));};
    const draw=()=>{
      const res=d.items.filter(i=>(!code||i.t===code)&&(mkIx<0||i.mks.includes(mkIx))&&ssmatch(i,q));
      app.querySelector("#scount").textContent=`${res.length.toLocaleString("en-US")} ${res.length===1?"part":"parts"}`;
      const page=res.slice(0,shown);
      list.innerHTML=res.length?(view==="list"
        ?`<div class="ftable-wrap"><table class="ftable ss"><thead><tr><th>Stravik no.</th><th>Part</th><th>Fits</th><th>OE numbers</th><th><span class="sr">Cart</span></th></tr></thead><tbody>${page.map(i=>ssrow(d,i,q,mkIx)).join("")}</tbody></table></div>`
        :`<div class="fgrid">${page.map(i=>sscard(d,i,q,mkIx)).join("")}</div>`)+
        (res.length>shown?`<div class="more"><button type="button" class="btn line" id="smore">Show more (${(res.length-shown).toLocaleString("en-US")} left)</button></div>`:""):
        `<div class="noresults"><p>No parts match${q?` “${esc(q)}”`:""}${mkIx>=0?` for ${esc(d.makes[mkIx].label)}`:""}${code?` in ${esc(SSI[code].many.toLowerCase())}`:""}.</p><p style="margin-top:8px">Send us the OE number, or the vehicle, and we'll check for you.</p><p style="margin-top:14px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn line" id="sclear">Clear search</button><a class="btn gold" href="#/contact?part=${encodeURIComponent(code?SSI[code].one:"")}">Ask us</a></p></div>`;
      const more=list.querySelector("#smore");if(more)more.onclick=()=>{shown+=STEP();draw();};
      const clr=list.querySelector("#sclear");if(clr)clr.onclick=()=>{q="";mkIx=-1;code="";inp.value="";smk.value="";sty.value="";showX();nav();head();sync();draw();inp.focus();};
    };
    nav();head();
    qx.addEventListener("click",()=>{inp.value="";q="";showX();shown=STEP();sync();draw();inp.focus();});
    inp.addEventListener("keydown",e=>{if(e.key==="Escape"&&inp.value){e.preventDefault();qx.click();}});
    let t;inp.addEventListener("input",()=>{showX();clearTimeout(t);t=setTimeout(()=>{q=inp.value.trim();shown=STEP();sync();draw();},180);});
    smk.addEventListener("change",()=>{mkIx=smk.value===""?-1:+smk.value;shown=STEP();sync();draw();});
    sty.addEventListener("change",()=>{code=sty.value;shown=STEP();nav();head();sync();draw();});
    app.querySelector("#snav").addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;e.preventDefault();const s=a.getAttribute("href").split("/")[2]||"";const T=SS_TYPES.find(x=>slug(x[2])===s);code=T?T[0]:"";sty.value=code;shown=STEP();nav();head();sync();draw();});
    app.querySelectorAll(".vtoggle button").forEach(b=>b.addEventListener("click",()=>{
      if(view===b.dataset.v)return;view=b.dataset.v;shown=STEP();
      try{localStorage.setItem("stravik-fview",view);}catch(e){}
      app.querySelectorAll(".vtoggle button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.v===view));draw();}));
    list.addEventListener("click",e=>{if(e.target.closest("a,button,input"))return;const tr=e.target.closest("tr[data-href]");if(tr)location.href=tr.dataset.href;});
    draw();
  }).catch(err=>{app.querySelector("#slist").innerHTML=`<div class="noresults"><p>The catalogue didn't load (${esc(err.message)}). Refresh the page to try again.</p></div>`;});
}
// ---------- shock absorber catalogue ----------
// Data: shock-absorbers.json, published from Supabase (tables stravik_sa_*, function stravik_sa_catalogue()).
// parts: [sv_pn, type, description, position, fitting position, damper type, system, upper mount, lower mount,
//         supplied with, (unused), availability, new (0/1), [oe], [[make index, model, model code, years, position]]]
const SAI={};SA_TYPES.forEach(t=>SAI[t[0]]={code:t[0],one:t[1],many:t[2],icon:t[3],slug:slug(t[2])});
const saMkLabel=m=>MKL[m]||String(m).toLowerCase().replace(/(^|[\s/-])[a-z]/g,c=>c.toUpperCase());
let SAP=null;
function loadSA(){return viewed(loadSA0);}
function loadSA0(){
  return SAP||(SAP=catJson("/shock-absorbers.json").then(raw=>{
    const d={at:raw.at,makes:raw.makes.map(m=>({name:m,label:saMkLabel(m)}))};
    d.items=raw.parts.map((p,ord)=>{
      const it={pn:p[0],t:p[1],d:p[2]||"",pos:p[3]||"",fp:p[4]||"",ty:p[5]||"",sy:p[6]||"",um:p[7]||"",lm:p[8]||"",inc:p[9]||"",x:p[11]||"",nw:!!p[12],oe:p[13]||[],ord,
        apps:(p[14]||[]).map(a=>({mk:a[0],mo:a[1]||"",mc:a[2]||"",yr:a[3]||"",pos:a[4]||""}))};
      it.mks=[...new Set(it.apps.map(a=>a.mk))];
      it.keys=[fclean(it.pn)].concat(it.oe.map(fclean));
      const T=SAI[it.t]||{one:"",many:""};
      it.text=[T.one,T.many,it.pos,it.ty,it.sy].concat(it.mks.map(i=>d.makes[i].name+" "+d.makes[i].label),it.apps.map(a=>a.mo+" "+a.mc+" "+a.yr)).join(" ").toLowerCase();
      return it;});
    d.byPn={};d.items.forEach(i=>d.byPn[i.pn]=i);
    d.count={};d.items.forEach(i=>d.count[i.t]=(d.count[i.t]||0)+1);
    d.mkCount=d.makes.map((m,ix)=>d.items.filter(i=>i.mks.includes(ix)).length);
    return d;
  }).catch(e=>{SAP=null;throw e;}));
}
const saPos=i=>ssCase(i.pos);
const saDesc=i=>(SAI[i.t]?SAI[i.t].one:"")+(i.pos?", "+ssCase(i.pos).toLowerCase():"");
const saItem=i=>({key:i.pn,no:i.pn,cat:"Shock Absorbers",desc:saDesc(i),link:"/part/"+i.pn+"/",kind:"sa"});
function samatch(i,q){
  if(!q)return true;
  const c=fclean(q);
  if(c.length>=3&&i.keys.some(k=>k.includes(c)))return true;
  const words=(window.svq?window.svq(q):q).toLowerCase().split(/\s+/).filter(Boolean);
  return words.every(w=>i.text.includes(w)||(fclean(w).length>=2&&i.keys.some(k=>k.includes(fclean(w)))));
}
// vehicle filter: make index (-1 = any), model, year
const saAppOk=(a,v)=>(v.mk<0||a.mk===v.mk)&&(!v.mo||a.mo===v.mo)&&yearIn(a.yr,v.yr);
const saVehOn=v=>v.mk>=0||!!v.mo||!!v.yr;
function saNums(i,q,max){
  const c=fclean(q),hit=c.length>=3?i.oe.filter(n=>fclean(n).includes(c)):[],nums=hit.concat(i.oe.filter(n=>!hit.includes(n))),shown=nums.slice(0,max),more=nums.length-shown.length;
  return shown.length?shown.map(n=>`<span class="n">${hit.includes(n)?`<mark>${esc(n)}</mark>`:esc(n)}</span>`).join("")+(more>0?`<span class="n nmore">+${more} more</span>`:""):"";
}
function saFits(d,i,v,max){
  const apps=saVehOn(v)?i.apps.filter(a=>saAppOk(a,v)):i.apps;const seen=new Set(),out=[];
  apps.forEach(a=>{const t=`<b>${esc(d.makes[a.mk].label)}</b> ${esc(a.mo)}${a.mc?` <span class="mc">${esc(a.mc)}</span>`:""}${a.yr?` <span class="yr">${esc(a.yr)}</span>`:""}`;if(!seen.has(t)){seen.add(t);out.push(t);}});
  return out.length?out.slice(0,max).map(t=>`<span class="fl">${t}</span>`).join("")+(out.length>max?`<span class="n">+${out.length-max} more</span>`:""):`<span class="n">Vehicle details to follow</span>`;
}
function saCartBtn(i,cls){const on=Cart.has(i.pn);
  return `<button type="button" class="fadd${cls?" "+cls:""}" data-cart-key="${esc(i.pn)}" data-item="${esc(JSON.stringify(saItem(i)))}" data-on="${on}" aria-label="${on?"Remove":"Add"} ${esc(i.pn)} ${on?"from":"to"} cart">${on?"✓ In cart":"Add to cart"}</button>`;}
const saTags=i=>(i.nw?`<span class="satag new">New</span>`:"")+(i.x?`<span class="satag">${esc(i.x)}</span>`:"");
function sarow(d,i,q,v){
  const T=SAI[i.t]||{one:""};
  return `<tr data-href="/part/${esc(i.pn)}/"><td class="fpn"><a href="/part/${esc(i.pn)}/">${esc(i.pn)}</a>${saTags(i)}${saCartBtn(i,"inline")}</td>`+
    `<td class="fty"><b>${esc(T.one)}</b>${i.ty||i.sy?`<span>${esc([i.ty,i.sy].filter(Boolean).join(", "))}</span>`:""}</td>`+
    `<td class="fpos">${esc(saPos(i))}</td>`+
    `<td class="fnum">${saNums(i,q,4)||"–"}</td>`+
    `<td class="fveh">${saFits(d,i,v,3)}</td></tr>`;
}
function sacard(d,i,q,v){
  const T=SAI[i.t]||{one:"",icon:"shock"},nums=saNums(i,q,4);
  return `<div class="fcell"><a class="fcard" href="/part/${esc(i.pn)}/"><span class="ic">${icon(T.icon)}</span><span class="pn">${esc(i.pn)}</span><span class="ty">${esc(saDesc(i))}</span>`+
    `<span class="veh sa-fits"><b>Fits</b> ${saFits(d,i,v,2)}</span>`+
    (nums?`<span class="nums"><b>OE</b> ${nums}</span>`:"")+`</a>${saCartBtn(i)}</div>`;
}
function saOverview(){
  app.innerHTML=`<div class="pagehead phero"><img class="phero-img" src="/assets/img/shock-absorbers/hero.webp" alt="" width="1376" height="768"><div class="wrap">
    <div class="crumbs"><a href="#/">Home</a><span>/</span><a href="#/products">Our products</a><span>/</span><span>Shock Absorbers</span></div>
    <h1>Shock Absorbers</h1><p>MacPherson struts, shock absorbers, strut cartridges and dampers, matched to OE fit, each with its OE numbers and vehicle applications.</p>
    <div class="tabs" role="list">${prodTabs("shock-absorbers")}</div></div></div>
  <section class="fband"><div class="wrap">
    <div><div class="kicker">Catalogue</div><h2>Shock absorber catalogue</h2><p id="saov-lede">Every part with its Stravik number, OE numbers, position and the vehicles it fits.</p>
      <div style="margin-top:22px"><a class="btn gold" href="#/shock-absorbers">Open the catalogue</a></div></div>
    <form id="saovq" role="search"><label for="saovi">Search the catalogue</label><div class="field"><input id="saovi" type="search" autocomplete="off" placeholder="Stravik or OE number, or vehicle"><button type="submit">Search</button></div><small>For example SV3300041, 48510-09550 or Corolla</small></form>
  </div></section>
  <section class="block"><div class="wrap" id="saov-body"><p class="loading">Loading the catalogue…</p></div></section>`;
  app.querySelector("#saovq").addEventListener("submit",e=>{e.preventDefault();const q=app.querySelector("#saovi").value.trim();location.hash="#/shock-absorbers"+(q?"?q="+encodeURIComponent(q):"");});
  loadSA().then(d=>{
    if(pfilt()&&!d.items.length){app.querySelector("#saov-body").innerHTML=notMine("Shock absorbers");return;}
    app.querySelector("#saov-lede").textContent=`All ${d.items.length.toLocaleString("en-US")} parts with their Stravik number, OE numbers, position and the vehicles they fit.`;
    app.querySelector("#saov-body").innerHTML=`<div class="group"><h2>Part types<span>${d.items.length.toLocaleString("en-US")} parts</span></h2><div class="grid">${SA_TYPES.filter(t=>d.count[t[0]]).map(t=>{const T=SAI[t[0]];return `<a class="card" href="#/shock-absorbers/${T.slug}"><span class="ic">${icon(T.icon)}</span><h3>${esc(T.many)}</h3><p>View in the catalogue</p></a>`;}).join("")}</div></div>`+
      `<div class="group" style="margin-bottom:0"><h2>Search by vehicle make<span>${mkN(d)} makes</span></h2><div class="mkgrid">${d.makes.map((m,ix)=>({m,ix})).filter(x=>mkOn(d,x.ix)).sort((a,b)=>a.m.label.localeCompare(b.m.label)).map(({m,ix})=>`<a class="mk" href="#/shock-absorbers?make=${encodeURIComponent(m.name)}">${esc(m.label)}<span>${d.mkCount[ix].toLocaleString("en-US")}</span></a>`).join("")}</div></div>`;
  }).catch(err=>{app.querySelector("#saov-body").innerHTML=`<div class="noresults"><p>The catalogue didn't load (${esc(err.message)}). Refresh the page to try again.</p></div>`;});
}
function saPage(slugT,params){
  let q=params.get("q")||"",mkName=params.get("make")||"",mo=params.get("model")||"",yr=parseInt(params.get("year"),10)||0,view="list",sk="",sd=1;
  try{if(localStorage.getItem("stravik-fview")==="cards")view="cards";}catch(e){}
  const STEP=()=>view==="list"?100:48;let shown=STEP();
  const T0=SA_TYPES.find(t=>slug(t[2])===slugT);let code=T0?T0[0]:"";
  const small=matchMedia("(max-width:600px)").matches;
  app.innerHTML=`<div class="pagehead fhead"><div class="wrap"><div class="crumbs"><a href="#/">Home</a><span>/</span><a href="#/shock-absorber-catalogue">Shock Absorbers</a><span>/</span><span>Catalogue</span></div><h1>Shock absorber catalogue</h1>
    <p>Search by Stravik or OE number, or pick the vehicle make, model and year. Matched to OE fit.</p></div></div>
    <div class="wrap catalog"><aside class="side fside"><nav aria-label="Part types" class="ftypes-nav" id="anav"></nav></aside>
    <div><div class="fsearch" role="search">
      <label class="fs-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><span class="sr">Search the shock absorber catalogue</span>
        <input id="aq" type="search" autocomplete="off" spellcheck="false" placeholder="${small?"Stravik or OE no., or model":"Search Stravik or OE no., vehicle or model code"}" value="${esc(q)}">
        <button type="button" class="fs-x" id="aqx" aria-label="Clear search"${q?"":" hidden"}>×</button></label>
      <span class="fs-hint">For example SV3300041, 48510-09550, Corolla or ZZE121</span></div>
    <div class="fbar sabar"><div class="fbar-l"><label class="sr" for="amk">Vehicle make</label><select id="amk"><option value="">All makes</option></select>
      <label class="sr" for="amo">Model</label><select id="amo" disabled><option value="">All models</option></select>
      <label class="sr" for="ayr">Year</label><select id="ayr"><option value="">Any year</option>${YEARS.map(y=>`<option${y===yr?" selected":""}>${y}</option>`).join("")}</select>
      <label class="sr" for="aty">Part type</label><select id="aty"><option value="">All part types</option></select><p class="fcount" id="acount" aria-live="polite"></p></div>
      <div class="vtoggle" role="group" aria-label="Show parts as"><button type="button" data-v="list" aria-pressed="${view==="list"}"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M2 3.5h12M2 8h12M2 12.5h12"/></svg>List</button><button type="button" data-v="cards" aria-pressed="${view==="cards"}"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="1"/></svg>Cards</button></div></div>
    <div id="alist"><p class="loading">Loading the catalogue…</p></div></div></div>`;
  loadSA().then(d=>{
    const inp=app.querySelector("#aq"),qx=app.querySelector("#aqx"),amk=app.querySelector("#amk"),amo=app.querySelector("#amo"),ayr=app.querySelector("#ayr"),aty=app.querySelector("#aty"),list=app.querySelector("#alist");
    let mkIx=d.makes.findIndex(m=>m.name===mkName);
    const veh=()=>({mk:mkIx,mo,yr});
    amk.innerHTML=`<option value="">All makes</option>`+d.makes.map((m,ix)=>({m,ix})).sort((a,b)=>a.m.label.localeCompare(b.m.label)).map(({m,ix})=>`<option value="${ix}"${ix===mkIx?" selected":""}>${esc(m.label)}</option>`).join("");
    aty.innerHTML=`<option value="">All part types</option>`+SA_TYPES.filter(t=>d.count[t[0]]).map(t=>`<option value="${t[0]}"${t[0]===code?" selected":""}>${esc(t[2])}</option>`).join("");
    const models=()=>{if(mkIx<0){amo.innerHTML=`<option value="">All models</option>`;amo.disabled=true;mo="";return;}
      const ms=[...new Set(d.items.flatMap(i=>i.apps.filter(a=>a.mk===mkIx).map(a=>a.mo)))].filter(Boolean).sort((a,b)=>a.localeCompare(b));
      if(mo&&!ms.includes(mo))mo="";
      amo.innerHTML=`<option value="">All models</option>`+ms.map(m=>`<option${m===mo?" selected":""}>${esc(m)}</option>`).join("");amo.disabled=false;};
    const nav=()=>{app.querySelector("#anav").innerHTML=`<h4>Part types</h4><a href="#/shock-absorbers" aria-current="${!code}">All parts<span>${d.items.length.toLocaleString("en-US")}</span></a>`+
      SA_TYPES.filter(t=>d.count[t[0]]).map(t=>`<a href="#/shock-absorbers/${SAI[t[0]].slug}" aria-current="${t[0]===code}">${esc(t[2])}<span>${d.count[t[0]].toLocaleString("en-US")}</span></a>`).join("");};
    const head=()=>{const T=SAI[code];app.querySelector(".pagehead h1").textContent=T?T.many:"Shock absorber catalogue";
      app.querySelector(".crumbs").innerHTML=`<a href="#/">Home</a><span>/</span><a href="#/shock-absorber-catalogue">Shock Absorbers</a><span>/</span>`+(T?`<a href="#/shock-absorbers">Catalogue</a><span>/</span><span>${esc(T.many)}</span>`:`<span>Catalogue</span>`);
      document.title=(T?T.many:"Shock absorber catalogue")+" | Stravik";};
    const showX=()=>{qx.hidden=!inp.value;};
    const sync=()=>{const p=new URLSearchParams();if(q)p.set("q",q);if(mkIx>=0)p.set("make",d.makes[mkIx].name);if(mo)p.set("model",mo);if(yr)p.set("year",yr);history.replaceState(null,"","#/shock-absorbers"+(code?"/"+SAI[code].slug:"")+(p.toString()?"?"+p:""));};
    const SORT={s:i=>i.pn,t:i=>(SAI[i.t]?SA_TYPES.findIndex(t=>t[0]===i.t):9)+" "+i.ty+" "+i.sy,o:i=>i.pos,f:i=>-i.apps.length};
    const th=(k,l)=>`<th><button type="button" class="sort" data-sort="${k}" data-dir="${sk===k?(sd>0?"asc":"desc"):""}">${l}</button></th>`;
    const draw=()=>{
      const v=veh(),c=fclean(q);
      let res=d.items.filter(i=>(!code||i.t===code)&&(!saVehOn(v)||i.apps.some(a=>saAppOk(a,v)))&&samatch(i,q));
      if(sk){const f=SORT[sk];res=res.slice().sort((a,b)=>{const x=f(a),y=f(b);return (x<y?-1:x>y?1:a.ord-b.ord)*sd;});}
      else if(c.length>=3)res=res.slice().sort((a,b)=>(b.keys.some(k=>k===c)-a.keys.some(k=>k===c))||a.ord-b.ord);
      app.querySelector("#acount").textContent=`${res.length.toLocaleString("en-US")} ${res.length===1?"part":"parts"}`;
      const page=res.slice(0,shown);
      list.innerHTML=res.length?(view==="list"
        ?`<div class="ftable-wrap"><table class="ftable sa"><thead><tr>${th("s","Stravik no.")}${th("t","Type")}${th("o","Position")}<th>OE numbers</th>${th("f","Vehicle fitment")}</tr></thead><tbody>${page.map(i=>sarow(d,i,q,v)).join("")}</tbody></table></div>`
        :`<div class="fgrid">${page.map(i=>sacard(d,i,q,v)).join("")}</div>`)+
        (res.length>shown?`<div class="more"><button type="button" class="btn line" id="amore">Show more (${(res.length-shown).toLocaleString("en-US")} left)</button></div>`:""):
        `<div class="noresults"><p>No parts match${q?` “${esc(q)}”`:""}${mkIx>=0?` for ${esc(d.makes[mkIx].label)}${mo?" "+esc(mo):""}${yr?" "+yr:""}`:(yr?` for ${yr}`:"")}${code?` in ${esc(SAI[code].many.toLowerCase())}`:""}.</p><p style="margin-top:8px">Check the Stravik or OE number, or send us the vehicle and we'll check for you.</p><p style="margin-top:14px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn line" id="aclear">Clear all filters</button><a class="btn gold" href="#/request${q?"?q="+encodeURIComponent(q):""}">Ask us</a></p></div>`;
      const more=list.querySelector("#amore");if(more)more.onclick=()=>{shown+=STEP();draw();};
      const clr=list.querySelector("#aclear");if(clr)clr.onclick=()=>{q="";mkIx=-1;mo="";yr=0;code="";inp.value="";amk.value="";ayr.value="";aty.value="";models();showX();nav();head();sync();draw();inp.focus();};
    };
    models();nav();head();
    qx.addEventListener("click",()=>{inp.value="";q="";showX();shown=STEP();sync();draw();inp.focus();});
    inp.addEventListener("keydown",e=>{if(e.key==="Escape"&&inp.value){e.preventDefault();qx.click();}});
    let t;inp.addEventListener("input",()=>{showX();clearTimeout(t);t=setTimeout(()=>{q=inp.value.trim();shown=STEP();sync();draw();},180);});
    amk.addEventListener("change",()=>{mkIx=amk.value===""?-1:+amk.value;mo="";models();shown=STEP();sync();draw();});
    amo.addEventListener("change",()=>{mo=amo.value;shown=STEP();sync();draw();});
    ayr.addEventListener("change",()=>{yr=parseInt(ayr.value,10)||0;shown=STEP();sync();draw();});
    aty.addEventListener("change",()=>{code=aty.value;shown=STEP();nav();head();sync();draw();});
    app.querySelector("#anav").addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;e.preventDefault();const s=a.getAttribute("href").split("/")[2]||"";const T=SA_TYPES.find(x=>slug(x[2])===s);code=T?T[0]:"";aty.value=code;shown=STEP();nav();head();sync();draw();});
    app.querySelectorAll(".vtoggle button").forEach(b=>b.addEventListener("click",()=>{
      if(view===b.dataset.v)return;view=b.dataset.v;shown=STEP();
      try{localStorage.setItem("stravik-fview",view);}catch(e){}
      app.querySelectorAll(".vtoggle button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.v===view));draw();}));
    list.addEventListener("click",e=>{
      const s=e.target.closest("button.sort");if(s){const k=s.dataset.sort;if(sk===k)sd=-sd;else{sk=k;sd=1;}draw();return;}
      if(e.target.closest("a,button,input"))return;const tr=e.target.closest("tr[data-href]");if(tr)location.href=tr.dataset.href;});
    draw();
  }).catch(err=>{app.querySelector("#alist").innerHTML=`<div class="noresults"><p>The catalogue didn't load (${esc(err.message)}). Refresh the page to try again.</p></div>`;});
}
function saResults(d,list,q,max,v){
  if(!list.length)return "";const shown=list.slice(0,max);v=v||{mk:-1,mo:"",yr:0};
  return `<div class="rgroup"><h2>Shock absorbers <span>${list.length.toLocaleString("en-US")} ${list.length===1?"part":"parts"}</span></h2>
  <div class="ftable-wrap"><table class="ftable sa"><thead><tr><th>Stravik no.</th><th>Type</th><th>Position</th><th>OE numbers</th><th>Vehicle fitment</th></tr></thead><tbody>${shown.map(x=>sarow(d,x.i,q,v)).join("")}</tbody></table></div>
  ${list.length>max?`<p class="rmore"><a class="btn line" href="#/shock-absorbers?q=${encodeURIComponent(q)}">See all ${list.length.toLocaleString("en-US")} in the shock absorber catalogue</a></p>`:""}</div>`;
}

// ---------- brake catalogue ----------
// Data: brakes.json, published from Supabase (tables stravik_*, function stravik_brake_catalogue()).
// parts: [sv_pn, type, position, size, disc type, (unused), [oe], [wva], [[make index, model, years, position, description]]]
const BRI={};BR_TYPES.forEach(t=>BRI[t[0]]={code:t[0],one:t[1],many:t[2],icon:t[3],slug:slug(t[2])});
const brMkLabel=m=>BR_MKL[m]||MKL[m]||String(m).toLowerCase().replace(/(^|[\s/-])[a-z]/g,c=>c.toUpperCase());
const BR_NOTVEH=new Set(BR_BRANDS.concat(["COMMERCIAL VEHICLES","IMPORT"]));
let BRP=null;
function loadBR(){return viewed(loadBR0);}
function loadBR0(){
  return BRP||(BRP=catJson("/brakes.json").then(raw=>{
    const d={at:raw.at,makes:raw.makes.map(m=>({name:m,label:brMkLabel(m),brand:BR_BRANDS.includes(m),cv:m==="COMMERCIAL VEHICLES",veh:!BR_NOTVEH.has(m)}))};
    d.items=raw.parts.map((p,ord)=>{
      const it={pn:p[0],t:p[1],pos:p[2]||"",sz:p[3]||"",dt:p[4]||"",oe:p[6]||[],wva:p[7]||[],ord,
        apps:(p[8]||[]).map(a=>({mk:a[0],mo:a[1]||"",yr:a[2]||"",pos:a[3]||"",ds:a[4]||""}))};
      it.mks=[...new Set(it.apps.map(a=>a.mk))];
      it.nums=it.oe.concat(it.wva.map(w=>"WVA "+w));
      it.keys=[fclean(it.pn)].concat(it.oe.map(fclean),it.wva.map(fclean));
      const T=BRI[it.t]||{one:"",many:""};
      it.text=[T.one,T.many,it.pos,it.dt,it.sz].concat(it.mks.map(i=>d.makes[i].name+" "+d.makes[i].label),it.apps.map(a=>a.mo+" "+a.yr)).join(" ").toLowerCase();
      return it;});
    d.byPn={};d.items.forEach(i=>d.byPn[i.pn]=i);
    d.count={};d.items.forEach(i=>d.count[i.t]=(d.count[i.t]||0)+1);
    d.mkCount=d.makes.map((m,ix)=>d.items.filter(i=>i.mks.includes(ix)).length);
    return d;
  }).catch(e=>{BRP=null;throw e;}));
}
const brDesc=i=>(BRI[i.t]?BRI[i.t].one:"Brake part")+(i.pos?", "+i.pos.toLowerCase():"")+(i.dt?", "+i.dt.toLowerCase():"");
const brItem=i=>({key:i.pn,no:i.pn,cat:"Brakes",desc:brDesc(i),link:"/part/"+i.pn+"/",kind:"br"});
const brmatch=samatch;
// v.mq: model words typed in Find a part (matched anywhere in the model)
const brAppOk=(a,v)=>saAppOk(a,v)&&(!v.mq||lc(a.mo).includes(v.mq));
const brVehOn=v=>saVehOn(v)||!!v.mq;
function brNums(i,q,max){
  const c=fclean(q),hit=c.length>=3?i.nums.filter(n=>fclean(n).includes(c)):[],nums=hit.concat(i.nums.filter(n=>!hit.includes(n))),shown=nums.slice(0,max),more=nums.length-shown.length;
  return shown.length?shown.map(n=>`<span class="n">${hit.includes(n)?`<mark>${esc(n)}</mark>`:esc(n)}</span>`).join("")+(more>0?`<span class="n nmore">+${more} more</span>`:""):"";
}
function brFits(d,i,v,max){
  const apps=brVehOn(v)?i.apps.filter(a=>brAppOk(a,v)):i.apps;const seen=new Set(),out=[];
  apps.forEach(a=>{const M=d.makes[a.mk];const t=M.cv?esc(a.mo):`<b>${esc(M.label)}</b> ${esc(a.mo)}${a.yr?` <span class="yr">${esc(a.yr)}</span>`:""}`;if(!seen.has(t)){seen.add(t);out.push(t);}});
  return out.length?out.slice(0,max).map(t=>`<span class="fl">${t}</span>`).join("")+(out.length>max?`<span class="n">+${out.length-max} more</span>`:""):`<span class="n">Vehicle details to follow</span>`;
}
function brCartBtn(i,cls){const on=Cart.has(i.pn);
  return `<button type="button" class="fadd${cls?" "+cls:""}" data-cart-key="${esc(i.pn)}" data-item="${esc(JSON.stringify(brItem(i)))}" data-on="${on}" aria-label="${on?"Remove":"Add"} ${esc(i.pn)} ${on?"from":"to"} cart">${on?"✓ In cart":"Add to cart"}</button>`;}
const brSub=i=>[i.dt,i.sz].filter(Boolean).join(" · ");
function brrow(d,i,q,v){
  const T=BRI[i.t]||{one:""};
  return `<tr data-href="/part/${esc(i.pn)}/"><td class="fpn"><a href="/part/${esc(i.pn)}/">${esc(i.pn)}</a>${brCartBtn(i,"inline")}</td>`+
    `<td class="fty"><b>${esc(T.one)}</b>${brSub(i)?`<span>${esc(brSub(i))}</span>`:""}</td>`+
    `<td class="fpos">${esc(i.pos||"Axle")}</td>`+
    `<td class="fnum">${brNums(i,q,4)||"–"}</td>`+
    `<td class="fveh">${brFits(d,i,v,3)}</td></tr>`;
}
function brcard(d,i,q,v){
  const T=BRI[i.t]||{one:"",icon:"pad"},nums=brNums(i,q,4);
  return `<div class="fcell"><a class="fcard" href="/part/${esc(i.pn)}/"><span class="ic">${icon(T.icon)}</span><span class="pn">${esc(i.pn)}</span><span class="ty">${esc(brDesc(i))}</span>`+
    (i.sz?`<span class="veh"><b>Size</b> ${esc(i.sz)}</span>`:"")+
    `<span class="veh sa-fits"><b>Fits</b> ${brFits(d,i,v,2)}</span>`+
    (nums?`<span class="nums"><b>OE</b> ${nums}</span>`:"")+`</a>${brCartBtn(i)}</div>`;
}
// make <select> options, grouped: vehicle makes, then brake system brands
function brMakeOpts(d,sel){
  const o=(f)=>d.makes.map((m,ix)=>({m,ix})).filter(({m})=>f(m)).sort((a,b)=>a.m.label.localeCompare(b.m.label)).map(({m,ix})=>`<option value="${ix}"${ix===sel?" selected":""}>${esc(m.label)}</option>`).join("");
  return `<optgroup label="Vehicle makes">${o(m=>!m.brand)}</optgroup><optgroup label="Brake system brands">${o(m=>m.brand)}</optgroup>`;
}
// the search band on the Braking System product page
function brBand(){
  return `<section class="fband"><div class="wrap">
    <div><div class="kicker">Catalogue</div><h2>Brake catalogue</h2><p id="brov-lede">Brake pads, discs and shoes with their Stravik number, OE numbers, size and the vehicles they fit.</p>
      <div style="margin-top:22px"><a class="btn gold" href="#/brakes">Open the catalogue</a></div></div>
    <form id="brovq" role="search"><label for="brovi">Search the brake catalogue</label><div class="field"><input id="brovi" type="search" autocomplete="off" placeholder="Stravik or OE number, or vehicle"><button type="submit">Search</button></div><small>For example SV2300013, 04465-0K290 or Corolla</small></form>
  </div></section>`;
}
function wireBrBand(){
  const f=app.querySelector("#brovq");if(!f)return;
  f.addEventListener("submit",e=>{e.preventDefault();const q=app.querySelector("#brovi").value.trim();location.hash="#/brakes"+(q?"?q="+encodeURIComponent(q):"");});
  loadBR().then(d=>{const e=app.querySelector("#brov-lede");if(e)e.textContent=`All ${d.items.length.toLocaleString("en-US")} brake pads, discs and shoes with their Stravik number, OE numbers, size and the vehicles they fit.`;}).catch(()=>{});
}
function brPage(slugT,params){
  let q=params.get("q")||"",mkName=params.get("make")||"",mo=params.get("model")||"",yr=parseInt(params.get("year"),10)||0,pos=params.get("pos")||"",view="list",sk="",sd=1;
  try{if(localStorage.getItem("stravik-fview")==="cards")view="cards";}catch(e){}
  const STEP=()=>view==="list"?100:48;let shown=STEP();
  const T0=BR_TYPES.find(t=>slug(t[2])===slugT);let code=T0?T0[0]:"";
  const small=matchMedia("(max-width:600px)").matches;
  const POS=[["front","Front"],["rear","Rear"]];
  app.innerHTML=`<div class="pagehead fhead"><div class="wrap"><div class="crumbs"><a href="#/">Home</a><span>/</span><a href="#/brake-catalogue">Braking System</a><span>/</span><span>Catalogue</span></div><h1>Brake catalogue</h1>
    <p>Brake pads, discs and shoes. Search by Stravik, OE or WVA number, or pick the vehicle make, model and year.</p></div></div>
    <div class="wrap catalog"><aside class="side fside"><nav aria-label="Part types" class="ftypes-nav" id="bnav"></nav></aside>
    <div><div class="fsearch" role="search">
      <label class="fs-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><span class="sr">Search the brake catalogue</span>
        <input id="bq" type="search" autocomplete="off" spellcheck="false" placeholder="${small?"Stravik or OE no., or model":"Search Stravik, OE or WVA no., vehicle or size"}" value="${esc(q)}">
        <button type="button" class="fs-x" id="bqx" aria-label="Clear search"${q?"":" hidden"}>×</button></label>
      <span class="fs-hint">For example SV2300013, 04465-0K290, 29256 or Corolla</span></div>
    <div class="fbar sabar"><div class="fbar-l"><label class="sr" for="bmk">Vehicle make</label><select id="bmk"><option value="">All makes</option></select>
      <label class="sr" for="bmo">Model</label><select id="bmo" disabled><option value="">All models</option></select>
      <label class="sr" for="byr">Year</label><select id="byr"><option value="">Any year</option>${YEARS.map(y=>`<option${y===yr?" selected":""}>${y}</option>`).join("")}</select>
      <label class="sr" for="bpo">Position</label><select id="bpo"><option value="">Front and rear</option>${POS.map(p=>`<option value="${p[0]}"${p[0]===pos?" selected":""}>${p[1]}</option>`).join("")}</select>
      <label class="sr" for="bty">Part type</label><select id="bty"><option value="">All part types</option></select><p class="fcount" id="bcount" aria-live="polite"></p></div>
      <div class="vtoggle" role="group" aria-label="Show parts as"><button type="button" data-v="list" aria-pressed="${view==="list"}"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M2 3.5h12M2 8h12M2 12.5h12"/></svg>List</button><button type="button" data-v="cards" aria-pressed="${view==="cards"}"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="1"/></svg>Cards</button></div></div>
    <div id="blist"><p class="loading">Loading the catalogue…</p></div></div></div>`;
  loadBR().then(d=>{
    const inp=app.querySelector("#bq"),qx=app.querySelector("#bqx"),bmk=app.querySelector("#bmk"),bmo=app.querySelector("#bmo"),byr=app.querySelector("#byr"),bpo=app.querySelector("#bpo"),bty=app.querySelector("#bty"),list=app.querySelector("#blist");
    let mkIx=d.makes.findIndex(m=>m.name===mkName);
    const veh=()=>({mk:mkIx,mo,yr});
    bmk.innerHTML=`<option value="">All makes</option>`+brMakeOpts(d,mkIx);
    bty.innerHTML=`<option value="">All part types</option>`+BR_TYPES.filter(t=>d.count[t[0]]).map(t=>`<option value="${t[0]}"${t[0]===code?" selected":""}>${esc(t[2])}</option>`).join("");
    const models=()=>{if(mkIx<0){bmo.innerHTML=`<option value="">All models</option>`;bmo.disabled=true;mo="";return;}
      const ms=[...new Set(d.items.flatMap(i=>i.apps.filter(a=>a.mk===mkIx).map(a=>a.mo)))].filter(Boolean).sort((a,b)=>a.localeCompare(b));
      if(mo&&!ms.includes(mo))mo="";
      bmo.innerHTML=`<option value="">All models</option>`+ms.map(m=>`<option${m===mo?" selected":""}>${esc(m)}</option>`).join("");bmo.disabled=false;};
    const nav=()=>{app.querySelector("#bnav").innerHTML=`<h4>Part types</h4><a href="#/brakes" aria-current="${!code}">All parts<span>${d.items.length.toLocaleString("en-US")}</span></a>`+
      BR_TYPES.filter(t=>d.count[t[0]]).map(t=>`<a href="#/brakes/${BRI[t[0]].slug}" aria-current="${t[0]===code}">${esc(t[2])}<span>${d.count[t[0]].toLocaleString("en-US")}</span></a>`).join("");};
    const head=()=>{const T=BRI[code];app.querySelector(".pagehead h1").textContent=T?T.many:"Brake catalogue";
      app.querySelector(".crumbs").innerHTML=`<a href="#/">Home</a><span>/</span><a href="#/brake-catalogue">Braking System</a><span>/</span>`+(T?`<a href="#/brakes">Catalogue</a><span>/</span><span>${esc(T.many)}</span>`:`<span>Catalogue</span>`);
      document.title=(T?T.many:"Brake catalogue")+" | Stravik";};
    const showX=()=>{qx.hidden=!inp.value;};
    const sync=()=>{const p=new URLSearchParams();if(q)p.set("q",q);if(mkIx>=0)p.set("make",d.makes[mkIx].name);if(mo)p.set("model",mo);if(yr)p.set("year",yr);if(pos)p.set("pos",pos);history.replaceState(null,"","#/brakes"+(code?"/"+BRI[code].slug:"")+(p.toString()?"?"+p:""));};
    // a part counts as front (or rear) if its own position says so, or one of the fitments does
    const posOk=i=>!pos||lc(i.pos).includes(pos)||i.apps.some(a=>lc(a.pos).includes(pos)||lc(a.ds).includes(pos));
    const SORT={s:i=>i.pn,t:i=>BR_TYPES.findIndex(t=>t[0]===i.t)+" "+i.dt+" "+i.sz,o:i=>i.pos,f:i=>-i.apps.length};
    const th=(k,l)=>`<th><button type="button" class="sort" data-sort="${k}" data-dir="${sk===k?(sd>0?"asc":"desc"):""}">${l}</button></th>`;
    const draw=()=>{
      const v=veh(),c=fclean(q);
      let res=d.items.filter(i=>(!code||i.t===code)&&(!brVehOn(v)||i.apps.some(a=>brAppOk(a,v)))&&posOk(i)&&brmatch(i,q));
      if(sk){const f=SORT[sk];res=res.slice().sort((a,b)=>{const x=f(a),y=f(b);return (x<y?-1:x>y?1:a.ord-b.ord)*sd;});}
      else if(c.length>=3)res=res.slice().sort((a,b)=>(b.keys.some(k=>k===c)-a.keys.some(k=>k===c))||a.ord-b.ord);
      app.querySelector("#bcount").textContent=`${res.length.toLocaleString("en-US")} ${res.length===1?"part":"parts"}`;
      const page=res.slice(0,shown);
      list.innerHTML=res.length?(view==="list"
        ?`<div class="ftable-wrap"><table class="ftable sa br"><thead><tr>${th("s","Stravik no.")}${th("t","Type and size")}${th("o","Position")}<th>OE numbers</th>${th("f","Vehicle fitment")}</tr></thead><tbody>${page.map(i=>brrow(d,i,q,v)).join("")}</tbody></table></div>`
        :`<div class="fgrid">${page.map(i=>brcard(d,i,q,v)).join("")}</div>`)+
        (res.length>shown?`<div class="more"><button type="button" class="btn line" id="bmore">Show more (${(res.length-shown).toLocaleString("en-US")} left)</button></div>`:""):
        `<div class="noresults"><p>No parts match${q?` “${esc(q)}”`:""}${mkIx>=0?` for ${esc(d.makes[mkIx].label)}${mo?" "+esc(mo):""}${yr?" "+yr:""}`:(yr?` for ${yr}`:"")}${pos?` at the ${pos}`:""}${code?` in ${esc(BRI[code].many.toLowerCase())}`:""}.</p><p style="margin-top:8px">Check the Stravik or OE number, or send us the vehicle and we'll check for you.</p><p style="margin-top:14px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn line" id="bclear">Clear all filters</button><a class="btn gold" href="#/request${q?"?q="+encodeURIComponent(q):""}">Ask us</a></p></div>`;
      const more=list.querySelector("#bmore");if(more)more.onclick=()=>{shown+=STEP();draw();};
      const clr=list.querySelector("#bclear");if(clr)clr.onclick=()=>{q="";mkIx=-1;mo="";yr=0;pos="";code="";inp.value="";bmk.value="";byr.value="";bpo.value="";bty.value="";models();showX();nav();head();sync();draw();inp.focus();};
    };
    models();nav();head();
    qx.addEventListener("click",()=>{inp.value="";q="";showX();shown=STEP();sync();draw();inp.focus();});
    inp.addEventListener("keydown",e=>{if(e.key==="Escape"&&inp.value){e.preventDefault();qx.click();}});
    let t;inp.addEventListener("input",()=>{showX();clearTimeout(t);t=setTimeout(()=>{q=inp.value.trim();shown=STEP();sync();draw();},180);});
    bmk.addEventListener("change",()=>{mkIx=bmk.value===""?-1:+bmk.value;mo="";models();shown=STEP();sync();draw();});
    bmo.addEventListener("change",()=>{mo=bmo.value;shown=STEP();sync();draw();});
    byr.addEventListener("change",()=>{yr=parseInt(byr.value,10)||0;shown=STEP();sync();draw();});
    bpo.addEventListener("change",()=>{pos=bpo.value;shown=STEP();sync();draw();});
    bty.addEventListener("change",()=>{code=bty.value;shown=STEP();nav();head();sync();draw();});
    app.querySelector("#bnav").addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;e.preventDefault();const s=a.getAttribute("href").split("/")[2]||"";const T=BR_TYPES.find(x=>slug(x[2])===s);code=T?T[0]:"";bty.value=code;shown=STEP();nav();head();sync();draw();});
    app.querySelectorAll(".vtoggle button").forEach(b=>b.addEventListener("click",()=>{
      if(view===b.dataset.v)return;view=b.dataset.v;shown=STEP();
      try{localStorage.setItem("stravik-fview",view);}catch(e){}
      app.querySelectorAll(".vtoggle button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.v===view));draw();}));
    list.addEventListener("click",e=>{
      const s=e.target.closest("button.sort");if(s){const k=s.dataset.sort;if(sk===k)sd=-sd;else{sk=k;sd=1;}draw();return;}
      if(e.target.closest("a,button,input"))return;const tr=e.target.closest("tr[data-href]");if(tr)location.href=tr.dataset.href;});
    draw();
  }).catch(err=>{app.querySelector("#blist").innerHTML=`<div class="noresults"><p>The catalogue didn't load (${esc(err.message)}). Refresh the page to try again.</p></div>`;});
}
function brResults(d,list,q,max,v){
  if(!list.length)return "";const shown=list.slice(0,max);v=v||{mk:-1,mo:"",yr:0};
  return `<div class="rgroup"><h2>Brakes <span>${list.length.toLocaleString("en-US")} ${list.length===1?"part":"parts"}</span></h2>
  <div class="ftable-wrap"><table class="ftable sa br"><thead><tr><th>Stravik no.</th><th>Type and size</th><th>Position</th><th>OE numbers</th><th>Vehicle fitment</th></tr></thead><tbody>${shown.map(x=>brrow(d,x.i,q,v)).join("")}</tbody></table></div>
  ${list.length>max?`<p class="rmore"><a class="btn line" href="#/brakes?q=${encodeURIComponent(q)}">See all ${list.length.toLocaleString("en-US")} in the brake catalogue</a></p>`:""}</div>`;
}

// ---------- battery catalogue ----------
// Data: batteries.json, published from Supabase (tables stravik_*, function stravik_battery_catalogue()).
// parts: [sv_pn, type, series, case group, case, Ah, CCA (EN), length, width, height, layout, hold-down, drawing, origin, [SAB]]
// vehicles: [make index, model, years, "SAB 646 (alt. 640)", vehicle segment, [recommended part indexes], [alternative-size part indexes]]
// A battery fits a vehicle when its SAB number is the vehicle's recommended size, or its alternative size.
const BTI={};BAT_TYPES.forEach(t=>BTI[t[0]]={code:t[0],one:t[1],many:t[2],icon:t[3],slug:slug(t[2])});
const BAT_SEGS=[["Passenger Cars & SUVs","Cars & SUVs"],["Light Commercial Vehicles","Light commercial"],["Commercial Vehicles","Commercial"],["Tractors & Fork Lifts","Tractors & fork lifts"]];
const BAT_GROUPS=[["DIN (European) cases","European (DIN) case"],["JIS (Asian) cases","Asian (JIS) case"],["Heavy duty","Heavy duty case"]];
const BAT_ORG={Hungary:"EU",Turkey:"K",Tunisia:"TU"};const batOrigin=o=>BAT_ORG[o]||(o||"");
const EU_MARK=`<svg class="eu" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#003399"/>${Array.from({length:12},(_,k)=>{const a=k*Math.PI/6,x=20+13*Math.sin(a),y=20-13*Math.cos(a);return `<path transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(.26)" d="M0-10 2.35-3.24 9.51-3.09 3.8 1.24 5.88 8.09 0 4 -5.88 8.09 -3.8 1.24 -9.51-3.09 -2.35-3.24z" fill="#ffcc00"/>`;}).join("")}<text x="20" y="24.6" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="12" fill="#fff">EU</text></svg>`;
const batOriginHtml=o=>o==="Hungary"?`<span class="borig">${EU_MARK}Made in EU</span>`:o?`<span class="borig">Made in ${esc(batOrigin(o))}</span>`:"";
const batPhoto=i=>batPic(i.t,i.ser,i.box,i.l,i.w,i.h);
let BTP=null;
function loadBAT(){return viewed(loadBAT0);}
function loadBAT0(){
  return BTP||(BTP=fetch("/batteries.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw new Error("Status "+r.status);return r.json();}).then(raw=>{
    const d={at:raw.at,makes:raw.makes.map(m=>({name:m,label:m}))};
    d.items=raw.parts.map((p,ord)=>{
      return {pn:p[0],t:p[1],ser:p[2]||"",grp:p[3]||"",box:p[4]||"",ah:p[5],cca:p[6],l:p[7],w:p[8],h:p[9],lay:p[10]||"",hd:p[11]||"",dwg:p[12]||"",org:p[13]||"",sab:p[14]||[],dsc:p[15]||"",ord,apps:[]};});
    (raw.vehicles||[]).forEach(v=>{const base={mk:v[0],mo:v[1]||"",yr:v[2]||"",sb:v[3]||"",sg:v[4]||""};
      (v[5]||[]).forEach(ix=>{if(d.items[ix])d.items[ix].apps.push(Object.assign({rec:true},base));});
      (v[6]||[]).forEach(ix=>{if(d.items[ix])d.items[ix].apps.push(Object.assign({rec:false},base));});});
    d.items.forEach(it=>{
      it.mks=[...new Set(it.apps.filter(a=>a.rec).map(a=>a.mk))];
      it.keys=[fclean(it.pn)].concat(it.sab.map(fclean));
      const T=BTI[it.t]||{one:"",many:""};
      it.text=[T.one,T.many,it.ser,it.grp,it.box,"case "+it.box,it.ah+"ah",it.cca+"a",batOrigin(it.org),it.org].concat(it.mks.map(i=>d.makes[i].name),it.apps.filter(a=>a.rec).map(a=>a.mo+" "+a.yr)).join(" ").toLowerCase();});
    d.byPn={};d.items.forEach(i=>d.byPn[i.pn]=i);
    d.count={};d.items.forEach(i=>d.count[i.t]=(d.count[i.t]||0)+1);
    d.mkCount=d.makes.map((m,ix)=>d.items.filter(i=>i.mks.includes(ix)).length);
    d.series=[...new Set(d.items.map(i=>i.ser))].filter(Boolean);
    d.vehicles=raw.vehicles||[];
    return d;
  }).catch(e=>{BTP=null;throw e;}));
}
const batDesc=i=>(BTI[i.t]?BTI[i.t].one:"Battery")+" "+i.ah+"Ah "+i.cca+"A";
const batItem=i=>({key:i.pn,no:i.pn,cat:"Batteries",desc:(i.dsc||batDesc(i)+", "+i.box+" case")+(i.sab.length?", SAB "+i.sab.join(" / "):""),link:"/part/"+i.pn+"/",kind:"bat"});
const batmatch=samatch;
// vehicle filter: make index, exact model (catalogue) or model words (Find a part), year, vehicle segment
const batAppOk=(a,v)=>(v.mk<0||a.mk===v.mk)&&(!v.mo||a.mo===v.mo)&&(!v.mq||lc(a.mo).includes(v.mq))&&(!v.sg||a.sg===v.sg)&&yearIn(String(a.yr).replace(/>$/,"–").replace(/^(\d{4})-(\d{2})$/,(m,a1,b)=>a1+"–"+(+b<+a1.slice(2)?"20":a1.slice(0,2))+b),v.yr);
const batVehOn=v=>v.mk>=0||!!v.mo||!!v.mq||!!v.yr||!!v.sg;
function batFits(d,i,v,max){
  const on=batVehOn(v),apps=on?i.apps.filter(a=>batAppOk(a,v)).sort((a,b)=>b.rec-a.rec):i.apps.filter(a=>a.rec);const seen=new Set(),out=[];
  apps.forEach(a=>{const t=`<b>${esc(d.makes[a.mk].label)}</b> ${esc(a.mo)}${a.yr?` <span class="yr">${esc(a.yr)}</span>`:""}${on&&!a.rec?` <span class="altfit">alternative size</span>`:""}`;if(!seen.has(t)){seen.add(t);out.push(t);}});
  return out.length?out.slice(0,max).map(t=>`<span class="fl">${t}</span>`).join("")+(out.length>max?`<span class="n">+${out.length-max} more</span>`:""):`<span class="n">No vehicles listed for SAB ${esc(i.sab.join(" / "))}</span>`;
}
function batCartBtn(i,cls){const on=Cart.has(i.pn);
  return `<button type="button" class="fadd${cls?" "+cls:""}" data-cart-key="${esc(i.pn)}" data-item="${esc(JSON.stringify(batItem(i)))}" data-on="${on}" aria-label="${on?"Remove":"Add"} ${esc(i.pn)} ${on?"from":"to"} cart">${on?"✓ In cart":"Add to cart"}</button>`;}
const batSab=(i,q)=>{const c=fclean(q);return i.sab.map(s=>c.length>=3&&fclean(s)===c?`<mark>${esc(s)}</mark>`:esc(s)).join(" / ");};
function batrow(d,i,q,v){
  const T=BTI[i.t]||{one:""};
  const alt=batVehOn(v)&&!i.apps.some(a=>a.rec&&batAppOk(a,v));
  return `<tr data-href="/part/${esc(i.pn)}/"${alt?' class="altrow"':""}><td class="fpn"><a href="/part/${esc(i.pn)}/">${esc(i.pn)}</a>${alt?`<span class="satag">Alternative size</span>`:batVehOn(v)?`<span class="satag new">Recommended</span>`:""}${batCartBtn(i,"inline")}</td>`+
    `<td class="fty"><b>${esc(T.one)}</b><span>${esc(i.ser)}</span></td>`+
    `<td class="fbx"><b>${esc(i.box)}</b><span>${esc(i.l)} × ${esc(i.w)} × ${esc(i.h)} mm</span></td>`+
    `<td class="fah"><b>${esc(i.ah)} Ah</b><span>${esc(i.cca)} A (EN)</span></td>`+
    `<td class="fext">${batSab(i,q)||"–"}<span class="borg">${esc(batOrigin(i.org))}</span></td>`+
    `<td class="fveh">${batFits(d,i,v,3)}</td></tr>`;
}
function batcard(d,i,q,v){
  const T=BTI[i.t]||{one:""},ph=batPhoto(i),on=batVehOn(v),alt=on&&!i.apps.some(a=>a.rec&&batAppOk(a,v));
  return `<div class="fcell"><a class="fcard bcard" href="/part/${esc(i.pn)}/"><span class="bph">${on?`<span class="bfit${alt?" alt":""}">${alt?"Alternative size":"Recommended"}</span>`:""}${ph?`<img src="${ph}" alt="" loading="lazy">`:`<span class="ic">${icon("battery")}</span>`}</span><span class="pn">${esc(i.pn)}</span><span class="ty">${esc(T.one)}, ${esc(i.ser)}</span>`+
    `<span class="veh"><b>${esc(i.ah)} Ah · ${esc(i.cca)} A (EN)</b> · case ${esc(i.box)} · ${esc(i.l)}×${esc(i.w)}×${esc(i.h)} mm</span>`+
    `<span class="veh"><b>SAB</b> ${batSab(i,q)||"–"} · ${esc(batOrigin(i.org))}</span>`+
    `<span class="veh sa-fits"><b>Fits</b> ${batFits(d,i,v,2)}</span></a>${batCartBtn(i)}</div>`;
}
// SMF label artwork, the same for every series: name, colour band, battery mock-up, front label
const BAT_LABELS=[["SMF","Gold band","mock_gold","art_front_gold"]];
const BAT_TOPS=[["art_top_115","Top label · 115 × 65 mm","Barcode and rating, installation date, charge indicator and warnings. Same on every series.",470],["art_top_55","Top label · 55 × 65 mm","SMF battery, sealed maintenance free (EN, FR, PT, AR). Same on every series.",240]];
function batOverview(){
  app.innerHTML=`<div class="pagehead"><div class="wrap">
    <div class="crumbs"><a href="#/">Home</a><span>/</span><a href="#/products">Our products</a><span>/</span><span>Batteries</span></div>
    <h1>Batteries</h1><p>SMF, EFB, AGM and heavy duty starter batteries under the Stravik name, for cars, bakkies, trucks, buses and tractors.</p>
    <div class="tabs" role="list">${prodTabs("batteries")}</div></div></div>
  <section class="fband"><div class="wrap">
    <div><div class="kicker">Catalogue</div><h2>Battery catalogue</h2><p id="bov-lede">Every Stravik battery with its SAB number, case, capacity, cold cranking amps and the vehicles it fits.</p>
      <div style="margin-top:22px"><a class="btn gold" href="/batteries/">Open the catalogue</a></div></div>
    <form id="bovq" role="search"><label for="bovi">Search the battery catalogue</label><div class="field"><input id="bovi" type="search" autocomplete="off" placeholder="Stravik or SAB number, case, Ah or vehicle"><button type="submit">Search</button></div><small>For example SVPDH013, 646, L3, 70Ah or Hilux</small></form>
  </div></section>
  <section class="block"><div class="wrap" id="bov-body"><p class="loading">Loading the catalogue…</p></div></section>`;
  app.querySelector("#bovq").addEventListener("submit",e=>{e.preventDefault();const q=app.querySelector("#bovi").value.trim();location.hash="#/batteries"+(q?"?q="+encodeURIComponent(q):"");});
  loadBAT().then(d=>{
    app.querySelector("#bov-lede").textContent=`All ${d.items.length} Stravik batteries with their SAB number, case, capacity, cold cranking amps and the vehicles they fit.`;
    const dw=Object.entries(BAT_DWG);
    app.querySelector("#bov-body").innerHTML=`<div class="group"><h2>Battery types<span>${d.items.length} batteries</span></h2><div class="grid">${BAT_TYPES.filter(t=>d.count[t[0]]).map(t=>{const T=BTI[t[0]];return `<a class="card" href="#/batteries/${T.slug}"><span class="ic">${icon(T.icon)}</span><h3>${esc(T.many)}</h3><p>${d.count[t[0]]} in the catalogue</p></a>`;}).join("")}</div></div>`+
      `<div class="group"><h2>Series</h2><div class="mkgrid">${d.series.map(s=>`<a class="mk" href="#/batteries?series=${encodeURIComponent(s)}">${esc(s)}<span>${d.items.filter(i=>i.ser===s).length}</span></a>`).join("")}</div></div>`+
      `<div class="group"><h2>Find by vehicle make<span>${d.makes.length} makes</span></h2><div class="mkgrid">${d.makes.map((m,ix)=>({m,ix})).sort((a,b)=>a.m.label.localeCompare(b.m.label)).map(({m,ix})=>`<a class="mk" href="#/batteries?make=${encodeURIComponent(m.name)}">${esc(m.label)}<span>${d.mkCount[ix]}</span></a>`).join("")}</div></div>`+
      `<div class="group"><h2>Case drawings<span>${dw.length} cases</span></h2><div class="dwgrid">${dw.map(([k,v])=>`<a class="dwc" href="#/batteries?dwg=${k}"><img src="/assets/img/batteries/dwg/${k}-thumb.webp" alt="${esc(v[0])} drawing" loading="lazy"><b>${esc(k)} · ${esc(v[0])}</b><span>${v[1].join(" × ")} mm · ${d.items.filter(i=>i.dwg===k).length} batteries</span></a>`).join("")}</div></div>`+
      `<div class="group" style="margin-bottom:0"><h2>Battery guide</h2><div class="bguide">
        <figure><img src="/assets/img/batteries/terminal-layouts.png" alt="Terminal layouts 0, 1, 3, 4 and 6 seen from above" loading="lazy"><figcaption><b>Terminal layout</b> Position of the positive (+) and negative (−) terminals seen from above. "0 / 1" means the battery comes in both layouts.</figcaption></figure>
        <figure><img src="/assets/img/batteries/terminal-types.png" alt="Terminal types 1 and 3 with dimensions" loading="lazy"><figcaption><b>Terminal types</b> Terminal types 1 and 3, dimensions in mm.</figcaption></figure>
        <figure><img src="/assets/img/batteries/holddowns.png" alt="Hold-down base ledges B01, B03, B13 and B14" loading="lazy"><figcaption><b>Hold-down</b> Base ledges used to clamp the battery in the vehicle, dimensions in mm.</figcaption></figure>
        <figure><img src="/assets/img/batteries/holddown-b00.png" alt="Hold-down B00, no base ledge" loading="lazy"><figcaption><b>Hold-down B00</b> No base ledge: the battery is clamped from the top.</figcaption></figure></div></div>`+
      `<div class="group" style="margin:40px 0 0"><h2>Label artwork<span>SMF batteries</span></h2><p class="pp-note">The Platinum, Gold and Silver series share one label, with a gold band and the SMF tab.</p>
        <div class="blabels">${BAT_LABELS.map(l=>`<figure class="blab"><img class="bmock" src="/assets/img/batteries/${l[2]}.webp" alt="Stravik ${esc(l[0])} battery" loading="lazy"><figcaption><b>${esc(l[0])}</b><span>${esc(l[1])}</span></figcaption><a href="/assets/img/batteries/labels/${l[3]}.webp" target="_blank" rel="noopener"><img src="/assets/img/batteries/labels/${l[3]}.webp" alt="${esc(l[0])} front label" loading="lazy"></a><small>Front label · 267 × 100 mm</small></figure>`).join("")}</div>
        <div class="btops">${BAT_TOPS.map(l=>`<figure class="btop" style="max-width:${l[3]}px"><a href="/assets/img/batteries/labels/${l[0]}.webp" target="_blank" rel="noopener"><img src="/assets/img/batteries/labels/${l[0]}.webp" alt="${esc(l[1])}" loading="lazy"></a><figcaption><b>${esc(l[1])}</b> ${esc(l[2])}</figcaption></figure>`).join("")}</div></div>`;
  }).catch(err=>{app.querySelector("#bov-body").innerHTML=`<div class="noresults"><p>The catalogue didn't load (${esc(err.message)}). Refresh the page to try again.</p></div>`;});
}
function batPage(slugT,params){
  let q=params.get("q")||"",mkName=params.get("make")||"",mo=params.get("model")||"",yr=parseInt(params.get("year"),10)||0,sg=params.get("seg")||"",ser=params.get("series")||"",grp=params.get("case")||"",org=params.get("origin")||"",dwg=params.get("dwg")||"",view="list",sk="",sd=1;
  try{if(localStorage.getItem("stravik-fview")==="cards")view="cards";}catch(e){}
  const STEP=()=>view==="list"?100:48;let shown=STEP();
  const T0=BAT_TYPES.find(t=>slug(t[2])===slugT);let code=T0?T0[0]:"";
  const small=matchMedia("(max-width:600px)").matches;
  app.innerHTML=`<div class="pagehead fhead"><div class="wrap"><div class="crumbs"><a href="#/">Home</a><span>/</span><a href="#/products/batteries">Batteries</a><span>/</span><span>Catalogue</span></div><h1>Battery catalogue</h1>
    <p>Search by Stravik or SAB number, case, capacity or vehicle, or pick the vehicle make, model and year. Vehicle applications from the South African market (SABAT).</p></div></div>
    <div class="wrap catalog"><aside class="side fside"><nav aria-label="Battery types" class="ftypes-nav" id="tnav"></nav></aside>
    <div><div class="fsearch" role="search">
      <label class="fs-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><span class="sr">Search the battery catalogue</span>
        <input id="tq" type="search" autocomplete="off" spellcheck="false" placeholder="${small?"Stravik or SAB no., case or vehicle":"Search Stravik or SAB number, case, Ah, CCA or vehicle"}" value="${esc(q)}">
        <button type="button" class="fs-x" id="tqx" aria-label="Clear search"${q?"":" hidden"}>×</button></label>
      <span class="fs-hint">For example SVPDH013, 646, L3, 70Ah, 800A or Corolla</span></div>
    <div class="fbar sabar bbar"><div class="fbar-l"><label class="sr" for="tmk">Vehicle make</label><select id="tmk"><option value="">All makes</option></select>
      <label class="sr" for="tmo">Model</label><select id="tmo" disabled><option value="">All models</option></select>
      <label class="sr" for="tyr">Year</label><select id="tyr"><option value="">Any year</option>${YEARS.map(y=>`<option${y===yr?" selected":""}>${y}</option>`).join("")}</select>
      <label class="sr" for="tsg">Vehicle type</label><select id="tsg"><option value="">All vehicle types</option>${BAT_SEGS.map(s=>`<option value="${esc(s[0])}"${s[0]===sg?" selected":""}>${esc(s[1])}</option>`).join("")}</select>
      <label class="sr" for="tse">Series</label><select id="tse"><option value="">All series</option></select>
      <label class="sr" for="tgr">Case</label><select id="tgr"><option value="">All cases</option>${BAT_GROUPS.map(s=>`<option value="${esc(s[0])}"${s[0]===grp?" selected":""}>${esc(s[1])}</option>`).join("")}</select>
      <label class="sr" for="tor">Origin</label><select id="tor"><option value="">All origins</option>${[["Hungary","EU"],["Turkey","K"],["Tunisia","TU"]].map(s=>`<option value="${s[0]}"${s[0]===org?" selected":""}>Made in ${s[1]}</option>`).join("")}</select>
      <p class="fcount" id="tcount" aria-live="polite"></p></div>
      <div class="vtoggle" role="group" aria-label="Show batteries as"><button type="button" data-v="list" aria-pressed="${view==="list"}"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M2 3.5h12M2 8h12M2 12.5h12"/></svg>List</button><button type="button" data-v="cards" aria-pressed="${view==="cards"}"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="1"/></svg>Cards</button></div></div>
    <div id="tveh"></div><div id="tdw"></div>
    <div id="tlist"><p class="loading">Loading the catalogue…</p></div></div></div>`;
  loadBAT().then(d=>{
    const inp=app.querySelector("#tq"),qx=app.querySelector("#tqx"),tmk=app.querySelector("#tmk"),tmo=app.querySelector("#tmo"),tyr=app.querySelector("#tyr"),tsg=app.querySelector("#tsg"),tse=app.querySelector("#tse"),tgr=app.querySelector("#tgr"),tor=app.querySelector("#tor"),list=app.querySelector("#tlist");
    let mkIx=d.makes.findIndex(m=>m.name===mkName);
    const veh=()=>({mk:mkIx,mo,yr,sg});
    tmk.innerHTML=`<option value="">All makes</option>`+d.makes.map((m,ix)=>({m,ix})).sort((a,b)=>a.m.label.localeCompare(b.m.label)).map(({m,ix})=>`<option value="${ix}"${ix===mkIx?" selected":""}>${esc(m.label)}</option>`).join("");
    tse.innerHTML=`<option value="">All series</option>`+d.series.map(s=>`<option${s===ser?" selected":""}>${esc(s)}</option>`).join("");
    const models=()=>{if(mkIx<0){tmo.innerHTML=`<option value="">All models</option>`;tmo.disabled=true;mo="";return;}
      const ms=[...new Set(d.items.flatMap(i=>i.apps.filter(a=>a.mk===mkIx&&(!sg||a.sg===sg)).map(a=>a.mo)))].filter(Boolean).sort((a,b)=>a.localeCompare(b));
      if(mo&&!ms.includes(mo))mo="";
      tmo.innerHTML=`<option value="">All models</option>`+ms.map(m=>`<option${m===mo?" selected":""}>${esc(m)}</option>`).join("");tmo.disabled=false;};
    const nav=()=>{app.querySelector("#tnav").innerHTML=`<h4>Battery types</h4><a href="/batteries/" aria-current="${!code}">All batteries<span>${d.items.length}</span></a>`+
      BAT_TYPES.filter(t=>d.count[t[0]]).map(t=>`<a href="#/batteries/${BTI[t[0]].slug}" aria-current="${t[0]===code}">${esc(t[2])}<span>${d.count[t[0]]}</span></a>`).join("");};
    const head=()=>{const T=BTI[code];app.querySelector(".pagehead h1").textContent=T?T.many:"Battery catalogue";
      app.querySelector(".crumbs").innerHTML=`<a href="#/">Home</a><span>/</span><a href="#/products/batteries">Batteries</a><span>/</span>`+(T?`<a href="/batteries/">Catalogue</a><span>/</span><span>${esc(T.many)}</span>`:`<span>Catalogue</span>`);
      document.title=(T?T.many:"Battery catalogue")+" | Stravik";};
    const dwBox=()=>{const box=app.querySelector("#tdw"),D=BAT_DWG[dwg];
      box.innerHTML=D?`<div class="dwsel"><img src="/assets/img/batteries/dwg/${dwg}-thumb.webp" alt=""><div><b>Case drawing ${esc(dwg)} · ${esc(D[0])}</b><span>${D[1].join(" × ")} mm. Showing the batteries built on this case.</span><a href="/assets/img/batteries/dwg/${dwg}.jpg" target="_blank" rel="noopener">Open the drawing</a></div><button type="button" class="btn line" id="tdwx">Show all cases</button></div>`:"";
      const x=box.querySelector("#tdwx");if(x)x.onclick=()=>{dwg="";dwBox();shown=STEP();sync();draw();};};
    const showX=()=>{qx.hidden=!inp.value;};
    const sync=()=>{const p=new URLSearchParams();if(q)p.set("q",q);if(mkIx>=0)p.set("make",d.makes[mkIx].name);if(mo)p.set("model",mo);if(yr)p.set("year",yr);if(sg)p.set("seg",sg);if(ser)p.set("series",ser);if(grp)p.set("case",grp);if(org)p.set("origin",org);if(dwg)p.set("dwg",dwg);history.replaceState(null,"","#/batteries"+(code?"/"+BTI[code].slug:"")+(p.toString()?"?"+p:""));};
    const SORT={s:i=>i.pn,t:i=>BAT_TYPES.findIndex(t=>t[0]===i.t)+" "+i.ser,b:i=>i.l*1000+i.w,a:i=>i.ah,x:i=>(i.sab[0]||"").padStart(5,"0"),f:i=>-i.apps.length};
    const th=(k,l)=>`<th><button type="button" class="sort" data-sort="${k}" data-dir="${sk===k?(sd>0?"asc":"desc"):""}">${l}</button></th>`;
    const draw=()=>{
      const v=veh(),c=fclean(q);
      let res=d.items.filter(i=>(!code||i.t===code)&&(!ser||i.ser===ser)&&(!grp||i.grp===grp)&&(!org||i.org===org)&&(!dwg||i.dwg===dwg)&&(!batVehOn(v)||i.apps.some(a=>batAppOk(a,v)))&&batmatch(i,q));
      if(batVehOn(v)&&!sk)res=res.slice().sort((a,b)=>(b.apps.some(x=>x.rec&&batAppOk(x,v))-a.apps.some(x=>x.rec&&batAppOk(x,v)))||a.ord-b.ord);
      if(sk){const f=SORT[sk];res=res.slice().sort((a,b)=>{const x=f(a),y=f(b);return (x<y?-1:x>y?1:a.ord-b.ord)*sd;});}
      else if(c.length>=3&&!batVehOn(v))res=res.slice().sort((a,b)=>(b.keys.some(k=>k===c)-a.keys.some(k=>k===c))||a.ord-b.ord);
      app.querySelector("#tcount").textContent=`${res.length} ${res.length===1?"battery":"batteries"}`;
      const vs=mkIx>=0&&mo?[...new Set(d.items.flatMap(i=>i.apps.filter(a=>a.mk===mkIx&&a.mo===mo&&(!yr||batAppOk(a,v))).map(a=>a.sb)))]:[];
      const nRec=res.filter(i=>i.apps.some(a=>a.rec&&batAppOk(a,v))).length;
      app.querySelector("#tveh").innerHTML=vs.length?`<div class="dwsel vsel"><div><b>${esc(d.makes[mkIx].label)} ${esc(mo)}${yr?" "+yr:""}</b><span>Battery size ${esc(vs.join("; "))}. ${nRec} recommended ${nRec===1?"battery":"batteries"}${res.length>nRec?`, ${res.length-nRec} in the alternative size`:""}.</span></div></div>`:"";
      const page=res.slice(0,shown);
      list.innerHTML=res.length?(view==="list"
        ?`<div class="ftable-wrap"><table class="ftable sa bat"><thead><tr>${th("s","Stravik no.")}${th("t","Type and series")}${th("b","Case and size")}${th("a","Ah and CCA")}${th("x","SAB and origin")}${th("f","Vehicle fitment")}</tr></thead><tbody>${page.map(i=>batrow(d,i,q,v)).join("")}</tbody></table></div>`
        :`<div class="fgrid">${page.map(i=>batcard(d,i,q,v)).join("")}</div>`)+
        (res.length>shown?`<div class="more"><button type="button" class="btn line" id="tmore">Show more (${res.length-shown} left)</button></div>`:""):
        `<div class="noresults"><p>No batteries match${q?` “${esc(q)}”`:""}${mkIx>=0?` for ${esc(d.makes[mkIx].label)}${mo?" "+esc(mo):""}${yr?" "+yr:""}`:(yr?` for ${yr}`:"")}.</p><p style="margin-top:8px">Check the Stravik or SAB number, or send us the vehicle and we'll find the right battery.</p><p style="margin-top:14px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn line" id="tclear">Clear all filters</button><a class="btn gold" href="#/request${q?"?q="+encodeURIComponent(q):""}">Ask us</a></p></div>`;
      const more=list.querySelector("#tmore");if(more)more.onclick=()=>{shown+=STEP();draw();};
      const clr=list.querySelector("#tclear");if(clr)clr.onclick=()=>{q="";mkIx=-1;mo="";yr=0;sg="";ser="";grp="";org="";dwg="";code="";inp.value="";tmk.value="";tyr.value="";tsg.value="";tse.value="";tgr.value="";tor.value="";models();showX();nav();head();dwBox();sync();draw();inp.focus();};
    };
    models();nav();head();dwBox();
    qx.addEventListener("click",()=>{inp.value="";q="";showX();shown=STEP();sync();draw();inp.focus();});
    inp.addEventListener("keydown",e=>{if(e.key==="Escape"&&inp.value){e.preventDefault();qx.click();}});
    let t;inp.addEventListener("input",()=>{showX();clearTimeout(t);t=setTimeout(()=>{q=inp.value.trim();shown=STEP();sync();draw();},180);});
    tmk.addEventListener("change",()=>{mkIx=tmk.value===""?-1:+tmk.value;mo="";models();shown=STEP();sync();draw();});
    tmo.addEventListener("change",()=>{mo=tmo.value;shown=STEP();sync();draw();});
    tyr.addEventListener("change",()=>{yr=parseInt(tyr.value,10)||0;shown=STEP();sync();draw();});
    tsg.addEventListener("change",()=>{sg=tsg.value;models();shown=STEP();sync();draw();});
    tse.addEventListener("change",()=>{ser=tse.value;shown=STEP();sync();draw();});
    tgr.addEventListener("change",()=>{grp=tgr.value;shown=STEP();sync();draw();});
    tor.addEventListener("change",()=>{org=tor.value;shown=STEP();sync();draw();});
    app.querySelector("#tnav").addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;e.preventDefault();const s=a.getAttribute("href").split("/")[2]||"";const T=BAT_TYPES.find(x=>slug(x[2])===s);code=T?T[0]:"";shown=STEP();nav();head();sync();draw();});
    app.querySelectorAll(".vtoggle button").forEach(b=>b.addEventListener("click",()=>{
      if(view===b.dataset.v)return;view=b.dataset.v;shown=STEP();
      try{localStorage.setItem("stravik-fview",view);}catch(e){}
      app.querySelectorAll(".vtoggle button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.v===view));draw();}));
    list.addEventListener("click",e=>{
      const s=e.target.closest("button.sort");if(s){const k=s.dataset.sort;if(sk===k)sd=-sd;else{sk=k;sd=1;}draw();return;}
      if(e.target.closest("a,button,input"))return;const tr=e.target.closest("tr[data-href]");if(tr)location.href=tr.dataset.href;});
    draw();
  }).catch(err=>{app.querySelector("#tlist").innerHTML=`<div class="noresults"><p>The catalogue didn't load (${esc(err.message)}). Refresh the page to try again.</p></div>`;});
}
function batResults(d,list,q,max,v){
  if(!list.length)return "";const shown=list.slice(0,max);v=v||{mk:-1,mo:"",yr:0};
  return `<div class="rgroup"><h2>Batteries <span>${list.length} ${list.length===1?"battery":"batteries"}</span></h2>
  <div class="ftable-wrap"><table class="ftable sa bat"><thead><tr><th>Stravik no.</th><th>Type and series</th><th>Case and size</th><th>Ah and CCA</th><th>SAB and origin</th><th>Vehicle fitment</th></tr></thead><tbody>${shown.map(x=>batrow(d,x.i,q,v)).join("")}</tbody></table></div>
  ${list.length>max?`<p class="rmore"><a class="btn line" href="/batteries/catalogue/?q=${encodeURIComponent(q)}">See all ${list.length} in the battery catalogue</a></p>`:""}</div>`;
}

// ---------- gas spring catalogue ----------
// Data: gas-springs.json, published from Supabase (tables stravik_*, function stravik_gas_spring_catalogue()).
// parts: [sv_pn, type, extended length, stroke, force N, rod Ø, body Ø, position, [oe], [cross-references], [[make index, model, years, position, detail]]]
const GSI={};GS_TYPES.forEach(t=>GSI[t[0]]={code:t[0],one:t[1],many:t[2],slug:t[3],short:t[2].replace(/ gas springs$/,"")});
let GSP=null;
function loadGS(){return viewed(loadGS0);}
function loadGS0(){
  return GSP||(GSP=catJson("/gas-springs.json").then(raw=>{
    const d={at:raw.at,makes:raw.makes.map(m=>({name:m,label:m}))};
    d.items=raw.parts.map((p,ord)=>{
      const it={pn:p[0],t:p[1],len:p[2],stroke:p[3],force:p[4],rod:p[5]||"",body:p[6]||"",pos:p[7]||"",oe:p[8]||[],xr:p[9]||[],ord,
        apps:(p[10]||[]).map(a=>({mk:a[0],mo:a[1]||"",yr:a[2]||"",pos:a[3]||"",ds:a[4]||""}))};
      it.mks=[...new Set(it.apps.map(a=>a.mk))];
      it.nums=it.oe.concat(it.xr);
      it.keys=[fclean(it.pn)].concat(it.nums.map(fclean));
      const T=GSI[it.t]||{one:""};
      it.text=[T.one,it.pos,"gas spring","gas strut"].concat(it.mks.map(i=>d.makes[i].name),it.apps.map(a=>a.mo+" "+a.yr+" "+a.pos)).join(" ").toLowerCase();
      return it;});
    d.byPn={};d.items.forEach(i=>d.byPn[i.pn]=i);
    d.count={};d.items.forEach(i=>d.count[i.t]=(d.count[i.t]||0)+1);
    d.mkCount=d.makes.map((m,ix)=>d.items.filter(i=>i.mks.includes(ix)).length);
    return d;
  }).catch(e=>{GSP=null;throw e;}));
}
const gsDesc=i=>(GSI[i.t]?GSI[i.t].one:"Gas spring")+(i.len?", "+i.len+" mm":"");
const gsItem=i=>({key:i.pn,no:i.pn,cat:"Gas Springs",desc:gsDesc(i)+(i.force?", "+i.force+" N":""),link:"/part/"+i.pn+"/",kind:"gs"});
const gsmatch=samatch;
const gsAppOk=saAppOk,gsVehOn=saVehOn;
const gsArt=(i,w,h)=>{const o=GS_SPRING({len:i.len,stroke:i.stroke,rod:i.rod,body:i.body,scale:w/1000,tk:3.6,cy:h/2,id:"c"+i.ord});return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMinYMid meet" aria-hidden="true">${o.svg}</svg>`;};
function gsNums(i,q,max){
  const c=fclean(q),hit=c.length>=3?i.nums.filter(n=>fclean(n).includes(c)):[],nums=hit.concat(i.oe.filter(n=>!hit.includes(n))),shown=nums.slice(0,max),more=i.nums.length-shown.length;
  return shown.length?shown.map(n=>`<span class="n">${hit.includes(n)?`<mark>${esc(n)}</mark>`:esc(n)}</span>`).join("")+(more>0?`<span class="n nmore">+${more} more</span>`:""):"";
}
function gsFits(d,i,v,max){
  const apps=gsVehOn(v)?i.apps.filter(a=>gsAppOk(a,v)):i.apps;const seen=new Set(),out=[];
  apps.forEach(a=>{const t=`<b>${esc(d.makes[a.mk].label)}</b> ${esc(ssCase(a.mo))}${a.yr?` <span class="yr">${esc(a.yr)}</span>`:""}`;if(!seen.has(t)){seen.add(t);out.push(t);}});
  return out.length?out.slice(0,max).map(t=>`<span class="fl">${t}</span>`).join("")+(out.length>max?`<span class="n">+${out.length-max} more</span>`:""):`<span class="n">Vehicle details to follow</span>`;
}
function gsCartBtn(i,cls){const on=Cart.has(i.pn);
  return `<button type="button" class="fadd${cls?" "+cls:""}" data-cart-key="${esc(i.pn)}" data-item="${esc(JSON.stringify(gsItem(i)))}" data-on="${on}" aria-label="${on?"Remove":"Add"} ${esc(i.pn)} ${on?"from":"to"} cart">${on?"✓ In cart":"Add to cart"}</button>`;}
const gsSize=i=>[i.len?i.len+" mm":"",i.stroke?i.stroke+" mm stroke":""].filter(Boolean).join(" · ");
function gsrow(d,i,q,v){
  const T=GSI[i.t]||{short:""};
  return `<tr data-href="/part/${esc(i.pn)}/"><td class="fpn"><a href="/part/${esc(i.pn)}/">${esc(i.pn)}</a>${gsCartBtn(i,"inline")}</td>`+
    `<td class="fty"><b>${esc(T.short)}</b><span>${esc(i.pos)}</span></td>`+
    `<td class="fbx"><b>${esc(i.len||"–")} mm</b><span>${esc(i.stroke||"–")} mm stroke</span></td>`+
    `<td class="fah"><b>${i.force?esc(i.force)+" N":"–"}</b><span>Ø ${esc(i.rod||"–")} / ${esc(i.body||"–")} mm</span></td>`+
    `<td class="fnum">${gsNums(i,q,3)||"–"}</td>`+
    `<td class="fveh">${gsFits(d,i,v,3)}</td></tr>`;
}
function gscard(d,i,q,v){
  const T=GSI[i.t]||{one:""},nums=gsNums(i,q,3);
  return `<div class="fcell"><a class="fcard bcard" href="/part/${esc(i.pn)}/"><span class="gsart">${gsArt(i,300,46)}</span><span class="pn">${esc(i.pn)}</span><span class="ty">${esc(T.one)}${i.pos?", "+esc(i.pos.toLowerCase()):""}</span>`+
    `<span class="veh"><b>${esc(gsSize(i))}</b>${i.force?` · ${esc(i.force)} N`:""} · Ø ${esc(i.rod||"–")} / ${esc(i.body||"–")} mm</span>`+
    (nums?`<span class="nums"><b>OE / ref.</b> ${nums}</span>`:"")+
    `<span class="veh sa-fits"><b>Fits</b> ${gsFits(d,i,v,2)}</span></a>${gsCartBtn(i)}</div>`;
}
function gsBandHtml(){
  return `<section class="fband gsband"><div class="wrap">
    <div><div class="kicker">Catalogue</div><h2>Gas spring catalogue</h2><p id="gov-lede">Gas springs for boots, tailgates, bonnets and rear windows, matched to OE length, stroke and force.</p>
      <div style="margin-top:22px;display:flex;gap:12px;flex-wrap:wrap"><a class="btn gold" href="#/gas-springs">Open the catalogue</a></div></div>
    <div class="gsband-r"><img class="gshero" src="/assets/img/gas-springs-hero.svg" alt="" aria-hidden="true">
    <form id="govq" role="search"><label for="govi">Search the gas spring catalogue</label><div class="field"><input id="govi" type="search" autocomplete="off" placeholder="Stravik, OE or cross-reference number, or vehicle"><button type="submit">Search</button></div><small>For example SBGS0002, 51233400352, SG402055 or Golf</small></form></div>
  </div></section>`;
}
function gsOverview(){
  app.innerHTML=`<div class="pagehead"><div class="wrap">
    <div class="crumbs"><a href="#/">Home</a><span>/</span><a href="#/products">Our products</a><span>/</span><span>Gas Springs</span></div>
    <h1>Gas Springs</h1><p>Stravik gas springs hold boots, tailgates, bonnets and rear windows open, matched to OE length, stroke and force.</p>
    <div class="tabs" role="list">${prodTabs("gas-springs")}</div></div></div>
  ${gsBandHtml()}
  <section class="block"><div class="wrap" id="gov-body"><p class="loading">Loading the catalogue…</p></div></section>`;
  app.querySelector("#govq").addEventListener("submit",e=>{e.preventDefault();const q=app.querySelector("#govi").value.trim();location.hash="#/gas-springs"+(q?"?q="+encodeURIComponent(q):"");});
  loadGS().then(d=>{
    if(pfilt()&&!d.items.length){app.querySelector("#gov-body").innerHTML=notMine("Gas springs");return;}
    app.querySelector("#gov-lede").textContent=`All ${d.items.length.toLocaleString("en-US")} Stravik gas springs with their OE and cross-reference numbers, length, stroke, force and the vehicles they fit.`;
    const g=GS_SPRING({len:480,stroke:190,rod:"8",body:"18",scale:1,cy:62,pad:20,dims:true,id:"ovg"});
    app.querySelector("#gov-body").innerHTML=`<div class="group"><h2>Fitting positions<span>${d.items.length.toLocaleString("en-US")} gas springs</span></h2><div class="grid">${GS_TYPES.filter(t=>d.count[t[0]]).map(t=>{const T=GSI[t[0]];return `<a class="card" href="#/gas-springs/${T.slug}"><span class="ic">${icon("sa_gas")}</span><h3>${esc(T.many)}</h3><p>${d.count[t[0]].toLocaleString("en-US")} in the catalogue</p></a>`;}).join("")}</div></div>`+
      `<div class="group"><h2>Find by vehicle make<span>${mkN(d)} makes</span></h2><div class="mkgrid">${d.makes.map((m,ix)=>({m,ix})).filter(x=>mkOn(d,x.ix)).sort((a,b)=>a.m.label.localeCompare(b.m.label)).map(({m,ix})=>`<a class="mk" href="#/gas-springs?make=${encodeURIComponent(m.name)}">${esc(m.label)}<span>${d.mkCount[ix]}</span></a>`).join("")}</div></div>`+
      `<div class="group" style="margin-bottom:0"><h2>Measuring guide</h2><div class="gsguide"><div class="gsdraw"><svg viewBox="0 0 ${g.w} ${g.h+10}" role="img" aria-label="Gas spring dimensions: A extended length, B stroke, rod and body diameter">${g.svg}</svg></div>
        <div><p>If the old gas spring has no readable number, match it by its dimensions:</p><ul class="checks"><li><b>A, extended length:</b> centre to centre of the end fittings, fully extended</li><li><b>B, stroke:</b> how far the rod travels</li><li><b>Force:</b> printed on the body, in newtons (N)</li><li><b>Rod and body Ø:</b> diameter of the rod and of the cylinder</li></ul>
        <p style="margin-top:12px">Replace gas springs in pairs and check the end fittings match. Search by size in the <a href="#/gas-springs">catalogue</a>.</p></div></div></div>`;
  }).catch(err=>{app.querySelector("#gov-body").innerHTML=`<div class="noresults"><p>The catalogue didn't load (${esc(err.message)}). Refresh the page to try again.</p></div>`;});
}
function gsPage(slugT,params){
  let q=params.get("q")||"",mkName=params.get("make")||"",mo=params.get("model")||"",yr=parseInt(params.get("year"),10)||0,len=+params.get("len")||0,stk=+params.get("stroke")||0,frc=+params.get("force")||0,tol=+params.get("tol")||10,view="list",sk="",sd=1;
  try{if(localStorage.getItem("stravik-fview")==="cards")view="cards";}catch(e){}
  const STEP=()=>view==="list"?100:48;let shown=STEP();
  const T0=GS_TYPES.find(t=>t[3]===slugT);let code=T0?T0[0]:"";
  const small=matchMedia("(max-width:600px)").matches;
  app.innerHTML=`<div class="pagehead fhead"><div class="wrap"><div class="crumbs"><a href="#/">Home</a><span>/</span><a href="#/gas-spring-catalogue">Gas Springs</a><span>/</span><span>Catalogue</span></div><h1>Gas spring catalogue</h1>
    <p>Search by Stravik, OE or cross-reference number, pick the vehicle, or match the old gas spring by length, stroke and force.</p></div></div>
    <div class="wrap catalog"><aside class="side fside"><nav aria-label="Fitting positions" class="ftypes-nav" id="gnav"></nav></aside>
    <div><div class="fsearch" role="search">
      <label class="fs-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><span class="sr">Search the gas spring catalogue</span>
        <input id="gq" type="search" autocomplete="off" spellcheck="false" placeholder="${small?"Stravik, OE or ref. no., or vehicle":"Search Stravik, OE or cross-reference number, or vehicle"}" value="${esc(q)}">
        <button type="button" class="fs-x" id="gqx" aria-label="Clear search"${q?"":" hidden"}>×</button></label>
      <span class="fs-hint">For example SBGS0002, 51233400352, SG402055, Golf boot</span></div>
    <div class="fbar sabar bbar"><div class="fbar-l"><label class="sr" for="gmk">Vehicle make</label><select id="gmk"><option value="">All makes</option></select>
      <label class="sr" for="gmo">Model</label><select id="gmo" disabled><option value="">All models</option></select>
      <label class="sr" for="gyr">Year</label><select id="gyr"><option value="">Any year</option>${YEARS.map(y=>`<option${y===yr?" selected":""}>${y}</option>`).join("")}</select>
      <label class="sr" for="gty">Fitting position</label><select id="gty"><option value="">All positions</option></select></div></div>
    <div class="gsdim" role="group" aria-label="Match by size"><span class="gsdim-l">Match by size</span>
      <label>Length (mm)<input id="glen" type="number" inputmode="numeric" min="50" max="1500" value="${len||""}" placeholder="e.g. 373"></label>
      <label>Stroke (mm)<input id="gstk" type="number" inputmode="numeric" min="10" max="800" value="${stk||""}" placeholder="e.g. 147"></label>
      <label>Force (N)<input id="gfrc" type="number" inputmode="numeric" min="10" max="3000" value="${frc||""}" placeholder="e.g. 350"></label>
      <label>Tolerance<select id="gtol">${[5,10,20].map(t=>`<option value="${t}"${t===tol?" selected":""}>± ${t} mm / ${t}%</option>`).join("")}</select></label></div>
    <div class="fbar"><p class="fcount" id="gcount" aria-live="polite"></p>
      <div class="vtoggle" role="group" aria-label="Show gas springs as"><button type="button" data-v="list" aria-pressed="${view==="list"}"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M2 3.5h12M2 8h12M2 12.5h12"/></svg>List</button><button type="button" data-v="cards" aria-pressed="${view==="cards"}"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="1"/></svg>Cards</button></div></div>
    <div id="glist"><p class="loading">Loading the catalogue…</p></div></div></div>`;
  loadGS().then(d=>{
    const inp=app.querySelector("#gq"),qx=app.querySelector("#gqx"),gmk=app.querySelector("#gmk"),gmo=app.querySelector("#gmo"),gyr=app.querySelector("#gyr"),gty=app.querySelector("#gty"),list=app.querySelector("#glist");
    const glen=app.querySelector("#glen"),gstk=app.querySelector("#gstk"),gfrc=app.querySelector("#gfrc"),gtol=app.querySelector("#gtol");
    let mkIx=d.makes.findIndex(m=>m.name===mkName);
    const veh=()=>({mk:mkIx,mo,yr});
    gmk.innerHTML=`<option value="">All makes</option>`+d.makes.map((m,ix)=>({m,ix})).sort((a,b)=>a.m.label.localeCompare(b.m.label)).map(({m,ix})=>`<option value="${ix}"${ix===mkIx?" selected":""}>${esc(m.label)}</option>`).join("");
    gty.innerHTML=`<option value="">All positions</option>`+GS_TYPES.filter(t=>d.count[t[0]]).map(t=>`<option value="${t[0]}"${t[0]===code?" selected":""}>${esc(GSI[t[0]].short)}</option>`).join("");
    const models=()=>{if(mkIx<0){gmo.innerHTML=`<option value="">All models</option>`;gmo.disabled=true;mo="";return;}
      const ms=[...new Set(d.items.flatMap(i=>i.apps.filter(a=>a.mk===mkIx).map(a=>a.mo)))].filter(Boolean).sort((a,b)=>a.localeCompare(b));
      if(mo&&!ms.includes(mo))mo="";
      gmo.innerHTML=`<option value="">All models</option>`+ms.map(m=>`<option value="${esc(m)}"${m===mo?" selected":""}>${esc(ssCase(m))}</option>`).join("");gmo.disabled=false;};
    const nav=()=>{app.querySelector("#gnav").innerHTML=`<h4>Fitting positions</h4><a href="#/gas-springs" aria-current="${!code}">All gas springs<span>${d.items.length.toLocaleString("en-US")}</span></a>`+
      GS_TYPES.filter(t=>d.count[t[0]]).map(t=>`<a href="#/gas-springs/${t[3]}" aria-current="${t[0]===code}">${esc(GSI[t[0]].short)}<span>${d.count[t[0]].toLocaleString("en-US")}</span></a>`).join("");};
    const head=()=>{const T=GSI[code];app.querySelector(".pagehead h1").textContent=T?T.many:"Gas spring catalogue";
      app.querySelector(".crumbs").innerHTML=`<a href="#/">Home</a><span>/</span><a href="#/gas-spring-catalogue">Gas Springs</a><span>/</span>`+(T?`<a href="#/gas-springs">Catalogue</a><span>/</span><span>${esc(T.many)}</span>`:`<span>Catalogue</span>`);
      document.title=(T?T.many:"Gas spring catalogue")+" | Stravik";};
    const showX=()=>{qx.hidden=!inp.value;};
    const sync=()=>{const p=new URLSearchParams();if(q)p.set("q",q);if(mkIx>=0)p.set("make",d.makes[mkIx].name);if(mo)p.set("model",mo);if(yr)p.set("year",yr);if(len)p.set("len",len);if(stk)p.set("stroke",stk);if(frc)p.set("force",frc);if((len||stk||frc)&&tol!==10)p.set("tol",tol);history.replaceState(null,"","#/gas-springs"+(code?"/"+GSI[code].slug:"")+(p.toString()?"?"+p:""));};
    const sizeOk=i=>(!len||(i.len&&Math.abs(i.len-len)<=tol))&&(!stk||(i.stroke&&Math.abs(i.stroke-stk)<=tol))&&(!frc||(i.force&&Math.abs(i.force-frc)<=frc*tol/100));
    const SORT={s:i=>i.pn,t:i=>GS_TYPES.findIndex(t=>t[0]===i.t)+" "+i.pos,l:i=>i.len||0,f:i=>i.force||0,v:i=>-i.apps.length};
    const th=(k,l)=>`<th><button type="button" class="sort" data-sort="${k}" data-dir="${sk===k?(sd>0?"asc":"desc"):""}">${l}</button></th>`;
    const draw=()=>{
      const v=veh(),c=fclean(q);
      let res=d.items.filter(i=>(!code||i.t===code)&&(!gsVehOn(v)||i.apps.some(a=>gsAppOk(a,v)))&&sizeOk(i)&&gsmatch(i,q));
      if(sk){const f=SORT[sk];res=res.slice().sort((a,b)=>{const x=f(a),y=f(b);return (x<y?-1:x>y?1:a.ord-b.ord)*sd;});}
      else if(len||stk||frc)res=res.slice().sort((a,b)=>(Math.abs((a.len||0)-len)+Math.abs((a.stroke||0)-stk))-(Math.abs((b.len||0)-len)+Math.abs((b.stroke||0)-stk))||a.ord-b.ord);
      else if(c.length>=3)res=res.slice().sort((a,b)=>(b.keys.some(k=>k===c)-a.keys.some(k=>k===c))||a.ord-b.ord);
      app.querySelector("#gcount").textContent=`${res.length.toLocaleString("en-US")} ${res.length===1?"gas spring":"gas springs"}`;
      const page=res.slice(0,shown);
      list.innerHTML=res.length?(view==="list"
        ?`<div class="ftable-wrap"><table class="ftable sa bat gs"><thead><tr>${th("s","Stravik no.")}${th("t","Position")}${th("l","Length and stroke")}${th("f","Force and Ø")}<th>OE / ref. numbers</th>${th("v","Vehicle fitment")}</tr></thead><tbody>${page.map(i=>gsrow(d,i,q,v)).join("")}</tbody></table></div>`
        :`<div class="fgrid">${page.map(i=>gscard(d,i,q,v)).join("")}</div>`)+
        (res.length>shown?`<div class="more"><button type="button" class="btn line" id="gmore">Show more (${(res.length-shown).toLocaleString("en-US")} left)</button></div>`:""):
        `<div class="noresults"><p>No gas springs match${q?` “${esc(q)}”`:""}${mkIx>=0?` for ${esc(d.makes[mkIx].label)}${mo?" "+esc(ssCase(mo)):""}${yr?" "+yr:""}`:(yr?` for ${yr}`:"")}${len||stk||frc?" at this size":""}.</p><p style="margin-top:8px">Check the number, widen the tolerance, or send us the vehicle and we'll find it.</p><p style="margin-top:14px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn line" id="gclear">Clear all filters</button><a class="btn gold" href="#/request${q?"?q="+encodeURIComponent(q):""}">Ask us</a></p></div>`;
      const more=list.querySelector("#gmore");if(more)more.onclick=()=>{shown+=STEP();draw();};
      const clr=list.querySelector("#gclear");if(clr)clr.onclick=()=>{q="";mkIx=-1;mo="";yr=0;len=0;stk=0;frc=0;code="";inp.value="";gmk.value="";gyr.value="";gty.value="";glen.value="";gstk.value="";gfrc.value="";models();showX();nav();head();sync();draw();inp.focus();};
    };
    models();nav();head();
    qx.addEventListener("click",()=>{inp.value="";q="";showX();shown=STEP();sync();draw();inp.focus();});
    inp.addEventListener("keydown",e=>{if(e.key==="Escape"&&inp.value){e.preventDefault();qx.click();}});
    let t;inp.addEventListener("input",()=>{showX();clearTimeout(t);t=setTimeout(()=>{q=inp.value.trim();shown=STEP();sync();draw();},180);});
    let t2;[glen,gstk,gfrc].forEach(el=>el.addEventListener("input",()=>{clearTimeout(t2);t2=setTimeout(()=>{len=+glen.value||0;stk=+gstk.value||0;frc=+gfrc.value||0;shown=STEP();sync();draw();},200);}));
    gtol.addEventListener("change",()=>{tol=+gtol.value||10;shown=STEP();sync();draw();});
    gmk.addEventListener("change",()=>{mkIx=gmk.value===""?-1:+gmk.value;mo="";models();shown=STEP();sync();draw();});
    gmo.addEventListener("change",()=>{mo=gmo.value;shown=STEP();sync();draw();});
    gyr.addEventListener("change",()=>{yr=parseInt(gyr.value,10)||0;shown=STEP();sync();draw();});
    gty.addEventListener("change",()=>{code=gty.value;shown=STEP();nav();head();sync();draw();});
    app.querySelector("#gnav").addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;e.preventDefault();const s=a.getAttribute("href").split("/")[2]||"";const T=GS_TYPES.find(x=>x[3]===s);code=T?T[0]:"";gty.value=code;shown=STEP();nav();head();sync();draw();});
    app.querySelectorAll(".vtoggle button").forEach(b=>b.addEventListener("click",()=>{
      if(view===b.dataset.v)return;view=b.dataset.v;shown=STEP();
      try{localStorage.setItem("stravik-fview",view);}catch(e){}
      app.querySelectorAll(".vtoggle button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.v===view));draw();}));
    list.addEventListener("click",e=>{
      const s=e.target.closest("button.sort");if(s){const k=s.dataset.sort;if(sk===k)sd=-sd;else{sk=k;sd=1;}draw();return;}
      if(e.target.closest("a,button,input"))return;const tr=e.target.closest("tr[data-href]");if(tr)location.href=tr.dataset.href;});
    draw();
  }).catch(err=>{app.querySelector("#glist").innerHTML=`<div class="noresults"><p>The catalogue didn't load (${esc(err.message)}). Refresh the page to try again.</p></div>`;});
}
function gsResults(d,list,q,max,v){
  if(!list.length)return "";const shown=list.slice(0,max);v=v||{mk:-1,mo:"",yr:0};
  return `<div class="rgroup"><h2>Gas springs <span>${list.length.toLocaleString("en-US")} ${list.length===1?"gas spring":"gas springs"}</span></h2>
  <div class="ftable-wrap"><table class="ftable sa bat gs"><thead><tr><th>Stravik no.</th><th>Position</th><th>Length and stroke</th><th>Force and Ø</th><th>OE / ref. numbers</th><th>Vehicle fitment</th></tr></thead><tbody>${shown.map(x=>gsrow(d,x.i,q,v)).join("")}</tbody></table></div>
  ${list.length>max?`<p class="rmore"><a class="btn line" href="#/gas-springs?q=${encodeURIComponent(q)}">See all ${list.length.toLocaleString("en-US")} in the gas spring catalogue</a></p>`:""}</div>`;
}

// old steering & suspension product pages now live in the catalogue
const OLD_SS={"ball-joints":"ball-joints","tie-rod-ends":"tie-rod-ends","control-arms":"control-arms","wishbone-arms":"control-arms","trailing-arms":"control-arms","sway-bar-links":"stabiliser-links","anti-roll-bar-drop-links":"stabiliser-links","stabilizer-bar":"stabiliser-links","bushings":"bushes","sway-bar-bushings":"bushes","subframe-bushings":"bushes","engine-cradle-bushings":"bushes","strut-mount-top-mount":"strut-mounts","strut-bearing-mount":"strut-mounts","track-rod-drag-link":"drag-links","steering-rack":"rack-ends","steering-gear-box":"other-steering-parts","struts":"","springs":"","coilover-assembly":"","spring-seat":"","air-suspension-valve":"","bump-stop-jounce-bumper":"","steering-column":"","steering-shaft-intermediate-shaft":"inner-shafts","steering-pump":"","power-steering-reservoir":"","power-steering-hose":"","electronic-power-steering-eps-motor":"","radius-rods":"","panhard-rod":"","lateral-links":"","camber-kit":""};

function authLinkError(p){
  try{if(location.search)history.replaceState(history.state,"",location.pathname+location.hash);}catch(e){}
  const used=p.get("error_code")==="otp_expired";
  document.title=(used?"This link has expired":"That link didn't work")+" | Stravik";
  app.innerHTML=`<div class="pagehead"><div class="wrap"><h1>${used?"This link has expired":"That link didn't work"}</h1>
    <p>${used?"The links in our emails work once, and only for a limited time.":esc(p.get("error_description")||"Please try again.")}</p></div></div>
    <section class="block"><div class="wrap" style="max-width:760px">
      <p>If you have just confirmed your email address, it is confirmed: sign in with your email and password.</p>
      <p>Otherwise sign in, or register again, and we'll send you a new link. To set a new password, choose "Forgot your password?" on the sign-in page.</p>
      <p style="margin-top:22px;display:flex;gap:12px;flex-wrap:wrap"><a class="btn gold" href="#/dealer">Sign in</a><a class="btn line" href="#/dealer?m=n">Register with us</a></p>
    </div></section>`;
  window.scrollTo(0,0);
}
function notFound(){app.innerHTML=`<div class="pagehead"><div class="wrap"><h1>Page not found</h1><p>That page doesn't exist. <a href="#/products" style="color:var(--gold-deep)">Browse our products</a> or <a href="#/" style="color:var(--gold-deep)">go to the home page</a>.</p></div></div>`;}

// old battery catalogue links (#/batteries, #/batteries/<type>?q=…) open the battery e-catalogue page
// filters: the Stravik filter catalogue is its own page (/filters/); the old routes open it with the same filters
const FSLUG={"air-filters":"A","oil-filters":"O","cabin-filters":"H","fuel-filters":"F","filter-kits":"J","coolant-filters":"R","filter-housings":"O"};
function filtRedirect(typeSlug,params){const p=new URLSearchParams();if(typeSlug&&FSLUG[typeSlug])p.set("fam",FSLUG[typeSlug]);
  ["q","make","model","fam","code"].forEach(k=>{if(params.get(k))p.set(k,params.get(k));});
  location.replace("/filters/"+(p.toString()?"?"+p:""));}
function batRedirect(typeSlug,params){const p=new URLSearchParams();const T=typeSlug&&BAT_TYPES.find(t=>BTI[t[0]].slug===typeSlug);if(T)p.set("type",T[0]);
  ["q","series","dwg"].forEach(k=>{if(params.get(k))p.set(k,params.get(k));});
  if(params.get("make")){p.set("tab","vehicles");p.set("make",params.get("make"));if(params.get("model"))p.set("model",params.get("model"));}
  location.replace("/batteries/catalogue/"+(p.toString()?"?"+p:""));}
// approved customers only (assets/gate.js): price requests and the cart. The catalogues and part search are open to
// everyone; OE and cross-reference numbers are only in the data approved customers get (StravikData), and the other
// visitors see a note on the catalogue pages (StravikGate.note).
const LOCKED=["request","cart"];
const lockedRoute=p=>LOCKED.includes(p);
const CATROUTES=["find","steering","shock-absorbers","brakes","gas-springs"];
const catRoute=p=>CATROUTES.includes(p)||!!(p&&window.StdCat&&StdCat.has(p));
function catNote(){const G=window.StravikGate;if(!G||!G.note)return;
  const old=app.querySelector(":scope>[data-gate-note]");if(old)old.remove();
  const raw=location.hash.replace(/^#/,"")||"/",p=raw.split("?")[0].split("/").filter(Boolean)[0];
  if(!catRoute(p))return;
  const st=G.state();if(st==="ok")return;
  if(st==="wait"){G.check().then(catNote);return;}
  app.insertAdjacentHTML("afterbegin",G.note(st));}
function route(){
  const raw=location.hash.replace(/^#/,"")||"/";
  // a link from our emails that failed (Supabase sends back #error=...&error_code=...): say what happened
  if(/^error=|(^|&)error_code=/.test(raw)){authLinkError(new URLSearchParams(raw));return;}
  const [path,qs]=raw.split("?");const params=new URLSearchParams(qs||"");
  const parts=path.split("/").filter(Boolean);
  const G=window.StravikGate;
  if(G&&lockedRoute(parts[0])){const st=G.state();
    if(st!=="ok"){const at=location.hash;app.innerHTML=G.html(st);document.title=(st==="wait"?"Loading":"Register to see our catalogues")+" | Stravik";
      ddSet(false);nav.classList.remove("open");menuBtn.setAttribute("aria-expanded","false");window.scrollTo(0,0);
      if(st==="wait")G.check().then(()=>{if(location.hash===at)route();});
      return;}}
  // a signed-in customer: the pages that list catalogues wait for their prices, so the full range never flashes first
  if(dpending()&&(parts[0]==="products"||parts[0]==="new")&&!(parts[0]==="products"&&parts[1]==="filters")){
    const at=location.hash;app.innerHTML=`<div class="wrap" style="padding:60px 0" data-rwait><p class="loading">Loading…</p></div>`;
    dready().then(()=>{if(location.hash===at)route();});return;}
  // priced-only: these pages also need to know which catalogues have parts for the customer
  if(pfilt()&&!rcReady()&&(parts[0]==="products"||parts[0]==="new")&&!(parts[0]==="products"&&parts[1]==="filters")){
    const at=location.hash;app.innerHTML=`<div class="wrap" style="padding:60px 0" data-rwait><p class="loading">Loading your catalogues…</p></div>`;
    rangeCounts().catch(()=>null).then(()=>{if(location.hash===at&&rcReady())route();});return;}
  let key="home";
  // an approved South African customer gets the South Africa dashboard (assets/sa-home.js); everyone else the home page
  if(!parts.length){const sa=!!(window.StravikSA&&StravikSA.home(app,route));if(!sa)home();document.body.classList.toggle("wm-off",!sa);}
  else if(parts[0]==="find"){key="find";findPage(params);}
  else if(parts[0]==="request"){key="find";requestPage(params);}
  else if(parts[0]==="new"){key="new";newPage();}
  else if(parts[0]==="where-to-buy"){key="where";wherePage(params);}
  else if(parts[0]==="about"){key="about";about();}
  else if(parts[0]==="products"&&parts[1]==="filters"){if(!parts[2]&&!qs)location.replace("/range/filters/");else filtRedirect(parts[2],params);return;}
  else if(parts[0]==="products"){key="products";products(parts[1],parts[2],params.get("q"));}
  else if(parts[0]==="product"){key="products";product(parts[1],params);}
  else if(parts[0]==="contact"){key="contact";contact(params);}
  else if(parts[0]==="cart"){key="cart";cartPage();}
  else if(parts[0]==="dealer"){key="dealer";if(window.StravikDealer)StravikDealer.page(app,parts.slice(1));else notFound();}
  else if(parts[0]==="filters"){filtRedirect(parts[1],params);return;}
  else if(parts[0]==="filter"&&parts[1]){location.replace(filterUrl(decodeURIComponent(parts[1])));return;}
  else if(parts[0]==="steering"){key="steering";ssPage(parts[1],params);}
  else if(parts[0]==="shock-absorbers"){key="shocks";saPage(parts[1],params);}
  else if(parts[0]==="brakes"){key="brakes";brPage(parts[1],params);}
  else if(parts[0]==="batteries"){batRedirect(parts[1],params);return;}
  else if(parts[0]==="gas-springs"){key="gassprings";gsPage(parts[1],params);}
  else if(parts[0]==="part"&&parts[1]){const pn=decodeURIComponent(parts[1]);location.replace(partUrl(pnRenamed(pn)||pn));return;}
  else if(window.StdCat&&StdCat.has(parts[0])){key="stdcat";StdCat.page(app,parts[0],params);}
  else notFound();
  document.querySelectorAll("nav.main a").forEach(a=>{if(a.dataset.nav===key)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
  const inProducts=key==="stdcat"||key==="products"||key==="filters"||key==="steering"||key==="shocks"||key==="brakes"||key==="batteries"||key==="gassprings";if(inProducts)ddBtn.setAttribute("aria-current","page");else ddBtn.removeAttribute("aria-current");
  document.body.classList.toggle("sc-wide",key==="stdcat");if(key!=="home")document.body.classList.remove("wm-off");
  catNote();
  ddSet(false);cartPaint();
  nav.classList.remove("open");menuBtn.setAttribute("aria-expanded","false");
  if(!(parts[0]==="products"&&parts[2]))window.scrollTo(0,0);
  const titles={home:"Stravik | Auto Parts: find a part by number or vehicle",find:"Find a part | Stravik",new:"New to range | Stravik",where:"Where to buy | Stravik",about:"About us | Stravik",products:"Our products | Stravik",contact:"Contact us | Stravik",filters:"Filter catalogue | Stravik",steering:"Chassis system catalogue | Stravik",shocks:"Shock absorber catalogue | Stravik",brakes:"Brake catalogue | Stravik",batteries:"Battery catalogue | Stravik",gassprings:"Gas spring catalogue | Stravik",cart:"Your cart | Stravik",dealer:"Customer account | Stravik"};
  if(parts[0]==="products"&&parts[1]==="filters")document.title="Filters | Stravik";else if(parts[0]==="products"&&parts[1]==="steering-suspension")document.title="Chassis System | Stravik";else if(parts[0]==="products"&&parts[1]==="shock-absorbers")document.title="Shock Absorbers | Stravik";else if(parts[0]==="products"&&parts[1]==="braking-system"&&!parts[2])document.title="Braking System | Stravik";else if(parts[0]==="products"&&parts[1]==="batteries")document.title="Batteries | Stravik";else if(parts[0]==="products"&&parts[1]==="gas-springs")document.title="Gas Springs | Stravik";else if(parts[0]==="request")document.title="Can't find your part? | Stravik";else if(key!=="stdcat"&&!["filter","steering","shock-absorbers","brakes","batteries","gas-springs","part","find"].includes(parts[0]))document.title=parts[0]==="product"&&byId(parts[1])?byId(parts[1]).name+" | Stravik":titles[key]||"Stravik";
}
addEventListener("hashchange",route);route();
// signed in or out while the "register to see our catalogues" panel is showing: draw the page again
document.addEventListener("stravik-prices",()=>{if(app.querySelector("[data-gate]"))route();else catNote();});
// the price list changed while a page was waiting for it (e.g. the customer signed in in another tab): draw it now
document.addEventListener("stravik-ranges",()=>{if(app.querySelector("[data-rwait]")&&!dpending()&&!(pfilt()&&!rcReady()))route();});
})();
