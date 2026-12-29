// Hidden language preview: loader in common.js, and search words in the chosen language
const fs=require("fs");
function edit(f,a,b,n){const s=fs.readFileSync(f,"utf8"),c=s.split(a).length-1;if(c!==(n||1))throw new Error(f+": expected "+(n||1)+", found "+c+": "+a.slice(0,60));fs.writeFileSync(f,s.split(a).join(b));}
const W='const words=q.toLowerCase().split(/\\s+/).filter(Boolean);';
edit("assets/app.js",W,'const words=(window.svq?window.svq(q):q).toLowerCase().split(/\\s+/).filter(Boolean);',3);
edit("assets/app.js",'if(mode==="text"){const w=lc(q)','if(mode==="text"){if(window.svq)q=window.svq(q);const w=lc(q)');
edit("assets/stdcat.js",'function textHit(i,q){const w=lc(q)','function textHit(i,q){const w=lc(window.svq?window.svq(q):q)');
const c=fs.readFileSync("assets/common.js","utf8");
if(!c.includes("stravik-lang-preview"))fs.writeFileSync("assets/common.js",c.replace(/\n*$/,"\n")+fs.readFileSync("tools/language-hook.js","utf8"));
fs.unlinkSync("tools/language-hook.js");
