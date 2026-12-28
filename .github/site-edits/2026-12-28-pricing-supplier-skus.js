// Admin, Pricing app: supplier SKUs (view stravik_supplier_sku_list; wiper blades so far). Each price is shown with the SKU and
// supplier it is based on, and the SKUs without a price have their own line ("no price yet"), with the EXW cost in the costing view.
// Nothing here changes a price: S.data.rows stays the priced parts only, the unpriced SKUs are in S.data.extra.
const fs=require("fs"),f="admin/m-pricing.js";let s=fs.readFileSync(f,"utf8");
const rep=(a,b,times)=>{const n=s.split(a).length-1;if(n!==(times||1))throw new Error("expected "+(times||1)+", found "+n+": "+a.slice(0,90));s=s.split(a).join(b);};
rep(`S.data = L.must(await (S.allReg ? sb.rpc('stravik_price_view_all', { p_sub: S.range }) : sb.rpc('stravik_price_view', { p_sub: S.range, p_region: reg.code }))); S.key = key;
    return S.data;
  }`,`var v = L.must(await (S.allReg ? sb.rpc('stravik_price_view_all', { p_sub: S.range }) : sb.rpc('stravik_price_view', { p_sub: S.range, p_region: reg.code })));
    await addSkus(v, S.range);
    S.data = v; S.key = key;
    return S.data;
  }
  // ---------------------------------------------------------------- supplier SKUs
  // The SKU a price is based on: the one marked is_priced, or the part's only SKU. The other SKUs become lines without a price.
  async function addSkus(v, sub) {
    var list = [];
    try { list = await L.fetchAll(function () { return sb.from('stravik_supplier_sku_list').select('*').eq('subcategory', sub).order('sku'); }); } catch (e) { console.warn('Supplier SKUs not loaded', e); }
    var by = {}, used = {};
    v.skus = list; v.extra = [];
    list.forEach(function (k) { (by[k.sv_pn] = by[k.sv_pn] || []).push(k); });
    (v.rows || []).forEach(function (x) {
      var a = cnd(x) === 'R' ? [] : by[x.sv_pn] || [], k = a.find(function (y) { return y.is_priced; }) || (a.length === 1 ? a[0] : null);
      if (k) { x.sku = k.sku; x.supplier = k.supplier; x.sku_pn = k.supplier_pn; used[k.sku] = 1; }
    });
    v.extra = list.filter(function (k) { return !used[k.sku]; }).map(function (k) {
      return { unpriced: true, sv_pn: k.sv_pn, sku: k.sku, supplier: k.supplier, sku_pn: k.supplier_pn, short_desc: k.short_desc, fob_usd: k.exw_usd, price_basis: k.exw_usd == null ? '' : 'EXW', moq: k.moq };
    });
  }
  function suppliers() { return Array.from(new Set((S.data.skus || []).map(function (k) { return k.supplier; }))).sort(); }
  // SKU and Supplier columns next to the Stravik number; a line without a price keeps only what is known about it
  var UNPRICED_COLS = ['Stravik PN', 'Description', 'Standard description', 'Cost FOB / EXW USD', 'FOB / EXW USD', 'MOQ'];
  function skuCols(cols) {
    if (!(S.data.skus || []).length) return cols;
    cols = cols.map(function (c) { return UNPRICED_COLS.indexOf(c.label) >= 0 ? c : Object.assign({}, c, { render: function (x) { return x.unpriced ? '' : c.render(x); } }); });
    return cols.slice(0, 1).concat([
      { label: 'SKU', render: function (x) { return x.sku ? '<span class="pn">' + esc(x.sku) + '</span>' + (x.unpriced ? '<div class="small muted">no price yet</div>' : '') : ''; } },
      { label: 'Supplier', render: function (x) { return esc(x.supplier || ''); } }]).concat(cols.slice(1));
  }
  function rowHref(x, q) { return x.unpriced ? L.href('parts', ['p', x.sv_pn]) : partHref(x, q); }
  // on a part's price page: which SKU the prices are for, and the part's SKUs without a price
  function skuLine(x) {
    if (!x.sku) return '';
    var o = (S.data.extra || []).filter(function (y) { return y.sv_pn === x.sv_pn; });
    return '<div class="o-subtitle">Prices are for SKU <b>' + esc(x.sku) + '</b> (' + esc(x.supplier) + ')' + o.map(function (y) { return ' · <b>' + esc(y.sku) + '</b> (' + esc(y.supplier) + '): no price yet'; }).join('') + '</div>';
  }
  // the pricing team's download of one range: every SKU with its supplier, EXW cost and whether it has a price in the list
  function skuSheet() {
    if (!S.data.costs || !(S.data.skus || []).length) return null;
    var un = {}; S.data.extra.forEach(function (x) { un[x.sku] = 1; });
    var e = function (y) { return y == null ? '' : y; };
    return { name: 'Supplier SKUs', head: ['SKU', 'Stravik PN', 'Description', 'Supplier', 'Supplier PN', 'Origin', 'MOQ', 'Units / carton', 'EXW USD', 'In this price list'], widths: [14, 14, 46, 12, 20, 12, 8, 13, 10, 16],
      rows: S.data.skus.map(function (k) { return [k.sku, k.sv_pn, e(k.short_desc), k.supplier, e(k.supplier_pn), e(k.origin), e(k.moq), e(k.units_per_carton), k.exw_usd == null ? '' : Math.round(k.exw_usd * 1e4) / 1e4, un[k.sku] ? 'No price yet' : 'Yes']; }) };
  }`);
