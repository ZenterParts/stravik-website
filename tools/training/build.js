// Builds the Stravik training guides as PDFs for the admin Training app (admin/m-training.js).
//   node tools/training/build.js            every guide
//   node tools/training/build.js <id> ...   only these guides (the list in guides.json keeps the others)
// Each guide (tools/training/guides/*.js) is HTML made with the pieces in kit.js. Chrome prints it to
// admin/training/<id>.pdf and takes a picture of its cover for admin/training/<id>.jpg; admin/training/guides.json lists
// them for the admin app. Chrome comes from CHROME, or google-chrome / chromium on the path (GitHub's Ubuntu runners
// have Google Chrome). Run from the root of the site. Stops with an error, and changes nothing it has not finished, if a
// guide cannot be printed.
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = process.cwd();
const OUT = path.join(ROOT, "admin", "training");
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "stravik-training-"));
const K = require("./kit");
K.ROOT = ROOT;
const S = require("./shared")(K);

function chrome() {
  const tries = [process.env.CHROME, "google-chrome", "google-chrome-stable", "chromium", "chromium-browser"].filter(Boolean);
  for (const c of tries) {
    try { execFileSync(c, ["--version"], { stdio: "pipe" }); return c; } catch (e) { /* next */ }
  }
  throw new Error("Chrome was not found. Set CHROME to the browser's path.");
}
const CH = chrome();
const run = args => execFileSync(CH, ["--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--run-all-compositor-stages-before-draw", "--virtual-time-budget=20000"].concat(args), { stdio: "pipe", timeout: 180000 });

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const now = new Date();
const EDITION = "Edition " + MONTHS[now.getMonth()] + " " + now.getFullYear();

// pictures are shrunk and turned into JPEGs in the page before it prints, so the PDFs stay small
const SHRINK = `<script>(function(){var ims=[].slice.call(document.querySelectorAll("img[data-w]")).filter(function(i){return +i.dataset.w>0});
ims.forEach(function(im){function go(){var w=Math.min(+im.dataset.w,im.naturalWidth),h=Math.round(im.naturalHeight*w/im.naturalWidth),c=document.createElement("canvas");c.width=w;c.height=h;
var x=c.getContext("2d");x.fillStyle="#0b203d";x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);im.src=c.toDataURL("image/jpeg",0.84);im.removeAttribute("data-w");}
if(im.complete&&im.naturalWidth)go();else im.addEventListener("load",go,{once:true});});})();</script>`;
const page = (g, body) => `<!DOCTYPE html><html lang="en-ZA"><head><meta charset="utf-8"><title>${K.esc(g.title)} | Stravik</title>
<meta name="author" content="Stravik"><meta name="description" content="${K.esc(g.summary)}"><style>${K.css("Stravik  ·  " + g.short)}</style></head><body>${body}${SHRINK}</body></html>`;

const files = fs.readdirSync(path.join(__dirname, "guides")).filter(f => /\.js$/.test(f)).sort();
const guides = files.map(f => require(path.join(__dirname, "guides", f)));
const only = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });

const listFile = path.join(OUT, "guides.json");
let list = [];
try { list = JSON.parse(fs.readFileSync(listFile, "utf8")).guides || []; } catch (e) { list = []; }

const made = [];
for (const g of guides) {
  if (only.length && only.indexOf(g.id) < 0) continue;
  const html = page(g, g.html(K, S, EDITION));
  const src = path.join(TMP, g.id + ".html"), cover = path.join(TMP, g.id + "-cover.html");
  fs.writeFileSync(src, html);
  fs.writeFileSync(cover, page(g, K.cover(Object.assign({ edition: EDITION }, g.cover))).replace("</style>", "body{margin:0}.cover{break-after:auto}</style>"));
  const pdf = path.join(TMP, g.id + ".pdf"), jpg = path.join(TMP, g.id + ".jpg");
  run(["--no-pdf-header-footer", "--print-to-pdf=" + pdf, "file://" + src]);
  const bytes = fs.readFileSync(pdf);
  const pages = (bytes.toString("latin1").match(/\/Type\s*\/Page(?![a-z])/g) || []).length;
  if (!pages) throw new Error(g.id + ": the PDF has no pages");
  try { run(["--window-size=794,1123", "--force-device-scale-factor=0.5", "--screenshot=" + jpg, "file://" + cover]); } catch (e) { console.warn(g.id + ": no cover picture (" + e.message.split("\n")[0] + ")"); }
  made.push({ g, pdf, jpg, pages, size: bytes.length });
  console.log(g.id + ": " + pages + " pages, " + Math.round(bytes.length / 1024) + " kB");
}
// everything printed: now put the files in place and update the list
for (const x of made) {
  fs.copyFileSync(x.pdf, path.join(OUT, x.g.id + ".pdf"));
  const hasJpg = fs.existsSync(x.jpg);
  if (hasJpg) fs.copyFileSync(x.jpg, path.join(OUT, x.g.id + ".jpg"));
  const entry = { id: x.g.id, title: x.g.title, audience: x.g.cover.audience, group: x.g.group, summary: x.g.summary, internal: !!x.g.internal,
    pages: x.pages, size: x.size, file: x.g.id + ".pdf", thumb: hasJpg ? x.g.id + ".jpg" : null, edition: EDITION, built: now.toISOString().slice(0, 10), order: x.g.order };
  list = list.filter(e => e.id !== x.g.id).concat([entry]);
}
const known = new Set(guides.map(g => g.id));
list = list.filter(e => known.has(e.id)).sort((a, b) => a.order - b.order);
fs.writeFileSync(listFile, JSON.stringify({ updated: now.toISOString(), guides: list }, null, 1) + "\n");
fs.rmSync(TMP, { recursive: true, force: true });
console.log("admin/training: " + made.length + " guide(s) built, " + list.length + " listed");
