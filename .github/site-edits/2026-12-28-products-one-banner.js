// Products page: one banner in place of three titles saying the same thing. The video banner now carries the page title
// "Our products"; the blue band (title, summary and six range tabs, all repeated by the cards below) and the visible
// "Product ranges" heading are gone, so the range cards start right under the banner. The pages of each range keep their tabs.
const fs=require("fs");
const edit=(f,pairs)=>{let s=fs.readFileSync(f,"utf8");for(const [a,b] of pairs){const n=s.split(a).length-1;if(n!==1)throw new Error(f+": expected once, found "+n+": "+a.slice(0,80));s=s.replace(a,()=>b);}return [f,s];};
const out=[
edit("assets/app.js",[
[`<h2 id="prange-h">The Stravik range</h2>`,`<h1 id="prange-h">Our products</h1>`],
[`  <div class="pagehead"><div class="wrap">
    <div class="crumbs"><a href="#/">Home</a><span>/</span><span>Our products</span></div>
    <h1>Our products</h1>
    <p>Filters, electrical parts, batteries, braking, chassis systems and shock absorbers, of OE equivalent quality.</p>
    <div class="tabs" role="list">\${prodTabs("")}</div>
  </div></div>

  <section class="block"><div class="wrap">
    <div class="head"><div><h2>Product ranges</h2><p>Choose a range to see its part types, or open a catalogue to search by part number.</p></div></div>
`,`  <section class="block"><div class="wrap">
    <h2 class="sr">Product ranges</h2>
`]]),
edit("assets/site.css",[[`.hero.prange h2{`,`.hero.prange h1{`]])];
out.forEach(([f,s])=>fs.writeFileSync(f,s));
