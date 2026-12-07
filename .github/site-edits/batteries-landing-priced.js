// /batteries/ landing page: a customer who sees only priced batteries (e.g. a BatteryHQ store) saw the full range's counts and cards.
// The page now carries a small index of the range; once the customer's prices arrive it recounts and redraws with their batteries only
// (and puts the full page back on sign-out). Nothing changes for visitors.
const fs = require("fs");
const f = "tools/build-pages.js";
let s = fs.readFileSync(f, "utf8");
function rep(a, b) { const n = s.split(a).length - 1; if (n !== 1) throw new Error("expected 1 match for " + a.slice(0, 80) + ", found " + n); s = s.replace(a, () => b); }
rep('const app = (ic, h, sub, list, q) => `<div class="bapp">', 'const app = (ic, h, sub, list, q) => `<div class="bapp" data-app="${ic}">');
rep('.map(([c, h, t]) => `<a class="btc ${c.toLowerCase()}" href="${CAT}?type=${c}">', '.map(([c, h, t]) => `<a class="btc ${c.toLowerCase()}" data-t="${c}" href="${CAT}?type=${c}">');
rep('Read the battery guide</a></p></div></section>\n`;\n  write("batteries",', 'Read the battery guide</a></p></div></section>\n${btPricedOnly(RANGES)}`;\n  write("batteries",');
// the index and the script (defined just before the page is written)
rep('{ const url = `${SITE}/batteries/`, title = "Stravik batteries | Car and commercial vehicle batteries"',
`// priced-only customers: index of the range + script that redraws the landing page with the batteries on their price list
const btPricedOnly = RANGES => {
  const idx = { b: BT.map(i => [i.pn, i.t, i.ser, btApp(i), btPhoto(i), BT_TECH[i.t] || (BTT[i.t] || {}).one || "Battery", i.ah, i.cca, i.box, BT_SERCOL[i.ser] || "#15264a"]),
    r: RANGES.map(r => [r.k, r.n, r.q]), many: Object.fromEntries(Object.values(BTT).map(t => [t.code, t.many])), ic: icon("battery") };
  return '<script type="application/json" id="btidx">' + JSON.stringify(idx).replace(/</g, "\\\\u003c") + '</script>\\n<script>' + BT_PO_JS + '</script>\\n';
};
const BT_PO_JS = \`(function(){var X=JSON.parse(document.getElementById("btidx").textContent),CAT="/batteries/catalogue/",ORD={SMF:0,EFB:1,AGM:2,HDB:3,MAR:4},orig=null;
var e=function(v){return String(v==null?"":v).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});};
var inR=function(r,b){var q=r[2];return q.indexOf("?series=")===0?b[2]===decodeURIComponent(q.slice(8)):b[1]===q.slice(6);};
var card=function(b){return '<a class="brc" href="/part/'+e(b[0])+'/" style="--c:'+b[9]+'"><span class="brk">'+e(b[3])+'</span><span class="brp">'+(b[4]?'<img src="'+e(b[4])+'" alt="" loading="lazy">':'<span class="ic">'+X.ic+'</span>')+'</span><b class="brn">'+e(b[0])+'</b><span class="brs">'+e(b[2])+'</span><span class="brt">'+e(b[5])+' · 12 Volt</span><span class="brv">'+e(b[6])+' Ah · '+e(b[7])+' A · '+e(b[8])+'</span><span class="brb">View battery</span></a>';};
var uniq=function(a){return a.filter(function(x,i){return x&&a.indexOf(x)===i;});};
function sel(){return [].slice.call(document.querySelectorAll(".bapp[data-app],.btc[data-t],#ranges [data-tab],#ranges [data-panel]"));}
function apply(){var D=window.StravikDealer,f=!!(D&&D.filtering&&D.filtering());
  if(!orig){orig=sel().map(function(el){return [el,el.innerHTML,el.hidden];});}
  orig.forEach(function(o){o[0].innerHTML=o[1];o[0].hidden=o[2];});
  if(!f)return;
  var V=X.b.filter(function(b){return D.visible(b[0]);});
  [["car",function(b){return b[1]!=="HDB"&&b[1]!=="MAR";}],["truck",function(b){return b[1]==="HDB";}]].forEach(function(a){var el=document.querySelector('.bapp[data-app="'+a[0]+'"]');if(!el)return;
    var l=V.filter(a[1]),p=el.querySelector(".ban");el.hidden=!l.length;if(p)p.textContent=l.length+" batteries · "+uniq(l.map(function(b){return X.many[b[1]];})).sort().join(", ");});
  [].forEach.call(document.querySelectorAll(".btc[data-t]"),function(el){var n=V.filter(function(b){return b[1]===el.dataset.t;}).length,m=el.querySelector("em");el.hidden=!n;if(m)m.textContent=n+" batteries ›";});
  var first=null;
  X.r.forEach(function(r){var tab=document.querySelector('#ranges [data-tab="'+r[0]+'"]'),pn=document.querySelector('#ranges [data-panel="'+r[0]+'"]');if(!tab||!pn)return;
    var l=V.filter(function(b){return inR(r,b);}).sort(function(a,b){return ORD[a[1]]-ORD[b[1]]||a[6]-b[6]||(a[0]<b[0]?-1:1);});
    tab.hidden=pn.hidden=!l.length;if(!l.length)return;if(!first)first=tab;
    var p=pn.querySelector(".brh p"),va=pn.querySelector(".brh a"),g=pn.querySelector(".brgrid"),mo=pn.querySelector(".brmore");
    if(p)p.textContent=uniq(l.map(function(b){return b[5];})).join(" · ")+" · 12 volts · "+l.length+" batteries";
    if(va)va.textContent="View all "+l.length;
    if(g)g.innerHTML=l.slice(0,10).map(card).join("");
    if(mo){mo.hidden=l.length<=10;var ma=mo.querySelector("a");if(ma)ma.textContent="View all "+l.length+" "+r[1]+" batteries in the catalogue";}});
  var cur=document.querySelector('#ranges [data-tab][aria-selected="true"]');if(first&&(!cur||cur.hidden))first.click();}
function go(){var D=window.StravikDealer;(D&&D.ready?D.ready():Promise.resolve()).then(apply,function(){});}
if(document.readyState==="complete")go();else addEventListener("load",go);
document.addEventListener("stravik-prices",apply);})();\`;
{ const url = \`\${SITE}/batteries/\`, title = "Stravik batteries | Car and commercial vehicle batteries"`);
fs.writeFileSync(f, s); console.log("edited " + f);
