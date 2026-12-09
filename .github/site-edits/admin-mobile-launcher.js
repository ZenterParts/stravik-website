// Admin home on phones: the Stravik logo was wider than an iPhone screen, so the page zoomed out and the top bar stopped short
// of the right edge. The logo now scales to the screen, the app tiles sit three across on phones like a phone home screen,
// and iOS no longer enlarges text when the phone is turned sideways.
const fs = require("fs");
function edit(f, pairs) { let s = fs.readFileSync(f, "utf8");
  for (const [a, b] of pairs) { const n = s.split(a).length - 1; if (n !== 1) throw new Error(f + ": expected 1 match for " + a.slice(0, 80) + ", found " + n); s = s.replace(a, () => b); }
  fs.writeFileSync(f, s); console.log("edited " + f); }
edit("admin/admin.css", [
  ["html,body{margin:0; background:#f2f3f2;", "html{-webkit-text-size-adjust:100%; text-size-adjust:100%;}\nhtml,body{margin:0; background:#f2f3f2;"],
  [".o-launcher-head img{height:46px; width:auto;}",
   ".o-launcher-head img{display:block; margin:0 auto; width:auto; height:auto; max-height:46px; max-width:100%;}"],
  [".o-app-name{font-weight:600; font-size:.95rem;}",
   ".o-app-name{font-weight:600; font-size:.95rem;}\n" +
   "@media (max-width:600px){ .o-launcher{margin:16px auto 24px;} .o-launcher-head{padding:0 6px;} .o-launcher-head img{max-height:34px;} .o-launcher-head p{margin:10px 0 26px; font-size:.95rem;}" +
   " .o-apps{grid-template-columns:repeat(3,minmax(0,1fr)); gap:22px 6px;} .o-app{padding:4px 2px; gap:8px;} .o-app-icon{width:66px; height:66px; border-radius:16px;} .o-app-icon svg{width:32px; height:32px;}" +
   " .o-app-name{font-size:.84rem; line-height:1.25;} }\n" +
   "@media (min-width:601px) and (max-width:1024px){ .o-launcher{padding:0 16px;} .o-apps{grid-template-columns:repeat(auto-fill, minmax(140px,1fr));} }"],
]);
