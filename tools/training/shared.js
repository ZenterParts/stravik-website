// Sections used by more than one guide: creating a login, registering the business, approval, signing in,
// finding parts, the cart and following orders. o.group is the group's name for stores of a group (Autobarn, BatteryHQ).
"use strict";
module.exports = K => {
  const S = {};
  const m = K.m;

  // ---- create a login
  S.login = o => {
    const shot = K.screen({
      url: o.group ? "stravikparts.com/network/?n=…" : "stravikparts.com/#/dealer",
      body: o.group
        ? m.head(o.group + " stores", "Sign in to see your Stravik range and prices, send orders and follow them to delivery.", "Stravik for " + o.group) +
          m.wrap(`<div class="m-grid2"><div><div class="m-h2">Sign in</div><div class="m-form">${m.field("Email", "", { full: 1 })}${m.field("Password", "", { full: 1 })}</div><div style="margin-top:2mm">${m.btn("Sign in")} <span class="m-muted">Forgot your password?</span></div></div>
            <div class="m-side"><b>New ${K.esc(o.group)} store? ${K.pin(1)}</b><p class="m-muted" style="margin:0 0 1.6mm">Each store has its own account. Register your store once; we check it with ${K.esc(o.group)} head office.</p>${m.btn("Register your store", "line")}</div></div>`)
        : m.head("Create a customer account", "Approved Stravik customers see their prices in the catalogue and order online.") +
          m.wrap(`<div class="m-grid2"><div>${m.tabs(["Sign in", "Create an account " + K.pin(1)], 1)}<div class="m-form">${m.field("Email", "orders@yourstore.co.za", { full: 1 })}${m.field("Password", "••••••••••", { full: 1 })}${m.field("Repeat the password", "••••••••••", { full: 1 })}</div><div style="margin-top:2mm">${m.btn("Create account " + K.pin(2))}</div></div>
            <div class="m-side"><b>Why register?</b><ul><li>See your prices on every catalogue page</li><li>Send order requests online</li><li>Track your orders and invoices</li></ul></div></div>`),
    });
    return K.figure(shot, o.group ? `Your group's page. ${K.pin(1)} New stores register here.` : `${K.pin(1)} The Create an account tab. ${K.pin(2)} Create account sends the confirmation email.`) + K.cols(
      (o.group
        ? K.steps([
          ["Open your group's Stravik page", `Your head office gives you the link, for example <b>stravikparts.com/autobarn/</b> for Autobarn. You can also start at <b>stravikparts.com</b>.`],
          ["Choose Register your store", "This opens the account form with your group already chosen for you."],
          ["Create your login", "Enter the email address you want to use and a password of at least 8 characters, twice. Choose <b>Create account</b>."],
          ["Confirm your email", "We email you a confirmation link. Open it to continue to the registration form."],
        ])
        : K.steps([
          ["Go to stravikparts.com", "Choose the person icon at the top right of any page."],
          ["Choose Create an account", "Enter the email address you want to use and a password of at least 8 characters, twice."],
          ["Choose Create account", "We email you a confirmation link straight away."],
          ["Confirm your email", "Open the link in the email. It takes you to the registration form for your business."],
        ])) +
      "",
      K.tip("Use an email address your business will keep, such as <b>orders@yourstore.co.za</b>, rather than one person's address. Your login, order emails and approval emails all go to it.") +
      K.note("No email after a few minutes? Check your spam folder, then use <b>Contact Us</b> on the website and we'll help."));
  };

  // ---- the registration form
  S.register = o => {
    const shot = K.screen({
      url: "stravikparts.com/#/dealer/register",
      body: m.head("Register your business", "Tell us about your business. We review every application.") +
        m.wrap(`<div class="m-h2">Business</div><div class="m-form">${m.field("Registered company name", "Ridge Auto Spares (Pty) Ltd", { req: 1 })}${m.field("Trading (store) name", "Ridge Auto Spares", { req: 1 })}${m.field("Company registration number", "2019/123456/07", { req: 1 })}${m.field("VAT number", "4123456789", { req: 1 })}${m.field("Type of business", "Parts store", { req: 1, sel: 1 })}${m.field("Years trading", "6", { req: 1 })}
          ${m.field("Does your store belong to a group? " , o.group ? o.group : "No, we are independent", { sel: 1, full: 1 })}</div>
          <div style="margin:1.6mm 0 0;display:flex;gap:2mm;align-items:center">${K.pin(1)}<span class="m-muted">${o.group ? "Your group is already chosen when you start from its page." : "Independent stores choose “No, we are independent”."}</span></div>
          <div class="m-h2" style="margin-top:2.4mm">Documents ${K.pin(2)}</div><div class="m-row">${m.badge("CIPC certificate", "gold")}${m.badge("VAT certificate", "gold")}${m.badge("Proof of address", "gold")}${m.badge("Bank letter", "gold")}</div>
          <div style="margin-top:2mm;display:flex;gap:4mm;align-items:center">${m.check("I accept the trade terms", 1)}${m.check("I consent to the privacy notice (POPIA)", 1)}<span style="margin-left:auto">${m.btn("Send for review " + K.pin(3))}</span></div>`),
    });
    return K.figure(shot, `${K.pin(1)} Your group. ${K.pin(2)} Your documents. ${K.pin(3)} Send for review when you're done.`) +
      K.table(["Part", "What we ask (fields with a star are required)"], [
        ["Business", "Registered company name, trading (store) name, company registration number (CIPC), VAT number, type of business and years trading."],
        ["Contacts", "Owner or director, main contact person and their role, mobile, office phone, and the accounts email address for invoices."],
        ["Address", "Country, province, city or town, store address and postal code. Add up to 10 delivery addresses if you receive goods somewhere else, plus receiving hours and truck access."],
        ["What you buy", "The Stravik ranges you're interested in, your expected monthly volume and any comments."],
      ]) + K.cols(
      K.h3("Documents").replace("<h3>", "<h3 style='margin-top:0'>") +
      K.p("Upload your company registration certificate (CIPC), VAT certificate, proof of business address and a bank confirmation letter. PDF, JPG or PNG, up to 10 MB each. Having them ready makes approval quicker."),
      (o.group
        ? K.note(`Check that <b>Does your store belong to a group?</b> shows <b>${K.esc(o.group)}</b>. That is how we know which head office to confirm your store with.`)
        : K.note("<b>Does your store belong to a group?</b> If you're an independent store, choose <b>No, we are independent</b>.")));
  };

  // ---- approval
  S.approval = o => K.keep(
    K.flow([
      { icon: "form", t: "You send the form", s: "Your status is Waiting for review" },
      { icon: "check", t: "Sales team", s: o.group ? "Checks your details and confirms your store with " + K.esc(o.group) + " head office" : "Checks your business details and documents" },
      { icon: "tag", t: "Pricing team", s: "Sets your price list and the ranges you can order" },
      { icon: "shield", t: "Final approval", s: o.group ? "Your store is linked to your group" : "Your account is switched on" },
      { icon: "mail", t: "We email you", s: "Sign in to see your prices", on: 1 },
    ])) +
    K.cols(
      K.h3("While you wait") +
      K.p("Sign in at any time to see where your application is. Your account page shows <b>Thanks, your registration is with our team</b> with the date you sent it.") +
      K.p("You can still choose <b>Update your details or add documents</b> while you wait.") +
      K.h3("If we need changes") +
      K.p("We email you and your account page says <b>We need a few changes</b>, with a note from our team. Choose <b>Update and send again</b>, fix what's asked and send it.") ,
      K.table(["Your account shows", "What it means"], [
        [m.badge("Waiting for review", "wait"), "We're checking your application."],
        [m.badge("Needs changes"), "Read our note, update the form and send it again."],
        [m.badge("Approved", "ok"), "You see your prices and can order."],
        [m.badge("On hold"), "Ordering is paused. Contact us if you have questions."],
      ]) + K.tip("Until you're approved you can browse the catalogues, but you won't see prices and you can't send orders.")
    );

  // ---- signing in and passwords
  S.signin = o => {
    const shot = K.screen({
      url: "stravikparts.com",
      topExtra: `<div class="m-dd">${o.hq ? `<span class="on">Head office dashboard</span><span>Your account</span>` : `<span class="on">Your products and prices</span><span>Your cart</span><span>Your orders and account</span>`}${o.allstar ? "<span>All Star</span>" : ""}<span>Sign out</span></div>`,
      body: (o.hq ? m.head((o.group || "Your group") + " head office", "Every order your stores send to Stravik, the parts they order, your prices and the launch dates.", "Stravik for " + (o.group || "your group")) : m.head("Welcome to Stravik", "Thank you for choosing Stravik. Your product ranges for South Africa are below.", "South Africa")) + m.wrap("<div style='height:12mm'></div>"),
    });
    return K.figure(shot, "When you're signed in, the person icon at the top right opens your own menu.") + K.cols(
      K.steps([
        ["Go to stravikparts.com", o.group ? `Or your group's page. Both work the same way.` : "Choose the person icon at the top right."],
        ["Enter your email and password", o.hq ? "Choose <b>Sign in</b>. We take you straight to your head office dashboard." : "Choose <b>Sign in</b>. We take you straight to your home page."],
        ["Use the person icon to move around", o.hq ? "It has your head office dashboard, your account and Sign out." : "It has your products and prices, your cart, your orders and account" + (o.allstar ? ", All Star" : "") + " and Sign out."],
      ]) + K.note("Keep your password to yourself. If someone leaves your business, change the password straight away."),
      K.h3("Forgotten your password?").replace("<h3>", "<h3 style='margin-top:0'>") +
      K.steps([
        ["Choose Forgot your password?", "It's under the Sign in button. Enter your email address first."],
        ["Open the email we send", "It has a link to choose a new password."],
        ["Choose a new password", "At least 8 characters. Then sign in as usual."],
      ]));
  };

  // ---- finding parts
  S.browse = o => {
    const menu = K.screen({
      url: "stravikparts.com/#/find",
      topExtra: `<div class="m-menu"><span class="on">${o.batteries ? "Batteries" : "Filters"}</span>${o.batteries ? "" : "<span>Gas Springs</span><span>Ignition Coils</span><span>Spark Plugs</span><span>Water Pumps</span><span>Wiper Blades</span><span>Bulbs</span>"}</div>`,
      body: m.head("Find a part", "Search by Stravik number, OE or competitor number, or by vehicle.") +
        m.wrap(`${m.tabs(["By number", "By vehicle", "By description"], 0)}<div class="m-row"><div class="m-input" style="flex:1;max-width:90mm">${o.batteries ? "652" : "OC 90"}</div>${m.btn("Search")}</div>
        <div style="margin-top:2.4mm" class="m-muted">Can't find your part? Send us the vehicle, the OE number or a photo reference and we'll check it for you.</div>`),
    });
    const cat = K.screen({
      url: o.batteries ? "stravikparts.com/batteries/catalogue/" : "stravikparts.com/#/filters",
      body: m.wrap(`<div class="m-h2">${o.batteries ? "Battery catalogue" : "Filter catalogue"}</div>` + m.table(
        ["Stravik PN", "Description", "Your price excl. VAT", ""],
        o.batteries
          ? [["SVPDH002", "EFB battery", "R 1,250.00", m.btn("Add to cart", "small navy")], ["SVEDH001", "EFB battery", "R 980.00", m.btn("Add to cart", "small navy")], ["SVADH003", "AGM battery", "R 2,140.00", m.btn("Add to cart", "small navy")]]
          : [["SOF0102", "Oil filter, spin-on", "R 58.20", m.btn("Add to cart", "small navy")], ["SAF0311", "Air filter, panel", "R 112.40", m.btn("Add to cart", "small navy")], ["SCF0045", "Cabin filter, carbon", "R 96.10", m.btn("Add to cart", "small navy")]]) + `<div style="height:7mm"></div><div class="m-float">${K.icon("cart")}View cart <b>3</b></div>`),
    });
    return K.figure(menu, "Find a part, with the Products menu open.") + K.cols(
      K.steps([
        ["Products menu", "Lists your ranges. Choose one to open its catalogue."],
        ["Find a part", "Search <b>By number</b> (a Stravik, OE or other brand's number), <b>By vehicle</b> (make, model and year) or <b>By description</b>."],
        ["Part page", "Choose a part number to see its specifications, OE and cross-reference numbers, the vehicles it fits, your price and availability."],
        ["Can't find your part?", "Send us the vehicle, the OE number or a photo. We'll check whether Stravik supplies it."],
      ]),
      K.figure(cat, "A catalogue with your prices.") + K.note("You only see the ranges on your account, and only the parts you have a price for." + (o.batteries ? " For a battery account that's the battery range." : "")));
  };

  // ---- the cart and an order request
  S.cart = o => {
    const shot = K.screen({
      url: "stravikparts.com/#/cart",
      body: m.wrap(`<div class="m-grid2"><div><div class="m-h2">Your cart</div>` + m.table(["Part", "Description", "Qty", ""], [["SOF0102", "Oil filter, spin-on", m.qty(12), "<span class='m-muted'>Remove</span>"], ["SAF0311", "Air filter, panel", m.qty(4), "<span class='m-muted'>Remove</span>"]]) +
        `<div class="m-h2" style="margin-top:3mm">Send order request ${K.pin(1)}</div>` + m.table(["Part", "Qty", "Price", "Total"], [["SOF0102", "12", "R 58.20", "R 698.40"], ["SAF0311", "4", "R 112.40", "R 449.60"], ["<b>Subtotal</b>", "", "", "R 1,148.00"], ["VAT 15%", "", "", "R 172.20"], ["<b>Total</b>", "", "", "<b>R 1,320.20</b>"]]) + `</div><div>
        <div class="m-form" style="grid-template-columns:1fr">${m.field("Your order / PO reference", "PO 10442")}${m.field("Requested delivery date (optional)", "")}${m.field("Contact name", "Thandi Nkosi")}${m.field("Contact phone", "082 555 0199")}${m.field("Deliver to " , "Store: 12 Main Rd, Polokwane", { sel: 1 })}${m.field("Notes for the fulfilment centre (optional)", "", { area: 1 })}</div>
        <div style="margin-top:2.4mm;display:flex;align-items:center;gap:2mm">${m.btn("Send order request")}${K.pin(2)}</div></div></div>`),
    });
    return K.figure(shot, `${K.pin(1)} Your order request with prices and VAT. ${K.pin(2)} Send it to the fulfilment centre.`) + K.cols(
      K.steps([
        ["Add parts", o.list ? "Set the quantity with minus and plus next to a part, or choose <b>Add to cart</b> in a catalogue." : "Choose <b>Add to cart</b> in a catalogue or on a part page. The <b>View cart</b> button at the bottom of the screen shows how many parts you have."],
        ["Open your cart", "Change quantities or remove parts. Your cart stays on this device until you send it."],
        ["Check the order request", "Each part with your price, the subtotal, VAT at 15% and the total."],
        ["Fill in the details", "Your order or PO reference, a delivery date if you need one, a contact name and phone number, and where to deliver: your store, one of your delivery addresses or another address."],
        ["Choose Send order request", "You get an order number on screen and by email."],
      ]),
      K.note("Your order request goes to our fulfilment centre. They confirm it, deliver it and invoice you.") +
      K.tip("A part that isn't on your price list is listed separately in the cart. Send it with the <b>Request for price</b> form instead and we'll come back to you."));
  };

  // ---- following orders
  S.orders = o => {
    const shot = K.screen({
      url: "stravikparts.com/#/dealer",
      body: m.head(o.store || "Ridge Auto Spares", null) + m.wrap(`<div class="m-h2">Your orders</div>` + m.table(["Order", "Date", "Lines", "Total", "Status"], [
        ["<b>SV-24117</b>", "28 Nov 2026", "6 lines, 48 units", "R 9,412.50", m.badge("Dispatched", "gold")],
        ["<b>SV-24052</b>", "14 Nov 2026", "3 lines, 20 units", "R 3,880.00", m.badge("Delivered", "ok")],
        ["<b>SV-23990</b>", "2 Nov 2026", "9 lines, 75 units", "R 12,904.10", m.badge("Delivered", "ok")],
      ]) + `<div class="m-note" style="margin-top:2mm"><b>SV-24117</b>Your PO: PO 10442 · Deliver to: 12 Main Rd, Polokwane · Invoice: INV-88213 · Waybill: WB-55102</div>`),
    });
    return K.track([
      ["Submitted", "We have your order request"],
      ["With fulfilment centre", "Being confirmed and picked"],
      ["Invoiced", "Your invoice is issued"],
      ["Dispatched", "On its way, with a waybill number"],
      ["Delivered", "At your store"],
    ], 2) + K.figure(shot, "Your orders on your account page. Open an order to see its details.") +
      K.cols(
        K.steps([
          ["Open your account", "Choose the person icon, then <b>Your orders and account</b>."],
          ["See every order", "Each order shows its number, date, lines and units, total and status."],
          ["Open an order", "See your PO reference, the delivery address, the invoice and waybill numbers when they're ready, and every part with its price."],
        ]),
        (o.hq ? K.note("Your head office sees your orders too: the parts, quantities and status. It doesn't change anything you order.") : "") +
        K.note("An order can also be <b>Cancelled</b>. If you didn't expect that, contact us with the order number."));
  };

  return S;
};
