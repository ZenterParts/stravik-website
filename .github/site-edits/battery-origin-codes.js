// Battery catalogue: show the origin as EU / K / TU (Turkey -> K, Tunisia -> TU) everywhere on the website. Stored values stay Hungary / Turkey / Tunisia.
const fs = require("fs");
function edit(f, pairs) { let s = fs.readFileSync(f, "utf8");
  for (const [a, b] of pairs) { const n = s.split(a).length - 1; if (n !== 1) throw new Error(f + ": expected 1 match for " + a.slice(0, 80) + ", found " + n); s = s.replace(a, () => b); }
  fs.writeFileSync(f, s); console.log("edited " + f); }
edit("assets/ecat.js", [
  ['const OR={Hungary:"Made in EU",Turkey:"Made in TR",Tunisia:"Made in TN"};', 'const OR={Hungary:"Made in EU",Turkey:"Made in K",Tunisia:"Made in TU"};'],
  ['const ORG={"Made in EU":"EU","Made in TR":"Turkey","Made in TN":"Tunisia"};', 'const ORG={"Made in EU":"EU","Made in K":"K","Made in TU":"TU"};'],
]);
edit("tools/build-pages.js", [
  ['const btOrigin = o => o === "Hungary" ? "EU" : o;', 'const btOrigin = o => ({ Hungary: "EU", Turkey: "K", Tunisia: "TU" })[o] || o;'],
]);
edit("assets/app.js", [
  ['const batOrigin=o=>o==="Hungary"?"EU":(o||"");', 'const BAT_ORG={Hungary:"EU",Turkey:"K",Tunisia:"TU"};const batOrigin=o=>BAT_ORG[o]||(o||"");'],
  ['o?`<span class="borig">Made in ${esc(o)}</span>`:"";', 'o?`<span class="borig">Made in ${esc(batOrigin(o))}</span>`:"";'],
  ['[["Hungary","EU"],["Turkey","Turkey"],["Tunisia","Tunisia"]]', '[["Hungary","EU"],["Turkey","K"],["Tunisia","TU"]]'],
]);
