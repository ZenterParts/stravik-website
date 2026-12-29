// South Africa home page. Takes the place of the home page for an approved South African customer on a South African
// price group (T1 to T5, PREF). Everyone else keeps the general home page (home() in assets/app.js).
// It is built for each customer: a welcome, the headline figures, and one card for every product range that is both
// on the customer's account and in the South African range. Each card opens that range's catalogue, where the
// customer sees only the South African parts with their prices (assets/dealer.js keeps their price list to those parts).
// Data: StravikDealer.state.sa, from the Supabase function stravik_sa_stock(), which only answers approved South
// African customers and staff, so nothing here is in a public file.
// Loaded before app.js: the router asks StravikSA.home(app, redraw) first and draws the general home page if it says no.
// Stores and head offices of a network (Autobarn) get the product list instead of the range cards: every part of the
// South African range in one list, one section per range that opens and closes, each part with its technical details,
// OE numbers, price excl. VAT, VAT, price incl. VAT, availability and a quantity with minus and plus that fills the cart.
// The technical details come from stravik_sa_parts_info(), which answers the same customers as stravik_sa_stock().
// A part number (or the link under a part) opens a details panel: every vehicle application, the technical details,
// the drawing and the quantity, from stravik_sa_part_detail(p_pn).
(function(){
const SA_GROUPS=["T1","T2","T3","T4","T5","PREF"];
const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
const SD=()=>window.StravikDealer;
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const num=n=>Number(n||0).toLocaleString("en-US");
const month=d=>{const m=/^(\d{4})-(\d{2})/.exec(d||"");return m?MONTHS[+m[2]-1]+" "+m[1]:"";};
const hasSession=()=>{try{return !!localStorage.getItem("stravik-buyer-auth");}catch(e){return false;}};
const dealer=()=>{const D=SD();return D&&D.state&&D.state.me&&D.state.me.dealer||null;};
const eligible=()=>{const d=dealer();return !!(d&&d.status==="Approved"&&d.country==="South Africa"&&SA_GROUPS.indexOf(d.price_group)>=0);};
const stock=()=>{const D=SD();return eligible()&&D.state.sa&&D.state.sa.parts?D.state.sa:null;};

// the card of each range: [picture folder, text, catalogue address]. A range without an address here uses its
// standard catalogue page (assets/stdcat.js), found by the range name.
const CARDS={
  "Bulbs":["bulbs","Halogen, miniature, LED and HID xenon bulbs, each with its bulb type, base, voltage and wattage."],
  "Filters":["filters","Air, oil, fuel and cabin filters for passenger cars, bakkies, trucks and equipment.","#/filters"],
  "Wiper Blades":["wiper-blades","Conventional, flat, hybrid, rear and truck and bus wiper blades, with their OE and cross-reference numbers."],
  "Ignition Coils":["ignition-coils","Ignition coils, coil packs and pencil coils, each with its connector, OE numbers and vehicles."],
  "Water Pumps":["water-pumps","Mechanical and electric water pumps, with their OE and cross-reference numbers."],
  "Gas Springs":["gas-springs","Gas springs for boots, tailgates, bonnets and rear windows, each with its length, stroke, force and OE numbers.","#/gas-springs"],
  "Spark Plugs":["spark-plugs","Nickel copper, platinum and iridium spark plugs, each with its plug type, electrode gap and OE numbers."],
  "Batteries":["batteries","SMF, EFB, AGM and heavy duty starter batteries, each with its SAB number, case and capacity.","/batteries/catalogue/"],
  "Brakes":["braking","Brake pads, discs and shoes, each with its OE numbers.","#/brakes"],
  "Steering & Suspension":["steering-suspension","Ball joints, tie rod ends, rack ends, control arms, stabiliser links, bushes and mounts.","#/steering"],
  "Shock Absorbers":["shock-absorbers","MacPherson struts, shock absorbers, strut cartridges and dampers.","#/shock-absorbers"],
  "Alternators":["alternators","Alternators and alternator parts, with vehicle fitment and OE numbers."],
  "Starters":["starters","12 V and 24 V starter motors, with vehicle fitment and OE numbers."],
  "Clutch Kits":["clutch-kits","Clutch kits and clutch discs, each with its kit type, OE and cross-reference numbers."],
  "Horns":["horns","Disc and trumpet horns for 12 V and 24 V, single or as high and low tone sets."]
};
function catalogue(range){
  const c=CARDS[range];if(c&&c[2])return c[2];
  const cats=window.StdCat&&StdCat.cats||{};
  const id=Object.keys(cats).find(k=>cats[k].cat===range);
  return id?"#/"+id:"#/products";
}
function card(r){
  const c=CARDS[r.range]||[],inStock=r.parts_in_stock>0,exp=month(r.expected);
  const meta=inStock?num(r.parts_in_stock)+(r.parts_in_stock===1?" part":" parts")+" in stock":num(r.parts)+(r.parts===1?" part":" parts")+(exp?" · Expected "+exp:"");
  return `<article class="pcat sa-card"><a class="pic photo" href="${catalogue(r.range)}" tabindex="-1" aria-hidden="true">${c[0]?`<img src="/assets/img/${c[0]}/card.webp" alt="" loading="lazy">`:""}</a>
    <div class="body"><h3>${esc(r.range==="Steering & Suspension"?"Chassis System":r.range)}</h3>${c[1]?`<p>${esc(c[1])}</p>`:""}<small class="meta">${esc(meta)}</small>
    <div class="plinks"><a class="btn gold" href="${catalogue(r.range)}">View ${esc((r.range==="Steering & Suspension"?"Chassis System":r.range).toLowerCase())}</a></div></div></article>`;
}

const wait=app=>{app.innerHTML=`<div class="wrap" style="padding:60px 0" data-sa="wait"><p class="loading">Loading…</p></div>`;};

function draw(app,data){
  const landed=data.parts_in_stock>0,first=month(data.expected_from);
  const stats=landed
    ?[[num(data.parts_in_stock),"parts in stock in South Africa"],[num(data.ranges.length),data.ranges.length===1?"product range":"product ranges"]]
    :[[num(data.parts),"parts in the South Africa range"],[num(data.ranges.length),data.ranges.length===1?"product range":"product ranges"],[esc(first||"Soon"),"first deliveries expected"]];
  app.innerHTML=`
  <div class="pagehead sa-head" data-sa="home"><div class="wrap">
    <div class="eyebrow-d">South Africa</div>
    <h1>Welcome to Stravik</h1>
    <p>Thank you for choosing Stravik. Your product ranges for South Africa are below. Choose a range to see its parts and your prices.</p>
  </div></div>
  <section class="sa-stats" aria-label="South Africa in numbers"><div class="wrap">${stats.map(s=>`<div class="sa-stat"><b>${s[0]}</b><span>${s[1]}</span></div>`).join("")}</div></section>
  <section class="block sa-body"><div class="wrap">
    <div class="head"><div><h2>Your product ranges</h2><p>${landed?"The ranges available to you in South Africa.":"The ranges launching in South Africa, with the month each is expected."}</p></div><a class="btn line" href="#/find">Find a part</a></div>
    <div class="pcats sa-cards">${data.ranges.map(card).join("")}</div>
  </div></section>`;
}

// =====================================================================================================================
// product list for the stores and head offices of a network
// =====================================================================================================================
const inNetwork=()=>{const d=dealer();return !!(d&&d.network);};
const money=v=>v==null||v===""?"":"R"+Number(v).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
const LS_KEY="stravik-sa-list-v1";
const L={open:null,text:"",info:null,infoFor:null,infoP:null,tab:"prices"};
try{const v=JSON.parse(sessionStorage.getItem(LS_KEY)||"null");if(v&&Array.isArray(v.open)){L.open=new Set(v.open);L.text=v.text||"";L.tab=v.tab||"prices";}}catch(e){}
const keep=()=>{try{sessionStorage.setItem(LS_KEY,JSON.stringify({open:Array.from(L.open||[]),text:L.text,tab:L.tab}));}catch(e){}};
try{const t=new URLSearchParams(location.search).get("t");if(t){L.tab=t;keep();history.replaceState(history.state,"",location.pathname+location.hash);}}catch(e){}
const Cart=()=>window.STV&&STV.Cart;
// what is in the cart: part number -> quantity (the cart keeps one line per part)
const inCart=()=>{const m=new Map();try{Cart().items().forEach(i=>{if(i.key)m.set(i.key,Math.max(1,parseInt(i.qty,10)||1));});}catch(e){}return m;};
// the parts of the list: the South African range with this customer's price. stock rows: [part, available, on order, expected, range, description]
function listRows(data){
  const P=SD().state.prices,pm=P&&P.map,vat=P&&P.vat?Number(P.vat):0;if(!pm)return [];
  return data.stock.filter(x=>pm.has(x[0])).map(x=>{const p=Number(pm.get(x[0]).p);
    return {pn:x[0],avail:Number(x[1]||0),order:Number(x[2]||0),exp:x[3],range:x[4],desc:x[5]||"",sab:x[6]||"",cc:x[7]||"",price:p,vat:Math.round(p*vat*100)/100,incl:Math.round(p*(1+vat)*100)/100};});
}
const cartItem=r=>({key:r.pn,no:r.pn,cat:r.range,desc:r.desc,link:(r.range==="Filters"?"/filter/":"/part/")+encodeURIComponent(r.pn)+"/",kind:r.range==="Filters"?"filter":"std"});
const sabs=t=>String(t==null?"":t).replace(/\bSAB\b/g,"SABS");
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
const specTds=i=>specCells(i).map((h,k)=>'<td class="sl-sp '+SPEC_COLS[k][1]+'" data-l="'+SPEC_COLS[k][0]+'">'+h+"</td>").join("");
// technical details as columns for the other ranges: [heading, value from the details]; the rest stays in "More info"
const one=(m,...ks)=>{for(const k of ks)if(m[k])return m[k];return "";};
const RCOLS={
  "Bulbs":[["Bulb",m=>m["Bulb"]],["Type",m=>m["Bulb type"]],["Range",m=>m["Range"]],["Voltage",m=>m["Voltage"]],["Wattage",m=>m["Wattage"]],["Base",m=>m["Base"]],["ECE approval",m=>m["ECE approval"]]],
  "Filters":[["Filter type",m=>m["Filter type"]],["Height",m=>m["Height"]],["Outer Ø",m=>one(m,"Outer diameter","Ø")],["Inner Ø",m=>one(m,"Inside diameter","Inner Diameter 1")],["L × W",m=>m.Length&&m.Width?String(m.Length).replace(/\s*mm$/,"")+" × "+m.Width:""],["Thread",m=>one(m,"Thread","Thread Size 1")]],
  "Gas Springs":[["Extended length",m=>m["Extended length"]],["Stroke",m=>m["Stroke"]],["Force",m=>m["Force"]],["Rod Ø",m=>m["Rod Ø"]],["Body Ø",m=>m["Body Ø"]],["Position",m=>m["Position"]]],
  "Ignition Coils":[["Connector",m=>m["Connector"]],["Ignition module",m=>m["Ignition module"]]],
  "Spark Plugs":[["Plug type",m=>m["Plug type"]],["Electrode gap",m=>m["Electrode gap"]]],
  "Water Pumps":[["Drive",m=>m["Drive"]],["Impeller",m=>m["Impeller"]],["Impeller Ø",m=>m["Impeller Ø"]],["Blades",m=>m["Blades"]],["Housing",m=>m["Housing material"]],["Pulley",m=>m["Pulley fitted"]==="Yes"&&m["Pulley Ø"]?"Yes, "+m["Pulley Ø"]:m["Pulley fitted"]]],
  "Wiper Blades":[["Blade type",m=>m["Blade type"]],["Range",m=>m["Range / tier"]],["Size",m=>m["Size"]],["Length",m=>m["Length"]]]};
const hasCols=rg=>rg==="Batteries"||!!RCOLS[rg];
const colHeads=rg=>rg==="Batteries"?SPEC_COLS:RCOLS[rg].map(c=>[c[0],""]);
function rangeCells(rg,i){
  if(rg==="Batteries")return specCells(i);
  const cs=RCOLS[rg];if(!i||!i[0])return cs.map(()=>"");
  // a number keeps its unit on the same line (173 mm, 12 V), and so does a size (290 × 150 mm)
  const m=kv(i[0]);return cs.map(c=>esc(String(c[1](m)||"").replace(/(\d) (?=[A-Za-zØ°"%])/g,"$1 ").replace(/ × /g," × ")));
}
const rangeTds=(rg,i)=>{const h=colHeads(rg);return rangeCells(rg,i).map((x,k)=>'<td class="sl-sp '+h[k][1]+'" data-l="'+h[k][0]+'">'+x+"</td>").join("");};
const cut=(t,n)=>t.length>n?t.slice(0,n-1).replace(/[\s,;]+$/,"")+"…":t;
// info: [technical details, [OE numbers], [cross-references], [vehicles], number of vehicles]
function infoHtml(i,pn,bat,cols){
  // bat: Batteries range, where the technical details are columns and the SABS number has its own column
  if(!i)return "";
  const oe=(i[1]||[]).join(", "),xr=sabs((i[2]||[]).join(", ")),dw=/(^|; )Drawing: /.test(i[0]||""),what=(i[4]?"vehicle applications, technical details":"technical details")+(dw?" and drawing":"");
  return (!bat&&!cols&&i[0]?`<span class="sl-t">${esc(i[0])}</span>`:"")+(!bat&&xr?`<span class="sl-t"><b>Replaces</b> ${esc(xr)}</span>`:"")+
    '<button type="button" class="sl-det" data-det="'+esc(pn)+'" title="'+what.charAt(0).toUpperCase()+what.slice(1)+'" aria-label="More info on '+esc(pn)+": "+what+'">More info ›</button>';
}
const infoText=i=>!i?"":[i[0]||"",(i[1]||[]).join(" "),sabs((i[2]||[]).join(" ")),(i[3]||[]).join(" ")].join(" ");
function loadInfo(){
  const id=dealer()&&dealer().id;
  if(L.infoFor!==id){L.infoFor=id;L.info=null;L.infoP=null;}
  return L.infoP||(L.infoP=SD().client().then(c=>c.rpc("stravik_sa_parts_info")).then(r=>{if(r.error)throw r.error;if(L.infoFor===id)L.info=r.data||{};return L.info;}).catch(e=>{console.error(e);L.infoP=null;return null;}));
}

function drawList(app,data){
  const rows=listRows(data),by=new Map();
  rows.forEach(r=>{if(!by.has(r.range))by.set(r.range,[]);by.get(r.range).push(r);});
  const names=Array.from(by.keys()).sort(),d=dealer(),landed=data.parts_in_stock>0,first=month(data.expected_from);
  if(!L.open)L.open=new Set(names.slice(0,1));
  const vatPct=Math.round((SD().state.prices&&Number(SD().state.prices.vat)||0)*100);
  const TABS=storeTabs(d);if(!TABS.some(t=>t[0]===L.tab&&!t[2]))L.tab="prices";
  const facts=num(rows.length)+(rows.length===1?" part":" parts")+" in "+num(names.length)+(names.length===1?" range":" ranges")+(landed?", "+num(data.parts_in_stock)+" in stock now":first?", first deliveries expected in "+esc(first):"");
  app.innerHTML=`
  <div class="pagehead sa-head sl-head" data-sa="home"><div class="wrap">
    <div class="eyebrow-d">${esc(String((d.network&&d.network.name)||d.head_office||"South Africa").replace(/\s*\(test\)\s*$/i,""))}</div>
    <h1>${esc(d.trading_name||d.company_name||"Your Stravik range")}</h1>
    <p>Your Stravik range for South Africa: ${facts}. Open a range and set the quantity next to a part to put it in your cart.</p>
  </div></div>
  <section class="block sa-body sl"><div class="wrap" id="sl">
    <nav class="ab-tabs sl-tabs" aria-label="Your Stravik">${TABS.map(t=>t[2]?`<a href="${t[2]}">${esc(t[1])}</a>`:`<button type="button" data-tab="${t[0]}" aria-current="${t[0]===L.tab?"page":"false"}">${esc(t[1])}</button>`).join("")}</nav>
    <div id="slprice"${L.tab==="prices"?"":" hidden"}>
    <div class="sl-bar">
      <label class="sl-search"><span>Search</span><input id="slq" type="search" placeholder="${names.includes("Batteries")?"Part number, SABS number, customer code, description or vehicle":"Part number, description or vehicle"}" value="${esc(L.text)}" autocomplete="off"></label>
      <button type="button" class="btn line sl-btn" id="slbulk">Bulk search</button><button type="button" class="btn line sl-btn" id="slall"></button>
      <a class="sl-cart" id="slcart" href="#/cart"></a>
    </div>
    <div id="sllist"></div>
    </div>
    <div id="slpane" class="sl-pane"${L.tab==="prices"?" hidden":""}></div>
  </div></section>`;
  const root=app.querySelector("#sl"),box=root.querySelector("#sllist");
  const q=()=>L.text.trim().toLowerCase();
  const hit=r=>{const t=q();return !t||(r.pn+" "+r.sab+" "+r.cc+" "+r.desc+" "+infoText(L.info&&L.info[r.pn])).toLowerCase().indexOf(t)>=0;};

  function row(r,cart){
    const bat=r.range==="Batteries",cols=hasCols(r.range),n=cart.get(r.pn)||0,where=r.avail>0?`<b>${num(r.avail)}</b>`:`<span class="sl-dim">${r.order?(r.exp?"Coming soon, "+esc(month(r.exp)):"Coming soon"):"Not in stock yet"}</span>`;
    return `<tr class="sl-row${n?" on":""}" data-pn="${esc(r.pn)}">
      <td class="sl-pn"><a href="${esc(cartItem(r).link)}" data-det="${esc(r.pn)}">${esc(r.pn)}</a></td>
      ${bat?`<td class="sl-n sl-sab" data-l="SABS no.">${esc(r.sab)}${r.cc?`<span class="sl-cc">${esc(r.cc)}</span>`:""}</td>`:""}
      <td class="sl-desc"><span class="sl-d">${esc(r.desc)}</span><div class="sl-info" data-info="${esc(r.pn)}"${bat?" data-bat":""}${cols?` data-cols="${esc(r.range)}"`:""}>${infoHtml(L.info&&L.info[r.pn],r.pn,bat,cols)}</div></td>${cols?rangeTds(r.range,L.info&&L.info[r.pn]):""}
      <td class="sl-n" data-l="Available">${where}</td>
      <td class="sl-n" data-l="Price excl. VAT"><b>${esc(money(r.price))}</b></td>
      <td class="sl-n" data-l="VAT ${vatPct}%">${esc(money(r.vat))}</td>
      <td class="sl-n" data-l="Price incl. VAT">${esc(money(r.incl))}</td>
      <td class="sl-q"><div class="sl-qty"><button type="button" data-step="-1" aria-label="One less of ${esc(r.pn)}"${n?"":" disabled"}>−</button><input type="text" inputmode="numeric" maxlength="5" value="${n||""}" placeholder="0" aria-label="Quantity of ${esc(r.pn)} in your cart"><button type="button" data-step="1" aria-label="One more of ${esc(r.pn)}">+</button></div></td></tr>`;
  }
  function paint(){
    const cart=inCart(),t=q();let shown=0;
    box.innerHTML=names.map(rg=>{
      const list=by.get(rg).filter(hit);if(t&&!list.length)return "";
      shown+=list.length;
      const open=t?true:L.open.has(rg),exp=list.map(r=>r.exp).filter(Boolean).sort()[0],stocked=list.some(r=>r.avail>0),ordered=list.some(r=>r.order>0),inc=list.filter(r=>cart.has(r.pn)).length;
      return `<details class="sl-range" data-range="${esc(rg)}"${open?" open":""}><summary><b>${esc(rg)}</b><span>${num(list.length)} ${list.length===1?"part":"parts"}</span><span>${stocked?"In stock":ordered?(exp?"Coming soon, "+esc(month(exp)):"Coming soon"):"Not in stock yet"}</span><span class="sl-inc" data-inc${inc?"":" hidden"}>${inc} in your cart</span></summary>
        ${open?`<div class="sl-scroll"><table class="sl-table${hasCols(rg)?" sl-bat":""}"><thead><tr><th>Part</th>${rg==="Batteries"?`<th class="sl-n">SABS no.<span class="sl-th2">Customer code</span></th>`:""}<th>Description</th>${hasCols(rg)?colHeads(rg).map(c=>`<th${c[1]?` class="${c[1]}"`:""}>${c[0]}</th>`).join(""):""}<th class="sl-n">Available</th><th class="sl-n">Price excl. VAT</th><th class="sl-n">VAT ${vatPct}%</th><th class="sl-n">Price incl. VAT</th><th class="sl-n">Quantity</th></tr></thead><tbody>${list.map(r=>row(r,cart)).join("")}</tbody></table></div>`:""}</details>`;
    }).join("")||`<div class="sl-empty"><h3>No part matches “${esc(L.text.trim())}”</h3><p>Check the number, or search for less of it. The list holds the ${num(rows.length)} parts of your South Africa range.</p></div>`;
    root.querySelector("#slall").textContent=names.every(n=>L.open.has(n))?"Close all ranges":"Open all ranges";
    root.querySelector("#slall").hidden=!!t;
    box.querySelectorAll("details.sl-range").forEach(dt=>dt.addEventListener("toggle",()=>{
      const k=dt.dataset.range;if(q()||dt.open===L.open.has(k))return;
      if(dt.open)L.open.add(k);else L.open.delete(k);keep();paint();}));
    bar();
  }
  // the cart line at the top, and "n in your cart" on each range
  function bar(){
    const cart=inCart(),pr=new Map(rows.map(r=>[r.pn,r]));let units=0,val=0,lines=0;
    cart.forEach((n,k)=>{lines++;units+=n;if(pr.has(k))val+=n*pr.get(k).price;});
    const a=root.querySelector("#slcart");
    a.innerHTML=lines?`<b>${num(lines)} ${lines===1?"part":"parts"}, ${num(units)} ${units===1?"unit":"units"}</b><span>${esc(money(val))} excl. VAT</span><em>View cart</em>`:`<span>Your cart is empty</span>`;
    a.classList.toggle("has",lines>0);
    box.querySelectorAll("details.sl-range").forEach(dt=>{const n=by.get(dt.dataset.range).filter(r=>cart.has(r.pn)).length,e=dt.querySelector("[data-inc]");if(e){e.hidden=!n;e.textContent=n+" in your cart";}});
  }
  // set the quantity of one part in the cart: 0 takes it out
  function setQty(tr,n){
    const pn=tr.dataset.pn,r=rows.find(x=>x.pn===pn),C=Cart();if(!r||!C)return;
    n=Math.max(0,Math.min(99999,parseInt(n,10)||0));
    if(!n)C.remove(pn);else if(C.has(pn))C.set(pn,"qty",n);else C.add(cartItem(r),n);
    const inp=tr.querySelector("input");if(document.activeElement!==inp||String(n||"")!==inp.value.trim())inp.value=n||"";
    tr.classList.toggle("on",n>0);tr.querySelector("[data-step='-1']").disabled=!n;bar();
  }
  box.addEventListener("click",e=>{const b=e.target.closest("button[data-step]");if(!b)return;const tr=b.closest("tr.sl-row"),cur=inCart().get(tr.dataset.pn)||0;setQty(tr,cur+Number(b.dataset.step));});
  box.addEventListener("input",e=>{const i=e.target.closest(".sl-qty input");if(!i)return;i.value=i.value.replace(/\D/g,"");setQty(i.closest("tr.sl-row"),i.value);});
  box.addEventListener("keydown",e=>{const i=e.target.closest(".sl-qty input");if(!i)return;
    if(e.key==="ArrowUp"||e.key==="ArrowDown"){e.preventDefault();setQty(i.closest("tr.sl-row"),(parseInt(i.value,10)||0)+(e.key==="ArrowUp"?1:-1));}
    if(e.key==="Enter"){e.preventDefault();const all=Array.from(box.querySelectorAll(".sl-qty input")),n=all[all.indexOf(i)+1];if(n){n.focus();n.select();}}});
  box.addEventListener("focusin",e=>{const i=e.target.closest(".sl-qty input");if(i)i.select();});
  root.querySelector("#slall").onclick=()=>{if(names.every(n=>L.open.has(n)))L.open.clear();else names.forEach(n=>L.open.add(n));keep();paint();};
  // ---------- details panel: one part with every vehicle application, the technical details and the drawing ----------
  {const old=document.getElementById("sld");if(old)old.remove();document.documentElement.classList.remove("sld-lock");}
  const dz=document.createElement("div");dz.className="sld";dz.id="sld";dz.hidden=true;
  dz.innerHTML='<div class="sld-back" data-close></div><aside class="sld-panel" role="dialog" aria-modal="true" aria-labelledby="sld-t" tabindex="-1"><header class="sld-head"><div class="sld-ti"><div class="sld-pn" id="sld-t"></div><div class="sld-desc"></div></div><button type="button" class="sld-x" data-close aria-label="Close details">×</button></header><div class="sld-body"></div></aside>';
  document.body.appendChild(dz);
  const panel=dz.querySelector(".sld-panel"),dbody=dz.querySelector(".sld-body"),IMGB="/assets/img/batteries/";
  let dpn=null,dcur=null,dback=null,dapps=[];
  if(!L.det)L.det=new Map();
  function loadDet(pn){const k=(dealer()&&dealer().id)+"|"+pn;if(L.det.has(k))return L.det.get(k);
    const p=SD().client().then(c=>c.rpc("stravik_sa_part_detail",{p_pn:pn})).then(r=>{if(r.error)throw r.error;if(!r.data)throw new Error("No details for "+pn);return r.data;}).catch(e=>{L.det.delete(k);throw e;});
    L.det.set(k,p);return p;}
  function buyHtml(r){
    const n=inCart().get(r.pn)||0,where=r.avail>0?"<b>"+num(r.avail)+"</b>":'<span class="sl-dim">'+(r.order?(r.exp?"Coming soon, "+esc(month(r.exp)):"Coming soon"):"Not in stock yet")+"</span>";
    return '<div class="sld-buy'+(n?" on":"")+'" data-pn="'+esc(r.pn)+'"><div class="sld-prices"><div><span>Available</span>'+where+'</div><div><span>Price excl. VAT</span><b>'+esc(money(r.price))+'</b></div><div><span>VAT '+vatPct+'%</span>'+esc(money(r.vat))+'</div><div><span>Price incl. VAT</span>'+esc(money(r.incl))+'</div></div>'+
      '<div class="sld-q"><span>Quantity</span><div class="sl-qty"><button type="button" data-step="-1" aria-label="One less of '+esc(r.pn)+'"'+(n?"":" disabled")+'>−</button><input type="text" inputmode="numeric" maxlength="5" value="'+(n||"")+'" placeholder="0" aria-label="Quantity of '+esc(r.pn)+' in your cart"><button type="button" data-step="1" aria-label="One more of '+esc(r.pn)+'">+</button></div></div></div>';
  }
  // apps: [make, model, years, fitment code, Recommended / Alternative, vehicle group, engine, fuel]
  function appsHtml(t){
    if(!dapps.length)return '<p class="sl-dim">No vehicle applications are listed for this part yet.</p>';
    const ws=String(t||"").trim().toLowerCase().split(/\s+/).filter(Boolean);
    const list=ws.length?dapps.filter(a=>{const s=a.filter(Boolean).join(" ").toLowerCase();return ws.every(w=>s.indexOf(w)>=0);}):dapps;
    if(!list.length)return '<p class="sl-dim">No vehicle matches “'+esc(String(t).trim())+'”.</p>';
    let mk=null;const out=[];
    list.forEach(a=>{
      if(a[0]!==mk){mk=a[0];out.push('<tr class="sld-mk"><th colspan="3">'+esc(mk||"Other")+'</th></tr>');}
      const extra=[a[6],a[7]].filter(Boolean).join(", "),g0=a[5]&&a[5]!=="Passenger Cars & SUVs"?a[5]:"",gm=/^(?:(.*), )?gap ([\d.]+ mm)$/.exec(g0),grp=gm?gm[1]||"":g0,gap=gm?gm[2]:"";   // spark plugs: "1.6 16V, gap 0.8 mm"
      out.push('<tr><td>'+esc(a[1]||a[0]||"")+(extra?"<span>"+esc(extra)+"</span>":"")+(grp?"<span>"+esc(grp)+"</span>":"")+(gap?"<span>Plug gap "+esc(gap)+"</span>":"")+'</td><td class="sld-yr">'+esc(a[2]||"")+'</td><td class="sld-fit">'+esc(a[3]||"")+(a[4]?'<em class="'+(/^alt/i.test(a[4])?"alt":"rec")+'">'+esc(a[4])+"</em>":"")+"</td></tr>");});
    return (ws.length?'<p class="sld-n">'+num(list.length)+" of "+num(dapps.length)+"</p>":"")+'<table class="sld-tab"><thead><tr><th>Vehicle</th><th>Years</th><th>Fitment</th></tr></thead><tbody>'+out.join("")+"</tbody></table>";
  }
  function detHtml(d,r){
    dapps=(d.apps||[]).map(a=>{const b=a.slice();if(b[3])b[3]=sabs(b[3]);return b;});
    const bat=r.range==="Batteries",specs=(d.specs||[]).filter(s=>s[0]!=="Drawing"&&s[0]!=="Catalogue page");
    const sv=n=>((d.specs||[]).find(s=>s[0]===n)||[])[1]||"",tc=sv("Technology"),bt=/^heavy/i.test(tc)?"HDB":/^marine/i.test(tc)?"MAR":tc.slice(0,3).toUpperCase();
    const ph=bat&&typeof batPic==="function"?batPic(bt,sv("Series"),sv("Case"),parseFloat(sv("Length")),parseFloat(sv("Width")),parseFloat(sv("Height"))):"",dw=bat&&/^D\d{2}$/.test(d.drawing||"")?d.drawing:null;
    const pics=(ph?'<figure class="sld-fig"><img src="'+ph+'" alt="Stravik '+esc(r.pn)+'"><figcaption>Picture for illustration</figcaption></figure>':"")+
      (dw?'<figure class="sld-fig dw"><a href="'+IMGB+"dwg/"+dw+'.jpg" target="_blank" rel="noopener"><img src="'+IMGB+"dwg/"+dw+'.jpg" alt="Technical drawing '+dw+'"></a><figcaption>Technical drawing '+dw+' · <a href="'+IMGB+"dwg/"+dw+'.jpg" target="_blank" rel="noopener">open full size</a></figcaption></figure>':"");
    const chips=a=>'<div class="sld-chips">'+a.map(x=>"<span>"+esc(x)+"</span>").join("")+"</div>";
    const nav=[dapps.length?'<button type="button" data-jump="sld-veh">Vehicle applications ('+num(dapps.length)+")</button>":"",specs.length?'<button type="button" data-jump="sld-spec">Technical details</button>':"",dw?'<button type="button" data-jump="sld-pic">Drawing</button>':""].filter(Boolean);
    return buyHtml(r)+(nav.length>1?'<nav class="sld-nav" aria-label="On this part">'+nav.join("")+"</nav>":"")+(pics?'<div class="sld-pics'+(ph&&dw?" two":"")+'" id="sld-pic">'+pics+"</div>":"")+
      (specs.length?'<section class="sld-sec" id="sld-spec"><h3>Technical details</h3><dl class="sld-spec">'+specs.map(s=>"<dt>"+esc(s[0])+"</dt><dd>"+esc(s[1])+"</dd>").join("")+(specs.length%2?'<dt class="pad"></dt><dd class="pad"></dd>':"")+"</dl></section>":"")+
      ((d.xr||[]).length?'<section class="sld-sec"><h3>Replaces</h3>'+chips(d.xr.map(sabs))+"</section>":"")+
      ((d.oe||[]).length?'<section class="sld-sec"><h3>OE numbers</h3>'+chips(d.oe)+"</section>":"")+
      '<section class="sld-sec" id="sld-veh"><h3>Vehicle applications <span class="sld-cnt">'+num(dapps.length)+"</span></h3>"+
      (dapps.length>8?'<input type="search" class="sld-vq" placeholder="Filter by make, model, year or SABS number" aria-label="Filter the vehicle applications" autocomplete="off">':"")+
      '<div class="sld-apps">'+appsHtml("")+"</div></section>";
  }
  function openDet(pn,from){
    const r=rows.find(x=>x.pn===pn);if(!r)return;
    dpn=dcur=pn;if(from)dback=from;dapps=[];
    dz.querySelector(".sld-pn").textContent=pn;dz.querySelector(".sld-desc").textContent=r.desc;
    dbody.innerHTML=buyHtml(r)+'<p class="sld-load">Loading the vehicles and technical details…</p>';dbody.scrollTop=0;
    dz.hidden=false;document.documentElement.classList.add("sld-lock");
    requestAnimationFrame(()=>requestAnimationFrame(()=>dz.classList.add("in")));panel.focus({preventScroll:true});
    loadDet(pn).then(d=>{if(dpn!==pn)return;dbody.innerHTML=detHtml(d,r);}).catch(e=>{console.error(e);if(dpn!==pn)return;const l=dbody.querySelector(".sld-load");if(l)l.innerHTML='The details could not be loaded. <button type="button" class="sld-retry">Try again</button>';});
  }
  function closeDet(){
    if(dz.hidden||!dpn)return;dpn=null;dz.classList.remove("in");document.documentElement.classList.remove("sld-lock");
    setTimeout(()=>{if(!dpn)dz.hidden=true;},230);if(dback&&dback.isConnected)dback.focus({preventScroll:true});
  }
  L.closeDet=closeDet;
  if(!L.hcBound){L.hcBound=true;window.addEventListener("hashchange",()=>{if(L.closeDet)L.closeDet();});}
  // quantity in the panel: the same cart line as the list, so the list row follows
  function dq(w,n){
    n=Math.max(0,Math.min(99999,parseInt(n,10)||0));setQty(w,n);
    const tr=Array.from(box.querySelectorAll("tr.sl-row")).find(x=>x.dataset.pn===w.dataset.pn);
    if(tr){const i=tr.querySelector("input");i.value=n||"";tr.classList.toggle("on",n>0);tr.querySelector("[data-step='-1']").disabled=!n;}
  }
  dz.addEventListener("click",e=>{
    if(e.target.closest("[data-close]")){closeDet();return;}
    if(e.target.closest(".sld-retry")){openDet(dcur);return;}
    const j=e.target.closest("[data-jump]");if(j){const t=dz.querySelector("#"+j.dataset.jump);if(t)t.scrollIntoView({behavior:"smooth",block:"start"});return;}
    const b=e.target.closest("button[data-step]");if(b){const w=b.closest(".sld-buy");dq(w,(inCart().get(w.dataset.pn)||0)+Number(b.dataset.step));}
  });
  dz.addEventListener("input",e=>{
    const i=e.target.closest(".sl-qty input");if(i){i.value=i.value.replace(/\D/g,"");dq(i.closest(".sld-buy"),i.value);return;}
    const v=e.target.closest(".sld-vq");if(v)dz.querySelector(".sld-apps").innerHTML=appsHtml(v.value);
  });
  dz.addEventListener("focusin",e=>{const i=e.target.closest(".sl-qty input");if(i)i.select();});
  dz.addEventListener("keydown",e=>{
    if(e.key==="Escape"){e.preventDefault();closeDet();return;}
    if(e.key==="Tab"){const f=Array.from(panel.querySelectorAll("a[href],button:not([disabled]),input")).filter(x=>x.offsetParent!==null);if(!f.length)return;
      const a=f[0],z=f[f.length-1],act=document.activeElement;
      if(e.shiftKey&&(act===a||act===panel)){e.preventDefault();z.focus();}else if(!e.shiftKey&&act===z){e.preventDefault();a.focus();}}
  });
  box.addEventListener("click",e=>{const a=e.target.closest("[data-det]");if(!a)return;
    if(a.tagName==="A"&&(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0))return;
    e.preventDefault();openDet(a.dataset.det,a);});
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
  let tm=0;root.querySelector("#slq").oninput=e=>{L.text=e.target.value;keep();clearTimeout(tm);tm=setTimeout(paint,200);};
  paint();
  // the tabs: Price list is the list above; Product launch and Orders are drawn in #slpane
  const pane=root.querySelector("#slpane"),plist=root.querySelector("#slprice"),tabsEl=root.querySelector(".sl-tabs");
  const show=t=>{L.tab=t;keep();tabsEl.querySelectorAll("button[data-tab]").forEach(b=>b.setAttribute("aria-current",b.dataset.tab===t?"page":"false"));
    plist.hidden=t!=="prices";pane.hidden=t==="prices";if(t==="launch")paneLaunch(pane,rows);else if(t==="orders")paneOrders(pane,true);else pane.innerHTML="";};
  tabsEl.onclick=e=>{const b=e.target.closest("button[data-tab]");if(b)show(b.dataset.tab);};
  pane.addEventListener("click",e=>{const b=e.target.closest("button[data-tab]");if(b){show(b.dataset.tab);window.scrollTo(0,0);}});
  if(L.tab!=="prices")show(L.tab);
  // the technical details arrive after the list is on screen: fill them in, and search again if someone is searching
  if(!L.info)loadInfo().then(i=>{if(!i||!root.isConnected)return;if(q())paint();else box.querySelectorAll("[data-info]").forEach(el=>{const bat=el.hasAttribute("data-bat"),rg=el.dataset.cols;el.innerHTML=infoHtml(i[el.dataset.info],el.dataset.info,bat,!!rg);const tr=el.closest("tr");if(rg&&tr){const c=rangeCells(rg,i[el.dataset.info]);tr.querySelectorAll("td.sl-sp").forEach((td,k)=>{td.innerHTML=c[k];});}});});
}

// ---- tabs for the stores of a network: Price list, Product launch, Orders, All Star (the /allstar/ page)
const DAY=d=>d?new Date(String(d).length===10?d+"T12:00:00":d).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}):"";
const ST=s=>({"With DPW":"With fulfilment centre"})[s]||s;
const storeTabs=d=>{const t=[["prices","Price list"],["launch","Product launch"],["orders","Orders"]];if(d&&d.network&&d.network.allstar!==false)t.push(["allstar","All Star","/allstar/"]);return t;};
// Product launch: the ranges of the store's list and the month each lands
function paneLaunch(P,rows){
  const by=new Map();rows.forEach(r=>{if(!by.has(r.range))by.set(r.range,[]);by.get(r.range).push(r);});
  const rs=Array.from(by,([rg,l])=>({rg,n:l.length,stock:l.some(r=>r.avail>0),exp:l.map(r=>r.exp).filter(Boolean).sort()[0]||""}))
    .sort((a,b)=>(b.stock-a.stock)||(a.exp||"9").localeCompare(b.exp||"9")||a.rg.localeCompare(b.rg));
  P.innerHTML=`<p class="ab-lead">The Stravik ranges in your price list, in the order they land in South Africa. Expected is the month stock is due at the warehouse in Kempton Park; you can order them now.</p>
    <div class="ab-scroll"><table class="ab-table sl-zebra"><thead><tr><th>Range</th><th class="n">Parts</th><th>Expected</th></tr></thead><tbody>${rs.map(r=>
      `<tr><td><b>${esc(r.rg)}</b></td><td class="n">${num(r.n)}</td><td>${r.stock?'<span class="ab-pill ok">In stock</span>':esc(r.exp?month(r.exp):"To be confirmed")}</td></tr>`).join("")}</tbody>
      <tfoot><tr><td><b>All ranges</b></td><td class="n"><b>${num(rows.length)}</b></td><td></td></tr></tfoot></table></div>
    <div class="ab-empty sl-next"><h3>Next launch phases</h3><p>The next Stravik ranges for South Africa, and the month each one launches, will be listed here.</p></div>`;
}
// Orders: the store's own orders, one row per order, opened to see its lines
const O={list:null,err:"",period:"all",status:"",text:"",open:new Set()};
const OPERIODS=[["all","All orders"],["month","This month"],["last","Last month"],["90","Last 90 days"]];
function inPeriod(o){
  if(O.period==="all")return true;
  const t=new Date(o.created_at),n=new Date();
  if(O.period==="90")return n-t<90*864e5;
  const m=new Date(n.getFullYear(),n.getMonth()-(O.period==="last"?1:0),1),e=new Date(m.getFullYear(),m.getMonth()+1,1);
  return t>=m&&t<e;
}
function paneOrders(P,fresh){
  if(fresh||!O.list){if(!O.list)P.innerHTML='<p class="loading">Loading your orders…</p>';
    SD().client().then(c=>c.rpc("stravik_dealer_orders")).then(r=>{if(r.error)throw r.error;O.list=r.data||[];O.err="";}).catch(e=>{O.err=String(e&&e.message||e);O.list=O.list||[];})
      .then(()=>{if(P.isConnected&&!P.hidden)paneOrders(P,false);});
    if(!O.list)return;}
  const all=O.list,q=O.text.trim().toLowerCase(),sts=Array.from(new Set(all.map(o=>o.status)));
  const os=all.filter(o=>inPeriod(o)&&(!O.status||o.status===O.status)&&(!q||[o.order_no,o.po_ref].concat((o.items||[]).map(i=>i.pn+" "+(i.description||""))).join(" ").toLowerCase().indexOf(q)>=0));
  P.innerHTML=(O.err?`<p class="dnote bad">Your orders could not be loaded: ${esc(O.err)}</p>`:"")+(!all.length?(O.err?"":`<div class="ab-empty"><h3>No orders yet</h3><p>When you send an order from your cart, it appears here with its parts, quantities and status.</p><p><button type="button" class="btn line" data-tab="prices">Go to the price list</button></p></div>`):
    `<div class="ab-filters">
      <label>Period<select id="soper">${OPERIODS.map(p=>`<option value="${p[0]}"${p[0]===O.period?" selected":""}>${esc(p[1])}</option>`).join("")}</select></label>
      <label>Status<select id="sostat"><option value="">Any status</option>${sts.map(s=>`<option value="${esc(s)}"${s===O.status?" selected":""}>${esc(ST(s))}</option>`).join("")}</select></label>
      <label class="grow">Search<input id="sotext" type="search" placeholder="Order, PO or part number" value="${esc(O.text)}"></label></div>`+
    (!os.length?`<div class="ab-empty"><h3>No orders match</h3><p>Change the period, status or search to see more orders.</p></div>`:
    `<div class="ab-scroll"><table class="ab-table" id="sotable"><thead><tr><th>Date</th><th>Order</th><th>Your PO</th><th class="n">Lines</th><th class="n">Units</th><th class="n">Value excl. VAT</th><th>Status</th></tr></thead><tbody>${os.map(o=>{
      const open=O.open.has(o.order_no);
      return `<tr class="ab-o${open?" open":""}" data-o="${esc(o.order_no)}" tabindex="0" aria-expanded="${open}"><td>${esc(DAY(o.created_at))}</td><td class="no">${esc(o.order_no)}</td><td>${esc(o.po_ref||"")}</td><td class="n">${num(o.lines)}</td><td class="n">${num(o.units)}</td><td class="n">${esc(money(o.subtotal))}</td><td><span class="ab-pill s-${esc(String(o.status||"").toLowerCase().replace(/\s+/g,"-"))}">${esc(ST(o.status))}</span></td></tr>`+
        (open?`<tr class="ab-od"><td colspan="7"><div class="ab-odb">${[o.requested_delivery?"Requested delivery: <b>"+esc(DAY(o.requested_delivery))+"</b>":"",o.delivery_address?"Deliver to: <b>"+esc(o.delivery_address)+"</b>":"",o.invoice_no?"Invoice: <b>"+esc(o.invoice_no)+"</b>":"",o.waybill_no?"Waybill: <b>"+esc(o.waybill_no)+"</b>":""].filter(Boolean).map(x=>"<span>"+x+"</span>").join("")}</div>
          <table class="ab-table lines"><thead><tr><th>Part</th><th>Description</th><th class="n">Qty</th><th class="n">Price excl. VAT</th><th class="n">Total excl. VAT</th></tr></thead><tbody>${(o.items||[]).map(i=>`<tr><td class="no">${esc(i.pn)}</td><td>${esc(i.description||"")}</td><td class="n">${num(i.qty)}</td><td class="n">${i.price==null?"on request":esc(money(i.price))}</td><td class="n">${esc(money(i.total))}</td></tr>`).join("")}</tbody>
          <tfoot><tr><td colspan="4">Subtotal excl. VAT</td><td class="n">${esc(money(o.subtotal))}</td></tr>${o.vat_rate?`<tr><td colspan="4">VAT ${Math.round(o.vat_rate*100)}%</td><td class="n">${esc(money(o.vat_amount))}</td></tr>`:""}<tr><td colspan="4"><b>Total</b></td><td class="n"><b>${esc(money(o.total))}</b></td></tr></tfoot></table></td></tr>`:"");
    }).join("")}</tbody></table></div>`));
  const g=s=>P.querySelector(s);
  if(g("#soper")){g("#soper").onchange=e=>{O.period=e.target.value;paneOrders(P,false);};g("#sostat").onchange=e=>{O.status=e.target.value;paneOrders(P,false);};
    let tm=0;g("#sotext").oninput=e=>{O.text=e.target.value;clearTimeout(tm);tm=setTimeout(()=>{const pos=e.target.selectionStart;paneOrders(P,false);const n=g("#sotext");n.focus();try{n.setSelectionRange(pos,pos);}catch(x){}},250);};}
  const tb=g("#sotable");
  if(tb){const tog=tr=>{const k=tr.dataset.o;if(O.open.has(k))O.open.delete(k);else O.open.add(k);paneOrders(P,false);const n=P.querySelector(`tr.ab-o[data-o="${k}"]`);if(n)n.focus({preventScroll:true});};
    tb.onclick=e=>{const tr=e.target.closest("tr.ab-o");if(tr)tog(tr);};
    tb.onkeydown=e=>{if(e.key!=="Enter"&&e.key!==" ")return;const tr=e.target.closest("tr.ab-o");if(tr){e.preventDefault();tog(tr);}};}
}

// Called by the router for the home route. Returns true when this page has taken the route (the South Africa page or
// "Loading…"), false when the general home page should be drawn. redraw() runs the router again once more is known.
function home(app,redraw){
  const D=SD();if(!D||!hasSession())return false;
  if(D.pending&&D.pending()){wait(app);D.ready().then(()=>{if(!location.hash.replace(/^#\/?/,"")&&typeof redraw==="function")redraw();});return true;}
  const hq=dealer();if(hq&&hq.status==="Approved"&&hq.account_type==="head_office"){wait(app);location.replace(SD().networkPath(hq.network&&hq.network.code));return true;}   // a head office's home is its dashboard
  const data=stock();if(!data)return false;
  if(inNetwork()&&listRows(data).length)drawList(app,data);else draw(app,data);return true;
}

// signed in, out, or approved while the home page is open: draw the right version
let redrawFn=null;
document.addEventListener("stravik-prices",()=>{
  const app=document.getElementById("app");if(!app||location.hash.replace(/^#\/?/,""))return;
  const showing=!!app.querySelector("[data-sa=home]"),want=hasSession()&&!!stock();
  if(showing!==want&&redrawFn)redrawFn();
});
window.StravikSA={home:(app,redraw)=>{redrawFn=redraw||redrawFn;return home(app,redraw);},eligible};
})();
