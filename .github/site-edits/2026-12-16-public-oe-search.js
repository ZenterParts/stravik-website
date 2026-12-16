// Site edit: search by OE or cross-reference number for everyone, and a faster catalogue for signed-in customers.
//   - assets/gate.js: StravikData.find(q) asks Supabase (stravik_number_search) which website parts carry a number.
//     It answers visitors too, without publishing the numbers: only the parts, and the number when it matched exactly.
//   - assets/app.js, Find a part: a number search adds those parts to the results, so a visitor who types an OE or
//     cross-reference number finds the Stravik part (the public catalogue files carry no numbers since 15 Dec 2026).
//   - assets/gate.js: an approved customer's or staff member's full catalogues (with numbers) are kept in the browser
//     for an hour (Cache Storage, per account), so pages and searches after the first do not rebuild them in Supabase.
//     Signing out clears them.
//   - The visitor notes (the banner, and under "Nothing matches") no longer say number search is only for registered
//     customers.
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const E = [
  ["assets/gate.js", [
    ['  window.StravikData={load:load,rpc:rpc};',
     '  // number search for everyone (Find a part): which website parts carry an OE or cross-reference number\n' +
     '  function find(q){\n' +
     '    return fetch(SB+"/rest/v1/rpc/stravik_number_search",{method:"POST",headers:{apikey:ANON,Authorization:"Bearer "+ANON,"Content-Type":"application/json"},body:JSON.stringify({p_q:String(q||"")})})\n' +
     '      .then(function(r){if(!r.ok)throw new Error("Status "+r.status);return r.json();}).then(function(a){return Array.isArray(a)?a:[];});\n' +
     '  }\n' +
     '  window.StravikData={load:load,rpc:rpc,find:find};'],
    ['      if(!f||!ok)return fileJson(url);\n      return rpc(f[0],f[1]).then(function(j){if(!j||typeof j!=="object")throw new Error("empty");return j;})\n        .catch(function(){return fileJson(url);});',
     '      if(!f||!ok)return fileJson(url);\n      return fullCached(url,function(){return rpc(f[0],f[1]).then(function(j){if(!j||typeof j!=="object")throw new Error("empty");return j;});})\n        .catch(function(){return fileJson(url);});'],
    ['  var loadedOk=null;   // whether this page loaded its catalogue data as an approved customer (true) or as a visitor (false)',
     '  // the full catalogues of a signed-in customer or staff member, kept in the browser for an hour (per account)\n' +
     '  var FULL="stravik-full-v1",FULL_AGE=36e5;\n' +
     '  function sub(t){try{var p=t.split(".")[1].replace(/-/g,"+").replace(/_/g,"/");return JSON.parse(atob(p+"===".slice((p.length+3)%4))).sub||"";}catch(e){return "";}}\n' +
     '  function fullCached(url,get){\n' +
     '    if(!window.caches)return get();\n' +
     '    return token().then(function(t){\n' +
     '      var who=t&&sub(t);if(!who)return get();\n' +
     '      var key=location.origin+"/__full"+String(url).split("?")[0]+"?who="+encodeURIComponent(who);\n' +
     '      return caches.open(FULL).then(function(c){return c.match(key).then(function(r){\n' +
     '        if(r&&Date.now()-(+r.headers.get("x-at")||0)<FULL_AGE)return r.json();\n' +
     '        return get().then(function(j){c.put(key,new Response(JSON.stringify(j),{headers:{"Content-Type":"application/json","x-at":String(Date.now())}})).catch(function(){});return j;});\n' +
     '      });},function(){return get();});\n' +
     '    },function(){return get();});\n' +
     '  }\n' +
     '  var loadedOk=null;   // whether this page loaded its catalogue data as an approved customer (true) or as a visitor (false)'],
    ['  document.addEventListener("stravik-prices",function(){\n    if(loadedOk===null)return;var st=state();if(st==="wait")return;',
     '  document.addEventListener("stravik-prices",function(){\n    var s0=state();if(s0!=="ok"&&s0!=="wait"&&window.caches)caches.delete(FULL).catch(function(){});   // signed out: forget the full catalogues\n    if(loadedOk===null)return;var st=state();if(st==="wait")return;'],
    ["Searching by OE or cross-reference number? That search is for registered Stravik customers. '+",
     "Registered Stravik customers also see the OE and cross-reference numbers of every part. '+"],
    ['Stravik customers also see OE and cross-reference numbers, can search by them, and see their prices.',
     'Stravik customers also see the OE and cross-reference numbers of every part, and their prices.'],
  ]],
  ["assets/app.js", [
    ['return Promise.all([loadSS(),loadFilters(),loadSA(),loadBR(),loadBAT(),loadGS(),loadStd()]).then(([ss,fl,sa,br,bt,gs,stdR])=>{',
     '// a number is also looked up in Supabase (assets/gate.js, StravikData.find), so visitors find parts by OE or cross-reference number\n' +
     '  const c0=fclean(q),nf=c0.length>=3&&/\\d/.test(q)&&window.StravikData&&StravikData.find?StravikData.find(q).catch(()=>[]):Promise.resolve([]);\n' +
     '  return Promise.all([loadSS(),loadFilters(),loadSA(),loadBR(),loadBAT(),loadGS(),loadStd(),nf]).then(([ss,fl,sa,br,bt,gs,stdR,hits])=>{'],
    ['      if(S.length||F.length||A.length||B.length||T.length||G.length||std.some(r=>r.list.length))mode="number";',
     '      if(hits&&hits.length){const H=new Map(hits.map(h=>[String(h.pn).toUpperCase(),h]));\n' +
     '        const add=(arr,items)=>{const have=new Set(arr.map(x=>x.i.pn));(items||[]).forEach(i=>{const h=H.get(String(i.pn||"").toUpperCase());if(h&&!have.has(i.pn))arr.push({i,score:h.num?3:2,on:h.via+" "+(h.num||q),hit:h.num||""});});};\n' +
     '        add(S,ss.items);add(F,fl.items);add(A,sa.items);add(B,br.items);add(T,bt.items);add(G,gs.items);std.forEach(r=>add(r.list,r.d.items));}\n' +
     '      if(S.length||F.length||A.length||B.length||T.length||G.length||std.some(r=>r.list.length))mode="number";'],
  ]],
];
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
console.log("Number search for everyone; full catalogues kept for an hour");
