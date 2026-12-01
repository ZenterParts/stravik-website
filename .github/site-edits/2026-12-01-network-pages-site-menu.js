// Network pages (/autobarn/ and /network/): show the full site menu (Products, About Us, Contact Us, Find a part and the
// account icon with its sign-in and account links), the cart button and the full footer, as on the rest of the site.
// Until now these pages hid them (body class "portal").
const fs = require("fs");
function edit(file, from, to) {
  const s = fs.readFileSync(file, "utf8"), n = s.split(from).length - 1;
  if (n !== 1) { console.error(file + ": expected the text once, found it " + n + " times: " + from.slice(0, 80)); process.exit(1); }
  fs.writeFileSync(file, s.replace(from, () => to));
}
edit("autobarn/index.html", "<body class=\"portal\" data-network=\"autobarn\"", "<body data-network=\"autobarn\"");
edit("network/index.html", "<body class=\"portal\" data-network=\"\"", "<body data-network=\"\"");
