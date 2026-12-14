// Products menu: Filters, Electrical and Batteries first, then the other families in their usual order.
// "Steering & suspension" is called "Chassis system" in the menu.
const fs = require("fs");
function edit(f, pairs) { let t = fs.readFileSync(f, "utf8");
  for (const [x, y] of pairs) { const n = t.split(x).length - 1; if (n !== 1) throw new Error(f + ": expected 1 match for " + x.slice(0, 80) + ", found " + n); t = t.replace(x, () => y); }
  fs.writeFileSync(f, t); console.log("edited " + f); }
edit("assets/common.js", [
  ['{name:"Steering & suspension",icon:"ball"', '{name:"Chassis system",icon:"ball"'],
  ['kids:[{name:"Wiper blades",href:"/#/wiper-blades"}]}];',
   'kids:[{name:"Wiper blades",href:"/#/wiper-blades"}]}];\n' +
   '// menu order: these families first, the rest after them in the order above\n' +
   '(function(){const first=["Filters","Electrical","Batteries"],a=first.map(n=>MENU.find(m=>m.name===n)).filter(Boolean);MENU.splice(0,MENU.length,...a,...MENU.filter(m=>!first.includes(m.name)));})();'],
]);
