// Site edit, 21 Dec 2026: the warranty form accepts only the battery numbers that were shipped. South Africa: the numbers with
// serial labels (public.stravik_serial_parts). Every other country: the numbers in public.stravik_shipped_parts (RFQ P00335 for now).
// The suggestions under "Stravik battery number" show only those numbers for the chosen country; any other number is refused.
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const p = "assets/warranty.js";
let s = fs.readFileSync(p, "utf8");
const edits = [
  [`const needSn=()=>LOCK||($("w_country").value==="South Africa"&&(!B||!SP||SP[B.pn]!=null));
function sync(){const c=$("w_country").value,ns=needSn();show($("w_snrow"),ns);show($("w_porow"),!ns&&!!c);
  if(ns&&!LOCK&&B&&SP&&SP[B.pn]&&!$("w_sn").value)$("w_sn").value=SP[B.pn];
  SN=ns?(SERV&&(!B||SERV.pn===B.pn)?{ok:true,sn:SERV.sn,pn:SERV.pn,b:BAT&&BAT[SERV.pn]}:{ok:false}):(B?{ok:true,pn:B.pn,b:B.b}:{ok:false});
  vehicles();tests();}`,
   `let ROW=null;   // battery numbers shipped to every country except South Africa
const needSn=()=>LOCK||$("w_country").value==="South Africa";
const allowed=pn=>{const c=$("w_country").value;if(LOCK||!c)return true;return c==="South Africa"?(!SP||SP[pn]!=null):(!ROW||!ROW.length||ROW.includes(pn));};
function sync(){const c=$("w_country").value,ns=needSn();show($("w_snrow"),ns);show($("w_porow"),!ns&&!!c);
  if(BAT){const dl=$("w_pnlist"),ks=Object.keys(BAT).filter(k=>c?allowed(k):(!ROW||!ROW.length||ROW.includes(k)||(SP&&SP[k]!=null))).sort().join("|");
    if(dl.dataset.k!==ks){dl.dataset.k=ks;dl.innerHTML="";ks.split("|").filter(Boolean).forEach(k=>dl.appendChild(new Option(k+" · "+BAT[k].desc,k)));}}
  const ok=!B||allowed(B.pn);
  if(B&&!LOCK){const el=$("w_pnmsg");if(ok)setB(B.pn);else{el.classList.add("bad");el.textContent="Battery "+B.pn+" is not sold in "+c+". Check the number on the battery label.";}}
  if(ns&&!LOCK&&ok&&B&&SP&&SP[B.pn]&&!$("w_sn").value)$("w_sn").value=SP[B.pn];
  SN=!ok?{ok:false}:ns?(SERV&&(!B||SERV.pn===B.pn)?{ok:true,sn:SERV.sn,pn:SERV.pn,b:BAT&&BAT[SERV.pn]}:{ok:false}):(B?{ok:true,pn:B.pn,b:B.b}:{ok:false});
  vehicles();tests();}`],
  [`rpc("stravik_serial_parts",{}).then(j=>{SP=j&&typeof j==="object"?j:null;}).catch(()=>{SP=null;}).then(()=>list).then(sync);`,
   `Promise.all([rpc("stravik_serial_parts",{}).then(j=>{SP=j&&typeof j==="object"?j:null;}).catch(()=>{SP=null;}),
  rpc("stravik_shipped_parts",{}).then(j=>{ROW=Array.isArray(j)?j:null;}).catch(()=>{ROW=null;})]).then(()=>list).then(sync);`],
  [`list.then(()=>{if(BAT){const dl=$("w_pnlist");Object.keys(BAT).sort().forEach(k=>dl.appendChild(new Option(k+" · "+BAT[k].desc,k)));}
  if(!qs&&q`, `list.then(()=>{
  if(!qs&&q`],
  [`req("w_pn",!!B||SN.ok);req("w_sn",SN.ok);}`, `req("w_pn",(!!B&&allowed(B.pn))||SN.ok);req("w_sn",SN.ok);}`]];
for (const [a, b] of edits) {
  if (s.split(a).length !== 2) { console.error("Text not found exactly once in " + p + ": " + a.slice(0, 90)); process.exit(1); }
  s = s.replace(a, () => b);
}
fs.writeFileSync(p, s);
console.log("Warranty form: only shipped battery numbers");
