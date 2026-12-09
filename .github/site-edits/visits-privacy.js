// Site Visits privacy controls (9 Dec 2026):
//  1. photo guidance: photograph the site and products, not people
//  2. privacy notice shown before first use (and again whenever its version changes), acknowledgement recorded; "Privacy notice" in the menu
//  3. sign-out (and a different person signing in) clears sent visits, thumbnails and the site list from the phone; unsent work stays
//  4. admin: every Excel download of visits is logged; client contact name/phone come from visit_site_contacts (managers and the person who added the site)
const fs = require("fs");
function edit(f, pairs) { let s = fs.readFileSync(f, "utf8");
  for (const [a, b] of pairs) { const n = s.split(a).length - 1; if (n !== 1) throw new Error(f + ": expected 1 match for " + a.slice(0, 80) + ", found " + n); s = s.replace(a, () => b); }
  fs.writeFileSync(f, s); console.log("edited " + f); }

const PT_OLD = 'A photo of the site, for example the entrance or signboard.';
const PT_NEW = 'A photo of the site, for example the entrance or signboard. Keep people and number plates out of the photo.';
edit("visits/index.html", [
  ['<div class="d" id="photoText">' + PT_OLD + '</div>', '<div class="d" id="photoText">' + PT_NEW + '</div>'],
  ['<p class="muted small" style="margin:4px 0 0">For example the team you met or the products on display.</p>',
   '<p class="muted small" style="margin:4px 0 0">For example the products on display or the shop front. Don\'t photograph people unless they agree.</p>'],
  ['<button type="button" class="btn ghost" id="mOut">Sign out</button>',
   '<button type="button" class="btn ghost" id="mPrivacy">Privacy notice</button>\n    <button type="button" class="btn ghost" id="mOut">Sign out</button>'],
  ['<div id="toast" class="toast" role="status"></div>',
   '<!-- privacy notice -->\n<div id="notice" class="sheet" hidden role="dialog" aria-modal="true" aria-labelledby="ntTitle">\n  <div class="notice" id="noticeBody"></div>\n</div>\n<style>#notice .notice{max-height:86vh;overflow:auto}#notice h2{margin:0 0 8px;font-size:20px}#notice ul{margin:8px 0;padding-left:18px}#notice li{margin:7px 0;line-height:1.45}#notice .btn{width:100%;margin-top:10px}</style>\n<div id="toast" class="toast" role="status"></div>'],
]);

