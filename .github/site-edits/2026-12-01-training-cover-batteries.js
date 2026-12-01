// Training guides: the cover shows the Stravik parts and, next to them, the Stravik batteries (the battery card picture
// from the catalogue). A guide with its own cover photo (the battery guide) keeps it. Then rebuilds every guide.
const fs = require("fs");
const { execFileSync } = require("child_process");
const file = "tools/training/kit.js";
let s = fs.readFileSync(file, "utf8");
function rep(from, to) {
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error(file + ": expected the text once, found it " + n + " times: " + from.slice(0, 80)); process.exit(1); }
  s = s.split(from).join(to);
}
rep('<div class="cv-photo">${K.img(o.photo || "assets/img/home-parts.webp", 1500, "cv-img")}</div>',
  '<div class="cv-photo">${o.photo ? K.img(o.photo, 1500, "cv-img") : K.img("assets/img/home-parts.webp", 1300, "cv-img cv-parts") + K.img("assets/img/batteries/card.webp", 1200, "cv-img cv-bat")}</div>');
rep('.cv-photo:after{', '.cv-parts{position:absolute;left:-30mm;top:0;width:150mm!important;object-position:55% 55%!important;-webkit-mask-image:radial-gradient(ellipse 62% 70% at 50% 52%,#000 55%,transparent 100%);mask-image:radial-gradient(ellipse 62% 70% at 50% 52%,#000 55%,transparent 100%)}\n' +
  '.cv-bat{position:absolute;right:0;top:22mm;width:126mm!important;height:112mm!important;object-position:50% 58%!important;-webkit-mask-image:radial-gradient(ellipse 60% 62% at 52% 55%,#000 58%,transparent 100%);mask-image:radial-gradient(ellipse 60% 62% at 52% 55%,#000 58%,transparent 100%)}\n' +
  '.cv-photo:after{');
fs.writeFileSync(file, s);
execFileSync(process.execPath, ["tools/training/build.js"], { stdio: "inherit" });
