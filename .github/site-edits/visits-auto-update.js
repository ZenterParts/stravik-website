// Site Visits: a new version now loads by itself. Before, the phone kept showing the old app until it was opened twice.
// When a new version arrives the app reloads straight away if nothing is being typed or photographed; otherwise it reloads
// the next time the home screen opens (a visit in progress and its fields are kept on the phone, so nothing is lost).
const fs = require("fs");
function edit(f, pairs) { let s = fs.readFileSync(f, "utf8");
  for (const [a, b] of pairs) { const n = s.split(a).length - 1; if (n !== 1) throw new Error(f + ": expected 1 match for " + a.slice(0, 80) + ", found " + n); s = s.replace(a, () => b); }
  fs.writeFileSync(f, s); console.log("edited " + f); }
edit("visits/app.js", [
  ["  async function home() {\n    var v = await openVisit(); if (v) return onSite(v);",
   "  var updReady = false;\n  async function home() {\n    if (updReady) { updReady = false; location.reload(); return; }\n    var v = await openVisit(); if (v) return onSite(v);"],
  ["  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/visits/sw.js').catch(function () {});",
   "  if ('serviceWorker' in navigator) {\n" +
   "    var hadSW = !!navigator.serviceWorker.controller;\n" +
   "    navigator.serviceWorker.addEventListener('controllerchange', function () {\n" +
   "      if (!hadSW) return;   // first install: this page is already the new version\n" +
   "      var a = document.activeElement, busy = (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) || !$('cam').hidden || !$('sCheckin').hidden || !$('sAddSite').hidden || !$('sReport').hidden;\n" +
   "      if (busy) updReady = true; else location.reload();\n" +
   "    });\n" +
   "    navigator.serviceWorker.register('/visits/sw.js', { updateViaCache: 'none' }).then(function (r) { r.update().catch(function () {}); }).catch(function () {});\n" +
   "    document.addEventListener('visibilitychange', function () { if (!document.hidden) navigator.serviceWorker.getRegistration('/visits/').then(function (r) { if (r) r.update().catch(function () {}); }).catch(function () {}); });\n" +
   "  }"],
]);
edit("visits/sw.js", [["var CACHE = 'stravik-visits-v6';", "var CACHE = 'stravik-visits-v7';"]]);
