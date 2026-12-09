// Site Visits: visits deleted in the office (for example test visits) are now also removed from the salesperson's phone on the
// next sync, together with their photos. Only visits that had already reached the office are checked, so nothing that is still
// waiting to be sent is touched.
const fs = require("fs");
function edit(f, pairs) { let s = fs.readFileSync(f, "utf8");
  for (const [a, b] of pairs) { const n = s.split(a).length - 1; if (n !== 1) throw new Error(f + ": expected 1 match for " + a.slice(0, 80) + ", found " + n); s = s.replace(a, () => b); }
  fs.writeFileSync(f, s); console.log("edited " + f); }
edit("visits/app.js", [
  ["    if (OS && !$('sOnSite').hidden) { var mineNow = await openVisit(); if (!mineNow) { OS = null; home(); } }",
   "    // visits deleted in the office: remove them here too (only ones already sent, within the range the office returned)\n" +
   "    var onServer = {}; v.data.forEach(function (r) { onServer[r.id] = true; });\n" +
   "    var oldest = v.data.length >= 30 ? v.data[v.data.length - 1].check_in_at : null, gone = 0;\n" +
   "    var locals = (await idb.all('visits')).filter(mine);\n" +
   "    for (var g = 0; g < locals.length; g++) { var lx = locals[g];\n" +
   "      if (!lx.s_in || onServer[lx.id] || (oldest && lx.check_in_at < oldest)) continue;\n" +
   "      var lp = await idb.photosOf(lx.id); for (var q = 0; q < lp.length; q++) await idb.del('photos', lp[q].id);\n" +
   "      await idb.del('visits', lx.id); gone++;\n" +
   "      if (RP && RP.id === lx.id && !$('sReport').hidden) { RP = null; home(); }\n" +
   "    }\n" +
   "    if (gone && !$('sHome').hidden) { renderTodo(); renderHistory(); renderSites(); }\n" +
   "    if (OS && !$('sOnSite').hidden) { var mineNow = await openVisit(); if (!mineNow) { OS = null; home(); } }"],
]);
edit("visits/sw.js", [["var CACHE = 'stravik-visits-v7';", "var CACHE = 'stravik-visits-v8';"]]);
