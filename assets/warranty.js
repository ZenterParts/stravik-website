// Stravik battery fitment and warranty registration, warranty policy V1.1 (/warranty/battery/).
// Opened from the "Register your battery warranty" box on /batteries/ (the QR code on every battery label opens /batteries/), or from a
// battery page (?pn=<Stravik no.>: the battery number is filled in). The battery is the Stravik battery number from the label, checked
// against batteries.json, and the store's invoice reference for the sale (one registration per battery number and invoice reference for each seller).
// The vehicle is chosen from the application list of that battery (batteries.json).
// The fitment test follows policy 2.3: the form shows "do not fit" as soon as a result is outside the limits, and
// public.stravik_fitment_register checks everything again. The photos (invoice, plate or VIN, each voltage reading, tester
// connected, battery fitted) sit next to their fields and are taken live with the camera: each is
// redrawn as a JPEG with the date and time stamped on it (which also drops the phone's location data) and uploaded to a private
// folder only Stravik staff can open.
(function(){
const SB_URL="https://kyegujgvlsbttyrlibgn.supabase.co";
const SB_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt5ZWd1amd2bHNidHR5cmxpYmduIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTEyNTQ4NjUsImV4cCI6MjEwNjgzMDg2NX0.qw8n7Y9l8zO-npZ4BDlqK9PvksRQpEVg6BxqEo_MnWs";
const SITE="https://stravikparts.com";
const f=document.getElementById("wf");if(!f)return;
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const clean=s=>String(s||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
const pad=n=>String(n).padStart(2,"0");
const ymd=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const localDT=d=>ymd(d)+"T"+pad(d.getHours())+":"+pad(d.getMinutes());
const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const ym=s=>{const p=String(s||"").split("-");return p.length>1?MON[+p[1]-1]+" "+p[0]:"";};
const dmy=s=>{const p=String(s||"").split("-");return p.length>2?(+p[2])+" "+MON[+p[1]-1]+" "+p[0]:s;};
const stamp=d=>d.getDate()+" "+MON[d.getMonth()]+" "+d.getFullYear()+", "+pad(d.getHours())+":"+pad(d.getMinutes());
const radio=n=>(f.querySelector("input[name="+n+"]:checked")||{}).value||"";
const numv=id=>{const x=parseFloat(String($(id).value).replace(",","."));return isFinite(x)?x:null;};
const rowOf=id=>$(id).parentElement;
const show=(el,on)=>{el.hidden=!on;};
async function rpc(name,body){const r=await fetch(SB_URL+"/rest/v1/rpc/"+name,{method:"POST",headers:{"Content-Type":"application/json",apikey:SB_KEY,Authorization:"Bearer "+SB_KEY},body:JSON.stringify(body)});
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.message||("Status "+r.status));return j;}

// ---------- battery list and vehicle applications (batteries.json)
let BAT=null,MAKES=[],VEH=[];
const list=fetch("/batteries.json").then(r=>r.json()).then(d=>{const T={};(d.types||[]).forEach(t=>T[t[0]]=t[1]);BAT={};MAKES=d.makes||[];VEH=d.vehicles||[];
  (d.parts||[]).forEach((p,ix)=>{BAT[p[0]]={pn:p[0],ix,t:p[1],ser:p[2]||"",box:p[4]||"",desc:(T[p[1]]||"Battery")+" 12V "+p[5]+"Ah "+p[6]+"A (EN)"};});}).catch(()=>{BAT=null;});
const startStopBattery=b=>!!b&&(b.t==="EFB"||b.t==="AGM"||/start-stop/i.test(b.ser));

// ---------- battery: one form for every market. The country of sale decides what identifies the battery:
// South Africa, for battery numbers whose labels carry a serial (public.stravik_serial_parts): the serial number, one registration each;
// everywhere else: the Stravik battery number and the store's invoice reference for the sale (box w_po, saved as po_no and invoice_no).
// The QR code on a South Africa label opens ?s=<serial no.>: country, battery number and serial are filled in and locked.
let SN={ok:false},B=null,SERV=null,SP=null,LOCK=false,SRC="typed",snSeq=0;
const P=new URLSearchParams(location.search),q=P.get("pn"),qs=P.get("s");
const isSerial=v=>/^SV[A-Z0-9]{6}\d{4}[A-Z0-9]{5}$/.test(v);
let ROW=null;   // battery numbers shipped to every country except South Africa
const needSn=()=>LOCK||$("w_country").value==="South Africa";
const allowed=pn=>{const c=$("w_country").value;if(LOCK||!c)return true;return c==="South Africa"?(!SP||SP[pn]!=null):(!ROW||!ROW.length||ROW.includes(pn));};
function sync(){const c=$("w_country").value,ns=needSn();show($("w_snrow"),ns);show($("w_porow"),!ns&&!!c);show($("w_invrow"),ns);
  if(BAT){const dl=$("w_pnlist"),ks=Object.keys(BAT).filter(k=>c?allowed(k):(!ROW||!ROW.length||ROW.includes(k)||(SP&&SP[k]!=null))).sort().join("|");
    if(dl.dataset.k!==ks){dl.dataset.k=ks;dl.innerHTML="";ks.split("|").filter(Boolean).forEach(k=>dl.appendChild(new Option(k+" · "+BAT[k].desc,k)));}}
  const ok=!B||allowed(B.pn);
  if(B&&!LOCK){const el=$("w_pnmsg");if(ok)setB(B.pn);else{el.classList.add("bad");el.textContent="Battery "+B.pn+" is not sold in "+c+". Check the number on the battery label.";}}
  if(ns&&!LOCK&&ok&&B&&SP&&SP[B.pn]&&!$("w_sn").value)$("w_sn").value=SP[B.pn];
  SN=!ok?{ok:false}:ns?(SERV&&(!B||SERV.pn===B.pn)?{ok:true,sn:SERV.sn,pn:SERV.pn,b:BAT&&BAT[SERV.pn]}:{ok:false}):(B?{ok:true,pn:B.pn,b:B.b}:{ok:false});
  vehicles();tests();}
function setB(pn){const el=$("w_pnmsg"),b=BAT&&BAT[pn];el.classList.remove("bad");B=b?{pn:b.pn,b}:null;
  if(b){if($("w_pn").value!==b.pn)$("w_pn").value=b.pn;el.innerHTML=`<b>Stravik ${esc(b.desc)}</b>, battery ${esc(b.pn)}${b.ser?", "+esc(b.ser):""}`;}return !!b;}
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
Promise.all([rpc("stravik_serial_parts",{}).then(j=>{SP=j&&typeof j==="object"?j:null;}).catch(()=>{SP=null;}),
  rpc("stravik_shipped_parts",{}).then(j=>{ROW=Array.isArray(j)?j:null;}).catch(()=>{ROW=null;})]).then(()=>list).then(sync);
list.then(()=>{
  if(!qs&&q&&!$("w_pn").value)$("w_pn").value=String(q).toUpperCase().slice(0,12);if(!qs){if($("w_pn").value)checkPn();else sync();}});
{let t=0;$("w_pn").addEventListener("input",()=>{clearTimeout(t);t=setTimeout(()=>list.then(checkPn),300);});$("w_pn").addEventListener("change",()=>list.then(checkPn));
  let u=0;$("w_sn").addEventListener("input",()=>{if(LOCK)return;SRC="typed";clearTimeout(u);u=setTimeout(checkSn,400);});
  $("w_sn").addEventListener("focus",()=>{if(!LOCK)setTimeout(()=>{const n=$("w_sn").value.length;try{$("w_sn").setSelectionRange(n,n);}catch(e){}},0);});
  $("w_country").addEventListener("change",()=>list.then(sync));}

// ---------- replacement under warranty
f.querySelectorAll("input[name=w_rep]").forEach(r=>r.addEventListener("change",()=>show($("w_reprow"),radio("w_rep")==="yes")));

// ---------- dates
$("w_idate").max=ymd(new Date());$("w_fat").value=localDT(new Date());
const fatRange=()=>{const n=new Date();$("w_fat").max=localDT(n);$("w_fat").min=localDT(new Date(n-24*3600e3));};fatRange();

// ---------- use and market
function useHint(){const za=$("w_country").value==="South Africa";
  $("w_usehint").textContent=za?"South Africa: 24 months free replacement."
    :"Taxi and commercial use have their own warranty periods.";}
$("w_country").addEventListener("change",useHint);useHint();
f.querySelector("input[name=w_odou][value=km]").checked=true;

// ---------- vehicle: typed in. The Stravik application list only suggests makes and models; a vehicle that is not in the list
// for this battery can still be registered (the database flags it for staff).
const lc=s=>String(s||"").trim().toLowerCase();
function vehicles(){const dl=$("w_makelist");dl.innerHTML="";MAKES.slice().sort((a,b)=>a.localeCompare(b)).forEach(m=>dl.appendChild(new Option(m,m)));models();}
function models(){const dl=$("w_modellist"),m=lc($("w_make").value);dl.innerHTML="";if(!m)return;
  [...new Set(VEH.filter(v=>lc(MAKES[v[0]])===m).map(v=>v[1]))].sort((a,b)=>a.localeCompare(b)).forEach(n=>dl.appendChild(new Option(n,n)));}
function listed(){const b=SN.ok&&SN.b,m=lc($("w_make").value),d=lc($("w_model").value);if(!b||!m||!d)return null;
  return VEH.find(v=>lc(MAKES[v[0]])===m&&lc(v[1])===d&&((v[5]||[]).includes(b.ix)||(v[6]||[]).includes(b.ix)))||null;}
$("w_make").addEventListener("input",models);list.then(vehicles);

// ---------- fitment test, policy 2.3: "do not fit" as soon as a result is outside the limits
function tests(){const tt=radio("w_tt"),T=tt==="tester";
  const bad=[],ocv=numv("w_ocv"),cv=numv("w_crank"),v=numv("w_volt");let note="";
  if(ocv!=null&&ocv<12.5)bad.push("Battery below 12.5 V before fitment: recharge it before fitting.");
  if(cv!=null&&cv<9.6)bad.push("Cranking below 9.6 V: do not fit. Advise a starter and cable check.");
  if(v!=null&&v>14.8)bad.push("Charging above 14.8 V: the vehicle is overcharging. Do not fit, advise vehicle repair.");
  else if(tt==="voltmeter"&&v!=null&&(v<13.8||v>14.7))bad.push("With a voltmeter the charging voltage must be 13.8 to 14.7 V: do not fit, advise vehicle repair.");
  else if(T&&v!=null&&v<13.8)note="Charging below 13.8 V: accepted only on a smart charging or start-stop vehicle where the tester shows Normal. The photo of the reading must show it.";
  if(radio("w_bms")==="not_done")bad.push("Register the battery to the vehicle's battery management system before registering the fitment.");
  const filled=!!(tt&&ocv!=null&&cv!=null&&v!=null&&radio("w_bms"));
  const box=$("w_testmsg");box.style.background=bad.length?"":filled?"#e8f3ec":"";box.style.borderLeftColor=bad.length?"#b3261e":filled?"#2f6f4f":"";
  box.innerHTML=bad.length?"<b>Do not fit.</b><br>"+bad.map(esc).join("<br>"):filled?"<b>Fitment test passed.</b>"+(note?"<br>"+esc(note):""):"Enter the readings. Outside any limit: do not fit.";
  return{bad,filled};}
f.addEventListener("change",e=>{if(/^w_(tt|bms)$/.test(e.target.name||e.target.id))tests();});
["w_ocv","w_crank","w_volt"].forEach(id=>$(id).addEventListener("input",tests));tests();

// ---------- photos: taken live with the camera, stamped with the date and time, no location data
const PHK=["invoice","plate_vin","ocv_reading","crank_reading","charging_reading","tester_connected","battery_fitted"],PHS={};
const PHN={invoice:"Invoice",plate_vin:"Plate or VIN",ocv_reading:"Battery voltage before fitting",crank_reading:"Cranking voltage",charging_reading:"Charging voltage",tester_connected:"Tester connected",battery_fitted:"Battery fitted"};
async function decode(file){if(window.createImageBitmap){try{return await createImageBitmap(file);}catch(e){}}
  return await new Promise((res,rej)=>{const u=URL.createObjectURL(file),i=new Image();i.onload=()=>res(i);i.onerror=()=>{URL.revokeObjectURL(u);rej(new Error("decode"));};i.src=u;});}
async function stampPhoto(file,key,taken){const img=await decode(file),W=img.width,H=img.height,sc=Math.min(1,2000/Math.max(W,H)),w=Math.round(W*sc),h=Math.round(H*sc);
  const c=document.createElement("canvas"),bar=Math.max(28,Math.round(w*0.035));c.width=w;c.height=h+bar;const x=c.getContext("2d");
  x.drawImage(img,0,0,w,h);x.fillStyle="#0b203d";x.fillRect(0,h,w,bar);x.fillStyle="#fff";x.font=Math.round(bar*0.5)+"px sans-serif";x.textBaseline="middle";
  x.fillText("Stravik fitment | "+PHN[key]+" | "+stamp(taken)+(SN.ok?" | "+(SN.sn||SN.pn+($("w_po").value.trim()?" inv "+$("w_po").value.trim():"")):""),Math.round(bar*0.4),h+bar/2);
  return await new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error("encode")),"image/jpeg",0.85));}
