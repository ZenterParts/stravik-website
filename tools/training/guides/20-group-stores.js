"use strict";
module.exports = {
  id: "group-stores",
  order: 20,
  group: "Stores in a group",
  title: "Stravik for group stores",
  short: "Stores in a group",
  summary: "For stores under a head office (Autobarn, BatteryHQ): registering under the group, the store's product list, ordering and what the head office sees.",
  cover: {
    kicker: "Training guide for customers",
    title: "Stravik for group stores",
    lede: "Register your store under your group, see your range and prices, and send orders that your head office can follow.",
    audience: "Stores that belong to a group, such as Autobarn or BatteryHQ",
  },
  html: (K, S, ed) => {
    const m = K.m;
    const row = (pn, d, oe, ex, vat, inc, av, q) => [`<b>${pn}</b>`, `${d}<div class="m-muted">${oe}</div>`, ex, vat, inc, av, m.qty(q)];
    const list = K.screen({
      url: "stravikparts.com",
      body: m.head("Ridge Auto Spares", "Your Stravik range for South Africa: 214 parts in 7 ranges, first deliveries expected in March 2027. Open a range and set the quantity next to a part to put it in your cart.", "Autobarn") +
        m.wrap(`<div class="m-row" style="margin-bottom:2mm"><div class="m-input" style="flex:1">Part number, description, OE number or vehicle ${K.pin(1)}</div>${m.btn("Open all ranges", "line")}<span class="m-badge gold">${K.icon("cart")} 2 parts in your cart ${K.pin(4)}</span></div>
        <div class="m-sec"><div class="m-sec-h">Filters ${K.pin(2)}<span>57 parts</span></div>` + m.table(["Stravik PN", "Description", "Excl. VAT", "VAT", "Incl. VAT", "Availability", "Qty " + K.pin(3)], [
          row("SOF0102", "Oil filter, spin-on", "OE 15208-65F0E", "R 58.20", "R 8.73", "R 66.93", "<span class='m-muted'>Expected March 2027</span>", 12),
          row("SAF0311", "Air filter, panel", "OE 17801-0Y040", "R 112.40", "R 16.86", "R 129.26", "<span class='m-muted'>Expected March 2027</span>", 4),
          row("SCF0045", "Cabin filter, carbon", "OE 87139-0N010", "R 96.10", "R 14.42", "R 110.52", "<span class='m-muted'>Expected March 2027</span>", 0),
        ]) + `</div><div class="m-sec"><div class="m-sec-h">Gas Springs<span>26 parts</span></div></div><div class="m-sec"><div class="m-sec-h">Ignition Coils<span>19 parts</span></div></div>`),
    });
    const bat = K.screen({
      url: "stravikparts.com/#/dealer",
      body: m.head("Battery Centre Gauteng", null) + m.wrap(`<div class="m-note"><b>Welcome to Stravik</b>Thank you for choosing Stravik. Browse the catalogue to find the parts you need.</div>${m.btn("Open the battery catalogue")}${m.btn("Your cart", "line")}<div style="height:3mm"></div>`),
    });
    return K.cover(Object.assign({ edition: ed }, module.exports.cover)) +
      K.contents([
        ["How groups work", "Your store, your head office and Stravik"],
        ["Create your login", "Starting from your group's page"],
        ["Register your store", "The form, with your group chosen"],
        ["Approval and linking", "How your store is put under your head office"],
        ["Signing in", "Your menu, and passwords"],
        ["Your home page", "Your product list, or your battery catalogue"],
        ["Finding parts", "Catalogues and Find a part"],
        ["Your cart and order requests", "From cart to order number"],
        ["Following your orders", "Statuses, invoices, and what your head office sees"],
        ["All Star and batteries", "Extra programmes for some groups"],
      ], K.tree({ t: "Your head office", s: "Sees every store's orders" }, [{ t: "Your store", s: "Own login, own cart, own orders" }, { t: "Store 2", s: "Own login" }, { t: "Store 3", s: "Own login" }, { t: "Store 4", s: "Not registered yet", dim: 1 }]) +
        K.p("<span style='color:#5b6475;font-size:8.3pt'>The screens in this guide are simplified examples. Part numbers, names and prices in them are made up.</span>")) +

      K.section(1, "How groups work", "Your group has one head office account. Every store in the group has its own Stravik account.",
        K.tree({ t: "Head office account", s: "One account for the group's head office" }, [{ t: "Store account", s: "Registers and orders on its own" }, { t: "Store account", s: "Registers and orders on its own" }, { t: "Store account", s: "Registers and orders on its own" }], { note: "Stravik links each store's account to the group's store list. That is what puts it under the head office." }) +
        K.sees(
          { t: "Your head office sees", items: [["Your store on the group's store list, and whether it's registered", 1], ["Every order you send: the parts, quantities and status", 1], ["The parts your stores order most", 1], ["Your login or password", 0]] },
          { t: "Your store keeps", items: [["Its own login, cart and orders", 1], ["Its own prices, from its own account", 1], ["The ranges on its account", 1], ["Its login and password, private to the store", 1]] }) +
        K.note("Your head office can't order for you, change your orders or see your password. Each store signs in and orders for itself.")) +

      K.section(2, "Create your login", "Start from your group's own page on stravikparts.com.", S.login({ group: "Autobarn" }) +
        K.p("<span style='color:#5b6475;font-size:8.3pt'>The example shows Autobarn. Other groups have their own page with their own name; your head office sends you the link.</span>")) +
      K.section(3, "Register your store", "The same form as every Stravik customer, with your group already chosen.", S.register({ group: "Autobarn" })) +
      K.section(4, "Approval and linking", "We confirm with your head office that your store belongs to the group, then link it.", S.approval({ group: "your group's" })) +
      K.section(5, "Signing in", "Sign in from your group's page or from stravikparts.com. Both take you to the same place.", S.signin({ group: "Autobarn", allstar: 1 })) +

      K.section(6, "Your home page", "What you see depends on your group's agreement with Stravik.",
        K.h3("Your product list (for example Autobarn)").replace("<h3>", "<h3 style='margin-top:0'>") +
        K.figure(list, "") +
        K.legend([
          "Search by part number, description, OE number or vehicle.",
          "One section per range. Open and close it, or choose <b>Open all ranges</b>.",
          "Set the quantity with minus and plus. The part goes straight into your cart.",
          "How many parts are in your cart. Choose it to open the cart.",
        ]) +
        K.cols(K.h3("Battery groups (for example BatteryHQ)").replace("<h3>", "<h3 style='margin-top:0'>") + K.p("Your account is for batteries only. Your account page has <b>Open the battery catalogue</b>, and the Products menu shows Batteries only.") + K.p("In the battery catalogue every battery has your price and an <b>Add to cart</b> button."), K.figure(bat, "A battery-only account."))) +

      K.section(7, "Finding parts", "Besides your product list, the whole site works for you too.", S.browse({})) +
      K.section(8, "Your cart and order requests", "Collect parts in your cart, then send them as one order request.", S.cart({ list: 1 })) +
      K.section(9, "Following your orders", "Every order request moves through these steps.", S.orders({ hq: 1 })) +

      K.section(10, "All Star and batteries", "Two programmes that apply to some groups only.",
        K.boxes([
          { icon: "star", t: "Stravik All Star", s: "For Autobarn stores. Rewards for the store owner and the counter staff (All Stars Heroes) on Stravik sales. Your menu has an <b>All Star</b> link.", navy: 1 },
          { icon: "bolt", t: "Battery warranty", s: "Every Stravik battery must be registered within 24 hours of fitment, by scanning the QR code on the battery." },
          { icon: "people", t: "Your head office", s: "Your head office can tell you whether All Star applies to your group. It does not apply to BatteryHQ." },
        ]) +
        K.p("Ask us for the guides <b>Stravik All Star: store owner guide</b>, <b>Stravik All Star: Heroes</b> and <b>Battery fitment and warranty registration</b>.")) +
      K.back({ edition: ed });
  },
};
