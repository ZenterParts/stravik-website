// Site visit report: structured motor-trade fields instead of one big text box (9 Dec 2026).
// Store profile (type, group, relationship, branches, counter staff) is kept on the site and pre-filled on later visits;
// visit fields (who they met, ranges sold / wanted, brands, price vs market, shelf, issues, potential, next steps) go in stravik_visits.report.
const fs = require("fs");
const PART = ".github/site-edit-parts/visit-report-app.js";
const ui = fs.readFileSync(PART, "utf8");
function edit(f, pairs) { let s = fs.readFileSync(f, "utf8");
  for (const [a, b] of pairs) { const n = s.split(a).length - 1; if (n !== 1) throw new Error(f + ": expected 1 match for " + a.slice(0, 90) + ", found " + n); s = s.replace(a, () => b); }
  fs.writeFileSync(f, s); console.log("edited " + f); }

edit("visits/index.html", [
  ['<form id="reportForm" novalidate>\n        <fieldset class="opts">\n          <legend>How did the visit go?</legend>',
   '<form id="reportForm" novalidate>\n        <div id="rpStruct"></div>\n        <fieldset class="opts">\n          <legend>How did the visit go?</legend>'],
  ['<label><input type="radio" name="rpO" value="no_business"><span><b>Not at this time</b><small>No business for now</small></span></label>\n        </fieldset>',
   '<label><input type="radio" name="rpO" value="no_business"><span><b>Not at this time</b><small>No business for now</small></span></label>\n        </fieldset>\n        <div id="rpNextBox"></div>'],
  ['<label for="rpNotes">Summary and comments</label>\n        <textarea id="rpNotes" maxlength="2000" rows="4" placeholder="Who you met, what was discussed, next steps"></textarea>',
   '<label for="rpNotes">Comments <span class="muted">(optional)</span></label>\n        <textarea id="rpNotes" maxlength="2000" rows="3" placeholder="Anything else worth noting"></textarea>'],
  ['<div id="toast" class="toast" role="status"></div>',
   '<style>.rp-h{margin:28px 0 0;padding-top:16px;border-top:1px solid #e1e4e1;font-size:1.05rem}#sReport select,#sReport input[type=text],#sReport input[type=number]{display:block;width:100%;box-sizing:border-box;margin-top:6px;padding:12px;border:1.5px solid #c4c9c4;border-radius:8px;background:#fff;font:inherit;font-size:1rem}#sReport input[type=text]{margin-top:8px}.row2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px}.row2 label{margin-top:12px}.chipset{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.chipset label{position:relative;display:inline-flex;align-items:center;margin:0;padding:9px 13px;border:1.5px solid #c4c9c4;border-radius:999px;background:#fff;font-weight:400;font-size:.95rem;cursor:pointer}.chipset input{position:absolute;opacity:0;width:1px;height:1px;pointer-events:none}.chipset label.on{border-color:var(--navy);background:var(--navy);color:#fff}.chipset label:focus-within{outline:2px solid var(--navy);outline-offset:2px}</style>\n<div id="toast" class="toast" role="status"></div>'],
]);

