// Site edit, 21 Dec 2026: one warranty form for every market. The country of sale is the first field and decides what
// identifies the battery: in South Africa, a battery number whose labels carry a serial (public.stravik_serial_parts) is
// registered by serial number; everywhere else by the store's PO number. The serial is filled in and locked from the QR code
// (?s=<serial no.>); opened any other way, the start of the serial is filled in from the battery number and the fitter types the rest.
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const files = {};
const get = p => (files[p] = files[p] || fs.readFileSync(p, "utf8"));
function rep(p, a, b) {
  const s = get(p);
  if (s.split(a).length !== 2) { console.error("Text not found exactly once in " + p + ": " + a.slice(0, 90)); process.exit(1); }
  files[p] = s.replace(a, () => b);
}
function between(p, start, end, b) {
  const s = get(p), i = s.indexOf(start), j = s.indexOf(end);
  if (i < 0 || j < 0 || s.indexOf(start, i + 1) >= 0 || s.indexOf(end, j + 1) >= 0 || j < i) { console.error("Section not found once in " + p + ": " + start.slice(0, 60)); process.exit(1); }
  files[p] = s.slice(0, i) + b + s.slice(j);
}
const BP = "tools/build-pages.js", WJ = "assets/warranty.js";
const COUNTRY = `<label for="w_country">Country of sale</label><select id="w_country" required>\${COUNTRIES.map(c => \`<option\${c === "South Africa" ? " selected" : ""}>\${esc(c)}</option>\`).join("")}</select><div class="err">Choose the country.</div></div>`;
rep(BP, `<div>` + COUNTRY + `\n`, ``);
rep(BP, `<div class="full" id="w_snrow" hidden><label for="w_sn">Serial number</label><input id="w_sn" readonly aria-readonly="true" class="locked" autocomplete="off" maxlength="30"><div class="err">This serial number can't be registered.</div><div class="wbat" id="w_snmsg" aria-live="polite"></div></div>
`, `<div class="full">` + COUNTRY.replace(`<select id="w_country" required>`, `<select id="w_country" required><option value="">Choose…</option>`).replace(`\${c === "South Africa" ? " selected" : ""}`, ``) + `\n`);
rep(BP, `<div class="full" id="w_porow"><label for="w_po">PO number</label>`,
`<div class="full" id="w_snrow" hidden><label for="w_sn">Serial number</label><input id="w_sn" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="30" placeholder="for example SVSDH002-2611-239QH"><div class="err">Enter the serial number printed on the battery label.</div><div class="wbat" id="w_snmsg" aria-live="polite"></div></div>
<div class="full" id="w_porow" hidden><label for="w_po">PO number</label>`);
between(WJ, "// ---------- battery: the Stravik battery number", "// ---------- replacement under warranty",
`// ---------- battery: one form for every market. The country of sale decides what identifies the battery:
// South Africa, for battery numbers whose labels carry a serial (public.stravik_serial_parts): the serial number, one registration each;
// everywhere else: the Stravik battery number and the store's PO number for the sale.
// The QR code on a South Africa label opens ?s=<serial no.>: country, battery number and serial are filled in and locked.
let SN={ok:false},B=null,SERV=null,SP=null,LOCK=false,SRC="typed",snSeq=0;
const P=new URLSearchParams(location.search),q=P.get("pn"),qs=P.get("s");
const isSerial=v=>/^SV[A-Z0-9]{6}\\d{4}[A-Z0-9]{5}$/.test(v);
const needSn=()=>LOCK||($("w_country").value==="South Africa"&&(!B||!SP||SP[B.pn]!=null));
function sync(){const c=$("w_country").value,ns=needSn();show($("w_snrow"),ns);show($("w_porow"),!ns&&!!c);
  if(ns&&!LOCK&&B&&SP&&SP[B.pn]&&!$("w_sn").value)$("w_sn").value=SP[B.pn];
  SN=ns?(SERV&&(!B||SERV.pn===B.pn)?{ok:true,sn:SERV.sn,pn:SERV.pn,b:BAT&&BAT[SERV.pn]}:{ok:false}):(B?{ok:true,pn:B.pn,b:B.b}:{ok:false});
  vehicles();tests();}
function setB(pn){const el=$("w_pnmsg"),b=BAT&&BAT[pn];el.classList.remove("bad");B=b?{pn:b.pn,b}:null;
  if(b){if($("w_pn").value!==b.pn)$("w_pn").value=b.pn;el.innerHTML=\`<b>Stravik \${esc(b.desc)}</b>, battery \${esc(b.pn)}\${b.ser?", "+esc(b.ser):""}\`;}return !!b;}
function checkPn(){if(LOCK)return;const el=$("w_pnmsg"),raw=$("w_pn").value,v=clean(raw);
  if(isSerial(v)){$("w_country").value="South Africa";$("w_country").dispatchEvent(new Event("change"));$("w_pn").value=v.slice(0,8);$("w_sn").value=raw.trim().toUpperCase();setB(v.slice(0,8));checkSn();return;}
  if(v.length<6){B=null;el.classList.remove("bad");el.textContent="";sync();return;}
  if(!BAT){B=null;el.classList.add("bad");el.textContent="The battery list couldn't be loaded. Check your connection and reload the page.";sync();return;}
  if(!setB(v)){el.classList.add("bad");el.textContent="We can't find Stravik battery number "+raw.trim()+". Check it against the battery label (for example SVGDK021).";}
  else if($("w_sn").value&&clean($("w_sn").value).slice(0,8)!==B.pn){$("w_sn").value="";SERV=null;$("w_snmsg").textContent="";}
  sync();}
async function checkSn(){const el=$("w_snmsg"),raw=$("w_sn").value.trim(),seq=++snSeq;SERV=null;el.classList.remove("bad");
  if(!isSerial(clean(raw))){el.textContent="";sync();return;}
  el.textContent="Checking…";
  try{const j=await rpc("stravik_serial_check",{p_serial:raw});await list;if(seq!==snSeq)return;
    if(!j.found){el.classList.add("bad");el.textContent="We can't find serial number "+raw+". Check it against the label on the battery, or contact info@zenterparts.com with a photo of the label.";}
    else if(j.registered){el.classList.add("bad");el.textContent="This battery was already registered"+(j.registered_on?" on "+dmy(j.registered_on):"")+". Each battery can be registered once.";}
    else if(j.void){el.classList.add("bad");el.textContent="This serial number can't be registered. Contact info@zenterparts.com.";}
    else if(B&&!LOCK&&j.pn!==B.pn){el.classList.add("bad");el.textContent="This serial number is for battery "+j.pn+", not "+B.pn+". Check both against the label.";}
    else{SERV={sn:j.serial||raw,pn:j.pn};if(j.serial)$("w_sn").value=j.serial;if(!B||LOCK)setB(j.pn)||($("w_pn").value=j.pn);el.textContent="";}
  }catch(e){if(seq===snSeq){el.classList.add("bad");el.textContent="The serial number couldn't be checked. Check your connection and try again.";}}
  sync();}
const lock=el=>{el.readOnly=true;el.setAttribute("aria-readonly","true");el.classList.add("locked");};
if(qs){LOCK=true;SRC="qr";$("w_country").value="South Africa";$("w_sn").value=String(qs).toUpperCase().trim().slice(0,30);$("w_pn").value=clean(qs).slice(0,8);lock($("w_sn"));lock($("w_pn"));checkSn();}
rpc("stravik_serial_parts",{}).then(j=>{SP=j&&typeof j==="object"?j:null;}).catch(()=>{SP=null;}).then(()=>list).then(sync);
list.then(()=>{if(BAT){const dl=$("w_pnlist");Object.keys(BAT).sort().forEach(k=>dl.appendChild(new Option(k+" · "+BAT[k].desc,k)));}
  if(!qs&&q&&!$("w_pn").value)$("w_pn").value=String(q).toUpperCase().slice(0,12);if(!qs){if($("w_pn").value)checkPn();else sync();}});
{let t=0;$("w_pn").addEventListener("input",()=>{clearTimeout(t);t=setTimeout(()=>list.then(checkPn),300);});$("w_pn").addEventListener("change",()=>list.then(checkPn));
  let u=0;$("w_sn").addEventListener("input",()=>{if(LOCK)return;SRC="typed";clearTimeout(u);u=setTimeout(checkSn,400);});
  $("w_sn").addEventListener("focus",()=>{if(!LOCK)setTimeout(()=>{const n=$("w_sn").value.length;try{$("w_sn").setSelectionRange(n,n);}catch(e){}},0);});
  $("w_country").addEventListener("change",()=>list.then(sync));}

`);
rep(WJ, `  await list;if(!SN.ok){if(SER)await checkSn();else checkPn();}
  if(SER)req("w_sn",SN.ok);else{req("w_pn",SN.ok);req("w_po",clean($("w_po").value).length>=2);}`,
`  await list;req("w_country",!!$("w_country").value);
  if(needSn()){if(!SN.ok)await checkSn();req("w_pn",!!B||SN.ok);req("w_sn",SN.ok);}
  else{if(!SN.ok)checkPn();req("w_pn",SN.ok);if($("w_country").value)req("w_po",clean($("w_po").value).length>=2);}`);
rep(WJ, `const payload={...(SER?{serial:SN.sn,serial_source:SRC}:{pn:SN.pn,po_no:v("w_po")}),replaces:`,
`const payload={...(SN.sn?{serial:SN.sn,serial_source:SRC}:{pn:SN.pn,po_no:v("w_po")}),replaces:`);
for (const [p, s] of Object.entries(files)) fs.writeFileSync(p, s);
console.log("Warranty form: one form, the country decides serial number or PO number");
