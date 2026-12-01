// Store networks for any group, not only Autobarn (BatteryHQ first):
//   - admin Networks app: a "New network" button and form, and each network's login page shown on the list and settings
//   - one shared network page, /network/?n=<code>, for every network other than Autobarn (which keeps /autobarn/); a
//     signed-in account always gets its own network's name, and is sent to its own network's page
//   - head office sign-in, the account menu, the South Africa home page and All Star send a head office to its own page
const fs = require("fs");
function edit(file, from, to, times) {
  const s = fs.readFileSync(file, "utf8"), n = s.split(from).length - 1;
  if (n !== (times || 1)) { console.error(file + ": expected the text " + (times || 1) + " time(s), found it " + n + " times: " + from.slice(0, 80)); process.exit(1); }
  fs.writeFileSync(file, s.split(from).join(to));
}

// ---------- shared: where a network's page is
edit("assets/dealer.js",
  "function homeFor(me){\n  if(!me)return null;const d=me.dealer;\n  if(d&&d.status===\"Approved\"&&d.account_type===\"head_office\")return \"/autobarn/\";",
  "// a network's own page: Autobarn (and its test network) keep /autobarn/, every other network shares /network/?n=<code>\n" +
  "function networkPath(c){return !c||/^autobarn(-|$)/.test(c)?\"/autobarn/\":\"/network/?n=\"+encodeURIComponent(c);}\n" +
  "function homeFor(me){\n  if(!me)return null;const d=me.dealer;\n  if(d&&d.status===\"Approved\"&&d.account_type===\"head_office\")return networkPath(d.network&&d.network.code);");
edit("assets/dealer.js",
  "it.push([\"/autobarn/\",\"Head office dashboard\"]",
  "it.push([networkPath(d.network&&d.network.code),\"Head office dashboard\"]");
edit("assets/dealer.js",
  "window.StravikDealer={page,cart,tag,client,",
  "window.StravikDealer={page,cart,tag,client,networkPath,");

edit("assets/sa-home.js",
  "location.replace(\"/autobarn/\");return true;}",
  "location.replace(SD().networkPath(hq.network&&hq.network.code));return true;}");

edit("assets/allstar.js",
  "<a href=\"/autobarn/#allstar\">head office dashboard</a>",
  "<a href=\"${esc(SD().networkPath(d.network&&d.network.code))}#allstar\">head office dashboard</a>");

// ---------- the network page itself
const AB = "assets/autobarn.js";
edit(AB, "// The Autobarn page (/autobarn/): the network's own way in to Stravik.",
  "// The network page (/autobarn/ for Autobarn, /network/?n=<code> for every other network): a network's own way in to Stravik.");
edit(AB,
  "const NET=document.body.dataset.network||\"autobarn\",NAME=document.body.dataset.networkName||\"Autobarn\";",
  "// which network: fixed by the page (/autobarn/) or ?n=<code> on the shared page (/network/); a signed-in account of a\n" +
  "// network always gets its own network's name\n" +
  "let NET=document.body.dataset.network||new URLSearchParams(location.search).get(\"n\")||\"\",NAME=document.body.dataset.networkName||\"\";\n" +
  "const FOR=()=>NAME?`Stravik for ${NAME}`:\"Stravik\";\n" +
  "const fileName=s=>String(s||\"network\").replace(/[^A-Za-z0-9]+/g,\"_\").replace(/^_+|_+$/g,\"\");\n" +
  "const netPath=c=>window.StravikDealer.networkPath(c);\n" +
  "function setNet(code,name){NET=code||NET;NAME=name||NAME;const b=document.querySelector(\"header.site .brand\");if(b&&NET){b.href=netPath(NET);b.setAttribute(\"aria-label\",FOR());}}");
edit(AB, "\"Stravik for \"+NAME", "FOR()", 5);
edit(AB, "document.title=NAME+\" login | Stravik\";\n  app.innerHTML=head(NAME+\" stores\",",
  "document.title=(NAME?NAME+\" login\":\"Sign in\")+\" | Stravik\";\n  app.innerHTML=head(NAME?NAME+\" stores\":\"Sign in\",");
