// Phones and computers in dark mode: --ink turns cream there, so blocks with white text keep the fixed Stravik navy.
const fs = require("fs");
function edit(file, from, to) {
  const s = fs.readFileSync(file, "utf8"); const n = s.split(from).length - 1;
  if (n !== 1) throw new Error(file + ": expected 1 match, found " + n + " for: " + from.slice(0, 80));
  fs.writeFileSync(file, s.replace(from, () => to));
}
edit("assets/gate.js", ".sv-note{background:var(--ink,#0b203d);color:#fff;", ".sv-note{background:#15264a;color:#fff;");
edit("assets/site.css", ".band{background:var(--ink);color:#fff;", ".band{background:#15264a;color:#fff;");
edit("assets/site.css", ".details{background:var(--ink);color:#fff;", ".details{background:#15264a;color:#fff;");
edit("assets/stdcat.css", ".sc-guide{border:1px solid #e3ddd1;border-radius:10px;background:#fff;", ".sc-guide{border:1px solid var(--line);border-radius:10px;background:var(--white);");
edit("assets/site.css", "form.enq .wack .wwarn{background:#fff4e5;", "form.enq .wack .wwarn{background:#fff4e5;color:#4a3200;");
fs.appendFileSync("assets/site.css", `
/* dark mode: the Platinum Series heading (batteries page) in a lighter blue */
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) #platinum .brh h2 span{color:#8db8ee !important}}
`);
