  // ----- structured report: store profile and visit fields (motor trade)
  var RF = {
    biz: [['parts_shop', 'Motor spares shop'], ['wholesaler', 'Wholesaler / distributor'], ['workshop', 'Workshop / fitment centre'], ['battery', 'Battery specialist'], ['tyre', 'Tyre & fitment'], ['dealership', 'Franchise dealership'], ['fleet', 'Fleet operator'], ['other', 'Other']],
    group: [['autobarn', 'Autobarn'], ['batteryhq', 'BatteryHQ'], ['independent', 'Independent'], ['other', 'Other group']],
    rel: [['existing', 'Existing customer'], ['prospect', 'Prospect'], ['ex', 'Ex-customer']],
    met: [['owner', 'Owner'], ['buyer', 'Buyer / purchasing'], ['manager', 'Store manager'], ['counter', 'Counter staff'], ['workshop', 'Workshop manager']],
    ranges: [['batteries', 'Batteries'], ['filters', 'Filters'], ['brakes', 'Brakes'], ['steering', 'Steering & suspension'], ['shocks', 'Shock absorbers'], ['gas_springs', 'Gas springs'], ['bulbs', 'Bulbs'], ['wipers', 'Wiper blades'], ['ignition', 'Ignition coils & spark plugs'], ['water_pumps', 'Water pumps'], ['alternators', 'Alternators & starters'], ['clutch', 'Clutch kits']],
    price: [['cheaper', 'We are cheaper'], ['similar', 'Similar'], ['dearer', 'We are more expensive'], ['nd', 'Not discussed']],
    shelf: [['yes', 'Yes'], ['no', 'No'], ['na', 'Not a customer yet']],
    yn: [['yes', 'Yes'], ['no', 'No']],
    issues: [['price', 'Price'], ['stock', 'Stock availability'], ['delivery', 'Delivery'], ['quality', 'Quality / returns'], ['warranty', 'Warranty'], ['lookup', 'Finding the right part'], ['credit', 'Credit terms'], ['other', 'Other']],
    next: [['price_list', 'Send price list'], ['catalogue', 'Send catalogue'], ['portal', 'Register on the portal'], ['quote', 'Send a quote'], ['samples', 'Samples'], ['training', 'Training'], ['visit', 'Follow-up visit']]
  };
  function chips(name, list, type) {
    return '<div class="chipset">' + list.map(function (o) { return '<label><input type="' + (type || 'checkbox') + '" name="' + name + '" value="' + o[0] + '"><span>' + esc(o[1]) + '</span></label>'; }).join('') + '</div>';
  }
  function fs(legend, inner, id) { return '<fieldset' + (id ? ' id="' + id + '" hidden' : '') + '><legend>' + legend + '</legend>' + inner + '</fieldset>'; }
  $('rpStruct').innerHTML =
    '<h2 class="rp-h">About the store</h2>' +
    '<label for="rpBiz">Type of business</label><select id="rpBiz"><option value="">Choose…</option>' + RF.biz.map(function (o) { return '<option value="' + o[0] + '">' + esc(o[1]) + '</option>'; }).join('') + '</select>' +
    fs('Group', chips('rpGroup', RF.group, 'radio')) + '<input type="text" id="rpGroupOther" maxlength="120" placeholder="Name of the group" hidden>' +
    fs('Relationship with us', chips('rpRel', RF.rel, 'radio')) +
    '<div class="row2"><div><label for="rpBranches">Branches</label><input type="number" id="rpBranches" min="0" max="9999" inputmode="numeric"></div>' +
    '<div><label for="rpStaff">Counter staff</label><input type="number" id="rpStaff" min="0" max="9999" inputmode="numeric"></div></div>' +
    '<h2 class="rp-h">This visit</h2>' +
    fs('Who did you meet?', chips('rpMet', RF.met)) +
    fs('Ranges they sell now', chips('rpSells', RF.ranges)) +
    fs('Ranges they are interested in', chips('rpWant', RF.ranges)) +
    '<label for="rpBrands">Main brands they stock <span class="muted">(optional)</span></label><input type="text" id="rpBrands" maxlength="200" placeholder="For example the brands on their shelves">' +
    fs('Our price compared with the market', chips('rpPrice', RF.price, 'radio')) +
    fs('Stravik products on the shelf?', chips('rpShelf', RF.shelf, 'radio')) +
    fs('Stravik display material up?', chips('rpDisp', RF.yn, 'radio'), 'rpDispBox') +
    fs('Issues they raised', chips('rpIssues', RF.issues)) + '<input type="text" id="rpIssueOther" maxlength="120" placeholder="Which issue?" hidden>' +
    '<label for="rpPot">Monthly potential <span class="muted">(optional estimate)</span></label>' +
    '<div class="row2"><input type="number" id="rpPot" min="0" step="any" inputmode="decimal"><select id="rpCur"><option>USD</option><option>ZAR</option><option>KES</option><option>AOA</option><option>EUR</option></select></div>' +
    '<h2 class="rp-h">Outcome</h2>';
  $('rpNextBox').innerHTML = fs('Next steps', chips('rpNext', RF.next));
  function checks(name) { return Array.prototype.map.call(document.querySelectorAll('input[name="' + name + '"]:checked'), function (i) { return i.value; }); }
  function setChecks(name, vals) { vals = vals || []; Array.prototype.forEach.call(document.querySelectorAll('input[name="' + name + '"]'), function (i) { i.checked = vals.indexOf(i.value) >= 0; }); }
  function curFor(country) { return ({ 'South Africa': 'ZAR', Kenya: 'KES', Angola: 'AOA' })[country] || 'USD'; }
  function rpFill(r, site) {
    r = r || {}; var s = r.store || (site && site.profile) || {};
    $('rpBiz').value = s.type || ''; setRadio('rpGroup', s.group || ''); $('rpGroupOther').value = s.group_other || ''; setRadio('rpRel', s.rel || '');
    $('rpBranches').value = s.branches == null ? '' : s.branches; $('rpStaff').value = s.staff == null ? '' : s.staff;
    setChecks('rpMet', r.met); setChecks('rpSells', r.sells); setChecks('rpWant', r.want); $('rpBrands').value = r.brands || '';
    setRadio('rpPrice', r.price || ''); setRadio('rpShelf', r.shelf || ''); setRadio('rpDisp', r.display || '');
    setChecks('rpIssues', r.issues); $('rpIssueOther').value = r.issue_other || '';
    $('rpPot').value = r.potential && r.potential.amount != null ? r.potential.amount : ''; $('rpCur').value = (r.potential && r.potential.cur) || curFor(site && site.country);
    setChecks('rpNext', r.next);
  }
  function rpRead() {
    var n = function (id) { var x = $(id).value.trim(); return x === '' ? null : Math.max(0, Math.round(Number(x))); };
    var g = radio('rpGroup'), sh = radio('rpShelf'), iss = checks('rpIssues'), pot = $('rpPot').value.trim();
    return {
      v: 1,
      store: { type: $('rpBiz').value || null, group: g || null, group_other: g === 'other' ? ($('rpGroupOther').value.trim() || null) : null, rel: radio('rpRel') || null, branches: n('rpBranches'), staff: n('rpStaff') },
      met: checks('rpMet'), sells: checks('rpSells'), want: checks('rpWant'), brands: $('rpBrands').value.trim() || null,
      price: radio('rpPrice') || null, shelf: sh || null, display: sh === 'yes' ? (radio('rpDisp') || null) : null,
      issues: iss, issue_other: iss.indexOf('other') >= 0 ? ($('rpIssueOther').value.trim() || null) : null,
      potential: pot === '' ? null : { amount: Math.max(0, Number(pot)), cur: $('rpCur').value },
      next: checks('rpNext')
    };
  }
