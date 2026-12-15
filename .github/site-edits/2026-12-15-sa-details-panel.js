// Site edit: details panel in the South Africa store list (assets/sa-home.js). Clicking a part number, or
// "Vehicle applications, technical details and drawing" under a part, opens a panel from the right with:
// price, VAT and quantity (kept in step with the list), the photo and technical drawing (batteries), every technical
// detail, the cross-references and OE numbers, and every vehicle application with a filter. The data comes from the
// Supabase function stravik_sa_part_detail(p_pn), which answers the same customers as stravik_sa_parts_info().
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const DRAWER = String.raw`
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
      const extra=[a[6],a[7]].filter(Boolean).join(", "),grp=a[5]&&a[5]!=="Passenger Cars & SUVs"?a[5]:"";
      out.push('<tr><td>'+esc(a[1]||a[0]||"")+(extra?"<span>"+esc(extra)+"</span>":"")+(grp?"<span>"+esc(grp)+"</span>":"")+'</td><td class="sld-yr">'+esc(a[2]||"")+'</td><td class="sld-fit">'+esc(a[3]||"")+(a[4]?'<em class="'+(/^alt/i.test(a[4])?"alt":"rec")+'">'+esc(a[4])+"</em>":"")+"</td></tr>");});
    return (ws.length?'<p class="sld-n">'+num(list.length)+" of "+num(dapps.length)+"</p>":"")+'<table class="sld-tab"><thead><tr><th>Vehicle</th><th>Years</th><th>Fitment</th></tr></thead><tbody>'+out.join("")+"</tbody></table>";
  }
  function detHtml(d,r){
    dapps=d.apps||[];
    const bat=r.range==="Batteries",specs=(d.specs||[]).filter(s=>s[0]!=="Drawing"&&s[0]!=="Catalogue page");
    const ph=bat&&typeof BAT_PHOTO!=="undefined"&&BAT_PHOTO.exact?BAT_PHOTO.exact[r.pn]:null,dw=bat&&/^D\d{2}$/.test(d.drawing||"")?d.drawing:null;
    const pics=(ph?'<figure class="sld-fig"><img src="'+IMGB+ph+'.webp" alt="Stravik '+esc(r.pn)+'"><figcaption>Photo for illustration</figcaption></figure>':"")+
      (dw?'<figure class="sld-fig dw"><a href="'+IMGB+"dwg/"+dw+'.jpg" target="_blank" rel="noopener"><img src="'+IMGB+"dwg/"+dw+'.jpg" alt="Technical drawing '+dw+'"></a><figcaption>Technical drawing '+dw+' · <a href="'+IMGB+"dwg/"+dw+'.jpg" target="_blank" rel="noopener">open full size</a></figcaption></figure>':"");
    const chips=a=>'<div class="sld-chips">'+a.map(x=>"<span>"+esc(x)+"</span>").join("")+"</div>";
    const nav=[dapps.length?'<button type="button" data-jump="sld-veh">Vehicle applications ('+num(dapps.length)+")</button>":"",specs.length?'<button type="button" data-jump="sld-spec">Technical details</button>':"",dw?'<button type="button" data-jump="sld-pic">Drawing</button>':""].filter(Boolean);
    return buyHtml(r)+(nav.length>1?'<nav class="sld-nav" aria-label="On this part">'+nav.join("")+"</nav>":"")+(pics?'<div class="sld-pics'+(ph&&dw?" two":"")+'" id="sld-pic">'+pics+"</div>":"")+
      (specs.length?'<section class="sld-sec" id="sld-spec"><h3>Technical details</h3><dl class="sld-spec">'+specs.map(s=>"<dt>"+esc(s[0])+"</dt><dd>"+esc(s[1])+"</dd>").join("")+(specs.length%2?'<dt class="pad"></dt><dd class="pad"></dd>':"")+"</dl></section>":"")+
      ((d.xr||[]).length?'<section class="sld-sec"><h3>Replaces</h3>'+chips(d.xr)+"</section>":"")+
      ((d.oe||[]).length?'<section class="sld-sec"><h3>OE numbers</h3>'+chips(d.oe)+"</section>":"")+
      '<section class="sld-sec" id="sld-veh"><h3>Vehicle applications <span class="sld-cnt">'+num(dapps.length)+"</span></h3>"+
      (dapps.length>8?'<input type="search" class="sld-vq" placeholder="Filter by make, model, year or SAB number" aria-label="Filter the vehicle applications" autocomplete="off">':"")+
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
`;
const CSS = `
/* details panel: one part with its vehicle applications, technical details and drawing (sa-home.js) */
.sl-det{display:inline-block;margin-top:3px;padding:0;border:0;background:none;font:inherit;font-size:13.5px;font-weight:600;color:var(--gold-deep);text-decoration:underline;text-underline-offset:2px;cursor:pointer;text-align:left}
.sl-det:hover{color:var(--ink)}
html.sld-lock{overflow:hidden}
.sld{position:fixed;inset:0;z-index:200}
.sld[hidden]{display:none}
.sld-back{position:absolute;inset:0;background:rgba(11,32,61,.45);opacity:0;transition:opacity .2s}
.sld-panel{position:absolute;top:0;right:0;bottom:0;width:min(660px,100%);background:var(--white);box-shadow:-12px 0 40px rgba(11,32,61,.25);display:flex;flex-direction:column;transform:translateX(100%);transition:transform .22s ease;outline:none}
.sld.in .sld-back{opacity:1}
.sld.in .sld-panel{transform:none}
@media (prefers-reduced-motion:reduce){.sld-back,.sld-panel{transition:none}}
.sld-head{display:flex;align-items:flex-start;gap:14px;padding:18px 22px 16px;border-bottom:1px solid var(--line);background:var(--paper)}
.sld-ti{flex:1;min-width:0}
.sld-pn{font-family:var(--display);font-weight:700;font-size:26px;line-height:1.1;color:var(--ink)}
.sld-desc{margin-top:4px;font-weight:600;color:var(--ink);font-size:15.5px}
.sld-x{flex:none;width:40px;height:40px;border:1.5px solid var(--line);border-radius:50%;background:var(--card);color:var(--ink);font-size:24px;line-height:1;cursor:pointer}
.sld-x:hover{border-color:var(--ink)}
.sld-body{flex:1;overflow-y:auto;padding:18px 22px 40px;overscroll-behavior:contain}
.sld-buy{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:14px 20px;padding:14px 16px;border:1px solid var(--line);border-radius:8px;background:var(--card)}
.sld-buy.on{background:var(--gold-tint);border-color:var(--gold)}
.sld-prices{display:flex;flex-wrap:wrap;gap:8px 22px;font-variant-numeric:tabular-nums;font-size:15px}
.sld-prices span,.sld-q>span{display:block;font-size:12.5px;color:var(--muted);font-weight:500}
.sld-prices .sl-dim{display:inline;font-size:15px}
.sld-q>span{margin-bottom:3px}
.sld-load{color:var(--muted);margin-top:22px}
.sld-retry{border:0;background:none;padding:0;font:inherit;color:var(--gold-deep);text-decoration:underline;cursor:pointer}
.sld-pics{display:grid;gap:12px;margin-top:18px}
.sld-pics.two{grid-template-columns:1fr 1.6fr}
.sld-fig{margin:0;border:1px solid var(--line);border-radius:8px;background:#fff;padding:10px;display:flex;flex-direction:column;justify-content:space-between;gap:6px}
.sld-fig img{width:100%;height:auto;max-height:260px;object-fit:contain;display:block}
.sld-fig figcaption{font-size:12.5px;color:#5b6475}
.sld-fig figcaption a{color:#8a6326}
.sld-sec{margin-top:24px}
.sld-sec h3{font-size:17px;margin:0 0 10px;display:flex;align-items:center;gap:8px}
.sld-cnt{font-size:12.5px;font-weight:700;padding:2px 9px;border-radius:999px;background:var(--gold-tint);color:var(--gold-deep)}
.sld-spec{display:grid;grid-template-columns:max-content 1fr max-content 1fr;gap:1px;margin:0;background:var(--line);border:1px solid var(--line);border-radius:8px;overflow:hidden;font-size:14.5px}
.sld-spec dt,.sld-spec dd{margin:0;padding:7px 12px;background:var(--card)}
.sld-spec dt{color:var(--muted);background:var(--paper)}
.sld-nav{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.sld-nav button{font:inherit;font-size:13.5px;font-weight:600;padding:6px 12px;border:1.5px solid var(--line);border-radius:999px;background:var(--card);color:var(--ink);cursor:pointer}
.sld-nav button:hover{border-color:var(--gold);color:var(--gold-deep)}
.sld-sec,.sld-pics{scroll-margin-top:12px}
.sld-chips{display:flex;flex-wrap:wrap;gap:6px}
.sld-chips span{padding:4px 10px;border:1px solid var(--line);border-radius:999px;font-size:13.5px;background:var(--card)}
.sld-vq{width:100%;font:inherit;font-size:15px;padding:9px 12px;border:1.5px solid var(--line);border-radius:6px;background:var(--card);color:var(--ink);margin-bottom:10px}
.sld-vq:focus{border-color:var(--gold);outline:none}
.sld-n{font-size:13px;color:var(--muted);margin:0 0 6px}
.sld-tab{width:100%;border-collapse:collapse;font-size:14px}
.sld-tab thead th{text-align:left;font-size:12.5px;font-weight:600;color:var(--muted);padding:6px 10px;border-bottom:1px solid var(--line)}
.sld-tab .sld-mk th{text-align:left;padding:12px 10px 6px;font-family:var(--display);font-size:16px;color:var(--ink);border-bottom:1px solid var(--line);background:var(--paper)}
.sld-tab td{padding:7px 10px;border-bottom:1px solid var(--line);vertical-align:top}
.sld-tab td span{display:block;font-size:12.5px;color:var(--muted)}
.sld-yr{white-space:nowrap;font-variant-numeric:tabular-nums}
.sld-fit{white-space:nowrap}
.sld-fit em{display:block;font-style:normal;font-size:12px;font-weight:600}
.sld-fit em.rec{color:#2f7a3e}
.sld-fit em.alt{color:var(--muted)}
@media (max-width:640px){.sld-pics.two{grid-template-columns:1fr}.sld-spec{grid-template-columns:max-content 1fr}.sld-spec .pad{display:none}.sld-head{padding:14px 16px}.sld-body{padding:14px 16px 32px}.sld-fit{white-space:normal}}
`;
const E = [
  ["assets/sa-home.js", [
    ["// The technical details come from stravik_sa_parts_info(), which answers the same customers as stravik_sa_stock().",
     "// The technical details come from stravik_sa_parts_info(), which answers the same customers as stravik_sa_stock().\n// A part number (or the link under a part) opens a details panel: every vehicle application, the technical details,\n// the drawing and the quantity, from stravik_sa_part_detail(p_pn)."],
    ["function infoHtml(i){\n  if(!i)return \"\";\n  const oe=(i[1]||[]).join(\", \"),xr=(i[2]||[]).join(\", \"),veh=(i[3]||[]).join(\", \"),more=Math.max(0,(i[4]||0)-(i[3]||[]).length);\n  return (i[0]?`<span class=\"sl-t\">${esc(i[0])}</span>`:\"\")+(oe?`<span class=\"sl-t\"><b>OE</b> ${esc(cut(oe,170))}</span>`:\"\")+\n    (xr||veh?`<details class=\"sl-more\"><summary>Cross-references and vehicles</summary>${xr?`<span class=\"sl-t\"><b>Replaces</b> ${esc(xr)}</span>`:\"\"}${veh?`<span class=\"sl-t\"><b>Fits</b> ${esc(veh)}${more?\", and \"+num(more)+\" more\":\"\"}</span>`:\"\"}</details>`:\"\");\n}",
     "function infoHtml(i,pn){\n  if(!i)return \"\";\n  const oe=(i[1]||[]).join(\", \"),xr=(i[2]||[]).join(\", \"),dw=/(^|; )Drawing: /.test(i[0]||\"\");\n  return (i[0]?`<span class=\"sl-t\">${esc(i[0])}</span>`:\"\")+(oe?`<span class=\"sl-t\"><b>OE</b> ${esc(cut(oe,170))}</span>`:\"\")+(xr?`<span class=\"sl-t\"><b>Replaces</b> ${esc(xr)}</span>`:\"\")+\n    `<button type=\"button\" class=\"sl-det\" data-det=\"${esc(pn)}\">${i[4]?\"Vehicle applications, technical details\":\"Technical details\"}${dw?\" and drawing\":\"\"} ›</button>`;\n}"],
    ["<td class=\"sl-pn\"><a href=\"${esc(cartItem(r).link)}\">${esc(r.pn)}</a></td>",
     "<td class=\"sl-pn\"><a href=\"${esc(cartItem(r).link)}\" data-det=\"${esc(r.pn)}\">${esc(r.pn)}</a></td>"],
    ["<div class=\"sl-info\" data-info=\"${esc(r.pn)}\">${infoHtml(L.info&&L.info[r.pn])}</div>",
     "<div class=\"sl-info\" data-info=\"${esc(r.pn)}\">${infoHtml(L.info&&L.info[r.pn],r.pn)}</div>"],
    ["el.innerHTML=infoHtml(i[el.dataset.info]);",
     "el.innerHTML=infoHtml(i[el.dataset.info],el.dataset.info);"],
    ["  let tm=0;root.querySelector(\"#slq\").oninput=",
     DRAWER.replace(/^\n/, "") + "  let tm=0;root.querySelector(\"#slq\").oninput="]]],
  ["assets/sa-home.css", [["\n.sl-empty{", CSS + ".sl-empty{"]]],
  ["index.html", [["/assets/sa-home.js?v=7\"", "/assets/sa-home.js?v=8\""], ["/assets/sa-home.css?v=3\"", "/assets/sa-home.css?v=4\""]]]];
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
console.log("South Africa store list: details panel with vehicle applications, technical details and drawing");
