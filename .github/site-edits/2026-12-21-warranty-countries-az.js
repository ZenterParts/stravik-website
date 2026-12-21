// Site edit, 21 Dec 2026: the country list on the warranty form is in alphabetical order, with "Other" last.
// The change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const p = "tools/build-pages.js";
let s = fs.readFileSync(p, "utf8");
const a = `"Seychelles", "Comoros", "Mayotte", "Other"];`;
const b = `"Seychelles", "Comoros", "Mayotte", "Other"].sort((x, y) => (x === "Other") - (y === "Other") || x.localeCompare(y, "en"));`;
if (s.split(a).length !== 2) { console.error("Text not found exactly once in " + p + ": " + a); process.exit(1); }
fs.writeFileSync(p, s.replace(a, () => b));
console.log("Warranty form: countries in alphabetical order");