edit("visits/app.js", [
  // the new fields, built once
  ["  // ----- visit report\n  var RP = null;\n  function radio(name) { var el = document.querySelector('input[name=\"' + name + '\"]:checked'); return el ? el.value : ''; }\n  function setRadio(name, val) { Array.prototype.forEach.call(document.querySelectorAll('input[name=\"' + name + '\"]'), function (i) { i.checked = i.value === val; }); }",
   "  // ----- visit report\n  var RP = null;\n  function radio(name) { var el = document.querySelector('input[name=\"' + name + '\"]:checked'); return el ? el.value : ''; }\n  function setRadio(name, val) { Array.prototype.forEach.call(document.querySelectorAll('input[name=\"' + name + '\"]'), function (i) { i.checked = i.value === val; }); }\n" + ui],
  ["    Array.prototype.forEach.call(document.querySelectorAll('#sReport .opts label'), function (l) { l.classList.toggle('on', l.querySelector('input').checked); });",
   "    Array.prototype.forEach.call(document.querySelectorAll('#sReport .opts label, #sReport .chipset label'), function (l) { l.classList.toggle('on', l.querySelector('input').checked); });\n    $('rpGroupOther').hidden = radio('rpGroup') !== 'other'; $('rpDispBox').hidden = radio('rpShelf') !== 'yes'; $('rpIssueOther').hidden = checks('rpIssues').indexOf('other') < 0;"],
  ["    $('rpNotes').value = v.notes || ''; $('rpMsg').textContent = '';\n    rpRender(); rpThumbs();",
   "    $('rpNotes').value = v.notes || ''; $('rpMsg').textContent = '';\n    var site = null; try { site = await idb.get('sites', v.site_id); } catch (e) {}\n    rpFill(v.report, site);\n    rpRender(); rpThumbs();"],
  ["    if (!o) { m.textContent = 'Choose how the visit went.'; return; }",
   "    var rep = rpRead();\n    if (!rep.store.rel) { m.textContent = 'Choose the relationship with us (existing customer, prospect or ex-customer).'; return; }\n    if (!o) { m.textContent = 'Choose how the visit went.'; return; }"],
  ["        x.outcome = o; x.follow_up = follow; x.follow_up_on = when; x.notes = notes;",
   "        x.outcome = o; x.follow_up = follow; x.follow_up_on = when; x.notes = notes; x.report = rep;"],
  ["    toast(follow ? 'Report saved. Your follow-up is on the home screen.' : 'Report saved.');",
   "    try { if (await idb.get('sites', RP.site_id)) await idb.patch('sites', RP.site_id, function (x) { x.profile = rep.store; x.p_sync = false; }); } catch (err) {}\n    toast(follow ? 'Report saved. Your follow-up is on the home screen.' : 'Report saved.');"],
  // sending
  ["    (await idb.all('sites')).forEach(function (s) { if (s.synced === false && mine(s)) n++; });",
   "    (await idb.all('sites')).forEach(function (s) { if ((s.synced === false && mine(s)) || s.p_sync === false) n++; });"],
  ["        await idb.patch('sites', st.id, function (x) { x.synced = true; });\n      }",
   "        await idb.patch('sites', st.id, function (x) { x.synced = true; });\n      }\n      var profs = (await idb.all('sites')).filter(function (x) { return x.p_sync === false && x.synced !== false; });\n      for (i = 0; i < profs.length; i++) {\n        r = await sb.rpc('set_site_profile', { p_site: profs[i].id, p_profile: profs[i].profile || {} });\n        if (r.error) throw r.error;\n        await idb.patch('sites', profs[i].id, function (x) { x.p_sync = true; });\n      }"],
  ["reported_at: v.reported_at, notes: v.notes || null }).eq('id', v.id);",
   "reported_at: v.reported_at, notes: v.notes || null, report: v.report || null }).eq('id', v.id);"],
  // reading back from the company
  ["var r = await sb.from('stravik_visit_sites').select('id,name,country,city').order('name').limit(5000);",
   "var r = await sb.from('stravik_visit_sites').select('id,name,country,city,profile').order('name').limit(5000);"],
  ["for (i = 0; i < r.data.length; i++) { keep[r.data[i].id] = true; r.data[i].synced = true; await idb.put('sites', r.data[i]); }",
   "for (i = 0; i < r.data.length; i++) { keep[r.data[i].id] = true; r.data[i].synced = true; var old = await idb.get('sites', r.data[i].id); if (old && old.p_sync === false) { r.data[i].profile = old.profile; r.data[i].p_sync = false; } await idb.put('sites', r.data[i]); }"],
  [".select('id,site_id,check_in_at,check_in_lat,check_in_lng,check_in_accuracy_m,check_out_at,notes,outcome,follow_up,follow_up_on,follow_up_done_at,reported_at')",
   ".select('id,site_id,check_in_at,check_in_lat,check_in_lng,check_in_accuracy_m,check_out_at,notes,outcome,follow_up,follow_up_on,follow_up_done_at,reported_at,report')"],
  ["x.reported_at = row.reported_at; x.notes = row.notes || ''; x.s_rep = true; };",
   "x.reported_at = row.reported_at; x.notes = row.notes || ''; x.report = row.report || null; x.s_rep = true; };"],
  ["for (i = 0; i < sites.length; i++) if (sites[i].synced !== false) await idb.del('sites', sites[i].id);",
   "for (i = 0; i < sites.length; i++) if (sites[i].synced !== false && sites[i].p_sync !== false) await idb.del('sites', sites[i].id);"],
]);
edit("visits/sw.js", [["var CACHE = 'stravik-visits-v3';", "var CACHE = 'stravik-visits-v4';"]]);

