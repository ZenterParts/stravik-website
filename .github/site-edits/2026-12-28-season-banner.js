// Season's greeting on the home page: the Zenter Parts Christmas banner directly under the film (the film itself is
// unchanged) and a small greeting in the empty middle of the header on wide screens that scrolls to it.
// Both stop showing by themselves on 11 January 2027 (SEASON_END in assets/app.js).
const fs=require("fs");
const edit=(f,pairs)=>{let s=fs.readFileSync(f,"utf8");for(const [a,b] of pairs){const n=s.split(a).length-1;if(n!==1)throw new Error(f+": expected once, found "+n+": "+a.slice(0,80));s=s.replace(a,()=>b);}return [f,s];};
const out=[
edit("assets/app.js",[
["function home(){\n  const st=famsNow=famState();\n",
`// Season's greeting: banner under the film, and a small link to it in the header on wide screens. Off by itself after SEASON_END.
const SEASON_END=Date.parse("2027-01-11T00:00:00+04:00");
const seasonBanner=()=>Date.now()>=SEASON_END?"":\`<section class="season" id="season" aria-label="Season's greetings">
    <img src="/assets/img/season-2026-1200.webp" srcset="/assets/img/season-2026-1200.webp 1200w, /assets/img/season-2026-2400.webp 2400w" sizes="(max-width: 900px) 100vw, 1200px" width="2400" height="1000" alt="Zenter Parts. Merry Christmas and a Happy New Year. Thank you for your trust in 2026. Beyond Limits, Beyond Borders.">
  </section>\`;
function seasonChip(){
  const bn=app.querySelector(".season"),bar=document.querySelector("header.site .wrap"),nav=bar&&bar.querySelector("nav.main");
  if(!bn||!nav||bar.querySelector(".season-chip"))return;
  const b=document.createElement("button");b.type="button";b.className="season-chip";
  b.innerHTML='<img src="/assets/img/season-2026-tree.webp" width="38" height="38" alt=""><span>Merry Christmas and a Happy New Year</span>';
  b.addEventListener("click",()=>{const t=app.querySelector(".season");if(t)t.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"});});
  nav.before(b);
}
function home(){
  const st=famsNow=famState();
`],
[`<span>Sound on</span></button>
  </section>
  <section class="hero hcopy">`,
`<span>Sound on</span></button>
  </section>
  \${seasonBanner()}
  <section class="hero hcopy">`],
[`  const hv=app.querySelector(".hvideo");
  if(hv){const still=`,
`  seasonChip();
  const hv=app.querySelector(".hvideo");
  if(hv){const still=`],
]),
edit("assets/site.css",[
[`.hero.hcopy .wrap{grid-template-columns:minmax(0,760px);`,
`/* season's greeting (seasonBanner in app.js): banner under the film, small greeting in the header on wide screens, home page only */
.season{background:#06152a;padding:32px 20px}
.season img{width:min(1200px,100%);height:auto;margin-inline:auto;border-radius:10px}
@media (max-width:900px){.season{padding:0}.season img{width:100%;border-radius:0}}
.season-chip{display:none}
@media (min-width:1100px){body:has(#app>.season) .season-chip{display:inline-flex;align-items:center;gap:10px;margin-inline:auto;padding:4px 18px 4px 5px;border:0;border-radius:999px;background:#2a060b;color:#fff6ea;font:600 15px/1.2 var(--body);white-space:nowrap}}
.season-chip img{width:38px;height:38px;border-radius:50%}
.season-chip:hover{background:#4a0d15}
.hero.hcopy .wrap{grid-template-columns:minmax(0,760px);`]])];
out.forEach(([f,s])=>fs.writeFileSync(f,s));
