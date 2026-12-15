// Site edit: tabs for the stores of a network, like the head office dashboard.
// The store's South Africa page (assets/sa-home.js) gets: Price list (the list as it was, with the launch months),
// Product launch (the ranges and the month each lands; the next launch phases go here when they are known), Orders
// (the store's own orders, from stravik_dealer_orders) and, for a network in All Star, All Star (the /allstar/ page,
// which shows the same tabs for a store owner). The tab styles are the head office's (assets/autobarn.css), now
// also loaded on the home page. Each change must match exactly once, or nothing is written.
"use strict";
const fs = require("fs");
const E = [];

// ---------------------------------------------------------------- assets/sa-home.js
const FUNCS = `// ---- tabs for the stores of a network: Price list, Product launch, Orders, All Star (the /allstar/ page)
const DAY=d=>d?new Date(String(d).length===10?d+"T12:00:00":d).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}):"";
const ST=s=>({"With DPW":"With fulfilment centre"})[s]||s;
const storeTabs=d=>{const t=[["prices","Price list"],["launch","Product launch"],["orders","Orders"]];if(d&&d.network&&d.network.allstar!==false)t.push(["allstar","All Star","/allstar/"]);return t;};
// Product launch: the ranges of the store's list and the month each lands
function paneLaunch(P,rows){
  const by=new Map();rows.forEach(r=>{if(!by.has(r.range))by.set(r.range,[]);by.get(r.range).push(r);});
  const rs=Array.from(by,([rg,l])=>({rg,n:l.length,stock:l.some(r=>r.avail>0),exp:l.map(r=>r.exp).filter(Boolean).sort()[0]||""}))
    .sort((a,b)=>(b.stock-a.stock)||(a.exp||"9").localeCompare(b.exp||"9")||a.rg.localeCompare(b.rg));
  P.innerHTML=\`<p class="ab-lead">The Stravik ranges in your price list, in the order they land in South Africa. Expected is the month stock is due at the warehouse in Kempton Park; you can order them now.</p>
    <div class="ab-scroll"><table class="ab-table sl-zebra"><thead><tr><th>Range</th><th class="n">Parts</th><th>Expected</th></tr></thead><tbody>\${rs.map(r=>
      \`<tr><td><b>\${esc(r.rg)}</b></td><td class="n">\${num(r.n)}</td><td>\${r.stock?'<span class="ab-pill ok">In stock</span>':esc(r.exp?month(r.exp):"To be confirmed")}</td></tr>\`).join("")}</tbody>
      <tfoot><tr><td><b>All ranges</b></td><td class="n"><b>\${num(rows.length)}</b></td><td></td></tr></tfoot></table></div>
    <div class="ab-empty sl-next"><h3>Next launch phases</h3><p>The next Stravik ranges for South Africa, and the month each one launches, will be listed here.</p></div>\`;
}
// Orders: the store's own orders, one row per order, opened to see its lines
const O={list:null,err:"",period:"all",status:"",text:"",open:new Set()};
const OPERIODS=[["all","All orders"],["month","This month"],["last","Last month"],["90","Last 90 days"]];
function inPeriod(o){
  if(O.period==="all")return true;
  const t=new Date(o.created_at),n=new Date();
  if(O.period==="90")return n-t<90*864e5;
  const m=new Date(n.getFullYear(),n.getMonth()-(O.period==="last"?1:0),1),e=new Date(m.getFullYear(),m.getMonth()+1,1);
  return t>=m&&t<e;
}
function paneOrders(P,fresh){
  if(fresh||!O.list){if(!O.list)P.innerHTML='<p class="loading">Loading your orders…</p>';
    SD().client().then(c=>c.rpc("stravik_dealer_orders")).then(r=>{if(r.error)throw r.error;O.list=r.data||[];O.err="";}).catch(e=>{O.err=String(e&&e.message||e);O.list=O.list||[];})
      .then(()=>{if(P.isConnected&&!P.hidden)paneOrders(P,false);});
    if(!O.list)return;}
  const all=O.list,q=O.text.trim().toLowerCase(),sts=Array.from(new Set(all.map(o=>o.status)));
  const os=all.filter(o=>inPeriod(o)&&(!O.status||o.status===O.status)&&(!q||[o.order_no,o.po_ref].concat((o.items||[]).map(i=>i.pn+" "+(i.description||""))).join(" ").toLowerCase().indexOf(q)>=0));
  P.innerHTML=(O.err?\`<p class="dnote bad">Your orders could not be loaded: \${esc(O.err)}</p>\`:"")+(!all.length?(O.err?"":\`<div class="ab-empty"><h3>No orders yet</h3><p>When you send an order from your cart, it appears here with its parts, quantities and status.</p><p><button type="button" class="btn line" data-tab="prices">Go to the price list</button></p></div>\`):
    \`<div class="ab-filters">
      <label>Period<select id="soper">\${OPERIODS.map(p=>\`<option value="\${p[0]}"\${p[0]===O.period?" selected":""}>\${esc(p[1])}</option>\`).join("")}</select></label>
      <label>Status<select id="sostat"><option value="">Any status</option>\${sts.map(s=>\`<option value="\${esc(s)}"\${s===O.status?" selected":""}>\${esc(ST(s))}</option>\`).join("")}</select></label>
      <label class="grow">Search<input id="sotext" type="search" placeholder="Order, PO or part number" value="\${esc(O.text)}"></label></div>\`+
    (!os.length?\`<div class="ab-empty"><h3>No orders match</h3><p>Change the period, status or search to see more orders.</p></div>\`:
    \`<div class="ab-scroll"><table class="ab-table" id="sotable"><thead><tr><th>Date</th><th>Order</th><th>Your PO</th><th class="n">Lines</th><th class="n">Units</th><th class="n">Value excl. VAT</th><th>Status</th></tr></thead><tbody>\${os.map(o=>{
      const open=O.open.has(o.order_no);
      return \`<tr class="ab-o\${open?" open":""}" data-o="\${esc(o.order_no)}" tabindex="0" aria-expanded="\${open}"><td>\${esc(DAY(o.created_at))}</td><td class="no">\${esc(o.order_no)}</td><td>\${esc(o.po_ref||"")}</td><td class="n">\${num(o.lines)}</td><td class="n">\${num(o.units)}</td><td class="n">\${esc(money(o.subtotal))}</td><td><span class="ab-pill s-\${esc(String(o.status||"").toLowerCase().replace(/\\s+/g,"-"))}">\${esc(ST(o.status))}</span></td></tr>\`+
        (open?\`<tr class="ab-od"><td colspan="7"><div class="ab-odb">\${[o.requested_delivery?"Requested delivery: <b>"+esc(DAY(o.requested_delivery))+"</b>":"",o.delivery_address?"Deliver to: <b>"+esc(o.delivery_address)+"</b>":"",o.invoice_no?"Invoice: <b>"+esc(o.invoice_no)+"</b>":"",o.waybill_no?"Waybill: <b>"+esc(o.waybill_no)+"</b>":""].filter(Boolean).map(x=>"<span>"+x+"</span>").join("")}</div>
          <table class="ab-table lines"><thead><tr><th>Part</th><th>Description</th><th class="n">Qty</th><th class="n">Price excl. VAT</th><th class="n">Total excl. VAT</th></tr></thead><tbody>\${(o.items||[]).map(i=>\`<tr><td class="no">\${esc(i.pn)}</td><td>\${esc(i.description||"")}</td><td class="n">\${num(i.qty)}</td><td class="n">\${i.price==null?"on request":esc(money(i.price))}</td><td class="n">\${esc(money(i.total))}</td></tr>\`).join("")}</tbody>
          <tfoot><tr><td colspan="4">Subtotal excl. VAT</td><td class="n">\${esc(money(o.subtotal))}</td></tr>\${o.vat_rate?\`<tr><td colspan="4">VAT \${Math.round(o.vat_rate*100)}%</td><td class="n">\${esc(money(o.vat_amount))}</td></tr>\`:""}<tr><td colspan="4"><b>Total</b></td><td class="n"><b>\${esc(money(o.total))}</b></td></tr></tfoot></table></td></tr>\`:"");
    }).join("")}</tbody></table></div>\`));
  const g=s=>P.querySelector(s);
  if(g("#soper")){g("#soper").onchange=e=>{O.period=e.target.value;paneOrders(P,false);};g("#sostat").onchange=e=>{O.status=e.target.value;paneOrders(P,false);};
    let tm=0;g("#sotext").oninput=e=>{O.text=e.target.value;clearTimeout(tm);tm=setTimeout(()=>{const pos=e.target.selectionStart;paneOrders(P,false);const n=g("#sotext");n.focus();try{n.setSelectionRange(pos,pos);}catch(x){}},250);};}
  const tb=g("#sotable");
  if(tb){const tog=tr=>{const k=tr.dataset.o;if(O.open.has(k))O.open.delete(k);else O.open.add(k);paneOrders(P,false);const n=P.querySelector(\`tr.ab-o[data-o="\${k}"]\`);if(n)n.focus({preventScroll:true});};
    tb.onclick=e=>{const tr=e.target.closest("tr.ab-o");if(tr)tog(tr);};
    tb.onkeydown=e=>{if(e.key!=="Enter"&&e.key!==" ")return;const tr=e.target.closest("tr.ab-o");if(tr){e.preventDefault();tog(tr);}};}
}

`;
E.push(["assets/sa-home.js", [
  // the open tab is kept with the open ranges and the search; /?t=<tab> (from the All Star page) opens a tab
  ['const L={open:null,text:"",info:null,infoFor:null,infoP:null};\ntry{const v=JSON.parse(sessionStorage.getItem(LS_KEY)||"null");if(v&&Array.isArray(v.open)){L.open=new Set(v.open);L.text=v.text||"";}}catch(e){}\nconst keep=()=>{try{sessionStorage.setItem(LS_KEY,JSON.stringify({open:Array.from(L.open||[]),text:L.text}));}catch(e){}};',
   'const L={open:null,text:"",info:null,infoFor:null,infoP:null,tab:"prices"};\ntry{const v=JSON.parse(sessionStorage.getItem(LS_KEY)||"null");if(v&&Array.isArray(v.open)){L.open=new Set(v.open);L.text=v.text||"";L.tab=v.tab||"prices";}}catch(e){}\nconst keep=()=>{try{sessionStorage.setItem(LS_KEY,JSON.stringify({open:Array.from(L.open||[]),text:L.text,tab:L.tab}));}catch(e){}};\ntry{const t=new URLSearchParams(location.search).get("t");if(t){L.tab=t;keep();history.replaceState(history.state,"",location.pathname+location.hash);}}catch(e){}'],
  ['  <section class="block sa-body sl"><div class="wrap" id="sl">\n    <div class="sl-bar">',
   '  <section class="block sa-body sl"><div class="wrap" id="sl">\n    <nav class="ab-tabs sl-tabs" aria-label="Your Stravik">${TABS.map(t=>t[2]?`<a href="${t[2]}">${esc(t[1])}</a>`:`<button type="button" data-tab="${t[0]}" aria-current="${t[0]===L.tab?"page":"false"}">${esc(t[1])}</button>`).join("")}</nav>\n    <div id="slprice"${L.tab==="prices"?"":" hidden"}>\n    <div class="sl-bar">'],
  ['    <div id="sllist"></div>\n  </div></section>`;',
   '    <div id="sllist"></div>\n    </div>\n    <div id="slpane" class="sl-pane"${L.tab==="prices"?" hidden":""}></div>\n  </div></section>`;'],
  ['  const vatPct=Math.round((SD().state.prices&&Number(SD().state.prices.vat)||0)*100);\n  const facts=',
   '  const vatPct=Math.round((SD().state.prices&&Number(SD().state.prices.vat)||0)*100);\n  const TABS=storeTabs(d);if(!TABS.some(t=>t[0]===L.tab&&!t[2]))L.tab="prices";\n  const facts='],
  ['  paint();\n  // the technical details arrive',
   '  paint();\n  // the tabs: Price list is the list above; Product launch and Orders are drawn in #slpane\n  const pane=root.querySelector("#slpane"),plist=root.querySelector("#slprice"),tabsEl=root.querySelector(".sl-tabs");\n  const show=t=>{L.tab=t;keep();tabsEl.querySelectorAll("button[data-tab]").forEach(b=>b.setAttribute("aria-current",b.dataset.tab===t?"page":"false"));\n    plist.hidden=t!=="prices";pane.hidden=t==="prices";if(t==="launch")paneLaunch(pane,rows);else if(t==="orders")paneOrders(pane,true);else pane.innerHTML="";};\n  tabsEl.onclick=e=>{const b=e.target.closest("button[data-tab]");if(b)show(b.dataset.tab);};\n  pane.addEventListener("click",e=>{const b=e.target.closest("button[data-tab]");if(b){show(b.dataset.tab);window.scrollTo(0,0);}});\n  if(L.tab!=="prices")show(L.tab);\n  // the technical details arrive'],
  ['// Called by the router for the home route.', FUNCS + '// Called by the router for the home route.'],
]]);