// ---------- admin: labels, report groups, Excel columns, filters
const ADM = `
  // structured visit report (labels shared with the phone app)
  var RPL = {
    biz: { parts_shop: 'Motor spares shop', wholesaler: 'Wholesaler / distributor', workshop: 'Workshop / fitment centre', battery: 'Battery specialist', tyre: 'Tyre & fitment', dealership: 'Franchise dealership', fleet: 'Fleet operator', other: 'Other' },
    group: { autobarn: 'Autobarn', batteryhq: 'BatteryHQ', independent: 'Independent', other: 'Other group' },
    rel: { existing: 'Existing customer', prospect: 'Prospect', ex: 'Ex-customer' },
    met: { owner: 'Owner', buyer: 'Buyer / purchasing', manager: 'Store manager', counter: 'Counter staff', workshop: 'Workshop manager' },
    ranges: { batteries: 'Batteries', filters: 'Filters', brakes: 'Brakes', steering: 'Steering & suspension', shocks: 'Shock absorbers', gas_springs: 'Gas springs', bulbs: 'Bulbs', wipers: 'Wiper blades', ignition: 'Ignition coils & spark plugs', water_pumps: 'Water pumps', alternators: 'Alternators & starters', clutch: 'Clutch kits' },
    price: { cheaper: 'We are cheaper', similar: 'Similar', dearer: 'We are more expensive', nd: 'Not discussed' },
    shelf: { yes: 'Yes', no: 'No', na: 'Not a customer yet' }, yn: { yes: 'Yes', no: 'No' },
    issues: { price: 'Price', stock: 'Stock availability', delivery: 'Delivery', quality: 'Quality / returns', warranty: 'Warranty', lookup: 'Finding the right part', credit: 'Credit terms', other: 'Other' },
    next: { price_list: 'Send price list', catalogue: 'Send catalogue', portal: 'Register on the portal', quote: 'Send a quote', samples: 'Samples', training: 'Training', visit: 'Follow-up visit' }
  };
  function rpT(map, v) { return (Array.isArray(v) ? v : [v]).filter(function (x) { return x != null && x !== ''; }).map(function (x) { return map[x] || x; }).join(', '); }
  function rpCells(r) {
    r = r || {}; var s = r.store || {}, iss = rpT(RPL.issues, (r.issues || []).filter(function (x) { return x !== 'other'; }));
    if (r.issue_other) iss = (iss ? iss + ', ' : '') + 'Other: ' + r.issue_other; else if ((r.issues || []).indexOf('other') >= 0) iss = (iss ? iss + ', ' : '') + 'Other';
    return {
      biz: rpT(RPL.biz, s.type), group: s.group === 'other' ? (s.group_other || 'Other group') : rpT(RPL.group, s.group), rel: rpT(RPL.rel, s.rel),
      branches: s.branches == null ? '' : s.branches, staff: s.staff == null ? '' : s.staff,
      met: rpT(RPL.met, r.met), sells: rpT(RPL.ranges, r.sells), want: rpT(RPL.ranges, r.want), brands: r.brands || '',
      price: rpT(RPL.price, r.price), shelf: rpT(RPL.shelf, r.shelf), display: rpT(RPL.yn, r.display), issues: iss,
      pot: r.potential && r.potential.amount != null ? r.potential.amount : '', cur: r.potential ? r.potential.cur || '' : '', next: rpT(RPL.next, r.next)
    };
  }
  function rpGroups(r) {
    if (!r) return '';
    var c = rpCells(r), row = function (a, b) { return [a, esc(String(b))]; };
    return L.group('About the store', [row('Type of business', c.biz), row('Group', c.group), row('Relationship', c.rel), row('Branches', c.branches), row('Counter staff', c.staff)]) +
      L.group('This visit', [row('Met', c.met), row('Ranges they sell now', c.sells), row('Ranges they are interested in', c.want), row('Main brands they stock', c.brands),
        row('Our price vs the market', c.price), row('Stravik on the shelf', c.shelf), row('Display material up', c.display), row('Issues raised', c.issues),
        row('Monthly potential', c.pot === '' ? '' : c.cur + ' ' + Number(c.pot).toLocaleString('en-GB')), row('Next steps', c.next)]);
  }
  var RP_HEAD = ['Type of business', 'Group', 'Relationship', 'Branches', 'Counter staff', 'Met', 'Ranges they sell now', 'Ranges they are interested in', 'Main brands they stock', 'Our price vs the market', 'Stravik on the shelf', 'Display material up', 'Issues raised', 'Monthly potential', 'Currency', 'Next steps'];
  var RP_W = [22, 18, 16, 9, 9, 28, 40, 40, 30, 20, 16, 12, 32, 12, 8, 36];
  function rpRow(r) { var c = rpCells(r); return [c.biz, c.group, c.rel, c.branches, c.staff, c.met, c.sells, c.want, c.brands, c.price, c.shelf, c.display, c.issues, c.pot, c.cur, c.next]; }
`;
edit("admin/m-visits.js", [
  ["  var isManager = function () { return ACCESS === 'manager'; };", "  var isManager = function () { return ACCESS === 'manager'; };\n" + ADM],
  ["{ key: 'norep', label: 'No report yet', group: 'Report' },",
   "{ key: 'r_existing', label: 'Existing customer', group: 'Customer' }, { key: 'r_prospect', label: 'Prospect', group: 'Customer' }, { key: 'r_ex', label: 'Ex-customer', group: 'Customer' },\n    { key: 'norep', label: 'No report yet', group: 'Report' },"],
  ["    if (S.active.norep) q = q.is('reported_at', null).not('check_out_at', 'is', null);",
   "    var rels = ['existing', 'prospect', 'ex'].filter(function (x) { return S.active['r_' + x]; }); if (rels.length) q = q.in('report->store->>rel', rels);\n    if (S.active.norep) q = q.is('reported_at', null).not('check_out_at', 'is', null);"],
  ["['Report written', esc(L.dt(v.reported_at))], ['Summary and comments', esc(v.notes || '')]]",
   "['Report written', esc(L.dt(v.reported_at))], ['Comments', esc(v.notes || '')]]"],
  ["        L.group('Check-in', [['Time', esc(L.dt(v.check_in_at))],",
   "        rpGroups(v.report) +\n        L.group('Check-in', [['Time', esc(L.dt(v.check_in_at))],"],
  ["          'Photos', 'Needs a check', 'Received'],", "          'Photos', 'Needs a check', 'Received'].concat(RP_HEAD),"],
  ["n[v.id] || 0, (v.flag_reasons || []).map(function (f) { return FLAGS[f] || f; }).join('; '), L.dt(v.received_at)];",
   "n[v.id] || 0, (v.flag_reasons || []).map(function (f) { return FLAGS[f] || f; }).join('; '), L.dt(v.received_at)].concat(rpRow(v.report));"],
  ["widths: [18, 22, 30, 30, 16, 16, 18, 12, 20, 12, 14, 14, 40, 12, 12, 12, 14, 12, 12, 12, 14, 8, 36, 18],",
   "widths: [18, 22, 30, 30, 16, 16, 18, 12, 20, 12, 14, 14, 40, 12, 12, 12, 14, 12, 12, 12, 14, 8, 36, 18].concat(RP_W),"],
  ["var SITECOLS = 'id,name,country,city,notes,lat,lng,location_set_at,created_by,created_by_email,created_at';",
   "var SITECOLS = 'id,name,country,city,notes,lat,lng,location_set_at,created_by,created_by_email,created_at,profile';"],
  ["[['Country', esc(s.country || '')], ['Town', esc(s.city || '')], ['Contact person', esc(s.contact_name || '')], ['Contact phone', esc(s.contact_phone || '')], ['Notes', esc(s.notes || '')]]) +",
   "[['Country', esc(s.country || '')], ['Town', esc(s.city || '')], ['Contact person', esc(s.contact_name || '')], ['Contact phone', esc(s.contact_phone || '')], ['Notes', esc(s.notes || '')]]) +\n          (s.profile ? L.group('Store profile', (function (c) { return [['Type of business', esc(c.biz)], ['Group', esc(c.group)], ['Relationship', esc(c.rel)], ['Branches', esc(String(c.branches))], ['Counter staff', esc(String(c.staff))]]; })(rpCells({ store: s.profile }))) : '') +"],
]);
edit("admin/m-myvisits.js", [
  ["follow_up_done_at,reported_at,site:stravik_visit_sites(name,country,city)';", "follow_up_done_at,reported_at,report,site:stravik_visit_sites(name,country,city)';"],
  ["  var OUT = { proceed:", ADM + "  var OUT = { proceed:"],
  ["['Report written', esc(L.dt(v.reported_at))]]\n          : [['Outcome', outcome(v)],", "['Report written', esc(L.dt(v.reported_at))]]\n          : [['Outcome', outcome(v)],"],
  ["'</div><div class=\"o-group-title\">Summary and comments</div>", "rpGroups(v.report) + '</div><div class=\"o-group-title\">Comments</div>"],
  ["head: ['Started', 'Site', 'Country', 'Town', 'Ended', 'Minutes on site', 'Outcome', 'Follow-up needed', 'Follow-up date', 'Follow-up done', 'Summary and comments'],",
   "head: ['Started', 'Site', 'Country', 'Town', 'Ended', 'Minutes on site', 'Outcome', 'Follow-up needed', 'Follow-up date', 'Follow-up done', 'Comments'].concat(RP_HEAD),"],
  ["fuDate(v.follow_up_on), v.follow_up_done_at ? L.dt(v.follow_up_done_at) : '', v.notes || ''];\n        }) }], 'My_site_visits_'",
   "fuDate(v.follow_up_on), v.follow_up_done_at ? L.dt(v.follow_up_done_at) : '', v.notes || ''].concat(rpRow(v.report));\n        }) }], 'My_site_visits_'"],
  ["widths: [18, 30, 16, 16, 18, 12, 18, 14, 14, 16, 60],", "widths: [18, 30, 16, 16, 18, 12, 18, 14, 14, 16, 60].concat(RP_W),"],
]);
fs.unlinkSync(PART); try { fs.rmdirSync(".github/site-edit-parts"); } catch (e) {}
