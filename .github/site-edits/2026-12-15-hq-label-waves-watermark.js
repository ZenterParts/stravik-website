// Site edit: head office dashboard (assets/autobarn.js, autobarn.css), for every head office.
//  1. Figures band: the wave artwork now follows the Stravik battery label (silver lines sweeping down from the left,
//     gold lines low on the left, the gold crest rising to the right), drawn as assets/img/label-waves.svg and anchored
//     to the bottom of the band like the lower half of the label. A soft shadow keeps the figures readable on it.
//     Replaces assets/img/waves.svg.
//  2. Stravik watermark on every head office tab (Stores, Price list, Orders, Parts ordered, Launch dates, All Star),
//     not only the price list.
//  3. Price list: "Available" is the last column.
//  4. Launch dates: "Expected" shows the month and year, not the day.
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
function labelWaves() {
  const W = 1800, H = 316, r = v => Math.round(v);
  const sig = t => 1 / (1 + Math.exp(-t)), ss = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  function path(f, n = 30) {
    const p = []; for (let k = 0; k <= n; k++) { const x = -20 + (W + 40) * k / n; p.push([x, f(x)]); }
    let d = "M" + r(p[0][0]) + " " + r(p[0][1]);
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = i > 0 ? p[i - 1] : p[i], p1 = p[i], p2 = p[i + 1], p3 = i + 2 < p.length ? p[i + 2] : p2;
      d += "C" + [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]].map(r).join(" ");
    }
    return d;
  }
  const crest = (x, i) => H * 1.1 - H * 1.22 * sig((x - 1120 - i * 5) / 135) + 6 * Math.sin(x / 260);
  const o = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice">`,
    '<defs><radialGradient id="bg" cx=".55" cy=".45" r=".8"><stop offset="0" stop-color="#132a50"/><stop offset=".6" stop-color="#0c1f3e"/><stop offset="1" stop-color="#081631"/></radialGradient>',
    '<linearGradient id="sl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9db3dc" stop-opacity=".45"/><stop offset=".45" stop-color="#9db3dc" stop-opacity=".3"/><stop offset=".55" stop-color="#9db3dc" stop-opacity=".05"/></linearGradient>',
    '<linearGradient id="sr" x1="0" y1="0" x2="1" y2="0"><stop offset=".35" stop-color="#a9bfe6" stop-opacity="0"/><stop offset=".55" stop-color="#a9bfe6" stop-opacity=".35"/><stop offset=".8" stop-color="#c2d2ee" stop-opacity=".55"/><stop offset="1" stop-color="#a9bfe6" stop-opacity=".35"/></linearGradient>',
    '<linearGradient id="gc" x1="0" y1="0" x2="1" y2="0"><stop offset=".3" stop-color="#c8964f" stop-opacity="0"/><stop offset=".5" stop-color="#d9a957" stop-opacity=".75"/><stop offset=".72" stop-color="#ffd98a" stop-opacity="1"/><stop offset=".85" stop-color="#d9a957" stop-opacity=".5"/><stop offset="1" stop-color="#c8964f" stop-opacity="0"/></linearGradient>',
    '<linearGradient id="gb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e0b064" stop-opacity=".9"/><stop offset=".22" stop-color="#e0b064" stop-opacity=".6"/><stop offset=".4" stop-color="#e0b064" stop-opacity="0"/></linearGradient>',
    '<filter id="glow" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>',
    `<rect width="${W}" height="${H}" fill="url(#bg)"/>`, '<style>path{vector-effect:non-scaling-stroke;fill:none}</style>'];
  // left silver ribbon: from upper left, sweeping down to the bottom around the middle
  o.push('<g stroke="url(#sl)" stroke-width="1">');
  for (let i = 0; i < 30; i++) { const y0 = 40 + i * 6.2; o.push(`<path d="${path(x => y0 + (H + 40 - y0) * ss((x + 100) / 1050) + 10 * Math.sin(x / 300 + i * .05))}"/>`); }
  o.push('</g>');
  // right silver ribbon: rides above the gold crest and runs out to the top right
  o.push('<g stroke="url(#sr)" stroke-width="1">');
  for (let j = 1; j < 30; j++) o.push(`<path d="${path(x => crest(x, 0) - 7 - j * 6.5 + j * j * 0.08 + 0.03 * j * (x - 1300) * (x > 1300 ? 1 : 0))}"/>`);
  o.push('</g>');
  // silver lines below and right of the crest, running out to the bottom right
  o.push('<g stroke="url(#sr)" stroke-width="1">');
  for (let j = 1; j < 30; j++) o.push(`<path d="${path(x => crest(x, 6) + 22 + j * 7.5 - 0.0004 * j * Math.max(0, x - 1300) ** 2 / 40)}"/>`);
  o.push('</g>');
  // gold crest
  o.push('<g stroke="url(#gc)" filter="url(#glow)">');
  for (let i = 0; i < 12; i++) o.push(`<path stroke-width="${(i % 3 ? 0.9 : 1.6)}" d="${path(x => crest(x, i) + i * 1.9)}"/>`);
  o.push('</g>');
  // gold lines low on the left
  o.push('<g stroke="url(#gb)" filter="url(#glow)">');
  for (let k = 0; k < 7; k++) o.push(`<path stroke-width="${k % 2 ? 0.9 : 1.4}" d="${path(x => H - 18 + k * 4.5 - 40 * Math.exp(-(((x - 120) / 380) ** 2)) + 0.05 * Math.max(0, x - 300))}"/>`);
  o.push('</g></svg>');
    return o.join("") + "\n";
}
const E = [
  ["assets/autobarn.css", [
    [".ab-stats{background:#0b203d url(/assets/img/waves.svg) center/100% 100% no-repeat;color:#fff;border-bottom:4px solid #a97c42}",
     ".ab-stats{background:#0b1a33 url(/assets/img/label-waves.svg) center bottom/cover no-repeat;color:#fff;border-bottom:4px solid #a97c42}"],
    [".ab-stat span{display:block;margin-top:6px;font-size:14.5px;color:#d6dbe6}",
     ".ab-stat span{display:block;margin-top:6px;font-size:14.5px;color:#d6dbe6}\n.ab-stat b,.ab-stat span{text-shadow:0 1px 3px rgba(5,14,30,.85),0 0 12px rgba(5,14,30,.7)}"]]],
  ["assets/autobarn.js", [
    ['<div class="wrap ab-dash">', '<div class="sv-wm" aria-hidden="true"></div><div class="wrap ab-dash">'],
    ['priced for your account."):\n   `<div class="sv-wm" aria-hidden="true"></div><div class="ab-filters">', 'priced for your account."):\n   `<div class="ab-filters">'],
    ['<th class="n">Available</th><th class="n">Price excl. VAT</th><th class="n">VAT ${vatPct}%</th><th class="n">Price incl. VAT</th><th>Your suggested prices excl. VAT, and the brand compared</th>',
     '<th class="n">Price excl. VAT</th><th class="n">VAT ${vatPct}%</th><th class="n">Price incl. VAT</th><th>Your suggested prices excl. VAT, and the brand compared</th><th class="n">Available</th>'],
    ['<td>${esc(r.desc||"")}</td><td class="n">${r.avail>0?num(r.avail):`<span class="ab-dim">${r.order?(r.exp?"Coming soon, "+esc(monthOf(r.exp)):"Coming soon"):"0"}</span>`}</td><td class="n">${esc(money(r.price))}</td>',
     '<td>${esc(r.desc||"")}</td><td class="n">${esc(money(r.price))}</td>'],
    ['+ Add brand</button></td></tr>',
     '+ Add brand</button></td><td class="n">${r.avail>0?num(r.avail):`<span class="ab-dim">${r.order?(r.exp?"Coming soon, "+esc(monthOf(r.exp)):"Coming soon"):"0"}</span>`}</td></tr>'],
    ['Dates are when stock is expected at the warehouse in Kempton Park.', 'Expected is the month stock is due at the warehouse in Kempton Park.'],
    ['esc(r.expected?day(r.expected):"To be confirmed")', 'esc(r.expected?monthOf(r.expected):"To be confirmed")']]],
  ["network/index.html", [["/assets/autobarn.css?v=9\"", "/assets/autobarn.css?v=10\""], ["/assets/autobarn.js?v=14\"", "/assets/autobarn.js?v=15\""]]],
  ["autobarn/index.html", [["/assets/autobarn.css?v=9\"", "/assets/autobarn.css?v=10\""], ["/assets/autobarn.js?v=14\"", "/assets/autobarn.js?v=15\""]]]];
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
fs.writeFileSync("assets/img/label-waves.svg", labelWaves());
if (fs.existsSync("assets/img/waves.svg")) fs.unlinkSync("assets/img/waves.svg");
console.log("Head office: label waves in the figures band, watermark on every tab, Available last, launch months");
