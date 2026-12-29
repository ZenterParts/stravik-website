// languages (preview): only for people who opened a link with ?lang=pt; ?lang=off ends it. Everyone else gets the English site as before.
(function(){try{const l=new URLSearchParams(location.search).get("lang");
  if(l==="off"){localStorage.removeItem("stravik-lang");localStorage.removeItem("stravik-lang-preview");}
  else if(l==="en"||l==="pt"){localStorage.setItem("stravik-lang",l);localStorage.setItem("stravik-lang-preview","1");}
  if(localStorage.getItem("stravik-lang-preview")!=="1")return;
  const s=document.createElement("script");s.src="/assets/i18n.js?h="+Math.floor(Date.now()/36e5);document.head.appendChild(s);
}catch(e){}})();
