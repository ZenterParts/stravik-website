// Site edit: a confirmation or sign-in link from our emails that no longer works (already used, or expired) came back
// from Supabase as /?error=...#error=access_denied&error_code=otp_expired&... and the site showed "Page not found".
// assets/app.js: the router now recognises these and says what happened, with Sign in and Register buttons.
// Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const E = [
  ["assets/app.js", [
    ['function route(){\n  const raw=location.hash.replace(/^#/,"")||"/";\n',
     'function route(){\n  const raw=location.hash.replace(/^#/,"")||"/";\n' +
     '  // a link from our emails that failed (Supabase sends back #error=...&error_code=...): say what happened\n' +
     '  if(/^error=|(^|&)error_code=/.test(raw)){authLinkError(new URLSearchParams(raw));return;}\n'],
    ['function notFound(){',
     'function authLinkError(p){\n' +
     '  try{if(location.search)history.replaceState(history.state,"",location.pathname+location.hash);}catch(e){}\n' +
     '  const used=p.get("error_code")==="otp_expired";\n' +
     '  document.title=(used?"This link has expired":"That link didn\'t work")+" | Stravik";\n' +
     '  app.innerHTML=`<div class="pagehead"><div class="wrap"><h1>${used?"This link has expired":"That link didn\'t work"}</h1>\n' +
     '    <p>${used?"The links in our emails work once, and only for a limited time.":esc(p.get("error_description")||"Please try again.")}</p></div></div>\n' +
     '    <section class="block"><div class="wrap" style="max-width:760px">\n' +
     '      <p>If you have just confirmed your email address, it is confirmed: sign in with your email and password.</p>\n' +
     '      <p>Otherwise sign in, or register again, and we\'ll send you a new link. To set a new password, choose "Forgot your password?" on the sign-in page.</p>\n' +
     '      <p style="margin-top:22px;display:flex;gap:12px;flex-wrap:wrap"><a class="btn gold" href="#/dealer">Sign in</a><a class="btn line" href="#/dealer?m=n">Register with us</a></p>\n' +
     '    </div></section>`;\n' +
     '  window.scrollTo(0,0);\n' +
     '}\n' +
     'function notFound(){'],
  ]],
];
const out = {};
for (const [f, list] of E) {
  let s = fs.readFileSync(f, "utf8");
  for (const [a, b] of list) {
    const n = s.split(a).length - 1;
    if (n !== 1) { console.error(f + ": expected once, found " + n + ": " + a.slice(0, 90)); process.exit(1); }
    s = s.replace(a, () => b);
  }
  out[f] = s;
}
for (const f in out) fs.writeFileSync(f, out[f]);
console.log("Expired or used email links: a clear page instead of Page not found");
