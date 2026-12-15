// Site edit: All Star for the store owner (assets/allstar.js).
//   - Reports sent: a "Store reward" column next to "Heroes' rewards". A month's store reward is its product value at
//     the tier the store has reached in that quarter (Bronze 1%, Silver 2%, Gold 3%), so the months of a quarter add up
//     to the store's reward for the quarter; it is final when the quarter ends.
//   - One report: the store's reward next to the Heroes' rewards; the Excel breakdown's Months sheet has it too.
//   - Rewards are capped at 5% of product value in total: up to 3% for the store and 2% for the Heroes. The 4% launch
//     booster is withdrawn (the database no longer gives it: private.stravik_as_lines), so the quick report's estimate
//     is 2% too.
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const E = [
  ["assets/allstar.js", [
    ['const calcOf=id=>R.calc&&(R.calc.months||[]).find(m=>String(m.report_id)===String(id));',
     'const calcOf=id=>R.calc&&(R.calc.months||[]).find(m=>String(m.report_id)===String(id));\n' +
     '// the store\'s reward for one month: its product value at the tier reached in that quarter (final when the quarter ends)\n' +
     'const qStartOf=p=>{const m=/^(\\d{4})-(\\d{2})/.exec(p||"");return m?m[1]+"-"+String(Math.floor((+m[2]-1)/3)*3+1).padStart(2,"0")+"-01":"";};\n' +
     'const storeRate=p=>{const q=((R.calc&&R.calc.quarters)||[]).find(x=>String(x.quarter).slice(0,10)===qStartOf(p));return q?Number(q.rate||0):0;};\n' +
     'const storeRew=(r,c)=>!c||c.value_checked==null||r.status==="Rejected"?null:Math.round(Number(c.value_checked)*storeRate(r.period)*100)/100;'],
    ['<th class="n">Product value</th><th class="n">Heroes\' rewards</th><th>Sent</th>',
     '<th class="n">Product value</th><th class="n">Store reward</th><th class="n">Heroes\' rewards</th><th>Sent</th>'],
    ['<td class="n"><b>${esc(rand(c.value_checked))}</b></td><td class="n">${esc(rand(c.pool))}</td><td>${esc(day(r.submitted_at))}</td></tr>`;}).join("")}</tbody></table></div>`:""}',
     '<td class="n"><b>${esc(rand(c.value_checked))}</b></td><td class="n">${esc(rand(storeRew(r,c)))}</td><td class="n">${esc(rand(c.pool))}</td><td>${esc(day(r.submitted_at))}</td></tr>`;}).join("")}</tbody></table></div><p class="dhint">The store reward is at the tier your store has reached in that quarter so far; it is final when the quarter ends.</p>`:""}'],
    ['<p class="ab-lead">Product value <b>${esc(rand(c.value_checked))}</b> · rewards for your Heroes <b>${esc(rand(c.pool))}</b>.${Number(c.not_covered||0)>0.004?` <span class="ab-dim">${esc(rand(c.not_covered))} of what you reported is more than was invoiced to your store, so it does not count.</span>`:""}</p>\n    <div class="ab-scroll"><table class="ab-table"><thead><tr><th>Hero</th>',
     '<p class="ab-lead">Product value <b>${esc(rand(c.value_checked))}</b> · your store\'s reward <b>${esc(rand(storeRew(r,c)))}</b> · rewards for your Heroes <b>${esc(rand(c.pool))}</b>.${Number(c.not_covered||0)>0.004?` <span class="ab-dim">${esc(rand(c.not_covered))} of what you reported is more than was invoiced to your store, so it does not count.</span>`:""}</p>\n    <div class="ab-scroll"><table class="ab-table"><thead><tr><th>Hero</th>'],
    ['{name:"Months",head:["Month","Parts","Reported at your buy price","Product value","Quarter so far","% of target","Heroes\' rewards","Report"],widths:[16,8,16,14,14,10,14,26],\n      rows:(B.months||[]).map(m=>{run+=Number(m.value||0);return [monthName(m.period),Number(m.units),Number(m.reported),Number(m.value),Number(run.toFixed(2)),T?Number((run/T*100).toFixed(1)):"",Number(m.pool),STAT[m.status]||m.status];})},',
     '{name:"Months",head:["Month","Parts","Reported at your buy price","Product value","Quarter so far","% of target","Store reward","Heroes\' rewards","Report"],widths:[16,8,16,14,14,10,14,14,26],\n      rows:(B.months||[]).map(m=>{run+=Number(m.value||0);return [monthName(m.period),Number(m.units),Number(m.reported),Number(m.value),Number(run.toFixed(2)),T?Number((run/T*100).toFixed(1)):"",Number((Number(m.value||0)*(reached?reached.rate:0)).toFixed(2)),Number(m.pool),STAT[m.status]||m.status];})},'],
    ['  const A=R.calc||{},boost=A.first_delivery&&new Date(new Date(A.first_delivery).getTime()+60*864e5)>new Date(Q.period+"-01");\n  return {u,v,pool:v*(boost?0.04:0.02),boost};',
     '  // the Heroes get 2% (no launch booster: 5% in total at most, up to 3% for the store)\n  return {u,v,pool:v*0.02,boost:false};'],
  ]],
  ["allstar/index.html", [['/assets/allstar.js?v=22"', '/assets/allstar.js?v=23"']]],
];
const out = {};
for (const [f, list] of E) {
  let s = fs.readFileSync(f, "utf8");
  for (const [a, b] of list) {
    const n = s.split(a).length - 1;
    if (n !== 1) { console.error(f + ": expected once, found " + n + ": " + a.slice(0, 90)); process.exit(1); }
    s = s.replace(a, () => b);
  }
  out[f] = s;
}
for (const f in out) fs.writeFileSync(f, out[f]);
console.log("All Star: store reward next to the Heroes' rewards; no launch booster");
