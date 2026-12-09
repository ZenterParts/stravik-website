// Site Visits on iPhone: choosing a site from the list did nothing. iOS does not move focus to a tapped button, so the search box
// lost focus first, the list (shown only while the box has focus) closed, and the tap was lost. The list now stays open a moment
// after the box loses focus and a press on a site keeps the focus; the empty notification bar no longer shows above the keyboard.
const fs = require("fs");
function edit(f, pairs) { let s = fs.readFileSync(f, "utf8");
  for (const [a, b] of pairs) { const n = s.split(a).length - 1; if (n !== 1) throw new Error(f + ": expected 1 match for " + a.slice(0, 80) + ", found " + n); s = s.replace(a, () => b); }
  fs.writeFileSync(f, s); console.log("edited " + f); }
edit("visits/index.html", [
  [".combo:focus-within #siteList{display:block;}", ".combo:focus-within #siteList,.combo.open #siteList{display:block;}"],
  [".toast.show{transform:none;}", ".toast.show{transform:none;}\n.toast:not(.show){visibility:hidden; pointer-events:none;}"],
]);
edit("visits/app.js", [
  ["  $('siteSearch').addEventListener('input', renderSites);\n  $('siteList').addEventListener('click', function (e) { var b = e.target.closest('[data-site]'); if (!b) return; var s = sitesCache.find(function (x) { return x.id === b.dataset.site; }); if (s) checkin(s); });",
   "  $('siteSearch').addEventListener('input', renderSites);\n" +
   "  // the list stays open briefly after the box loses focus (iPhone takes the focus away before a tap on a site counts)\n" +
   "  var combo = document.querySelector('.combo'), comboT;\n" +
   "  $('siteSearch').addEventListener('focus', function () { clearTimeout(comboT); combo.classList.add('open'); });\n" +
   "  $('siteSearch').addEventListener('blur', function () { clearTimeout(comboT); comboT = setTimeout(function () { combo.classList.remove('open'); }, 450); });\n" +
   "  $('siteList').addEventListener('mousedown', function (e) { if (e.target.closest('[data-site]')) e.preventDefault(); });\n" +
   "  $('siteList').addEventListener('click', function (e) { var b = e.target.closest('[data-site]'); if (!b) return; var s = sitesCache.find(function (x) { return x.id === b.dataset.site; }); if (s) { clearTimeout(comboT); combo.classList.remove('open'); $('siteSearch').blur(); checkin(s); } });"],
]);
edit("visits/sw.js", [["var CACHE = 'stravik-visits-v4';", "var CACHE = 'stravik-visits-v5';"]]);