edit(AB, "<h2>New ${esc(NAME)} store?</h2>", "<h2>${NAME?\"New \"+esc(NAME)+\" store?\":\"New store?\"}</h2>");
edit(AB, "we check it with ${esc(NAME)} head office", "we check it with ${NAME?esc(NAME)+\" head office\":\"your head office\"}");
edit(AB, "href=\"/#/dealer?m=new&g=${esc(NET)}\"", "href=\"/#/dealer?m=new${NET?\"&g=\"+esc(encodeURIComponent(NET)):\"\"}\"");
edit(AB, "\"Stravik_\"+NAME+\"_orders.xlsx\"", "\"Stravik_\"+fileName(NAME)+\"_orders.xlsx\"");
edit(AB, "\"Stravik_\"+NAME+\"_parts_ordered.xlsx\"", "\"Stravik_\"+fileName(NAME)+\"_parts_ordered.xlsx\"");
edit(AB, "app.innerHTML=head(NAME,\"Loading…\",FOR())", "app.innerHTML=head(NAME||\"Stravik\",\"Loading…\",FOR())");
edit(AB,
  "  const {data:{session}}=await C.auth.getSession();\n  if(!session)return signIn();",
  "  if(NET&&!NAME){try{const r=await C.rpc(\"stravik_network_label\",{p_code:NET});if(r.data)NAME=r.data;}catch(e){}}\n" +
  "  setNet(NET,NAME);\n" +
  "  const {data:{session}}=await C.auth.getSession();\n  if(!session)return signIn();");
edit(AB,
  "  const d=me.dealer;\n  if(!d&&me.partner&&!me.staff){location.href=\"/insync/\";return;}",
  "  const d=me.dealer;\n" +
  "  if(d&&d.network&&d.network.code){   // an account of a network belongs on its own network's page\n" +
  "    if(netPath(d.network.code)!==netPath(NET||\"-\")){location.replace(netPath(d.network.code)+location.hash);return;}\n" +
  "    setNet(d.network.code,d.network.name);\n  }\n" +
  "  if(!d&&me.partner&&!me.staff){location.href=\"/insync/\";return;}");

// ---------- pages: new script versions
edit("autobarn/index.html", "/assets/dealer.js?v=5", "/assets/dealer.js?v=6");
edit("autobarn/index.html", "/assets/autobarn.js?v=6", "/assets/autobarn.js?v=7");
edit("allstar/index.html", "/assets/dealer.js?v=5", "/assets/dealer.js?v=6");
edit("allstar/index.html", "/assets/allstar.js?v=18", "/assets/allstar.js?v=19");
edit("insync/index.html", "/assets/dealer.js?v=5", "/assets/dealer.js?v=6");
edit("index.html", "/assets/sa-home.js?v=4", "/assets/sa-home.js?v=5");

// ---------- admin: New network, and each network's login page
const NW = "admin/m-networks.js";
edit(NW, "  var dname = function (d) {",
  "  // a network's login page: Autobarn (and its test network) keep /autobarn/, every other network shares /network/?n=<code>\n" +
  "  var netPath = function (c) { return /^autobarn(-|$)/.test(c) ? '/autobarn/' : '/network/?n=' + encodeURIComponent(c); };\n" +
  "  var dname = function (d) {");
edit(NW, "    L.cp({ crumbs: [['Networks']], buttons: '' }); $('cpSearch').innerHTML = '';",
  "    L.cp({ crumbs: [['Networks']], buttons: '<a class=\"btn editor-only\" href=\"' + L.href('networks', ['new']) + '\">New network</a>' }); $('cpSearch').innerHTML = '';");
edit(NW, "render: function (n) { return n.code === 'autobarn' ? '<span class=\"small\">/autobarn/</span>' : ''; } }",
  "render: function (n) { return '<span class=\"small\">' + esc(netPath(n.code)) + '</span>'; } }");
