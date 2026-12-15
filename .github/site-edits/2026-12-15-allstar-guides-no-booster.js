// Site edit: the All Star training guides (owners and Heroes) without the 4% launch booster, which is withdrawn:
// rewards are capped at 5% of product value in total, up to 3% for the store and 2% for the Heroes. Rebuilds the two
// guides' PDFs and cover pictures (admin/training/allstar-owners.*, allstar-heroes.*) with tools/training/build.js.
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const cp = require("child_process");
const E = [
  ["tools/training/guides/50-allstar-heroes.js", [
    ['42 Stravik parts you sold, with the 4% launch booster.<br>', '42 Stravik parts you sold.<br>'],
    ['{ icon: "bolt", big: "4%", t: "Launch booster", s: "In the first 60 days after your store\'s first Stravik delivery, the share is 4%." },',
     '{ icon: "bolt", big: "Monthly", t: "Paid every month", s: "Your store owner pays you through payroll once the month\'s sales report is approved." },'],
  ]],
  ["tools/training/guides/40-allstar-owners.js", [
    ['Every month your Heroes share 2% of your Stravik sales, split by who sold what. 4% in the first 60 days after your first delivery.',
     'Every month your Heroes share 2% of your Stravik sales, split by who sold what. With your store\'s reward, never more than 5% in total.'],
  ]],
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
cp.execSync("node tools/training/build.js allstar-owners allstar-heroes", { stdio: "inherit" });
console.log("All Star guides: no launch booster");
