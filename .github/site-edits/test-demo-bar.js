// Test demo accounts (stravik_dealers.is_demo): a bar under the header on every page, and a note on every message.
const fs = require("fs");
function edit(file, from, to) {
  const s = fs.readFileSync(file, "utf8"); const n = s.split(from).length - 1;
  if (n !== 1) throw new Error(file + ": expected 1 match, found " + n + " for: " + from.slice(0, 80));
  fs.writeFileSync(file, s.replace(from, () => to));
}
edit("assets/dealer.js",
  'if(!session){S.me=null;S.prices=null;paintAll();return null;}',
  'if(!session){S.me=null;S.prices=null;demoBar(null);paintAll();return null;}');
edit("assets/dealer.js",
  '  S.me=must(await c.rpc("stravik_dealer_me"));\n',
  '  S.me=must(await c.rpc("stravik_dealer_me"));demoBar(S.me);\n');
edit("assets/dealer.js",
  'function ensure(){',
  `// a test demo account (stravik_dealers.is_demo) sees a bar under the header, and every message says it is a test (common.js toast)
function demoBar(me){
  const on=!!(me&&me.dealer&&me.dealer.demo);window.STV_DEMO=on;document.documentElement.classList.toggle("is-demo",on);
  let b=document.getElementById("demobar");
  if(on&&!b){b=document.createElement("div");b.id="demobar";b.className="demobar";b.setAttribute("role","note");
    b.innerHTML="<b>Test demo account</b> · Try anything: orders are not delivered, and Heroes, sales reports and rewards are for practice only. You can send a sales report for the current month.";
    const h=document.querySelector("header.site");if(h)h.insertAdjacentElement("afterend",b);else document.body.prepend(b);}
  else if(!on&&b)b.remove();
}
function ensure(){`);
edit("assets/common.js",
  'function toast(msg){toastEl.textContent=msg;toastEl.classList.add("show");clearTimeout(toastT);toastT=setTimeout(()=>toastEl.classList.remove("show"),2600);}',
  'function toast(msg){toastEl.textContent=msg;if(window.STV_DEMO){const s=document.createElement("small");s.className="toast-demo";s.textContent="Test demo account: practice only, nothing is processed.";toastEl.appendChild(s);}toastEl.classList.add("show");clearTimeout(toastT);toastT=setTimeout(()=>toastEl.classList.remove("show"),window.STV_DEMO?4200:2600);}');
edit("assets/site.css",
  '.toast.show{opacity:1;transform:translate(-50%,0)}',
  '.toast.show{opacity:1;transform:translate(-50%,0)}\n.toast .toast-demo{display:block;margin-top:4px;font-size:12px;font-weight:500;opacity:.85}\n.demobar{background:#fff4d6;color:#5a4300;border-bottom:1px solid #f0d58a;font-size:14px;line-height:1.45;padding:9px 16px;text-align:center}\n.demobar b{font-weight:700}');