edit(NW, "L.group('Head office', [['Network name', inp('nt_name', n.name)], ",
  "L.group('Head office', [['Network name', inp('nt_name', n.name)], ['Login page', '<a href=\"' + esc(netPath(n.code)) + '\" target=\"_blank\" rel=\"noopener\">stravikparts.com' + esc(netPath(n.code)) + '</a>'], ");
edit(NW, "  // ---------- prices suggested by head offices\n",
  "  // ---------- a new network: its name, its code (in its login page address) and whether it is a test network.\n" +
  "  // The head office account, budget and weights are set next, on \"Head office and targets\".\n" +
  "  function newNetwork() {\n" +
  "    if (!L.isEditor()) { L.cp({ crumbs: [['Networks', BASE], ['New network']] }); return L.content(L.empty('Only the data team can add networks', '')); }\n" +
  "    var slug = function (s) { return String(s || '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); };\n" +
  "    L.form({\n" +
  "      crumbs: [['Networks', BASE], ['New network']],\n" +
  "      buttons: '<button type=\"button\" class=\"btn\" id=\"nnSave\">Add network</button><a class=\"btn ghost\" href=\"' + BASE + '\">Discard</a>',\n" +
  "      sheet: '<div class=\"o-title\"><h1>New network</h1></div><div class=\"o-groups\">' +\n" +
  "        L.group('Network', [['Network name', '<input id=\"nn_name\" placeholder=\"BatteryHQ\">'], ['Code', '<input id=\"nn_code\" placeholder=\"batteryhq\"><div class=\"small muted\" id=\"nnPath\"></div>'],\n" +
  "          ['Test network', '<label><input type=\"checkbox\" id=\"nn_test\"> Only test accounts can be its head office and stores</label>']]) + '</div>' +\n" +
  "        '<p class=\"small muted\">The code is the network\\'s short name in its login page address: lower-case letters, numbers and hyphens. It cannot be changed later. Next you choose the head office account and add the stores.</p>'\n" +
  "    });\n" +
  "    var typed = false;\n" +
  "    var show = function () { var c = $('nn_code').value.trim(); $('nnPath').textContent = c ? 'Login page: stravikparts.com' + netPath(c) : ''; };\n" +
  "    $('nn_name').oninput = function () { if (!typed) $('nn_code').value = slug($('nn_name').value) + ($('nn_test').checked && slug($('nn_name').value) ? '-test' : ''); show(); };\n" +
  "    $('nn_test').onchange = function () { if (!typed) $('nn_name').oninput(); };\n" +
  "    $('nn_code').oninput = function () { typed = true; show(); };\n" +
  "    $('nnSave').onclick = async function () {\n" +
  "      try {\n" +
  "        var name = $('nn_name').value.trim(), code = $('nn_code').value.trim().toLowerCase(), test = $('nn_test').checked;\n" +
  "        if (!name) throw new Error('Enter the network name');\n" +
  "        if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(code)) throw new Error('The code takes lower-case letters, numbers and single hyphens, such as batteryhq');\n" +
  "        if (code === 'new' || code === 'suggestions') throw new Error('Choose another code: \"' + code + '\" is used by the admin site');\n" +
  "        var have = L.must(await sb.from('stravik_networks').select('code,name')).filter(function (x) { return x.code === code || x.name.toLowerCase() === name.toLowerCase(); });\n" +
  "        if (have.length) throw new Error('There is already a network ' + (have[0].code === code ? 'with the code ' + code : 'called ' + have[0].name));\n" +
  "        L.must(await sb.from('stravik_networks').insert({ code: code, name: name, is_test: test }));\n" +
  "        L.toast('Added ' + name + '. Now choose its head office account.');\n" +
  "        L.go(L.href('networks', [code, 'settings']));\n" +
  "      } catch (e) { L.fail(e); }\n" +
  "    };\n" +
  "  }\n\n" +
  "  // ---------- prices suggested by head offices\n");
edit(NW, "      if (p[0] === 'suggestions') return suggestions();",
  "      if (p[0] === 'new') return newNetwork();\n      if (p[0] === 'suggestions') return suggestions();");
