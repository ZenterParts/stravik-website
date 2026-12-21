// Site edit, 21 Dec 2026: battery labels carry no serial number any more. One QR code on every Stravik battery opens
// https://stravikparts.com/batteries/, which now has a "Register your battery warranty" box at the top. The warranty form asks
// for the Stravik battery number from the label and, under it, the store's PO number for that sale (public.stravik_fitment_register
// takes pn and po_no; one registration per battery number and PO for each seller).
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
function between(p, start, end, b) {   // replace from start (included) to end (excluded)
  const s = get(p), i = s.indexOf(start), j = s.indexOf(end);
  if (i < 0 || j < 0 || s.indexOf(start, i + 1) >= 0 || s.indexOf(end, j + 1) >= 0 || j < i) { console.error("Section not found once in " + p + ": " + start.slice(0, 60)); process.exit(1); }
  files[p] = s.slice(0, i) + b + s.slice(j);
}

// ---------- 1. /batteries/: warranty registration box at the top of the page
const BP = "tools/build-pages.js";
rep(BP, `  const body = \`<script>(function(){var s=location.search,h=location.hash;if(/[?&](type|q|tab|pn|series|box|make|dwg|app)=/.test(s)||/^#SV[A-Z0-9]{6}$/i.test(h))location.replace("/batteries/catalogue/"+s+h);})();</script>
<section class="bhero">`,
`  const body = \`<script>(function(){var s=location.search,h=location.hash;if(/[?&](type|q|tab|pn|series|box|make|dwg|app)=/.test(s)||/^#SV[A-Z0-9]{6}$/i.test(h))location.replace("/batteries/catalogue/"+s+h);})();</script>
<section class="bwarr" id="warranty"><div class="wrap bwarr-in"><span class="bwarr-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg></span><div class="bwarr-t"><h2>Register your battery warranty</h2><p>Sold or fitted a Stravik battery? Register it here with the Stravik battery number from the label and your PO number for the sale. No registration, no warranty.</p></div><a class="btn bwarr-btn" href="/warranty/battery/">Register warranty</a></div></section>
<section class="bhero">`);

// ---------- 2. /warranty/battery/: Stravik battery number and PO number instead of the serial number
rep(BP, `// /warranty/battery/?s=<serial no.>: opened from the QR code printed with each battery's own serial number (one registration per serial).
// /warranty/battery/?pn=<Stravik no.>: from the warranty block on each battery page. Registration is by serial number only.`,
`// /warranty/battery/: from the "Register your battery warranty" box on /batteries/ (the QR code on every battery label opens /batteries/).
// /warranty/battery/?pn=<Stravik no.>: from the warranty block on each battery page, with the battery number filled in.
// The battery is identified by its Stravik battery number and the store's PO number for that sale (labels carry no serial number).`);
rep(BP, `desc = "Register a Stravik battery fitment for warranty: serial number, seller, vehicle, the tester results at fitment and the fitment photos.";`,
`desc = "Register a Stravik battery fitment for warranty: Stravik battery number, PO number, seller, vehicle, the tester results at fitment and the fitment photos.";`);
rep(BP, `<div class="full" id="w_snrow"><label for="w_sn">Serial number</label><input id="w_sn" required autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="SVPDH003-2611-7K3M9" maxlength="24"><div class="err">Scan the QR code on the battery, or enter the serial number printed next to it.</div><div class="wbat" id="w_snmsg" aria-live="polite"></div><p class="wsub" id="w_snhelp">Scan the QR code on the battery with the phone camera: it opens this page with the serial number filled in. <button type="button" class="btn line" id="w_scan" hidden style="margin-left:6px;padding:6px 12px">Scan the QR code</button></p></div>`,
`<div class="full" id="w_pnrow"><label for="w_pn">Stravik battery number</label><input id="w_pn" required list="w_pnlist" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="for example SVGDK021" maxlength="12"><datalist id="w_pnlist"></datalist><div class="err">Enter the Stravik battery number printed on the battery label.</div><div class="wbat" id="w_pnmsg" aria-live="polite"></div><p class="wsub">Printed in large letters on the battery label, next to the barcode.</p></div>
<div class="full" id="w_porow"><label for="w_po">PO number</label><input id="w_po" required autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40" placeholder="Your PO number for this battery"><div class="err">Enter the PO number you created for the sale of this battery.</div><p class="wsub">The store creates a PO for each battery it sells. Enter that PO number here: each battery is registered once, with its own PO number.</p></div>`);
rep(BP, `<label for="w_repref">Registration number or serial number of the original battery</label><input id="w_repref" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="30" placeholder="SW-261120-AB12 or SVPDH003-2611-7K3M9"><div class="err">Enter the registration number or serial number of the battery it replaces.</div>`,
`<label for="w_repref">Registration number of the original battery</label><input id="w_repref" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="30" placeholder="for example SW-261120-AB12"><div class="err">Enter the registration number of the battery it replaces.</div>`);
rep(BP, `Choose the vehicle from the Stravik application list for this battery. Scan or enter the serial number first.</p></div>`,
`Choose the vehicle from the Stravik application list for this battery. Enter the Stravik battery number first.</p></div>`);

