#!/usr/bin/env node
// Builds one static, indexable page per catalogue part, plus sitemap.xml and robots.txt.
//   /part/<Stravik no.>/    steering & suspension (steering-suspension.json), shock absorbers (shock-absorbers.json), brakes (brakes.json), batteries (batteries.json) and gas springs (gas-springs.json)
//   /filter/<Stravik no.>/  filters (from filters.json)
//   /part/<Stravik no.>/    the standard catalogue ranges in assets/stdcat.js (ignition coils, bulbs, horns, wiper blades, water pumps, alternators, starters, spark plugs, clutch kits)
// Header, footer and styles come from index.html and /assets, so pages always match the site.
// Run: node tools/build-pages.js   (the GitHub Action runs it whenever the catalogue data changes)
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.resolve(__dirname, "..");
const SITE = "https://stravikparts.com";
const rd = f => fs.readFileSync(path.join(ROOT, f), "utf8");

// ---- shared constants from the site's own catalogue script
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(rd("assets/catalog.js").replace(/^const /gm, "var "), ctx);
const { ICONS, FICON, SS_TYPES, SA_TYPES, MKL, PN_RENAMED } = ctx;
const icon = k => '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[k] || ICONS.kit) + "</svg>";
const slug = s => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const ssCase = t => { t = String(t || "").replace(/[A-Z]{3,}/g, w => w.toLowerCase()); return t.charAt(0).toUpperCase() + t.slice(1); };
const SSI = {}; SS_TYPES.forEach(t => SSI[t[0]] = { code: t[0], one: t[1], many: t[2], group: t[3], icon: t[4], slug: slug(t[2]) });
const uniq = a => [...new Set(a.filter(Boolean))];
const list = (a, n) => a.slice(0, n).join(", ") + (a.length > n ? ` and ${a.length - n} more` : "");

// ---- page shell from index.html
// ---- cache-busting: stamp each shared asset with a short content hash so browsers fetch the new file after every change
const crypto = require("crypto");
const ASSETS = ["site.css", "stdcat.css", "catalog.js", "common.js", "dealer.js", "stdcat.js", "stdcat-ranges.js", "app.js", "warranty.js", "ecat.js", "ecat.css", "fcat.js", "fcat.css", "gate.js"];
const V = {}; ASSETS.forEach(f => V[f] = "/assets/" + f + "?v=" + crypto.createHash("sha1").update(rd("assets/" + f)).digest("hex").slice(0, 10));
{ const before = rd("index.html"), after = before.replace(/\/assets\/(site\.css|stdcat\.css|catalog\.js|common\.js|dealer\.js|stdcat\.js|stdcat-ranges\.js|app\.js|gate\.js)(\?v=[0-9a-z]+)?/g, (m, f) => V[f]);
  if (after !== before) { fs.writeFileSync(path.join(ROOT, "index.html"), after); console.log("index.html: asset versions updated"); }
  // the stand-alone app pages load the same shared files: stamp them too, so they never keep an old copy
  ["autobarn", "allstar", "network", "insync"].forEach(d => { const f = d + "/index.html"; if (!fs.existsSync(path.join(ROOT, f))) return;
    const b = rd(f), a = b.replace(/\/assets\/(site\.css|stdcat\.css|catalog\.js|common\.js|dealer\.js|stdcat\.js|stdcat-ranges\.js|app\.js|gate\.js)(\?v=[0-9a-z]+)?/g, (m, x) => V[x]);
    if (a !== b) { fs.writeFileSync(path.join(ROOT, f), a); console.log(f + ": asset versions updated"); } }); }
