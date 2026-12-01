"use strict";
module.exports = {
  id: "battery-warranty",
  order: 60,
  group: "Batteries",
  title: "Battery fitment and warranty registration",
  short: "Battery fitment and warranty",
  summary: "For fitters and stores selling Stravik batteries: registering every fitment within 24 hours, the fitment test and the photos.",
  cover: {
    kicker: "Training guide for fitters",
    title: "Battery fitment and warranty registration",
    lede: "No registration, no warranty. Register every Stravik battery at the vehicle, with your phone, within 24 hours of fitment.",
    audience: "Fitters and stores that sell or fit Stravik batteries",
    photo: "assets/img/batteries/photo.webp",
  },
  html: (K, S, ed) => {
    const m = K.m;
    const form = K.phone({
      url: "stravikparts.com/warranty/battery/",
      body: `<div class="ph-h">Battery fitment and warranty registration</div>
        <div class="ph-sec">Battery</div>${m.field("Serial number", "SVPDH002-2611-239QH")}
        <div class="ph-sec">Sale</div>${m.field("Seller (company)", "Battery Centre Gauteng")}${m.field("Invoice number", "INV 20931")}<div class="ph-photo">${K.icon("camera")}Photo of the sale invoice</div>
        <div class="ph-sec">Vehicle</div>${m.field("Make", "Toyota", { sel: 1 })}${m.field("Model", "Hilux 2.4 GD-6", { sel: 1 })}<div class="ph-photo">${K.icon("camera")}Photo of the registration plate or VIN</div>
        <div class="ph-sec">Fitment test</div>${m.field("Battery voltage before fitting (V)", "12.62")}<div class="ph-photo">${K.icon("camera")}Photo of this reading</div>`,
    });
    return K.cover(Object.assign({ edition: ed }, module.exports.cover)) +
      K.contents([
        ["The rules", "24 hours, 30 days and the remaining cover"],
        ["What you need", "Phone, tester and the sale invoice"],
        ["Registering a fitment", "Step by step, at the vehicle"],
        ["The fitment test", "Three readings, each with a photo"],
        ["The photos", "Live, at this fitment"],
        ["Replacing a battery under warranty", "Linking the new battery to the original"],
      ], K.flow([{ icon: "qr", t: "Scan the QR code" }, { icon: "form", t: "Sale and vehicle" }, { icon: "bolt", t: "Test and photos" }, { icon: "shield", t: "Registered", s: "Warranty card by WhatsApp", on: 1 }])) +

      K.section(1, "The rules", "Every Stravik battery is covered only once its fitment is registered.",
        K.boxes([
          { icon: "clock", big: "24 h", t: "Register within 24 hours", s: "Of fitment, at the vehicle, with a phone.", navy: 1 },
          { icon: "store", big: "30 days", t: "Over-the-counter sales", s: "A battery sold over the counter must be fitted and registered within 30 days of the sale." },
          { icon: "shield", big: "Remaining", t: "Replacement cover", s: "A replacement carries only the remaining cover of the original battery, from the original fitment date." },
        ]) +
        K.h3("Example: remaining cover") +
        `<div class="track" style="margin-bottom:3mm"><div class="tk-i done"><i></i><b>Month 0</b><span>Original battery fitted and registered: 24 months of cover</span></div><div class="tk-i done"><i></i><b>Month 8</b><span>Original fails; a replacement is fitted</span></div><div class="tk-i"><i></i><b>Month 24</b><span>The replacement's cover ends: 16 months after it was fitted</span></div></div>` +
        K.warn("No registration, no warranty. A battery that isn't registered in time isn't covered.")) +

      K.section(2, "What you need", "Have these ready before you start.",
        K.boxes([
          { icon: "phone", t: "A phone with a camera", s: "And internet. Every photo is taken live on the form." },
          { icon: "bolt", t: "A battery and system tester", s: "With EFB, AGM and start-stop modes, used to the tester maker's procedure." },
          { icon: "invoice", t: "The sale invoice", s: "Its number and date, and you'll photograph it." },
        ]) +
        K.note("A voltmeter is accepted only on vehicles without start-stop or smart charging. Everything else needs a battery and system tester.")) +

      K.section(3, "Registering a fitment", "Do it at the vehicle, straight after fitting.",
        K.cols(K.figure(form, "The form on a phone."),
          K.steps([
            ["Scan the QR code on the battery", "With the phone camera. The form opens with the serial number filled in."],
            ["Sale", "Country and city or town of sale, the seller (company), invoice date and number, and a photo of the sale invoice."],
            ["Fitment", "The date and time of fitment."],
            ["Customer", "Name and WhatsApp number (the registration number and warranty card go to it), and email if they have one."],
            ["Vehicle", "Make, model and year from the Stravik application list for this battery, odometer reading, registration number, VIN, and a photo of the plate or VIN."],
            ["Fitment test", "Three readings, each with a photo of the tester screen (next page)."],
            ["Fitment photos", "The tester connected to the battery in the vehicle, and the battery fitted with its hold-down clamp."],
            ["Send", "The customer gets the registration number and warranty card on WhatsApp."],
          ]))) +

      K.section(4, "The fitment test", "Test after fitting the battery, engine warm and loads off.",
        K.table(["Reading", "How", "Photo"], [
          ["Battery voltage before fitting (V)", "Measure the new battery before it goes in.", "Photo of the reading on the tester or voltmeter screen"],
          ["Lowest voltage while cranking (V)", "The lowest reading while the engine cranks.", "Photo of the reading"],
          ["Charging voltage (V)", "With the engine running.", "Photo of the reading"],
        ]) +
        K.warn("If a reading is outside the limits, the form shows <b>do not fit</b> straight away. Don't fit the battery.") +
        K.note("Use the battery type's mode on the tester (EFB, AGM or start-stop), following the tester maker's procedure.")) +

      K.section(5, "The photos", "Every photo on the form is taken live with the phone camera, at this fitment.",
        K.boxes([
          { icon: "invoice", t: "Sale invoice", s: "The whole invoice, readable." },
          { icon: "camera", t: "Plate or VIN", s: "The registration plate or the VIN plate." },
          { icon: "bolt", t: "Each reading", s: "The tester or voltmeter screen, for each of the three readings." },
          { icon: "eye", t: "Tester connected", s: "The tester connected to the battery in the vehicle." },
          { icon: "shield", t: "Battery fitted", s: "The battery in place, with the hold-down clamp." },
          { icon: "clock", t: "Stamped", s: "Date and time are recorded on each photo. Location isn't.", navy: 1 },
        ]) +
        K.note("Only Stravik staff see the photos.")) +

      K.section(6, "Replacing a battery under warranty", "Link the replacement to the original battery.",
        K.steps([
          ["Register the replacement like any fitment", "Scan the QR code on the new battery."],
          ["Enter the original battery", "In <b>Registration number or serial number of the original battery</b>, enter the original's registration number (from the customer's warranty card) or its serial number."],
          ["The cover carries on", "The replacement is covered for what was left of the original's cover."],
        ]) + K.tip("Ask the customer for their warranty card or WhatsApp message: it has the original registration number.")) +
      K.back({ edition: ed });
  },
};
