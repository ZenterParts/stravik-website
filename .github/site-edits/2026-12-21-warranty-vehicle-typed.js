// Site edit, 21 Dec 2026: on the warranty form the vehicle make, model and year are typed in. The Stravik application list only
// suggests names while typing; a vehicle that is not in the list for the battery can still be registered (staff get a flag).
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
rep(BP, `<div class="full wsep"><h2>Vehicle</h2><p class="wsub" id="w_vehhelp">Choose the vehicle from the Stravik application list for this battery. Enter the Stravik battery number first.</p></div>
<div><label for="w_make">Make</label><select id="w_make" required disabled><option value="">Choose…</option></select><div class="err">Choose the make.</div></div>
<div><label for="w_model">Model</label><select id="w_model" required disabled><option value="">Choose…</option></select><div class="err">Choose the model.</div></div>
<div><label for="w_year">Year</label><select id="w_year" required disabled><option value="">Choose…</option></select><div class="err">Choose the year.</div></div>`,
`<div class="full wsep"><h2>Vehicle</h2></div>
<div><label for="w_make">Make</label><input id="w_make" required list="w_makelist" autocomplete="off" maxlength="80" placeholder="for example Toyota"><datalist id="w_makelist"></datalist><div class="err">Enter the make.</div></div>
<div><label for="w_model">Model</label><input id="w_model" required list="w_modellist" autocomplete="off" maxlength="200" placeholder="for example Corolla 1.6"><datalist id="w_modellist"></datalist><div class="err">Enter the model.</div></div>
<div><label for="w_year">Year</label><input id="w_year" required type="text" inputmode="numeric" maxlength="4" placeholder="for example 2018"><div class="err">Enter the year of the vehicle.</div></div>`);
between(WJ, "// ---------- vehicle from the application list of the battery", "// ---------- fitment test, policy 2.3",
`// ---------- vehicle: typed in. The Stravik application list only suggests makes and models; a vehicle that is not in the list
// for this battery can still be registered (the database flags it for staff).
const lc=s=>String(s||"").trim().toLowerCase();
function vehicles(){const dl=$("w_makelist");dl.innerHTML="";MAKES.slice().sort((a,b)=>a.localeCompare(b)).forEach(m=>dl.appendChild(new Option(m,m)));models();}
function models(){const dl=$("w_modellist"),m=lc($("w_make").value);dl.innerHTML="";if(!m)return;
  [...new Set(VEH.filter(v=>lc(MAKES[v[0]])===m).map(v=>v[1]))].sort((a,b)=>a.localeCompare(b)).forEach(n=>dl.appendChild(new Option(n,n)));}
function listed(){const b=SN.ok&&SN.b,m=lc($("w_make").value),d=lc($("w_model").value);if(!b||!m||!d)return null;
  return VEH.find(v=>lc(MAKES[v[0]])===m&&lc(v[1])===d&&((v[5]||[]).includes(b.ix)||(v[6]||[]).includes(b.ix)))||null;}
$("w_make").addEventListener("input",models);list.then(vehicles);

`);
rep(WJ, `  ["w_make","w_model","w_year"].forEach(id=>req(id,!!$(id).value));`,
`  req("w_make",$("w_make").value.trim().length>=2);req("w_model",$("w_model").value.trim().length>=1);
  {const y=+$("w_year").value;req("w_year",/^\\d{4}$/.test($("w_year").value.trim())&&y>=1950&&y<=new Date().getFullYear()+1);}`);
rep(WJ, `const v=id=>$(id).value.trim(),mv=VEH[+$("w_model").value];`, `const v=id=>$(id).value.trim(),mv=listed();`);
rep(WJ, `vehicle_make:MAKES[mv[0]],vehicle_model:mv[1],vehicle_years:mv[2]||"",vehicle_year:$("w_year").value,`,
`vehicle_make:mv?MAKES[mv[0]]:v("w_make"),vehicle_model:mv?mv[1]:v("w_model"),vehicle_years:mv?mv[2]||"":"",vehicle_year:v("w_year"),`);
for (const [p, s] of Object.entries(files)) fs.writeFileSync(p, s);
console.log("Warranty form: vehicle typed in, the application list only suggests");
