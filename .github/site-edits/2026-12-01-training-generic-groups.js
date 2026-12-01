// Training guides: no group names in the customer guides. The example screens show "Your Group" and generic store names,
// and the texts speak of "your group" instead of Autobarn or BatteryHQ. Then rebuilds the PDFs.
const fs = require("fs");
const { execFileSync } = require("child_process");
function edit(file, pairs) {
  let s = fs.readFileSync(file, "utf8");
  for (const [from, to, times] of pairs) {
    const n = s.split(from).length - 1;
    if (n !== (times || 1)) { console.error(file + ": expected the text " + (times || 1) + " time(s), found it " + n + " times: " + from.slice(0, 80)); process.exit(1); }
    s = s.split(from).join(to);
  }
  fs.writeFileSync(file, s);
}
const G = "tools/training/guides/";
edit("tools/training/shared.js", [
  ["stores of a group (Autobarn, BatteryHQ).", "stores of a group (the example screens use \"Your Group\")."],
  ["<b>New ${K.esc(o.group)} store? ${K.pin(1)}</b>", "<b>New store in this group? ${K.pin(1)}</b>"],
  ["we check it with ${K.esc(o.group)} head office.", "we check it with your head office."],
  ["`Your head office gives you the link, for example <b>stravikparts.com/autobarn/</b> for Autobarn. You can also start at <b>stravikparts.com</b>.`", "`Your head office gives you the link to your group's page. You can also start at <b>stravikparts.com</b>.`"],
  ["shows <b>${K.esc(o.group)}</b>. That is how", "shows your group's name. That is how"],
]);
edit(G + "20-group-stores.js", [
  ["For stores under a head office (Autobarn, BatteryHQ): registering", "For stores under a head office: registering"],
  ["Stores that belong to a group, such as Autobarn or BatteryHQ", "Stores that belong to a group with a head office"],
  ["put it in your cart.\", \"Autobarn\")", "put it in your cart.\", \"Your Group\")"],
  ["{ group: \"Autobarn\" }", "{ group: \"Your Group\" }", 2],
  ["The example shows Autobarn. Other groups have their own page with their own name; your head office sends you the link.", "Your group has its own page with its own name. Your head office sends you the link."],
  ["{ group: \"Autobarn\", allstar: 1 }", "{ group: \"Your Group\", allstar: 1 }"],
  ["Your product list (for example Autobarn)", "Your product list"],
  ["Battery groups (for example BatteryHQ)", "Battery-only groups"],
  ["For Autobarn stores. Rewards for the store owner", "For groups on the programme. Rewards for the store owner"],
  ["Your menu has an <b>All Star</b> link.", "If your group takes part, your menu has an <b>All Star</b> link."],
  ["whether All Star applies to your group. It does not apply to BatteryHQ.", "whether All Star applies to your group. Not every group takes part."],
]);
edit(G + "30-head-office.js", [
  ["<div class=\"m-eye\">Stravik for Autobarn</div><div class=\"m-h1\">Autobarn head office</div>", "<div class=\"m-eye\">Stravik for Your Group</div><div class=\"m-h1\">Your Group head office</div>"],
  ["\"Autobarn Polokwane\"", "\"Polokwane store\"", 2],
  ["\"Autobarn Nelspruit\"", "\"Nelspruit store\""],
  ["\"Autobarn Bloemfontein\"", "\"Bloemfontein store\""],
  ["\"Autobarn Sandton\"", "\"Sandton store\""],
  ["\"Autobarn Upington\"", "\"Upington store\""],
  ["\"Autobarn Kimberley\"", "\"Kimberley store\""],
  ["simplified examples using Autobarn. Names, numbers", "simplified examples. Names, numbers"],
  ["S.signin({ hq: 1, group: \"Autobarn\" })", "S.signin({ hq: 1, group: \"Your Group\" })"],
  ["K.table([\"Group\", \"Your dashboard address\"], [[\"Autobarn\", \"stravikparts.com/autobarn/\"], [\"Other groups\", \"stravikparts.com/network/?n=<i>your group's code</i> (we send it to you)\"]])", "K.note(\"Your group has its own page on stravikparts.com. Your Stravik sales manager sends you its address. Signing in at stravikparts.com works just as well.\")"],
  ["Only for groups on Stravik All Star, such as Autobarn.", "Only for groups on the Stravik All Star programme."],
  ["BatteryHQ, for example, doesn't take part.", "Not every group takes part."],
]);
edit(G + "40-allstar-owners.js", [
  ["group: \"All Star (Autobarn)\"", "group: \"All Star\""],
  ["For Autobarn store owners: the rewards", "For store owners on All Star: the rewards"],
  ["Store owners of groups on All Star, such as Autobarn", "Store owners in groups on the All Star programme"],
  ["on a group's store list that takes part, such as Autobarn. If your page", "in a group that takes part. If your page"],
]);
edit(G + "50-allstar-heroes.js", [["group: \"All Star (Autobarn)\"", "group: \"All Star\""]]);
edit("admin/m-training.js", [["'All Star (Autobarn)'", "'All Star'"]]);
execFileSync(process.execPath, ["tools/training/build.js"], { stdio: "inherit" });
