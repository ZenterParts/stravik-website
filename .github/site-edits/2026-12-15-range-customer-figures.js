// Site edit: range landing pages (/range/<range>/) and the filter catalogue (/filters/).
//  1. A signed-in customer who sees only their own price list now sees their own figures on the range landing page,
//     the same as in the catalogue (parts, vehicle makes, applications, reference numbers, and the part count on each
//     range card), and range cards for groups they have no parts in are hidden. New file assets/range-live.js; the
//     page generator (tools/range-pages.js) marks the figures it can recount (data-k) and the catalogue file
//     (main data-data), and loads the script. Visitors keep the published figures.
//  2. Filter catalogue: filter families and part codes with no parts for the customer (e.g. Kits, Coolant) are not shown.
// Then rebuilds the range pages (node tools/range-pages.js).
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs"), cp = require("child_process");
const LIVE = String.raw`// Range landing pages (/range/<range>/, built by tools/range-pages.js). A signed-in customer who sees only the parts
// on their own price list (assets/dealer.js, "priced only") sees that list's figures here as well, the same as in the
// catalogue: parts, vehicle makes, applications and reference numbers, and the range cards with their part counts.
// Groups the customer has no parts in are hidden. Visitors and staff keep the published figures.
// The page marks what can be recounted: <main data-data="/<catalogue>.json">, figures with data-k (parts, makes, apps,
// refs, types, or t:<type code>), range cards whose .rl-code lists their part codes, and types table rows (data-t).
(function(){
  "use strict";
  var CAT={filters:"Filters","ignition-coils":"Ignition Coils",bulbs:"Bulbs",horns:"Horns","wiper-blades":"Wiper Blades","water-pumps":"Water Pumps",
    alternators:"Alternators",starters:"Starters","spark-plugs":"Spark Plugs","clutch-kits":"Clutch Kits"};
  var main=document.querySelector("main.rl[data-data]");if(!main)return;
  var m=/\/range\/([^\/]+)\//.exec(location.pathname),cat=m&&CAT[m[1]];if(!cat)return;
  var url=main.getAttribute("data-data"),done=false;
  var D=function(){return window.StravikDealer||null;};
  var fmt=function(n){return Number(n).toLocaleString("en-GB");};
  var each=function(sel,f){Array.prototype.forEach.call(main.querySelectorAll(sel),f);};
  function load(){return window.StravikData?StravikData.load(url):fetch(url,{cache:"no-cache"}).then(function(r){if(!r.ok)throw new Error("Status "+r.status);return r.json();});}
  function run(){
    var d=D();if(done||!d||!d.filtering||!d.filtering())return;
    done=true;
    load().then(function(F){
      var all=F.items||F.parts||[],mine=all.filter(function(i){return d.range(cat)&&d.visible(i.pn,"N");});
      var makes={},apps=0,refs=0,types={};
      mine.forEach(function(i){
        var ap=i.a||i.ap||[];apps+=ap.length;ap.forEach(function(a){if(a&&a[0]!=null)makes[a[0]]=1;});
        if(F.items){refs+=(i.n||[]).length;(i.x||[]).forEach(function(x){if(x&&Array.isArray(x[1]))refs+=x[1].length;});}
        else refs+=(i.oe||[]).length+(i.xr||[]).length;
        var t=i.c||i.t;types[t]=(types[t]||0)+1;
      });
      // range cards and the band: count by part code, hide the groups with no parts
      var groups=0;
      each(".rl-rc,.rl-band",function(card){
        var c=card.querySelector(".rl-code");if(!c)return;
        var codes=c.textContent.split("·").map(function(s){return s.trim();}).filter(Boolean);
        var n=mine.filter(function(i){return codes.indexOf(i.c||i.t)>=0;}).length;
        card.style.display=n?"":"none";if(n)groups++;
        var el=card.querySelector(".rl-n");
        if(el){var w=el.textContent.replace(/^[\d,]+\s*/,"").replace(/s$/,"");el.textContent=fmt(n)+" "+w+(n===1?"":"s");}
      });
      // the types table on ranges without cards
      each(".rl-table tr[data-t]",function(tr){var n=types[tr.getAttribute("data-t")]||0,td=tr.cells[1];if(td)td.textContent=fmt(n);tr.style.display=n?"":"none";});
      var val={parts:mine.length,makes:Object.keys(makes).length,apps:apps,refs:refs,types:groups||Object.keys(types).length};
      each("[data-k]",function(box){
        var k=box.getAttribute("data-k"),n=k.indexOf("t:")===0?(types[k.slice(2)]||0):val[k],b=box.querySelector("b");
        if(n==null||!b)return;
        b.textContent=fmt(n);box.style.display=n||k==="parts"?"":"none";
      });
    }).catch(function(e){console.error(e);done=false;});
  }
  function go(){var d=D();if(!d)return;(d.ready?d.ready():Promise.resolve()).then(run).catch(function(){});}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go();
  // signed in or out on this page: show the right figures
  document.addEventListener("stravik-prices",function(){var d=D();if(done&&d&&d.filtering&&!d.filtering())location.reload();else go();});
})();
`;
const E = [
  ["tools/range-pages.js", [
    ['stats: [["{parts}", "Filters"], ["{makes}", "Vehicle makes"], ["6,300+", "Cross-references"]],',
     'stats: [["{parts}", "Filters"], ["{makes}", "Vehicle makes"], ["6,300+", "Cross-references", "refs"]],'],
    ['cover: [["{parts}", "Part numbers"], ["7", "Filter types"], ["30,000+", "Vehicle application lines"], ["6,300+", "OE and cross-reference numbers"]],',
     'cover: [["{parts}", "Part numbers"], ["7", "Filter types", "types"], ["30,000+", "Vehicle application lines", "apps"], ["6,300+", "OE and cross-reference numbers", "refs"]],'],
    ['stats: [["{parts}", "Water pumps"], ["{makes}", "Vehicle makes"], ["14,500+", "Vehicle applications"]],',
     'stats: [["{parts}", "Water pumps"], ["{makes}", "Vehicle makes"], ["14,500+", "Vehicle applications", "apps"]],'],
    ['cover: [["{parts}", "Part numbers"], ["1,009", "Mechanical"], ["248", "Electric"], ["{makes}", "Vehicle makes"]],',
     'cover: [["{parts}", "Part numbers"], ["1,009", "Mechanical", "t:WPM"], ["248", "Electric", "t:WPE"], ["{makes}", "Vehicle makes"]],'],
    ['// CONTENT. Text is written as plain text (it is escaped); figures in stats and cover may use {parts}, {makes}, {apps},\n// {refs} and {types}, filled from the catalogue data.',
     '// CONTENT. Text is written as plain text (it is escaped); figures in stats and cover may use {parts}, {makes}, {apps},\n// {refs} and {types}, filled from the catalogue data. A third item names what a fixed figure counts (parts, makes, apps,\n// refs, types, or t:<type code>), so assets/range-live.js can show a signed-in customer the figure for their own parts.'],
    ['const fill = (s, f) => String(s).replace(/\\{(parts|makes|apps|refs)\\}/g, (m, k) => num(f[k]));',
     'const fill = (s, f) => String(s).replace(/\\{(parts|makes|apps|refs)\\}/g, (m, k) => num(f[k]));\n// data-k: what a figure counts, for assets/range-live.js\nconst dk = (v, k) => { const m = /\\{(parts|makes|apps|refs)\\}/.exec(v), key = k || (m && m[1]); return key ? ` data-k="${esc(key)}"` : ""; };'],
    ['cover.map(([v, l]) => `<div><b>', 'cover.map(([v, l, k]) => `<div${dk(v, k)}><b>'],
    ['stats.map(([v, l]) => `<div><b>', 'stats.map(([v, l, k]) => `<div${dk(v, k)}><b>'],
    ['const types = [...count].sort((a, b) => b[1] - a[1]).map(([t, n]) => [names.get(t) || t, n]);',
     'const types = [...count].sort((a, b) => b[1] - a[1]).map(([t, n]) => [names.get(t) || t, n, t]);'],
    ['.concat(f.types.length > 1 ? [[String(f.types.length), "Types"]] : [])', '.concat(f.types.length > 1 ? [[String(f.types.length), "Types", "types"]] : [])'],
    ['${f.types.map(([t, n]) => `<tr><td>${esc(t)}</td><td>${num(n)}</td></tr>`).join("")}', '${f.types.map(([t, n, code]) => `<tr data-t="${esc(code)}"><td>${esc(t)}</td><td>${num(n)}</td></tr>`).join("")}'],
    ['<main id="app" tabindex="-1" class="rl">', '<main id="app" tabindex="-1" class="rl" data-data="/${esc(c.data)}">'],
    ['<script src="${V("gate.js")}"></script>', '<script src="${V("gate.js")}"></script>\n<script src="${V("range-live.js")}"></script>']]],
  ["assets/fcat.js", [
    ["$('fams').innerHTML=FAM.map(f=>{const n=P.filter(p=>f.codes.includes(p.code)).length;",
     "$('fams').innerHTML=FAM.filter(f=>P.some(p=>f.codes.includes(p.code))).map(f=>{const n=P.filter(p=>f.codes.includes(p.code)).length;"],
    ["$('codes').innerHTML=f?f.codes.map(c=>", "$('codes').innerHTML=f?f.codes.filter(c=>P.some(p=>p.code===c)).map(c=>"]]]];
const out = {};
for (const [f, list] of E) {
  let s = fs.readFileSync(f, "utf8");
  for (const [a, b] of list) {
    const n = s.split(a).length - 1;
    if (n !== 1) { console.error(f + ": expected once, found " + n + ": " + a.slice(0, 90)); process.exit(1); }
    s = s.replace(a, () => b);
  }
  out[f] = s;
}
for (const f in out) fs.writeFileSync(f, out[f]);
fs.writeFileSync("assets/range-live.js", LIVE);
cp.execSync("node tools/range-pages.js", { stdio: "inherit" });
console.log("Range landing pages: a customer's own figures; filter catalogue: no empty families");
