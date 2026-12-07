// DP World InSync page: call the All Star tab and its texts "rebates", not "credit notes".
const fs = require("fs");
const f = "assets/insync.js";
let s = fs.readFileSync(f, "utf8");
const R = [
  ['["allstar","All Star credit notes"]', '["allstar","All Star rebates"]'],
  ['Approved Stravik All Star credit notes for the stores.', 'Approved Stravik All Star rebates for the stores.'],
  ['Unused credit expires 6 months after the credit note date.</p>', 'An unused rebate expires 6 months after the date it was issued.</p>'],
  ['placeholder="Credit note no."', 'placeholder="Rebate ref. no."'],
  ['empty("No All Star credit notes yet"', 'empty("No All Star rebates yet"'],
  ['toast("Enter your credit note number.")', 'toast("Enter your rebate reference number.")'],
  ['"Credit note saved as issued."', '"Rebate saved as issued."'],
  ['wb.addWorksheet("Credit notes")', 'wb.addWorksheet("Rebates")'],
  ['"Amount","Credit note no.","Date"', '"Amount","Rebate ref. no.","Date"'],
];
for (const [a, b] of R) { const n = s.split(a).length - 1; if (n !== 1) throw new Error(f + ": expected 1 match for " + a + ", found " + n); s = s.replace(a, () => b); }
fs.writeFileSync(f, s); console.log("edited " + f);
// load the new copy straight away
{ const h = "insync/index.html", t = fs.readFileSync(h, "utf8"), a = "/assets/insync.js?v=5";
  if (t.split(a).length !== 2) throw new Error(h + ": insync.js?v=5 not found once"); fs.writeFileSync(h, t.replace(a, "/assets/insync.js?v=6")); console.log("edited " + h); }
