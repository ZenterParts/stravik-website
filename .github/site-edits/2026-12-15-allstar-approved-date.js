// Site edit: All Star for the store owner (assets/allstar.js), Reports sent: "Sent" becomes "Sent on" and an
// "Approved on" column follows (approved_at from stravik_sales_setup, only for approved reports).
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const E = [
  ["assets/allstar.js", [
    ['<th class="n">Heroes\' rewards</th><th>Sent</th>', '<th class="n">Heroes\' rewards</th><th>Sent on</th><th>Approved on</th>'],
    ['<td>${esc(day(r.submitted_at))}</td></tr>`;}).join("")}</tbody></table></div><p class="dhint">',
     '<td>${esc(day(r.submitted_at))}</td><td>${r.status==="Approved"&&r.approved_at?esc(day(r.approved_at)):""}</td></tr>`;}).join("")}</tbody></table></div><p class="dhint">'],
  ]],
  ["allstar/index.html", [['/assets/allstar.js?v=23"', '/assets/allstar.js?v=24"']]],
];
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
console.log("All Star: Sent on and Approved on in Reports sent");
