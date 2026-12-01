// Admin: the Training app (admin/m-training.js) and its guides. Adds the app to the admin site and builds the training
// PDFs from tools/training/ with Chrome into admin/training/ (see tools/training/build.js). To rebuild the PDFs after
// changing a guide, send a site edit that runs: node tools/training/build.js [guide id ...]
const fs = require("fs");
const { execFileSync } = require("child_process");
const file = "admin/index.html";
const s = fs.readFileSync(file, "utf8");
if (s.indexOf("/admin/m-training.js") < 0) {
  const at = "<script>LS.start();</script>";
  if (s.split(at).length !== 2) { console.error(file + ": expected the start script once"); process.exit(1); }
  fs.writeFileSync(file, s.replace(at, () => "<script src=\"/admin/m-training.js\"></script>\n" + at));
}
execFileSync(process.execPath, ["tools/training/build.js"], { stdio: "inherit" });