// ---------- 3. assets/warranty.js
const WJ = "assets/warranty.js";
rep(WJ, `// Opened from the QR code on each battery (?s=<serial no.>: the serial is filled in and locked) or from a battery page (?pn=<Stravik no.>).
// The serial decides the battery (public.stravik_serial_check). The vehicle is chosen from the application list of that battery
// (batteries.json; a regional number such as the South Africa SVS... numbers uses the list of the part it is the same as, app_pn).`,
`// Opened from the "Register your battery warranty" box on /batteries/ (the QR code on every battery label opens /batteries/), or from a
// battery page (?pn=<Stravik no.>: the battery number is filled in). The battery is the Stravik battery number from the label, checked
// against batteries.json, and the store's PO number for the sale (one registration per battery number and PO for each seller).
// The vehicle is chosen from the application list of that battery (batteries.json).`);
rep(WJ, `// folder only Stravik staff can open. The serial format is checked by the database, so a new serial format needs no change here.`,
`// folder only Stravik staff can open.`);
between(WJ, "// ---------- serial number:", "// ---------- replacement under warranty",
`// ---------- battery: the Stravik battery number from the label, then the store's PO number for this sale
let SN={ok:false};
const P=new URLSearchParams(location.search),q=P.get("pn");
function checkPn(){const el=$("w_pnmsg"),v=clean($("w_pn").value);SN={ok:false};el.classList.remove("bad");
  if(v.length<6){el.textContent="";vehicles();tests();return;}
  if(!BAT){el.classList.add("bad");el.textContent="The battery list couldn't be loaded. Check your connection and reload the page.";vehicles();tests();return;}
  const b=BAT[v];
  if(!b){el.classList.add("bad");el.textContent="We can't find Stravik battery number "+$("w_pn").value.trim()+". Check it against the battery label (for example SVGDK021).";vehicles();tests();return;}
  SN={ok:true,pn:b.pn,b};if($("w_pn").value!==b.pn)$("w_pn").value=b.pn;
  el.innerHTML=\`<b>Stravik \${esc(b.desc)}</b>, battery \${esc(b.pn)}\${b.ser?", "+esc(b.ser):""}\`;vehicles();tests();}
list.then(()=>{if(BAT){const dl=$("w_pnlist");Object.keys(BAT).sort().forEach(k=>dl.appendChild(new Option(k+" · "+BAT[k].desc,k)));}
  if(q&&!$("w_pn").value)$("w_pn").value=String(q).toUpperCase().slice(0,12);if($("w_pn").value)checkPn();});
{let t=0;$("w_pn").addEventListener("input",()=>{clearTimeout(t);t=setTimeout(()=>list.then(checkPn),300);});$("w_pn").addEventListener("change",()=>list.then(checkPn));}

`);
rep(WJ, `Choose the vehicle from the Stravik application list for this battery. Scan or enter the serial number first.";`,
`Choose the vehicle from the Stravik application list for this battery. Enter the Stravik battery number first.";`);
rep(WJ, `(SN.ok?" | "+SN.sn:"")`, `(SN.ok?" | "+SN.pn+($("w_po").value.trim()?" PO "+$("w_po").value.trim():""):"")`);
rep(WJ, `  if(!SN.ok&&clean($("w_sn").value).length>=8)await checkSn();
  req("w_sn",SN.ok);
  needRadio("w_rep");if(radio("w_rep")==="yes")req("w_repref",clean($("w_repref").value).length>=6);`,
`  await list;if(!SN.ok)checkPn();
  req("w_pn",SN.ok);req("w_po",clean($("w_po").value).length>=2);
  needRadio("w_rep");if(radio("w_rep")==="yes")req("w_repref",clean($("w_repref").value).length>=6);`);
rep(WJ, `const payload={serial:SN.sn,serial_source:SRC,replaces:`, `const payload={pn:SN.pn,po_no:v("w_po"),replaces:`);
rep(WJ, `"Battery: "+j.pn+(b?" "+b.desc:"")+", serial "+j.serial,`, `"Battery: "+j.pn+(b?" "+b.desc:""),"PO number: "+j.po_no,`);
rep(WJ, `for Stravik \${esc(j.pn)}\${b?" ("+esc(b.desc)+")":""}, serial \${esc(j.serial)}.<br>\``,
`for Stravik \${esc(j.pn)}\${b?" ("+esc(b.desc)+")":""}, PO \${esc(j.po_no)}.<br>\``);

// ---------- 4. style of the warranty box (navy and gold, as the battery label)
const CSS = "assets/site.css";
rep(CSS, `.bhero{background:`, `.bwarr{background:var(--gold);color:#0b203d;border-bottom:1px solid rgba(11,32,61,.18)}
.bwarr-in{display:flex;align-items:center;gap:18px;padding:16px 0}
.bwarr-ic{flex:0 0 auto;width:46px;height:46px;border-radius:50%;background:#0b203d;color:#d3a864;display:grid;place-items:center}
.bwarr-ic svg{width:26px;height:26px}
.bwarr-t{flex:1;min-width:0}
.bwarr h2{font-family:var(--display);text-transform:uppercase;font-size:clamp(20px,2.4vw,27px);line-height:1.05;margin:0;color:#0b203d}
.bwarr p{margin:4px 0 0;font-size:15px;line-height:1.4;color:#0b203d}
.bwarr .bwarr-btn{flex:0 0 auto;background:#0b203d;color:#fff;border-color:#0b203d}
.bwarr .bwarr-btn:hover,.bwarr .bwarr-btn:focus-visible{background:#15264a;color:#fff}
@media (max-width:700px){.bwarr-in{flex-wrap:wrap;gap:12px}.bwarr-ic{width:38px;height:38px}.bwarr .bwarr-btn{width:100%;text-align:center}}
.bhero{background:`);

for (const [p, s] of Object.entries(files)) fs.writeFileSync(p, s);
console.log("Warranty registration: box on /batteries/, form by Stravik battery number and PO number");
