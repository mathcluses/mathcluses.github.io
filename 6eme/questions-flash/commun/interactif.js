// ============================================================================
//  OUTILS INTERACTIFS DES QUESTIONS FLASH (à charger après flash.js) — utilisés en 3e, utilisables partout.
//
//  1) CALCULATRICE : une question qui contient FLASH.CALC (un repère invisible) affiche un bouton
//     « Calculatrice » en bas de l'écran. Calculatrice scientifique simple : + − × ÷, parenthèses, virgule,
//     √, x², π, cos, sin, tan et leurs inverses (en degrés, comme au collège).
//     Exemple : { q: "Calcule AC au dixième près." + FLASH.CALC, r: … }
//
//  2) SÉRIE À RANGER : FLASH.serieTri([12, 5, 17]) donne une série dont l'élève peut déplacer les nombres
//     (appuyer sur un nombre et le faire glisser, au doigt ou à la souris) pour la ranger dans l'ordre ;
//     le rang de chaque place est écrit en dessous. Sur la fiche imprimée, c'est une série normale.
// ============================================================================
(function(){
  if(!window.FLASH)return;
  FLASH.CALC='<i class="avec-calc" hidden></i>';

  // ---------- styles ----------
  var st=document.createElement("style");
  st.textContent=
    ".serie-tri{display:flex;flex-wrap:wrap;gap:.35rem .3rem;margin:.5rem 0 .2rem;font-size:clamp(1.1rem,5vw,1.5rem);touch-action:pan-y}"+
    ".serie-tri .st-case{display:flex;flex-direction:column;align-items:center;gap:.1rem}"+
    ".serie-tri .st-v{min-width:2.75rem;min-height:2.75rem;display:flex;align-items:center;justify-content:center;padding:.3rem .5rem;text-align:center;border:2px solid var(--line);border-radius:12px;background:var(--paper);"+
      "cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}"+
    ".serie-tri .st-v.st-tenu{border-color:var(--btn);background:#262f5c;cursor:grabbing;box-shadow:var(--ombre);transform:scale(1.12)}"+
    ".serie-tri .st-rang{font-size:.7rem;font-weight:500;color:var(--muted)}"+
    ".st-aide{display:block;font-size:.8rem;font-weight:500;color:var(--muted);margin-bottom:.3rem}"+
    "#calc-btn{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));z-index:60;"+
      "border:0;border-radius:999px;padding:.75rem 1.1rem;font:700 1rem var(--police);background:var(--btn);color:var(--btn-text);box-shadow:var(--ombre);cursor:pointer}"+
    // Dans la carte des questions, le bouton est dans la barre du haut, à côté de « Quitter » :
    // il ne cache jamais une proposition (un bouton flottant en bas de l'écran les recouvrait sur téléphone)
    "#carte .top{flex-wrap:wrap}#carte .top #prog{flex:1 1 auto;min-width:0}"+
    "#carte .top #calc-btn{position:static;margin-left:auto;display:inline-flex;align-items:center;gap:.35rem;min-height:2.75rem;padding:.3rem .85rem;font-size:.95rem;box-shadow:none}"+
    "#carte .top #calc-btn[hidden]{display:none}"+
    "#calc-btn svg{width:1.15em;height:1.15em;flex:none}"+
    "@media (max-width:420px){#carte .top #calc-btn .c-lib{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}#carte .top #calc-btn{padding:.3rem .75rem}}"+
    "body.avec-calc:not(.calc-dans-carte) main{padding-bottom:calc(5rem + env(safe-area-inset-bottom))}"+
    "#calc{position:fixed;right:max(10px,env(safe-area-inset-right));bottom:max(70px,calc(env(safe-area-inset-bottom) + 70px));z-index:61;width:min(330px,calc(100vw - 20px));"+
      "background:#11172e;border:1px solid var(--line);border-radius:18px;padding:.7rem;box-shadow:var(--ombre)}"+
    "body.calc-dans-carte #calc{bottom:max(14px,env(safe-area-inset-bottom))}"+
    "#calc .c-ecran{background:#060a16;border-radius:12px;padding:.4rem .7rem;margin-bottom:.6rem;text-align:right;min-height:4.2rem}"+
    "#calc .c-exp{font-size:1.05rem;color:var(--muted);word-break:break-all;min-height:1.5rem}"+
    "#calc .c-res{font-size:1.6rem;font-weight:700;color:var(--ink);word-break:break-all}"+
    "#calc .c-touches{display:grid;grid-template-columns:repeat(5,1fr);gap:.35rem}"+
    "#calc button{border:0;border-radius:10px;min-height:2.7rem;font:600 1rem var(--police);background:#222b4d;color:var(--ink);cursor:pointer;padding:0}"+
    "#calc button.c-num{background:#2e386a}#calc button.c-op{background:#3b3f7a}#calc button.c-eg{background:var(--btn);color:var(--btn-text)}#calc button.c-ef{background:#5a2a3a}"+
    "#calc button:active{filter:brightness(1.3)}"+
    "#calc .c-haut{display:flex;justify-content:space-between;align-items:center;margin-bottom:.4rem;font-size:.85rem;color:var(--muted)}"+
    "#calc .c-haut button{min-height:2rem;padding:0 .7rem;background:transparent;border:1px solid var(--line)}"+
    // Téléphone : la calculatrice ouverte est une « feuille » en bas de l'écran, sur toute la largeur ;
    // la page garde une marge de sa hauteur en bas, pour qu'on puisse faire défiler l'énoncé au-dessus
    "@media (max-width:600px){#calc,body.calc-dans-carte #calc{left:0;right:0;bottom:0;width:auto;border-radius:18px 18px 0 0;border-bottom:0;"+
      "padding:.5rem max(.6rem,env(safe-area-inset-right)) max(.6rem,env(safe-area-inset-bottom)) max(.6rem,env(safe-area-inset-left))}"+
      "#calc .c-ecran{min-height:3.4rem;padding:.25rem .6rem;margin-bottom:.45rem}#calc .c-res{font-size:1.4rem}#calc .c-exp{font-size:.95rem;min-height:1.3rem}#calc .c-touches{gap:.3rem}}"+
    "@media (max-width:600px) and (max-height:700px){#calc button{min-height:2.4rem}#calc .c-haut{margin-bottom:.25rem}#calc .c-haut button{min-height:1.9rem}}"+
    "body.calc-ouverte main{padding-bottom:calc(var(--calc-h,0px) + 1rem)}"+
    "@media print{#calc,#calc-btn{display:none!important}}";
  document.head.appendChild(st);

  // =====================================================================
  //  SÉRIE À RANGER
  // =====================================================================
  FLASH.serieTri=function(l){
    var nb=FLASH.outils&&FLASH.outils.nb?FLASH.outils.nb:String;
    return '<span class="st-aide">Fais glisser les nombres pour les ranger.</span><span class="serie-tri">'+l.map(function(x,i){
      return '<span class="st-case"><span class="st-v" tabindex="0">'+nb(x)+'</span><span class="st-rang">'+(i+1)+'</span></span>';
    }).join('<span hidden> ; </span>')+'</span>';
  };
  // On garde le doigt appuyé sur un nombre et on le promène : il passe d'une case à l'autre en poussant les autres.
  var tenu=null;
  document.addEventListener("pointerdown",function(e){
    var v=e.target.closest&&e.target.closest(".serie-tri .st-v");if(!v)return;
    tenu=v;try{v.setPointerCapture(e.pointerId)}catch(err){}
    v.classList.add("st-tenu");e.preventDefault();
  });
  document.addEventListener("pointermove",function(e){
    if(!tenu)return;
    var cases=[].slice.call(tenu.closest(".serie-tri").querySelectorAll(".st-v")),moi=cases.indexOf(tenu),best=-1,dmin=1e9;
    cases.forEach(function(c,i){
      var r=c.getBoundingClientRect(),d=Math.hypot(r.left+r.width/2-e.clientX,(r.top+r.height/2-e.clientY)*1.6);
      if(d<dmin){dmin=d;best=i}
    });
    if(best<0||best===moi)return;
    var val=cases.map(function(c){return c.textContent}),x=val.splice(moi,1)[0];val.splice(best,0,x);
    cases.forEach(function(c,i){c.textContent=val[i]});
    tenu.classList.remove("st-tenu");tenu=cases[best];tenu.classList.add("st-tenu");
  });
  function lacher(){if(!tenu)return;tenu.classList.remove("st-tenu");tenu=null}
  document.addEventListener("pointerup",lacher);document.addEventListener("pointercancel",lacher);
  // Au clavier : la case qui a le focus change de place avec sa voisine (flèches gauche / droite, ou haut / bas)
  document.addEventListener("keydown",function(e){
    var v=e.target.closest&&e.target.closest(".serie-tri .st-v");if(!v||e.ctrlKey||e.metaKey||e.altKey)return;
    var sens={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];if(!sens)return;
    var cases=[].slice.call(v.closest(".serie-tri").querySelectorAll(".st-v")),i=cases.indexOf(v),j=i+sens;
    e.preventDefault();e.stopPropagation();
    if(j<0||j>=cases.length)return;
    var t=cases[j].textContent;cases[j].textContent=v.textContent;v.textContent=t;cases[j].focus();
  },true);

  // =====================================================================
  //  CALCULATRICE
  // =====================================================================
  var btn=null,boite=null,exp="",res="",dernier=null;
  var ICONE='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M8.5 6.5h7M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h.01M12 18h.01M15.5 18h.01"/></svg>';
  var TOUCHES=[
    ["cos","cos(","c-fn"],["sin","sin(","c-fn"],["tan","tan(","c-fn"],["√","√(","c-fn"],["x²","²","c-fn"],
    ["cos⁻¹","cos⁻¹(","c-fn"],["sin⁻¹","sin⁻¹(","c-fn"],["tan⁻¹","tan⁻¹(","c-fn"],["(","(","c-fn"],[")",")","c-fn"],
    ["7","7","c-num"],["8","8","c-num"],["9","9","c-num"],["⌫","⌫","c-ef"],["C","C","c-ef"],
    ["4","4","c-num"],["5","5","c-num"],["6","6","c-num"],["×","×","c-op"],["÷","÷","c-op"],
    ["1","1","c-num"],["2","2","c-num"],["3","3","c-num"],["+","+","c-op"],["−","−","c-op"],
    ["0","0","c-num"],[",",",","c-num"],["π","π","c-fn"],["Rép","Rép","c-fn"],["=","=","c-eg"]];
  function nbAff(x){
    if(!isFinite(x))return "Erreur";
    var s=String(Math.round(x*1e10)/1e10);if(/e/.test(s))s=x.toPrecision(10);
    return s.replace(".",",").replace(/-/g,"−");
  }
  // petit analyseur (pas d'eval) : expression → nombre ; multiplication implicite (2π, 3(4+1), 2cos(30))
  function calculer(s){
    var i=0,FN={"cos(":1,"sin(":1,"tan(":1,"cos⁻¹(":1,"sin⁻¹(":1,"tan⁻¹(":1,"√(":1},D=Math.PI/180;
    function voir(){return s.slice(i)}
    function lireFn(){for(var f in FN)if(voir().indexOf(f)===0){i+=f.length;return f}return null}
    function somme(){var v=produit();while(i<s.length&&(s[i]==="+"||s[i]==="−")){var o=s[i++],w=produit();v=o==="+"?v+w:v-w}return v}
    function debutFacteur(){var c=s[i];return c!==undefined&&(/[0-9,(π√]/.test(c)||/^(cos|sin|tan|Rép)/.test(voir()))}
    function produit(){
      var v=unaire();
      for(;;){
        if(s[i]==="×"||s[i]==="÷"){var o=s[i++],w=unaire();v=o==="×"?v*w:v/w}
        else if(debutFacteur())v=v*unaire();
        else return v;
      }
    }
    function unaire(){if(s[i]==="−"){i++;return -unaire()}if(s[i]==="+"){i++;return unaire()}return carre()}
    function carre(){var v=base();while(s[i]==="²"){i++;v=v*v}return v}
    function base(){
      var f=lireFn();
      if(f){var a=somme();if(s[i]===")")i++;
        if(f==="cos(")return Math.cos(a*D);if(f==="sin(")return Math.sin(a*D);if(f==="tan(")return Math.tan(a*D);
        if(f==="√(")return a<0?NaN:Math.sqrt(a);
        if(f==="cos⁻¹(")return Math.acos(a)/D;if(f==="sin⁻¹(")return Math.asin(a)/D;return Math.atan(a)/D}
      if(s[i]==="("){i++;var v=somme();if(s[i]===")")i++;return v}
      if(s[i]==="π"){i++;return Math.PI}
      if(voir().indexOf("Rép")===0){i+=3;return dernier===null?0:dernier}
      var m=/^[0-9]+(,[0-9]*)?|^,[0-9]+/.exec(voir());
      if(!m)throw new Error("syntaxe");
      i+=m[0].length;return parseFloat(m[0].replace(",","."));
    }
    var v=somme();if(i<s.length)throw new Error("syntaxe");return v;
  }
  function maj(){boite.querySelector(".c-exp").textContent=exp||" ";boite.querySelector(".c-res").textContent=res||"0"}
  function touche(k){
    if(k==="C"){exp="";res=""}
    else if(k==="⌫"){
      var fns=["cos⁻¹(","sin⁻¹(","tan⁻¹(","cos(","sin(","tan(","√(","Rép"],fait=false;
      fns.forEach(function(f){if(!fait&&exp.slice(-f.length)===f){exp=exp.slice(0,-f.length);fait=true}});
      if(!fait)exp=exp.slice(0,-1);
    }
    else if(k==="="){
      if(!exp)return;
      var ouv=(exp.match(/\(/g)||[]).length-(exp.match(/\)/g)||[]).length,e=exp+new Array(Math.max(0,ouv)+1).join(")");
      try{var v=calculer(e);res=nbAff(v);if(isFinite(v))dernier=v}catch(err){res="Erreur de saisie"}
    }
    else{
      if(res&&/^[+−×÷²]$/.test(k)&&exp&&res!=="Erreur de saisie"&&exp.indexOf("Rép")<0&&boite.dataset.fini==="1")exp="Rép";
      exp+=k;
    }
    boite.dataset.fini=k==="="?"1":"0";
    maj();
  }
  function libelle(t){btn.querySelector(".c-lib").textContent=t;btn.setAttribute("aria-expanded",t==="Fermer"?"true":"false")}
  // ouvre ou ferme la calculatrice ; ouverte, la page réserve sa hauteur en bas et l'énoncé remonte en haut de l'écran
  function ouvrir(oui){
    boite.hidden=!oui;libelle(oui?"Fermer":"Calculatrice");
    document.body.classList.toggle("calc-ouverte",oui);
    if(!oui)return;
    document.documentElement.style.setProperty("--calc-h",boite.offsetHeight+"px");
    var q=document.getElementById("q"),r=q&&q.getBoundingClientRect();
    if(r&&matchMedia("(max-width:600px)").matches&&boite.getBoundingClientRect().top<r.bottom&&r.top>8)window.scrollBy(0,r.top-8);   // seulement en « feuille » sur toute la largeur
  }
  function creer(){
    btn=document.createElement("button");btn.id="calc-btn";btn.type="button";btn.innerHTML=ICONE+'<span class="c-lib">Calculatrice</span>';
    btn.setAttribute("aria-controls","calc");btn.setAttribute("aria-expanded","false");
    btn.addEventListener("click",function(e){e.stopPropagation();ouvrir(boite.hidden)});
    boite=document.createElement("div");boite.id="calc";boite.hidden=true;
    boite.innerHTML='<div class="c-haut"><span>Calculatrice · degrés</span><button type="button" class="c-ferme">Fermer</button></div>'+
      '<div class="c-ecran"><div class="c-exp"></div><div class="c-res">0</div></div><div class="c-touches">'+
      TOUCHES.map(function(t){return '<button type="button" class="'+t[2]+'" data-k="'+t[1]+'">'+t[0]+'</button>'}).join("")+'</div>';
    boite.addEventListener("click",function(e){
      e.stopPropagation();
      var b=e.target.closest("button");if(!b)return;
      if(b.classList.contains("c-ferme")){ouvrir(false);return}
      touche(b.dataset.k);
    });
    // dans la barre du haut de la carte (à côté de « Quitter ») ; sinon, bouton flottant en bas à droite
    var stop=document.getElementById("stop");
    if(stop&&stop.parentNode&&stop.parentNode.classList.contains("top")){stop.parentNode.insertBefore(btn,stop);document.body.classList.add("calc-dans-carte")}
    else document.body.appendChild(btn);
    document.body.appendChild(boite);
    maj();
  }
  // le bouton n'apparaît que si la question affichée contient le repère FLASH.CALC
  function verifier(){
    var q=document.getElementById("q"),avec=!!(q&&q.querySelector(".avec-calc")&&q.offsetParent!==null);
    if(avec&&!btn)creer();
    if(!btn)return;
    // ne rien réécrire si rien ne change : sinon le MutationObserver se relance en boucle et la page se fige
    if(btn.hidden!==!avec)btn.hidden=!avec;
    if(document.body.classList.contains("avec-calc")!==avec)document.body.classList.toggle("avec-calc",avec);
    if(!avec&&!boite.hidden)ouvrir(false);
  }
  new MutationObserver(verifier).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["class","hidden","style"]});
  document.addEventListener("keydown",function(e){
    if(!boite||boite.hidden)return;
    var k=e.key,m={"*":"×","/":"÷","-":"−",".":",","Enter":"=","Backspace":"⌫","Escape":"C"};
    if(/^[0-9+(),]$/.test(k)||m[k]){e.preventDefault();touche(m[k]||k)}
  });
})();
