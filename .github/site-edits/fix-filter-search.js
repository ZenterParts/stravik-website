// Filter catalogue search did nothing: the catalogue lives in a shadow root, and once the input event has finished the
// browser points e.target at the outer page element, so the delayed handler read undefined.value and threw. Read the box itself.
const fs = require("fs");
function edit(f, a, b) { const s = fs.readFileSync(f, "utf8"); const n = s.split(a).length - 1; if (n !== 1) throw new Error(f + ": expected 1 match, found " + n); fs.writeFileSync(f, s.replace(a, () => b)); console.log("edited " + f); }
edit("assets/fcat.js", "t=setTimeout(()=>{q=e.target.value.trim();", "t=setTimeout(()=>{q=$('q').value.trim();");
