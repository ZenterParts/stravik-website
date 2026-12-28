// Admin: the "Parts & Prices" app is called "Parts" (tile, breadcrumbs, one line of help text). Its address and access stay the same.
const fs=require("fs"),f="admin/m-parts.js";
let s=fs.readFileSync(f,"utf8");
const tile="name: 'Parts & Prices'";
if(s.split(tile).length!==2)throw new Error("tile name not found exactly once");
const n=(s.match(/Parts (&amp;|&) prices/g)||[]).length;
if(n!==10)throw new Error("expected 10 other mentions, found "+n);
s=s.replace(tile,"name: 'Parts'").replace(/Parts (&amp;|&) prices/g,"Parts");
fs.writeFileSync(f,s);
