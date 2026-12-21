// Site edit, 21 Dec 2026: South Africa container 1 batteries are already labelled with a QR code for each battery
// (/warranty/battery/?s=<serial no.>). The form takes that route again: the serial number is filled in and locked, checked with
// public.stravik_serial_check, and the registration is saved by serial (one per battery), with no Stravik battery number or PO box.
// A serial typed into the Stravik battery number box (damaged QR code) is recognised and handled the same way.
// Every other battery (Angola and the rest of the world) has one common QR code that opens /batteries/, and registers with the
// Stravik battery number and the store's PO number, as before.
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
const BP = "tools/build-pages.js", WJ = "assets/warranty.js";
rep(BP, `<div class="full" id="w_pnrow"><label for="w_pn">Stravik battery number</label><input id="w_pn" required list="w_pnlist" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="for example SVGDK021" maxlength="12">`,
`<div class="full" id="w_snrow" hidden><label for="w_sn">Serial number</label><input id="w_sn" readonly aria-readonly="true" class="locked" autocomplete="off" maxlength="30"><div class="err">This serial number can't be registered.</div><div class="wbat" id="w_snmsg" aria-live="polite"></div></div>
<div class="full" id="w_pnrow"><label for="w_pn">Stravik battery number</label><input id="w_pn" required list="w_pnlist" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="for example SVGDK021" maxlength="24">`);
rep(BP, `// The battery is identified by its Stravik battery number and the store's PO number for that sale (labels carry no serial number).`,
`// The battery is identified by its Stravik battery number and the store's PO number for that sale (labels carry no serial number).
// /warranty/battery/?s=<serial no.>: South Africa container 1 only, whose labels carry a QR code for each battery: registered by serial.`);
rep(WJ, `const P=new URLSearchParams(location.search),q=P.get("pn");
function checkPn(){const el=$("w_pnmsg"),v=clean($("w_pn").value);SN={ok:false};el.classList.remove("bad");
  if(v.length<6){el.textContent="";vehicles();tests();return;}`,
`const P=new URLSearchParams(location.search),q=P.get("pn"),qs=P.get("s");
// South Africa container 1: each battery has its own QR code (?s=<serial no.>) and is registered by serial, once
let SER=null,SRC="qr",snSeq=0;
const isSerial=v=>/^SV[A-Z0-9]{6}\\d{4}[A-Z0-9]{5}$/.test(v);
async function checkSn(){const el=$("w_snmsg"),seq=++snSeq;SN={ok:false};el.classList.remove("bad");el.textContent="Checking…";
  try{const j=await rpc("stravik_serial_check",{p_serial:SER});await list;if(seq!==snSeq)return;
    if(!j.found){el.classList.add("bad");el.textContent="We can't find serial number "+SER+". Check it against the label on the battery, or contact info@zenterparts.com with a photo of the label.";}
    else if(j.registered){el.classList.add("bad");el.textContent="This battery was already registered"+(j.registered_on?" on "+dmy(j.registered_on):"")+". Each battery can be registered once.";}
    else if(j.void){el.classList.add("bad");el.textContent="This serial number can't be registered. Contact info@zenterparts.com.";}
    else{const b=BAT&&BAT[j.app_pn||j.pn];SN={ok:true,sn:j.serial||SER,pn:j.pn,b};if(j.serial){SER=j.serial;$("w_sn").value=j.serial;}
      el.innerHTML=\`<b>Stravik \${esc(b?b.desc:j.pn)}</b>, battery \${esc(j.pn)}\${b&&b.ser?", "+esc(b.ser):""}\`;}
  }catch(e){if(seq===snSeq){el.classList.add("bad");el.textContent="The serial number couldn't be checked. Check your connection and try again.";}}
  vehicles();tests();}
function serialMode(v,src){SER=String(v).toUpperCase().trim().slice(0,30);SRC=src;$("w_sn").value=SER;show($("w_snrow"),true);show($("w_pnrow"),false);show($("w_porow"),false);checkSn();}
if(qs)serialMode(qs,"qr");
function checkPn(){if(SER)return;const el=$("w_pnmsg"),v=clean($("w_pn").value);SN={ok:false};el.classList.remove("bad");
  if(isSerial(v)){serialMode($("w_pn").value,"typed");return;}
  if(v.length<6){el.textContent="";vehicles();tests();return;}`);
rep(WJ, `(SN.ok?" | "+SN.pn+($("w_po").value.trim()?" PO "+$("w_po").value.trim():""):"")`,
`(SN.ok?" | "+(SN.sn||SN.pn+($("w_po").value.trim()?" PO "+$("w_po").value.trim():"")):"")`);
rep(WJ, `  await list;if(!SN.ok)checkPn();
  req("w_pn",SN.ok);req("w_po",clean($("w_po").value).length>=2);`,
`  await list;if(!SN.ok){if(SER)await checkSn();else checkPn();}
  if(SER)req("w_sn",SN.ok);else{req("w_pn",SN.ok);req("w_po",clean($("w_po").value).length>=2);}`);
rep(WJ, `const payload={pn:SN.pn,po_no:v("w_po"),replaces:`, `const payload={...(SER?{serial:SN.sn,serial_source:SRC}:{pn:SN.pn,po_no:v("w_po")}),replaces:`);
rep(WJ, `"PO number: "+j.po_no,`, `j.serial?"Serial number: "+j.serial:"PO number: "+j.po_no,`);
rep(WJ, `, PO \${esc(j.po_no)}.<br>\``, `, \${j.serial?"serial "+esc(j.serial):"PO "+esc(j.po_no)}.<br>\``);
for (const [p, s] of Object.entries(files)) fs.writeFileSync(p, s);
console.log("Warranty form: serial QR route for South Africa container 1");
