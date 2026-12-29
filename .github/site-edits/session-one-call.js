// Signing in and every page load: the account, its prices and the South African range in one call (stravik_session) instead of three
// one after another. If that call fails, or leaves a part out, the page asks for it on its own as before.
const fs = require("fs");
function edit(file, from, to) {
  const s = fs.readFileSync(file, "utf8"); const n = s.split(from).length - 1;
  if (n !== 1) throw new Error(file + ": expected 1 match, found " + n + " for: " + from.slice(0, 80));
  fs.writeFileSync(file, s.replace(from, () => to));
}
const D = "assets/dealer.js";
edit(D, `  S.me=must(await c.rpc("stravik_dealer_me"));demoBar(S.me);\n`,
`  // one call for the account, its prices and the South African range (stravik_session); what it does not bring is asked for on its own
  let one=null;try{one=must(await c.rpc("stravik_session"));}catch(e){console.error(e);}
  const part=async(k,fn)=>one&&k in one?one[k]:must(await c.rpc(fn));
  S.me=await part("me","stravik_dealer_me");demoBar(S.me);\n`);
edit(D, `const p=must(await c.rpc("stravik_dealer_prices"));`, `const p=await part("prices","stravik_dealer_prices");`);
edit(D, `const sa=must(await c.rpc("stravik_sa_stock"));`, `const sa=await part("sa","stravik_sa_stock");`);
// a page that asks while the same question is on its way (Autobarn, All Star) waits for that answer instead of asking twice
edit(D, `async function refresh(){\n`, `let BUSY=null;\nfunction refresh(){return BUSY||(BUSY=refresh0().finally(()=>{BUSY=null;}));}\nasync function refresh0(){\n`);