// live camera only: the photo is a frame from the camera, taken on the page. There is no file input, so nothing can be picked from the gallery.
function camera(title){return new Promise((res,rej)=>{
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){rej(new Error("nocam"));return;}
  let stream=null;const ov=document.createElement("div");
  ov.style.cssText="position:fixed;inset:0;z-index:9999;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:14px";
  ov.innerHTML='<p style="color:#fff;margin:0;font-weight:600;text-align:center"></p><video playsinline muted autoplay style="width:100%;max-width:900px;max-height:68vh;border-radius:8px;background:#111;object-fit:contain"></video><div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center"><button type="button" class="btn gold" data-a="shot" disabled>Take photo</button><button type="button" class="btn line" data-a="x" style="color:#fff;border-color:#fff">Cancel</button></div>';
  ov.querySelector("p").textContent=title;document.body.appendChild(ov);
  const v=ov.querySelector("video"),shot=ov.querySelector("[data-a=shot]");
  const close=()=>{if(stream)stream.getTracks().forEach(t=>t.stop());ov.remove();};
  ov.querySelector("[data-a=x]").onclick=()=>{close();res(null);};
  shot.onclick=()=>{const w=v.videoWidth,h=v.videoHeight;if(!w||!h)return;const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(v,0,0,w,h);
    c.toBlob(b=>{close();b?res(b):rej(new Error("encode"));},"image/jpeg",0.92);};
  navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:"environment"},width:{ideal:1920},height:{ideal:1080}}})
    .then(s=>{stream=s;v.srcObject=s;v.onloadedmetadata=()=>{v.play().catch(()=>{});shot.disabled=false;};})
    .catch(e=>{close();rej(e);});});}
