// DP World InSync portal: after an order is saved, email the store about the new step (invoiced, dispatched, delivered).
// Edge function stravik-order-status-mail sends each step once; it never blocks the save.
const fs = require("fs");
function edit(f, pairs) { let t = fs.readFileSync(f, "utf8");
  for (const [x, y] of pairs) { const n = t.split(x).length - 1; if (n !== 1) throw new Error(f + ": expected 1 match for " + x.slice(0, 80) + ", found " + n); t = t.replace(x, () => y); }
  fs.writeFileSync(f, t); console.log("edited " + f); }
edit("assets/insync.js", [["  try{const r=must(await C.rpc(\"stravik_dpw_update\",{p}));H.data=must(await C.rpc(\"stravik_dpw_orders\"));stats();paneOrders();toast(no+\" saved: \"+st(r.status));}",
  "  try{const r=must(await C.rpc(\"stravik_dpw_update\",{p}));\n" +
  "    // the store is emailed when its order is invoiced, dispatched or delivered (once per step)\n" +
  "    if(/^(Invoiced|Dispatched|Delivered)$/.test(r.status)){try{C.functions.invoke(\"stravik-order-status-mail\",{body:{order_no:no}}).catch(()=>{});}catch(x){}}\n" +
  "    H.data=must(await C.rpc(\"stravik_dpw_orders\"));stats();paneOrders();toast(no+\" saved: \"+st(r.status)+(/^(Invoiced|Dispatched|Delivered)$/.test(r.status)?\". The store is emailed.\":\"\"));}"]]);
edit("insync/index.html", [["/assets/insync.js?v=6", "/assets/insync.js?v=7"]]);
