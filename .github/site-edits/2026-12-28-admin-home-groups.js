// Admin home: the apps are shown in groups (products, sales and customers, service and support) instead of one long list.
// A group with no app for this person is left out; an app in no group goes to "More". Links, access and badges are unchanged.
const fs=require("fs");
const edit=(f,pairs)=>{let s=fs.readFileSync(f,"utf8");for(const [a,b] of pairs){const n=s.split(a).length-1;if(n!==1)throw new Error(f+": expected once, found "+n+": "+a.slice(0,90));s=s.replace(a,()=>b);}return [f,s];};
const out=[
edit("admin/core.js",[
[`  function home() {
    setNav(null); $('cp').hidden = true;`,`  var HOME_GROUPS = [
    ['Products and stock', ['parts', 'lookup', 'partno', 'barcodes', 'inventory']],
    ['Sales and customers', ['inquiries', 'pricing', 'orders', 'dealers', 'networks', 'allstar']],
    ['Service and support', ['visits', 'myvisits', 'warranty', 'training']]];
  function tile(a) {
    return '<a class="o-app" data-app="' + esc(a.key) + '" href="' + L.href(a.key) + '"><span class="o-app-icon" style="background:' + a.color + '">' + icon(a, 40) + '</span><span class="o-app-name">' + esc(a.name) + '</span></a>';
  }
  function home() {
    setNav(null); $('cp').hidden = true;
    var mine = L.apps.filter(function (a) { return (!a.hidden || listed(a)) && allowed(a); }), placed = {};
    var groups = HOME_GROUPS.map(function (g) {
      return [g[0], g[1].map(function (k) { return mine.find(function (a) { return a.key === k; }); }).filter(Boolean)];
    });
    groups.forEach(function (g) { g[1].forEach(function (a) { placed[a.key] = 1; }); });
    groups.push(['More', mine.filter(function (a) { return !placed[a.key]; })]);`],
[`      '<div class="o-apps">' + L.apps.filter(function (a) { return (!a.hidden || listed(a)) && allowed(a); }).map(function (a) {
        return '<a class="o-app" data-app="' + esc(a.key) + '" href="' + L.href(a.key) + '"><span class="o-app-icon" style="background:' + a.color + '">' + icon(a, 40) + '</span><span class="o-app-name">' + esc(a.name) + '</span></a>';
      }).join('') + '</div></div>');`,`      groups.filter(function (g) { return g[1].length; }).map(function (g) {
        return '<section class="o-appgroup"><h2>' + esc(g[0]) + '</h2><div class="o-apps">' + g[1].map(tile).join('') + '</div></section>';
      }).join('') + '</div>');`]]),
edit("admin/admin.css",[[`.o-apps{display:grid; grid-template-columns:repeat(auto-fill, minmax(130px,1fr)); gap:28px 18px;}`,
`.o-appgroup{margin-bottom:34px;}
.o-appgroup h2{margin:0 0 14px; padding:0 0 8px 8px; border-bottom:1px solid #d9d9d9; font-size:1.05rem; font-weight:700; text-align:left; color:var(--sv-ink);}
.o-apps{display:grid; grid-template-columns:repeat(auto-fill, minmax(130px,1fr)); gap:28px 18px;}`]])];
out.forEach(([f,s])=>fs.writeFileSync(f,s));
