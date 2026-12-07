// Admin Parts & Prices: batteries can be searched by supplier part number.
const fs = require("fs");
const f = "admin/m-parts.js", a = "stravik_batteries_full: ['sv_pn', 'description', 'type', 'series', 'case_size', 'capacity', 'cca', 'sab_numbers', 'origin', 'prefix', 'vehicle_makes']";
const s = fs.readFileSync(f, "utf8"); if (s.split(a).length !== 2) throw new Error("battery search list not found once");
fs.writeFileSync(f, s.replace(a, () => a.slice(0, -1) + ", 'supplier_pn']")); console.log("edited " + f);
