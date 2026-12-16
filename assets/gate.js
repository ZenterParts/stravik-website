// Stravik catalogue access.
// The catalogues, the part pages and part search are open to everyone. OE and cross-reference numbers are for
// approved customers (in the catalogues chosen for them) and Stravik staff only:
//   - the published catalogue files (/*.json) and the part pages carry no OE or cross-reference numbers (the public
//     catalogue functions in Supabase leave them out; switch: stravik_settings.public_oe_numbers);
//   - StravikData.load(url) gives app.js, stdcat.js and fcat.js the catalogue: the public file for visitors, and for an
//     approved customer or staff member the full catalogue from Supabase (same shape, with the numbers), so OE and
//     cross-reference search work for them;
//   - on part pages (/part/..., /filter/...) the "OE and cross-reference numbers" block (data-nums) is filled from
//     Supabase (stravik_part_numbers) for them, and invites everyone else to sign in or register;
//   - visitors see a short note on the catalogue pages (StravikGate.note).
// Price requests (cart and "Can't find your part?") stay with approved customers: app.js asks StravikGate first.
// The range landing pages (/range/<range>/): the "Register with us" strip is hidden for approved customers.
// Stravik staff: signed in on the website with their staff account, or signed in to the admin site (/admin/) in the
// same browser.
(function(){
  "use strict";
  var STORE="stravik-buyer-auth";   // the customer session (assets/dealer.js), separate from the staff session
  var hasSession=function(){try{return !!localStorage.getItem(STORE);}catch(e){return false;}};
  var D=function(){return window.StravikDealer||null;};
  // staff signed in to the admin site in this browser (its own session, checked with the database)
  var SB="https://kyegujgvlsbttyrlibgn.supabase.co",ADMIN="sb-kyegujgvlsbttyrlibgn-auth-token",
      ANON="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt5ZWd1amd2bHNidHR5cmxpYmduIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTEyNTQ4NjUsImV4cCI6MjEwNjgzMDg2NX0.qw8n7Y9l8zO-npZ4BDlqK9PvksRQpEVg6BxqEo_MnWs";
  var staffAdmin=false;
  function adminToken(){try{var s=JSON.parse(localStorage.getItem(ADMIN)||"null");if(s&&s.access_token&&(!s.expires_at||s.expires_at*1000>Date.now()+30000))return s.access_token;}catch(e){}return null;}
  function staffCheck(){
    var t=adminToken();if(!t)return Promise.resolve(false);
    return fetch(SB+"/rest/v1/rpc/my_staff_role",{method:"POST",headers:{apikey:ANON,Authorization:"Bearer "+t,"Content-Type":"application/json"},body:"{}"})
      .then(function(r){return r.ok?r.json():null;}).then(function(v){staffAdmin=!!v;return staffAdmin;},function(){return false;});
  }
  var settled=false;   // the account checks have finished (or given up), so "wait" can end
  var checkP=null;
  function check(){var d=D();var done=function(){settled=true;};
    return checkP||(checkP=Promise.all([(d&&d.ready?d.ready():Promise.resolve()).catch(function(){}),staffCheck()]).then(done,done));}

  // "ok" approved customer | "wait" signed in, still being checked | "pending" registration under review |
  // "changes" registration sent back | "inactive" account suspended | "register" signed in, business not registered | "none" not signed in
  function state(){
    var d=D(),me=d&&d.state&&d.state.me,dl=me&&me.dealer;
    if(dl&&dl.status==="Approved")return "ok";
    if(me&&me.staff||staffAdmin)return "ok";   // Stravik staff
    if(!settled&&((d?(d.pending&&d.pending()):hasSession())||adminToken()))return "wait";
    if(dl&&dl.status==="Pending")return "pending";
    if(dl&&dl.status==="Rejected")return "changes";
    if(dl&&dl.status==="Suspended")return "inactive";
    return me?"register":"none";
  }

  var TEXT={
    wait:["Checking your account","One moment while we confirm your customer account.",[]],
    none:["Register with us to see our catalogues","The Stravik catalogues, part search and price requests are open to our trade customers. Create a customer account and register your business. Once our team approves it, you can search every catalogue, see your prices and order online.",
      [["Create an account","/#/dealer?m=new","gold"],["Sign in","/#/dealer","line"]]],
    register:["Register your business to see our catalogues","You're signed in. Tell us about your business and our team will review your registration. Once it's approved, the catalogues open for you.",
      [["Register your business","/#/dealer/register","gold"]]],
    pending:["Your registration is with our team","Thanks for registering. You can open the catalogues as soon as your account is approved, and we'll email you when it is.",
      [["View your account","/#/dealer","line"]]],
    changes:["We need a few changes to your registration","Please check your registration and send it again. The catalogues open once your account is approved.",
      [["Update your registration","/#/dealer/register","gold"]]],
    inactive:["Your account can't open the catalogues right now","Please contact us and we'll help you get access again.",
      [["Contact us","/#/contact","gold"],["View your account","/#/dealer","line"]]]
  };
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});};
  function html(st){
    var t=TEXT[st]||TEXT.none;
    return '<section class="sv-gate" data-gate="'+st+'"><div class="wrap"><div class="sv-gate-card">'+
      '<span class="sv-gate-k">Stravik catalogues</span><h1>'+esc(t[0])+'</h1><p>'+esc(t[1])+'</p>'+
      (st==="wait"?'<p class="loading">Loading…</p>':'')+
      (t[2].length?'<div class="sv-gate-btns">'+t[2].map(function(b){return '<a class="btn '+b[2]+'" href="'+b[1]+'">'+esc(b[0])+'</a>';}).join("")+'</div>':'')+
      (st==="none"||st==="register"?'<ul class="sv-gate-why"><li>Search by Stravik, OE or competitor number, or by vehicle</li><li>Your prices next to every part</li><li>Order online, and track your orders</li></ul>':'')+
      '<p class="sv-gate-more">Want to know more first? <a href="/#/products">See our product ranges</a> or <a href="/#/contact">contact us</a>.'+
      (st==="none"?' Stravik staff: <a href="/#/dealer">sign in</a> with your staff email, or sign in to the <a href="/admin/">admin site</a> first.':'')+'</p>'+
      '</div></div></section>';
  }

  // the note on catalogue pages for visitors who don't see the OE and cross-reference numbers
  var NOTE_TXT={
    none:["You're seeing the public catalogue.","Registered Stravik customers also see the OE and cross-reference numbers of every part, and their prices.",[["Register with us","/#/dealer?m=new"],["Sign in","/#/dealer"]]],
    register:["You're seeing the public catalogue.","Register your business to see OE and cross-reference numbers and your prices.",[["Register your business","/#/dealer/register"]]],
    pending:["Your registration is with our team.","OE and cross-reference numbers and your prices appear here once your account is approved.",[["View your account","/#/dealer"]]],
    changes:["We need a few changes to your registration.","OE and cross-reference numbers and your prices appear here once your account is approved.",[["Update your registration","/#/dealer/register"]]],
    inactive:["Your account can't see OE and cross-reference numbers right now.","Please contact us and we'll help you get access again.",[["Contact us","/#/contact"]]]
  };
  function note(st){
    var t=NOTE_TXT[st]||NOTE_TXT.none;
    return '<div class="sv-note" data-gate-note="'+st+'"><div class="wrap"><p><b>'+esc(t[0])+'</b> '+esc(t[1])+'</p>'+
      '<span class="sv-note-btns">'+t[2].map(function(b){return '<a href="'+b[1]+'">'+esc(b[0])+'</a>';}).join("")+'</span></div></div>';
  }
  function numsInvite(st){
    var t=NOTE_TXT[st]||NOTE_TXT.none;
    return '<h2 class="nums-h">OE and cross-reference numbers</h2><p class="sv-nums-note">'+
      (st==="pending"||st==="changes"?"Shown once your customer account is approved. ":st==="inactive"?"Not available for your account right now. ":"For registered Stravik customers. ")+
      t[2].map(function(b){return '<a href="'+b[1]+'">'+esc(b[0])+'</a>';}).join(" · ")+'</p>';
  }

  // styles (site colours from site.css)
  var css=".sv-gate{padding:56px 0 72px;background:var(--paper,#f2f3f2)}"+
    ".sv-gate-card{max-width:720px;margin:0 auto;background:var(--white,#fff);border:1px solid var(--line,#e1e4e1);border-top:3px solid var(--gold,#a97c42);padding:34px 36px;border-radius:4px}"+
    ".sv-gate-k{display:block;font:600 13px var(--display,'Saira Semi Condensed',sans-serif);letter-spacing:.15em;text-transform:uppercase;color:var(--gold-dark,#8a6232);margin-bottom:8px}"+
    ".sv-gate h1{font-family:var(--display,'Saira Semi Condensed',sans-serif);font-size:clamp(28px,3.4vw,38px);line-height:1.1;margin:0 0 12px;color:var(--ink,#0b203d)}"+
    ".sv-gate p{margin:0 0 14px;color:var(--muted,#5b6472);font-size:17px;line-height:1.5}"+
    ".sv-gate-btns{display:flex;flex-wrap:wrap;gap:10px;margin:20px 0 6px}"+
    ".sv-gate-why{margin:18px 0 0;padding:16px 0 0 20px;border-top:1px solid var(--line,#e1e4e1);color:var(--ink,#0b203d);line-height:1.7}"+
    ".sv-gate-more{margin:18px 0 0 !important;font-size:15px !important}"+
    ".sv-note{background:var(--ink,#0b203d);color:#fff;font-size:15px;line-height:1.45}"+
    ".sv-note .wrap{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 18px;padding-top:10px;padding-bottom:10px}"+
    ".sv-note p{margin:0;color:#dfe5ee}.sv-note b{color:#fff}"+
    ".sv-note-btns{display:flex;gap:14px;flex-wrap:wrap}.sv-note-btns a{color:var(--gold-light,#d9b27a);font-weight:600;text-decoration:underline;text-underline-offset:3px}"+
    ".sv-nums-note{color:var(--muted,#5b6472);margin:0 0 18px}.sv-nums-note a{color:var(--gold-deep,#8a6232);font-weight:600}"+
    ".sv-nr{margin:10px 0 0;font-size:15px;color:var(--muted,#5b6472)}.sv-nr a{color:var(--gold-deep,#8a6232);font-weight:600}"+
    "@media (max-width:600px){.sv-gate{padding:28px 0 40px}.sv-gate-card{padding:24px 20px}}";
  function addCss(){if(document.getElementById("sv-gate-css"))return;var s=document.createElement("style");s.id="sv-gate-css";s.textContent=css;(document.head||document.documentElement).appendChild(s);}
  addCss();

  window.StravikGate={state:state,html:html,note:note,check:check,hasSession:hasSession};

  // ---- catalogue data: the public file, or the full catalogue (with OE and cross-reference numbers) for approved
  // customers and staff. Same data shape either way, so the catalogue pages work unchanged.
  var RPC={"/filters.json":["stravik_filters_catalogue",{}],"/steering-suspension.json":["stravik_ss_catalogue",{}],
    "/shock-absorbers.json":["stravik_sa_catalogue",{}],"/brakes.json":["stravik_brake_catalogue",{}],"/gas-springs.json":["stravik_gas_spring_catalogue",{}],
    "/ignition-coils.json":["stravik_std_catalogue",{p_sub:"Ignition Coils"}],"/bulbs.json":["stravik_std_catalogue",{p_sub:"Bulbs"}],
    "/horns.json":["stravik_std_catalogue",{p_sub:"Horns"}],"/wiper-blades.json":["stravik_std_catalogue",{p_sub:"Wiper Blades"}],
    "/water-pumps.json":["stravik_std_catalogue",{p_sub:"Water Pumps"}],"/alternators.json":["stravik_std_catalogue",{p_sub:"Alternators"}],
    "/starters.json":["stravik_std_catalogue",{p_sub:"Starters"}],"/spark-plugs.json":["stravik_std_catalogue",{p_sub:"Spark Plugs"}],
    "/clutch-kits.json":["stravik_std_catalogue",{p_sub:"Clutch Kits"}]};
  // the signed-in person's token: the customer session (fresh, from the sign-in library), else the admin site's
  function token(){
    var d=D();
    if(d&&d.state&&d.state.me&&d.client)return d.client().then(function(c){return c.auth.getSession();})
      .then(function(r){return (r&&r.data&&r.data.session&&r.data.session.access_token)||adminToken();},function(){return adminToken();});
    return Promise.resolve(adminToken());
  }
  function rpc(fn,args){
    return token().then(function(t){if(!t)throw new Error("not signed in");
      return fetch(SB+"/rest/v1/rpc/"+fn,{method:"POST",headers:{apikey:ANON,Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify(args||{})});})
      .then(function(r){if(!r.ok)throw new Error("Status "+r.status);return r.json();});
  }
  var fileJson=function(url){return fetch(url,{cache:"no-cache"}).then(function(r){if(!r.ok)throw new Error("Status "+r.status);return r.json();});};
  // the full catalogues of a signed-in customer or staff member, kept in the browser for an hour (per account)
  var FULL="stravik-full-v1",FULL_AGE=36e5;
  function sub(t){try{var p=t.split(".")[1].replace(/-/g,"+").replace(/_/g,"/");return JSON.parse(atob(p+"===".slice((p.length+3)%4))).sub||"";}catch(e){return "";}}
  function fullCached(url,get){
    if(!window.caches)return get();
    return token().then(function(t){
      var who=t&&sub(t);if(!who)return get();
      var key=location.origin+"/__full"+String(url).split("?")[0]+"?who="+encodeURIComponent(who);
      return caches.open(FULL).then(function(c){return c.match(key).then(function(r){
        if(r&&Date.now()-(+r.headers.get("x-at")||0)<FULL_AGE)return r.json();
        return get().then(function(j){c.put(key,new Response(JSON.stringify(j),{headers:{"Content-Type":"application/json","x-at":String(Date.now())}})).catch(function(){});return j;});
      });},function(){return get();});
    },function(){return get();});
  }
  var loadedOk=null;   // whether this page loaded its catalogue data as an approved customer (true) or as a visitor (false)
  function load(url){
    var f=RPC[String(url).split("?")[0]];
    var wait=(hasSession()||adminToken())?check():Promise.resolve();
    return wait.then(function(){
      var ok=state()==="ok";if(loadedOk===null)loadedOk=ok;
      if(!f||!ok)return fileJson(url);
      return fullCached(url,function(){return rpc(f[0],f[1]).then(function(j){if(!j||typeof j!=="object")throw new Error("empty");return j;});})
        .catch(function(){return fileJson(url);});
    });
  }
  // number search for everyone (Find a part): which website parts carry an OE or cross-reference number
  function find(q){
    return fetch(SB+"/rest/v1/rpc/stravik_number_search",{method:"POST",headers:{apikey:ANON,Authorization:"Bearer "+ANON,"Content-Type":"application/json"},body:JSON.stringify({p_q:String(q||"")})})
      .then(function(r){if(!r.ok)throw new Error("Status "+r.status);return r.json();}).then(function(a){return Array.isArray(a)?a:[];});
  }
  window.StravikData={load:load,rpc:rpc,find:find};
  // a visitor's search found nothing: say that OE and cross-reference search is for registered customers
  var NR_SEL=".noresults,.sc-empty";
  function nrNote(root){
    var st=state();if(st==="ok"||st==="wait")return;
    Array.prototype.forEach.call((root||document).querySelectorAll(NR_SEL),function(el){
      if(el.querySelector(".sv-nr"))return;
      var t=NOTE_TXT[st]||NOTE_TXT.none;
      el.insertAdjacentHTML("beforeend",'<p class="sv-nr">Registered Stravik customers also see the OE and cross-reference numbers of every part. '+
        t[2].map(function(b){return '<a href="'+b[1]+'">'+esc(b[0])+'</a>';}).join(" · ")+'</p>');
    });
  }
  document.addEventListener("DOMContentLoaded",function(){
    var app=document.getElementById("app");if(!app||!window.MutationObserver)return;
    var q=false;new MutationObserver(function(){if(q)return;q=true;setTimeout(function(){q=false;nrNote(app);},0);}).observe(app,{childList:true,subtree:true});
  });
  // signed in or out after a catalogue was loaded: load the page again, so the numbers appear or go
  document.addEventListener("stravik-prices",function(){
    var s0=state();if(s0!=="ok"&&s0!=="wait"&&window.caches)caches.delete(FULL).catch(function(){});   // signed out: forget the full catalogues
    if(loadedOk===null)return;var st=state();if(st==="wait")return;
    if((st==="ok")!==loadedOk){loadedOk=null;location.reload();}
  });

  // ---- range landing pages: "Find your …" and the "Register with us" strip
  var NOTE={pending:"Thanks, your registration is with our team. You'll see OE and cross-reference numbers and your prices as soon as your account is approved.",
    changes:"We need a few changes to your registration. Update it and send it again to see OE and cross-reference numbers and your prices.",
    inactive:"Your account can't see OE and cross-reference numbers or prices right now. Please contact us.",
    register:"You're signed in. Register your business to see OE and cross-reference numbers and your prices."};
  function landing(){
    var links=document.querySelectorAll("[data-rl-open]");if(!links.length)return;
    var st=state(),ok=st==="ok";
    Array.prototype.forEach.call(links,function(a){a.href=a.getAttribute("data-cat");});
    var g=document.getElementById("rl-gate"),t=document.getElementById("rl-gate-t");
    if(g)g.hidden=ok;
    if(t&&NOTE[st])t.textContent=NOTE[st];
  }
  if(!(document.currentScript&&(document.currentScript.hasAttribute("data-lock")||document.currentScript.hasAttribute("data-cat")))){
    document.addEventListener("DOMContentLoaded",function(){if(document.querySelector("[data-rl-open]")){landing();check().then(landing);}});
    document.addEventListener("stravik-prices",landing);
  }

  // ---- static catalogue and part pages (tools/build-pages.js loads this file in the head with data-cat; older
  // pages still say data-lock): a note for visitors, and the OE and cross-reference numbers for approved customers
  var me=document.currentScript;
  if(!(me&&(me.hasAttribute("data-cat")||me.hasAttribute("data-lock"))))return;
  var numsDone={};
  function nums(){
    var st=state();
    Array.prototype.forEach.call(document.querySelectorAll("[data-nums]"),function(el){
      var pn=el.getAttribute("data-nums");
      if(st==="wait"){el.innerHTML="";return;}
      if(st!=="ok"){el.innerHTML=numsInvite(st);return;}
      if(numsDone[pn]===el)return;numsDone[pn]=el;
      el.innerHTML='<h2 class="nums-h">OE and cross-reference numbers</h2><p class="sv-nums-note loading">Loading…</p>';
      rpc("stravik_part_numbers",{p_pn:pn}).then(function(n){
        var chips=function(a){return '<div class="chips">'+a.map(function(x){return '<span>'+esc(x)+'</span>';}).join("")+'</div>';};
        if(!n||(!n.oe.length&&!n.xr.length)){el.innerHTML="";return;}
        el.innerHTML=(n.oe.length?'<h2 class="nums-h">OE numbers</h2>'+chips(n.oe):"")+(n.xr.length?'<h2 class="nums-h">Cross-reference numbers</h2>'+chips(n.xr):"");
      },function(){numsDone[pn]=null;el.innerHTML="";});
    });
  }
  function paint(){
    var app=document.getElementById("app");if(!app)return;
    var st=state(),g=app.querySelector(":scope>.sv-note");
    if(st==="ok"||st==="wait"){if(g)g.remove();}
    else if(!g)app.insertAdjacentHTML("afterbegin",note(st));
    else if(g.getAttribute("data-gate-note")!==st)g.outerHTML=note(st);
    nums();
  }
  document.addEventListener("DOMContentLoaded",function(){
    paint();
    check().then(paint);
  });
  document.addEventListener("stravik-prices",paint);   // signed in or out in this tab
  window.addEventListener("storage",function(e){if(e.key===STORE)setTimeout(function(){var d=D();if(d&&d.refresh)d.refresh().then(paint,paint);else paint();},50);});
})();