// ---------------------------------------------------------------- assets/sa-home.css
E.push(["assets/sa-home.css", [[/$/, null]]]);   // appended below

// ---------------------------------------------------------------- assets/autobarn.css: tab links and the current tab
E.push(["assets/autobarn.css", [
  ['.ab-tabs button[aria-selected="true"]{color:var(--ink);border-bottom-color:var(--gold)}',
   '.ab-tabs button[aria-selected="true"]{color:var(--ink);border-bottom-color:var(--gold)}\n/* tabs that are links (a store\'s tabs: All Star is its own page), and the tab of the page that is open */\n.ab-tabs a{font-weight:600;padding:12px 16px;color:var(--muted);border-bottom:3px solid transparent;margin-bottom:-1px;white-space:nowrap;text-decoration:none}\n.ab-tabs a:hover{color:var(--ink)}\n.ab-tabs [aria-current="page"]{color:var(--ink);border-bottom-color:var(--gold)}\n.as-tabs{margin-bottom:24px}'],
]]);

// ---------------------------------------------------------------- assets/allstar.js: the store owner's page gets the store's tabs
E.push(["assets/allstar.js", [
  ['.replace("</h1>","</h1><p><a class=\\"btn line small\\" href=\\"/\\">← Back to your products and prices</a></p>")+\n  `<div class="wrap as-dash">\n',
   '+\n  `<div class="wrap as-dash">\n    <nav class="ab-tabs as-tabs" aria-label="Your Stravik"><a href="/?t=prices">Price list</a><a href="/?t=launch">Product launch</a><a href="/?t=orders">Orders</a><a href="/allstar/" aria-current="page">All Star</a></nav>\n'],
]]);

