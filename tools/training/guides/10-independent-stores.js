"use strict";
module.exports = {
  id: "independent-stores",
  order: 10,
  group: "Independent stores",
  title: "Getting started with Stravik",
  short: "Getting started: independent stores",
  summary: "Register, sign in, find parts, send order requests and follow them to delivery.",
  cover: {
    kicker: "Training guide for customers",
    title: "Getting started with Stravik",
    lede: "Register your business, sign in, find your parts and send your first order on stravikparts.com.",
    audience: "Independent stores and workshops",
  },
  html: (K, S, ed) => {
    const m = K.m;
    const home = K.screen({
      url: "stravikparts.com",
      body: `<div class="m-head"><div class="m-eye">South Africa</div><div class="m-h1">Welcome to Stravik</div><p>Thank you for choosing Stravik. Your product ranges for South Africa are below. Choose a range to see its parts and your prices.</p></div>` +
        m.stats([["214", "parts in the South Africa range " + K.pin(1)], ["7", "product ranges"], ["March 2027", "first deliveries expected"]]) +
        m.wrap(`<div class="m-row" style="justify-content:space-between;margin-bottom:2mm"><div><div class="m-h2" style="margin:0">Your product ranges ${K.pin(2)}</div><span class="m-muted">The ranges launching in South Africa, with the month each is expected.</span></div>${m.btn("Find a part " + K.pin(3), "line")}</div>
          <div class="m-cards">${m.card(K.img("assets/img/filters/card.webp", 360), "Filters", "Air, oil, fuel and cabin filters.", "57 parts · March 2027")}${m.card(K.img("assets/img/wiper-blades/card.webp", 360), "Wiper Blades", "Conventional, flat, hybrid and rear blades.", "26 parts · March 2027")}${m.card(K.img("assets/img/bulbs/card.webp", 360), "Bulbs", "Halogen, miniature, LED and HID bulbs.", "47 parts · April 2027")}</div>`, "paper"),
      h: 98,
    });
    return K.cover(Object.assign({ edition: ed }, module.exports.cover)) +
      K.contents([
        ["How it works", "From your first visit to your first delivery"],
        ["Create your login", "Your email address and password"],
        ["Register your business", "The form and the documents we need"],
        ["Approval", "What we check and how long you wait"],
        ["Signing in", "Your menu, and what to do if you forget your password"],
        ["Your home page", "Your ranges and what's coming"],
        ["Finding parts", "Catalogues, Find a part and part pages"],
        ["Your cart and order requests", "From cart to order number"],
        ["Following your orders", "Statuses, invoices and waybills"],
      ], K.flow([
        { icon: "user", t: "Create a login" },
        { icon: "form", t: "Register" },
        { icon: "check", t: "We approve" },
        { icon: "search", t: "Find parts" },
        { icon: "cart", t: "Send orders" },
        { icon: "truck", t: "We deliver", on: 1 },
      ], "small") + K.p("<span style='color:#5b6475;font-size:8.3pt'>The screens in this guide are simplified examples. Part numbers, names and prices in them are made up.</span>")) +

      K.section(1, "How it works", "Stravik sells to approved trade customers. Your account shows your own prices and lets you send order requests online.",
        K.boxes([
          { icon: "form", t: "Register once", s: "Create a login and tell us about your business. Our team reviews every application." },
          { icon: "tag", t: "See your prices", s: "Once you're approved, every catalogue shows your price list, for the ranges on your account." },
          { icon: "truck", t: "Order online", s: "Send order requests from your cart. Our fulfilment centre confirms, delivers and invoices." },
        ]) +
        K.h3("Who does what") +
        K.flow([
          { icon: "store", t: "Your store", s: "Registers, finds parts and sends order requests" },
          { icon: "tag", t: "Stravik", s: "Approves your account and sets your prices and ranges" },
          { icon: "box", t: "Fulfilment centre", s: "Confirms, picks, invoices and delivers" },
          { icon: "truck", t: "Your store", s: "Receives the parts and the invoice", on: 1 },
        ]) +
        K.h3("What you need before you start") +
        K.ul([
          "An email address your business will keep, for your login and order emails.",
          "Your company registration number (CIPC) and VAT number.",
          "Copies of your CIPC certificate, VAT certificate, proof of business address and a bank confirmation letter (PDF or photo).",
          "Your store address, and any other delivery addresses you use.",
        ]) +
        K.note("Each business has one account with one login. If your business has more than one store under a head office, ask your head office for the group guide instead.")) +

      K.section(2, "Create your login", "Your login is an email address and a password. You use it for everything on stravikparts.com.", S.login({})) +
      K.section(3, "Register your business", "After you confirm your email, the website opens the registration form.", S.register({})) +
      K.section(4, "Approval", "Every application goes through three checks before prices are switched on.", S.approval({})) +
      K.section(5, "Signing in", "Once you're approved, sign in with the same email and password.", S.signin({})) +

      K.section(6, "Your home page", "When you sign in, the home page is built for your account.",
        K.figure(home, "") +
        K.legend([
          "Headline figures: how many parts are in your range, how many ranges, and when the first deliveries are expected (or how many parts are in stock once they land).",
          "One card for each range on your account. Choose a card to open that range's catalogue with your prices.",
          "Find a part searches every range you can order.",
        ]) +
        K.tip("Missing a range you'd like to sell? Ask your Stravik sales manager. Ranges are added to your account by our team.")) +

      K.section(7, "Finding parts", "Three ways to get to the part you need.", S.browse({})) +
      K.section(8, "Your cart and order requests", "Collect parts in your cart, then send them to us as one order request.", S.cart({})) +
      K.section(9, "Following your orders", "Every order request moves through these steps.", S.orders({}) +
        K.h3("Fitting Stravik batteries?") +
        K.p("Every Stravik battery must be registered within 24 hours of fitment for its warranty. Ask us for the guide <b>Battery fitment and warranty registration</b>.")) +
      K.back({ edition: ed });
  },
};
