// Admin, Parts app: supplier SKUs (stravik_supplier_skus: Stravik number + supplier letter, wiper blades so far).
// Range list and download: a "Supplier SKUs" column next to the Stravik number; search finds a SKU; part page: a "Supplier SKUs"
// tab, opened first, with the EXW cost for people with cost access (the database returns no cost rows to anyone else).
const fs=require("fs"),f="admin/m-parts.js";let s=fs.readFileSync(f,"utf8");
const rep=(a,b)=>{const n=s.split(a).length-1;if(n!==1)throw new Error("expected once, found "+n+": "+a.slice(0,90));s=s.replace(a,()=>b);};
rep(`stravik_wiper_blades_full: ['sv_pn', 'description',`,`stravik_wiper_blades_full: ['sv_pn', 'supplier_skus', 'description',`);
rep(`function cols(rows) { var g = S.range === L.GAS; return Object.keys(rows[0]).filter(function (k) { return !(g && k === 'type'); }); }`,
`function cols(rows) {
    var g = S.range === L.GAS, k = Object.keys(rows[0]).filter(function (k) { return !(g && k === 'type'); }), i = k.indexOf('supplier_skus');
    if (i > 1) k.splice(1, 0, k.splice(i, 1)[0]);   // supplier SKUs next to the Stravik number
    return k;
  }`);
rep(`function colLabel(k) { return `,`function colLabel(k) { return k === 'supplier_skus' ? 'Supplier SKUs' : `);
rep(`  function pricesTab(pr, pl, ed, sub) {`,`  // purchasing SKUs: one line per supplier; the cost column shows only when the database returns costs (cost access)
  function skusTab(skus, costs) {
    var cost = {}; costs.forEach(function (x) { cost[x.supplier_code] = x.exw_usd; });
    return '<p class="muted small">Use the SKU on purchase orders, so each supplier has its own line. Sales and stock use the Stravik number.</p><div class="o-list"><table class="grid compact"><thead><tr><th>SKU</th><th>Supplier</th><th>Supplier PN</th><th>Origin</th><th class="num">MOQ</th><th class="num">Units / carton</th><th>Supplier barcode</th>' + (costs.length ? '<th class="num">EXW USD</th>' : '') + '</tr></thead><tbody>' +
      skus.map(function (k) { return '<tr><td class="pn">' + esc(k.sku) + '</td><td>' + esc(k.supplier) + '</td><td>' + esc(k.supplier_pn || '') + '</td><td>' + esc(k.origin || '') + '</td><td class="num">' + (k.moq == null ? '' : L.qty(k.moq)) + '</td><td class="num">' + (k.units_per_carton == null ? '' : L.qty(k.units_per_carton)) + '</td><td>' + esc(k.supplier_barcode || '') + '</td>' + (costs.length ? '<td class="num">' + money4(cost[k.supplier_code]) + '</td>' : '') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  function pricesTab(pr, pl, ed, sub) {`);
rep(`.order('id', { ascending: false }).limit(300)
      ]);`,`.order('id', { ascending: false }).limit(300),
        sb.from('stravik_supplier_skus').select('*').eq('sv_pn', pn).order('supplier_code', { ascending: false }),
        sb.from('stravik_supplier_sku_costs').select('supplier_code,exw_usd').eq('sv_pn', pn)
      ]);`);
rep(`      var tabs = [];
      tabs.push({ key: 'specs',`,`      var tabs = [], skus = r[10].data || [];
      if (skus.length) tabs.push({ key: 'skus', label: 'Supplier SKUs <span class="muted">(' + skus.length + ')</span>', html: skusTab(skus, r[11].data || []) });
      tabs.push({ key: 'specs',`);
rep(`L.notebook(tabs, 'specs')
      });`,`L.notebook(tabs, tabs[0].key)
      });`);
fs.writeFileSync(f,s);