// ---------------------------------------------------------------- versions
E.push(["index.html", [
  ['<link rel="stylesheet" href="/assets/sa-home.css?v=8">', '<link rel="stylesheet" href="/assets/sa-home.css?v=9">\n<link rel="stylesheet" href="/assets/autobarn.css?v=12">'],
  ['<script src="/assets/sa-home.js?v=16"></script>', '<script src="/assets/sa-home.js?v=17"></script>'],
]]);
E.push(["autobarn/index.html", [['/assets/autobarn.css?v=11"', '/assets/autobarn.css?v=12"']]]);
E.push(["network/index.html", [['/assets/autobarn.css?v=11"', '/assets/autobarn.css?v=12"']]]);
E.push(["allstar/index.html", [['/assets/autobarn.css?v=6"', '/assets/autobarn.css?v=12"'], ['/assets/allstar.js?v=20"', '/assets/allstar.js?v=21"']]]);

const CSS = `
/* tabs for the stores of a network (styles of the tabs themselves: assets/autobarn.css) */
.sl-tabs{margin:18px 0 0}
.sl-pane{padding:24px 0 10px;min-height:300px}
.sl-pane .ab-scroll{max-width:760px}
.sl-pane #sotable{min-width:720px}
.sl-pane .ab-scroll:has(#sotable){max-width:none}
.sl-zebra tbody tr:nth-child(even){background:color-mix(in srgb,var(--paper) 80%,var(--card))}
.sl-next{margin-top:24px;max-width:760px}
.sl-pane .ab-empty .btn{margin-top:14px}
`;

const out = {};
for (const [f, list] of E) {
  let s = out[f] != null ? out[f] : fs.readFileSync(f, "utf8");
  for (const [a, b] of list) {
    if (a instanceof RegExp) { s = s.replace(/\s*$/, "\n") + CSS.replace(/^\n/, ""); continue; }
    const n = s.split(a).length - 1;
    if (n !== 1) { console.error(f + ": expected once, found " + n + ": " + a.slice(0, 90)); process.exit(1); }
    s = s.replace(a, () => b);
  }
  out[f] = s;
}
for (const f in out) fs.writeFileSync(f, out[f]);
console.log("Store tabs: Price list, Product launch, Orders, All Star");
