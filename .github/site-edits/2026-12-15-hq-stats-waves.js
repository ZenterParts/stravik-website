// Site edit: wavy navy, silver and gold stripes (as on the Stravik battery labels) behind the head office figures band
// (.ab-stats: stores registered, orders, units, order value). Design only, no new information.
// Writes assets/img/waves.svg (generated here: thin silver lines that sweep across, a gold bundle along the bottom
// that rises at both ends, clear of the figures) and uses it as the band's background.
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
function waves() {
  const W = 1600, H = 160, r = v => Math.round(v);
  const path = (f, n = 20) => {
    const p = []; for (let k = 0; k <= n; k++) { const x = W * k / n; p.push([x, f(x)]); }
    let d = "M" + r(p[0][0]) + " " + r(p[0][1]);
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = i > 0 ? p[i - 1] : p[i], p1 = p[i], p2 = p[i + 1], p3 = i + 2 < p.length ? p[i + 2] : p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += "C" + [c1[0], c1[1], c2[0], c2[1], p2[0], p2[1]].map(r).join(" ");
    }
    return d;
  };
  const o = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none">',
    '<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b203d"/><stop offset=".55" stop-color="#0d2445"/><stop offset="1" stop-color="#14305a"/></linearGradient>',
    '<linearGradient id="gd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d3a864" stop-opacity=".15"/><stop offset=".3" stop-color="#e2bd7f" stop-opacity=".85"/><stop offset=".55" stop-color="#d3a864" stop-opacity=".35"/><stop offset=".85" stop-color="#f0d29b" stop-opacity=".95"/><stop offset="1" stop-color="#d3a864" stop-opacity=".5"/></linearGradient>',
    '<linearGradient id="sv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a9bde0" stop-opacity=".32"/><stop offset=".45" stop-color="#a9bde0" stop-opacity=".12"/><stop offset="1" stop-color="#c3d1ea" stop-opacity=".38"/></linearGradient></defs>',
    '<rect width="' + W + '" height="' + H + '" fill="url(#bg)"/>', '<style>path{vector-effect:non-scaling-stroke}</style><g fill="none" stroke="url(#sv)" stroke-width="1">'];
  const TAU = 2 * Math.PI;
  for (let i = 0; i < 26; i++) {
    const b = -40 + i * 9;
    o.push('<path d="' + path(x => b + 40 * Math.sin(TAU * x / W * 0.75 + 0.2 + i * 0.06) + 18 * Math.sin(TAU * x / W * 0.3 + 1.4 + i * 0.03) - 26 * (x / W)) + '"/>');
  }
  o.push('</g><g fill="none" stroke="url(#gd)">');
  for (let i = 0; i < 9; i++) {
    const f = x => H - 14 + i * 3.2 - 12 * Math.sin(TAU * x / W * 0.9 - 0.6 + i * 0.08) - (78 - i * 3) * Math.exp(-(((x - W) / 95) ** 2)) - (62 - i * 3) * Math.exp(-((x / 80) ** 2));
    o.push('<path stroke-width="' + (1.5 - i * 0.1).toFixed(1) + '" d="' + path(f) + '"/>');
  }
  o.push("</g></svg>");
  return o.join("") + "\n";
}
fs.writeFileSync("assets/img/waves.svg", waves());
const E = [
  ["assets/autobarn.css", [[".ab-stats{background:#0b203d;color:#fff;border-bottom:4px solid #a97c42}",
    ".ab-stats{background:#0b203d url(/assets/img/waves.svg) center/100% 100% no-repeat;color:#fff;border-bottom:4px solid #a97c42}"]]],
  ["network/index.html", [["/assets/autobarn.css?v=8\"", "/assets/autobarn.css?v=9\""]]],
  ["autobarn/index.html", [["/assets/autobarn.css?v=8\"", "/assets/autobarn.css?v=9\""]]]];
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
console.log("Head office figures band: wavy Stravik stripes");
