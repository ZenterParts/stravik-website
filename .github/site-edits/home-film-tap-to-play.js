// Home page film: phones (up to 900px wide), slow connections (2G/3G) and data-saver mode no longer download and play the
// 9 MB film by themselves. They see the still image with a "Play film" button; the film downloads only when tapped
// (and plays with sound). Computers on a normal connection keep the autoplaying, muted film.
const fs = require("fs");
function edit(f, pairs) { let t = fs.readFileSync(f, "utf8");
  for (const [x, y] of pairs) { const n = t.split(x).length - 1; if (n !== 1) throw new Error(f + ": expected 1 match for " + x.slice(0, 80) + ", found " + n); t = t.replace(x, () => y); }
  fs.writeFileSync(f, t); console.log("edited " + f); }
edit("assets/app.js", [
  ['<video class="hvideo" muted loop playsinline preload="metadata" poster="/assets/stravik-film-poster.webp">',
   '<video class="hvideo" muted loop playsinline preload="none" poster="/assets/stravik-film-poster.webp">'],
  ['    <button type="button" class="hfsound" aria-pressed="false">',
   '    <button type="button" class="hfplay" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg><span>Play film</span></button>\n    <button type="button" class="hfsound" aria-pressed="false">'],
  ['  if(hv){const still=matchMedia("(prefers-reduced-motion: reduce)").matches,save=navigator.connection&&navigator.connection.saveData;\n    if(!still&&!save){hv.play().catch(()=>{});}\n    const sb=app.querySelector(".hfsound");',
   '  if(hv){const still=matchMedia("(prefers-reduced-motion: reduce)").matches,cn=navigator.connection,save=!!(cn&&cn.saveData),slow=!!(cn&&/(^|-)(2g|3g)$/.test(cn.effectiveType||"")),phone=matchMedia("(max-width: 900px)").matches;\n' +
   '    const sb=app.querySelector(".hfsound"),pb=app.querySelector(".hfplay");\n' +
   '    // phones, slow connections and data saver: the still image and a Play button; the film downloads only when tapped\n' +
   '    if(still||save||slow||phone){if(sb)sb.hidden=true;if(pb){pb.hidden=false;pb.addEventListener("click",()=>{pb.hidden=true;if(sb){sb.hidden=false;sb.setAttribute("aria-pressed","true");sb.querySelector("span").textContent="Sound off";}hv.muted=false;hv.preload="auto";hv.play().catch(()=>{hv.muted=true;if(sb){sb.setAttribute("aria-pressed","false");sb.querySelector("span").textContent="Sound on";}hv.play().catch(()=>{});});});}}\n' +
   '    else{hv.preload="auto";hv.play().catch(()=>{});}'],
]);
edit("assets/site.css", [[".hfsound svg{width:18px;height:18px}",
  ".hfsound svg{width:18px;height:18px}\n.hfplay{position:absolute;right:20px;bottom:20px;display:inline-flex;align-items:center;gap:8px;line-height:1;padding:10px 18px 10px 12px;border:0;border-radius:999px;background:#a97c42;color:#0b203d;font:700 15px/1 var(--body,inherit);cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.35)}\n.hfplay svg{width:20px;height:20px}\n@media (max-width:900px){.hfplay{right:12px;bottom:12px;padding:9px 15px 9px 10px;font-size:14px}}\n.hfplay:hover{background:#c39555}\n.hfplay[hidden],.hfsound[hidden]{display:none}"]]);
