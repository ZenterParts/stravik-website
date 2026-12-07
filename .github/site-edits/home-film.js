// Home page: the new Stravik film is the hero. It fills the top of the page (whole picture, no cropping, so its own text reads),
// plays silently on loop with a Sound on / off button; the headline and buttons sit just below it. Phones get a 720p copy.
const fs = require("fs");
function edit(f, pairs) { let s = fs.readFileSync(f, "utf8");
  for (const [a, b] of pairs) { const n = s.split(a).length - 1; if (n !== 1) throw new Error(f + ": expected 1 match for " + a.slice(0, 80) + ", found " + n); s = s.replace(a, () => b); }
  fs.writeFileSync(f, s); console.log("edited " + f); }
edit("assets/app.js", [
  ['<section class="hero hvid">\n    <video class="hvideo" muted loop playsinline preload="auto" poster="/assets/hero-parts-hd-poster.webp" aria-hidden="true"><source src="/assets/hero-parts-hd.webm" type="video/webm"><source src="/assets/hero-parts-hd.mp4" type="video/mp4"></video>\n    <div class="vshade" aria-hidden="true"></div>\n    <div class="wrap"><div class="copy">',
   '<section class="hfilm" aria-label="Stravik film">\n    <video class="hvideo" muted loop playsinline preload="metadata" poster="/assets/stravik-film-poster.webp"><source src="/assets/stravik-film-720.mp4" type="video/mp4" media="(max-width: 900px)"><source src="/assets/stravik-film.mp4" type="video/mp4"></video>\n    <button type="button" class="hfsound" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/><path class="on" d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/><path class="off" d="m22 9-6 6M16 9l6 6"/></svg><span>Sound on</span></button>\n  </section>\n  <section class="hero hcopy">\n    <div class="wrap"><div class="copy">'],
  ['const hv=app.querySelector(".hvideo");\n  if(hv){const still=matchMedia("(prefers-reduced-motion: reduce)").matches,save=navigator.connection&&navigator.connection.saveData;\n    if(!still&&!save){hv.play().catch(()=>{});}}',
   'const hv=app.querySelector(".hvideo");\n  if(hv){const still=matchMedia("(prefers-reduced-motion: reduce)").matches,save=navigator.connection&&navigator.connection.saveData;\n    if(!still&&!save){hv.play().catch(()=>{});}\n    const sb=app.querySelector(".hfsound");\n    if(sb)sb.addEventListener("click",()=>{hv.muted=!hv.muted;if(!hv.muted&&hv.paused)hv.play().catch(()=>{});sb.setAttribute("aria-pressed",String(!hv.muted));sb.querySelector("span").textContent=hv.muted?"Sound on":"Sound off";});}'],
]);
const css = "assets/site.css";
fs.appendFileSync(css, `
/* home: the Stravik film as the hero (whole picture, sound button), headline and buttons below */
.hfilm{position:relative;background:#06152a;line-height:0}
.hfilm .hvideo{display:block;width:100%;height:auto;aspect-ratio:16/9;max-height:calc(100svh - var(--hh,72px));object-fit:contain;background:#06152a}
.hfsound{position:absolute;right:20px;bottom:20px;display:inline-flex;align-items:center;gap:8px;line-height:1;padding:10px 16px;border:1px solid rgba(255,255,255,.55);border-radius:999px;background:rgba(6,21,42,.72);color:#fff;font:600 14px/1 var(--body,inherit);cursor:pointer;backdrop-filter:blur(4px)}
.hfsound:hover{background:#a97c42;border-color:#a97c42;color:#0b203d}
.hfsound svg{width:18px;height:18px}
.hfsound[aria-pressed="false"] .on,.hfsound[aria-pressed="true"] .off{display:none}
.hero.hcopy .wrap{grid-template-columns:minmax(0,760px);min-height:0;padding:44px 0 52px}
.hero.hcopy h1{font-size:clamp(34px,4vw,56px)}
.hero.hcopy h1 span{display:inline}
.hero.hcopy h1 span+span::before{content:" "}
@media (max-width:900px){.hfsound{right:12px;bottom:12px;padding:8px 12px;font-size:13px}.hero.hcopy .wrap{padding:28px 0 40px}.hero.hcopy h1 span{display:block}.hero.hcopy h1 span+span::before{content:none}}
`);
console.log("edited " + css);