edit("visits/app.js", [
  ["$('photoText').textContent = '" + PT_OLD + "';", "$('photoText').textContent = '" + PT_NEW + "';"],
  // sign-out: clear what has been sent
  ["    $('menu').hidden = true;\n    try { await sb.auth.signOut(); } catch (e) {}\n    LS.del('sv_visits_user'); user = null; showLogin();\n  });",
   "    $('menu').hidden = true;\n    try { await sb.auth.signOut(); } catch (e) {}\n    try { await clearSent(); } catch (e) {}\n    LS.del('sv_visits_user'); user = null; showLogin();\n  });\n  $('mPrivacy').addEventListener('click', function () { $('menu').hidden = true; if (user) notice(true); });\n\n" +
   "  // ---------------------------------------------------------------- privacy\n" +
   "  // remove from the phone everything that has reached the company (visits, photo thumbnails, the shared site list); unsent work and a visit still in progress stay\n" +
   "  async function clearSent() {\n" +
   "    var photos = await idb.all('photos'), visits = await idb.all('visits'), sites = await idb.all('sites'), waitP = {}, i;\n" +
   "    photos.forEach(function (p) { if (!p.synced) waitP[p.visit_id] = true; });\n" +
   "    for (i = 0; i < visits.length; i++) { var v = visits[i];\n" +
   "      var done = v.check_out_at && v.s_in && v.s_out && v.s_rep !== false && v.reported_at && !waitP[v.id];\n" +
   "      if (done) await idb.del('visits', v.id); }\n" +
   "    var left = {}; (await idb.all('visits')).forEach(function (v) { left[v.id] = true; });\n" +
   "    for (i = 0; i < photos.length; i++) if (photos[i].synced && !left[photos[i].visit_id]) await idb.del('photos', photos[i].id);\n" +
   "    for (i = 0; i < sites.length; i++) if (sites[i].synced !== false) await idb.del('sites', sites[i].id);\n" +
   "  }\n" +
   "  // the privacy notice: shown before first use and whenever its version changes; the acknowledgement is recorded (sent later if offline)\n" +
   "  function noticeHtml(months, readOnly) {\n" +
   "    return '<h2 id=\"ntTitle\">How this app uses your information</h2>' +\n" +
   "      '<p class=\"muted small\" style=\"margin:0 0 6px\">Please read this before you use Site Visits.</p><ul>' +\n" +
   "      '<li><b>What is recorded:</b> the time you start and end each visit, your location when you start it, end it and take a photo (with how accurate the GPS was), the photos you take, and your visit report.</li>' +\n" +
   "      '<li><b>When:</b> only when you start a visit, end it or take a photo. The app does not track you in the background, between visits or outside work.</li>' +\n" +
   "      '<li><b>Why:</b> to confirm customer visits, plan follow-ups and keep our sales records.</li>' +\n" +
   "      '<li><b>Checks:</b> the system marks visits that look unusual, for example far from the site, outside the country or with a weak GPS signal. A manager looks at every marked visit; nothing is decided automatically.</li>' +\n" +
   "      '<li><b>Who sees it:</b> you, and the managers Zenter Parts has given access to site visits.</li>' +\n" +
   "      '<li><b>How long:</b> visits, locations and photos are deleted automatically ' + months + ' months after the visit.</li>' +\n" +
   "      '<li><b>Photos:</b> photograph the site, signboard or products. Keep people, number plates and security areas out of the photo unless the person agrees.</li>' +\n" +
   "      '<li><b>Questions:</b> ask your manager or the data team.</li></ul>' +\n" +
   "      '<button type=\"button\" class=\"btn gold\" id=\"ntOk\">' + (readOnly ? 'Close' : 'I have read this') + '</button>';\n" +
   "  }\n" +
   "  async function notice(force) {\n" +
   "    var key = 'sv_ack_' + user.id, info = null, cached = LS.get(key);\n" +
   "    try { var r = await sb.rpc('visit_notice'); if (!r.error) info = r.data; } catch (e) {}\n" +
   "    if (!force) {\n" +
   "      if (info && info.acked) { LS.set(key, { v: info.version, m: info.months, sent: true }); return; }\n" +
   "      if (!info && cached) return;\n" +
   "      if (info && cached && cached.v === info.version) { ackSend(); return; }\n" +
   "    }\n" +
   "    var months = (info && info.months) || (cached && cached.m) || 24, v = (info && info.version) || (cached && cached.v) || 'offline';\n" +
   "    return new Promise(function (res) {\n" +
   "      $('noticeBody').innerHTML = noticeHtml(months, force); $('notice').hidden = false;\n" +
   "      $('ntOk').addEventListener('click', function () {\n" +
   "        $('notice').hidden = true;\n" +
   "        if (!force) { LS.set(key, { v: v, m: months, sent: false }); ackSend(); }\n" +
   "        res();\n" +
   "      });\n" +
   "    });\n" +
   "  }\n" +
   "  async function ackSend() {\n" +
   "    if (!user) return; var key = 'sv_ack_' + user.id, c = LS.get(key);\n" +
   "    if (!c || c.sent || c.v === 'offline') return;\n" +
   "    try { var r = await sb.rpc('visit_ack', { p_version: c.v }); if (!r.error) { c.sent = true; LS.set(key, c); } } catch (e) {}\n" +
   "  }"],
  // a different person signing in on this phone: clear the previous person's sent data first; then the notice
  ["      } else { user = { id: s.user.id, email: s.user.email }; LS.set('sv_visits_user', user); }",
   "      } else { if (cached && cached.id !== s.user.id) { try { await clearSent(); } catch (e) {} } user = { id: s.user.id, email: s.user.email }; LS.set('sv_visits_user', user); }"],
  ["    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});\n    await home(); setChip(); sync();",
   "    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});\n    await notice(false);\n    await home(); setChip(); sync();"],
  ["window.addEventListener('online', function () { sync(); });", "window.addEventListener('online', function () { sync(); ackSend(); });"],
]);