PHK.forEach(key=>{const btn=$("w_ph_"+key),msg=$("w_ph_"+key+"_msg"),hint=msg.textContent;
  btn.addEventListener("click",async()=>{msg.classList.remove("bad");
    let shot=null;try{shot=await camera(PHN[key]);}
    catch(e){msg.classList.add("bad");msg.textContent=e&&(e.name==="NotAllowedError"||e.name==="SecurityError")?"The camera is blocked. Allow camera access for stravikparts.com in the browser settings, then take the photo."
      :"The camera couldn't be opened. Use a phone with a camera and open this page in Chrome or Safari. Photos can't be chosen from the gallery.";return;}
    if(!shot)return;
    const taken=new Date();delete PHS[key];msg.textContent="Preparing the photo…";
    try{const blob=await stampPhoto(shot,key,taken);PHS[key]={blob,taken,id:null};btn.textContent="Retake photo";btn.classList.remove("invalid");
      msg.innerHTML=`<img src="${URL.createObjectURL(blob)}" alt="" style="display:block;max-width:180px;max-height:120px;border-radius:4px;margin:4px 0">Taken ${esc(stamp(taken))}.`;}
    catch(e){btn.textContent="Take photo";msg.classList.add("bad");msg.textContent="This photo couldn't be read. Take it again with the camera.";}});});
