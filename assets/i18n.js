// Languages (preview). Loaded by common.js only for people who opened a link with ?lang=pt (kept in this browser; ?lang=off ends it).
// The site is written in English; this layer swaps the texts as the pages draw them, from /assets/i18n/<lang>.json:
//   t: { "English text": "translation" }   numbers are written # ("All # parts"); {1} {2} put them in another order
//   w: { "front": "..." }                    words of positions, for texts made only of these and codes
//   n: makes, which stay as they are
//   s: search words -> English words
//   c: css, for the few labels written in site.css
//   p: [ ["regex", "replacement"] ]         texts with a name inside ($1 as it is or translated, $!1 only when it has a translation)
// A text without a translation stays in English. Numbers, part numbers, makes and models are never changed.
(function(){
"use strict";
if(window.StravikLang)return;
const LS="stravik-lang",LANGS=[["en","EN","English"],["pt","PT","Português"]];
let lang="en";try{lang=localStorage.getItem(LS)||"en";}catch(e){}
if(!LANGS.some(l=>l[0]===lang))lang="en";
const NUM=/\d+(?:[.,]\d+)*/g,ATTRS=["placeholder","title","aria-label","alt","data-label","data-l","data-tip"];
const SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,NOSCRIPT:1,CODE:1};
let T=new Map(),W={},N=new Set(),P=[],cache=new Map();
const miss=window.__i18nCollect?(window.__i18nMiss=new Map()):null;
// 8,683 -> 8 683 (a comma is the decimal sign in Portuguese); prices and decimals are left as they are
const thou=n=>/^\d{1,3}(,\d{3})+$/.test(n)?n.replace(/,/g,"\u00a0"):n;
const key=s=>s.replace(/\s+/g," ").trim();
function fill(out,nums){let i=0;return out.replace(/\{(\d)\}|#/g,(m,k)=>{const n=k?nums[k-1]:nums[i++];return n==null?m:thou(n);});}
const up=s=>s.charAt(0).toUpperCase()+s.slice(1),low=s=>s.charAt(0).toLowerCase()+s.slice(1);
function get(k){
  if(T.has(k))return T.get(k);
  // the same text with another first letter ("Ball joint", "ball joint")
  const c=k.charAt(0),l=c.toLowerCase();if(c!==l){const x=low(k);if(T.has(x))return up(T.get(x));}else if(c!==c.toUpperCase()){const x=up(k);if(T.has(x))return low(T.get(x));}
  return null;
}
function words(k){   // positions made of known words and codes: "Front lower L M12X1.25"
  if(k.length>60)return null;let any=false;
  const o=k.split(/([\s,-]+)/).map((x,i)=>{if(i%2||!x)return x;const h=W[x.toLowerCase()];if(h!=null){any=true;return h;}return /^[\d#(].*|^M\d.*|^[A-Z]?\d+$/.test(x)?x:null;});
  if(!any||o.includes(null))return null;const r=o.join("");return /^[A-Z]/.test(k)?up(r):r;
}
function look(k){
  let g=get(k);if(g!=null)return g;
  const nums=k.match(NUM);
  if(nums){g=get(k.replace(NUM,"#"));if(g!=null)return fill(g,nums);}
  return words(k);
}
// codes, sizes and units need no translation
const plain=s=>N.has(s.toLowerCase())||!/[A-Za-zÀ-ÿ]{2}/.test(s.replace(/\b(mm|cm|kg|Nm|kW|cc|hp|OE|WVA|NGK|SAB|LED|HID|AGM|EFB|SMF|ABS|II|III|IV|VI|Ah|CCA|PK|[A-Z]{1,4}\d[\w.-]*|M\d+\s?x\s?[\d.]+|\d[\d.,]*\s?(?:V|Ah|A|W|K|MM)|[LTO]=[\w.]+|N[Oo]\.\s?\d*|[A-Z]{2})\b/g,""));
const SEP=/(\s+[–—·|→←]\s+|,\s+|;\s+|:\s+|\s+\/\s+|\s*\(|\)\s*|\s+[→←]$|^[→←+]\s+|\s+×\s+)/;
function tr(s){
  if(cache.has(s))return cache.get(s);
  let r=null;const k=key(s);
  if(k&&/[A-Za-z]{2}/.test(k)){
    r=inner(k,0);
    if(r==null&&miss&&!plain(k)){const n=k.replace(NUM,"#");miss.set(n,(miss.get(n)||0)+1);}
    if(r!=null)r=s.replace(/^(\s*)[\s\S]*?(\s*)$/,(m,a,b)=>a+r+b);
  }else if(k&&/^\d{1,3}(,\d{3})+$/.test(k))r=s.replace(k,thou(k));
  cache.set(s,r);return r;
}
// a text: as it is in the list, by a pattern, or part by part when every part is known
function inner(k,deep){
  let r=look(k);if(r!=null)return r;
  if(deep<3)for(const [re,to] of P){const m=re.exec(k);if(!m)continue;let ok=true;
    const o=to.replace(/\$(!?)(\d)/g,(x,must,i)=>{const g=m[i]||"",h=plain(g)?g:inner(g,deep+1);if(h==null&&must)ok=false;return h??g;});
    if(ok)return /^[A-Z]/.test(k)?up(o):o;}
  if(SEP.test(k)){
    const parts=k.split(SEP);let ok=true,any=false;
    const o=parts.map((x,i)=>{if(i%2||!x)return x;const h=deep<3?inner(x,deep+1):look(x);if(h!=null){any=true;return h;}if(plain(x))return x;ok=false;return x;});
    if(ok&&any)return o.join("");
  }
  return null;
}
const done=new WeakMap();
function text(n){
  const s=n.data;if(done.get(n)===s)return;
  const r=tr(s);if(r==null||r===s)return;
  const p=n.parentElement;
  if(p&&p.tagName==="OPTION"&&!p.hasAttribute("value"))p.setAttribute("value",p.textContent.trim());   // the value the code reads stays English
  done.set(n,r);n.data=r;
}
function attrs(e){
  for(const a of ATTRS){const v=e.getAttribute(a);if(v==null||v==="")continue;const d=e.__sv||(e.__sv={});if(d[a]===v)continue;const r=tr(v);if(r!=null&&r!==v){d[a]=r;e.setAttribute(a,r);}}
  if(e.tagName==="INPUT"&&/^(submit|button)$/.test(e.type)){const r=tr(e.value);if(r)e.value=r;}
}
function walk(root){
  if(root.nodeType===3){if(!skip(root.parentElement))text(root);return;}
  if(root.nodeType!==1&&root.nodeType!==11&&root.nodeType!==9)return;
  if(root.nodeType===1){if(skip(root))return;attrs(root);if(root.shadowRoot)shadow(root.shadowRoot);}
  const w=document.createTreeWalker(root,5,{acceptNode:n=>n.nodeType===1&&(SKIP[n.tagName]||n.hasAttribute("data-notr"))?2:1});
  let n;while((n=w.nextNode())){if(n.nodeType===3)text(n);else{attrs(n);if(n.shadowRoot)shadow(n.shadowRoot);}}
}
const skip=e=>!!(e&&(SKIP[e.tagName]||(e.closest&&e.closest("[data-notr]"))));
const seen=new WeakSet(),OPT={childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS};
const ob=new MutationObserver(ms=>{for(const m of ms){
  if(m.type==="characterData"){if(!skip(m.target.parentElement))text(m.target);}
  else if(m.type==="attributes"){if(!skip(m.target))attrs(m.target);}
  else m.addedNodes.forEach(walk);}
  title();});
function shadow(r){if(seen.has(r))return;seen.add(r);ob.observe(r,OPT);walk(r);}
let ttl="";function title(){const s=document.title;if(s===ttl)return;const r=tr(s);if(r!=null&&r!==s){ttl=r;document.title=r;}else ttl=s;}
function start(css){
  if(css){const c=document.createElement("style");c.textContent=css;document.head.appendChild(c);}
  document.documentElement.lang=lang;
  ob.observe(document.documentElement,OPT);walk(document.body);title();
  // pages in a shadow root that is added later
  let n=0;const t=setInterval(()=>{["ecat","fcat"].forEach(i=>{const h=document.getElementById(i);if(h&&h.shadowRoot)shadow(h.shadowRoot);});if(++n>20)clearInterval(t);},150);
}
function button(){
  const bar=document.querySelector("header.site .wrap");if(!bar||document.getElementById("svlang"))return;
  const css=document.createElement("style");css.textContent="#svlang{display:inline-flex;border:1px solid var(--line,#e6e0d4);border-radius:6px;overflow:hidden;margin-left:auto;flex:none}#svlang button{border:0;background:none;color:inherit;font:600 14px var(--body,sans-serif);padding:9px 11px;cursor:pointer;min-height:38px}#svlang button[aria-pressed=true]{background:#15264a;color:#fff}#svlang+.menu-btn,#svlang~nav.main{margin-left:12px}@media(max-width:860px){#svlang{margin-right:8px}#svlang button{padding:9px 8px;font-size:13px}#svlang+.menu-btn{margin-left:0}}";
  document.head.appendChild(css);
  const d=document.createElement("div");d.id="svlang";d.setAttribute("role","group");d.setAttribute("aria-label","Language");d.setAttribute("data-notr","");
  d.innerHTML=LANGS.map(l=>`<button type="button" lang="${l[0]}" data-l="${l[0]}" title="${l[2]}" aria-pressed="${l[0]===lang}">${l[1]}</button>`).join("");
  d.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||b.dataset.l===lang)return;try{localStorage.setItem(LS,b.dataset.l);}catch(x){}
    const u=new URL(location.href);u.searchParams.delete("lang");history.replaceState(null,"",u);location.reload();});
  const m=bar.querySelector(".menu-btn");bar.insertBefore(d,m||bar.querySelector("nav"));
}
// search words in this language -> the English words the catalogues hold ("rótula hilux" -> "ball joint hilux")
function words2en(d){
  const l=Object.keys(d||{}).sort((a,b)=>b.length-a.length);if(!l.length)return;
  const re=new RegExp("(^|\\s)("+l.join("|")+")(?=\\s|$)","g");
  window.svq=q=>{const n=String(q).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();re.lastIndex=0;if(!re.test(n))return q;re.lastIndex=0;return n.replace(re,(m,a,b)=>a+d[b]).replace(/\s(de|da|do|para|e)(?=\s)/g,"");};
}
window.StravikLang={get lang(){return lang;},tr:s=>tr(s)??s};
button();
if(lang==="en"&&!miss)return;
fetch("/assets/i18n/"+lang+".json",{cache:"no-cache"}).then(r=>r.ok?r.json():{t:{},p:[]}).catch(()=>({t:{},p:[]})).then(d=>{
  T=new Map(Object.entries(d.t||{}));W=d.w||{};N=new Set((d.n||[]).map(x=>x.toLowerCase()));P=(d.p||[]).map(x=>[new RegExp(x[0]),x[1]]);words2en(d.s);start(d.c);});
})();
