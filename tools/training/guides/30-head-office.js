"use strict";
module.exports = {
  id: "head-office",
  order: 30,
  group: "Head offices",
  title: "Your head office dashboard",
  short: "Head office dashboard",
  summary: "For head office admins: getting the head office account, the dashboard tabs, suggested prices, launch dates and bringing stores on board.",
  cover: {
    kicker: "Training guide for customers",
    title: "Your head office dashboard",
    lede: "Follow every order your stores send to Stravik, see what they buy, check your prices and bring your stores on board.",
    audience: "Head office admins of a store group",
  },
  html: (K, S, ed) => {
    const m = K.m;
    const dash = (tab, inner, pins) => K.screen({
      url: "stravikparts.com/network/?n=…",
      body: `<div class="m-head"><div class="m-eye">Stravik for Autobarn</div><div class="m-h1">Autobarn head office</div><p>Every order your stores send to Stravik, the parts they order, your prices and the launch dates.</p></div>` +
        (pins ? m.stats([["38 of 86", "stores registered " + K.pin(1)], ["24", "stores have ordered"], ["112", "orders"], ["6,840", "units ordered"], ["R 412,730.00", "order value excl. VAT"]]) : "") +
        m.wrap(m.tabs(["Orders", "Stores", "Parts ordered", "Price list", "Launch dates", "All Star"].map((t, i) => i === 0 && pins ? t + " " + K.pin(2) : t), tab) + inner, "navy"),
    });
    const orders = dash(0, `<div class="m-row" style="margin-bottom:2mm">${["All orders", "All stores", "Any status"].map(x => `<div class="m-input sel" style="width:24mm;background-color:#16243f;color:#e8ecf2;border-color:#2b3a57">${x}</div>`).join("")}<div class="m-input" style="flex:1;background:#16243f;border-color:#2b3a57;color:#b3b9c6">Order, PO or part number ${K.pin(3)}</div>${m.btn("Download " + K.pin(4), "line-w")}</div>` +
      m.table(["Order", "Store", "Date", "Units", "Value excl. VAT", "Status"], [
        ["<b>SV-24117</b>", "Autobarn Polokwane", "28 Nov 2026", "48", "R 8,184.78", m.badge("Dispatched", "gold")],
        ["<b>SV-24109</b>", "Autobarn Nelspruit", "27 Nov 2026", "120", "R 21,640.00", m.badge("With fulfilment centre", "wait")],
        ["<b>SV-24052</b>", "Autobarn Bloemfontein", "14 Nov 2026", "20", "R 3,373.91", m.badge("Delivered", "ok")],
      ]), 1);
    const stores = dash(1, m.table(["Store", "Town", "Class", "Account", "Orders", "Units", "Value"], [
      ["Autobarn Polokwane", "Polokwane", "B", m.badge("Registered", "ok"), "14", "860", "R 52,410.00"],
      ["Autobarn Sandton", "Sandton", "A", m.badge("Registered", "ok"), "21", "1,240", "R 78,925.00"],
      ["Autobarn Upington", "Upington", "C", m.badge("Pending", "wait"), "0", "0", "R 0.00"],
      ["Autobarn Kimberley", "Kimberley", "B", m.badge("Not registered"), "", "", ""],
    ]));
    const prices = dash(3, `<p style="color:#c3ccda;margin:0 0 2mm">Tell us where a price should be. Type your suggested price excl. VAT next to a part, or download the list, fill in the “Your suggested price” column and upload it.</p><div class="m-row" style="margin-bottom:2mm"><div class="m-input" style="flex:1;background:#16243f;border-color:#2b3a57;color:#b3b9c6">Part number or description</div>${m.btn("Download price list", "line-w small")}${m.btn("Upload suggested prices", "line-w small")}</div>` +
      m.table(["Stravik PN", "Description", "Excl. VAT", "Incl. VAT", "Your suggested price"], [
        ["<b>SOF0102</b>", "Oil filter, spin-on", "R 58.20", "R 66.93", `<div class="m-input" style="width:20mm;background:#16243f;border-color:#b98a45;color:#fff">55.00</div>`],
        ["<b>SAF0311</b>", "Air filter, panel", "R 112.40", "R 129.26", `<div class="m-input" style="width:20mm;background:#16243f;border-color:#2b3a57"></div>`],
      ]));
    const launch = dash(4, m.table(["Range", "Parts", "Units on order", "Units in stock", "Expected"], [
      ["<b>Filters</b>", "57", "28,300", "0", "16 Mar 2027"], ["<b>Wiper Blades</b>", "26", "15,000", "0", "16 Mar 2027"], ["<b>Bulbs</b>", "47", "65,000", "0", "5 Apr 2027"],
    ]));
    return K.cover(Object.assign({ edition: ed }, module.exports.cover)) +
      K.contents([
        ["Your head office account", "What it is and how you get it"],
        ["Signing in", "Where your dashboard opens"],
        ["The dashboard at a glance", "Headline figures and tabs"],
        ["Orders", "Every order from your stores"],
        ["Stores", "Your store list, registered or not"],
        ["Parts ordered", "What your stores buy"],
        ["Price list and suggested prices", "Your prices, and telling us about the market"],
        ["Launch dates", "When each range lands"],
        ["All Star", "For groups on the programme"],
        ["Bringing your stores on board", "A checklist for your team"],
      ], K.tree({ t: "Head office", s: "Your dashboard" }, [{ t: "Store", s: "Orders" }, { t: "Store", s: "Orders" }, { t: "Store", s: "Orders" }, { t: "Store", s: "Not registered yet", dim: 1 }]) +
        K.p("<span style='color:#5b6475;font-size:8.3pt'>The screens in this guide are simplified examples using Autobarn. Names, numbers and prices in them are made up.</span>")) +

      K.section(1, "Your head office account", "One account for your head office. It follows your stores; each store orders for itself.",
        K.flow([
          { icon: "form", t: "Register", s: "Like any business, choose “No, we are independent”" },
          { icon: "check", t: "We approve", s: "Sales, pricing and final approval" },
          { icon: "building", t: "We set it as head office", s: "Of your group, on our side" },
          { icon: "link", t: "We link your stores", s: "As each store registers" },
          { icon: "chart", t: "Your dashboard opens", on: 1 },
        ]) +
        K.cols(
          K.h3("Getting the account").replace("<h3>", "<h3 style='margin-top:0'>") +
          K.steps([
            ["Create a login and register", "At stravikparts.com, with your head office's details. When the form asks <b>Does your store belong to a group?</b>, choose <b>No, we are independent</b>."],
            ["Tell your Stravik sales manager", "So we know this account is your head office."],
            ["We set it up", "After approval we make the account your group's head office. Next time you sign in, your dashboard opens."],
          ]),
          K.sees(
            { t: "Your dashboard shows", items: [["Every store on your group's list, registered or not", 1], ["Every order your stores send, with parts and status", 1], ["Your price list, and your suggested prices", 1], ["When each range lands in South Africa", 1]] },
            { t: "It doesn't", items: [["Order for a store", 0], ["Change a store's orders or prices", 0], ["Show a store's login or password", 0], ["Show counter staff names or rewards", 0]] }).replace('class="sees"', 'class="sees" style="grid-template-columns:1fr"'))) +

      K.section(2, "Signing in", "Sign in at stravikparts.com, or at your group's own page. Your dashboard opens straight away.", S.signin({ hq: 1, group: "Autobarn" }) +
        K.table(["Group", "Your dashboard address"], [["Autobarn", "stravikparts.com/autobarn/"], ["Other groups", "stravikparts.com/network/?n=<i>your group's code</i> (we send it to you)"]])) +

      K.section(3, "The dashboard at a glance", "Headline figures at the top, and a tab for each part of your business with Stravik.",
        K.figure(orders, "") +
        K.legend([
          "Headline figures: stores registered out of your store list, stores that have ordered, orders, units and order value excl. VAT.",
          "The tabs: Orders, Stores, Parts ordered, Price list, Launch dates and, for groups on the programme, All Star.",
          "Filters and search, on every tab that lists orders or parts.",
          "Download the list you're looking at as an Excel file.",
        ]) + K.note("The figures count every order of the last 18 months that wasn't cancelled.")) +

      K.section(4, "Orders", "Every order your stores send to Stravik.",
        K.cols(
          K.steps([
            ["Choose a period", "All orders, This month, Last month or Last 90 days."],
            ["Narrow it down", "Pick one store or one status, or search by order number, PO or part number."],
            ["Open an order", "Choose a row to see its parts, quantities, prices and delivery details."],
            ["Download", "Saves the orders you're looking at as an Excel file."],
          ]),
          K.table(["Status", "What it means"], [["Submitted", "The store sent the order request."], ["With fulfilment centre", "Being confirmed and picked."], ["Invoiced", "The invoice is issued to the store."], ["Dispatched", "On its way to the store."], ["Delivered", "At the store."], ["Cancelled", "Not going ahead."]]))) +

      K.section(5, "Stores", "Every store on your group's list, registered with Stravik or not.",
        K.figure(stores, "") +
        K.cols(
          K.table(["Account", "What it means"], [[m.badge("Registered", "ok"), "The store has an approved account, linked to your group."], [m.badge("Pending", "wait"), "The store has registered and we're reviewing it."], [m.badge("Not registered"), "The store hasn't registered yet, or we haven't linked it."]]),
          K.p("<b>Class</b> is the store's size band: A metro, B regional hub town, C small town and rural.") + K.p("Orders, units and value count the last 18 months, without cancelled orders."))) +

      K.section(6, "Parts ordered", "What your stores order, by range and by part.",
        K.cols(
          K.steps([
            ["See the totals per range", "Then per part, with the units and value ordered."],
            ["See which stores ordered a part", "Open a part to see its stores."],
            ["Use the same filters", "Period, store, status and search work here too."],
          ]),
          K.tip("Use this tab before a range lands: it shows which parts your stores are ordering most, so you can plan your own stock and promotions."))) +

      K.section(7, "Price list and suggested prices", "Your prices for the South African range, and a way to tell us what the market is doing.",
        K.figure(prices, "") +
        K.cols(
          K.steps([
            ["Check your prices", "Each part with its price excl. VAT, VAT and incl. VAT, by range."],
            ["Suggest a price", "Type it next to a part, or choose <b>Download price list</b>, fill in the column <b>Your suggested price</b> and choose <b>Upload suggested prices</b>."],
            ["Save", "Your suggestions are saved against your account."],
          ]),
          K.note("Suggested prices are market research only. They don't change any price; our pricing team uses them to check our prices against the market.") +
          K.note("The price list shows only the ranges on your account. A range appears once it's in the South Africa range and priced for you."))) +

      K.section(8, "Launch dates", "The Stravik ranges coming to South Africa, in the order they land.",
        K.figure(launch, "Dates are when stock is expected at the warehouse in Kempton Park.") +
        K.p("Only the ranges on your account are shown. When stock arrives, the date changes to <b>In stock</b>.")) +

      K.section(9, "All Star", "Only for groups on Stravik All Star, such as Autobarn.",
        K.cols(
          K.p("The <b>All Star</b> tab shows, for each store: its counter staff registered, its monthly sales reports and its sales this quarter against its target.") +
          K.p("Sales count at the store's buy price, for the parts covered by its invoices.") +
          K.note("You see each store's progress, but not counter staff names or their rewards. Those are between the store owner and their staff."),
          K.boxes([{ icon: "star", t: "Not on All Star?", s: "If your group isn't on the programme, the tab isn't there. BatteryHQ, for example, doesn't take part.", navy: 1 }]).replace('class="k-boxes"', 'class="k-boxes" style="grid-template-columns:1fr"'))) +

      K.section(10, "Bringing your stores on board", "A checklist for your team.",
        K.flow([
          { icon: "link", t: "Share your group's link", s: "Send it to every store" },
          { icon: "user", t: "Each store registers", s: "Its own login and details" },
          { icon: "check", t: "We check with you", s: "That the store is yours" },
          { icon: "store", t: "Store shows Registered", s: "On your Stores tab", on: 1 },
        ]) +
        K.cols(
          K.steps([
            ["Send your stores the link", "Your group's page, and the guide <b>Stravik for group stores</b>."],
            ["Ask each store to register itself", "One account per store, with the store's own email address. A store must not use the head office login."],
            ["Watch the Stores tab", "Pending means we're reviewing the store. Not registered means it hasn't started, or we haven't linked it yet."],
            ["Tell us about changes", "New stores, closed stores or a store missing from your list: tell your Stravik sales manager."],
          ]),
          K.warn("Don't order from the head office account for a store. Orders from your own account don't show on the dashboard; each store should order from its own account.", "Keep orders with the stores"))) +
      K.back({ edition: ed });
  },
};