// new range: forget the supplier filter
rep(`if (r.q.range) { S.range = r.q.range; S.offset = 0; }`,`if (r.q.range) { if (S.range !== r.q.range) S.sup = ''; S.range = r.q.range; S.offset = 0; }`);
// count, filter chips
rep(`a.length.toLocaleString() + ' parts priced';
  }`,`a.length.toLocaleString() + ' parts priced' + ((S.data.extra || []).length ? ' · ' + S.data.extra.length.toLocaleString() + ' supplier SKUs without a price yet' : '');
  }`);
rep(`    if (!hasR()) { box.innerHTML = ''; box.hidden = true; return; }`,`    var sup = suppliers();
    if (!hasR() && sup.length > 1) {   // a range with supplier SKUs: all suppliers, or one
      box.hidden = false;
      box.innerHTML = '<span class="chips">' + [''].concat(sup).map(function (c) { return '<button type="button" class="chip' + ((S.sup || '') === c ? ' on' : '') + '" data-s="' + esc(c) + '">' + esc(c || 'All suppliers') + '</button>'; }).join('') + '</span>';
      box.onclick = function (e) { var b = e.target.closest('[data-s]'); if (!b) return; S.sup = b.dataset.s; S.offset = 0; again(); };
      return;
    }
    if (!hasR()) { box.innerHTML = ''; box.hidden = true; return; }`);
rep(`    var c = hasR() ? S.cond : '';
    return (S.data.rows || []).filter(function (x) {
      if (c && cnd(x) !== c) return false;`,`    var c = hasR() ? S.cond : '', ex = S.data.extra || [], base = S.data.rows || [], sup = suppliers().indexOf(S.sup) >= 0 ? S.sup : '';
    if (ex.length) base = base.concat(ex).sort(function (a, b) { return a.sv_pn < b.sv_pn ? -1 : a.sv_pn > b.sv_pn ? 1 : (a.unpriced ? 1 : 0) - (b.unpriced ? 1 : 0); });
    return base.filter(function (x) {
      if (c && cnd(x) !== c) return false;
      if (sup && x.supplier !== sup) return false;`);
rep(`L.clean(x.oe_ref).indexOf(t) >= 0) return true;`,`L.clean(x.oe_ref).indexOf(t) >= 0 || L.clean(x.sku).indexOf(t) >= 0 || L.clean(x.sku_pn).indexOf(t) >= 0) return true;`);
rep(`cols = colPick(cols, paint);`,`cols = colPick(skuCols(cols), paint);`);
rep(`L.listView(cols, page, function (x) { return partHref(x); })`,`L.listView(cols, page, function (x) { return rowHref(x); })`);
rep(`cols = colPick(cols, paintAll);`,`cols = colPick(skuCols(cols), paintAll);`);
rep(`      return partHref(x, { region: g ? g.code : '' });`,`      return rowHref(x, { region: g ? g.code : '' });`);
rep(`    var reg = S.data.region, n = 0;
`,`    var reg = S.data.region, n = 0; shown = shown.filter(function (x) { return !x.unpriced; });
`);
rep(`<div class="o-subtitle">' + esc(x.short_desc || '') + '</div>';`,`<div class="o-subtitle">' + esc(x.short_desc || '') + '</div>' + skuLine(x);`);
// download
rep(`      var keep = {}; rows().forEach(function (x) { keep[mk(x)] = 1; });
`,`      var keep = {}, priced = rows().filter(function (x) { return !x.unpriced; }), ss = skuSheet(), plus = function (a) { return ss ? a.concat([ss]) : a; };
      if (!priced.length && (S.data.extra || []).length) return L.toast('These SKUs have no prices to download yet');
      priced.forEach(function (x) { keep[mk(x)] = 1; });
`);
rep(`L.saveXlsx(await L.addTech(exportAllRegions([v]), true), `,`L.saveXlsx(plus(await L.addTech(exportAllRegions([v]), true)), `);
rep(`return keep[mk(x)]; }, null, name);`,`return keep[mk(x)]; }, ss ? { skus: ss } : null, name);`);
rep(`L.saveXlsx(await L.addTech(exportSheets([S.data], function (x) { return keep[mk(x)]; }), true), name);`,`L.saveXlsx(plus(await L.addTech(exportSheets([S.data], function (x) { return keep[mk(x)]; }), true)), name);`);
rep(`    var buf = await wb.xlsx.writeBuffer();
    L.download(new Blob([buf]`,`    if (opts.skus) addSheet(opts.skus.name, opts.skus.head, opts.skus.rows, opts.skus.widths);
    var buf = await wb.xlsx.writeBuffer();
    L.download(new Blob([buf]`);
fs.writeFileSync(f,s);
