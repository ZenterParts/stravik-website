"use strict";
module.exports = {
  id: "allstar-heroes",
  order: 50,
  group: "All Star (Autobarn)",
  title: "Stravik All Star: Heroes",
  short: "All Star: Heroes",
  summary: "For counter staff (All Stars Heroes): signing in with mobile and PIN, their reward, badges and confirming payments.",
  cover: {
    kicker: "Stravik All Star",
    title: "All Star: a guide for Heroes",
    lede: "Every Stravik part you sell at the counter earns you a reward. Here's how to see it.",
    audience: "Counter staff at stores on All Star (All Stars Heroes)",
  },
  html: (K, S, ed) => {
    const m = K.m;
    const signin = K.phone({
      url: "stravikparts.com/allstar/",
      body: `<div class="ph-h">Stravik All Star</div><p class="m-muted">Rewards for the stores that sell Stravik, and for the All Stars Heroes behind the counter.</p>` +
        m.tabs(["Heroes", "Store owners"], 0) + m.field("Mobile number", "082 123 4567") + m.field("PIN", "••••••") + `<div style="margin:2mm 0">${m.btn("Sign in")}</div><p class="m-muted">Your store owner gives you your PIN. Forgotten it? Ask your store owner to set a new one.</p>`,
    });
    const mine = K.phone({
      url: "stravikparts.com/allstar/",
      body: `<div class="ph-h">Sipho</div><div class="m-note"><b>Your reward for February</b><span style="font:700 12pt var(--disp);color:#8a6326">R 412.30</span><br>42 Stravik parts you sold, with the 4% launch booster.<br><span class="m-badge wait">Being checked: approved by the 10th</span></div>
        <div class="ph-sec">Top Hero at your store in February</div><p class="m-muted">1st of 3 Heroes</p><div class="ph-sec">Your badges in Q1 2027</div><div class="m-row" style="color:#b98a45">${[1, 2, 3].map(() => `<span class="m-badge gold" style="padding:.6mm">${K.icon("star")}</span>`).join("")}</div>
        <div class="ph-sec">Store of the Month race</div><p class="m-muted">Your store is leading its class: R 1,000 extra for its Heroes if it stays on top.</p>`,
    });
    return K.cover(Object.assign({ edition: ed }, module.exports.cover)) +
      K.section(1, "What you earn", "Your store shares part of its Stravik sales with the people who sell them.",
        K.boxes([
          { icon: "people", big: "2%", t: "Your share", s: "Every month the Heroes at your store share 2% of the store's Stravik sales, split by who sold what.", navy: 1 },
          { icon: "bolt", big: "4%", t: "Launch booster", s: "In the first 60 days after your store's first Stravik delivery, the share is 4%." },
          { icon: "star", big: "R 1,000", t: "Store of the Month", s: "Extra for the Heroes of the best store in its class. Store of the Quarter adds R 2,500." },
        ]) +
        K.cols(
          K.h3("Make sure your sales count").replace("<h3>", "<h3 style='margin-top:0'>") +
          K.ul(["Your sales count when your name is on them in the store's sales report.", "Use your own name or login on the till, so your sales are matched to you.", "Only Stravik parts count."]),
          K.note("Badges on your page are for fun. They celebrate milestones but don't change your reward."))) +
      K.section(2, "Signing in and your page", "Use your phone. You only need your mobile number and your PIN.",
        K.cols(K.figure(signin, "Sign in with your mobile number and PIN."), K.figure(mine, "Your own page.")) +
        K.steps([
          ["Go to stravikparts.com/allstar/", "On your phone or any computer."],
          ["Enter your mobile number and your 6-digit PIN", "Your store owner adds you and gives you the PIN in person."],
          ["See your page", "Your reward for last month, the parts you sold, your place among your store's Heroes, your badges and the Store of the Month race."],
        ]) +
        K.note("You see only your own rewards: parts, units and your reward. You never see the store's prices.")) +
      K.section(3, "Getting paid", "Your store pays you through payroll once the month is approved.",
        K.flow([
          { icon: "list", t: "Store reports", s: "By the 5th" },
          { icon: "check", t: "Approved", s: "By the 10th" },
          { icon: "money", t: "You're paid", s: "Through payroll, by the 25th" },
          { icon: "check", t: "You confirm", s: "On your page", on: 1 },
        ]) +
        K.cols(
          K.table(["Your page says", "What it means"], [[m.badge("Being checked", "wait"), "Stravik is checking the store's report. It's approved by the 10th."], [m.badge("Approved", "ok"), "Your store pays you through payroll."], ["Paid, to confirm", "Your store has paid you. Confirm it on your page."]]),
          K.steps([
            ["Check your pay slip", "Your All Star amount is paid through your store's payroll."],
            ["Confirm it on your page", "So your store's next credit note isn't held up."],
            ["Something wrong?", "Tell us on your page, for example “not in my pay slip yet”. Your store and Stravik will look at it."],
          ])) +
        K.table(["Problem", "What to do"], [["I forgot my PIN", "Ask your store owner to set a new one."], ["I can't sign in", "Check your mobile number. If your access is switched off, speak to your store owner."], ["My sales are missing", "Ask your store owner to check your name is on them in the sales report."]])) +
      K.back({ edition: ed });
  },
};