edit("admin/m-visits.js", [
  ["var v = L.must(await sb.from('stravik_visits').select('*, site:stravik_visit_sites(*)').eq('id', id).maybeSingle());",
   "var v = L.must(await sb.from('stravik_visits').select('*, site:stravik_visit_sites(' + SITECOLS + ')').eq('id', id).maybeSingle());\n      if (v && v.site) await addContacts([v.site]);"],
  ["var q = sb.from('stravik_visit_sites').select('*', { count: 'exact' }).order('name'), or = L.orSearch(['name', 'city', 'country'], S.stext); if (or) q = q.or(or);\n      var res = await q.range(S.soffset, S.soffset + L.PAGE - 1), rows = L.must(res); if (run !== sRun) return;",
   "var q = sb.from('stravik_visit_sites').select(SITECOLS, { count: 'exact' }).order('name'), or = L.orSearch(['name', 'city', 'country'], S.stext); if (or) q = q.or(or);\n      var res = await q.range(S.soffset, S.soffset + L.PAGE - 1), rows = L.must(res); if (run !== sRun) return;\n      await addContacts(rows); if (run !== sRun) return;"],
  ["var s = L.must(await sb.from('stravik_visit_sites').select('*').eq('id', id).maybeSingle());",
   "var s = L.must(await sb.from('stravik_visit_sites').select(SITECOLS).eq('id', id).maybeSingle());\n      if (s) await addContacts([s]);"],
  ["      var n = rows.length ? await photoCounts(rows.map(function (r) { return r.id; })) : {};\n      await L.saveXlsx([{ name: 'Site visits',",
   "      var n = rows.length ? await photoCounts(rows.map(function (r) { return r.id; })) : {};\n      await sb.rpc('log_visit_export', { p_kind: 'all_visits', p_rows: rows.length, p_filters: { text: S.text || '', active: S.active || {} } });\n      await L.saveXlsx([{ name: 'Site visits',"],
  ["  async function download() {", "  // client contact details are not in the sites table for everyone: they come from visit_site_contacts (visit managers and the person who added the site)\n  var SITECOLS = 'id,name,country,city,notes,lat,lng,location_set_at,created_by,created_by_email,created_at';\n  async function addContacts(rows) {\n    rows = (rows || []).filter(Boolean); if (!rows.length) return rows;\n    var r = await sb.rpc('visit_site_contacts', { p_ids: rows.map(function (x) { return x.id; }) }), m = {};\n    (r.data || []).forEach(function (c) { m[c.id] = c; });\n    rows.forEach(function (x) { var c = m[x.id]; x.contact_name = c ? c.contact_name : null; x.contact_phone = c ? c.contact_phone : null; });\n    return rows;\n  }\n  async function download() {"],
]);
edit("admin/m-myvisits.js", [
  ["      var uid = await me(), or = await match(S.text), rows = await L.fetchAll(function () { return query(uid, or); });\n      await L.saveXlsx([{ name: 'My visits',",
   "      var uid = await me(), or = await match(S.text), rows = await L.fetchAll(function () { return query(uid, or); });\n      await sb.rpc('log_visit_export', { p_kind: 'my_visits', p_rows: rows.length, p_filters: { text: S.text || '' } });\n      await L.saveXlsx([{ name: 'My visits',"],
]);
// the phone app shell is cached: a new cache name makes phones fetch the new version
edit("visits/sw.js", [["var CACHE = 'stravik-visits-v2';", "var CACHE = 'stravik-visits-v3';"]]);
