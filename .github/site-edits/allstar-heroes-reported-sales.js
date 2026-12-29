// All Stars Heroes' reward, back to the Reward Plan: 2% of the store's reported Stravik sales (at the store's buy price, for the
// units invoiced to it), split by salesperson. Reverses allstar-heroes-purchases.js; the launch booster stays off, so it is not mentioned.
const fs = require("fs");
function edit(file, from, to) {
  const s = fs.readFileSync(file, "utf8"); const n = s.split(from).length - 1;
  if (n !== 1) throw new Error(file + ": expected 1 match, found " + n + " for: " + from.slice(0, 90));
  fs.writeFileSync(file, s.replace(from, () => to));
}
const A = "assets/allstar.js", M = "admin/m-allstar.js";
edit(A, "// Heroes share 2% of what the store bought from Stravik in the month (invoiced, excl. VAT), split by each Hero's part of the\n// store's sales;", "// Heroes share 2% of the store's product value every month (the launch booster of the plan is off), split by\n// salesperson;");
edit(A, "share 2% of what the store buys from Stravik every month, by who sold what.</li>", "share 2% of the store's Stravik sales every month, by who sold what.</li>");
edit(A, "Every month the Heroes at your store share 2% of what the store bought from Stravik that month. Your part depends on how much of the store's Stravik sales you made.", "Your reward is 2% of what these parts are worth to your store.");
edit(A, "2% of what your store buys from Stravik each month, split by who sold what. You pay your Heroes", "2% of your store's Stravik sales each month, split by who sold what. You pay your Heroes");
edit(A, " Your Heroes' rewards are 2% of what your store bought from Stravik in that month.</p>", " Your Heroes' rewards are 2% of the product value.</p>");
edit(A, "R.quick={period,parts,rows,bought:Number(q.purchases||0),", "R.quick={period,parts,rows,");
edit(A, "  // the Heroes share 2% of what the store bought from Stravik in the month\n  return {u,v,pool:u>0?Q.bought*0.02:0};", "  // the Heroes get 2% (no launch booster: 5% in total at most, up to 3% for the store)\n  return {u,v,pool:v*0.02};");
edit(A, `</b> product value · \${t.pool>0?\`<b>\${esc(rand(t.pool))}</b> for your Heroes to share (2% of the \${esc(rand(Q.bought))} you bought)\`:"no Heroes' rewards: nothing was invoiced to your store this month"}\``, `</b> product value · about <b>\${esc(rand(t.pool))}</b> for your Heroes\``);
edit(A, `const Q=R.quick,t=qkTotals(),el=`, `const t=qkTotals(),el=`);
edit(A, `</b>\${c.purchases!=null?\` (2% of the <b>\${esc(rand(c.purchases))}</b> your store bought from Stravik that month)\`:""}.`, `</b> (2% of the product value).`);
edit(A, `"Store reward","Bought from Stravik","Heroes' rewards","Report"],widths:[16,8,16,14,14,10,14,18,14,26]`, `"Store reward","Heroes' rewards","Report"],widths:[16,8,16,14,14,10,14,14,26]`);
edit(A, `Number(m.purchases||0),Number(m.pool),`, `Number(m.pool),`);
edit("allstar/index.html", "/assets/allstar.js?v=25", "/assets/allstar.js?v=26");
edit(M, ` + '<div class="small muted">2% of ' + rand(s.report.purchases) + ' bought</div>'`, "");
edit(M, `'2% of ' + rand(d.purchases) + ' bought from Stravik this month</span>'`, `'2% of the product value</span>'`);
edit(M, `(the Heroes\\' rewards: 2% of the store\\'s purchases of the month)`, `(the Heroes\\' rewards: 2% of its reported Stravik sales)`);
edit(M, `'% of month target', 'Bought this month', "Heroes' rewards"`, `'% of month target', "Heroes' rewards"`);
edit(M, `widths: [30, 16, 7, 16, 18, 18, 7, 8, 16, 14, 12, 12, 16, 14, 14,`, `widths: [30, 16, 7, 16, 18, 18, 7, 8, 16, 14, 12, 12, 14, 14,`);
edit(M, `r.purchases == null ? '' : Number(r.purchases), `, "");
