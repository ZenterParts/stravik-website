// Account menu "Sign out": on pages other than the main site (All Star, head office, network, InSync) the menu only
// changed the address to #/dealer, which those pages don't listen for, so the page stayed put. Now it goes to the main sign-in page.
// Also: those four pages carried hand-set dealer.js/site.css versions, so browsers kept old copies; the build now stamps them too.
const fs = require("fs");
function edit(f, a, b) { const s = fs.readFileSync(f, "utf8"); const n = s.split(a).length - 1; if (n !== 1) throw new Error(f + ": expected 1 match, found " + n); fs.writeFileSync(f, s.replace(a, () => b)); console.log("edited " + f); }
edit("assets/dealer.js",
  'm.querySelector(".acct-out").onclick=async()=>{acctOpen(false);try{const c=await client();await signOut(c);}catch(e){location.href="/#/dealer";}};',
  'm.querySelector(".acct-out").onclick=async()=>{acctOpen(false);const home=/^\\/(index\\.html)?$/.test(location.pathname);try{const c=await client();if(home)await signOut(c);else{await c.auth.signOut();location.href="/#/dealer";}}catch(e){location.href="/#/dealer";}};');
edit("tools/build-pages.js",
  '  if (after !== before) { fs.writeFileSync(path.join(ROOT, "index.html"), after); console.log("index.html: asset versions updated"); } }',
  '  if (after !== before) { fs.writeFileSync(path.join(ROOT, "index.html"), after); console.log("index.html: asset versions updated"); }\n' +
  '  // the stand-alone app pages load the same shared files: stamp them too, so they never keep an old copy\n' +
  '  ["autobarn", "allstar", "network", "insync"].forEach(d => { const f = d + "/index.html"; if (!fs.existsSync(path.join(ROOT, f))) return;\n' +
  '    const b = rd(f), a = b.replace(/\\/assets\\/(site\\.css|stdcat\\.css|catalog\\.js|common\\.js|dealer\\.js|stdcat\\.js|stdcat-ranges\\.js|app\\.js|gate\\.js)(\\?v=[0-9a-z]+)?/g, (m, x) => V[x]);\n' +
  '    if (a !== b) { fs.writeFileSync(path.join(ROOT, f), a); console.log(f + ": asset versions updated"); } }); }');
