// Find a part: filters use the full vehicle list (item.a) instead of the short field (item.mo), which usually holds one vehicle
const fs=require("fs"),F="assets/app.js";let s=fs.readFileSync(F,"utf8");
function edit(a,b){const n=s.split(a).length-1;if(n!==1)throw new Error("expected 1, found "+n+": "+a.slice(0,90));s=s.replace(a,()=>b);}
edit(`d.items.forEach(i=>{i.keys=[fclean(i.pn)].concat((i.n||[]).map(fclean));i.text=[(i.mk||[]).join(" "),i.mo||"",i.e||"",i.d||"",d.T[i.t].one].join(" ").toLowerCase();});
    d.makes=`,
`// every vehicle the filter fits: a = [make index, model, model code, engine, fuel, cc, years]
    d.items.forEach(i=>{
      i.keys=[fclean(i.pn)].concat((i.n||[]).map(fclean));
      i.apps=(i.a||[]).map(a=>{const mk=d.makes[a[0]]||"",mo=fmodel(a[1]);return {mk,mo,yr:fyears(a[6]),t:lc([mk,a[1],mo,a[2],a[3]].join(" "))};});
      if(!i.apps.length)i.apps=(i.mk||[]).map(mk=>({mk,mo:fmodel(i.mo),yr:fyears(i.y),t:lc([mk,i.mo,i.e].join(" "))}));
      i.about=lc([i.d,d.T[i.t].one].join(" "));
      i.text=[...new Set(i.apps.map(a=>a.t))].join(" ")+" "+lc([(i.mk||[]).join(" "),i.mo,i.e].join(" "))+" "+i.about;});
    d.makes=`);
edit(`const FCOUNT=(d,code)=>`,
`// the model without its codes and engine: "COROLLA Compact (_E11_) 1.6 Aut. (AE111_)" -> "COROLLA Compact"; "ALMERA ALMERA" -> "ALMERA"
function fmodel(t){let w=String(t||"").replace(/\\s*\\(.*$/,"").replace(/\\s+\\d+[.,]\\d.*$/,"").trim().split(/\\s+/).filter(Boolean);const h=w.length/2;if(h&&w.length%2===0&&w.slice(0,h).join(" ")===w.slice(h).join(" "))w=w.slice(0,h);return w.join(" ");}
// "02.2000-06.2005", "2002-06", "05.2010 -", "2012" -> [first year, last year]
function fyears(t){const r=String(t||"").trim(),n=(r.match(/\\d{4}/g)||[]).map(Number);if(!n.length)return null;if(n.length>1)return [n[0],n[1]];
  const m=/^\\d{4}\\s*[-–]\\s*(\\d{2})$/.exec(r);if(m){let y=Math.floor(n[0]/100)*100+Number(m[1]);if(y<n[0])y+=100;return [n[0],y];}
  if(/[-–]\\s*$/.test(r))return [n[0],0];if(/^[-–]/.test(r))return [0,n[0]];return [n[0],n[0]];}
const fyIn=(r,y)=>!y||!r||(y>=r[0]&&(!r[1]||y<=r[1]));
const fappOk=(a,v)=>mkHit(v.mk,a.mk)&&(!v.m||a.t.includes(v.m))&&fyIn(a.yr,v.y);
// the vehicles to show in a result: the ones that were searched for, otherwise the makes
function fveh(i,q,v){
  let apps=[];
  if(v)apps=i.apps.filter(a=>fappOk(a,v));
  else if(q){const w=lc(window.svq?window.svq(q):q).split(/\\s+/).filter(x=>x&&!i.about.includes(x));if(w.length)apps=i.apps.filter(a=>w.every(x=>a.t.includes(x)));}
  if(!apps.length)return i.apps.length===1&&i.mo?[(i.mk||[]).join(", "),i.mo,i.y].filter(Boolean).join(" · "):(i.mk||[]).join(", ");
  const by=new Map();apps.forEach(a=>{const k=[a.mk,a.mo].filter(Boolean).join(" ");if(!by.has(k))by.set(k,[]);if(a.yr)by.get(k).push([a.yr[0],a.yr[1]||9999]);});
  // ranges that touch are joined; a gap between two generations stays visible
  const out=[...by].map(([k,l])=>{const j=[];l.sort((x,y)=>x[0]-y[0]).forEach(r=>{const p=j[j.length-1];if(p&&r[0]<=p[1]+1)p[1]=Math.max(p[1],r[1]);else j.push(r.slice());});
    return k+(j.length?" "+j.map(r=>r[0]===r[1]?r[0]:(r[0]||"")+"–"+(r[1]===9999?"":r[1])).join(" / "):"");});
  return out.slice(0,3).join(", ")+(out.length>3?" +"+(out.length-3)+" more":"");
}
const FCOUNT=(d,code)=>`);
edit(`fl.items.forEach(i=>(i.mk||[]).forEach(mk=>{(i.mo||"").split(/[;,]/).map(x=>x.trim()).filter(Boolean).forEach(mo=>add(mk,mo));if(!i.mo)add(mk);}));`,
`fl.items.forEach(i=>i.apps.forEach(a=>add(a.mk,a.mo)));`);
edit(`const fl=ix.fl.items.filter(i=>(i.mk||[]).some(x=>mkHit(mk,x))&&(!m||lc(i.mo).includes(m))&&yearIn(i.y,y));`,
`const fl=ix.fl.items.filter(i=>i.apps.some(a=>fappOk(a,{mk,m,y})));`);
edit(`function flResults(d,list,q,max){`,`function flResults(d,list,q,max,v){`);
edit(`\${shown.map(x=>frow(d,x.i,q)).join("")}`,`\${shown.map(x=>frow(d,x.i,q,v)).join("")}`);
edit(`flResults(ix.fl,r.fl.map(i=>({i})),"",100)`,`flResults(ix.fl,r.fl.map(i=>({i})),"",100,{mk,m:bv.mq,y:bv.yr})`);
edit(`function frow(d,i,q){`,`function frow(d,i,q,v){`);
edit(`const veh=[(i.mk||[]).join(", "),i.mo,i.y].filter(Boolean).join(" · ");
  const item={key:i.pn,no:i.pn,cat:"Filters",desc:fdesc(d,i),link:"/filter/"+i.pn+"/",kind:"filter"},on=Cart.has(i.pn);
  return \`<tr`,`const veh=fveh(i,q,v);
  const item={key:i.pn,no:i.pn,cat:"Filters",desc:fdesc(d,i),link:"/filter/"+i.pn+"/",kind:"filter"},on=Cart.has(i.pn);
  return \`<tr`);
// words of the filter type ("air", "oil", "cabin") are looked for in the filter's own description, never in vehicle names ("Airtrek")
edit(`function fmatch(i,q){`,`const FTYPEW=/^(air|oil|fuel|cabin|coolant|filters?)$/;
function fmatch(i,q){`);
{const k=s.indexOf("function fmatch(i,q){"),a="return words.every(w=>i.text.includes(w)||",j=s.indexOf(a,k);if(j<0||j-k>500)throw new Error("fmatch");
  s=s.slice(0,j)+"return words.every(w=>(FTYPEW.test(w)?i.about:i.text).includes(w.replace(/^filters$/,\"filter\"))||"+s.slice(j+a.length);}
fs.writeFileSync(F,s);