async function upload(key){const p=PHS[key];if(p.id)return p.id;
  const id=(crypto.randomUUID?crypto.randomUUID():"10000000-1000-4000-8000-100000000000".replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16)))+".jpg";
  const r=await fetch(SB_URL+"/storage/v1/object/stravik-warranty-invoices/"+id,{method:"POST",headers:{apikey:SB_KEY,Authorization:"Bearer "+SB_KEY,"Content-Type":"image/jpeg","x-upsert":"false"},body:p.blob});
  if(!r.ok)throw new Error("A photo didn't upload. Check your connection and register again.");p.id=id;return id;}

// ---------- clear the error mark when a field is changed
const unmark=e=>{const el=e.target;el.classList.remove("invalid");const w=el.closest(".wtaxi,.wok");if(w)w.classList.remove("invalid");};
f.addEventListener("input",unmark);f.addEventListener("change",unmark);

// ---------- cover, as returned by the database
function cover(j){if(j.free_months==null)return"the warranty period printed on the battery label and the box, from "+dmy(j.cover_start);
  return j.half_months>0?`${j.free_months} months free replacement until ${dmy(j.free_until)}, then 50% of the price until ${dmy(j.expires_on)}`:`${j.free_months} months free replacement, until ${dmy(j.expires_on)}`;}

