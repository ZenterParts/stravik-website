// Site edit, 21 Dec 2026: the voltage limits on the warranty form are shown with symbols, and the three voltage boxes have no example text.
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const p = "tools/build-pages.js";
let s = fs.readFileSync(p, "utf8");
const edits = [
  [`"for example 12.7", `, `"", `],
  [`"for example 10.4", `, `"", `],
  [`"for example 14.2", `, `"", `],
  [`"Pass: 12.5 V or more."`, `"Pass: ≥ 12.5 V"`],
  [`"Pass: 9.6 V or above."`, `"Pass: ≥ 9.6 V"`],
  [`"Pass: 13.8 to 14.7 V. Smart charging or start-stop: lower is accepted when the tester shows Normal. Above 14.8 V: do not fit."`,
   `"Pass: ≥ 13.8 V and ≤ 14.7 V. Smart charging or start-stop: &lt; 13.8 V is accepted when the tester shows Normal. &gt; 14.8 V: do not fit."`]];
for (const [a, b] of edits) {
  if (s.split(a).length !== 2) { console.error("Text not found exactly once in " + p + ": " + a); process.exit(1); }
  s = s.replace(a, () => b);
}
fs.writeFileSync(p, s);
console.log("Warranty form: voltage limits with symbols, no example text");
