// Site edit, 21 Dec 2026: the warranty form keeps only the help texts a fitter needs (limits, what a photo must show, the rules
// that stop a registration). Explanations and repeated instructions are removed.
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const files = {};
const get = p => (files[p] = files[p] || fs.readFileSync(p, "utf8"));
function rep(p, a, b) {
  const s = get(p);
  if (s.split(a).length !== 2) { console.error("Text not found exactly once in " + p + ": " + a.slice(0, 90)); process.exit(1); }
  files[p] = s.replace(a, () => b);
}
const BP = "tools/build-pages.js", WJ = "assets/warranty.js";
rep(BP, `<p class="wsub">Printed in large letters on the battery label, next to the barcode.</p></div>`, `</div>`);
rep(BP, `<p class="wsub">The store creates a PO for each battery it sells. Enter that PO number here: each battery is registered once, with its own PO number.</p></div>`, `</div>`);
rep(BP, `<p class="wsub">The replacement carries only the remaining cover of the original battery, from the original fitment date. Example: 24 months of cover, the original fails at month 8: the replacement is covered for the remaining 16 months.</p></div>`,
`<p class="wsub">The replacement carries only the remaining cover of the original battery.</p></div>`);
rep(BP, `<p class="wsub">Register within 24 hours of fitment. A battery sold over the counter must be fitted and registered within 30 days of the sale.</p></div>`,
`<p class="wsub">Register within 24 hours of fitment and within 30 days of the sale.</p></div>`);
rep(BP, `<p class="wsub">The registration number and the warranty card go to this number.</p></div>`, `</div>`);
rep(BP, `<p class="wsub">Test after fitting the battery, engine warm and loads off, with a battery and system tester with EFB, AGM and start-stop modes, used to the tester maker's procedure. A voltmeter is accepted only on vehicles without start-stop or smart charging. Photograph each reading on the tester or voltmeter screen. Outside any limit: do not fit.</p></div>`,
`<p class="wsub">Outside any limit: do not fit.</p></div>`);
rep(BP, `<p class="wsub">Take every photo on this form live with the phone camera, at this fitment: photos can't be chosen from the gallery. The date and time are recorded on each photo; the location is not. Only Stravik staff see the photos.</p></div>`, `</div>`);
rep(BP, `"Open circuit, before fitting: 12.5 V or more."`, `"Pass: 12.5 V or more."`);
rep(BP, `"The tester or voltmeter screen showing the voltage."`, `""`);
rep(BP, `"The tester screen showing the cranking voltage."`, `""`);
rep(BP, `"The tester or voltmeter screen showing the charging voltage and result."`, `""`);
rep(BP, `"Conventional alternator: 13.8 to 14.7 V. Smart charging or start-stop: lower at idle is normal when the tester shows Normal. Above 14.8 V: do not fit."`,
`"Pass: 13.8 to 14.7 V. Smart charging or start-stop: lower is accepted when the tester shows Normal. Above 14.8 V: do not fit."`);
rep(WJ, `"South Africa: Platinum, 24 months free replacement for every use. Claims are rejected for the wrong application (for example a car battery in a truck, machine or cycling use), excessive use or abnormal wear and tear."`,
`"South Africa: 24 months free replacement."`);
rep(WJ, `"Taxi and commercial use have their own warranty periods (policy section 3). Commercial cover also ends at 100,000 km or 1,500 engine hours."`,
`"Taxi and commercial use have their own warranty periods."`);
for (const [p, s] of Object.entries(files)) fs.writeFileSync(p, s);
console.log("Warranty form: short help texts");
