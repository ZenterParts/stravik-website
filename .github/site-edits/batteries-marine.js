// Battery catalogue 2026 (7 Dec 2026): 12 marine batteries join the range. Teach the e-catalogue and the battery page the MAR type.
const fs = require("fs");
function edit(f, pairs) { let s = fs.readFileSync(f, "utf8");
  for (const [a, b, all] of pairs) { const n = s.split(a).length - 1; if (all ? n < 1 : n !== 1) throw new Error(f + ": expected " + (all ? "1+" : "1") + " match for " + a.slice(0, 70) + ", found " + n); s = all ? s.split(a).join(b) : s.replace(a, () => b); }
  fs.writeFileSync(f, s); console.log("edited " + f); }
edit("assets/ecat.js", [
  ['<button type="button" data-t="HDB">Heavy duty <b></b></button></div>', '<button type="button" data-t="HDB">Heavy duty <b></b></button><button type="button" data-t="MAR">Marine <b></b></button></div>'],
  ['<li><b data-n="HDB"></b><span>Heavy duty batteries</span></li>', '<li><b data-n="HDB"></b><span>Heavy duty batteries</span></li>     <li><b data-n="MAR"></b><span>Marine batteries</span></li>'],
  ['const TYPES=[["SMF","SMF"],["EFB","EFB"],["AGM","AGM"],["HDB","Heavy duty"]];', 'const TYPES=[["SMF","SMF"],["EFB","EFB"],["AGM","AGM"],["HDB","Heavy duty"],["MAR","Marine"]];'],
  ['const TNAME={SMF:"SMF battery",EFB:"EFB battery",AGM:"AGM battery",HDB:"Heavy duty battery"};', 'const TNAME={SMF:"SMF battery",EFB:"EFB battery",AGM:"AGM battery",HDB:"Heavy duty battery",MAR:"Marine battery"};'],
  ['const RO=r=>["SMF","EFB","AGM","HDB"].indexOf(r.type)*10+["Platinum Series","Gold Series","Silver Series","EFB-II Start-Stop","EFB Start-Stop","AGM Start-Stop"].indexOf(r.series);', 'const RO=r=>["SMF","EFB","AGM","HDB","MAR"].indexOf(r.type)*10+["Platinum Series","Gold Series","Silver Series","EFB-II Start-Stop","EFB Start-Stop","AGM Start-Stop","Marine"].indexOf(r.series);'],
  ['HDB:"A heavy duty battery for trucks, buses, agricultural and construction equipment. Robust plates and case are designed for high cranking loads, constant vibration and long operating hours."}', 'HDB:"A heavy duty battery for trucks, buses, agricultural and construction equipment. Robust plates and case are designed for high cranking loads, constant vibration and long operating hours.",  MAR:"A dual-purpose marine battery for boats: it starts the engine and powers onboard equipment."}'],
  ['"AGM Start-Stop":"#1d6b3a"};\nconst TECHN={SMF:"SMF technology",EFB:"EFB technology",AGM:"AGM technology",HDB:"Heavy duty"};', '"AGM Start-Stop":"#1d6b3a","Marine":"#0e6e8c"};\nconst TECHN={SMF:"SMF technology",EFB:"EFB technology",AGM:"AGM technology",HDB:"Heavy duty",MAR:"Marine"};'],
  ['["clock","Long operating hours","High capacity for heavy electrical loads."]]};', '["clock","Long operating hours","High capacity for heavy electrical loads."]],  MAR:[["wave","Built for the water","Dual-purpose: engine starting and onboard power."],["bolt","Strong starting","Cranking power for marine engines."],["clock","Onboard power","Capacity for lights, pumps and electronics."]]};'],
  ['"heavy-duty-batteries":"HDB"};', '"heavy-duty-batteries":"HDB","marine-batteries":"MAR"};'],
]);
edit("tools/build-pages.js", [
  ['const btApp = i => i.t === "HDB" ? "Commercial vehicle battery" : "Car battery";', 'const btApp = i => i.t === "HDB" ? "Commercial vehicle battery" : i.t === "MAR" ? "Marine battery" : "Car battery";'],
  ['"EFB Start-Stop": "#2c6db5", "AGM Start-Stop": "#1d6b3a" };', '"EFB Start-Stop": "#2c6db5", "AGM Start-Stop": "#1d6b3a", "Marine": "#0e6e8c" };'],
  ['const BT_TECH = { SMF: "SMF technology", EFB: "EFB technology", AGM: "AGM technology", HDB: "Heavy duty" };', 'const BT_TECH = { SMF: "SMF technology", EFB: "EFB technology", AGM: "AGM technology", HDB: "Heavy duty", MAR: "Marine" };'],
  ['const car = BT.filter(i => i.t !== "HDB"), cv = BT.filter(i => i.t === "HDB");', 'const car = BT.filter(i => i.t !== "HDB" && i.t !== "MAR"), cv = BT.filter(i => i.t === "HDB");'],
  ['const TORD = { SMF: 0, EFB: 1, AGM: 2, HDB: 3 };', 'const TORD = { SMF: 0, EFB: 1, AGM: 2, HDB: 3, MAR: 4 };'],
  ['["agm", "AGM Start-Stop", i => i.t === "AGM", "?type=AGM"]]', '["agm", "AGM Start-Stop", i => i.t === "AGM", "?type=AGM"], ["marine", "Marine", i => i.t === "MAR", "?type=MAR"]]'],
  ['["HDB", "Heavy duty", "Trucks, buses, tractors, construction and agricultural equipment."]]', '["HDB", "Heavy duty", "Trucks, buses, tractors, construction and agricultural equipment."], ["MAR", "Marine", "Dual-purpose batteries for boats: engine starting and onboard power."]]'],
]);
edit("assets/site.css", [['.btc.hdb{border-top-color:#4a3d8a}', '.btc.hdb{border-top-color:#4a3d8a}.btc.mar{border-top-color:#0e6e8c}']]);
