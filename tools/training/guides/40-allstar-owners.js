"use strict";
module.exports = {
  id: "allstar-owners",
  order: 40,
  group: "All Star",
  title: "Stravik All Star: store owner guide",
  short: "All Star: store owners",
  summary: "For store owners on All Star: the rewards, adding Heroes, the monthly sales report, statements and paying Heroes.",
  cover: {
    kicker: "Stravik All Star",
    title: "All Star: store owner guide",
    lede: "Earn rewards on every Stravik part your store sells, and reward the counter team who sell them.",
    audience: "Store owners in groups on the All Star programme",
  },
  html: (K, S, ed) => {
    const m = K.m;
    const page = K.screen({
      url: "stravikparts.com/allstar/",
      body: `<div class="m-head"><div class="m-eye">Your store · Q1 2027</div><div class="m-h1">Ridge Auto Spares</div><p>72% of your quarterly target of R 180,000 · 41 days left in Q1 2027.</p></div>` +
        m.wrap(`<div class="m-grid2"><div><div class="m-h2">The quarter so far ${K.pin(1)}</div>
          <div style="display:flex;align-items:flex-end;gap:3mm;height:26mm;border-bottom:.3mm solid #c9ced8;position:relative">
            <div style="position:absolute;left:0;right:0;bottom:15.6mm;border-top:.3mm dashed #a0663c"></div><div style="position:absolute;left:0;right:0;bottom:26mm;border-top:.3mm dashed #8b96a6"></div>
            <div style="width:12mm;height:9mm;background:#b98a45;border-radius:.6mm .6mm 0 0"></div><div style="width:12mm;height:18.7mm;background:#b98a45;border-radius:.6mm .6mm 0 0"></div><div style="width:12mm;height:4mm;background:#e2ddd2;border-radius:.6mm .6mm 0 0"></div></div>
          <div class="m-row m-muted" style="gap:6.5mm;margin-top:.8mm"><span>Jan</span><span>Feb</span><span>Mar</span></div>
          <p class="m-muted" style="margin-top:1.4mm">Nice one. Silver is next: R 50,400 to go.</p></div>
          <div><div class="m-h2">This month ${K.pin(2)}</div><div class="m-note"><b>February sales report</b>By the 5th, tell us how many Stravik parts you sold last month, and which Hero sold them.</div>${m.btn("Send February")}${m.btn("Heroes " + K.pin(3), "line")}</div></div>
          <div class="m-h2" style="margin-top:3mm">All Stars Heroes ${K.pin(4)}</div><div class="m-cards">${["Sipho", "Lerato", "Johan"].map((n, i) => `<div class="m-card"><b>${n}</b><p>${[42, 31, 18][i]} parts · R ${["412.30", "298.60", "171.40"][i]} reward</p><span class="m-link">How it adds up</span></div>`).join("")}</div>`),
    });
    const heroes = K.screen({
      url: "stravikparts.com/allstar/",
      top: true,
      body: m.wrap(`<div class="m-h2">Heroes</div><p class="m-muted">Add each person who sells at your counter, with their own mobile number and a 6-digit PIN you give them in person. They sign in at stravikparts.com/allstar/ and see only their own rewards.</p>
        <div class="m-form" style="grid-template-columns:1fr 1fr 1fr 1fr">${m.field("Full name", "Sipho Dlamini")}${m.field("Mobile number", "082 123 4567")}${m.field("6-digit PIN", "••••••")}${m.field("Name in sales report (optional)", "SIPHO D")}</div><div style="margin-top:2mm">${m.btn("Add Hero")}</div>`),
    });
    return K.cover(Object.assign({ edition: ed, photo: "assets/img/home-parts.webp" }, module.exports.cover)) +
      K.contents([
        ["What All Star is", "Three rewards on your Stravik sales"],
        ["How sales count", "Product value, and what counts"],
        ["Signing in", "Your All Star page"],
        ["Adding your Heroes", "Your counter team, with a PIN each"],
        ["The monthly sales report", "By the 5th of every month"],
        ["Statements and paying your Heroes", "Credit notes and payroll"],
        ["Your month at a glance", "The All Star calendar"],
        ["Questions", "What to do when something's not right"],
      ], K.ladder([
        { cls: "bronze", name: "Bronze", at: "60% of target", pct: "1%", text: "of the quarter's sales", h: "34%" },
        { cls: "silver", name: "Silver", at: "100% of target", pct: "2%", text: "of the quarter's sales", h: "58%" },
        { cls: "gold", name: "Gold", at: "150% of target", pct: "3%", text: "of the quarter's sales", h: "82%" },
      ])) +

      K.section(1, "What All Star is", "Rewards for stores that sell Stravik, and for the All Stars Heroes behind the counter.",
        K.boxes([
          { icon: "store", big: "1–3%", t: "Your store's reward", s: "On all your Stravik sales of the quarter: 1% at Bronze, 2% at Silver, 3% at Gold.", navy: 1 },
          { icon: "people", big: "2%", t: "Your Heroes' share", s: "Every month your Heroes share 2% of what your store bought from Stravik that month, split by who sold what." },
          { icon: "star", big: "R 1,000", t: "Store of the Month", s: "For the Heroes of the best store in each class. Store of the Quarter adds R 2,500." },
        ]) +
        K.h3("Your quarterly target") +
        K.ladder([
          { cls: "bronze", name: "Bronze", at: "60% of your target", pct: "1%", text: "on all Stravik sales of the quarter", h: "34%" },
          { cls: "silver", name: "Silver", at: "100% of your target", pct: "2%", text: "on all Stravik sales of the quarter", h: "58%" },
          { cls: "gold", name: "Gold", at: "150% of your target", pct: "3%", text: "on all Stravik sales of the quarter", h: "82%" },
        ]) +
        K.note("Store of the Month and Store of the Quarter go to the store with the highest percentage of its target in its class. Classes are A metro, B regional hub town, C small town and rural, so stores compete with stores like them.")) +

      K.section(2, "How sales count", "Your store's reward is worked out on product value. Your Heroes' rewards are worked out on what you buy.",
        K.boxes([
          { icon: "list", t: "Units you report", s: "In your monthly sales report: how many of each Stravik part you sold." },
          { icon: "tag", t: "× your buy price", s: "The price you pay Stravik for that part." },
          { icon: "invoice", t: "Invoiced to your store", s: "Only parts that were invoiced to your store count. You can't report more than you bought.", navy: 1 },
        ]) +
        K.cols(
          K.p("<b>Product value</b> = units you report × your buy price, for the units invoiced to your store.") +
          K.p("If you report more of a part than was invoiced to you, the extra doesn't count. Your page tells you when that happens.") +
          K.p("<b>Heroes' rewards</b> = 2% of what Stravik invoiced to your store in the month (excluding VAT). Each Hero gets the same part of it as their part of your sales. In a month with no purchases there is no Heroes' reward."),
          K.tip("Report every month, even a quiet one. Without a report, your Heroes get nothing for that month, and your store is not in the Store of the Month race."))) +

      K.section(3, "Signing in", "All Star uses your normal Stravik login.",
        K.cols(
          K.steps([
            ["Go to stravikparts.com/allstar/", "Or choose <b>All Star</b> in the person icon menu when you're signed in."],
            ["Store owners: email and password", "The same login you use to order."],
            ["Heroes: mobile number and PIN", "Your counter staff sign in with their own mobile number and the 6-digit PIN you give them."],
          ]),
          K.note("All Star is for stores in a group that takes part. If your page says your store isn't part of it, contact your Stravik sales manager."))) +

      K.section(4, "Adding your Heroes", "Every person who sells at your counter can be an All Stars Hero.",
        K.figure(heroes, "") +
        K.cols(
          K.steps([
            ["Choose Heroes", "On your All Star page."],
            ["Add each person", "Their full name, their own mobile number and a 6-digit PIN."],
            ["Name in sales report", "Optional: the name your POS prints for them, so their sales are matched to them automatically."],
            ["Give them the PIN in person", "They sign in at stravikparts.com/allstar/ with their mobile number and PIN."],
          ]),
          K.table(["You can", "What happens"], [["Set a new PIN", "Their old PIN stops working straight away. Give them the new one in person."], ["Switch a Hero off", "They can no longer sign in. Their past sales and rewards stay on record."], ["Switch them on again", "They can sign in with their PIN again."], ["Add a photo", "Shown on their own page and their card."]]) +
          K.note("Each Hero sees only their own rewards: parts, units and their reward. They never see your buy prices or product values."))) +

      K.section(5, "The monthly sales report", "By the 5th, tell us how many Stravik parts you sold last month, and which Hero sold them.",
        K.figure(page, "") +
        K.legend(["Your quarter so far, month by month, against Bronze, Silver and Gold.", "The report for last month, with its deadline.", "Your Heroes: add, edit, new PIN, switch off or on.", "A card for each Hero with their parts and reward."]) +
        K.boxes([
          { icon: "list", t: "Type it in", s: "We list the Stravik parts invoiced to your store. Type how many you sold, and for which Hero. No file needed." },
          { icon: "upload", t: "Upload your POS file", s: "Export last month's sales from your POS (Excel or CSV) and drop the file on the page. Your own codes are matched once and remembered." },
          { icon: "clock", t: "Change it if needed", s: "Sending a month again replaces that month's report until it's approved. After that, ask for a correction under Reports sent.", navy: 1 },
        ])) +

      K.section(6, "Statements and paying your Heroes", "No cash is paid out. Rewards come as credit notes, and you pay your Heroes through payroll.",
        K.flow([
          { icon: "list", t: "You report", s: "By the 5th" },
          { icon: "check", t: "Stravik checks", s: "Approved by the 10th" },
          { icon: "invoice", t: "Credit note", s: "From DP World InSync, set against your next order" },
          { icon: "money", t: "You pay your Heroes", s: "Through payroll, by the 25th" },
          { icon: "check", t: "Heroes confirm", s: "On their own page", on: 1 },
        ]) +
        K.cols(
          K.steps([
            ["Each approved month becomes a statement", "It shows your store's reward and each Hero's amount. You can print it."],
            ["Your credit note", "DP World InSync issues it and sets it against your next order. Unused credit expires on the date shown on your page."],
            ["Pay each Hero", "Through your payroll, by the 25th. Then mark them as paid on your All Star page."],
            ["Your Heroes confirm", "Each Hero confirms the payment on their own page."],
          ]),
          K.warn("While a Hero's payment is overdue or not confirmed, your next credit note waits. Pay by the 25th and ask your Heroes to confirm.", "Keep payments on time"))) +

      K.section(7, "Your month at a glance", "The same dates every month.",
        K.month([[5, "Report due", "Last month's sales report"], [10, "Approved", "Stravik checks your report"], [25, "Pay Heroes", "Through payroll, then mark paid"]], "Store of the Month is decided on each month's approved reports; Store of the Quarter at the end of each quarter.") +
        K.table(["When", "Who", "What"], [
          ["1st to 5th", "Store owner", "Send last month's sales report: parts sold and which Hero sold them."],
          ["By the 10th", "Stravik", "Checks the report against your invoices and approves it."],
          ["After approval", "DP World InSync", "Issues your credit note, set against your next order."],
          ["By the 25th", "Store owner", "Pays each Hero's share through payroll and marks it paid."],
          ["After payment", "Heroes", "Confirm the payment on their own page."],
        ])) +

      K.section(8, "Questions", "",
        K.table(["Question", "Answer"], [
          ["A part I sold isn't on the list", "Only parts invoiced to your store are listed. Choose <b>Add a part that is not on this list</b>, or check it was invoiced to you."],
          ["Some sales have no Hero's name", "Your page shows parts without a Hero's name. Choose the Hero for them when you next send or correct a report."],
          ["A Hero forgot their PIN", "Set a new PIN for them under Heroes and give it to them in person."],
          ["A Hero left", "Switch them off. Their past sales and rewards stay on record."],
          ["I sent the wrong numbers", "Send the month again before it's approved, or ask for a correction under Reports sent."],
          ["My credit note is on hold", "Your page says why: usually a Hero's payment that's overdue or not confirmed."],
        ])) +
      K.back({ edition: ed });
  },
};
