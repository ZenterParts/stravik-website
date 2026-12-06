// Head office guide: a suggested price now needs the brand you compared. Updates the text and the example screen, then
// rebuilds that guide's PDF.
const fs = require("fs");
const { execFileSync } = require("child_process");
const file = "tools/training/guides/30-head-office.js";
let s = fs.readFileSync(file, "utf8");
function rep(from, to) {
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error(file + ": expected the text once, found it " + n + " times: " + from.slice(0, 80)); process.exit(1); }
  s = s.split(from).join(to);
}
rep("Type your suggested price excl. VAT next to a part, or download the list, fill in the “Your suggested price” column and upload it.",
    "Type your suggested price excl. VAT next to a part and the brand you compared it with, or download the list, fill in both columns and upload it.");
rep('m.table(["Stravik PN", "Description", "Excl. VAT", "Incl. VAT", "Your suggested price"], [',
    'm.table(["Stravik PN", "Description", "Excl. VAT", "Incl. VAT", "Your suggested price", "Brand you compared"], [');
rep('border-color:#b98a45;color:#fff">55.00</div>`],',
    'border-color:#b98a45;color:#fff">55.00</div>`, `<div class="m-input" style="width:24mm;background:#16243f;border-color:#b98a45;color:#fff">Brand X</div>`],');
rep('border-color:#2b3a57"></div>`],',
    'border-color:#2b3a57"></div>`, `<div class="m-input" style="width:24mm;background:#16243f;border-color:#2b3a57;color:#8e9bb0">Brand</div>`],');
rep('["Suggest a price", "Type it next to a part, or choose <b>Download price list</b>, fill in the column <b>Your suggested price</b> and choose <b>Upload suggested prices</b>."],',
    '["Suggest a price", "Type it next to a part, with the <b>brand you compared</b> it with. Or choose <b>Download price list</b>, fill in the columns <b>Your suggested price</b> and <b>Brand you compared</b>, and choose <b>Upload suggested prices</b>."],\n            ["Name the brand", "Every suggested price needs the brand you compared. A price without one is marked in red and can\'t be saved until you add it."],');
fs.writeFileSync(file, s);
execFileSync(process.execPath, ["tools/training/build.js", "head-office"], { stdio: "inherit" });