// ---------- register
f.addEventListener("submit",async ev=>{ev.preventDefault();
  const btn=f.querySelector("button[type=submit]"),ready=f.querySelector(".ready");let first=null;
  const bad=(el,cond)=>{const box=el.closest(".wtaxi,.wok");(box||el).classList.toggle("invalid",cond);if(cond&&!first)first=el;};
  const req=(id,ok)=>bad($(id),!ok);
  const needRadio=n=>{const el=f.querySelector("input[name="+n+"]");if(!el.closest(".wtaxi").hidden)bad(el,!radio(n));};
  await list;req("w_country",!!$("w_country").value);
  if(needSn()){if(!SN.ok)await checkSn();req("w_pn",(!!B&&allowed(B.pn))||SN.ok);req("w_sn",SN.ok);}
  else{if(!SN.ok)checkPn();req("w_pn",SN.ok);if($("w_country").value)req("w_po",clean($("w_po").value).length>=2);}
  needRadio("w_rep");if(radio("w_rep")==="yes")req("w_repref",clean($("w_repref").value).length>=6);
  req("w_seller",$("w_seller").value.trim().length>=2);
  if(needSn())req("w_inv",clean($("w_inv").value).length>=1);
  const idate=$("w_idate").value;req("w_idate",!!idate&&idate<=ymd(new Date()));
  fatRange();const fv=$("w_fat").value,fat=fv?new Date(fv):null;req("w_fat",!!fat&&fat<=new Date(Date.now()+10*60e3)&&fat>=new Date(Date.now()-24*3600e3));
  req("w_name",$("w_name").value.trim().length>=2);req("w_phone",$("w_phone").value.replace(/\D/g,"").length>=8);
  const em=$("w_email").value.trim();req("w_email",!em||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em));
  needRadio("w_use");
  req("w_make",$("w_make").value.trim().length>=2);req("w_model",$("w_model").value.trim().length>=1);
  {const y=+$("w_year").value;req("w_year",/^\d{4}$/.test($("w_year").value.trim())&&y>=1950&&y<=new Date().getFullYear()+1);}
  req("w_reg",clean($("w_reg").value).length>=2||clean($("w_vin").value).length>=5);
  req("w_odo",/^\d+$/.test($("w_odo").value.replace(/[\s,.]/g,"")));needRadio("w_odou");
  needRadio("w_tt");
  ["w_ocv","w_crank","w_volt"].forEach(id=>req(id,numv(id)!=null));needRadio("w_bms");
  const ts=tests();if(ts.bad.length&&!first)first=$("w_testmsg");
  PHK.forEach(k=>req("w_ph_"+k,!!PHS[k]));
  bad($("w_ok"),!$("w_ok").checked);
  if(first){first.scrollIntoView({block:"center",behavior:"smooth"});if(first.focus)first.focus({preventScroll:true});return;}
  const v=id=>$(id).value.trim(),mv=listed();
  const payload={...(SN.sn?{serial:SN.sn,serial_source:SRC}:{pn:SN.pn,po_no:v("w_po")}),replaces:radio("w_rep")==="yes"?v("w_repref"):"",country:$("w_country").value,city:v("w_city"),
    seller:v("w_seller"),invoice_no:needSn()?v("w_inv"):v("w_po"),invoice_date:idate,fitted_at:fat.toISOString(),
    name:v("w_name"),phone:v("w_phone"),email:em,use_type:radio("w_use"),
    vehicle_make:mv?MAKES[mv[0]]:v("w_make"),vehicle_model:mv?mv[1]:v("w_model"),vehicle_years:mv?mv[2]||"":"",vehicle_year:v("w_year"),
    reg_no:v("w_reg"),chassis_no:v("w_vin"),odometer:$("w_odo").value.replace(/[\s,.]/g,""),odometer_unit:radio("w_odou"),
    tester_type:radio("w_tt"),ocv:String(numv("w_ocv")),cranking_voltage:String(numv("w_crank")),charging_voltage:String(numv("w_volt")),
    bms:radio("w_bms"),terms:"accepted",botcheck:$("w_bot").value,page:location.pathname+location.search};
  btn.disabled=true;ready.classList.remove("show");
  try{const photos={},photo_times={};for(let n=0;n<PHK.length;n++){const k=PHK[n];btn.textContent="Uploading photo "+(n+1)+" of "+PHK.length+"…";photos[k]=await upload(k);photo_times[k]=PHS[k].taken.toISOString();}
    payload.photos=photos;payload.photo_times=photo_times;btn.textContent="Registering…";
    const j=await rpc("stravik_fitment_register",{payload});
    const b=SN.b,cov=cover(j),wa=payload.phone.replace(/\D/g,"").replace(/^00/,"");
    const text=["Stravik battery warranty","Registration number: "+j.ref,"Battery: "+j.pn+(b?" "+b.desc:""),j.serial?"Serial number: "+j.serial:"Invoice reference: "+j.po_no,"Fitted: "+stamp(fat),
      "Cover: "+cov+(j.replaces?" (replacement of "+j.replaces+": the remaining cover of the original battery)":""),
      "Claims: return the battery with the warranty card to the point of sale or the fitment centre within 30 days of the problem appearing.","Terms: "+SITE+"/warranty/battery/terms/"].join("\n");
    f.querySelectorAll(":scope > div:not(.ready), :scope > p").forEach(el=>el.hidden=true);
    ready.innerHTML=`<b>Fitment registered.</b><br>Registration number <b>${esc(j.ref)}</b> for Stravik ${esc(j.pn)}${b?" ("+esc(b.desc)+")":""}, ${j.serial?"serial "+esc(j.serial):"invoice "+esc(j.po_no)}.<br>`+
      `Cover: <b>${esc(cov)}</b>${j.replaces?`, the remaining cover of ${esc(j.replaces)}`:""}.<br>`+
      `Send the registration number to the customer on WhatsApp, and hand over the completed warranty card.`+
      `<div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:12px"><a class="btn gold" href="https://wa.me/${esc(wa)}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">Send on WhatsApp</a><a class="btn line" href="/warranty/battery/">Register another fitment</a></div>`;
    ready.classList.add("show");ready.scrollIntoView({block:"center",behavior:"smooth"});
  }catch(e){ready.innerHTML=`<b>The fitment wasn't registered.</b> ${esc(e.message||"Check your connection and try again.")}`;ready.classList.add("show");ready.scrollIntoView({block:"center",behavior:"smooth"});}
  finally{btn.disabled=false;btn.textContent="Register fitment";}
});
})();
