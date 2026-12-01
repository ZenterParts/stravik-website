// Building blocks for the Stravik training guides (tools/training/build.js turns each guide into a PDF).
// Everything is plain HTML and CSS: screens are drawn as simplified copies of the website (same words, same layout), and
// diagrams are drawn with boxes and lines, so the PDFs stay sharp and small. Pictures and fonts come from the site's own
// assets and are inlined when the guide is built.
"use strict";
const fs = require("fs");
const path = require("path");

const K = {};
K.ROOT = process.cwd();
const cache = {};
const b64 = rel => cache[rel] || (cache[rel] = fs.readFileSync(path.join(K.ROOT, rel)).toString("base64"));
const MIME = { webp: "image/webp", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", svg: "image/svg+xml", woff2: "font/woff2" };
const dataUrl = rel => "data:" + MIME[rel.split(".").pop()] + ";base64," + b64(rel);
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
K.esc = esc;

// a picture from the site, shrunk to `w` pixels wide and turned into a JPEG in the page before printing (see build.js)
K.img = (rel, w, cls, alt) => `<img class="${cls || ""}" data-w="${w || 0}" src="${dataUrl(rel)}" alt="${esc(alt || "")}">`;
K.logoMark = cls => `<img class="${cls || "lm"}" src="${dataUrl("assets/img/logo-mark.webp")}" alt="">`;
K.logoWord = cls => `<img class="${cls || "lw"}" src="${dataUrl("assets/img/logo-wordmark.webp")}" alt="Stravik">`;

// ---------------------------------------------------------------------------------------------------------------------
// icons: simple line drawings, 24 x 24
const ICON = {
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/>',
  form: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2 2M14 9l2 2"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
  cart: '<path d="M3 4h2.2l2.3 11.2a1.6 1.6 0 0 0 1.6 1.3h8.6a1.6 1.6 0 0 0 1.6-1.2L21 8H6.3"/><circle cx="9.5" cy="20" r="1.3"/><circle cx="17.5" cy="20" r="1.3"/>',
  truck: '<path d="M2 6h11v10H2zM13 9h4l4 4v3h-8z"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  invoice: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7"/>',
  store: '<path d="M3 9l1.5-5h15L21 9M4 9v11h16V9M3 9h18M9 20v-6h6v6"/>',
  building: '<path d="M4 21V5l8-3v19M12 8l8 3v10M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2M2 21h20"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="13.5" r="3.5"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  qr: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14v2"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7L11.5 6.8M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.5-1.5"/>',
  money: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 9v6M18 9v6"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5"/><circle cx="17" cy="9" r="2.8"/><path d="M16.5 14.5c2.5 0 4.3 1.6 5 4.5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
  download: '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
};
K.icon = (name, cls) => `<svg class="ic ${cls || ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name] || ""}</svg>`;

// ---------------------------------------------------------------------------------------------------------------------
// page structure
K.cover = o => `<section class="cover">
  <div class="cv-photo">${o.photo ? K.img(o.photo, 1500, "cv-img") : K.img("assets/img/home-parts.webp", 1300, "cv-img cv-parts") + K.img("assets/img/batteries/card.webp", 1200, "cv-img cv-bat")}</div>
  <div class="cv-brand">${K.logoMark("cv-mark")}${K.logoWord("cv-word")}</div>
  <div class="cv-body">
    <div class="cv-kicker">${esc(o.kicker || "Training guide")}</div>
    <h1>${esc(o.title)}</h1>
    <p class="cv-lede">${o.lede || ""}</p>
    <div class="cv-for"><span>Who this is for</span><b>${esc(o.audience)}</b></div>
  </div>
  <div class="cv-foot"><span>stravikparts.com</span><span>${esc(o.edition || "")}</span></div>
</section>`;

// the contents page: what the guide covers, with a short "at a glance" diagram underneath
K.contents = (items, glance) => `<section class="contents">
  <h2 class="ct-h">In this guide</h2>
  <ol class="ct-list">${items.map((t, i) => `<li><span class="ct-n">${String(i + 1).padStart(2, "0")}</span><span class="ct-t">${esc(t[0])}</span><span class="ct-d">${esc(t[1] || "")}</span></li>`).join("")}</ol>
  ${glance ? `<div class="glance"><h3>At a glance</h3>${glance}</div>` : ""}
</section>`;

K.section = (n, title, lede, body) => `<section class="sec">
  <header class="sec-h"><span class="sec-n">${String(n).padStart(2, "0")}</span><div><h2>${esc(title)}</h2>${lede ? `<p class="lede">${lede}</p>` : ""}</div></header>
  ${body}
</section>`;

K.h3 = t => `<h3>${t}</h3>`;
K.p = t => `<p>${t}</p>`;
K.ul = items => `<ul class="dots">${items.map(i => `<li>${i}</li>`).join("")}</ul>`;
K.steps = (items, start) => `<ol class="steps"${start ? ` start="${start}"` : ""}>${items.map((s, i) => `<li><span class="st-n">${(start || 1) + i}</span><div><b>${s[0]}</b>${s[1] ? `<span>${s[1]}</span>` : ""}</div></li>`).join("")}</ol>`;
K.tip = (t, label) => `<aside class="call tip"><b class="cl">${esc(label || "Tip")}</b><p>${t}</p></aside>`;
K.note = (t, label) => `<aside class="call note"><b class="cl">${esc(label || "Good to know")}</b><p>${t}</p></aside>`;
K.warn = (t, label) => `<aside class="call warn"><b class="cl">${esc(label || "Important")}</b><p>${t}</p></aside>`;
K.cols = (a, b, cls) => `<div class="cols ${cls || ""}"><div>${a}</div><div>${b}</div></div>`;
K.keep = h => `<div class="keep">${h}</div>`;
K.figure = (html, cap) => `<figure class="fig">${html}${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
K.table = (head, rows, cls) => `<table class="tbl ${cls || ""}"><thead><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
// numbered markers: K.pin(1) inside a screen, K.legend([...]) under it
K.pin = n => `<b class="pin">${n}</b>`;
K.legend = items => `<ol class="legend">${items.map((t, i) => `<li><b class="pin">${i + 1}</b><span>${t}</span></li>`).join("")}</ol>`;

// ---------------------------------------------------------------------------------------------------------------------
// screens: a browser window around a simplified copy of the website
const NAV = `<nav><span>Products <i class="caret"></i></span><span>About Us</span><span class="ni">${K.icon("mail")}Contact Us</span><span class="ni">${K.icon("search")}Find a part</span><span class="acct">${K.icon("user")}</span></nav>`;
K.siteTop = extra => `<div class="m-top">${K.logoMark("m-mark")}<span class="m-wm">${K.logoWord("m-word")}<em>Own the road.</em></span>${NAV}${extra || ""}</div>`;
K.screen = (o) => `<div class="scr${o.cls ? " " + o.cls : ""}"${o.h ? ` style="height:${o.h}mm"` : ""}>
  <div class="scr-bar"><i></i><i></i><i></i><span class="scr-url">${K.icon("eye", "lock")}${esc(o.url || "stravikparts.com")}</span></div>
  <div class="scr-site">${o.top === false ? "" : K.siteTop(o.topExtra)}${o.body || ""}</div>
  ${o.fade === false ? "" : `<div class="scr-fade"></div>`}
</div>`;
K.phone = (o) => `<div class="phone${o.cls ? " " + o.cls : ""}"><div class="ph-notch"></div><div class="ph-url">${esc(o.url || "stravikparts.com")}</div><div class="ph-body">${o.body || ""}</div></div>`;

// pieces of the website, drawn small
K.m = {
  head: (h1, lead, eyebrow) => `<div class="m-head">${eyebrow ? `<div class="m-eye">${esc(eyebrow)}</div>` : ""}<div class="m-h1">${esc(h1)}</div>${lead ? `<p>${lead}</p>` : ""}</div>`,
  stats: items => `<div class="m-stats">${items.map(s => `<div><b>${s[0]}</b><span>${s[1]}</span></div>`).join("")}</div>`,
  btn: (t, kind) => `<span class="m-btn ${kind || "gold"}">${t}</span>`,
  field: (label, value, o) => `<div class="m-field${o && o.full ? " full" : ""}"><label>${esc(label)}${o && o.req ? " *" : ""}</label><div class="m-input${o && o.sel ? " sel" : ""}${o && o.area ? " area" : ""}">${value ? esc(value) : ""}</div></div>`,
  check: (t, on) => `<div class="m-check"><i class="${on ? "on" : ""}"></i>${t}</div>`,
  tabs: (items, on) => `<div class="m-tabs">${items.map((t, i) => `<span class="${i === (on || 0) ? "on" : ""}">${t}</span>`).join("")}</div>`,
  card: (img, title, text, link) => `<div class="m-card">${img ? `<div class="m-card-img">${img}</div>` : ""}<b>${esc(title)}</b>${text ? `<p>${text}</p>` : ""}${link ? `<span class="m-link">${link}</span>` : ""}</div>`,
  table: (head, rows, cls) => `<table class="m-table ${cls || ""}"><thead><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`,
  qty: n => `<span class="m-qty"><i>−</i><b>${n}</b><i>+</i></span>`,
  badge: (t, kind) => `<span class="m-badge ${kind || ""}">${t}</span>`,
  wrap: (h, cls) => `<div class="m-wrap ${cls || ""}">${h}</div>`,
};

// ---------------------------------------------------------------------------------------------------------------------
// diagrams
// a row of steps joined by arrows: [{icon, t, s, on}]
K.flow = (items, cls) => `<div class="flow ${cls || ""}">${items.map(i => `<div class="fl-i${i.on ? " on" : ""}${i.dim ? " dim" : ""}">${i.icon ? K.icon(i.icon) : ""}<b>${i.t}</b>${i.s ? `<span>${i.s}</span>` : ""}</div>`).join(`<div class="fl-a"></div>`)}</div>`;
// a head office with its stores under it
K.tree = (top, kids, o) => `<div class="tree">
  <div class="tr-top">${K.icon(top.icon || "building")}<b>${top.t}</b>${top.s ? `<span>${top.s}</span>` : ""}</div>
  <div class="tr-kids" style="--n:${kids.length}">${kids.map(k => `<div class="tr-k${k.dim ? " dim" : ""}">${K.icon(k.icon || "store")}<b>${k.t}</b>${k.s ? `<span>${k.s}</span>` : ""}</div>`).join("")}</div>
  ${o && o.note ? `<div class="tr-note">${o.note}</div>` : ""}
</div>`;
// a status line: [[name, text]] with one marked as current
K.track = (items, on) => `<div class="track">${items.map((s, i) => `<div class="tk-i${i <= (on == null ? -1 : on) ? " done" : ""}"><i></i><b>${s[0]}</b><span>${s[1] || ""}</span></div>`).join("")}</div>`;
// days of a month with what happens on each: [[day, title, text]]
K.month = (items, label) => `<div class="month"><div class="mo-bar">${Array.from({ length: 31 }, (_, d) => `<i class="${items.some(x => x[0] === d + 1) ? "on" : ""}"></i>`).join("")}</div>
  <div class="mo-items">${items.map(x => `<div style="--d:${x[0]}"><b>${esc(x[1])}</b><span>${x[2]}</span></div>`).join("")}</div>${label ? `<div class="mo-l">${label}</div>` : ""}</div>`;
// three reward levels
K.ladder = (tiers) => `<div class="ladder">${tiers.map((t, i) => `<div class="ld-t ${t.cls}" style="--h:${t.h}"><div class="ld-top"><b>${t.name}</b><span>${t.at}</span></div><div class="ld-bar"><strong>${t.pct}</strong><span>${t.text}</span></div></div>`).join("")}</div>`;
// who sees what: two columns of ticks and crosses
K.sees = (a, b) => `<div class="sees"><div><h4>${a.t}</h4>${a.items.map(x => `<p class="${x[1] ? "y" : "n"}">${x[0]}</p>`).join("")}</div><div><h4>${b.t}</h4>${b.items.map(x => `<p class="${x[1] ? "y" : "n"}">${x[0]}</p>`).join("")}</div></div>`;

K.back = o => `<section class="back">
  <div class="bk-brand">${K.logoMark("cv-mark")}${K.logoWord("cv-word")}</div>
  <h2>Need help?</h2>
  <div class="bk-grid">
    <div>${K.icon("user")}<b>Your Stravik sales manager</b><span>For your account, prices, ranges and anything about your orders.</span></div>
    <div>${K.icon("mail")}<b>info@zenterparts.com</b><span>Write to us any time. Include your store name and, for an order, its order number.</span></div>
    <div>${K.icon("search")}<b>stravikparts.com</b><span>Choose Contact Us at the top of any page to send us a message.</span></div>
  </div>
  ${o && o.more ? `<div class="bk-more">${o.more}</div>` : ""}
  <p class="bk-foot">Stravik. Own the road. &nbsp;·&nbsp; ${esc((o && o.edition) || "")}</p>
</section>`;

// ---------------------------------------------------------------------------------------------------------------------
// styles
K.css = (running) => {
  const F = rel => dataUrl(rel);
  return `
@font-face{font-family:"Saira SC";font-weight:700;src:url(${F("assets/fonts/SairaSemiCondensed-Bold.woff2")}) format("woff2")}
@font-face{font-family:"Saira SC";font-weight:600;src:url(${F("assets/fonts/SairaSemiCondensed-SemiBold.woff2")}) format("woff2")}
@font-face{font-family:"Saira SC";font-weight:500;src:url(${F("assets/fonts/SairaSemiCondensed-Medium.woff2")}) format("woff2")}
@font-face{font-family:"Instrument";font-weight:400 700;src:url(${F("assets/fonts/InstrumentSans-Latin.woff2")}) format("woff2")}
:root{--navy:#0b203d;--ink:#15264a;--gold:#b98a45;--gold-d:#8a6326;--tint:#f5ecdd;--paper:#f7f6f3;--line:#e6e0d4;--muted:#5b6475;--ok:#2f7d4f;--bad:#b42318;
  --disp:"Saira SC","Arial Narrow",sans-serif;--body:"Instrument","Segoe UI",Arial,sans-serif}
@page{size:A4;margin:19mm 17mm 17mm;
  @top-left{content:"${running.replace(/"/g, "")}";font:600 7.5pt "Saira SC",sans-serif;color:#8a6326;vertical-align:bottom;padding-bottom:3mm}
  @top-right{content:"stravikparts.com";font:500 7.5pt "Saira SC",sans-serif;color:#5b6475;vertical-align:bottom;padding-bottom:3mm}
  @bottom-right{content:counter(page) " / " counter(pages);font:500 8pt "Saira SC",sans-serif;color:#5b6475;vertical-align:top;padding-top:3mm}}
@page bleed{margin:0;@top-left{content:none}@top-right{content:none}@bottom-right{content:none}}
html{print-color-adjust:exact;-webkit-print-color-adjust:exact}
*{box-sizing:border-box}
body{margin:0;font-family:var(--body);font-size:9.6pt;line-height:1.5;color:var(--ink);font-kerning:normal}
p{margin:0 0 2.6mm}
b,strong{font-weight:650}
h2,h3,h4{font-family:var(--disp);color:var(--ink);margin:0}
h3{font-size:13pt;font-weight:600;margin:5mm 0 2mm;break-after:avoid}
h4{font-size:10.5pt;font-weight:600;margin:0 0 1.5mm}
.ic{width:1em;height:1em;flex:none}

/* cover and back page: full bleed */
.cover,.back{page:bleed;height:297mm;width:210mm;background:var(--navy);color:#fff;position:relative;overflow:hidden;break-after:page}
.cv-photo{position:absolute;inset:0 0 auto 0;height:150mm;overflow:hidden}
.cv-img{width:100%;height:150mm;object-fit:cover;object-position:70% 50%;display:block}
.cv-parts{position:absolute;left:-30mm;top:0;width:150mm!important;object-position:55% 55%!important;-webkit-mask-image:radial-gradient(ellipse 62% 70% at 50% 52%,#000 55%,transparent 100%);mask-image:radial-gradient(ellipse 62% 70% at 50% 52%,#000 55%,transparent 100%)}
.cv-bat{position:absolute;right:0;top:22mm;width:126mm!important;height:112mm!important;object-position:50% 58%!important;-webkit-mask-image:radial-gradient(ellipse 60% 62% at 52% 55%,#000 58%,transparent 100%);mask-image:radial-gradient(ellipse 60% 62% at 52% 55%,#000 58%,transparent 100%)}
.cv-photo:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(11,32,61,0) 45%,#0b203d 100%)}
.cv-brand{position:absolute;top:16mm;left:18mm;display:flex;align-items:center;gap:4mm}
.cv-mark{width:15mm;height:13.5mm;object-fit:contain;background:#fff;border-radius:2mm;padding:.6mm}
.cv-word{height:6.4mm;filter:brightness(0) invert(1)}
.cv-body{position:absolute;left:18mm;right:18mm;top:146mm}
.cv-kicker{font:600 10pt var(--disp);color:var(--gold);letter-spacing:.04em;margin-bottom:3mm}
.cover h1{font:700 40pt/1.02 var(--disp);margin:0 0 6mm;color:#fff;max-width:165mm;text-transform:uppercase}
.cv-lede{font-size:12.5pt;line-height:1.45;color:#dfe5ef;max-width:150mm;margin:0 0 10mm}
.cv-for{display:inline-flex;flex-direction:column;gap:1mm;border-left:1.2mm solid var(--gold);padding:1mm 0 1mm 4mm}
.cv-for span{font:500 8.5pt var(--disp);color:#aab6c8}
.cv-for b{font:600 12pt var(--disp);color:#fff}
.cv-foot{position:absolute;left:18mm;right:18mm;bottom:12mm;display:flex;justify-content:space-between;font:500 8.5pt var(--disp);color:#8e9bb0;border-top:.3mm solid #2a3d5e;padding-top:3mm}

.back{break-after:auto;break-before:page;padding:24mm 18mm}
.bk-brand{display:flex;align-items:center;gap:4mm;margin-bottom:40mm}
.back h2{font:700 30pt var(--disp);color:#fff;margin:0 0 10mm;text-transform:uppercase}
.bk-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6mm}
.bk-grid div{border-top:.6mm solid var(--gold);padding-top:4mm;display:flex;flex-direction:column;gap:1.5mm}
.bk-grid .ic{width:7mm;height:7mm;color:var(--gold)}
.bk-grid b{font:600 11.5pt var(--disp);color:#fff}
.bk-grid span{color:#c3ccda;font-size:9.5pt}
.bk-more{margin-top:12mm;color:#c3ccda;font-size:9.5pt;max-width:150mm}
.bk-more b{color:#fff}
.bk-foot{position:absolute;left:18mm;right:18mm;bottom:12mm;font:500 8.5pt var(--disp);color:#8e9bb0;border-top:.3mm solid #2a3d5e;padding-top:3mm;margin:0}

/* contents */
.contents{break-after:page}
.ct-h{font:700 26pt var(--disp);margin:2mm 0 6mm}
.ct-list{list-style:none;margin:0 0 8mm;padding:0;border-top:.3mm solid var(--line)}
.ct-list li{display:grid;grid-template-columns:13mm 62mm 1fr;align-items:baseline;gap:3mm;padding:2.6mm 0;border-bottom:.3mm solid var(--line)}
.ct-n{font:700 14pt var(--disp);color:var(--gold)}
.ct-t{font:600 11.5pt var(--disp)}
.ct-d{color:var(--muted);font-size:9pt}
.glance{background:var(--paper);border-radius:2mm;padding:5mm 6mm 6mm}
.glance h3{margin:0 0 4mm}

/* sections */
.sec{break-before:page}
.sec + .sec.cont{break-before:auto}
.sec-h{display:flex;gap:5mm;align-items:flex-start;margin:0 0 5mm;padding-bottom:4mm;border-bottom:.5mm solid var(--ink)}
.sec-n{font:700 30pt/0.9 var(--disp);color:var(--gold);min-width:15mm}
.sec-h h2{font:700 21pt/1.1 var(--disp);margin:0 0 1.5mm}
.lede{font-size:11pt;color:var(--muted);margin:0;max-width:150mm}
.keep{break-inside:avoid}

/* text pieces */
ul.dots{margin:0 0 3mm;padding:0 0 0 4.5mm}
ul.dots li{margin:0 0 1.2mm}
ul.dots li::marker{color:var(--gold)}
.steps{list-style:none;margin:0 0 4mm;padding:0}
.steps li{display:flex;gap:3.5mm;margin:0 0 2.8mm;break-inside:avoid}
.st-n{flex:none;width:6.5mm;height:6.5mm;border-radius:50%;background:var(--gold);color:#fff;font:700 9.5pt/6.5mm var(--disp);text-align:center}
.steps li div{display:flex;flex-direction:column;gap:.6mm;padding-top:.6mm}
.steps li div span{color:#33405c}
.call{border-left:1.2mm solid var(--gold);background:var(--tint);padding:3mm 4mm 2.2mm;margin:0 0 4mm;border-radius:0 1.5mm 1.5mm 0;break-inside:avoid}
.call .cl{font:600 9.5pt var(--disp);color:var(--gold-d);display:block;margin-bottom:.8mm}
.call p{margin:0 0 1mm}
.call.note{border-color:var(--ink);background:#eef1f6}
.call.note .cl{color:var(--ink)}
.call.warn{border-color:var(--bad);background:#fdeeec}
.call.warn .cl{color:var(--bad)}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:7mm;align-items:start}
.cols.wide-l{grid-template-columns:1.25fr 1fr}
.cols.wide-r{grid-template-columns:1fr 1.3fr}
.fig{margin:0 0 5mm;break-inside:avoid}
.fig figcaption{font-size:8.3pt;color:var(--muted);margin-top:2mm}
.tbl{width:100%;border-collapse:collapse;margin:0 0 4mm;font-size:9pt;break-inside:avoid}
.tbl th{font:600 9pt var(--disp);text-align:left;color:var(--gold-d);border-bottom:.5mm solid var(--ink);padding:1.6mm 2mm 1.4mm}
.tbl td{border-bottom:.3mm solid var(--line);padding:1.8mm 2mm;vertical-align:top}
.tbl td:first-child{font-weight:600;width:27mm}
.pin{display:inline-block;width:4.6mm;height:4.6mm;border-radius:50%;background:var(--gold);color:#fff;font:700 7.5pt/4.6mm var(--disp);text-align:center;box-shadow:0 0 0 .5mm #fff;vertical-align:middle;flex:none}
.legend{list-style:none;padding:0;margin:0 0 4mm;display:grid;grid-template-columns:1fr 1fr;gap:1.6mm 6mm}
.legend li{display:flex;gap:2.5mm;align-items:flex-start;font-size:9pt}
.legend.one{grid-template-columns:1fr}

/* screens */
.scr{border:.35mm solid #c9ced8;border-radius:2mm;overflow:hidden;background:#fff;position:relative;box-shadow:0 1mm 3mm rgba(11,32,61,.10)}
.scr-bar{height:6mm;background:#eceef2;display:flex;align-items:center;gap:1.2mm;padding:0 2.5mm;border-bottom:.3mm solid #d7dbe3}
.scr-bar i{width:1.8mm;height:1.8mm;border-radius:50%;background:#c4c9d3}
.scr-url{margin-left:3mm;flex:1;background:#fff;border-radius:3mm;height:3.8mm;font-size:6.2pt;line-height:3.8mm;padding:0 2.5mm;color:#4a5568;display:flex;align-items:center;gap:1mm}
.scr-url .lock{width:2.4mm;height:2.4mm;color:#8a93a3}
.scr-site{font-size:6.6pt;line-height:1.4;color:var(--ink)}
.scr-fade{position:absolute;left:0;right:0;bottom:0;height:6mm;background:linear-gradient(180deg,rgba(255,255,255,0),#fff)}
.scr.nofade .scr-fade{display:none}
.m-top{display:flex;align-items:center;gap:1.6mm;padding:1.8mm 3mm;border-bottom:.3mm solid var(--line);background:#fff;position:relative}
.m-mark{width:5.6mm;height:5mm;object-fit:contain}
.m-wm{display:flex;flex-direction:column;line-height:1}
.m-word{height:2.3mm;width:auto}
.m-wm em{font:600 4.6pt var(--disp);color:var(--gold);font-style:normal;margin-top:.4mm}
.m-top nav{margin-left:auto;display:flex;gap:3.4mm;align-items:center;font-weight:600;font-size:6.2pt;white-space:nowrap}
.m-top nav .ni{display:flex;gap:.8mm;align-items:center}
.m-top nav .ic{width:2.6mm;height:2.6mm}
.m-top .acct{width:4.6mm;height:4.6mm;border-radius:50%;border:.3mm solid var(--ink);display:flex;align-items:center;justify-content:center}
.caret{display:inline-block;width:1.2mm;height:1.2mm;border-right:.3mm solid currentColor;border-bottom:.3mm solid currentColor;transform:rotate(45deg) translateY(-.4mm);margin-left:.6mm}
.m-head{background:var(--navy);color:#fff;padding:4mm 5mm 4.2mm;position:relative}
.m-head:after{content:"";position:absolute;right:0;top:0;bottom:0;width:9mm;background:var(--gold);clip-path:polygon(45% 0,100% 0,100% 100%,0 100%)}
.m-eye{font:700 5.4pt var(--disp);color:var(--gold);letter-spacing:.08em;margin-bottom:.8mm;text-transform:uppercase}
.m-h1{font:700 13pt/1.05 var(--disp);text-transform:uppercase;margin-bottom:1mm;max-width:85%}
.m-head p{margin:0;color:#d4dbe6;max-width:80%}
.m-stats{display:flex;gap:6mm;background:#10294a;color:#fff;padding:2.6mm 5mm;border-bottom:.6mm solid var(--gold)}
.m-stats div{display:flex;flex-direction:column}
.m-stats b{font:700 11pt var(--disp);color:#d3a864}
.m-stats span{font-size:5.6pt;color:#d4dbe6}
.m-wrap{padding:3mm 5mm 4mm}
.m-wrap.paper{background:var(--paper)}
.m-wrap.navy{background:#0f1a30;color:#e8ecf2}
.m-btn{display:inline-block;padding:1.2mm 2.6mm;border-radius:.8mm;font-weight:650;font-size:6.2pt;border:.35mm solid transparent;margin-right:1.4mm}
.m-btn.gold{background:var(--gold);color:#fff}
.m-btn.navy{background:var(--navy);color:#fff}
.m-btn.line{border-color:var(--ink);color:var(--ink)}
.m-btn.line-w{border-color:#fff;color:#fff}
.m-btn.small{padding:.7mm 1.8mm;font-size:5.6pt}
.m-form{display:grid;grid-template-columns:1fr 1fr;gap:1.6mm 3mm}
.m-field{display:flex;flex-direction:column;gap:.5mm}
.m-field.full{grid-column:1/-1}
.m-field label{font-weight:600;font-size:5.8pt}
.m-input{height:4.4mm;border:.3mm solid #c9ced8;border-radius:.6mm;background:#fff;padding:0 1.4mm;font-size:6pt;line-height:4.2mm;color:#33405c;white-space:nowrap;overflow:hidden}
.m-input.sel{background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M2 4l4 4 4-4' fill='none' stroke='%2315264a' stroke-width='1.6'/%3E%3C/svg%3E") no-repeat right 1mm center/2mm}
.m-input.area{height:8mm}
.m-check{display:flex;gap:1.2mm;align-items:center;font-size:5.8pt}
.m-check i{width:2.4mm;height:2.4mm;border:.3mm solid #8a93a3;border-radius:.4mm;flex:none}
.m-check i.on{background:var(--gold) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M2.5 6.2l2.3 2.3 4.7-5' fill='none' stroke='white' stroke-width='1.8'/%3E%3C/svg%3E") center/100%;border-color:var(--gold)}
.m-tabs{display:flex;gap:4mm;border-bottom:.3mm solid var(--line);margin-bottom:2.4mm;font-weight:600}
.m-tabs span{padding:1mm 0 1.2mm;color:#5b6475}
.m-tabs span.on{color:var(--ink);border-bottom:.6mm solid var(--gold)}
.m-wrap.navy .m-tabs{border-color:#2b3a57}
.m-wrap.navy .m-tabs span{color:#b3b9c6}
.m-wrap.navy .m-tabs span.on{color:#fff;border:.35mm solid var(--gold);border-bottom-width:.35mm;border-radius:.8mm .8mm 0 0;padding:1mm 1.8mm}
.m-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:2.4mm}
.m-card{border:.3mm solid var(--line);border-radius:1mm;overflow:hidden;background:#fff;display:flex;flex-direction:column}
.m-card-img{height:12mm;overflow:hidden;background:#0b203d}
.m-card-img img{width:100%;height:12mm;object-fit:cover;display:block}
.m-card b{font:700 7.4pt var(--disp);padding:1.4mm 1.8mm 0}
.m-card p{font-size:5.6pt;color:#5b6475;padding:0 1.8mm;margin:.4mm 0 0}
.m-link{font-size:5.6pt;font-weight:650;color:var(--gold-d);padding:.8mm 1.8mm 1.6mm}
.m-table{width:100%;border-collapse:collapse;font-size:5.9pt}
.m-table th{text-align:left;font-weight:650;color:#5b6475;border-bottom:.3mm solid var(--line);padding:1mm 1.2mm}
.m-table td{border-bottom:.3mm solid #efebe3;padding:1.1mm 1.2mm;vertical-align:middle}
.m-table td.n,.m-table th.n{text-align:right}
.m-wrap.navy .m-table th{color:#b3b9c6;border-color:#2b3a57}
.m-wrap.navy .m-table td{border-color:#22324f}
.m-qty{display:inline-flex;align-items:center;border:.3mm solid #c9ced8;border-radius:.8mm;overflow:hidden}
.m-qty i{font-style:normal;width:3.4mm;text-align:center;background:#f0f2f5;font-weight:700}
.m-qty b{width:4.6mm;text-align:center}
.m-badge{display:inline-block;padding:.3mm 1.6mm;border-radius:2mm;background:#eef1f6;font-size:5.4pt;font-weight:650;color:#33405c}
.m-badge.ok{background:#e3f1e8;color:#2f7d4f}
.m-badge.wait{background:#fff1cc;color:#7a5200}
.m-badge.gold{background:var(--tint);color:var(--gold-d)}
.m-note{background:#fff8e8;border:.3mm solid #f0dfb5;border-radius:1mm;padding:2mm 2.4mm;margin:0 0 2mm}
.m-note b{font:700 7.4pt var(--disp);display:block;margin-bottom:.6mm}
.m-dd{position:absolute;right:2mm;top:8.2mm;background:#fff;border:.3mm solid #c9ced8;border-radius:1mm;box-shadow:0 1mm 2.5mm rgba(11,32,61,.18);padding:1mm 0;min-width:30mm;z-index:3;font-size:6.2pt}
.m-dd span{display:block;padding:1mm 2.6mm}
.m-dd span.on{background:var(--tint)}
.m-menu{position:absolute;right:64mm;top:8.2mm;background:#fff;border:.3mm solid #c9ced8;border-radius:1mm;box-shadow:0 1mm 2.5mm rgba(11,32,61,.18);padding:1.2mm 0;min-width:30mm;z-index:3;font-size:6.2pt}
.m-menu span{display:block;padding:.9mm 2.6mm}
.m-menu span.on{background:var(--tint);font-weight:650}
.m-float{position:absolute;right:3mm;bottom:3mm;background:var(--navy);color:#fff;border-radius:3mm;padding:1.2mm 2.6mm;font-weight:650;font-size:6pt;display:flex;gap:1.2mm;align-items:center;z-index:2}
.m-float .ic{width:2.6mm;height:2.6mm}
.m-float b{background:var(--gold);border-radius:2mm;padding:0 1.2mm}
.m-sec{border:.3mm solid var(--line);border-radius:1mm;margin-bottom:1.6mm}
.m-sec-h{display:flex;justify-content:space-between;padding:1.4mm 2mm;font:700 7pt var(--disp);background:var(--paper)}
.m-sec-h span{font:500 5.8pt var(--body);color:#5b6475}
.m-grid2{display:grid;grid-template-columns:1.6fr 1fr;gap:3mm}
.m-side{background:var(--paper);border-radius:1mm;padding:2.4mm}
.m-side b{font:700 7.4pt var(--disp);display:block;margin-bottom:.8mm}
.m-side ul{margin:0;padding-left:3mm}
.m-h2{font:700 8.5pt var(--disp);margin:0 0 1.4mm}
.m-muted{color:#5b6475}
.m-row{display:flex;gap:2mm;align-items:center;flex-wrap:wrap}

/* phone */
.phone{width:56mm;border:1.6mm solid #0b203d;border-radius:6mm;background:#fff;overflow:hidden;position:relative;margin:0 auto;box-shadow:0 1.5mm 4mm rgba(11,32,61,.18)}
.ph-notch{height:4mm;background:#0b203d;width:20mm;margin:0 auto;border-radius:0 0 2mm 2mm}
.ph-url{font-size:5.6pt;text-align:center;color:#5b6475;padding:.8mm 0;border-bottom:.3mm solid var(--line)}
.ph-body{font-size:6.6pt;line-height:1.4;padding:3mm;min-height:80mm}
.ph-body .m-field{margin-bottom:1.6mm}
.ph-body .m-input{height:5mm;line-height:4.8mm}
.ph-h{font:700 10pt/1.1 var(--disp);margin:0 0 1.5mm;text-transform:uppercase}
.ph-sec{font:700 7pt var(--disp);color:var(--gold-d);margin:2.2mm 0 1.2mm;padding-top:1.4mm;border-top:.3mm solid var(--line)}
.ph-photo{height:9mm;border:.35mm dashed #c9ced8;border-radius:1mm;display:flex;align-items:center;justify-content:center;gap:1mm;color:#5b6475;font-size:5.8pt}
.ph-photo .ic{width:3mm;height:3mm}

/* diagrams */
.flow{display:flex;align-items:stretch;gap:0;margin:0 0 4mm;break-inside:avoid}
.fl-i{flex:1;background:#fff;border:.35mm solid var(--line);border-radius:1.6mm;padding:2.6mm 2mm 2.4mm;display:flex;flex-direction:column;align-items:center;text-align:center;gap:1mm}
.fl-i .ic{width:6mm;height:6mm;color:var(--gold)}
.fl-i b{font:600 9pt/1.15 var(--disp)}
.fl-i span{font-size:7.6pt;color:var(--muted);line-height:1.3}
.fl-i.on{background:var(--navy);border-color:var(--navy);color:#fff}
.fl-i.on b{color:#fff}.fl-i.on span{color:#c3ccda}.fl-i.on .ic{color:#d3a864}
.fl-i.dim{border-style:dashed;background:transparent}
.fl-a{flex:none;width:5mm;position:relative}
.fl-a:after{content:"";position:absolute;left:.6mm;right:1.2mm;top:50%;border-top:.45mm solid var(--gold)}
.fl-a:before{content:"";position:absolute;right:.6mm;top:50%;width:1.6mm;height:1.6mm;border-top:.45mm solid var(--gold);border-right:.45mm solid var(--gold);transform:translateY(-50%) rotate(45deg)}
.flow.v{flex-direction:column}
.flow.v .fl-i{flex-direction:row;text-align:left;align-items:center;gap:3mm;padding:2.4mm 3mm}
.flow.v .fl-i div{display:flex;flex-direction:column}
.flow.v .fl-a{width:auto;height:4.5mm}
.flow.v .fl-a:after{left:50%;right:auto;top:.5mm;bottom:1mm;border-top:0;border-left:.45mm solid var(--gold)}
.flow.v .fl-a:before{left:50%;right:auto;top:auto;bottom:.8mm;transform:translateX(-50%) rotate(135deg)}
.flow.small .fl-i b{font-size:8pt}.flow.small .fl-i span{font-size:7pt}.flow.small .fl-i .ic{width:5mm;height:5mm}

.tree{break-inside:avoid;margin:0 0 4mm;display:flex;flex-direction:column;align-items:center}
.tr-top{background:var(--navy);color:#fff;border-radius:1.6mm;padding:3mm 6mm;display:flex;flex-direction:column;align-items:center;gap:.8mm;min-width:60mm;text-align:center}
.tr-top .ic{width:7mm;height:7mm;color:#d3a864}
.tr-top b{font:600 11pt var(--disp)}.tr-top span{font-size:8pt;color:#c3ccda}
.tr-kids{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:4mm;width:100%;margin-top:9mm;position:relative}
.tr-kids:before{content:"";position:absolute;top:-4.5mm;left:calc(50% / var(--n));right:calc(50% / var(--n));border-top:.45mm solid var(--gold)}
.tr-kids:after{content:"";position:absolute;top:-9mm;height:4.5mm;left:50%;border-left:.45mm solid var(--gold)}
.tr-k{position:relative;background:#fff;border:.35mm solid var(--line);border-radius:1.6mm;padding:2.4mm 2mm;display:flex;flex-direction:column;align-items:center;text-align:center;gap:.6mm}
.tr-k:before{content:"";position:absolute;top:-4.5mm;height:4.5mm;left:50%;border-left:.45mm solid var(--gold)}
.tr-k .ic{width:5.6mm;height:5.6mm;color:var(--gold)}
.tr-k b{font:600 9pt var(--disp)}.tr-k span{font-size:7.4pt;color:var(--muted);line-height:1.3}
.tr-k.dim{border-style:dashed;opacity:.75}
.tr-note{margin-top:3mm;font-size:8.3pt;color:var(--muted);text-align:center}

.track{display:flex;margin:2mm 0 5mm;break-inside:avoid}
.tk-i{flex:1;position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;padding-top:6mm;gap:.6mm}
.tk-i:before{content:"";position:absolute;top:2.1mm;left:0;right:0;border-top:.5mm solid var(--line)}
.tk-i:first-child:before{left:50%}.tk-i:last-child:before{right:50%}
.tk-i.done:before{border-color:var(--gold)}
.tk-i i{position:absolute;top:0;left:50%;margin-left:-2.2mm;width:4.4mm;height:4.4mm;border-radius:50%;background:#fff;border:.6mm solid var(--line)}
.tk-i.done i{background:var(--gold);border-color:var(--gold)}
.tk-i b{font:600 8.8pt var(--disp)}.tk-i span{font-size:7.4pt;color:var(--muted);padding:0 1mm;line-height:1.3}

.month{margin:0 0 5mm;break-inside:avoid;background:var(--paper);border-radius:1.6mm;padding:4mm 4mm 3mm}
.mo-bar{display:grid;grid-template-columns:repeat(31,1fr);gap:.5mm}
.mo-bar i{height:3mm;background:#e2ddd2;border-radius:.4mm}
.mo-bar i.on{background:var(--gold)}
.mo-items{position:relative;height:20mm;margin-top:1.5mm}
.mo-items div{position:absolute;left:calc((var(--d) - 1) / 31 * 100%);width:27mm;border-left:.45mm solid var(--gold);padding:1mm 0 0 1.8mm;display:flex;flex-direction:column}
.mo-items div:last-child{left:auto;right:0;border-left:0;border-right:.45mm solid var(--gold);padding:1mm 1.8mm 0 0;text-align:right}
.mo-items b{font:600 9pt var(--disp)}.mo-items span{font-size:7.6pt;color:var(--muted);line-height:1.3}
.mo-l{font-size:7.6pt;color:var(--muted);margin-top:1mm}

.ladder{display:flex;align-items:flex-end;gap:4mm;height:58mm;margin:0 0 5mm;break-inside:avoid;padding:0 2mm;border-bottom:.5mm solid var(--ink)}
.ld-t{flex:1;display:flex;flex-direction:column;justify-content:flex-end;height:100%}
.ld-top{display:flex;flex-direction:column;align-items:center;margin-bottom:1.5mm}
.ld-top b{font:700 12pt var(--disp)}.ld-top span{font-size:8pt;color:var(--muted)}
.ld-bar{height:var(--h);border-radius:1.6mm 1.6mm 0 0;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;padding:2mm;text-align:center}
.ld-bar strong{font:700 20pt var(--disp)}.ld-bar span{font-size:7.8pt;line-height:1.3}
.ld-t.bronze .ld-bar{background:#a0663c}.ld-t.silver .ld-bar{background:#8b96a6}.ld-t.gold .ld-bar{background:var(--gold)}
.ld-t.bronze b{color:#a0663c}.ld-t.silver b{color:#6d7787}.ld-t.gold b{color:var(--gold-d)}

.sees{display:grid;grid-template-columns:1fr 1fr;gap:5mm;margin:0 0 4mm;break-inside:avoid}
.sees>div{background:var(--paper);border-radius:1.6mm;padding:3.5mm 4mm}
.sees p{margin:0 0 1.3mm;padding-left:5.5mm;position:relative;font-size:9pt}
.sees p:before{position:absolute;left:0;top:0;font-weight:700}
.sees p.y:before{content:"✓";color:var(--ok)}
.sees p.n:before{content:"✕";color:var(--bad)}
.k-boxes{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm;margin:0 0 4mm;break-inside:avoid}
.k-box{border:.35mm solid var(--line);border-radius:1.6mm;padding:3.5mm;display:flex;flex-direction:column;gap:1mm}
.k-box .ic{width:6.5mm;height:6.5mm;color:var(--gold)}
.k-box b{font:600 10.5pt var(--disp)}
.k-box span{font-size:8.6pt;color:#33405c}
.k-box.navy{background:var(--navy);border-color:var(--navy);color:#fff}.k-box.navy span{color:#c3ccda}.k-box.navy b{color:#fff}
.k-big{font:700 22pt/1.1 var(--disp);color:var(--gold-d)}.k-box.navy .k-big{color:#d3a864}
`;
};
K.boxes = items => `<div class="k-boxes">${items.map(i => `<div class="k-box${i.navy ? " navy" : ""}">${i.icon ? K.icon(i.icon) : ""}${i.big ? `<div class="k-big">${i.big}</div>` : ""}<b>${i.t}</b><span>${i.s || ""}</span></div>`).join("")}</div>`;

module.exports = K;
