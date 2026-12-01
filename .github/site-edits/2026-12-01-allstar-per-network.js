// All Star is chosen per network (stravik_networks.allstar): Autobarn takes part, BatteryHQ does not. For a network that
// does not take part, its stores get no All Star link, its head office dashboard has no All Star tab, and the admin
// Networks app has an "All Star" tick-box on New network and on Head office and targets.
const fs = require("fs");
function edit(file, from, to, times) {
  const s = fs.readFileSync(file, "utf8"), n = s.split(from).length - 1;
  if (n !== (times || 1)) { console.error(file + ": expected the text " + (times || 1) + " time(s), found it " + n + " times: " + from.slice(0, 80)); process.exit(1); }
  fs.writeFileSync(file, s.split(from).join(to));
}
// account menu: the All Star link only for stores of a network that takes part
edit("assets/dealer.js",
  "if(d&&d.status===\"Approved\"&&d.network&&d.account_type!==\"head_office\")it.push([\"/allstar/\",\"All Star\"]);",
  "if(d&&d.status===\"Approved\"&&d.network&&d.network.allstar!==false&&d.account_type!==\"head_office\")it.push([\"/allstar/\",\"All Star\"]);");

// head office dashboard: no All Star tab for a network that does not take part
const AB = "assets/autobarn.js";
edit(AB, "const PERIODS=[",
  "let AS=true;   // whether this network takes part in All Star (from the signed-in account)\nconst tabs=()=>AS?TABS:TABS.filter(x=>x[0]!==\"allstar\");\nconst PERIODS=[");
edit(AB, "if(TABS.some(x=>x[0]===t))H.tab=t;", "if(tabs().some(x=>x[0]===t))H.tab=t;");
edit(AB, "${TABS.map(x=>`<button type=\"button\" role=\"tab\"", "${tabs().map(x=>`<button type=\"button\" role=\"tab\"");
edit(AB, "    setNet(d.network.code,d.network.name);\n  }\n",
  "    setNet(d.network.code,d.network.name);AS=d.network.allstar!==false;\n  }\n");

// All Star page: a head office of a network that does not take part
edit("assets/allstar.js",
  "    if(d&&d.account_type===\"head_office\")return note(",
  "    if(d&&d.account_type===\"head_office\"&&d.network&&d.network.allstar===false)return note(d.trading_name||d.company_name,\"All Star is not part of the Stravik programme for \"+esc(d.network.name)+\".\");\n" +
  "    if(d&&d.account_type===\"head_office\")return note(");

// admin Networks app
const NW = "admin/m-networks.js";
edit(NW, "        { label: 'Annual sell-out budget', num: true,",
  "        { label: 'All Star', render: function (n) { return n.allstar ? 'Yes' : '<span class=\"muted\">No</span>'; } },\n        { label: 'Annual sell-out budget', num: true,");
edit(NW, "stravikparts.com' + esc(netPath(n.code)) + '</a>'], ",
  "stravikparts.com' + esc(netPath(n.code)) + '</a>'], ['All Star', '<label><input type=\"checkbox\" id=\"nt_as\"' + (n.allstar ? ' checked' : '') + (L.isEditor() ? '' : ' disabled') + '> Its stores take part in All Star</label>'], ");
edit(NW, "weight_a: w[0], weight_b: w[1], weight_c: w[2] })", "weight_a: w[0], weight_b: w[1], weight_c: w[2], allstar: $('nt_as').checked })");
edit(NW, "Only test accounts can be its head office and stores</label>']]) + '</div>' +",
  "Only test accounts can be its head office and stores</label>'], ['All Star', '<label><input type=\"checkbox\" id=\"nn_as\" checked> Its stores take part in All Star</label>']]) + '</div>' +");
edit(NW, "insert({ code: code, name: name, is_test: test })", "insert({ code: code, name: name, is_test: test, allstar: $('nn_as').checked })");

// pages: new script versions
edit("autobarn/index.html", "/assets/dealer.js?v=6", "/assets/dealer.js?v=7");
edit("autobarn/index.html", "/assets/autobarn.js?v=7", "/assets/autobarn.js?v=8");
edit("network/index.html", "/assets/dealer.js?v=6", "/assets/dealer.js?v=7");
edit("network/index.html", "/assets/autobarn.js?v=7", "/assets/autobarn.js?v=8");
edit("allstar/index.html", "/assets/dealer.js?v=6", "/assets/dealer.js?v=7");
edit("allstar/index.html", "/assets/allstar.js?v=19", "/assets/allstar.js?v=20");
edit("insync/index.html", "/assets/dealer.js?v=6", "/assets/dealer.js?v=7");
