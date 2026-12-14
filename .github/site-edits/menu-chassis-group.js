// Products menu: Braking systems and Shock absorbers move under Chassis system, next to Steering & suspension.
// Order: Filters, Electrical, Batteries, Chassis system, Transmission, Engine cooling, Wiper systems.
// The menu shows three columns (family > group > parts), so the groups' deeper lists become plain links.
const fs = require("fs");
const f = "assets/common.js"; let t = fs.readFileSync(f, "utf8");
const OLD = '(function(){const first=["Filters","Electrical","Batteries"],a=first.map(n=>MENU.find(m=>m.name===n)).filter(Boolean);MENU.splice(0,MENU.length,...a,...MENU.filter(m=>!first.includes(m.name)));})();';
const NEW = '(function(){const B=MENU.find(m=>m.name==="Braking systems"),C=MENU.find(m=>m.name==="Chassis system"),S=MENU.find(m=>m.name==="Shock absorbers"),\n' +
  '  flat=k=>k.map(x=>x.kids?Object.assign({},x,{kids:undefined}):x),\n' +
  '  ch={name:"Chassis system",icon:"ball",href:"/#/products",kids:[Object.assign({},B,{kids:flat(B.kids)}),{name:"Steering & suspension",cat:C.cat,href:C.href,kids:C.kids},Object.assign({},S,{kids:flat(S.kids)})]},\n' +
  '  first=["Filters","Electrical","Batteries"],a=first.map(n=>MENU.find(m=>m.name===n)).filter(Boolean),rest=MENU.filter(m=>!first.includes(m.name)&&m!==B&&m!==C&&m!==S);\n' +
  '  MENU.splice(0,MENU.length,...a,ch,...rest);})();';
if (t.split(OLD).length !== 2) throw new Error("menu order code not found");
t = t.replace(OLD, () => NEW);
fs.writeFileSync(f, t); console.log("edited " + f);
