"use strict";
module.exports = {
  id: "staff-onboarding",
  order: 70,
  group: "Stravik staff",
  internal: true,
  title: "Onboarding customer accounts",
  short: "Staff: onboarding customer accounts",
  summary: "For Stravik staff: account types, the three approval steps, price groups and catalogues, networks and linking stores, and which guide to send.",
  cover: {
    kicker: "Internal guide for Stravik staff",
    title: "Onboarding customer accounts",
    lede: "Approve customers, set their prices and catalogues, and put stores under their head office.",
    audience: "Stravik staff who approve and set up customer accounts",
  },
  html: (K, S, ed) => {
    const m = K.m;
    return K.cover(Object.assign({ edition: ed }, module.exports.cover)) +
      K.contents([
        ["Three kinds of account", "Independent store, store in a group, head office"],
        ["Approval", "Sales, pricing and final approval"],
        ["Price group and catalogues", "What the customer sees and orders"],
        ["Networks", "Setting up a group and its head office"],
        ["Linking stores", "Putting a store under its head office"],
        ["Checklists", "Step by step for each kind of account"],
        ["Which guide to send", "The training PDFs for each customer"],
      ], K.tree({ t: "Head office", s: "Network: one per group" }, [{ t: "Store", s: "Linked" }, { t: "Store", s: "Linked" }, { t: "Store", s: "Chose the group, not linked yet", dim: 1 }])) +

      K.section(1, "Three kinds of account", "Every customer registers the same way. What makes the difference is what we do in the admin site.",
        K.table(["Account", "How it's set up", "Lands on, after signing in"], [
          ["Independent store", "Registers and chooses “No, we are independent”. Approved in the usual three steps.", "The normal site. South African accounts on an SA price group get the South Africa welcome page."],
          ["Store in a group", "Registers, ideally from the group's page, and chooses the group. After approval we link it to the group's store list.", "Its own product list (for example Autobarn), or the catalogue its price group allows."],
          ["Head office", "Registers as independent. We set it as the network's head office under Networks → Head office and targets.", "The head office dashboard: /autobarn/ for Autobarn, /network/?n=&lt;code&gt; for other groups."],
        ]) +
        K.note("Everyone uses one kind of login: an email address and a password. The website sends each account to the right page after it signs in.")) +

      K.section(2, "Approval", "Customers → open the account → the step's button. Who may approve each step is set under Settings.",
        K.flow([
          { icon: "form", t: "Customer sends the form", s: "Status Pending" },
          { icon: "check", t: "1. Sales team", s: "Business details and documents; for a group store, confirm with the head office" },
          { icon: "tag", t: "2. Pricing team", s: "Price group and catalogues" },
          { icon: "shield", t: "3. Final approval", s: "Account switched on" },
          { icon: "mail", t: "Customer emailed", on: 1 },
        ]) +
        K.cols(
          K.steps([
            ["Sales approval", "Check the details and documents (CIPC, VAT, proof of address, bank letter). Leave a note for the next approver if needed."],
            ["Pricing approval", "Choose the price group and tick the catalogues. The preview shows exactly the prices this customer would see."],
            ["Final approval", "Approve the customer. They get an email and can sign in and order."],
          ]),
          K.table(["Action", "When"], [["Reject (send back)", "Something is missing or wrong. Write what to fix: the customer's account shows “Needs changes” with your note."], ["Put on hold", "Pause ordering on an approved account."], ["Reopen", "Start approval again at the sales team."]]))) +

      K.section(3, "Price group and catalogues", "Chosen at pricing approval, and changed later with Change price group or Edit details.",
        K.cols(
          K.p("<b>The price group</b> decides the price list. Some groups cover one range only, for example <b>Preferred distributor – batteries</b>.") +
          K.p("<b>The Catalogues tick-boxes</b> narrow it further, to the ranges this customer may see and order. They can only narrow what the price group allows.") +
          K.note("With the site-wide setting <b>priced only</b> on (Settings), customers see only the ranges and parts they have a price for. Keep it on."),
          K.table(["The customer sees", "Comes from"], [["Prices", "Their price group, only for the ticked catalogues"], ["Products menu and Products page", "Only their catalogues"], ["Parts in a catalogue", "Only parts with a price for them"], ["South Africa home page cards", "One per allowed catalogue"], ["Head office Launch dates", "Only the head office's own catalogues"]]))) +

      K.section(4, "Networks", "A network is a group of stores with one head office, such as Autobarn or BatteryHQ. Only the data team can change networks.",
        K.steps([
          ["Networks → New network", "Network name, code, Test network and All Star. The code is the network's short name in its login page address (/network/?n=&lt;code&gt;) and can't be changed later."],
          ["Head office and targets", "Choose the head office account (it can still be pending approval), and for All Star networks the annual sell-out budget and class weights."],
          ["Add the stores", "New store for each store: name, town, class (A metro, B regional hub town, C small town and rural), field team member, and its customer account once it has one."],
        ]) +
        K.table(["Setting", "What it does"], [
          ["Test network", "Only test accounts can be its head office and stores. Test networks don't appear in the registration form for new customers."],
          ["All Star", "Whether its stores take part in All Star. Off for BatteryHQ: no All Star link for its stores and no All Star tab for its head office."],
          ["Login page", "The network's own page: stravikparts.com/autobarn/ for Autobarn, stravikparts.com/network/?n=&lt;code&gt; for the others. Send it to the group's stores."],
        ])) +

      K.section(5, "Linking stores", "Linking a store to its row on the network's store list puts the account under the head office.",
        K.cols(
          K.h3("Two ways to link").replace("<h3>", "<h3 style='margin-top:0'>") +
          K.steps([
            ["From Customers", "Open the account. The Group box says “Chose BatteryHQ when registering. Not linked to the store list yet.” Pick its row, or add it as a new store, and choose Link."],
            ["From Networks", "Open the network, open the store's row (or New store) and choose the customer account. Works for any account, even one that registered as independent."],
          ]) + K.note("Both change the same store list. A change in one place shows in the other straight away (reload a page that's already open)."),
          K.h3("Rules the system enforces").replace("<h3>", "<h3 style='margin-top:0'>") +
          K.ul(["An account can be on one store list only. Moving it moves it to the other head office.", "A head office can't also be a store.", "Test accounts go in test networks, real accounts in real networks.", "Taking an account off the list takes it out from under the head office.", "A pending account can be linked at any time. Link it at the sales step, once the head office confirms the store."]))) +

      K.section(6, "Checklists", "",
        K.cols(
          K.h3("Independent store").replace("<h3>", "<h3 style='margin-top:0'>") + K.ul(["Registered as independent", "Sales: details and documents checked", "Pricing: price group and catalogues", "Final approval", "Send <b>Getting started with Stravik</b>"]) +
          K.h3("Store in a group") + K.ul(["Registered with the group chosen", "Sales: confirmed with the head office", "Linked to its row on the store list", "Pricing: the group's price group (batteries only for BatteryHQ)", "Final approval", "Send <b>Stravik for group stores</b>, and the All Star or battery guides if they apply"]),
          K.h3("Head office").replace("<h3>", "<h3 style='margin-top:0'>") + K.ul(["Registered as independent", "Approved in the usual three steps (the group's price group)", "Networks: set as head office of its network", "Store list loaded, All Star set correctly", "Send <b>Your head office dashboard</b> and the network's login page"]) +
          K.h3("New network") + K.ul(["Networks → New network", "Head office chosen", "Stores added", "All Star ticked only if the group takes part", "Test it first with a test network and test accounts"]))) +

      K.section(7, "Which guide to send", "All guides are in the admin site under Training. Download the PDF or copy its link.",
        K.table(["Customer", "Send"], [
          ["Independent store or workshop", "Getting started with Stravik"],
          ["Store in a group (Autobarn, BatteryHQ)", "Stravik for group stores"],
          ["Head office admin", "Your head office dashboard"],
          ["Autobarn store owner", "Stravik All Star: store owner guide"],
          ["Autobarn counter staff", "Stravik All Star: Heroes"],
          ["Anyone fitting Stravik batteries", "Battery fitment and warranty registration"],
        ]) + K.note("Anyone with a guide's link can open it, so the customer guides are safe to email or put on WhatsApp. This staff guide is for Stravik staff only: don't send it to customers.")) +
      K.back({ edition: ed, more: "<b>Internal.</b> For Stravik staff only." });
  },
};
