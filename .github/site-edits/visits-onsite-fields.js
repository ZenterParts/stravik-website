// Site Visits: the structured visit fields (store profile, who they met, ranges, price, shelf, issues, potential) are now on the
// visit-in-progress screen, saved on the phone as they are filled. After ending the visit the report screen opens with the same
// fields already filled, so the salesperson can finish them there, then add the outcome, next steps and follow-up.
const fs = require("fs");
function edit(f, pairs) { let s = fs.readFileSync(f, "utf8");
  for (const [a, b] of pairs) { const n = s.split(a).length - 1; if (n !== 1) throw new Error(f + ": expected 1 match for " + a.slice(0, 80) + ", found " + n); s = s.replace(a, () => b); }
  fs.writeFileSync(f, s); console.log("edited " + f); }
edit("visits/index.html", [
  ["        <div id=\"rpStruct\"></div>\n        <fieldset class=\"opts\">",
   "        <div id=\"rpStruct\"></div>\n        <h2 class=\"rp-h\">Outcome</h2>\n        <fieldset class=\"opts\">"],
  ["  <label for=\"osNotes\">Notes</label>\n  <textarea id=\"osNotes\" maxlength=\"2000\" placeholder=\"Who you met, what was discussed, what they need, next steps\"></textarea>",
   "  <div class=\"oscard\" id=\"osForm\"><p class=\"oshint\">Fill in what you can during the visit. It saves as you go, and you can finish it after you end the visit.</p></div>\n" +
   "  <label for=\"osNotes\">Comments <span class=\"muted\">(optional)</span></label>\n  <textarea id=\"osNotes\" maxlength=\"2000\" placeholder=\"Anything else worth noting\"></textarea>"],
  [".onsite textarea{flex:1 1 auto; min-height:38vh;", ".onsite textarea{flex:none; min-height:110px;"],
  ["#sReport select,#sReport input[type=text],#sReport input[type=number]{",
   ".oscard{margin:16px 0 4px;padding:4px 16px 20px;background:#fff;color:var(--ink);border-radius:10px}.oscard label,.oscard legend{color:var(--ink)}.oscard .muted{color:#6b726b}.oshint{margin:12px 0 0;font-size:.9rem;color:#6b726b}.oscard .rp-h{margin-top:20px}.onsite label .muted{color:#8e9aac}" +
   "#rpStruct select,#rpStruct input[type=text],#rpStruct input[type=number],#sReport select,#sReport input[type=text],#sReport input[type=number]{"],
]);
edit("visits/app.js", [
  ["    '<h2 class=\"rp-h\">Outcome</h2>';\n  $('rpNextBox')", "    '';\n  $('rpNextBox')"],
  // on-site screen: show the fields, filled from the draft or the store's saved profile
  ["    $('osNotes').value = v.notes || '';\n    $('osLeave').disabled = false;",
   "    $('osNotes').value = v.notes || '';\n" +
   "    $('osForm').appendChild($('rpStruct'));\n" +
   "    var site = null; try { site = await idb.get('sites', v.site_id); } catch (e) {}\n" +
   "    if (OS !== v) return;\n" +
   "    rpFill(v.report, site); rpRender();\n" +
   "    $('osLeave').disabled = false;"],
  // ending the visit keeps what was filled in
  ["    clearTimeout(saveNotes);\n    var out = new Date().toISOString(), notes = $('osNotes').value.trim(), v;",
   "    clearTimeout(saveNotes); clearTimeout(saveRep);\n    var out = new Date().toISOString(), notes = $('osNotes').value.trim(), draft = rpRead(), v;"],
  ["        x.check_out_at = out; x.notes = notes; x.s_out = false;",
   "        x.check_out_at = out; x.notes = notes; x.s_out = false; if (!x.reported_at) x.report = draft;"],
  // report screen: put the fields back in the report form
  ["    show('sReport'); RP = v;", "    show('sReport'); RP = v;\n    $('reportForm').insertBefore($('rpStruct'), $('reportForm').firstChild);"],
  ["    Array.prototype.forEach.call(document.querySelectorAll('#sReport .opts label, #sReport .chipset label'),",
   "    Array.prototype.forEach.call(document.querySelectorAll('#sReport .opts label, .chipset label'),"],
  // save the fields as a draft while they are filled in (during the visit, and on the report screen until the report is saved)
  ["  $('reportForm').addEventListener('change', rpRender);",
   "  $('reportForm').addEventListener('change', rpRender);\n" +
   "  var saveRep;\n" +
   "  function draftId() { return OS && !$('sOnSite').hidden ? OS.id : (RP && !RP.reported_at && !$('sReport').hidden ? RP.id : null); }\n" +
   "  function draftSave() {\n" +
   "    var id = draftId(); if (!id) return; var rep = rpRead();\n" +
   "    clearTimeout(saveRep); saveRep = setTimeout(function () { idb.patch('visits', id, function (x) { if (!x.reported_at) x.report = rep; }).catch(function () {}); }, 400);\n" +
   "  }\n" +
   "  $('rpStruct').addEventListener('change', function () { if (!$('sOnSite').hidden) rpRender(); draftSave(); });\n" +
   "  $('rpStruct').addEventListener('input', draftSave);\n" +
   "  var saveRpNotes;\n" +
   "  $('rpNotes').addEventListener('input', function () {\n" +
   "    var id = draftId(), val = this.value; if (!id || OS) return;\n" +
   "    clearTimeout(saveRpNotes); saveRpNotes = setTimeout(function () { idb.patch('visits', id, function (x) { if (!x.reported_at) x.notes = val; }).catch(function () {}); }, 400);\n" +
   "  });"],
  ["    var follow = fu && f === 'yes', when = follow && $('rpDate').value ? $('rpDate').value : null, notes = $('rpNotes').value.trim();",
   "    clearTimeout(saveRep); clearTimeout(saveRpNotes);\n    var follow = fu && f === 'yes', when = follow && $('rpDate').value ? $('rpDate').value : null, notes = $('rpNotes').value.trim();"],
  // the fields filled during the visit reach the office when the visit ends, even before the report is saved
  ["check_out_accuracy_m: v.check_out_acc, notes: v.notes || null }).eq('id', v.id);",
   "check_out_accuracy_m: v.check_out_acc, notes: v.notes || null, report: v.reported_at ? undefined : (v.report || null) }).eq('id', v.id);"],
  ["check_out_at: row.check_out_at, notes: row.notes || '', rev: 0, s_in: true, s_out: !!row.check_out_at };",
   "check_out_at: row.check_out_at, notes: row.notes || '', report: row.report || null, rev: 0, s_in: true, s_out: !!row.check_out_at };"],
]);
edit("visits/sw.js", [["var CACHE = 'stravik-visits-v5';", "var CACHE = 'stravik-visits-v6';"]]);
