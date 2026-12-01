// Head office guide: no All Star. Not every head office's group is on the programme, so the guide leaves it out: no All Star
// section, no All Star tab in the example screens. Then rebuilds that guide's PDF.
const fs = require("fs");
const { execFileSync } = require("child_process");
const file = "tools/training/guides/30-head-office.js";
let s = fs.readFileSync(file, "utf8");
function rep(from, to) {
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error(file + ": expected the text once, found it " + n + " times: " + from.slice(0, 80)); process.exit(1); }
  s = s.split(from).join(to);
}
rep('"Price list", "Launch dates", "All Star"].map(', '"Price list", "Launch dates"].map(');
rep('        ["All Star", "For groups on the programme"],\n', '');
rep(', ["Show counter staff names or rewards", 0]]', ']');
rep('"The tabs: Orders, Stores, Parts ordered, Price list, Launch dates and, for groups on the programme, All Star."', '"The tabs: Orders, Stores, Parts ordered, Price list and Launch dates."');
const a = s.indexOf('      K.section(9, "All Star"'), b = s.indexOf('      K.section(10, "Bringing your stores on board"');
if (a < 0 || b < a) { console.error(file + ": All Star section not found"); process.exit(1); }
s = s.slice(0, a) + s.slice(b).replace('K.section(10, "Bringing your stores on board"', 'K.section(9, "Bringing your stores on board"');
if (/all star/i.test(s)) { console.error(file + ": All Star is still mentioned"); process.exit(1); }
fs.writeFileSync(file, s);
execFileSync(process.execPath, ["tools/training/build.js", "head-office"], { stdio: "inherit" });
