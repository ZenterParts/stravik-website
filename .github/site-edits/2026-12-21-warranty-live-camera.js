// Site edit, 21 Dec 2026: warranty form photos are taken only with the live camera, inside the page. The file inputs are gone,
// so a photo can't be chosen from the gallery or the files of the phone or computer. "Take photo" opens the camera on the page;
// the frame is stamped with the date and time as before.
// The paragraph under the page heading is removed (not needed).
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
rep(BP, `<input id="w_ph_\${key}" type="file" required accept="image/*" capture="environment" data-key="\${key}"><div class="err">Take this photo with the camera, at the vehicle.</div>`,
`<button type="button" class="btn line wcam" id="w_ph_\${key}" data-key="\${key}" style="display:block;width:100%">Take photo</button><div class="err">Take this photo with the camera, at the vehicle.</div>`);
rep(BP, `Take every photo on this form live with the phone camera, at this fitment.`,
`Take every photo on this form live with the phone camera, at this fitment: photos can't be chosen from the gallery.`);
rep(BP, `<h1>Battery fitment and warranty registration</h1><p>No registration, no warranty. The fitter registers every Stravik battery here within 24 hours of fitment, at the vehicle, with a phone: the 5 photos are taken live with the camera.</p>`,
`<h1>Battery fitment and warranty registration</h1>`);
between(WJ, `PHK.forEach(key=>{const inp=$("w_ph_"+key)`, `async function upload(key)`,
`// live camera only: the photo is a frame from the camera, taken on the page. There is no file input, so nothing can be picked from the gallery.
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
      msg.innerHTML=\`<img src="\${URL.createObjectURL(blob)}" alt="" style="display:block;max-width:180px;max-height:120px;border-radius:4px;margin:4px 0">Taken \${esc(stamp(taken))}.\`;}
    catch(e){btn.textContent="Take photo";msg.classList.add("bad");msg.textContent="This photo couldn't be read. Take it again with the camera.";}});});
`);
for (const [p, s] of Object.entries(files)) fs.writeFileSync(p, s);
console.log("Warranty form: photos from the live camera only");
