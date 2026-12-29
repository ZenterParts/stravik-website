// The range pages (/range/...) kept an old copy of the shared files in the browser: stamp them on every build, as the other pages are
const fs=require("fs"),f="tools/build-pages.js";let s=fs.readFileSync(f,"utf8");
const a='  ["autobarn", "allstar", "network", "insync"].forEach(d => {';
if(s.split(a).length!==2)throw new Error("not found once");
s=s.replace(a,()=>`  // the range pages, with their own range.css and range-live.js
  fs.readdirSync(path.join(ROOT, "range")).map(d => "range/" + d + "/index.html").filter(f => fs.existsSync(path.join(ROOT, f))).forEach(f => {
    const b = rd(f), a = b.replace(/\\/assets\\/([\\w-]+\\.(?:js|css))(\\?v=[0-9a-z]+)?(?=["'])/g, (m, x) => fs.existsSync(path.join(ROOT, "assets", x)) ? "/assets/" + x + "?v=" + crypto.createHash("sha1").update(rd("assets/" + x)).digest("hex").slice(0, 10) : m);
    if (a !== b) fs.writeFileSync(path.join(ROOT, f), a); });
`+a);
fs.writeFileSync(f,s);
