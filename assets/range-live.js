// Range landing pages (/range/<range>/, built by tools/range-pages.js). A signed-in customer who sees only the parts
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
