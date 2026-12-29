// All Stars Heroes' reward (29 Dec 2026): 2% of what the store bought from Stravik in the month, split by each Hero's part of the
// store's sales. The figures come from the database (private.stravik_as_lines); this changes the wording, the quick-entry estimate,
// and shows the month's purchases next to the reward.
const fs = require("fs");
function edit(file, from, to) {
  const s = fs.readFileSync(file, "utf8"); const n = s.split(from).length - 1;
  if (n !== 1) throw new Error(file + ": expected 1 match, found " + n + " for: " + from.slice(0, 90));
  fs.writeFileSync(file, s.replace(from, () => to));
}
const A = "assets/allstar.js", M = "admin/m-allstar.js";
edit(A, "// Heroes share 2% of the store's product value every month (4% in the first 60 days after the first delivery), split by\n// salesperson;", "// Heroes share 2% of what the store bought from Stravik in the month (invoiced, excl. VAT), split by each Hero's part of the\n// store's sales;");
edit(A, "share 2% of the store's Stravik sales every month, by who sold what. 4% in the first 60 days.</li>", "share 2% of what the store buys from Stravik every month, by who sold what.</li>");
edit(A, `<p class="dhint">Your reward is \${last.booster?"4%":"2%"} of what these parts are worth to your store.</p>`, `<p class="dhint">Every month the Heroes at your store share 2% of what the store bought from Stravik that month. Your part depends on how much of the store's Stravik sales you made.</p>`);
edit(A, `\${last.booster?", with the 4% launch booster":""}`, "");
edit(A, `You pay your Heroes through payroll once the month is approved. Each Hero sees`, `2% of what your store buys from Stravik each month, split by who sold what. You pay your Heroes through payroll once the month is approved. Each Hero sees`);
edit(A, `it is final when the quarter ends.</p>`, `it is final when the quarter ends. Your Heroes' rewards are 2% of what your store bought from Stravik in that month.</p>`);
edit(A, `R.quick={period,parts,rows,`, `R.quick={period,parts,rows,bought:Number(q.purchases||0),`);
edit(A, "  // the Heroes get 2% (no launch booster: 5% in total at most, up to 3% for the store)\n  return {u,v,pool:v*0.02,boost:false};", "  // the Heroes share 2% of what the store bought from Stravik in the month\n  return {u,v,pool:u>0?Q.bought*0.02:0};");
edit(A, `</b> product value · about <b>\${esc(rand(t.pool))}</b> for your Heroes\``, `</b> product value · \${t.pool>0?\`<b>\${esc(rand(t.pool))}</b> for your Heroes to share (2% of the \${esc(rand(Q.bought))} you bought)\`:"no Heroes' rewards: nothing was invoiced to your store this month"}\``);
edit(A, `const t=qkTotals(),el=app.querySelector("#qksave");if(!el)return;`, `const Q=R.quick,t=qkTotals(),el=app.querySelector("#qksave");if(!el)return;`);
edit(A, `rewards for your Heroes <b>\${esc(rand(c.pool))}</b>.`, `rewards for your Heroes <b>\${esc(rand(c.pool))}</b>\${c.purchases!=null?\` (2% of the <b>\${esc(rand(c.purchases))}</b> your store bought from Stravik that month)\`:""}.`);
edit(A, `"Store reward","Heroes' rewards","Report"],widths:[16,8,16,14,14,10,14,14,26]`, `"Store reward","Bought from Stravik","Heroes' rewards","Report"],widths:[16,8,16,14,14,10,14,18,14,26]`);
edit(A, `.toFixed(2)),Number(m.pool),STAT[m.status]||m.status];`, `.toFixed(2)),Number(m.purchases||0),Number(m.pool),STAT[m.status]||m.status];`);
edit("allstar/index.html", "/assets/allstar.js?v=24", "/assets/allstar.js?v=25");
edit(M, `rand(s.report.pool) + (s.report.booster ? ' <span class="small muted">4%</span>' : '') : ''`, `rand(s.report.pool) + '<div class="small muted">2% of ' + rand(s.report.purchases) + ' bought</div>' : ''`);
edit(M, `(m.booster ? '4% launch booster' : '2%') + '</span>'`, `'2% of ' + rand(d.purchases) + ' bought from Stravik this month</span>'`);
edit(M, `monthly credit note (counter pool and launch booster).`, `monthly credit note (the Heroes\\' rewards: 2% of the store\\'s purchases of the month).`);
edit(M, `'Zenter funded (booster, awards)'`, `'Zenter funded (awards)'`);
edit(M, `'% of month target', "Heroes' rewards", 'Not linked to a Hero'`, `'% of month target', 'Bought this month', "Heroes' rewards", 'Not linked to a Hero'`);
edit(M, `widths: [30, 16, 7, 16, 18, 18, 7, 8, 16, 14, 12, 12, 14, 14,`, `widths: [30, 16, 7, 16, 18, 18, 7, 8, 16, 14, 12, 12, 16, 14, 14,`);
edit(M, `r.pct == null ? '' : Number(r.pct), r.pool == null`, `r.pct == null ? '' : Number(r.pct), r.purchases == null ? '' : Number(r.purchases), r.pool == null`);