// the admin app the same way: every /admin/<file>.js|css gets its own content hash, so staff get the new screens right after a merge
{ const before = rd("admin/index.html"), after = before.replace(/\/admin\/([\w.-]+\.(?:js|css))(\?v=[0-9a-z]+)?(?=["'])/g, (m, f) =>
    fs.existsSync(path.join(ROOT, "admin", f)) ? "/admin/" + f + "?v=" + crypto.createHash("sha1").update(rd("admin/" + f)).digest("hex").slice(0, 10) : m);
  if (after !== before) { fs.writeFileSync(path.join(ROOT, "admin/index.html"), after); console.log("admin/index.html: versions updated"); } }
const index = rd("index.html");
const cut = (a, b) => { const i = index.indexOf(a), j = index.indexOf(b, i); if (i < 0 || j < 0) throw new Error("index.html: missing " + a); return index.slice(i, j + b.length); };
const SHELL = {
  icons: index.split("\n").filter(l => /rel="(icon|apple-touch-icon)"/.test(l)).join("\n"),
  fonts: cut("<!-- fonts -->", "<!-- /fonts -->"),   // self-hosted fonts (assets/fonts)
  header: cut('<header class="site">', "</header>").replace('class="dd-btn" aria-expanded="false"', 'class="dd-btn" aria-current="page" aria-expanded="false"'),
  fcart: cut('<a href="/#/cart" class="fcart"', "</a>"),
  toast: cut('<div class="toast"', "</div>"),
  footer: cut('<footer class="site">', "</footer>"),
};
// the catalogue and part pages are for approved customers (assets/gate.js): locked, and not for search engines
const LOCKED = u => /\/(part|filter)\/|\/filters\/$|\/batteries\/catalogue\/$/.test(u);
function page({ url, title, desc, jsonld, body, type, scripts }) {
  return `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
${SHELL.icons}
<meta name="theme-color" content="#0b203d">
<meta property="og:type" content="${type || "product"}">
<meta property="og:site_name" content="Stravik">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/assets/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, "\\u003c")}</script>
${SHELL.fonts}
<link rel="stylesheet" href="${V["site.css"]}">
${LOCKED(url) ? `<meta name="robots" content="noindex">\n<script src="${V["gate.js"]}" data-lock></script>\n` : ""}</head>
<body>
${SHELL.header}
<main id="app" tabindex="-1">
${body}
</main>
${SHELL.fcart}
${SHELL.toast}
${SHELL.footer}
<script src="${V["catalog.js"]}"></script>
<script src="${V["common.js"]}"></script>
<script src="${V["dealer.js"]}"></script>
${(scripts || []).map(f => `<script src="${V[f]}"></script>\n`).join("")}</body>
</html>
`;
}
const crumbs = c => `<div class="crumbs">${c.map(([h, t], k) => k < c.length - 1 ? `<a href="${h}">${esc(t)}</a><span>/</span>` : `<span>${esc(t)}</span>`).join("")}</div>`;
// one item, or [[label, item], …] for a part sold new and remanufactured (one button each)
const buyBox = item => `<div class="buy"><div><label for="bq">Quantity</label><input id="bq" type="number" min="1" max="99999" value="1" inputmode="numeric"></div>${(Array.isArray(item) ? item : [["", item]]).map(([l, it]) => `<button type="button" class="btn gold" data-add-qty="bq" data-item="${esc(JSON.stringify(it))}">Add${l ? " " + esc(l) : ""} to cart</button>`).join("")}</div>`;
const cantFind = `<section class="block"><div class="wrap"><aside class="cantfind"><div><h3>Not the right part?</h3><p>Send us the vehicle and the OE number and we'll find the matching Stravik part, or add it to the range.</p></div><a class="btn gold" href="/#/request">Request a part</a></aside></div></section>`;
const productLd = (url, name, pn, category, desc, img) => ({ "@context": "https://schema.org", "@type": "Product", name, sku: pn, mpn: pn, brand: { "@type": "Brand", name: "Stravik" }, category, description: desc, url, image: SITE + img });

// ---- output folders (rebuilt from scratch so removed parts disappear)
for (const d of ["part", "filter"]) fs.rmSync(path.join(ROOT, d), { recursive: true, force: true });
const write = (rel, html) => { const f = path.join(ROOT, rel, "index.html"); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); };
const urls = [];

// ================= steering & suspension =================
const raw = JSON.parse(rd("steering-suspension.json"));
const makes = raw.makes.map(m => ({ name: m[0], label: MKL[m[0]] || m[0] }));
const SS = raw.parts.map(p => ({ pn: p[0], t: p[1], pos: p[4] || "", oe: p[5] || [], hid: p[6] || 0, apps: (p[7] || []).map(a => ({ mk: a[0], veh: a[1] || "", mc: a[2] || "", yr: a[3] || "" })) }));
const byVeh = new Map();
SS.forEach(i => uniq(i.apps.map(a => a.mk + "|" + a.veh)).forEach(k => { if (!byVeh.has(k)) byVeh.set(k, []); byVeh.get(k).push(i); }));
const ssPos = i => ssCase(i.pos);
const ssDesc = i => (SSI[i.t] ? SSI[i.t].one : "Part") + (i.pos ? ", " + ssPos(i).replace(/^./, c => c.toLowerCase()) : "");
const ssMakes = i => uniq(i.apps.map(a => makes[a.mk] && makes[a.mk].label));
const ssVehs = i => uniq(i.apps.map(a => ssCase(a.veh)));
const lc1 = s => s.charAt(0).toLowerCase() + s.slice(1);
const SIDE = { L: "Left", R: "Right", K: "Kit (left and right)" };

function ssRelated(i) {
  const score = new Map();
  uniq(i.apps.map(a => a.mk + "|" + a.veh)).forEach(k => (byVeh.get(k) || []).forEach(x => { if (x !== i && x.pn.slice(0, 8) !== i.pn.slice(0, 8)) score.set(x, (score.get(x) || 0) + 1); }));
  const ranked = [...score.entries()].sort((a, b) => b[1] - a[1] || a[0].pn.localeCompare(b[0].pn)).map(e => e[0]);
  const out = [], seenT = new Set();
  for (const x of ranked) { if (!seenT.has(x.t)) { out.push(x); seenT.add(x.t); } if (out.length >= 8) break; }
  for (const x of ranked) { if (out.length >= 8) break; if (!out.includes(x)) out.push(x); }
  return out;
}
const ssCard = x => { const T = SSI[x.t] || { one: "Part", icon: "kit" }, mk = ssMakes(x), vh = ssVehs(x);
  return `<div class="fcell"><a class="fcard" href="/part/${esc(x.pn)}/"><span class="ic">${icon(T.icon)}</span><span class="pn">${esc(x.pn)}</span><span class="ty">${esc(ssDesc(x))}</span><span class="veh"><b>Fits</b> ${esc(list(mk, 2))}${vh.length ? ": " + esc(list(vh, 2)) : ""}</span></a></div>`; };

const groups = new Map(); SS.forEach(i => { const k = i.pn.slice(0, 8); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(i); });
for (const i of SS) {
  const T = SSI[i.t] || { one: "Part", many: "Parts", group: "", icon: "kit", slug: "" };
  const url = `${SITE}/part/${i.pn}/`, mk = ssMakes(i), vh = ssVehs(i);
  const side = SIDE[i.pn.slice(-1)] || "";
  const sibs = groups.get(i.pn.slice(0, 8)).filter(x => x !== i);
  const rows = [["Stravik number", i.pn], ["Part type", T.one], ["Group", T.group], ["Position", ssPos(i)], ["Side", side]].filter(r => r[1]);
  const byMk = [...new Set(i.apps.map(a => a.mk))].filter(ix => makes[ix]).map(ix => ({ m: makes[ix], apps: i.apps.filter(a => a.mk === ix && (a.veh || a.mc || a.yr)) }));
  const nApps = byMk.reduce((s, g) => s + g.apps.length, 0);
  const title = `Stravik ${i.pn} ${ssDesc(i)}${mk.length ? " | " + list(mk.slice(0, 2), 2) : ""}`;
  const desc = `Stravik ${lc1(ssDesc(i))} ${i.pn}.` + (i.oe.length ? ` Replaces OE ${list(i.oe, 3)}.` : "") + (mk.length ? ` Fits ${list(mk, 3)}${vh.length ? ": " + list(vh, 3) : ""}.` : "");
  const item = { key: i.pn, no: i.pn, cat: "Steering & Suspension", desc: ssDesc(i), link: `/part/${i.pn}/`, kind: "ss" };
  const rel = ssRelated(i);
  const body = `<div class="pagehead fhead"><div class="wrap">${crumbs([["/#/", "Home"], ["/#/products", "Products"], ["/#/products/steering-suspension", "Steering & suspension"], [`/#/steering/${T.slug}`, T.many], ["", i.pn]])}<h1>${esc(i.pn)}</h1><p>Stravik ${esc(lc1(ssDesc(i)))}</p></div></div>
<div class="wrap detail fdetail"><div class="visual"><span class="tag">${esc(T.one)}</span><div class="big">${icon(T.icon)}</div></div>
<div class="info"><div class="type">Stravik ${esc(T.one.toLowerCase())}</div>
<dl class="specs">${rows.map(r => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join("")}</dl>
${sibs.length ? `<p class="sib">Also available: ${sibs.map(x => `<a href="/part/${esc(x.pn)}/">${esc(x.pn)}</a> (${esc(({ L: "left", R: "right", K: "kit" })[x.pn.slice(-1)] || "no side")})`).join(", ")}</p>` : ""}
${i.oe.length ? `<h2 class="nums-h">OE numbers</h2><div class="chips">${i.oe.map(n => `<span>${esc(n)}</span>`).join("")}</div>${i.hid ? `<p class="sib">${i.hid} more OE ${i.hid === 1 ? "number isn't" : "numbers aren't"} listed here. Send us your OE number and we'll confirm the match.</p>` : ""}` : ""}
<div class="replace"><b>Before you order</b><span>Check the vehicle, model code and years below against the original part, or send us the OE number and we'll confirm the fit.</span></div>
${buyBox(item)}
<div class="actions"><a class="btn line" href="/#/contact?part=${encodeURIComponent(T.one)}&amp;ref=${encodeURIComponent(i.pn)}">Ask about this part</a><a class="btn line" href="/#/steering/${T.slug}">More ${esc(T.many.toLowerCase())}</a></div>
<div class="boxshot"><img src="/assets/img/ss-box.webp" alt="Stravik steering and suspension box" loading="lazy" width="120" height="90"><div><b>Supplied in the Stravik box</b><span>Steering and suspension parts come in the Navy and Bronze Stravik box.</span></div></div>
</div></div>
<section class="block paper"><div class="wrap"><h2 class="apph">Vehicles it fits<span>${nApps} ${nApps === 1 ? "application" : "applications"}, ${byMk.length} ${byMk.length === 1 ? "make" : "makes"}</span></h2>
${nApps ? `<div class="ftable-wrap"><table class="ctable apps"><thead><tr><th>Vehicle</th><th>Model code</th><th>Years</th></tr></thead><tbody>${byMk.map(g => `<tr class="catrow"><td colspan="3">${esc(g.m.label)}</td></tr>` + g.apps.map(a => `<tr><td>${esc(a.veh)}</td><td class="mc">${esc(a.mc)}</td><td class="yr">${esc(a.yr)}</td></tr>`).join("")).join("")}</tbody></table></div>` : `<p class="sib">Listed under ${esc(byMk.map(g => g.m.label).join(", "))}. Ask us for the exact vehicle.</p>`}
</div></section>
${rel.length ? `<section class="block related"><div class="wrap"><h2>Related parts for the same vehicles</h2><p class="pp-note">Other Stravik steering and suspension parts that fit the vehicles above.</p><div class="fgrid">${rel.map(ssCard).join("")}</div></div></section>` : ""}
${cantFind}`;
  write(`part/${i.pn}`, page({ url, title, desc, jsonld: productLd(url, `Stravik ${ssDesc(i)} ${i.pn}`, i.pn, T.one, desc, "/assets/img/ss-box.webp"), body }));
  urls.push(url);
}

// ================= shock absorbers =================
const SAR = JSON.parse(rd("shock-absorbers.json"));
const mp = t => String(t).replace(/macpherson/gi, "MacPherson");   // keep the brand-style capital P when lower-casing
const saLabel = m => MKL[m] || String(m).toLowerCase().replace(/(^|[\s/-])[a-z]/g, c => c.toUpperCase());
const samk = SAR.makes.map(m => ({ name: m, label: saLabel(m) }));
const SAT = {}; SA_TYPES.forEach(t => SAT[t[0]] = { code: t[0], one: t[1], many: t[2], icon: t[3], slug: slug(t[2]) });
const SA = SAR.parts.map(p => ({ pn: p[0], t: p[1], d: p[2] || "", pos: p[3] || "", fp: p[4] || "", ty: p[5] || "", sy: p[6] || "", um: p[7] || "", lm: p[8] || "", inc: p[9] || "", x: p[11] || "", nw: !!p[12], oe: p[13] || [],
  apps: (p[14] || []).map(a => ({ mk: a[0], mo: a[1] || "", mc: a[2] || "", yr: a[3] || "", pos: a[4] || "" })) }));
{ const ssPn = new Set(SS.map(i => i.pn)); const clash = SA.filter(i => ssPn.has(i.pn)).map(i => i.pn); if (clash.length) throw new Error("Shock absorber numbers also used in steering & suspension: " + clash.slice(0, 5).join(", ")); }
const saBy = {}; SA.forEach(i => saBy[i.pn] = i);
const saDesc = i => (SAT[i.t] ? SAT[i.t].one : "Part") + (i.pos ? ", " + ssCase(i.pos).toLowerCase() : "");
const saMakes = i => uniq(i.apps.map(a => samk[a.mk] && samk[a.mk].label));
const saVehs = i => uniq(i.apps.map(a => a.mo));
const SA_SIDE = { "1": "Right", "2": "Left", "4": "Right", "5": "Left", "8": "Right", "9": "Left" };
const SA_OTHER = { "1": "2", "2": "1", "4": "5", "5": "4", "8": "9", "9": "8" };
const saByVeh = new Map();
SA.forEach(i => uniq(i.apps.map(a => a.mk + "|" + a.mo)).forEach(k => { if (!saByVeh.has(k)) saByVeh.set(k, []); saByVeh.get(k).push(i); }));
function saRelated(i) {
  const score = new Map();
  uniq(i.apps.map(a => a.mk + "|" + a.mo)).forEach(k => (saByVeh.get(k) || []).forEach(x => { if (x !== i && x.pn.slice(0, 8) !== i.pn.slice(0, 8)) score.set(x, (score.get(x) || 0) + 1); }));
  const ranked = [...score.entries()].sort((a, b) => b[1] - a[1] || a[0].pn.localeCompare(b[0].pn)).map(e => e[0]);
  const out = [], seen = new Set();
  for (const x of ranked) { const k = x.t + x.pos; if (!seen.has(k)) { out.push(x); seen.add(k); } if (out.length >= 8) break; }
  for (const x of ranked) { if (out.length >= 8) break; if (!out.includes(x)) out.push(x); }
  return out;
}
const saCard = x => { const T = SAT[x.t] || { one: "Part", icon: "shock" }, mk = saMakes(x), vh = saVehs(x);
  return `<div class="fcell"><a class="fcard" href="/part/${esc(x.pn)}/"><span class="ic">${icon(T.icon)}</span><span class="pn">${esc(x.pn)}</span><span class="ty">${esc(saDesc(x))}</span><span class="veh"><b>Fits</b> ${esc(list(mk, 2))}${vh.length ? ": " + esc(list(vh, 2)) : ""}</span></a></div>`; };
for (const i of SA) {
  const T = SAT[i.t] || { one: "Part", many: "Parts", icon: "shock", slug: "" };
  const url = `${SITE}/part/${i.pn}/`, mk = saMakes(i), vh = saVehs(i);
  const last = i.pn.slice(-1), pair = SA_OTHER[last] ? saBy[i.pn.slice(0, 8) + SA_OTHER[last]] : null;
  const rows = [["Stravik number", i.pn], ["Part type", T.one], ["Description", mp(ssCase(i.d))], ["Position", ssCase(i.pos)], ["Side", SA_SIDE[last] || ""], ["Fitting position", i.fp],
    ["Type", i.ty], ["System", i.sy], ["Upper mount", i.um], ["Lower mount", i.lm], ["Supplied with", i.inc.replace(/^Supplied with /i, "")], ["Availability", i.x + (i.nw ? (i.x ? ", " : "") + "new to the range" : "")]].filter(r => r[1]);
  const byMk = [...new Set(i.apps.map(a => a.mk))].filter(ix => samk[ix]).map(ix => ({ m: samk[ix], apps: i.apps.filter(a => a.mk === ix) }));
  const nApps = i.apps.length;
  const title = `Stravik ${i.pn} ${saDesc(i)}${mk.length ? " | " + list(mk.slice(0, 2), 2) : ""}`;
  const desc = `Stravik ${mp(lc1(saDesc(i)))} ${i.pn}.` + (i.oe.length ? ` Replaces OE ${list(i.oe, 3)}.` : "") + (mk.length ? ` Fits ${list(mk, 3)}${vh.length ? ": " + list(vh, 3) : ""}.` : "");
  const item = { key: i.pn, no: i.pn, cat: "Shock Absorbers", desc: saDesc(i), link: `/part/${i.pn}/`, kind: "sa" };
  const rel = saRelated(i);
  const body = `<div class="pagehead fhead"><div class="wrap">${crumbs([["/#/", "Home"], ["/#/products", "Products"], ["/#/products/shock-absorbers", "Shock absorbers"], [`/#/shock-absorbers/${T.slug}`, T.many], ["", i.pn]])}<h1>${esc(i.pn)}</h1><p>Stravik ${esc(mp(lc1(saDesc(i))))}</p></div></div>
<div class="wrap detail fdetail"><div class="visual"><span class="tag">${esc(T.one)}</span><div class="big">${icon(T.icon)}</div></div>
<div class="info"><div class="type">Stravik ${esc(mp(T.one.toLowerCase()))}</div>
<dl class="specs">${rows.map(r => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join("")}</dl>
${pair ? `<p class="sib">Other side: <a href="/part/${esc(pair.pn)}/">${esc(pair.pn)}</a> (${esc((SA_SIDE[pair.pn.slice(-1)] || "").toLowerCase())})</p>` : ""}
${i.oe.length ? `<h2 class="nums-h">OE numbers</h2><div class="chips">${i.oe.map(n => `<span>${esc(n)}</span>`).join("")}</div>` : ""}
<div class="replace"><b>Before you order</b><span>Check the vehicle, model code and years below against the original part, or send us the OE number and we'll confirm the fit.</span></div>
${buyBox(item)}
<div class="actions"><a class="btn line" href="/#/contact?part=${encodeURIComponent(T.one)}&amp;ref=${encodeURIComponent(i.pn)}">Ask about this part</a><a class="btn line" href="/#/shock-absorbers/${T.slug}">More ${esc(mp(T.many.toLowerCase()))}</a></div>
</div></div>
<section class="block paper"><div class="wrap"><h2 class="apph">Vehicles it fits<span>${nApps} ${nApps === 1 ? "application" : "applications"}, ${byMk.length} ${byMk.length === 1 ? "make" : "makes"}</span></h2>
${nApps ? `<div class="ftable-wrap"><table class="ctable apps"><thead><tr><th>Model</th><th>Model / engine</th><th>Years</th><th>Position</th></tr></thead><tbody>${byMk.map(g => `<tr class="catrow"><td colspan="4">${esc(g.m.label)}</td></tr>` + g.apps.map(a => `<tr><td>${esc(a.mo)}</td><td class="mc">${esc(a.mc)}</td><td class="yr">${esc(a.yr)}</td><td>${esc(ssCase(a.pos))}</td></tr>`).join("")).join("")}</tbody></table></div>` : `<p class="sib">Vehicle details to follow. Send us the vehicle and we'll confirm the fit.</p>`}
</div></section>
${rel.length ? `<section class="block related"><div class="wrap"><h2>Related parts for the same vehicles</h2><p class="pp-note">Other Stravik shock absorbers and struts that fit the vehicles above.</p><div class="fgrid">${rel.map(saCard).join("")}</div></div></section>` : ""}
${cantFind}`;
  write(`part/${i.pn}`, page({ url, title, desc, jsonld: productLd(url, `Stravik ${saDesc(i)} ${i.pn}`, i.pn, T.one, desc, "/assets/og.jpg"), body }));
  urls.push(url);
}

// ================= brakes =================
const BRR = JSON.parse(rd("brakes.json"));
const { BR_TYPES, BR_MKL, BR_BRANDS } = ctx;
const brLabel = m => BR_MKL[m] || MKL[m] || String(m).toLowerCase().replace(/(^|[\s/-])[a-z]/g, c => c.toUpperCase());
const brmk = BRR.makes.map(m => ({ name: m, label: brLabel(m), cv: m === "COMMERCIAL VEHICLES", brand: BR_BRANDS.includes(m) }));
const BRT = {}; BR_TYPES.forEach(t => BRT[t[0]] = { code: t[0], one: t[1], many: t[2], icon: t[3], slug: slug(t[2]) });
const BR = BRR.parts.map(p => ({ pn: p[0], t: p[1], pos: p[2] || "", sz: p[3] || "", dt: p[4] || "", oe: p[6] || [], wva: p[7] || [],
  apps: (p[8] || []).map(a => ({ mk: a[0], mo: a[1] || "", yr: a[2] || "", pos: a[3] || "", ds: a[4] || "" })) }));
{ const used = new Set(SS.map(i => i.pn).concat(SA.map(i => i.pn))); const clash = BR.filter(i => used.has(i.pn)).map(i => i.pn); if (clash.length) throw new Error("Brake numbers also used in another catalogue: " + clash.slice(0, 5).join(", ")); }
const brDesc = i => (BRT[i.t] ? BRT[i.t].one : "Brake part") + (i.pos ? ", " + i.pos.toLowerCase() : "") + (i.dt ? ", " + i.dt.toLowerCase() : "");
const brMakes = i => uniq(i.apps.map(a => brmk[a.mk] && !brmk[a.mk].cv && brmk[a.mk].label));
const brVehs = i => uniq(i.apps.map(a => a.mo));
const brByVeh = new Map();
BR.forEach(i => uniq(i.apps.filter(a => !brmk[a.mk].cv).map(a => a.mk + "|" + a.mo)).forEach(k => { if (!brByVeh.has(k)) brByVeh.set(k, []); brByVeh.get(k).push(i); }));
function brRelated(i) {
  const score = new Map();
  uniq(i.apps.map(a => a.mk + "|" + a.mo)).forEach(k => (brByVeh.get(k) || []).forEach(x => { if (x !== i) score.set(x, (score.get(x) || 0) + 1); }));
  const ranked = [...score.entries()].sort((a, b) => b[1] - a[1] || a[0].pn.localeCompare(b[0].pn)).map(e => e[0]);
  const out = [], seen = new Set();
  for (const x of ranked) { const k = x.t + x.pos; if (!seen.has(k)) { out.push(x); seen.add(k); } if (out.length >= 8) break; }
  for (const x of ranked) { if (out.length >= 8) break; if (!out.includes(x)) out.push(x); }
  return out;
}
const brCard = x => { const T = BRT[x.t] || { one: "Brake part", icon: "pad" }, mk = brMakes(x), vh = brVehs(x);
  return `<div class="fcell"><a class="fcard" href="/part/${esc(x.pn)}/"><span class="ic">${icon(T.icon)}</span><span class="pn">${esc(x.pn)}</span><span class="ty">${esc(brDesc(x))}</span>${x.sz ? `<span class="veh"><b>Size</b> ${esc(x.sz)}</span>` : ""}<span class="veh"><b>Fits</b> ${esc(list(mk, 2))}${vh.length ? ": " + esc(list(vh, 2)) : ""}</span></a></div>`; };
for (const i of BR) {
  const T = BRT[i.t] || { one: "Brake part", many: "Brake parts", icon: "pad", slug: "" };
  const url = `${SITE}/part/${i.pn}/`, mk = brMakes(i), vh = brVehs(i), cv = i.t === "CVP";
  const rows = [["Stravik number", i.pn], ["Part type", T.one], ["Position", i.pos], ["Disc type", i.dt], ["Size", i.sz], ["WVA numbers", i.wva.join(", ")]].filter(r => r[1]);
  const byMk = [...new Set(i.apps.map(a => a.mk))].filter(ix => brmk[ix]).map(ix => ({ m: brmk[ix], apps: i.apps.filter(a => a.mk === ix) }));
  const nApps = i.apps.length;
  const title = `Stravik ${i.pn} ${brDesc(i)}${mk.length ? " | " + list(mk.slice(0, 2), 2) : cv && vh.length ? " | " + list(vh.slice(0, 2), 2) : ""}`.slice(0, 120);
  const desc = `Stravik ${lc1(brDesc(i))} ${i.pn}.` + (i.sz ? ` Size ${i.sz}.` : "") + (i.oe.length ? ` Replaces OE ${list(i.oe, 3)}.` : "") + (i.wva.length ? ` WVA ${list(i.wva, 3)}.` : "") + (mk.length ? ` Fits ${list(mk, 3)}${vh.length ? ": " + list(vh, 3) : ""}.` : cv && vh.length ? ` Fits ${list(vh, 3)}.` : "");
  const item = { key: i.pn, no: i.pn, cat: "Brakes", desc: brDesc(i), link: `/part/${i.pn}/`, kind: "br" };
  const rel = brRelated(i);
  const appRows = cv
    ? i.apps.map(a => `<tr><td colspan="3">${esc(a.mo)}</td><td>${esc(a.pos)}</td></tr>`).join("")
    : byMk.map(g => `<tr class="catrow"><td colspan="4">${esc(g.m.label)}</td></tr>` + g.apps.map(a => `<tr><td colspan="2">${esc(a.mo)}</td><td class="yr">${esc(a.yr)}</td><td>${esc(a.ds || a.pos)}</td></tr>`).join("")).join("");
  const body = `<div class="pagehead fhead"><div class="wrap">${crumbs([["/#/", "Home"], ["/#/products", "Products"], ["/#/products/braking-system", "Braking"], [`/#/brakes/${T.slug}`, T.many], ["", i.pn]])}<h1>${esc(i.pn)}</h1><p>Stravik ${esc(lc1(brDesc(i)))}</p></div></div>
<div class="wrap detail fdetail"><div class="visual"><span class="tag">${esc(T.one)}</span><div class="big">${icon(T.icon)}</div></div>
<div class="info"><div class="type">Stravik ${esc(T.one.toLowerCase())}</div>
<dl class="specs">${rows.map(r => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join("")}</dl>
${i.oe.length ? `<h2 class="nums-h">OE numbers</h2><div class="chips">${i.oe.map(n => `<span>${esc(n)}</span>`).join("")}</div>` : ""}
<div class="replace"><b>Before you order</b><span>${i.t === "DSC" ? "Check the diameter, thickness and bolt pattern against the old disc" : "Check the size against the old part"}, and the vehicle and years below, or send us the OE number and we'll confirm the fit.</span></div>
${buyBox(item)}
<div class="actions"><a class="btn line" href="/#/contact?part=${encodeURIComponent(T.one)}&amp;ref=${encodeURIComponent(i.pn)}">Ask about this part</a><a class="btn line" href="/#/brakes/${T.slug}">More ${esc(T.many.toLowerCase())}</a></div>
</div></div>
<section class="block paper"><div class="wrap"><h2 class="apph">${cv ? "Applications" : "Vehicles it fits"}<span>${nApps} ${nApps === 1 ? "application" : "applications"}${cv ? "" : `, ${byMk.length} ${byMk.length === 1 ? "make" : "makes"}`}</span></h2>
${nApps ? `<div class="ftable-wrap"><table class="ctable apps"><thead><tr><th colspan="2">${cv ? "Axle or vehicle" : "Model"}</th><th>${cv ? "" : "Years"}</th><th>Position</th></tr></thead><tbody>${appRows}</tbody></table></div>` : `<p class="sib">Vehicle details to follow. Send us your OE number and we'll confirm the match.</p>`}
</div></section>
${rel.length ? `<section class="block related"><div class="wrap"><h2>Matching brake parts for the same vehicles</h2><p class="pp-note">Other Stravik pads, discs and shoes that fit the vehicles above.</p><div class="fgrid">${rel.map(brCard).join("")}</div></div></section>` : ""}
${cantFind}`;
  write(`part/${i.pn}`, page({ url, title, desc, jsonld: productLd(url, `Stravik ${brDesc(i)} ${i.pn}`, i.pn, T.one, desc, "/assets/img/pads-comfort.webp"), body }));
  urls.push(url);
}

// ================= batteries =================
const BTR = JSON.parse(rd("batteries.json"));
const { BAT_TYPES, BAT_DWG, BAT_PHOTO } = ctx;
const BTT = {}; BAT_TYPES.forEach(t => BTT[t[0]] = { code: t[0], one: t[1], many: t[2], icon: t[3], slug: slug(t[2]) });
const BT = BTR.parts.map(p => ({ pn: p[0], t: p[1], ser: p[2] || "", grp: p[3] || "", box: p[4] || "", ah: p[5], cca: p[6], l: p[7], w: p[8], h: p[9], lay: p[10] || "", hd: p[11] || "", dwg: p[12] || "", org: p[13] || "", sab: p[14] || [], dsc: p[15] || "", apps: [] }));
// vehicles are listed once with the batteries recommended for them (same SAB size) and the alternative-size batteries
(BTR.vehicles || []).forEach(v => { const base = { mk: BTR.makes[v[0]], mo: v[1] || "", yr: v[2] || "", sb: v[3] || "", sg: v[4] || "" };
  (v[5] || []).forEach(ix => BT[ix] && BT[ix].apps.push(Object.assign({ rec: true }, base)));
  (v[6] || []).forEach(ix => BT[ix] && BT[ix].apps.push(Object.assign({ rec: false }, base))); });
{ const used = new Set(SS.map(i => i.pn).concat(SA.map(i => i.pn), BR.map(i => i.pn))); const clash = BT.filter(i => used.has(i.pn)).map(i => i.pn); if (clash.length) throw new Error("Battery numbers also used in another catalogue: " + clash.slice(0, 5).join(", ")); }
const btMonths = i => /platinum|agm/i.test(i.ser + i.t) ? 24 : /gold|efb/i.test(i.ser + i.t) ? 18 : /silver/i.test(i.ser) ? 12 : null;   // warranty months, as in the Stravik battery warranty terms
const btDesc = i => (BTT[i.t] ? BTT[i.t].one : "Battery") + " 12V " + i.ah + "Ah " + i.cca + "A (EN)";
const btLc = t => t.replace(/^Heavy duty/, "heavy duty");   // keep SMF, EFB and AGM in capitals
const BT_GRP = { "DIN (European) cases": "European (DIN) case", "JIS (Asian) cases": "Asian (JIS) case", "Heavy duty": "heavy duty case" };
const btOrigin = o => ({ Hungary: "EU", Turkey: "K", Tunisia: "TU" })[o] || o;
const btPhoto = i => { const k = BAT_PHOTO.exact[i.pn] || BAT_PHOTO.rep[i.ser + "|" + i.t]; return k ? "/assets/img/batteries/" + k + ".webp" : ""; };
const btMakes = i => uniq(i.apps.filter(a => a.rec).map(a => a.mk));
const btBySab = new Map(); BT.forEach(i => i.sab.forEach(s => { if (!btBySab.has(s)) btBySab.set(s, []); btBySab.get(s).push(i); }));
// battery barcode (EAN-13): 12 + Stravik no. on the phone keypad (S and Z = 1) + supplier code for the country of manufacture + check digit.
// Same rule as the battery barcode master and the admin Barcodes app; printed on the battery label.
const BT_SUP = { Hungary: "01", Tunisia: "02", Turkey: "03" }, KEYPAD = "22233344455566677718889991";
const btEan = i => { if (!BT_SUP[i.org] || !/^[A-Z0-9]{8}$/.test(i.pn)) return "";
  const s = "12" + [...i.pn].map(c => /\d/.test(c) ? c : KEYPAD[c.charCodeAt(0) - 65]).join("") + BT_SUP[i.org];
  let t = 0; for (let k = 0; k < 12; k++) t += +s[k] * (k % 2 ? 3 : 1); return s + (10 - t % 10) % 10; };
{ const seen = new Map(); BT.forEach(i => { const e = btEan(i); if (e && seen.has(e)) throw new Error(`Battery barcode ${e} is used by ${seen.get(e)} and ${i.pn}`); seen.set(e, i.pn); }); }
const btCard = x => { const T = BTT[x.t] || { one: "Battery" }, ph = btPhoto(x);
  return `<div class="fcell"><a class="fcard bcard" href="/part/${esc(x.pn)}/"><span class="bph">${ph ? `<img src="${ph}" alt="" loading="lazy">` : `<span class="ic">${icon("battery")}</span>`}</span><span class="pn">${esc(x.pn)}</span><span class="ty">${esc(T.one)}, ${esc(x.ser)}</span><span class="veh"><b>${esc(x.ah)} Ah · ${esc(x.cca)} A (EN)</b> · case ${esc(x.box)} · made in ${esc(btOrigin(x.org))}</span></a></div>`; };
const SEG_ORDER = ["Passenger Cars & SUVs", "Light Commercial Vehicles", "Commercial Vehicles", "Tractors & Fork Lifts"];
// texts from the Stravik Battery e-Catalogue 2026 (the same words as /batteries/catalogue/)
const BT_TYPEINFO = {
  SMF: "A sealed maintenance free (SMF) battery with calcium-alloy grids. Water loss is very low, so it never needs topping up, and it holds its charge well when the vehicle is parked. Designed for vehicles without start-stop.",
  EFB: "An enhanced flooded battery (EFB) built for start-stop vehicles. Reinforced plates and carbon additives give fast charge acceptance and a much higher cycle life than a standard battery, for reliable engine restarts in traffic.",
  AGM: "An absorbent glass mat (AGM) battery. The electrolyte is held in glass-fibre mats, making the battery spill-proof, vibration resistant and capable of the highest cycling performance. Designed for advanced start-stop systems with brake energy recovery.",
  HDB: "A heavy duty battery for trucks, buses, agricultural and construction equipment. Robust plates and case are designed for high cranking loads, constant vibration and long operating hours." };
const BT_SERINFO = { "Platinum Series": "Platinum Series, the flagship Stravik range (blue label band).", "Gold Series": "Gold Series, the Stravik performance range (bronze label band).", "Silver Series": "Silver Series, the Stravik value range (grey label band).",
  "EFB-II Start-Stop": "EFB-II Start-Stop range of enhanced flooded batteries.", "EFB Start-Stop": "EFB Start-Stop range of enhanced flooded batteries.", "AGM Start-Stop": "AGM Start-Stop range of absorbent glass mat batteries." };
const BT_SERCOL = { "Platinum Series": "#1d4f8f", "Gold Series": "#A97C42", "Silver Series": "#8f96a3", "EFB-II Start-Stop": "#2c6db5", "EFB Start-Stop": "#2c6db5", "AGM Start-Stop": "#1d6b3a", "Marine": "#0e6e8c" };
const BT_TECH = { SMF: "SMF technology", EFB: "EFB technology", AGM: "AGM technology", HDB: "Heavy duty", MAR: "Marine" };
const BT_IC = { shield: '<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>', bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', cycle: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/>',
  drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M4 4l16 16"/>', wave: '<path d="M2 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0"/><path d="M2 18c2-4 4-4 6 0s4 4 6 0 4-4 6 0" opacity=".5"/>',
  plug: '<path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0z"/><path d="M12 17v5"/>', truck: '<path d="M2 6h11v9H2zM13 9h4l4 4v2h-8z"/><circle cx="6" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  car: '<path d="M3 16v-3l2-5a2 2 0 0 1 2-1.3h10A2 2 0 0 1 19 8l2 5v3"/><path d="M3 13h18M3 16h18v2H3z"/><circle cx="7" cy="18.5" r="1.6"/><circle cx="17" cy="18.5" r="1.6"/>' };
const btIco = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${BT_IC[n]}</svg>`;
const BT_FEAT = {
  SMF: [["shield", "Maintenance free", "Sealed design with calcium technology. Never needs topping up."], ["bolt", "Strong starting power", "Reliable cranking in hot and cold climates."], ["clock", "Low self-discharge", "Holds its charge well when the vehicle stands unused."], ["cycle", "Long service life", "Corrosion-resistant calcium-alloy grids."]],
  EFB: [["cycle", "Start-stop ready", "Built for the frequent restarts of start-stop systems."], ["plug", "Fast charge acceptance", "Recharges quickly on short trips and in traffic."], ["bolt", "High cycle life", "Withstands far more charge and discharge cycles than a standard battery."], ["shield", "Maintenance free", "Sealed construction, no topping up."]],
  AGM: [["cycle", "Advanced start-stop", "For start-stop with brake energy recovery and high electrical loads."], ["drop", "Spill-proof", "Electrolyte held in glass-fibre mats; valve-regulated design."], ["bolt", "Highest cycle life", "The best cycling performance in the Stravik range."], ["wave", "Vibration resistant", "Tightly packed plates withstand rough roads."]],
  HDB: [["truck", "Built for commercial duty", "For trucks, buses, tractors and construction equipment."], ["bolt", "High cranking power", "Starts large diesel engines in demanding conditions."], ["wave", "Vibration resistant", "Robust plates and case for constant vibration."], ["clock", "Long operating hours", "High capacity for heavy electrical loads."]] };
const btFeat = i => (i.t === "HDB" && /EFB/.test(i.ser)) ? [BT_FEAT.EFB[0], BT_FEAT.EFB[2], BT_FEAT.HDB[0], BT_FEAT.HDB[2]] : BT_FEAT[i.t] || [];
const btCase = i => /DIN/.test(i.grp) ? `${i.box} is a standard European DIN case (EN 50342-2)` + (i.h <= 176 ? ", in the low 175 mm height for vehicles with limited space under the bonnet." : ", 190 mm high.")
  : /JIS/.test(i.grp) ? `${i.box} is a Japanese Industrial Standard (JIS) case, used in many Asian vehicles. The number shows the approximate length in centimetres.` : `${i.box} is a heavy duty case for commercial and off-road vehicles.`;
const btLayout = l => { l = String(l); if (l.startsWith("0 /")) return "Supplied for layout 0 or 1. Confirm the terminal position before fitting.";
  if (l.startsWith("0")) return "Layout 0: with the terminals on the side nearest to you, the positive (+) terminal is on the right.";
  if (l.startsWith("1")) return "Layout 1: with the terminals on the side nearest to you, the positive (+) terminal is on the left.";
  return `Layout ${l}: heavy duty layout. Layouts 3 and 4 are mirror images, so compare the positive (+) terminal position with the old battery or the technical drawing.`; };
const btHd = h => /^B0+$/.test(String(h)) ? `Hold-down ${h}: no ledge at the base of the case. The battery is secured by a top frame or clamp.` : `Hold-down ${h}: the ledge at the base of the case that the vehicle clamp grips (EN 50342-2). Match it to the original battery so the battery is held firmly.`;
const btApp = i => i.t === "HDB" ? "Commercial vehicle battery" : i.t === "MAR" ? "Marine battery" : "Car battery";
const BT_DISCLAIMER = `<p>Specifications are declared values from the manufacturers' technical data and may change without notice.</p><p>Where the picture shows a representative battery of the series, the case size, shape and terminal position depend on the battery: check the technical specifications and the case drawing.</p><p>Vehicle applications are matched by SAB size from the South African battery application guide (SABAT 2019) and are a guide only. Always confirm the case, terminal layout and hold-down against the battery being replaced or the vehicle handbook before installation.</p>`;
for (const i of BT) {
  const T = BTT[i.t] || { one: "Battery", many: "Batteries", icon: "battery", slug: "", code: "" };
  const url = `${SITE}/part/${i.pn}/`, mk = btMakes(i), ph = btPhoto(i), D = BAT_DWG[i.dwg];
  const rows = [["Stravik number", i.pn], ["Battery type", T.one], ["Series", i.ser], ["Voltage", "12 V"], ["Capacity", i.ah + " Ah (C20)"], ["Cold cranking amps", i.cca + " A (EN)"],
    ["Case", i.box + (BT_GRP[i.grp] ? ", " + BT_GRP[i.grp] : "")], ["Dimensions (L × W × H)", `${i.l} × ${i.w} × ${i.h} mm`], ["Terminal layout", i.lay], ["Hold-down", i.hd],
    ["SAB number", i.sab.join(" / ")], ["Case drawing", D ? `${i.dwg} (${D[0]})` : ""], ["Origin", "Made in " + btOrigin(i.org)], ["Barcode (EAN-13)", btEan(i)]].filter(r => r[1]);
  const alts = uniq(i.sab.flatMap(s => (btBySab.get(s) || []).filter(x => x !== i).map(x => x.pn))).map(pn => BT.find(x => x.pn === pn)).slice(0, 8);
  const segs = SEG_ORDER.map(sg => ({ sg, apps: i.apps.filter(a => a.sg === sg).sort((a, b) => b.rec - a.rec) })).filter(g => g.apps.length);
  const nApps = i.apps.filter(a => a.rec).length, nAlt = i.apps.length - nApps;
  const title = `Stravik ${i.pn} ${btDesc(i)} | ${i.box} case`.slice(0, 120);
  const desc = `Stravik ${btLc(btDesc(i))}, ${i.ser}, case ${i.box} (${i.l} × ${i.w} × ${i.h} mm).` + (i.sab.length ? ` SAB ${i.sab.join(" / ")}.` : "") + (mk.length ? ` Fits ${list(mk, 4)}.` : "");
  const item = { key: i.pn, no: i.pn, cat: "Batteries", desc: (i.dsc || btDesc(i).replace(" 12V", "") + ", " + i.box + " case") + (i.sab.length ? ", SAB " + i.sab.join(" / ") : ""), link: `/part/${i.pn}/`, kind: "bat" };
  const ss = i.t === "EFB" || i.t === "AGM" || /Start-Stop/.test(i.ser);
  const tabs = [["description", "Description"], ["features", "Features & benefits"], ["specifications", "Technical specifications"], ["vehicles", "Application"], ["warranty", "Warranty"], ["disclaimer", "Disclaimer"]];
  const vehicles = (i.apps.length ? `<p class="pp-note">Matched by SAB size: the battery fits vehicles whose recommended battery size is SAB ${esc(i.sab.join(" / "))}${nAlt ? ", and can be used where it is the alternative size" : ""}. ${nApps} ${nApps === 1 ? "vehicle" : "vehicles"}, ${mk.length} ${mk.length === 1 ? "make" : "makes"}${nAlt ? `, plus ${nAlt} as the alternative size` : ""} (South African applications, SABAT).</p>` +
    segs.map((g, k) => `<details class="segd"${k === 0 ? " open" : ""}><summary class="segh">${esc(g.sg)} <span>${g.apps.filter(a => a.rec).length}${g.apps.some(a => !a.rec) ? ` + ${g.apps.filter(a => !a.rec).length} alternative` : ""}</span></summary><div class="ftable-wrap"><table class="ctable apps"><thead><tr><th>Make</th><th>Model</th><th>Years</th><th>Battery size</th><th>Fit</th></tr></thead><tbody>${g.apps.map(a => `<tr><td>${esc(a.mk)}</td><td>${esc(a.mo)}</td><td class="yr">${esc(a.yr)}</td><td class="mc">${esc(a.sb)}</td><td>${a.rec ? "Recommended" : "Alternative size"}</td></tr>`).join("")}</tbody></table></div></details>`).join("")
    : `<p class="sib">No vehicles in the South African list take SAB ${esc(i.sab.join(" / "))} yet. Send us the vehicle and we'll confirm the fit.</p>`);
  const body = `<div class="pagehead fhead"><div class="wrap">${crumbs([["/#/", "Home"], ["/#/products", "Products"], ["/batteries/", "Batteries"], [`/batteries/catalogue/?type=${T.code}`, T.many], ["", i.pn]])}<h1>${esc(i.pn)}</h1><p>Stravik ${esc(btLc(btDesc(i)))}, ${esc(i.ser)}</p></div></div>
<div class="wrap detail fdetail bdetail"><div class="visual"><span class="tag">${esc(btApp(i))}</span>${ph ? `<img class="bphoto" src="${ph}" alt="Stravik ${esc(btLc(T.one))}, ${esc(i.ser)}">` : `<div class="big">${icon("battery")}</div>`}</div>
<div class="info">
<div class="bchips"><span class="bchip ser" style="--c:${BT_SERCOL[i.ser] || "#15264a"}">${esc(i.ser)}</span><span class="bchip">${esc(BT_TECH[i.t] || T.one)}</span><span class="bchip">12 V</span><span class="bchip">${esc(i.box)} case</span><span class="bchip">Made in ${esc(btOrigin(i.org))}</span>${(i.dsc.match(/(?:^|\s)(R\+\/L\+|R\+|L\+)(?=\s|$)/) || [])[1] ? `<span class="bchip">${esc(i.dsc.match(/(?:^|\s)(R\+\/L\+|R\+|L\+)(?=\s|$)/)[1])}</span>` : ""}</div>
<p class="blede">${esc(BT_SERINFO[i.ser] || i.ser)} ${esc((BT_TYPEINFO[i.t] || "").split(". ")[0])}.</p>
<div class="bstats"><div><b>${esc(i.ah)}</b><span>Ah</span></div><div><b>${esc(i.cca)}</b><span>CCA (EN)</span></div><div><b>${esc(i.box)}</b><span>Case</span></div><div><b>${esc(String(i.lay).split(" ")[0])}</b><span>Layout</span></div></div>
${buyBox(item)}
<div class="actions"><a class="btn gold" href="/warranty/battery/?pn=${encodeURIComponent(i.pn)}">Register warranty</a><a class="btn line" href="#vehicles">Vehicles it fits</a><a class="btn line" href="/#/contact?part=${encodeURIComponent(T.one)}&amp;ref=${encodeURIComponent(i.pn)}">Ask about this battery</a></div>
${/\/mock_/.test(ph) ? `<p class="sib">The picture shows the ${esc(i.ser)} SMF label design; the case size and shape depend on the battery.</p>` : ""}
</div></div>
<section class="ptabs" id="details"><nav class="ptabbar" aria-label="Battery information"><div class="wrap">${tabs.map(([k, t]) => `<a href="#${k}" data-tab="${k}">${esc(t)}</a>`).join("")}</div></nav><div class="wrap">
<div class="ppanel" id="description" data-panel="description"><h2>Description</h2>${i.dsc ? `<p class="bdsc"><b>${esc(i.dsc)}</b></p>` : ""}<p class="gsub">${esc(i.pn)} · ${esc(BT_SERINFO[i.ser] || i.ser)}</p><p>${esc(BT_TYPEINFO[i.t] || "")}</p>
<h3>Capacity and starting power</h3><p>${esc(i.ah)} Ah capacity (20-hour rate) and ${esc(i.cca)} A cold cranking current (EN, at −18 °C). Choose values equal to or higher than the original battery.</p>
<h3>Case and fitting</h3><p>${esc(btCase(i))} Size ${i.l} × ${i.w} × ${i.h} mm.</p><p>${esc(btLayout(i.lay))}</p><p>${esc(btHd(i.hd))}</p>
${ss ? `<p class="bss"><b>Start-stop vehicles:</b> replace like for like (AGM with AGM, EFB with EFB or AGM) and register the new battery with the vehicle's battery management system after fitting.</p>` : ""}
<div class="replace"><b>Before you order</b><span>Check the SAB number, case size, terminal layout and hold-down against the old battery, or send us the vehicle and we'll confirm the fit.</span></div>
<p style="margin-top:18px"><a class="btn line" href="/batteries/catalogue/?tab=guide">Read the battery guide</a></p></div>
<div class="ppanel" id="features" data-panel="features"><h2>Features &amp; benefits</h2><div class="bfeat">${btFeat(i).map(f => `<div><span class="fi">${btIco(f[0])}</span><b>${esc(f[1])}</b><p>${esc(f[2])}</p></div>`).join("")}</div></div>
<div class="ppanel" id="specifications" data-panel="specifications"><h2>Technical specifications</h2><div class="bspec"><dl class="specs">${rows.map(r => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join("")}</dl>
${D ? `<figure class="dwfig"><a href="/assets/img/batteries/dwg/${i.dwg}.jpg" target="_blank" rel="noopener"><img src="/assets/img/batteries/dwg/${i.dwg}-thumb.webp" alt="Case drawing ${esc(i.dwg)}, ${esc(D[0])}" loading="lazy"></a><figcaption>Case drawing ${esc(i.dwg)}, ${esc(D[0])}: ${D[1].join(" × ")} mm. Select to enlarge.</figcaption></figure>` : ""}</div></div>
<div class="ppanel" id="vehicles" data-panel="vehicles"><h2>Application</h2>${vehicles}</div>
<div class="ppanel" id="warranty" data-panel="warranty"><h2>Warranty</h2><div class="bwar"><div><h3>No registration, no warranty</h3><p>The fitter registers this battery on the Stravik platform within 24 hours of fitment, with the tester results and the fitment photos. Scan the QR code on the battery to open the registration with its serial number. Each battery can be registered once, and the registration number is sent to the customer by WhatsApp.</p>
<p>The warranty period is the one printed on the battery label and the box, from the fitment date. South Africa: 24 months free replacement. A replacement battery carries the remaining cover of the original. Full terms: <a href="/warranty/battery/terms/" style="color:#fff">Stravik battery warranty policy</a>.</p><dl><dt>Battery number</dt><dd>${esc(i.pn)}</dd><dt>Battery</dt><dd>${esc(btDesc(i))}</dd>${btEan(i) ? `<dt>Barcode</dt><dd>${btEan(i)}</dd>` : ""}</dl></div><a class="btn gold" href="/warranty/battery/?pn=${encodeURIComponent(i.pn)}">Register this battery</a></div></div>
<div class="ppanel" id="disclaimer" data-panel="disclaimer"><h2>Disclaimer</h2>${BT_DISCLAIMER}</div>
</div></section>
${alts.length ? `<section class="block related"><div class="wrap"><h2>Other Stravik batteries in the same size</h2><p class="pp-note">Batteries with the same SAB number, in other series and origins.</p><div class="fgrid">${alts.map(btCard).join("")}</div></div></section>` : ""}
${cantFind}`;
  write(`part/${i.pn}`, page({ url, title, desc, jsonld: productLd(url, `Stravik ${btDesc(i)} ${i.pn}`, i.pn, T.one, desc, ph || "/assets/og.jpg"), body }));
  urls.push(url);
}

// ================= battery warranty registration (fitment registration, warranty policy V1.1) =================
// /warranty/battery/?s=<serial no.>: opened from the QR code printed with each battery's own serial number (one registration per serial).
// /warranty/battery/?pn=<Stravik no.>: from the warranty block on each battery page. Registration is by serial number only.
// The fitter registers the fitment at the vehicle, within 24 hours (policy 2): seller and invoice, fitter, customer (WhatsApp),
// vehicle from the application list of this battery, the tester results (policy 2.3) and the 5 photos taken live with the camera.
// The form (assets/warranty.js) saves with public.stravik_fitment_register; staff see the registrations in the admin Warranty app.
{ const url = `${SITE}/warranty/battery/`, title = "Battery fitment and warranty registration | Stravik", desc = "Register a Stravik battery fitment for warranty: serial number, seller, vehicle, the tester results at fitment and the fitment photos.";
  const COUNTRIES = ["South Africa", "Namibia", "Botswana", "Lesotho", "Eswatini", "Zimbabwe", "Zambia", "Mozambique", "Malawi", "Angola", "Kenya", "Tanzania", "Uganda", "Rwanda", "Ethiopia", "DR Congo", "Ghana", "Nigeria", "Cameroon", "Senegal", "Côte d'Ivoire", "Morocco", "Algeria", "Tunisia", "Libya", "Egypt", "Mauritania", "United Arab Emirates", "Saudi Arabia", "Oman", "Qatar", "Kuwait", "Bahrain", "Jordan", "Iraq", "Mauritius", "Madagascar", "Réunion", "Seychelles", "Comoros", "Mayotte", "Other"];
  const radios = (name, opts, q, extra) => `<div class="full wtaxi" id="${name}_row"${extra || ""}><span class="wq">${q}</span>${opts.map(o => `<label><input type="radio" name="${name}" value="${o[0]}"> ${o[1]}</label>`).join("")}<div class="err">Choose one.</div></div>`;
  const sel = (id, label, opts, err, hint) => `<div><label for="${id}">${label}</label><select id="${id}" required><option value="">Choose…</option>${opts.map(o => `<option value="${esc(o[0])}">${esc(o[1])}</option>`).join("")}</select><div class="err">${err}</div>${hint ? `<p class="wsub">${hint}</p>` : ""}</div>`;
  const num = (id, label, ph, err, hint) => `<div><label for="${id}">${label}</label><input id="${id}" required type="text" inputmode="decimal" placeholder="${ph}" maxlength="5"><div class="err">${err}</div>${hint ? `<div class="wbat" id="${id}_msg" aria-live="polite">${hint}</div>` : ""}</div>`;
  const photo = (key, label, hint) => `<div class="wph"><label for="w_ph_${key}">${label}</label><input id="w_ph_${key}" type="file" required accept="image/*" capture="environment" data-key="${key}"><div class="err">Take this photo with the camera, at the vehicle.</div><div class="wbat" id="w_ph_${key}_msg" aria-live="polite">${hint}</div></div>`;
  const body = `<div class="pagehead"><div class="wrap">${crumbs([["/#/", "Home"], ["/batteries/", "Batteries"], ["", "Warranty registration"]])}<h1>Battery fitment and warranty registration</h1><p>No registration, no warranty. The fitter registers every Stravik battery here within 24 hours of fitment, at the vehicle, with a phone: the 5 photos are taken live with the camera.</p></div></div>
<style>form.enq [hidden]{display:none!important}.wform{position:relative;isolation:isolate}.wform::before{content:"";position:fixed;inset:0;margin:auto;width:min(72vw,560px);height:min(65vw,500px);background:url(/assets/img/logo-mark.webp) center/contain no-repeat;opacity:.07;filter:grayscale(1);z-index:-1;pointer-events:none}@media (prefers-color-scheme:dark){.wform::before{opacity:.09;filter:grayscale(1) brightness(2.2)}}@media print{.wform::before{display:none}}form.enq .wpair{display:grid;grid-template-columns:1fr 1fr;gap:14px 24px;align-items:start}@media (max-width:700px){form.enq .wpair{grid-template-columns:1fr}}</style>
<section class="block"><div class="wrap wform">
<form class="enq" id="wf" novalidate>
<div class="full wsep" style="margin-top:-14px"><h2>Battery</h2></div>
<div class="full" id="w_snrow"><label for="w_sn">Serial number</label><input id="w_sn" required autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="SVPDH003-2611-7K3M9" maxlength="24"><div class="err">Scan the QR code on the battery, or enter the serial number printed next to it.</div><div class="wbat" id="w_snmsg" aria-live="polite"></div><p class="wsub" id="w_snhelp">Scan the QR code on the battery with the phone camera: it opens this page with the serial number filled in. <button type="button" class="btn line" id="w_scan" hidden style="margin-left:6px;padding:6px 12px">Scan the QR code</button></p></div>
${radios("w_rep", [["no", "No, a new sale"], ["yes", "Yes, it replaces a battery under warranty"]], "Is this battery a warranty replacement?")}
<div class="full" id="w_reprow" hidden><label for="w_repref">Registration number or serial number of the original battery</label><input id="w_repref" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="30" placeholder="SW-261120-AB12 or SVPDH003-2611-7K3M9"><div class="err">Enter the registration number or serial number of the battery it replaces.</div><p class="wsub">The replacement carries only the remaining cover of the original battery, from the original fitment date. Example: 24 months of cover, the original fails at month 8: the replacement is covered for the remaining 16 months.</p></div>
<div class="full wsep"><h2>Sale</h2></div>
<div><label for="w_country">Country of sale</label><select id="w_country" required>${COUNTRIES.map(c => `<option${c === "South Africa" ? " selected" : ""}>${esc(c)}</option>`).join("")}</select><div class="err">Choose the country.</div></div>
<div><label for="w_city">City or town <span class="opt">(optional)</span></label><input id="w_city" autocomplete="address-level2" maxlength="80"></div>
<div><label for="w_seller">Seller (company)</label><input id="w_seller" required maxlength="160"><div class="err">Enter the company that sold the battery.</div></div>
<div><label for="w_idate">Invoice date</label><input id="w_idate" type="date" required><div class="err">Enter the invoice date.</div></div>
<div class="full wpair"><div><label for="w_inv">Invoice number</label><input id="w_inv" required maxlength="60" autocapitalize="characters" spellcheck="false"><div class="err">Enter the invoice number.</div></div>${photo("invoice", "Photo of the sale invoice", "The invoice number and date must be readable.")}</div>
<div class="full wsep"><h2>Fitment</h2></div>
<div><label for="w_fat">Fitment date and time</label><input id="w_fat" type="datetime-local" required><div class="err">Enter the date and time of fitment, within the last 24 hours.</div><p class="wsub">Register within 24 hours of fitment. A battery sold over the counter must be fitted and registered within 30 days of the sale.</p></div>
<div class="full wsep"><h2>Customer</h2></div>
<div><label for="w_name">Customer name</label><input id="w_name" required autocomplete="name" maxlength="120"><div class="err">Enter the customer's name.</div></div>
<div><label for="w_phone">Customer WhatsApp number</label><input id="w_phone" required type="tel" autocomplete="tel" placeholder="With country code, for example +27 82 123 4567" maxlength="60"><div class="err">Enter the WhatsApp number with the country code.</div><p class="wsub">The registration number and the warranty card go to this number.</p></div>
<div><label for="w_email">Email <span class="opt">(optional)</span></label><input id="w_email" type="email" autocomplete="email" maxlength="160"><div class="err">Check the email address, or leave it empty.</div></div>
${radios("w_use", [["private", "Private"], ["taxi", "Taxi, minibus taxi or ride-hailing"], ["commercial", "Commercial (delivery, fleet, trucks, buses, plant)"]], "How is the vehicle used?")}
<p class="full wsub" id="w_usehint" style="margin-top:-8px"></p>
<div class="full wsep"><h2>Vehicle</h2><p class="wsub" id="w_vehhelp">Choose the vehicle from the Stravik application list for this battery. Scan or enter the serial number first.</p></div>
<div><label for="w_make">Make</label><select id="w_make" required disabled><option value="">Choose…</option></select><div class="err">Choose the make.</div></div>
<div><label for="w_model">Model</label><select id="w_model" required disabled><option value="">Choose…</option></select><div class="err">Choose the model.</div></div>
<div><label for="w_year">Year</label><select id="w_year" required disabled><option value="">Choose…</option></select><div class="err">Choose the year.</div></div>
<div><label for="w_odo">Odometer reading</label><input id="w_odo" required type="text" inputmode="numeric" maxlength="9"><div class="err">Enter the odometer reading.</div></div>
${radios("w_odou", [["km", "Kilometres"], ["hours", "Engine hours"]], "Odometer unit")}
<div class="full wbat" id="w_appmsg" aria-live="polite" hidden></div>
<div class="full wpair"><div><div><label for="w_reg">Registration number</label><input id="w_reg" maxlength="30" autocapitalize="characters" spellcheck="false"><div class="err">Enter the registration number or the VIN.</div></div><div style="margin-top:14px"><label for="w_vin">VIN <span class="opt">(if no registration number)</span></label><input id="w_vin" maxlength="40" autocapitalize="characters" spellcheck="false"><div class="err">Enter the registration number or the VIN.</div></div></div>${photo("plate_vin", "Photo of the registration plate or VIN", "The number must be readable.")}</div>
<div class="full wsep"><h2>Fitment test</h2><p class="wsub">Test after fitting the battery, engine warm and loads off, with a battery and system tester with EFB, AGM and start-stop modes, used to the tester maker's procedure. A voltmeter is accepted only on vehicles without start-stop or smart charging. Photograph each reading on the tester or voltmeter screen. Outside any limit: do not fit.</p></div>
${radios("w_tt", [["tester", "Battery and system tester (EFB, AGM and start-stop modes)"], ["voltmeter", "Voltmeter (no start-stop, no smart charging)"]], "Test equipment")}
<div class="full wpair">${num("w_ocv", "Battery voltage before fitting (V)", "for example 12.7", "Enter the voltage.", "Open circuit, before fitting: 12.5 V or more.")}${photo("ocv_reading", "Photo of this reading", "The tester or voltmeter screen showing the voltage.")}</div>
<div class="full wpair">${num("w_crank", "Lowest voltage while cranking (V)", "for example 10.4", "Enter the voltage.", "Pass: 9.6 V or above.")}${photo("crank_reading", "Photo of this reading", "The tester screen showing the cranking voltage.")}</div>
<div class="full wpair">${num("w_volt", "Charging voltage (V)", "for example 14.2", "Enter the voltage.", "Conventional alternator: 13.8 to 14.7 V. Smart charging or start-stop: lower at idle is normal when the tester shows Normal. Above 14.8 V: do not fit.")}${photo("charging_reading", "Photo of this reading", "The tester or voltmeter screen showing the charging voltage and result.")}</div>
${radios("w_bms", [["done", "Done"], ["not_required", "Not required for this vehicle"], ["not_done", "Required, not done"]], "Battery registered to the vehicle's battery management system")}
<div class="full wack" id="w_testrow"><div class="wwarn" id="w_testmsg" aria-live="polite">Enter the tester results.</div></div>
<div class="full wsep"><h2>Fitment photos</h2><p class="wsub">Take every photo on this form live with the phone camera, at this fitment. The date and time are recorded on each photo; the location is not. Only Stravik staff see the photos.</p></div>
${photo("tester_connected", "Tester connected to the battery in the vehicle", "Show the Stravik label.")}
${photo("battery_fitted", "Battery fitted, with the hold-down clamp", "The clamp must be in place.")}
<div class="full wok"><label><input type="checkbox" id="w_ok" required> <span>I fitted this battery and confirm that the vehicle passed the fitment test, that the details and photos are true, and that the customer receives the Stravik warranty card. I have read the <a href="/warranty/battery/terms/" target="_blank" rel="noopener">Stravik battery warranty policy</a>, and agree that Stravik keeps these details to handle the warranty of this battery.</span></label><div class="err">Tick the box to confirm.</div></div>
<input type="text" id="w_bot" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px">
<div class="full" style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><button class="btn gold" type="submit">Register fitment</button></div>
<div class="full ready" role="status" aria-live="polite"></div>
</form></div></section>`;
  write("warranty/battery", page({ url, title, desc, type: "website", scripts: ["warranty.js"], jsonld: { "@context": "https://schema.org", "@type": "WebPage", name: "Battery fitment and warranty registration", url, description: desc }, body }));
  urls.push(url);
}
// /warranty/battery/terms/: the Stravik battery warranty terms (text in tools/warranty-terms.html, from the warranty policy Faaz supplied)
{ const url = `${SITE}/warranty/battery/terms/`, title = "Battery warranty policy | Stravik", desc = "Stravik battery warranty policy V1.1 for Africa, the Middle East and the Indian Ocean Islands: fitment registration, warranty periods, what is covered and how to claim.";
  const terms = fs.readFileSync(path.join(__dirname, "warranty-terms.html"), "utf8");
  const body = `<div class="pagehead"><div class="wrap">${crumbs([["/#/", "Home"], ["/batteries/", "Batteries"], ["/warranty/battery/", "Warranty registration"], ["", "Warranty terms"]])}<h1>Battery warranty policy</h1><p>Stravik batteries, Africa, Middle East and Indian Ocean Islands. Version 1.1, 2026.</p></div></div>
<section class="block"><div class="wrap wterms">${terms}<p class="wterms-cta"><a class="btn gold" href="/warranty/battery/">Register a fitment</a></p></div></section>`;
  write("warranty/battery/terms", page({ url, title, desc, type: "website", jsonld: { "@context": "https://schema.org", "@type": "WebPage", name: "Stravik battery warranty terms", url, description: desc }, body }));
  urls.push(url);
}

// ================= batteries: landing page and e-catalogue =================
// /batteries/            landing page: choose by application (car or commercial vehicle), by range, or open the full catalogue
// /batteries/catalogue/  the layout of the Stravik Battery e-Catalogue 2026 (assets/ecat.js draws it from batteries.json; styles in assets/ecat.css)
{ const url = `${SITE}/batteries/catalogue/`, title = "Stravik battery e-catalogue 2026 | All batteries", desc = `All ${BT.length} Stravik SMF, EFB, AGM and heavy duty batteries: search by part number, SAB number, case, capacity or vehicle, with the battery guide, technical drawings and label artwork.`;
  // the light DOM keeps a plain list of the batteries for search engines and for visitors without JavaScript
  const body = `<div id="ecat" data-css="${V["ecat.css"]}"><noscript><div class="wrap" style="padding:30px 0"><h1>Stravik batteries</h1><ul>${BT.map(i => `<li><a href="/part/${esc(i.pn)}/">${esc(i.pn)}</a> ${esc(btDesc(i))}, ${esc(i.box)} case</li>`).join("")}</ul></div></noscript></div>`;
  write("batteries/catalogue", page({ url, title, desc, type: "website", scripts: ["ecat.js"], jsonld: { "@context": "https://schema.org", "@type": "CollectionPage", name: "Stravik battery e-catalogue", url, description: desc }, body }));
  urls.push(url);
}
// priced-only customers: index of the range + script that redraws the landing page with the batteries on their price list
const btPricedOnly = RANGES => {
  const idx = { b: BT.map(i => [i.pn, i.t, i.ser, btApp(i), btPhoto(i), BT_TECH[i.t] || (BTT[i.t] || {}).one || "Battery", i.ah, i.cca, i.box, BT_SERCOL[i.ser] || "#15264a"]),
    r: RANGES.map(r => [r.k, r.n, r.q]), many: Object.fromEntries(Object.values(BTT).map(t => [t.code, t.many])), ic: icon("battery") };
  return '<script type="application/json" id="btidx">' + JSON.stringify(idx).replace(/</g, "\\u003c") + '</script>\n<script>' + BT_PO_JS + '</script>\n';
};
const BT_PO_JS = `(function(){var X=JSON.parse(document.getElementById("btidx").textContent),CAT="/batteries/catalogue/",ORD={SMF:0,EFB:1,AGM:2,HDB:3,MAR:4},orig=null;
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
document.addEventListener("stravik-prices",apply);})();`;
{ const url = `${SITE}/batteries/`, title = "Stravik batteries | Car and commercial vehicle batteries", desc = `Stravik SMF, EFB, AGM and heavy duty starter batteries for cars, SUVs, bakkies, trucks, buses and tractors, in Platinum, Gold and Silver series. ${BT.length} batteries with SAB numbers and vehicle applications.`;
  const CAT = "/batteries/catalogue/";
  const car = BT.filter(i => i.t !== "HDB" && i.t !== "MAR"), cv = BT.filter(i => i.t === "HDB");
  const TORD = { SMF: 0, EFB: 1, AGM: 2, HDB: 3, MAR: 4 };
  const card = i => { const ph = btPhoto(i), T = BTT[i.t] || { one: "Battery" };
    return `<a class="brc" href="/part/${esc(i.pn)}/" style="--c:${BT_SERCOL[i.ser] || "#15264a"}"><span class="brk">${esc(btApp(i))}</span><span class="brp">${ph ? `<img src="${ph}" alt="" loading="lazy">` : `<span class="ic">${icon("battery")}</span>`}</span><b class="brn">${esc(i.pn)}</b><span class="brs">${esc(i.ser)}</span><span class="brt">${esc(BT_TECH[i.t] || T.one)} · 12 Volt</span><span class="brv">${esc(i.ah)} Ah · ${esc(i.cca)} A · ${esc(i.box)}</span><span class="brb">View battery</span></a>`; };
  const RANGES = [["platinum", "Platinum Series", i => i.ser === "Platinum Series", "?series=" + encodeURIComponent("Platinum Series")], ["gold", "Gold Series", i => i.ser === "Gold Series", "?series=" + encodeURIComponent("Gold Series")],
    ["silver", "Silver Series", i => i.ser === "Silver Series", "?series=" + encodeURIComponent("Silver Series")], ["efb", "EFB Start-Stop", i => i.t === "EFB", "?type=EFB"], ["agm", "AGM Start-Stop", i => i.t === "AGM", "?type=AGM"], ["marine", "Marine", i => i.t === "MAR", "?type=MAR"]]
    .map(([k, n, f, q]) => { const l = BT.filter(f).sort((a, b) => TORD[a.t] - TORD[b.t] || a.ah - b.ah || a.pn.localeCompare(b.pn)); return { k, n, l, q, techs: uniq(l.map(i => BT_TECH[i.t])) }; }).filter(r => r.l.length);
  const makes = uniq(BT.flatMap(i => i.apps.map(a => a.mk))).sort((a, b) => a.localeCompare(b));
  const app = (ic, h, sub, list, q) => `<div class="bapp" data-app="${ic}"><span class="bai">${btIco(ic)}</span><h2>${h}</h2><p>${sub}</p><p class="ban">${list.length} batteries · ${esc(uniq(list.map(i => (BTT[i.t] || {}).many || "")).join(", "))}</p><a class="btn gold" href="${CAT}${q}">Explore batteries</a></div>`;
  const body = `<script>(function(){var s=location.search,h=location.hash;if(/[?&](type|q|tab|pn|series|box|make|dwg|app)=/.test(s)||/^#SV[A-Z0-9]{6}$/i.test(h))location.replace("/batteries/catalogue/"+s+h);})();</script>
<section class="bhero"><div class="wrap bhero-in"><div class="bht">${crumbs([["/#/", "Home"], ["/#/products", "Products"], ["", "Batteries"]])}
<h1>Starting power for every vehicle</h1><p class="bhl">SMF, EFB, AGM and heavy duty starter batteries for cars, SUVs, bakkies, trucks, buses and tractors, in the Platinum, Gold and Silver series.</p>
<div class="bapps">${app("car", "Car batteries", "Passenger cars · SUVs · Bakkies", car, "?app=car")}${app("truck", "Commercial vehicle batteries", "Trucks · Buses · Tractors · Fork lifts", cv, "?app=cv")}</div></div>
<div class="bhimg bhphoto" aria-hidden="true"><img src="/assets/img/batteries/photo.webp" alt="" width="3840" height="2143"></div></div></section>
<section class="bfind"><div class="wrap bfind-in">
<form action="${CAT}" method="get" role="search"><label for="bq">Search the catalogue</label><div class="field"><input id="bq" name="q" type="search" autocomplete="off" placeholder="Stravik or SAB no., case, Ah or vehicle (e.g. 646, L3, Corolla)"><button type="submit" class="btn gold">Search</button></div></form>
<form action="${CAT}" method="get"><input type="hidden" name="tab" value="vehicles"><label for="bmk">Find by vehicle make</label><div class="field"><select id="bmk" name="make"><option value="">Select make</option>${makes.map(m => `<option>${esc(m)}</option>`).join("")}</select><button type="submit" class="btn ink">Show batteries</button></div></form>
</div></section>
<section class="ptabs brange" id="ranges"><div class="wrap brtop"><h2 class="bsh">Stravik battery ranges</h2><a class="btn line" href="${CAT}">View the full catalogue</a></div><nav class="ptabbar" aria-label="Battery ranges"><div class="wrap">${RANGES.map(r => `<a href="#${r.k}" data-tab="${r.k}">${esc(r.n)}</a>`).join("")}</div></nav><div class="wrap">
${RANGES.map(r => `<div class="ppanel" id="${r.k}" data-panel="${r.k}"><div class="brh"><div><h2><span style="color:${BT_SERCOL[r.n] || BT_SERCOL[r.l[0].ser] || "#15264a"}">${esc(r.n)}</span> batteries</h2><p>${esc(r.techs.join(" · "))} · 12 volts · ${r.l.length} batteries</p></div><a class="btn line" href="${CAT}${r.q}">View all ${r.l.length}</a></div>
<div class="brgrid">${r.l.slice(0, 10).map(card).join("")}</div>${r.l.length > 10 ? `<p class="brmore"><a class="btn line" href="${CAT}${r.q}">View all ${r.l.length} ${esc(r.n)} batteries in the catalogue</a></p>` : ""}</div>`).join("")}
</div></section>
<section class="block paper"><div class="wrap"><h2 class="bsh">Battery technologies</h2><div class="btech">${[["SMF", "Sealed maintenance free", "Conventional cars, SUVs and light commercial vehicles without start-stop."], ["EFB", "Enhanced flooded battery", "Entry-level start-stop, heavy electrical loads and short trips."], ["AGM", "Absorbent glass mat", "Advanced start-stop with brake energy recovery, and vehicles fitted with AGM at the factory."], ["HDB", "Heavy duty", "Trucks, buses, tractors, construction and agricultural equipment."], ["MAR", "Marine", "Dual-purpose batteries for boats: engine starting and onboard power."]]
    .map(([c, h, t]) => `<a class="btc ${c.toLowerCase()}" data-t="${c}" href="${CAT}?type=${c}"><span>${c === "HDB" ? "HD" : c}</span><b>${h}</b><p>${t}</p><em>${BT.filter(i => i.t === c).length} batteries ›</em></a>`).join("")}</div>
<p style="margin-top:20px"><a class="btn line" href="${CAT}?tab=guide">Read the battery guide</a></p></div></section>
${btPricedOnly(RANGES)}`;
  write("batteries", page({ url, title, desc, type: "website", jsonld: { "@context": "https://schema.org", "@type": "CollectionPage", name: "Stravik batteries", url, description: desc }, body }));
  urls.push(url);
}

// ================= gas springs =================
const GSR = JSON.parse(rd("gas-springs.json"));
const { GS_TYPES, GS_SPRING } = ctx;
const GST = {}; GS_TYPES.forEach(t => GST[t[0]] = { code: t[0], one: t[1], many: t[2], slug: t[3] });
const GS = GSR.parts.map(p => ({ pn: p[0], t: p[1], len: p[2], stroke: p[3], force: p[4], rod: p[5] || "", body: p[6] || "", pos: p[7] || "", oe: p[8] || [], xr: p[9] || [],
  apps: (p[10] || []).map(a => ({ mk: GSR.makes[a[0]], mo: a[1] || "", yr: a[2] || "", pos: a[3] || "", ds: a[4] || "" })) }));
{ const used = new Set(SS.map(i => i.pn).concat(SA.map(i => i.pn), BR.map(i => i.pn), BT.map(i => i.pn))); const clash = GS.filter(i => used.has(i.pn)).map(i => i.pn); if (clash.length) throw new Error("Gas spring numbers also used in another catalogue: " + clash.slice(0, 5).join(", ")); }
const gsDesc = i => (GST[i.t] ? GST[i.t].one : "Gas spring") + (i.len ? ", " + i.len + " mm" : "") + (i.force ? ", " + i.force + " N" : "");
const gsMakes = i => uniq(i.apps.map(a => a.mk));
const gsByVeh = new Map();
GS.forEach(i => uniq(i.apps.map(a => a.mk + "|" + a.mo)).forEach(k => { if (!gsByVeh.has(k)) gsByVeh.set(k, []); gsByVeh.get(k).push(i); }));
function gsRelated(i) {
  const score = new Map();
  uniq(i.apps.map(a => a.mk + "|" + a.mo)).forEach(k => (gsByVeh.get(k) || []).forEach(x => { if (x !== i) score.set(x, (score.get(x) || 0) + 1); }));
  return [...score.entries()].sort((a, b) => b[1] - a[1] || a[0].pn.localeCompare(b[0].pn)).map(e => e[0]).slice(0, 8);
}
const gsArt = (x, w, h, id) => `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMinYMid meet" aria-hidden="true">${GS_SPRING({ len: x.len, stroke: x.stroke, rod: x.rod, body: x.body, scale: w / 1000, tk: 3.6, cy: h / 2, id }).svg}</svg>`;
const gsCard = x => { const T = GST[x.t] || { one: "Gas spring" }, mk = gsMakes(x);
  return `<div class="fcell"><a class="fcard bcard" href="/part/${esc(x.pn)}/"><span class="gsart">${gsArt(x, 300, 46, "r" + x.pn)}</span><span class="pn">${esc(x.pn)}</span><span class="ty">${esc(T.one)}${x.pos ? ", " + esc(x.pos.toLowerCase()) : ""}</span><span class="veh"><b>${esc(x.len || "–")} mm · ${esc(x.stroke || "–")} mm stroke${x.force ? " · " + esc(x.force) + " N" : ""}</b></span><span class="veh"><b>Fits</b> ${esc(list(mk, 2))}</span></a></div>`; };
for (const i of GS) {
  const T = GST[i.t] || { one: "Gas spring", many: "Gas springs", slug: "" };
  const url = `${SITE}/part/${i.pn}/`, mk = gsMakes(i);
  const rows = [["Stravik number", i.pn], ["Type", T.one], ["Position", i.pos], ["A · Extended length", i.len ? i.len + " mm" : ""], ["B · Stroke", i.stroke ? i.stroke + " mm" : ""], ["Force", i.force ? i.force + " N" : ""], ["Rod Ø", i.rod ? i.rod + " mm" : ""], ["Body Ø", i.body ? i.body + " mm" : ""]].filter(r => r[1]);
  const byMk = uniq(i.apps.map(a => a.mk)).map(m => ({ m, apps: i.apps.filter(a => a.mk === m) }));
  const fig = GS_SPRING({ len: i.len, stroke: i.stroke, rod: i.rod, body: i.body, scale: Math.min(1.1, 600 / ((i.len || 400) + 60)), cy: 60, pad: 24, dims: true, id: "p" + i.pn });
  const title = `Stravik ${i.pn} ${gsDesc(i)}${mk.length ? " | " + list(mk.slice(0, 2), 2) : ""}`.slice(0, 120);
  const desc = `Stravik ${lc1(gsDesc(i))} ${i.pn}.` + (i.stroke ? ` Stroke ${i.stroke} mm.` : "") + (i.oe.length ? ` Replaces OE ${list(i.oe, 3)}.` : "") + (mk.length ? ` Fits ${list(mk, 3)}.` : "");
  const item = { key: i.pn, no: i.pn, cat: "Gas Springs", desc: gsDesc(i), link: `/part/${i.pn}/`, kind: "gs" };
  const rel = gsRelated(i);
  const body = `<div class="pagehead fhead"><div class="wrap">${crumbs([["/#/", "Home"], ["/#/products", "Products"], ["/#/products/gas-springs", "Gas springs"], [`/#/gas-springs/${T.slug}`, T.many], ["", i.pn]])}<h1>${esc(i.pn)}</h1><p>Stravik ${esc(lc1(gsDesc(i)))}</p></div></div>
<div class="wrap detail fdetail"><div class="visual"><span class="tag">${esc(T.one)}</span><div class="gsfig"><svg viewBox="0 0 ${fig.w} ${fig.h + 8}" role="img" aria-label="Gas spring ${esc(i.pn)}: length ${esc(i.len)} mm, stroke ${esc(i.stroke)} mm">${fig.svg}</svg></div></div>
<div class="info"><div class="type">Stravik gas spring</div>
<dl class="specs">${rows.map(r => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join("")}</dl>
${i.oe.length ? `<h2 class="nums-h">OE numbers</h2><div class="chips">${i.oe.map(n => `<span>${esc(n)}</span>`).join("")}</div>` : ""}
${i.xr.length ? `<h2 class="nums-h">Cross-reference numbers</h2><div class="chips">${i.xr.map(n => `<span>${esc(n)}</span>`).join("")}</div>` : ""}
<div class="replace"><b>Before you order</b><span>Check the extended length, stroke and force against the old gas spring, and the position on the vehicle. Replace gas springs in pairs.</span></div>
${buyBox(item)}
<div class="actions"><a class="btn line" href="/#/contact?part=${encodeURIComponent("Gas spring")}&amp;ref=${encodeURIComponent(i.pn)}">Ask about this part</a><a class="btn line" href="/#/gas-springs/${T.slug}">More ${esc(T.many.toLowerCase())}</a></div>
</div></div>
<section class="block paper"><div class="wrap"><h2 class="apph">Vehicles it fits<span>${i.apps.length} ${i.apps.length === 1 ? "application" : "applications"}, ${byMk.length} ${byMk.length === 1 ? "make" : "makes"}</span></h2>
${i.apps.length ? `<div class="ftable-wrap"><table class="ctable apps"><thead><tr><th>Model</th><th>Years</th><th>Position</th></tr></thead><tbody>${byMk.map(g => `<tr class="catrow"><td colspan="3">${esc(g.m)}</td></tr>` + g.apps.map(a => `<tr><td>${esc(ssCase(a.mo))}</td><td class="yr">${esc(a.yr)}</td><td>${esc(a.pos)}${a.ds ? " · " + esc(a.ds) : ""}</td></tr>`).join("")).join("")}</tbody></table></div>` : `<p class="sib">Vehicle details to follow. Send us your OE number and we'll confirm the match.</p>`}
</div></section>
${rel.length ? `<section class="block related"><div class="wrap"><h2>Other gas springs for the same vehicles</h2><p class="pp-note">Stravik gas springs for the boot, bonnet and rear window of the vehicles above.</p><div class="fgrid">${rel.map(gsCard).join("")}</div></div></section>` : ""}
${cantFind}`;
  write(`part/${i.pn}`, page({ url, title, desc, jsonld: productLd(url, `Stravik ${gsDesc(i)} ${i.pn}`, i.pn, T.one, desc, "/assets/og.jpg"), body }));
  urls.push(url);
}

// ================= filters =================
const F = JSON.parse(rd("filters.json"));
const FT = {}; F.types.forEach(t => FT[t[0]] = { code: t[0], slug: t[1], name: t[2], one: t[3] });
// the final filter descriptions already start with the type ("Oil filter, spin-on – H 72 × OD 66 mm"); older ones get the type in front
// the catalogue family of a filter (/filters/?fam=): O oil, A air, H cabin, D diesel, G petrol, F all fuel, R coolant, J kits
const FFAM = i => { const c = i.c || ""; return c ? ({ OR: "O", OE: "O", AP: "A", AC: "A", H: "H", HC: "H", R: "R", J: "J" }[c] || c[0]) : ({ OFL: "O", AFL: "A", CFL: "H", FFL: "F", FKT: "J", CLF: "R" }[i.t] || ""); };
const fdesc = i => { const s = i.d || ""; return /filter/i.test(s.slice(0, 40)) ? s : FT[i.t].one + (s ? ", " + s.charAt(0).toLowerCase() + s.slice(1) : ""); };
const models = i => uniq(String(i.mo || "").split(/[;,/]/).map(s => s.trim().toLowerCase()));
function fRelated(i) {
  const mo = models(i), mk = (i.mk || []).map(s => s.toLowerCase());
  const cand = F.items.filter(x => x !== i && (x.mk || []).some(m => mk.includes(m.toLowerCase())));
  const sc = x => (x.t !== i.t ? 2 : 0) + models(x).filter(m => mo.includes(m)).length * 3;
  return cand.map(x => [x, sc(x)]).filter(e => e[1] >= 3).sort((a, b) => b[1] - a[1] || a[0].pn.localeCompare(b[0].pn)).slice(0, 8).map(e => e[0]);
}
const fCard = x => `<div class="fcell"><a class="fcard" href="/filter/${esc(x.pn)}/"><span class="ic">${icon(FICON[x.t])}</span><span class="pn">${esc(x.pn)}</span><span class="ty">${esc(fdesc(x))}</span><span class="veh"><b>Fits</b> ${esc([(x.mk || []).join(", "), x.mo, x.y].filter(Boolean).join(" · "))}</span></a></div>`;
// /filters/  the Stravik filter catalogue (assets/fcat.js draws it from filters.json; styles in assets/fcat.css)
{ const url = `${SITE}/filters/`, title = "Stravik filter catalogue | Oil, air, cabin and fuel filters", desc = `All ${F.items.length} Stravik oil, air, cabin, fuel and coolant filters and filter kits: search by Stravik, OE or cross-reference number (GUD, MANN, MAHLE, FRAM), model or engine, or find the filters for a vehicle.`;
  // the light DOM keeps a plain list of the filters for search engines and for visitors without JavaScript
  const body = `<div id="fcat" data-css="${V["fcat.css"]}"><noscript><div class="wrap" style="padding:30px 0"><h1>Stravik filters</h1><ul>${F.items.map(i => `<li><a href="/filter/${esc(i.pn)}/">${esc(i.pn)}</a> ${esc(fdesc(i))}</li>`).join("")}</ul></div></noscript></div>`;
  write("filters", page({ url, title, desc, type: "website", scripts: ["fcat.js"], jsonld: { "@context": "https://schema.org", "@type": "CollectionPage", name: "Stravik filter catalogue", url, description: desc }, body }));
  urls.push(url);
}
for (const i of F.items) {
  const T = FT[i.t], url = `${SITE}/filter/${i.pn}/`;
  const rows = [["Stravik number", i.pn], ["Filter type", T.one], ["Description", i.d], ["Vehicle make", (i.mk || []).join(", ")], ["Models", i.mo], ["Years", i.y], ["Engine", i.e], ["Dimensions (mm)", i.s]].filter(r => r[1]);
  const veh = [(i.mk || []).join(", "), i.mo].filter(Boolean).join(" ");
  const title = `Stravik ${i.pn} ${T.one}${veh ? " | " + veh : ""}`.slice(0, 110);
  const desc = `Stravik ${lc1(fdesc(i))} ${i.pn}.` + ((i.n || []).length ? ` OE and cross-references ${list(i.n, 3)}.` : "") + (veh ? ` Fits ${veh}${i.y ? " " + i.y : ""}.` : "");
  const item = { key: i.pn, no: i.pn, cat: "Filters", desc: fdesc(i), link: `/filter/${i.pn}/`, kind: "filter" };
  const rel = fRelated(i);
  const body = `<div class="pagehead fhead"><div class="wrap">${crumbs([["/#/", "Home"], ["/#/products", "Products"], ["/filters/", "Filtration"], [`/filters/?fam=${FFAM(i)}`, T.name], ["", i.pn]])}<h1>${esc(i.pn)}</h1><p>Stravik ${esc(lc1(fdesc(i)))}</p></div></div>
<div class="wrap detail fdetail"><div class="visual"><span class="tag">${esc(T.one)}</span><div class="big">${icon(FICON[i.t])}</div></div>
<div class="info"><div class="type">Stravik ${esc(T.one.toLowerCase())}</div>
<dl class="specs">${rows.map(r => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join("")}</dl>
${(i.n || []).length ? `<h2 class="nums-h">OE and cross-reference numbers</h2><div class="chips">${i.n.map(n => `<span>${esc(n)}</span>`).join("")}</div>` : ""}
<div class="replace"><b>Before you order</b><span>Match the OE number on the old filter or in the service book. Send us the vehicle details if you're not sure.</span></div>
${buyBox(item)}
<div class="actions"><a class="btn line" href="/#/contact?part=${encodeURIComponent(T.name)}&amp;ref=${encodeURIComponent(i.pn)}">Ask about this filter</a><a class="btn line" href="/filters/?fam=${FFAM(i)}">More ${esc(T.name.toLowerCase())}</a></div>
</div></div>
${rel.length ? `<section class="block paper related"><div class="wrap"><h2>Other Stravik filters for the same vehicles</h2><p class="pp-note">Matching air, oil, fuel and cabin filters, so you can supply the full service.</p><div class="fgrid">${rel.map(fCard).join("")}</div></div></section>` : ""}
${cantFind}`;
  write(`filter/${i.pn}`, page({ url, title, desc, jsonld: productLd(url, `Stravik ${fdesc(i)} ${i.pn}`, i.pn, T.one, desc, "/assets/og.jpg"), body }));
  urls.push(url);
}

// ================= standard catalogue ranges (assets/stdcat.js) =================
// the range configs and the data preparation come from the site's own script, so the pages match the catalogue
const sctx = { window: {}, document: { addEventListener() {} } }; vm.createContext(sctx);
vm.runInContext(rd("assets/stdcat.js"), sctx);
const STD = sctx.window.StdCat;
const stdCounts = [];
{ const used = new Set(SS.map(i => i.pn).concat(SA.map(i => i.pn), BR.map(i => i.pn), BT.map(i => i.pn), GS.map(i => i.pn)));
  for (const [id, c] of Object.entries(STD.cats)) {
    const file = c.data.replace(/^\//, "");
    if (!fs.existsSync(path.join(ROOT, file))) continue;
    const d = JSON.parse(rd(file)); c.id = id;
    d.photos = STD.photoMap(c.img && fs.existsSync(path.join(ROOT, c.img, "index.json")) ? JSON.parse(rd(path.join(c.img, "index.json"))) : []);
    STD.prep(d, c);
    const clash = d.items.filter(i => used.has(i.pn)).map(i => i.pn);
    if (clash.length) throw new Error(c.title + " numbers also used in another catalogue: " + clash.slice(0, 5).join(", "));
    d.items.forEach(i => used.add(i.pn));
    const byVeh = new Map();
    d.items.forEach(i => uniq(i.apps.filter(a => !a.any).map(a => a.mk + "|" + a.mo)).forEach(k => { if (!byVeh.has(k)) byVeh.set(k, []); byVeh.get(k).push(i); }));
    const related = i => { const score = new Map();
      uniq(i.apps.filter(a => !a.any).map(a => a.mk + "|" + a.mo)).forEach(k => (byVeh.get(k) || []).forEach(x => { if (x !== i) score.set(x, (score.get(x) || 0) + 1); }));
      return [...score.entries()].sort((a, b) => b[1] - a[1] || a[0].pn.localeCompare(b[0].pn)).map(e => e[0]).slice(0, 8); };
    const t1 = i => STD.title1(i, c), lt = s => (c.keepCase ? s : lc1(s)), sl = i => (c.specLine ? c.specLine(i.s) : "");
    const fits = i => i.mks.length ? list(i.mks, 3) : "";
    const card = x => `<div class="fcell"><a class="fcard" href="/part/${esc(x.pn)}/"><span class="ic">${x.ph ? `<img src="${esc(x.ph)}" alt="" loading="lazy" style="max-height:100%;max-width:100%">` : icon(c.icon)}</span><span class="pn">${esc(x.pn)}</span><span class="ty">${esc(t1(x))}</span>${sl(x) ? `<span class="veh">${esc(sl(x))}</span>` : ""}${x.mks.length ? `<span class="veh"><b>Fits</b> ${esc(fits(x))}</span>` : ""}</a></div>`;
    for (const i of d.items) {
      const url = `${SITE}/part/${i.pn}/`, name = t1(i);
      const okv = v => v && v !== "Not specified";
      const specs = STD.specRows(i, c), cs = STD.conds(i);
      const rows = [["Stravik number", i.pn], ["Part", name]].concat(i.k ? [["Condition", STD.condText(i)]] : [], specs, [["Model years", i.yrs]]).filter(r => r[1]);
      const ex = i.apps.filter(a => !a.any), only = uniq(i.apps.filter(a => a.any).map(a => a.mk)).sort();
      const rich = ex.some(a => a.ver || a.ec || a.code), kw = ex.some(a => a.kw);
      const byMk = uniq(ex.map(a => a.mk)).sort((a, b) => a.localeCompare(b)).map(m => ({ m, apps: ex.filter(a => a.mk === m).sort((a, b) => a.mo.localeCompare(b.mo) || a.y0 - b.y0) }));
      const ncol = rich ? 4 + (kw ? 1 : 0) : 2;
      const appRow = a => rich
        ? `<tr><td>${esc(a.mo)}${a.code ? ` <span class="mc">${esc(a.code)}</span>` : ""}</td><td>${esc(a.ver || a.eng || "")}${a.body ? `, ${esc(a.body)}` : ""}</td><td class="mc">${esc(a.ec || "")}</td>${kw ? `<td>${esc(a.kw || "")}</td>` : ""}<td class="yr">${esc(a.yl)}</td></tr>`
        : `<tr><td>${esc(a.mo)}${a.eng ? " " + esc(a.eng) : ""}</td><td class="yr">${esc(a.yl)}</td></tr>`;
      const head = rich ? `<th>Model</th><th>Version</th><th>Engine</th>${kw ? "<th>kW</th>" : ""}<th>Years</th>` : `<th>Model and engine</th><th>Years</th>`;
      const mks = uniq(i.apps.map(a => a.mk)), vh = uniq(ex.map(a => a.mo));
      const title = `Stravik ${i.pn} ${name}${mks.length ? " | " + list(mks.slice(0, 2), 2) : ""}`.slice(0, 120);
      const desc = `Stravik ${lt(name)} ${i.pn}.` + (sl(i) ? ` ${sl(i).charAt(0).toUpperCase() + sl(i).slice(1)}.` : "") + (i.oe.length ? ` Replaces OE ${list(i.oe, 3)}.` : "") + (mks.length ? ` Fits ${list(mks, 3)}${vh.length ? ": " + list(vh, 3) : ""}.` : "");
      const rel = related(i);
      const body = `<div class="pagehead fhead"><div class="wrap">${crumbs([["/#/", "Home"], ["/#/products", "Products"], [`/#/${id}`, c.title], ["", i.pn]])}<h1>${esc(i.pn)}${i.k ? STD.condTags(i) : ""}</h1><p>Stravik ${esc(lt(name))}${i.k ? " · " + (i.k === "NR" ? "new and remanufactured" : i.k === "R" ? "remanufactured" : "new") : ""}</p></div></div>
<div class="wrap detail fdetail"><div class="visual"><span class="tag">${esc(c.title)}</span>${i.ph ? `<img class="bphoto stdph" src="${esc(i.ph)}" alt="${esc(name)}">` : `<div class="big">${icon(c.icon)}</div>`}</div>
<div class="info"><div class="type">Stravik ${esc(lt(name))}</div>
<dl class="specs">${rows.map(r => `<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join("")}</dl>
${i.oe.length ? `<h2 class="nums-h">OE numbers</h2><div class="chips">${i.oe.map(n => `<span>${esc(n)}</span>`).join("")}</div>` : ""}
${i.xr.length ? `<h2 class="nums-h">Cross-reference numbers</h2><div class="chips">${i.xr.map(n => `<span>${esc(n)}</span>`).join("")}</div>` : ""}
<div class="replace"><b>Before you order</b><span>${c.vehicles === false ? "Check the specification against the old part, or send us the OE number and we'll confirm the match." : "Check the vehicle, engine and years below against the original part, or send us the OE number and we'll confirm the fit."}</span></div>
${buyBox(i.k === "NR" ? cs.map(k => [k === "R" ? "reman" : "new", STD.cartItem(i, c, k)]) : STD.cartItem(i, c))}
<div class="actions"><a class="btn line" href="/#/contact?part=${encodeURIComponent(c.one)}&amp;ref=${encodeURIComponent(i.pn)}">Ask about this part</a><a class="btn line" href="/#/${id}">More ${esc(c.many)}</a></div>
</div></div>
${c.vehicles === false ? "" : `<section class="block paper"><div class="wrap"><h2 class="apph">Vehicles it fits<span>${ex.length} ${ex.length === 1 ? "application" : "applications"}, ${mks.length} ${mks.length === 1 ? "make" : "makes"}</span></h2>
${ex.length ? `<div class="ftable-wrap"><table class="ctable apps"><thead><tr>${head}</tr></thead><tbody>${byMk.map(g => `<tr class="catrow"><td colspan="${ncol}">${esc(g.m)}</td></tr>` + g.apps.map(appRow).join("")).join("")}</tbody></table></div>` : ""}
${only.length ? `<p class="sib">${ex.length ? "Also: " : ""}${esc(only.join(", "))}</p>` : ""}
${!ex.length && !only.length ? `<p class="sib">Vehicle details to follow. Send us the OE number and we'll confirm the match.</p>` : ""}
</div></section>`}
${rel.length ? `<section class="block related"><div class="wrap"><h2>Other ${esc(c.many)} for the same vehicles</h2><div class="fgrid">${rel.map(card).join("")}</div></div></section>` : ""}
${cantFind}`;
      write(`part/${i.pn}`, page({ url, title, desc, jsonld: productLd(url, `Stravik ${name} ${i.pn}`, i.pn, c.title, desc, i.ph || "/assets/og.jpg"), body }));
      urls.push(url);
    }
    stdCounts.push(`${d.items.length} ${c.title.toLowerCase()}`);
  }
}

// ================= renumbered parts: /part/<old number>/ forwards to the new page =================
// (Stravik prefixes changed to 4 characters on 4 Nov 2026; the 4 digits stay the same). Not in the sitemap.
let forwards = 0;
{ const back = {}; Object.entries(PN_RENAMED || {}).forEach(([o, n]) => back[n] = o);
  for (const f of fs.readdirSync(path.join(ROOT, "part"))) {
    const m = /^(S[A-Z]{3})(\d{4})$/.exec(f); if (!m || !back[m[1]]) continue;
    const old = back[m[1]] + m[2], to = `/part/${f}/`;
    write(`part/${old}`, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Stravik ${old} is now ${f}</title><meta name="robots" content="noindex">` +
      `<link rel="canonical" href="${SITE}${to}"><meta http-equiv="refresh" content="0; url=${to}"></head><body><p>Stravik ${old} is now <a href="${to}">${f}</a>.</p></body></html>\n`);
    forwards++;
  }
}
// filters were renumbered on 6 Nov 2026 (SV-AFL-0001-00 -> AP001): /filter/<old number>/ forwards to the new page
for (const i of F.items) for (const old of i.o || []) {
  const to = `/filter/${i.pn}/`;
  write(`filter/${old}`, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Stravik ${esc(old)} is now ${esc(i.pn)}</title><meta name="robots" content="noindex">` +
    `<link rel="canonical" href="${SITE}${to}"><meta http-equiv="refresh" content="0; url=${to}"></head><body><p>Stravik ${esc(old)} is now <a href="${to}">${esc(i.pn)}</a>.</p></body></html>\n`);
  forwards++;
}

// ================= sitemap and robots =================
// locked pages are left out; the range landing pages (/range/<range>/) are added
const RANGE_PAGES = fs.existsSync(path.join(ROOT, "range")) ? fs.readdirSync(path.join(ROOT, "range")).filter(d => fs.existsSync(path.join(ROOT, "range", d, "index.html"))).map(d => `${SITE}/range/${d}/`) : [];
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>${SITE}/</loc></url>\n${urls.filter(u => !LOCKED(u)).concat(RANGE_PAGES).map(u => `<url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync(path.join(ROOT, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`Built ${SS.length} steering & suspension pages, ${SA.length} shock absorber pages, ${BR.length} brake pages, ${BT.length} battery pages, ${GS.length} gas spring pages, ${F.items.length} filter pages and pages for ${stdCounts.join(", ")} (${urls.length + 1} URLs in sitemap.xml), ${forwards} forwards from old part numbers.`);
