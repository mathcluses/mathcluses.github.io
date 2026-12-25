// ============================================================================
//  MOTEUR DES QUESTIONS FLASH (6e)
//  Ce fichier est commun à tous les chapitres : il n'y a rien à y modifier pour
//  ajouter des questions. Les questions d'un chapitre sont dans le index.html
//  de son dossier (voir le mode d'emploi en haut de ces fichiers).
//
//  Déroulement voulu, très simple (pensé pour le téléphone et pour des élèves de 6e) :
//   • l'élève touche une partie du chapitre → la série démarre tout de suite ;
//   • il répond en touchant une proposition parmi 6 à 8 (jamais de clavier) ;
//   • on passe tout seul à la question suivante ;
//   • une échelle de couleur (rouge → vert) bouge à chaque réponse ; à la fin, pas de note,
//     seulement un niveau en couleur.
//
//  Plan : outils pour écrire les questions (H) → fabrication des propositions →
//  niveau en couleur → écrans → FLASH.chapitre().
// ============================================================================
(function(){
  var $=function(i){return document.getElementById(i)};

  // Durées avant de passer tout seul à la question suivante (en millisecondes).
  // Après une erreur, l'élève lit la correction puis touche l'écran ou une touche ; sinon on passe au bout de 15 s.
  var PAUSE_JUSTE=1100, PAUSE_FAUX=15000, PAUSE_FAUX_LOIN=30000;   // _LOIN : la correction était hors de l'écran (il a fallu la faire défiler)

  // ===== MISE À JOUR AUTOMATIQUE =====
  // Le navigateur garde les fichiers du site en mémoire (cache) jusqu'à 10 minutes : sans ça, après une mise en ligne,
  // un élève pourrait encore voir l'ancienne version. À chaque page, on relit ce fichier-ci SANS cache (petite requête) :
  // si sa VERSION est différente de celle qui tourne, on retélécharge les fichiers de la page et on la recharge, une fois.
  // ► À CHAQUE MISE EN LIGNE : changer VERSION (n'importe quelle valeur nouvelle, par exemple la date et une lettre).
  var VERSION="2026-12-25a";
  (function(){
    var moi=document.currentScript&&document.currentScript.src;
    if(!moi||!window.fetch||location.protocol==="file:")return;
    fetch(moi.split("?")[0],{cache:"no-store"}).then(function(r){return r.ok?r.text():""}).then(function(t){
      var m=t.match(/var VERSION="([^"]*)"/);if(!m||m[1]===VERSION)return;
      try{if(sessionStorage.getItem("flash6-maj")===m[1])return;sessionStorage.setItem("flash6-maj",m[1])}catch(e){return}   // une seule fois
      // la page et tous les fichiers du site qu'elle a chargés (scripts, styles, images) : on remplace leur copie en cache
      var urls=[location.href.split("#")[0]].concat(performance.getEntriesByType("resource").map(function(e){return e.name})
        .filter(function(u){return u.indexOf(location.origin+"/")===0}));
      Promise.all(urls.map(function(u){return fetch(u,{cache:"reload"}).catch(function(){})})).then(function(){location.reload()});
    }).catch(function(){});
  })();

  // ===== THÈME CLAIR / SOMBRE ET COULEUR DU NIVEAU (même code que commun/theme.js, pour les pages qui ne chargent que flash.js) =====
  // Thème du téléphone (prefers-color-scheme) sauf choix de l'élève (bouton ☀️ / 🌙 en haut des pages, clé « theme-site »).
  // L'atelier pixel art (espace prof) garde le thème sombre.
  (function(){
    if(window.THEME||/\/pixel-art\//.test(location.pathname))return;
    var CLE="theme-site",html=document.documentElement;
    var mq=window.matchMedia?matchMedia("(prefers-color-scheme: light)"):null;
    var m=location.pathname.match(/\/([3-6])eme\/questions-flash\//);if(m&&!html.getAttribute("data-niveau"))html.setAttribute("data-niveau",m[1]);
    function choisi(){try{return localStorage.getItem(CLE)}catch(e){return null}}
    function actuel(){return html.getAttribute("data-theme")||"sombre"}
    function maj(b){var c=actuel()==="clair";b.textContent=c?"🌙":"☀️";b.setAttribute("aria-label",c?"Passer en mode sombre":"Passer en mode clair");b.title=b.getAttribute("aria-label")}
    function appliquer(){
      var t=choisi();if(t!=="clair"&&t!=="sombre")t=mq&&mq.matches?"clair":"sombre";
      html.setAttribute("data-theme",t);
      [].forEach.call(document.querySelectorAll(".theme-btn"),maj);
      try{document.dispatchEvent(new CustomEvent("theme",{detail:t}))}catch(e){}
    }
    function bouton(parent){
      if(!parent||parent.querySelector(".theme-btn"))return;
      var b=document.createElement("button");b.type="button";b.className="theme-btn";maj(b);
      b.addEventListener("click",function(e){
        e.stopPropagation();
        try{localStorage.setItem(CLE,actuel()==="clair"?"sombre":"clair")}catch(_){}
        appliquer();
      });
      parent.appendChild(b);
    }
    function auto(){bouton(document.querySelector("[data-theme-place]")||document.querySelector(".retour"))}
    appliquer();
    if(mq){var f=function(){if(!choisi())appliquer()};if(mq.addEventListener)mq.addEventListener("change",f);else if(mq.addListener)mq.addListener(f)}
    if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",auto);else auto();
    window.THEME={bouton:bouton,appliquer:appliquer,actuel:actuel};
  })();
  function themeClair(){return document.documentElement.getAttribute("data-theme")==="clair"}

  // Confettis légers (série bien réussie) : quelques petits rectangles qui tombent (CSS, transform/opacity seulement).
  // Rien si l'appareil demande de réduire les animations.
  function confettis(n){
    try{if(matchMedia("(prefers-reduced-motion: reduce)").matches)return}catch(e){}
    var c=document.createElement("div");c.className="confettis";c.setAttribute("aria-hidden","true");
    var COUL=["#f472b6","#fbbf24","#34d399","#60a5fa","#a78bfa","#fb923c"],h="";
    for(var i=0;i<n;i++){
      h+='<i style="left:'+(Math.random()*100).toFixed(1)+'%;background:'+COUL[i%COUL.length]+';--dx:'+Math.round(Math.random()*160-80)+'px;--r:'+Math.round(Math.random()*720-360)+
        'deg;animation-delay:'+(Math.random()*.5).toFixed(2)+'s;animation-duration:'+(1.8+Math.random()*1.4).toFixed(2)+'s'+(i%3?'':';border-radius:50%')+'"></i>';
    }
    c.innerHTML=h;document.body.appendChild(c);
    setTimeout(function(){if(c.parentNode)c.parentNode.removeChild(c)},4200);
  }

  // ===== 1. OUTILS DONNÉS AUX GÉNÉRATEURS DE QUESTIONS (paramètre « h ») =====
  var nMedaille=0;
  var H={
    // entier au hasard entre a et b (inclus)
    rnd:function(a,b){return Math.floor(Math.random()*(b-a+1))+a},
    // un élément au hasard d'une liste
    choix:function(l){return l[Math.floor(Math.random()*l.length)]},
    // copie mélangée d'une liste
    melange:function(l){var t=l.slice();for(var i=t.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var x=t[i];t[i]=t[j];t[j]=x}return t},
    // plus grand diviseur commun (pour simplifier une fraction)
    pgcd:function(a,b){a=Math.abs(a);b=Math.abs(b);while(b){var t=b;b=a%b;a=t}return a},
    // écriture française d'un nombre : 12345.6 → « 12 345,6 » (espaces fines insécables)
    nb:function(x){
      x=Math.round(x*1e9)/1e9;
      var neg=x<0,s=String(Math.abs(x));
      if(s.indexOf("e")>=0)s=Math.abs(x).toFixed(9).replace(/0+$/,"");
      var p=s.split("."),ent=p[0].replace(/\B(?=(\d{3})+(?!\d))/g," ");
      return (neg?"−":"")+ent+(p[1]?","+p[1]:"");
    },
    // fraction écrite avec un trait horizontal
    frac:function(n,d){return '<span class="frac"><span>'+n+'</span><span>'+d+'</span></span>'},
    // entier + fraction (« nombre mixte ») : 1 + 5/8
    mixte:function(e,r,d){return '<span class="nw">'+e+' + '+H.frac(r,d)+'</span>'},
    // morceau d'énoncé qui ne se coupe pas en fin de ligne
    nw:function(s){return '<span class="nw">'+s+'</span>'},

    // Médaille d'un titre (par exemple « Permis rapporteur ») : écusson doré au bord dentelé, textes en arc,
    // petit rapporteur au centre, deux rubans. Chaque appel crée ses propres identifiants SVG (plusieurs médailles par page).
    // centre (facultatif) : texte écrit au centre à la place du rapporteur (par exemple « 3,14 »)
    // style "legende" : badge légendaire de domaine (flammes animées), teinte "feu", "plasma" ou "emeraude"
    medaille:function(haut,bas,centre,style,teinte){
      if(style==="legende")return H.legende(haut,bas,centre,teinte);
      var id="md"+(nMedaille++),f=function(x){return (+x).toFixed(1)},pt=function(r,d){var a=d*Math.PI/180;return [r*Math.cos(a),-r*Math.sin(a)]};
      var s='<svg class="medaille" viewBox="0 0 200 222" aria-hidden="true"><defs>'+
        '<linearGradient id="'+id+'o" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff4b8"/><stop offset=".45" stop-color="#fbbf24"/><stop offset="1" stop-color="#b45309"/></linearGradient>'+
        '<radialGradient id="'+id+'f" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="#3730a3"/><stop offset="1" stop-color="#0b1020"/></radialGradient>'+
        '<path id="'+id+'h" d="M23 100 A77 77 0 0 1 177 100"/><path id="'+id+'b" d="M11 100 A89 89 0 0 0 189 100"/></defs>';
      s+='<path d="M68 148 L50 216 L71 203 L84 220 L97 160 Z" fill="#4f46e5"/><path d="M132 148 L150 216 L129 203 L116 220 L103 160 Z" fill="#db2777"/>';   // rubans
      for(var i=0;i<30;i++){var a=i*2*Math.PI/30;s+='<circle cx="'+f(100+88*Math.cos(a))+'" cy="'+f(100+88*Math.sin(a))+'" r="9" fill="url(#'+id+'o)"/>'}   // bord dentelé
      s+='<circle cx="100" cy="100" r="88" fill="url(#'+id+'o)"/><circle cx="100" cy="100" r="68" fill="url(#'+id+'f)" stroke="#fde68a" stroke-width="3"/>';
      if(centre)s+='<text x="100" y="114" style="font-family:ui-rounded,\'Segoe UI\',Roboto,Arial,sans-serif;font-weight:900;font-size:'+(centre.length>4?30:38)+'px;fill:#fde68a;text-anchor:middle;dominant-baseline:middle">'+centre+'</text>';
      else{
      s+='<g transform="translate(100 116)"><path d="M-44 0 A44 44 0 0 1 44 0 Z" fill="rgba(165,180,252,.3)" stroke="#fde68a" stroke-width="2.5"/>';   // petit rapporteur
      for(var d=0;d<=180;d+=15){var p1=pt(44,d),p2=pt(d%45?38:34,d);s+='<line x1="'+f(p1[0])+'" y1="'+f(p1[1])+'" x2="'+f(p2[0])+'" y2="'+f(p2[1])+'" stroke="#fde68a" stroke-width="2"/>'}
      var r=pt(56,50),q=pt(16,50);
      s+='<line x1="0" y1="0" x2="56" y2="0" stroke="#22d3ee" stroke-width="4" stroke-linecap="round"/><line x1="0" y1="0" x2="'+f(r[0])+'" y2="'+f(r[1])+'" stroke="#22d3ee" stroke-width="4" stroke-linecap="round"/>'+
        '<path d="M16 0 A16 16 0 0 0 '+f(q[0])+' '+f(q[1])+'" fill="none" stroke="#fbbf24" stroke-width="3"/><circle r="4" fill="#fbbf24"/></g>';
      }
      var txt='font-family:ui-rounded,\'Segoe UI\',Roboto,Arial,sans-serif;font-weight:900;letter-spacing:.12em;fill:#3b2200;text-anchor:middle';
      s+='<text style="'+txt+';font-size:17px"><textPath href="#'+id+'h" startOffset="50%">'+haut+'</textPath></text>'+
         '<text style="'+txt+';font-size:14px"><textPath href="#'+id+'b" startOffset="50%">'+bas+'</textPath></text>';
      return s+'</svg>';
    },

    // Badge LÉGENDAIRE d'un domaine (Nombres et calculs, Géométrie, Grandeurs et mesures) : un écusson hexagonal
    // dans un brasier de flammes animées, un halo qui pulse, un reflet qui passe, des étincelles. L'animation est
    // en CSS (classes lg-…, dans STYLE_MEDAILLES plus bas) : elle marche sur toutes les pages qui montrent les médailles.
    legende:function(haut,bas,centre,teinte){
      var id="lg"+(nMedaille++),f=function(x){return (+x).toFixed(1)};
      var P={feu:{fl:["#fff7ae","#fde047","#f97316","#b91c1c"],em:["#7c2d12","#1c0a05"],ac:"#fde047",ru:["#dc2626","#7f1d1d"]},
             plasma:{fl:["#f5f3ff","#c4b5fd","#8b5cf6","#be185d"],em:["#4c1d95","#0f0720"],ac:"#e9d5ff",ru:["#7c3aed","#3b0764"]},
             emeraude:{fl:["#f0fdf4","#86efac","#10b981","#0e7490"],em:["#064e3b","#02130f"],ac:"#a7f3d0",ru:["#059669","#064e3b"]}}[teinte||"feu"];
      var hex=function(r,cx,cy){var p=[];for(var i=0;i<6;i++){var a=(60*i)*Math.PI/180;p.push(f(cx+r*Math.cos(a))+" "+f(cy+r*Math.sin(a)))}return "M"+p.join(" L")+" Z"};
      var s='<svg class="medaille legende" viewBox="0 0 200 240" aria-hidden="true"><defs>'+
        '<linearGradient id="'+id+'f" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="'+P.fl[3]+'"/><stop offset=".45" stop-color="'+P.fl[2]+'"/><stop offset=".8" stop-color="'+P.fl[1]+'"/><stop offset="1" stop-color="'+P.fl[0]+'"/></linearGradient>'+
        '<linearGradient id="'+id+'g" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="'+P.fl[2]+'"/><stop offset="1" stop-color="'+P.fl[0]+'"/></linearGradient>'+
        '<radialGradient id="'+id+'h"><stop offset="0" stop-color="'+P.fl[2]+'" stop-opacity=".75"/><stop offset="1" stop-color="'+P.fl[3]+'" stop-opacity="0"/></radialGradient>'+
        '<linearGradient id="'+id+'o" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff7c2"/><stop offset=".5" stop-color="#fbbf24"/><stop offset="1" stop-color="#92400e"/></linearGradient>'+
        '<radialGradient id="'+id+'e" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="'+P.em[0]+'"/><stop offset="1" stop-color="'+P.em[1]+'"/></radialGradient>'+
        '<linearGradient id="'+id+'r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+P.ru[0]+'"/><stop offset="1" stop-color="'+P.ru[1]+'"/></linearGradient>'+
        '<clipPath id="'+id+'c"><path d="'+hex(52,100,118)+'"/></clipPath></defs>';
      s+='<circle class="lg-halo" cx="100" cy="118" r="96" fill="url(#'+id+'h)"/>';
      // le brasier : grandes flammes derrière l'écusson (de part et d'autre et au-dessus), puis petites flammes claires
      var fl="M0 0 C-15 -9 -18 -33 -5 -60 C-3 -45 5 -41 8 -54 C18 -34 15 -9 0 0 Z";
      [[-62,150,-38,1.25],[-50,108,-24,1.35],[-30,80,-12,1.4],[0,68,0,1.6],[30,80,12,1.4],[50,108,24,1.35],[62,150,38,1.25],[-22,176,-8,1],[22,176,8,1]].forEach(function(q,i){
        s+='<g transform="translate('+(100+q[0])+' '+q[1]+') rotate('+q[2]+') scale('+q[3]+')"><path class="lg-fl" style="animation-delay:-'+(i*.13).toFixed(2)+'s" d="'+fl+'" fill="url(#'+id+'f)"/></g>';
      });
      [[-40,112,-20,.8],[0,74,0,.9],[40,112,20,.8]].forEach(function(q,i){
        s+='<g transform="translate('+(100+q[0])+' '+q[1]+') rotate('+q[2]+') scale('+q[3]+')"><path class="lg-fl lg-fl2" style="animation-delay:-'+(i*.21+.1).toFixed(2)+'s" d="'+fl+'" fill="url(#'+id+'g)"/></g>';
      });
      // l'écusson : bord doré, fond sombre, symbole au centre, reflet qui passe
      s+='<path d="'+hex(64,100,118)+'" fill="url(#'+id+'o)"/><path d="'+hex(52,100,118)+'" fill="url(#'+id+'e)" stroke="#fde68a" stroke-width="2"/>';
      s+='<g clip-path="url(#'+id+'c)"><rect class="lg-reflet" x="40" y="50" width="26" height="140" fill="#fff" opacity=".18"/></g>';
      var police='font-family:ui-rounded,\'Segoe UI\',Roboto,Arial,sans-serif;font-weight:900;text-anchor:middle';
      s+='<text x="100" y="'+(centre&&centre.length>2?130:134)+'" style="'+police+';font-size:'+(centre&&centre.length>2?38:50)+'px;fill:'+P.ac+';stroke:#1c0a05;stroke-width:1.5;paint-order:stroke">'+(centre||"★")+'</text>';
      s+='<text x="100" y="94" style="'+police+';font-size:11px;letter-spacing:.28em;fill:#fde68a">'+haut+'</text>';
      // bannière du bas
      s+='<path d="M14 176 L34 168 L166 168 L186 176 L166 184 L166 200 L34 200 L34 184 Z" fill="url(#'+id+'r)" stroke="#fde68a" stroke-width="2"/>'+
         '<text x="100" y="189" style="'+police+';font-size:'+(bas.length>14?10.5:13)+'px;letter-spacing:.08em;fill:#fff7c2">'+bas+'</text>';
      // étincelles
      [[30,60,0],[172,72,.6],[18,128,1.1],[182,140,.3],[60,30,.9],[146,36,1.4]].forEach(function(e){
        s+='<path class="lg-et" style="animation-delay:'+e[2]+'s" d="M'+e[0]+' '+(e[1]-6)+' L'+(e[0]+1.6)+' '+(e[1]-1.6)+' L'+(e[0]+6)+' '+e[1]+' L'+(e[0]+1.6)+' '+(e[1]+1.6)+' L'+e[0]+' '+(e[1]+6)+' L'+(e[0]-1.6)+' '+(e[1]+1.6)+' L'+(e[0]-6)+' '+e[1]+' L'+(e[0]-1.6)+' '+(e[1]-1.6)+' Z" fill="'+P.fl[0]+'"/>';
      });
      return s+'</svg>';
    },

    // --- Figures (SVG) ---
    // bandes partagées en n parts égales, k parts coloriées en tout (plusieurs bandes côte à côte si k > n)
    bande:function(n,k){
      var nb=Math.max(1,Math.ceil(k/n)),g=14,l=nb>1?110:300,h=36,W=nb*l+(nb-1)*g;
      var s='<svg class="fig" viewBox="0 0 '+(W+4)+' '+(h+4)+'" width="'+(W+4)+'" role="img" aria-label="'+nb+' bande(s) partagée(s) en '+n+' parts">';
      for(var b=0;b<nb;b++)for(var i=0;i<n;i++)
        s+='<rect x="'+(2+b*(l+g)+i*l/n)+'" y="2" width="'+(l/n)+'" height="'+h+'" class="'+(b*n+i<k?"plein":"vide")+'"/>';
      return s+'</svg>';
    },
    // disques (« gâteaux ») partagés en n parts égales, k parts coloriées en tout (plusieurs gâteaux si k > n)
    disque:function(n,k){
      var nb=Math.max(1,Math.ceil(k/n)),r=58,c=62,W=nb*124+(nb-1)*12;
      var s='<svg class="fig" viewBox="0 0 '+W+' 124" width="'+W+'" role="img" aria-label="'+nb+' disque(s) partagé(s) en '+n+' parts">';
      for(var b=0;b<nb;b++){
        var cx=c+b*136;
        for(var i=0;i<n;i++){
          var a1=-Math.PI/2+2*Math.PI*i/n,a2=-Math.PI/2+2*Math.PI*(i+1)/n;
          s+='<path class="'+(b*n+i<k?"plein":"vide")+'" d="M'+cx+' '+c+' L'+(cx+r*Math.cos(a1)).toFixed(2)+' '+(c+r*Math.sin(a1)).toFixed(2)+
             ' A'+r+' '+r+' 0 0 1 '+(cx+r*Math.cos(a2)).toFixed(2)+' '+(c+r*Math.sin(a2)).toFixed(2)+' Z"/>';
        }
      }
      return s+'</svg>';
    },
    // demi-droite graduée de 0 à « max » unités, chaque unité partagée en b ; point A sur la k-ième graduation
    droite:function(b,k,max){
      var L=320,x0=14,u=L/max,y=34,s='<svg class="fig" viewBox="0 0 '+(L+40)+' 62" width="'+(L+40)+'" role="img" aria-label="demi-droite graduée">';
      s+='<line class="trait" x1="'+x0+'" y1="'+y+'" x2="'+(x0+L+20)+'" y2="'+y+'"/>'+
         '<path class="trait" d="M'+(x0+L+20)+' '+y+' l-8 -5 M'+(x0+L+20)+' '+y+' l-8 5"/>';
      for(var i=0;i<=max*b;i++){
        var x=x0+i*u/b,ent=i%b===0;
        s+='<line class="trait" x1="'+x+'" y1="'+(y-(ent?9:5))+'" x2="'+x+'" y2="'+(y+(ent?9:5))+'"/>';
        if(ent)s+='<text x="'+x+'" y="'+(y+24)+'" text-anchor="middle">'+(i/b)+'</text>';
      }
      var xa=x0+k*u/b;
      return s+'<circle class="point" cx="'+xa+'" cy="'+y+'" r="4.5"/><text x="'+xa+'" y="'+(y-14)+'" text-anchor="middle" font-weight="700">A</text></svg>';
    },

    // fraction avec signe (5e, 4e) : fracS(-3,4) → « − 3/4 » ; fracS(6,3,true) → 2 quand elle tombe juste (entier)
    fracS:function(n,d,entierSiPossible){
      if(d<0){n=-n;d=-d}
      if(entierSiPossible&&n%d===0)return n<0?"−"+(-n/d):String(n/d);
      return (n<0?'<span class="nw">−&#8202;':'')+H.frac(Math.abs(n),d)+(n<0?'</span>':'');
    },

    // ----- CALCUL EN PLUSIEURS ÉTAPES (5e, 4e : additions de fractions, divisions, équations…) -----
    // Un calcul trop long pour se faire de tête est découpé en étapes ; à chaque étape, l'élève choisit
    // la bonne ligne parmi 4 propositions, et le calcul s'écrit au fur et à mesure sous l'énoncé
    // (comme sur le cahier) :     1/2 + 1/3
    //                           = 3/6 + 2/6      ← étape 1
    //                           = 5/6            ← étape 2
    // Le générateur renvoie { q: "Calcule : …", widget: h.etapes([...]), r: résultat (pour « Revoir »), correction }
    // Chaque étape : { consigne: "On met au même dénominateur", r: "bonne ligne (HTML)", faux: ["…","…","…"],
    //                  aide: "explication montrée si l'élève se trompe" (facultatif),
    //                  texte: "Dénominateur commun : 6" (facultatif : ce qui s'écrit dans le calcul, si ce n'est pas le bouton),
    //                  avant: "=" (facultatif : signe écrit devant la ligne ; "" pour une étape qui n'est pas une égalité,
    //                          par exemple « Dénominateur commun : 6 », ou "⇔" pour une équation) }
    // Une erreur à une étape : la bonne ligne s'affiche avec l'explication, l'élève touche « Continuer » et finit
    // le calcul ; la question compte alors comme fausse. Juste seulement si toutes les étapes sont justes.
    etapes:function(liste,o){
      o=o||{};
      return function(z,termine){
        var i=0,erreurs=0,faites=[],debut=Date.now();
        var ligne=function(e,contenu){
          var a=e.avant===undefined?"=":e.avant;
          return '<div class="et-ligne'+(a?'':' et-note')+'">'+(a?'<span class="et-eg">'+a+'</span>':'')+'<span class="et-val">'+contenu+'</span></div>';
        };
        function rendu(){
          var e=liste[i];
          var vus={},faux=(e.faux||[]).filter(function(f){var c=norm(f);if(c===norm(e.r)||vus[c])return false;vus[c]=1;return true});
          var props=H.melange([e.r].concat(H.melange(faux).slice(0,(o.nb||4)-1)));
          z.className="widget";
          z.innerHTML='<div class="et-calc">'+faites.map(function(x){return ligne(x,x.texte||x.r)}).join("")+
            (e.texte&&e.texte.indexOf(e.r)>=0
              ?'<div class="et-ligne et-note et-encours"><span class="et-val">'+e.texte.split(e.r).join('<span class="et-trou">?</span>')+'</span></div></div>'
              :'<div class="et-ligne et-encours"><span class="et-eg">'+(e.avant===undefined?"=":e.avant||"")+'</span><span class="et-trou">?</span></div></div>')+
            '<p class="et-consigne"><b>Étape '+(i+1)+' / '+liste.length+'</b>'+(e.consigne?' · '+e.consigne:'')+'</p>'+
            '<div class="choix et-choix'+(o.large?' large':'')+(props.some(function(p){return String(p).replace(/<[^>]*>/g,"").length>13})?' longs':'')+'"></div><div class="et-aide"></div>';
          var zc=z.querySelector(".et-choix"),verrou=false;
          props.forEach(function(p){
            var b=document.createElement("button");b.type="button";b.innerHTML=p;
            b.addEventListener("click",function(ev){
              ev.stopPropagation();
              if(verrou||Date.now()-debut<400)return;
              verrou=true;zc.className+=" repondu";
              var bon=norm(p)===norm(e.r);
              [].forEach.call(zc.children,function(x,j){if(norm(props[j])===norm(e.r))x.className="bon"});
              if(bon){setTimeout(suite,650);return}
              erreurs++;b.className="faux";
              var za=z.querySelector(".et-aide");
              za.innerHTML=(e.aide?'<div>'+e.aide+'</div>':'')+'<button type="button" class="et-continuer">Continuer →</button>';
              za.className="et-aide ko";
              za.querySelector("button").addEventListener("click",function(ev2){ev2.stopPropagation();suite()});
            });
            zc.appendChild(b);
          });
        }
        function suite(){
          faites.push(liste[i]);i++;debut=Date.now();
          if(i<liste.length){rendu();return}
          // calcul terminé : il reste affiché en entier
          z.innerHTML='<div class="et-calc fini">'+faites.map(function(x){return ligne(x,x.texte||x.r)}).join("")+'</div>';
          termine(erreurs===0,erreurs?erreurs+" étape"+(erreurs>1?"s":"")+" fausse"+(erreurs>1?"s":""):"toutes les étapes justes",undefined,
                  {verdict:erreurs?(erreurs>1?erreurs+" étapes étaient fausses.":"Une étape était fausse."):"Bravo, toutes les étapes sont justes !"});
        }
        rendu();
      };
    }
  };

  function norm(s){return String(s).trim().replace(/[\s  ]/g,"")}
  function esc(s){var d=document.createElement("div");d.textContent=s;return d.innerHTML}

  // ===== 2. FABRICATION DES PROPOSITIONS (6 à 8, proches de la bonne réponse) =====
  // Une question donne SA bonne réponse sous l'une de ces formes :
  //   r: 12 ou r: "0,25"     un nombre → propositions numériques (erreurs de virgule, ±1…)
  //   fraction: [13, 8]      une fraction → propositions en fractions
  //   mixte: [1, 5, 8]       entier + fraction (1 + 5/8) → propositions sous la même forme
  //   choix: […], r: "…"     les propositions sont écrites à la main (par exemple <, = et >)
  // pieges : erreurs typiques proposées en priorité (mêmes formes : nombres, [n, d] ou [e, r, d]).
  // Aucune proposition fausse n'a la même valeur que la bonne réponse.
  function garder(liste,cle,valeur,ok){
    var vus={},res=[];vus[cle(valeur)]=1;
    liste.forEach(function(x){if(!ok(x))return;var c=cle(x);if(vus[c])return;vus[c]=1;res.push(x)});
    return res;
  }
  function nbDecimales(v){var p=H.nb(v).split(",");return p[1]?p[1].length:0}

  function propositionsNombre(q,v){
    var dp=nbDecimales(v),u=Math.pow(10,-dp);
    // nombres négatifs (5e, 4e) : permis dès que la réponse ou un piège est négatif, ou avec q.relatifs
    var negatifs=q.relatifs||v<0||(q.pieges||[]).some(function(x){return x<0});
    var autour=[v*10,v/10,v+u,v-u,v+2*u,v-2*u,v*100,v/100,v+1,v-1,v+10*u,v-10*u,2*v,v+3*u,v-3*u,v+5*u].concat(negatifs?[-v,-v+u,-v-u]:[]);
    var fausses=garder((q.pieges||[]).concat(H.melange(autour)),function(x){return Math.round(x*1e6)},v,function(x){
      return (negatifs||x>=0)&&nbDecimales(x)<=dp+2&&(dp>0||Math.round(x)===x);
    });
    var liste=[v].concat(fausses.slice(0,H.rnd(6,8)-1)).sort(function(a,b){return a-b});
    q.choix=liste.map(H.nb);q.r=H.nb(v);
  }
  // De temps en temps (PART_DOUBLE), quand la fraction se simplifie, sa forme simplifiée est proposée aussi :
  // les deux sont justes (5/10 et 1/2), l'élève peut toucher l'une ou l'autre.
  var PART_DOUBLE=.15;
  function propositionsFraction(q){
    var n=q.fraction[0],d=q.fraction[1],g=H.pgcd(n,d);
    var autour=[[n+1,d],[n-1,d],[n,d+1],[n,d-1],[d,n],[n+2,d],[n-2,d],[n,d+2],[n+1,d+1],[n-1,d-1],[2*n,d],[n,2*d],[n+d,d],[n*d,d],
                [n+3,d],[n,d+3],[n+1,d+2],[n+2,d+1],[2*n+1,d],[n+1,d-1]];
    var fausses=garder((q.pieges||[]).concat(H.melange(autour)),function(p){return Math.round(p[0]/p[1]*1e6)},[n,d],function(p){return p[0]>=1&&p[1]>=2});
    var justes=[[n,d]];
    if(g>1&&d/g>=2&&Math.random()<PART_DOUBLE)justes.push([n/g,d/g]);
    q.choix=H.melange(justes.concat(fausses.slice(0,H.rnd(6,8)-justes.length))).map(function(p){return H.frac(p[0],p[1])});
    q.r=H.frac(n,d);
    if(justes.length>1){
      q.autres=[H.frac(n/g,d/g)];
      q.correction=(q.correction?q.correction+" ":"")+"Deux réponses étaient justes : "+q.r+" = "+q.autres[0]+".";
    }
  }
  function propositionsMixte(q){
    var e=q.mixte[0],r=q.mixte[1],d=q.mixte[2];
    var autour=[[e,r+1,d],[e,r-1,d],[e+1,r,d],[e-1,r,d],[e,d-r,d],[e,r,d+1],[e,r,d-1],[e+1,r-1,d],[e-1,r+1,d],[e+2,r,d],[e,r+2,d],[e,r-2,d],
                [e,r,d+2],[e,r,2*d],[e+1,r,d+1],[e-1,r,d+1],[e+3,r,d],[e+1,r,2*d]];
    var fausses=garder((q.pieges||[]).concat(H.melange(autour)),function(p){return Math.round((p[0]+p[1]/p[2])*1e6)},[e,r,d],
      function(p){return p[0]>=1&&p[1]>=1&&p[1]<p[2]&&p[2]>=2});
    q.choix=H.melange([[e,r,d]].concat(fausses.slice(0,H.rnd(6,8)-1))).map(function(p){return H.mixte(p[0],p[1],p[2])});
    q.r=H.mixte(e,r,d);
  }
  // Question interactive (q.widget) : pas de propositions, la question dessine elle-même sa zone de réponse
  // (par exemple tracer un angle au rapporteur) et appelle termine(juste, réponse de l'élève, correction).
  function preparer(q){
    if(q.choix||q.widget)return;
    if(q.mixte)return propositionsMixte(q);
    if(q.fraction)return propositionsFraction(q);
    var v=typeof q.r==="number"?q.r:parseFloat(norm(q.r).replace(",","."));
    propositionsNombre(q,v);
  }

  // ===== 3. NIVEAU EN COULEUR (pas de note chiffrée) =====
  // p va de 0 (rouge) à 1 (vert) en passant par l'orange, le jaune et le vert clair :
  // une couleur au milieu de chacun des 5 niveaux (voir NIVEAUX plus bas).
  var COULEURS=[[.1,[198,40,40]],[.325,[239,108,0]],[.575,[249,168,37]],[.8,[124,179,66]],[.95,[46,125,50]]];
  function rgb(p){
    p=Math.max(COULEURS[0][0],Math.min(COULEURS[COULEURS.length-1][0],p));
    for(var i=1;i<COULEURS.length;i++)if(p<=COULEURS[i][0]){
      var a=COULEURS[i-1],b=COULEURS[i],t=(p-a[0])/(b[0]-a[0]);
      return a[1].map(function(x,j){return Math.round(x+(b[1][j]-x)*t)});
    }
  }
  function couleur(p){return "rgb("+rgb(p).join(",")+")"}
  // texte noir sur les couleurs claires (jaune), blanc sur les foncées
  function encre(p){var c=rgb(p);return (.299*c[0]+.587*c[1]+.114*c[2])>150?"#1b1b1b":"#fff"}
  // 5 niveaux, un par couleur de l'échelle (seuils = proportion de bonnes réponses)
  var NIVEAUX=[[.2,"Non acquis"],[.45,"Début d’acquisition"],[.7,"En cours d’acquisition"],[.9,"Acquis"],[1.01,"Maîtrisé"]];
  function niveau(p){for(var i=0;i<NIVEAUX.length;i++)if(p<NIVEAUX[i][0])return NIVEAUX[i][1]}
  var DEGRADE="linear-gradient(90deg,"+COULEURS.map(function(c){return "rgb("+c[1].join(",")+") "+(100*c[0])+"%"}).join(",")+")";
  // Échelle : dégradé avec un trait à chaque changement de niveau, et un curseur
  function echelle(id){
    var traits=NIVEAUX.slice(0,-1).map(function(n){return '<i style="left:'+(100*n[0])+'%"></i>'}).join("");
    return '<div class="echelle" aria-hidden="true"><div class="degrade" style="background:'+DEGRADE+'">'+traits+'</div><div class="curseur" id="'+id+'"></div>'+
           '<div class="bornes"><span>'+NIVEAUX[0][1]+'</span><span>'+NIVEAUX[NIVEAUX.length-1][1]+'</span></div></div>';
  }

  // ===== 4. FOND DE PAGE : DEUX FRACTALES DE JULIA, DE PART ET D'AUTRE DU MENU =====
  // Ensembles de Julia (z → z² + c) : de larges bras en spirale, aux couleurs néon sur fond nuit.
  // Calculés par la page (pas d'image à télécharger). Sur ordinateur, ils encadrent le menu (à gauche
  // et à droite) ; en portrait (téléphone), trop étroit, ils vont dans deux coins opposés.
  //   c       : le nombre complexe qui donne sa forme à la fractale
  //   paysage / portrait : position du centre, en fraction de la largeur et de la hauteur de l'écran
  //   teinte  : décalage dans le dégradé néon, pour que les deux ne soient pas jumelles
  var FRACTALES=[
    {c:[-.8,.156],    paysage:[.95,.66], portrait:[.9,.86],  teinte:0},    // à droite
    {c:[-.7,.27015],  paysage:[.05,.34], portrait:[.08,.13], teinte:.45}   // à gauche
  ];
  var NEON=[[99,102,241],[168,85,247],[236,72,153],[45,212,191],[99,102,241]];
  function neon(t){                               // t entre 0 et 1 → couleur du dégradé néon
    t=(t%1+1)%1*(NEON.length-1);var i=Math.floor(t),f=t-i,a=NEON[i],b=NEON[i+1];
    return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f];
  }
  // Le calcul est découpé en petits morceaux (12 ms au plus, puis on rend la main) : la page reste fluide
  // et répond au toucher pendant qu'il se fait ; l'image n'est posée qu'à la fin (fini() est appelé ensuite).
  function dessinerFractale(c,fini){
    var r=innerWidth<700?1:.5;                     // petit écran : pleine résolution (sinon trop pixelisé)
    var w=Math.max(120,Math.round(innerWidth*r)),h=Math.max(120,Math.round(innerHeight*r));
    var ctx=c.getContext("2d"),img=ctx.createImageData(w,h),d=img.data,MAX=130,portrait=h>w;
    var jeton=c.jeton=(c.jeton||0)+1;              // un nouveau dessin (rotation) annule celui en cours
    // unités par pixel : en paysage, chaque fractale tient dans la marge à côté du menu ; en portrait, plus grande
    var u=portrait?3.4/w:1.5/(.27*w);
    var centres=FRACTALES.map(function(f){var p=portrait?f.portrait:f.paysage;return [p[0]*w,p[1]*h]});
    var py=0;
    (function morceau(){
    if(c.jeton!==jeton)return;
    var debut=Date.now();
    for(;py<h&&Date.now()-debut<12;py++)for(var px=0;px<w;px++){
      var k=(py*w+px)*4,best=0;
      for(var f=0;f<FRACTALES.length;f++){        // chaque pixel : la plus lumineuse des deux fractales
        var C=FRACTALES[f].c,zr=(px-centres[f][0])*u,zi=(py-centres[f][1])*u,n=0,zr2=zr*zr,zi2=zi*zi;
        if(zr2+zi2>16)continue;                    // loin de la fractale : rien à dessiner
        while(n<MAX&&zr2+zi2<16){zi=2*zr*zi+C[1];zr=zr2-zi2+C[0];zr2=zr*zr;zi2=zi*zi;n++}
        var col,a;
        if(n===MAX){col=[46,34,120];a=150}         // intérieur : indigo sombre, pour bien voir la forme
        else{
          var t=(n+1-Math.log(Math.log(Math.sqrt(zr2+zi2)))/Math.LN2)/MAX;
          col=neon(Math.sqrt(t)*2.6+FRACTALES[f].teinte);
          a=Math.min(255,Math.pow(t*5,1.15)*255);  // lumière concentrée près du bord (comme un néon)
        }
        if(a>best){best=a;d[k]=col[0];d[k+1]=col[1];d[k+2]=col[2];d[k+3]=a}
      }
    }
    if(py<h){setTimeout(morceau,0);return}
    c.width=w;c.height=h;ctx.putImageData(img,0,0);
    if(fini)fini();
    })();
  }
  function fondFractale(){
    if(themeClair()){                               // thème clair : pas de fractale (fond pastel en CSS) ; elle viendra si l'élève passe en sombre
      var attendre=function(e){if(e.detail==="sombre"){document.removeEventListener("theme",attendre);fondFractale()}};
      document.addEventListener("theme",attendre);return;
    }
    if(document.getElementById("fond-fractale"))return;
    var c=document.createElement("canvas");c.id="fond-fractale";c.setAttribute("aria-hidden","true");
    document.body.insertBefore(c,document.body.firstChild);
    // calcul après le premier affichage : la page (et le menu) s'affichent tout de suite, la fractale apparaît en fondu
    requestAnimationFrame(function(){setTimeout(function(){try{dessinerFractale(c,function(){c.className="pret"})}catch(e){}},0)});
    var dernier=[innerWidth,innerHeight],minuteur=null;
    addEventListener("resize",function(){            // on ne redessine que si la taille change vraiment (rotation…)
      clearTimeout(minuteur);
      minuteur=setTimeout(function(){
        if(Math.abs(innerWidth-dernier[0])>80||Math.abs(innerHeight-dernier[1])>160){dernier=[innerWidth,innerHeight];dessinerFractale(c)}
      },300);
    });
  }

  // ===== 5. LES ÉCRANS =====
  // Niveau de la page (def.niveau : "6e" par défaut, "5e", "4e"…) : textes, lien « Chapitres de … » et clés d'enregistrement.
  // La 6e garde ses clés « flash6|… » et son lien vers le catalogue du site ; les autres niveaux renvoient à leur page de chapitres.
  var NIV="6e",PREFIXE="flash6";
  function catalogue(){return "../../../index.html?niveau="+parseInt(NIV,10)+"eme"}   // page d’accueil, filtrée sur le niveau
  var ICONE_RECOMMENCER='<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>';
  var ICONE_CHAPITRES='<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.8"/></svg>';
  var GABARIT=
    // Liens du haut : vers les chapitres de 6e, et (pendant et après une série) vers les parties du chapitre
    '<p class="retour"><a href="#" class="hide vers-parties" id="versParties"></a><a href="{CAT}" class="vers-chapitres">← Chapitres de {N}</a></p>'+
    // Bandeau du chapitre : titre + illustration du chapitre (def.image)
    '<header class="bandeau"><div><span class="sur">Questions flash · {N}</span><h1 id="titre"></h1></div><span class="ill-chap" id="illchap" aria-hidden="true"></span></header>'+
    // Choix de la partie : un bouton = une série qui démarre tout de suite
    // (les titres à débloquer, par exemple le Permis rapporteur, sont en haut : c'est là qu'on lance leur test)
    '<section id="accueil"><div class="titres hide" id="titres"></div><p class="muted" id="intro"></p><div class="parties" id="parties"></div><div class="liens-chap hide" id="liensChap"></div>'+
      // Espace prof : fiche d'automatismes à imprimer (protégée par un mot de passe, voir ESPACE PROF plus bas)
      '<p class="espace-prof"><button type="button" class="sec petit" id="prof">Espace prof · fiche à imprimer</button></p></section>'+
    // Question (toucher la carte après une réponse fait passer plus vite à la suivante)
    '<section class="card hide" id="carte" aria-live="polite">'+
      '<div class="top"><span class="muted" id="prog"></span><button class="sec petit" id="stop">Quitter</button></div>'+
      '<div class="avance" aria-hidden="true"><i id="avance"></i></div>'+
      echelle("curseur-direct")+
      '<div id="q"></div>'+
      '<div class="choix" id="zchoix"></div>'+
      '<div id="fb" role="status"></div>'+
      '<p class="muted passer hide" id="passer">Touche n’importe où pour continuer</p>'+
    '</section>'+
    // Résultat : une couleur et une échelle, pas de note
    '<section class="hide" id="fin">'+
      '<div class="resultat" id="resultat"><span>Ton niveau</span><b id="niveau"></b></div>'+
      echelle("curseur")+
      '<div id="bilan"></div>'+
      // Et après ? Trois choix illustrés : refaire la même partie, une autre partie du chapitre, un autre chapitre
      '<div class="tuiles">'+
        '<button type="button" class="tuile" id="encore"><span class="ill">'+ICONE_RECOMMENCER+'</span><span>Recommencer</span></button>'+
        '<button type="button" class="tuile" id="autre"><span class="ill" id="illautre"></span><span>Choisir une autre partie<small id="txtautre"></small></span></button>'+
        '<a class="tuile" href="{CAT}"><span class="ill">'+ICONE_CHAPITRES+'</span><span>Changer de chapitre</span></a>'+
      '</div>'+
      '<details class="revoir"><summary>Revoir les questions</summary><ul id="list"></ul></details>'+
    '</section>';

  // ===== 6. MÉDAILLES OBTENUES, AFFICHÉES SUR TOUTES LES PAGES =====
  // Un titre obtenu est enregistré (navigateur de l'appareil) sous la clé « flash6|chapitre|titre|nom »,
  // avec sa date et sa médaille. afficherMedailles() les montre sur le côté de l'écran : à gauche et en grand
  // sur ordinateur, en petit en haut à droite sur téléphone. Elle sert aux chapitres ET à la page d'accueil du site
  // (FLASH.medailles()), qui ne charge pas flash.css : le style est donc ajouté ici.
  function lireTitre(cle){
    try{var v=localStorage.getItem(cle);if(v===null)return null;
      try{var o=JSON.parse(v);if(o&&typeof o==="object")return o}catch(_){}
      return {date:v};                               // ancien format : juste la date
    }catch(e){return null}
  }
  var STYLE_MEDAILLES='#mes-medailles{position:fixed;z-index:30;top:.4rem;right:.4rem;display:flex;flex-direction:column;gap:.5rem;align-items:center;pointer-events:none}'+
    '#mes-medailles.hide{display:none}'+
    '.medaille-cote{width:3.4rem;text-align:center;filter:drop-shadow(0 4px 12px rgba(0,0,0,.6)) drop-shadow(0 0 10px rgba(251,191,36,.4));animation:brille 3s ease-in-out infinite alternate}'+
    '.medaille-cote svg{width:100%;height:auto;display:block}'+
    '.medaille-cote span{display:none}'+
    '@keyframes brille{to{filter:drop-shadow(0 4px 12px rgba(0,0,0,.6)) drop-shadow(0 0 18px rgba(251,191,36,.75))}}'+
    '@media (min-width:62rem){#mes-medailles{top:50%;left:1.1rem;right:auto;transform:translateY(-50%)}'+
      '.medaille-cote{width:8.4rem}.medaille-cote span{display:block;margin-top:.35rem;font:800 1rem/1.2 ui-rounded,"Segoe UI",Roboto,sans-serif;color:#fde68a;text-shadow:0 1px 4px #000}'+
      // beaucoup de médailles : plus petites, sans nom, sur plusieurs colonnes
      '#mes-medailles.nombreux{flex-wrap:wrap;max-height:92vh;align-content:flex-start}#mes-medailles.nombreux .medaille-cote{width:4.3rem}#mes-medailles.nombreux .medaille-cote span{display:none}}'+
    // téléphone : 3 médailles au plus (les légendaires d'abord)
    '@media (max-width:61.99rem){.medaille-cote:nth-child(n+4){display:none}}'+
    // BADGES LÉGENDAIRES : flammes qui dansent, halo qui pulse, reflet qui passe, étincelles
    '.medaille.legende{overflow:visible}'+
    '.lg-fl{transform-box:fill-box;transform-origin:50% 100%;animation:lgfl .75s ease-in-out infinite alternate}'+
    '.lg-fl2{animation-duration:.55s;opacity:.9}'+
    '@keyframes lgfl{0%{transform:scale(.86,.8) skewX(-6deg)}50%{transform:scale(1.05,1.12) skewX(4deg)}100%{transform:scale(.95,.96) skewX(-2deg)}}'+
    '.lg-halo{transform-box:fill-box;transform-origin:50% 50%;animation:lgha 1.8s ease-in-out infinite alternate}'+
    '@keyframes lgha{from{opacity:.5;transform:scale(.9)}to{opacity:1;transform:scale(1.08)}}'+
    '.lg-reflet{transform-box:fill-box;animation:lgre 3.2s ease-in-out infinite}'+
    '@keyframes lgre{0%{transform:translateX(-60px) skewX(-18deg)}55%,100%{transform:translateX(150px) skewX(-18deg)}}'+
    '.lg-et{transform-box:fill-box;transform-origin:50% 50%;animation:lget 1.7s ease-in-out infinite;opacity:0}'+
    '@keyframes lget{0%,100%{opacity:0;transform:scale(.2) rotate(0)}50%{opacity:1;transform:scale(1.1) rotate(45deg)}}'+
    '.medaille-cote.leg{filter:drop-shadow(0 0 14px rgba(249,115,22,.7));animation:none}';
  function afficherMedailles(){
    var liste=[];
    try{
      Object.keys(localStorage).filter(function(k){return k.indexOf(PREFIXE+"|")===0&&/\|titre\|/.test(k)}).sort().forEach(function(k){
        var o=lireTitre(k);if(o&&o.medaille)liste.push(o);
      });
    }catch(e){}
    if(!document.getElementById("style-medailles")){
      var st=document.createElement("style");st.id="style-medailles";st.textContent=STYLE_MEDAILLES;document.head.appendChild(st);
    }
    var c=document.getElementById("mes-medailles");
    if(!c){c=document.createElement("div");c.id="mes-medailles";c.setAttribute("aria-label","Mes titres");document.body.appendChild(c)}
    // les légendaires d'abord, puis les « Maître… », puis les permis
    var rang=function(o){return o.medaille[3]==="legende"?0:/^MAÎTRE/.test(o.medaille[0])?1:2};
    liste.sort(function(a,b){return rang(a)-rang(b)});
    c.className=liste.length?(liste.length>4?"nombreux":""):"hide";
    c.innerHTML=liste.map(function(o){
      return '<div class="medaille-cote'+(o.medaille[3]==="legende"?" leg":"")+'" title="'+esc(o.nom||"")+'">'+H.medaille.apply(null,o.medaille)+'<span>'+esc(o.nom||"")+'</span></div>';
    }).join("");
  }

  // ===== 7. ESPACE PROF : FICHE D'AUTOMATISMES À IMPRIMER (A4) =====
  // Bouton « Espace prof » en bas de chaque chapitre → mot de passe (une fois par appareil) → réglages :
  // partie (ou test du chapitre), nombre de questions, avec les propositions (QCM : l'élève entoure)
  // ou sans (l'élève écrit), corrigé sur une 2e page. La fiche s'ouvre dans un nouvel onglet, prête à imprimer
  // (« Enregistrer au format PDF » dans la fenêtre d'impression). Les questions à manipuler (tracer au rapporteur…)
  // ne s'impriment pas ; les calculs en étapes s'impriment avec des lignes à compléter (ou les 4 résultats en QCM).
  // Le mot de passe n'est pas écrit en clair (empreinte SHA-256) ; sur un site public, c'est un simple verrou :
  // il évite que les élèves tombent dessus, ce n'est pas une vraie sécurité. Pour le changer : calculer
  // l'empreinte SHA-256 du nouveau mot de passe (exactement comme il faut le taper) et la mettre dans EMPREINTE_PROF.
  var EMPREINTE_PROF="f1a587cde13b9dc992503859f76a8e39eccd29f67a9f78b5425a48967c9666f7";
  function empreinte(t){
    if(!window.crypto||!crypto.subtle)return Promise.resolve("");
    return crypto.subtle.digest("SHA-256",new TextEncoder().encode(t)).then(function(b){
      return [].map.call(new Uint8Array(b),function(x){return ("0"+x.toString(16)).slice(-2)}).join("");
    });
  }
  function profOuvert(){try{return localStorage.getItem("flash-prof")===EMPREINTE_PROF}catch(e){return false}}
  function espaceProf(def,sections){
    var c=document.createElement("div");c.className="panneau-fond";c.setAttribute("role","dialog");
    function fermer(){c.remove()}
    c.addEventListener("click",function(e){if(e.target===c||e.target.closest(".fermer"))fermer()});
    document.body.appendChild(c);
    if(!profOuvert()){
      c.innerHTML='<div class="panneau"><button type="button" class="sec petit fermer">Fermer</button><p class="muted">Espace prof</p><h2>Mot de passe</h2>'+
        '<form class="prof-form"><input type="password" id="mdp-prof" autocomplete="current-password" aria-label="Mot de passe"> <button type="submit">Entrer</button></form><p class="prof-erreur" id="mdp-err"></p></div>';
      var champ=c.querySelector("#mdp-prof");champ.focus();
      c.querySelector("form").addEventListener("submit",function(e){
        e.preventDefault();
        empreinte(champ.value.trim()).then(function(h){
          if(h===EMPREINTE_PROF){try{localStorage.setItem("flash-prof",h)}catch(_){}fermer();espaceProf(def,sections)}
          else{c.querySelector("#mdp-err").textContent="Ce n’est pas le bon mot de passe.";champ.select()}
        });
      });
      return;
    }
    var opts=sections.map(function(s,i){return '<option value="'+i+'"'+(s.test?" selected":"")+'>'+esc(s.nom)+'</option>'}).join("");
    c.innerHTML='<div class="panneau"><button type="button" class="sec petit fermer">Fermer</button><p class="muted">Espace prof · '+esc(def.titre)+'</p><h2>Fiche à imprimer</h2>'+
      '<label class="prof-l">Partie <select id="fp-partie">'+opts+'</select></label>'+
      '<fieldset class="prof-l"><legend>Format</legend>'+
        '<label><input type="radio" name="fp-format" value="page" checked> une page A4 entière (remplie)</label>'+
        '<label><input type="radio" name="fp-format" value="demi"> une demi-page, en 2 exemplaires à découper</label></fieldset>'+
      '<fieldset class="prof-l"><legend>Réponses</legend>'+
        '<label><input type="radio" name="fp-mode" value="qcm" checked> avec les propositions (l’élève entoure)</label>'+
        '<label><input type="radio" name="fp-mode" value="libre"> sans les propositions (l’élève écrit)</label></fieldset>'+
      '<label class="prof-l"><input type="checkbox" id="fp-corrige" checked> ajouter le corrigé (2<sup>e</sup> page)</label>'+
      '<p><button type="button" id="fp-go">Créer la fiche</button></p>'+
      '<p class="muted petit-txt">La fiche s’ouvre dans un nouvel onglet, où tu peux encore tout changer (partie, format, nombre de questions…) et tirer une nouvelle série avant d’imprimer.</p>'+
      '<p><button type="button" class="sec petit" id="fp-sortir">Verrouiller l’espace prof sur cet appareil</button></p></div>';
    c.querySelector("#fp-sortir").addEventListener("click",function(){try{localStorage.removeItem("flash-prof")}catch(_){}fermer()});
    c.querySelector("#fp-go").addEventListener("click",function(){
      var r={partie:+c.querySelector("#fp-partie").value,nb:"auto",format:c.querySelector('input[name="fp-format"]:checked').value,
             mode:c.querySelector('input[name="fp-mode"]:checked').value,corrige:c.querySelector("#fp-corrige").checked};
      var w=window.open("","_blank");
      if(!w){alert("Le navigateur a bloqué le nouvel onglet : autorise les fenêtres pour ce site.");return}
      // la fiche rappelle cette fonction (« Nouvelle série », ou un réglage changé) pour se réécrire
      var derniere=null;   // dernière série tirée : réutilisée quand seul le mode de réponse change
      window.FLASH_FICHE_REGEN=function(cible,reglages,garder){var h=fiche(def,sections,reglages,garder?derniere:null);derniere=h.serie;cible.document.open();cible.document.write(h.html);cible.document.close()};
      window.FLASH_FICHE_REGEN(w,r);
    });
  }
  // une série imprimable : comme lancer(), sans les questions à manipuler
  function serieImprimable(s,n){
    var types=H.melange(s.types),res=[];
    for(var j=0;j<n*4&&res.length<n;j++){
      var t=types[j%types.length];
      if(t.imprimable===false)continue;
      var q,essais=0;
      do{q=t.gen(H);essais++}while(essais<10&&res.some(function(p){return p.q===q.q}));
      if(q.widget&&!q.liste){t.imprimable=false;continue}   // à manipuler : ne s'imprime pas
      preparer(q);q.section=q.section||t.section;res.push(q);
    }
    return H.melange(res);
  }
  // Fiche A4. r = { partie, nb ("auto" ou un nombre), format ("page" ou "demi"), mode ("qcm" ou "libre"), corrige }
  //  • « auto » : on tire plus de questions qu'il n'en faut, puis la fiche enlève les dernières jusqu'à remplir
  //    exactement la page (ou la demi-page) ; le corrigé suit.
  //  • « demi » : la demi-page est dupliquée en bas de la feuille, avec un trait de découpe et une marge blanche.
  function fiche(def,sections,r,garde){
    var s=sections[r.partie]||sections[0],demi=r.format==="demi";
    var n=r.nb==="auto"?(demi?16:32):+r.nb;
    var qs=garde&&garde.cle===r.partie+"|"+r.nb+"|"+r.format?garde.qs:serieImprimable(s,n);
    var serie={cle:r.partie+"|"+r.nb+"|"+r.format,qs:qs};
    qs.forEach(function(q){if(q.liste&&!q.choixFiche){var fin=q.liste[q.liste.length-1];q.choixFiche=H.melange([fin.r].concat(H.melange(fin.faux).slice(0,3)))}});
    var titre=NIV+" · "+def.titre+(s.test?"":" · "+s.nom);
    var corps=qs.map(function(q){
      var rep="";
      if(q.liste){                                  // calcul en étapes
        var fin=q.liste[q.liste.length-1];
        rep=r.mode==="qcm"?'<div class="fp-choix">'+q.choixFiche.map(function(c){return '<span class="fp-c">'+c+'</span>'}).join("")+'</div>'
                          :'<div class="fp-lignes">'+q.liste.filter(function(e){return e.avant!==""}).map(function(){return '<i>=</i>'}).join("")+'</div>';
      }else rep=r.mode==="qcm"?'<div class="fp-choix">'+q.choix.map(function(c){return '<span class="fp-c">'+c+'</span>'}).join("")+'</div>'
                              :'<div class="fp-ecrire">Réponse : ……………………</div>';
      return '<li class="fp-q"><div class="fp-enonce">'+q.q+'</div>'+rep+'</li>';
    }).join("");
    corps=figuresPapier(corps);
    var cor=qs.map(function(q){return '<li>'+(q.liste?q.correction:'<b>'+q.r+'</b>'+(q.autres?" ou "+q.autres.join(" ou "):""))+'</li>'}).join("");
    function sel(id,valeurs,actuel){return '<select id="'+id+'">'+valeurs.map(function(v){return '<option value="'+v[0]+'"'+(String(v[0])===String(actuel)?" selected":"")+'>'+esc(v[1])+'</option>'}).join("")+'</select>'}
    var barre='<div class="fp-barre">'+
      '<label>Partie '+sel("r-partie",sections.map(function(x,i){return [i,x.nom]}),r.partie)+'</label>'+
      '<label>Format '+sel("r-format",[["page","page A4 entière"],["demi","demi-page × 2 (à découper)"]],r.format)+'</label>'+
      '<label>Questions '+sel("r-nb",[["auto","automatique (remplir)"]].concat([4,6,8,10,12,14,16,20].map(function(k){return [k,k]})),r.nb)+'</label>'+
      '<label>Réponses '+sel("r-mode",[["qcm","avec propositions"],["libre","sans propositions"]],r.mode)+'</label>'+
      '<label><input type="checkbox" id="r-corrige"'+(r.corrige?" checked":"")+'> corrigé</label>'+
      '<span class="fp-boutons"><button type="button" class="fp-nouv" onclick="regen()">↻ Nouvelle série</button><button type="button" onclick="window.print()">Imprimer ou enregistrer en PDF</button></span>'+
      '<span class="fp-info" id="fp-info"></span></div>';
    if(!qs.length)return {serie:serie,html:'<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>'+esc(titre)+'</title><style>'+STYLE_FICHE+'</style></head><body>'+barre+
      '<p>Cette partie ne contient que des questions à manipuler à l’écran : elle ne s’imprime pas. Choisis une autre partie.</p>'+SCRIPT_FICHE(false,r.nb==="auto")+'</body></html>'};
    return {serie:serie,html:'<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>'+esc(titre)+'</title>'+
      '<style>'+STYLE_FICHE+'</style></head><body class="'+(demi?"fp-mode-demi":"fp-mode-page")+'">'+barre+
      '<div class="fp-copie"><header class="fp-tete"><div><b>'+esc(titre)+'</b><span>Automatismes · <i class="fp-nbq">'+qs.length+'</i> questions'+(r.mode==="qcm"?" · entoure la bonne réponse":"")+'</span></div>'+
      '<div class="fp-nom">Nom : ……………………………'+(demi?'<br>':' ')+'Classe : ………… Date : …………</div></header>'+
      '<ol class="fp-liste'+(qs.length>9||demi?" deux":"")+'">'+corps+'</ol></div>'+
      '<section class="fp-corrige'+(r.corrige?'':' cache')+'"><h2>Corrigé · '+esc(titre)+'</h2><ol>'+cor+'</ol></section>'+
      '<div id="fp-mm" style="position:absolute;visibility:hidden;height:100mm;width:1px"></div>'+
      SCRIPT_FICHE(demi,r.nb==="auto")+'</body></html>'};
  }
  // « Photo » des figures pour la fiche : on dessine le HTML dans la page du chapitre (où les styles d'écran s'appliquent),
  // on recopie le style calculé de chaque élément des SVG dans l'élément lui-même, en passant les couleurs « écran sombre »
  // en couleurs « papier » : traits clairs → noirs, fonds sombres → blancs, couleurs vives gardées mais assombries.
  var PROPS_SVG=["fill","stroke","stroke-width","stroke-dasharray","stroke-linecap","stroke-linejoin","opacity","fill-opacity","stroke-opacity",
                 "font-size","font-weight","font-style","font-family","text-anchor","dominant-baseline","display","paint-order"];
  function couleurPapier(c,trait){
    var m=/rgba?\(([^)]+)\)/.exec(c);if(!m)return c;
    var v=m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat),r=v[0],g=v[1],b=v[2],al=v.length>3?v[3]:1;
    if(al===0)return c;
    var mx=Math.max(r,g,b),mn=Math.min(r,g,b),lum=(0.299*r+0.587*g+0.114*b)/255,sat=mx?(mx-mn)/mx:0;
    if(lum<0.2)return al<1?"rgba(255,255,255,0)":"rgb(255,255,255)";   // couleur de fond d'écran (très sombre) → blanc (fond, halo des étiquettes)
    if(sat<0.22){                                          // gris : on inverse la clarté
      if(al<1)return "rgba(0,0,0,"+Math.min(1,al*2.2).toFixed(2)+")";
      var k=Math.round(255*(1-lum));
      if(lum>0.55)k=Math.min(k,40);                        // clair à l'écran → bien noir sur papier
      else if(!trait)k=255;                                // fond sombre → blanc
      return "rgb("+k+","+k+","+k+")";
    }
    if(al<1)return c;                                      // remplissage coloré transparent : se lit bien sur blanc
    if(trait&&lum>0.5){var f=0.5/lum;r*=f;g*=f;b*=f}       // trait ou texte de couleur trop clair pour le papier : assombri (les surfaces gardent leur couleur)
    return "rgb("+Math.round(r)+","+Math.round(g)+","+Math.round(b)+")";
  }
  function figuresPapier(html){
    if(html.indexOf("<svg")<0&&html.indexOf("class=")<0)return html;
    var hote=document.createElement("div");
    hote.style.cssText="position:absolute;left:-10000px;top:0;width:720px;opacity:0;pointer-events:none";
    (document.querySelector("main")||document.body).appendChild(hote);
    hote.innerHTML=html;
    [].forEach.call(hote.querySelectorAll("svg"),function(svg){
      var todo=[svg].concat([].slice.call(svg.querySelectorAll("*")));
      // relever toutes les valeurs AVANT de toucher aux classes (getComputedStyle est « vivant »)
      var styles=todo.map(function(el){var cs=getComputedStyle(el),o={};PROPS_SVG.forEach(function(p){o[p]=cs.getPropertyValue(p)});return o});
      todo.forEach(function(el,i){
        var cs=styles[i],st=[];
        if(el.tagName.toLowerCase()==="svg"){el.removeAttribute("class");el.style.background="none";return}
        PROPS_SVG.forEach(function(p){
          var val=cs[p];if(!val)return;
          if(p==="fill"||p==="stroke")val=couleurPapier(val,p==="stroke"||el.tagName.toLowerCase()==="text");
          if(p==="font-family")val='"Segoe UI",Roboto,Arial,sans-serif';
          st.push(p+":"+val);
        });
        el.setAttribute("style",st.join(";"));
        el.removeAttribute("class");
      });
    });
    // texte mis en couleur hors figure (chiffre visé…) : sa couleur et sa graisse, adaptées au papier
    var txt=[].filter.call(hote.querySelectorAll("[class]"),function(el){return !el.closest("svg")&&!/^(fp-|frac|nw|tab-prop)/.test(el.getAttribute("class"))});
    var vals=txt.map(function(el){var cs=getComputedStyle(el);return [cs.color,cs.fontWeight,cs.textDecorationLine]});
    txt.forEach(function(el,i){el.style.color=couleurPapier(vals[i][0],true);el.style.fontWeight=vals[i][1];if(vals[i][2]!=="none")el.style.textDecoration=vals[i][2]});
    var res=hote.innerHTML.replace(/tracé en blanc/g,"tracé en noir").replace(/chiffre (<span[^>]*>)coloré</g,"chiffre $1souligné<");hote.remove();return res;
  }
  // Script de la fiche : ajuste au format, puis gère les réglages (chaque changement redemande une série au chapitre)
  function SCRIPT_FICHE(demi,auto){
    return '<script>(function(){'+
      'var DEMI='+demi+',AUTO='+auto+';'+
      'var mmEl=document.getElementById("fp-mm"),info=document.getElementById("fp-info");'+
      'if(mmEl){var mm=mmEl.offsetHeight/100,f=document.querySelector(".fp-copie"),ol=f.querySelector(".fp-liste"),cor=document.querySelector(".fp-corrige ol");'+
        // hauteur utile : A4 (297 mm) − marges (2 × 11 mm) ; demi-page : (275 − 21 mm de découpe) ÷ 2
        'var lim=(DEMI?126:270)*mm,enleve=0;'+
        'while(f.getBoundingClientRect().height>lim&&ol.children.length>2){ol.lastElementChild.remove();if(cor)cor.lastElementChild.remove();enleve++}'+
        'var n=ol.children.length;[].forEach.call(document.querySelectorAll(".fp-nbq"),function(e){e.textContent=n});'+
        'if(DEMI){f.classList.add("fixe");var copie=f.cloneNode(true),coupe=document.createElement("div");coupe.className="fp-coupe";coupe.innerHTML="<span>✂ découper ici</span>";f.parentNode.insertBefore(coupe,f.nextSibling);f.parentNode.insertBefore(copie,coupe.nextSibling)}'+
        'info.textContent=n+" questions"+(DEMI?" par demi-page":"")+(!AUTO&&enleve?" ("+enleve+" de moins que demandé, pour que tout tienne)":"");'+
      '}'+
      'window.regen=function(garder){var g=function(id){return document.getElementById(id)};'+
        'var r={partie:+g("r-partie").value,format:g("r-format").value,nb:g("r-nb").value,mode:g("r-mode").value,corrige:g("r-corrige").checked};'+
        'try{if(window.opener&&window.opener.FLASH_FICHE_REGEN){window.opener.FLASH_FICHE_REGEN(window,r,garder===true);return}}catch(e){}'+
        'alert("La page du chapitre a été fermée ou a changé : retourne sur le chapitre et refais « Créer la fiche ».")};'+
      'document.getElementById("r-corrige").addEventListener("change",function(){var c=document.querySelector(".fp-corrige");if(c)c.classList.toggle("cache",!this.checked)});'+
      'document.getElementById("r-mode").addEventListener("change",function(){regen(true)});'+
      '["r-partie","r-format","r-nb"].forEach(function(id){document.getElementById(id).addEventListener("change",function(){regen()})});'+
      '})()<\/script>';
  }
  var STYLE_FICHE='@page{size:A4;margin:11mm 12mm}*{box-sizing:border-box}'+
    'body{margin:0;font:10.5pt/1.35 "Segoe UI",Roboto,Arial,sans-serif;color:#111;background:#fff}'+
    '.fp-copie{width:186mm}'+
    '.fp-tete{display:flex;justify-content:space-between;align-items:flex-end;gap:1em;border-bottom:2px solid #111;padding-bottom:.35em;margin-bottom:.6em}'+
    '.fp-tete b{font-size:13pt;display:block}.fp-tete span{color:#444;font-size:9pt}.fp-tete i{font-style:normal}.fp-nom{font-size:9.5pt;white-space:nowrap;text-align:right;line-height:1.6}'+
    '.fp-liste{margin:0;padding-left:1.6em}.fp-liste.deux{columns:2;column-gap:1.6em}'+
    '.fp-q{break-inside:avoid;margin:0 0 .55em;padding-bottom:.45em;border-bottom:1px dashed #bbb}'+
    '.fp-enonce{font-weight:600}.fp-enonce svg{display:block;max-width:100%;height:auto;max-height:46mm;margin:.2em 0}'+
    '.fp-mode-demi .fp-enonce svg{max-height:32mm}.fp-mode-demi .fp-copie.fixe{height:126mm;overflow:hidden}'+
    '.fp-coupe{height:21mm;display:flex;align-items:center;justify-content:center;position:relative}'+
    '.fp-coupe:before{content:"";position:absolute;left:0;right:0;top:50%;border-top:1.5px dashed #888}'+
    '.fp-coupe span{position:relative;background:#fff;padding:0 .8em;color:#666;font-size:9pt}'+
    '.fp-choix{display:flex;flex-wrap:wrap;gap:.3em 1em;margin-top:.3em}.fp-choix>.fp-c{display:inline-flex;align-items:center;gap:.35em}'+
    '.fp-choix>.fp-c:before{content:"";width:.75em;height:.75em;border:1.3px solid #333;border-radius:50%;flex:none}'+
    '.fp-ecrire{margin-top:.35em;color:#444}.fp-lignes i{display:block;font-style:normal;border-bottom:1px dotted #888;height:1.9em;padding-top:.6em;color:#666}'+
    '.frac{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.1;margin:0 .12em}'+
    '.frac>span:first-child{padding:0 .2em .05em;border-bottom:1px solid currentColor}.frac>span:last-child{padding:.05em .2em 0}'+
    '.fp-enonce table{border-collapse:collapse;margin:.3em 0;font-weight:400}.fp-enonce td,.fp-enonce th{border:1px solid #333;padding:.15em .6em;text-align:center}.fp-enonce th{font-weight:700;background:#f1f1f4}.fp-enonce caption{font-weight:600;padding-bottom:.15em}'+
    '.chiffre-vise{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.15em;font-weight:900}.nw{white-space:nowrap}.fig .plein{fill:#bbb;stroke:#111;stroke-width:1.5}.fig .vide{fill:#fff;stroke:#111;stroke-width:1.5}'+
    '.fig .trait{stroke:#111;stroke-width:1.5;fill:none}.fig .point{fill:#111}svg text{fill:#111}'+
    '.fp-corrige{break-before:page}.fp-corrige.cache{display:none}.fp-corrige h2{font-size:12pt;border-bottom:2px solid #111;padding-bottom:.3em}.fp-corrige ol{columns:2;column-gap:1.6em;font-size:9.5pt}.fp-corrige li{break-inside:avoid;margin-bottom:.35em}'+
    '@media screen{body{width:194mm;margin:1em auto;padding:0 4mm}.fp-copie{box-shadow:0 0 0 1px #e4e4ee}.fp-corrige{margin-top:2em}}'+
    '.fp-barre{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;align-items:center;gap:.5em .9em;background:#eef0ff;border:1px solid #c9cdf5;border-radius:10px;padding:.6em .8em;margin-bottom:1em;font-size:10pt}'+
    '.fp-barre select{font:inherit;padding:.2em;margin-left:.2em}'+
    '.fp-boutons{display:flex;gap:.5em;margin-left:auto}'+
    '.fp-barre button{font:inherit;font-weight:700;padding:.5em 1em;border-radius:8px;border:1px solid #5b5bd6;background:#5b5bd6;color:#fff;cursor:pointer}'+
    '.fp-barre .fp-nouv{background:#fff;color:#3b3bb0}.fp-info{width:100%;color:#555;font-size:9pt}'+
    '@media print{.fp-barre{display:none}}';

  // def.sections : [{ nom, image, types:[…] }, …]  (ou def.types seul pour un chapitre sans parties)
  //   image : petite illustration HTML de la partie (figure h.disque(…) ou mini-calcul), affichée sur son bouton
  //   groupe : catégorie (facultatif) : les parties qui se suivent avec le même groupe sont réunies sous ce titre
  //   affiche : texte du bouton, s'il doit être plus court que nom (nom reste la clé de la progression : ne pas le changer)
  //   { test:true, nom, groupe } (sans types) : place le test « tout le chapitre » à cet endroit (sinon il est à la fin)
  // def.imageTest : illustration du test (par défaut : celles des premières parties, en réduction)
  // def.image : illustration du chapitre (bandeau, et bouton « Autre partie » de l'écran de fin)
  // def.titres : titres à débloquer (voir TITRES plus bas), par exemple le « Permis rapporteur » du chapitre Angles  // def.nbQuestions : questions par partie (10 par défaut) ; def.nbTest : questions du test (20 par défaut)
  function chapitre(def){
    // Les grands tests de niveau (commun/test-niveau.js) lisent les questions des chapitres sans les afficher
    if(window.FLASH_COLLECTE){window.FLASH_COLLECTE.push(def);return}
    NIV=def.niveau||"6e";PREFIXE="flash"+parseInt(NIV,10);
    var main=$("flash");main.innerHTML=GABARIT.replace(/\{N\}/g,NIV).replace(/\{CAT\}/g,catalogue());
    document.documentElement.setAttribute("data-niveau",parseInt(NIV,10)||6);   // couleurs du niveau (flash.css)
    if(window.THEME)THEME.bouton(main.querySelector(".retour"));
    document.title=NIV+" · Questions flash : "+def.titre;
    $("titre").textContent=def.titre;
    $("illchap").innerHTML=def.image||"";$("illautre").innerHTML=def.image||"";
    $("txtautre").textContent=def.titre;
    $("versParties").textContent="← Les parties : "+def.titre;
    afficherMedailles();                           // médailles obtenues dans n'importe quel chapitre, sur le côté
    try{fondFractale()}catch(e){}                  // sans canvas : le fond nuit simple reste

    var ok=function(t){return t&&typeof t.gen==="function"};
    var placeTest=null;
    var sections=(def.sections||[{nom:"Commencer",types:def.types||[]}]).map(function(s){
      if(s.test){placeTest=s;return s}
      // commeTest : une partie « test » écrite à la main (par exemple le test d'une opération) : même allure que le test
      return {nom:s.nom,affiche:s.affiche,groupe:s.groupe,image:s.image,nb:s.nb,commeTest:s.commeTest,tutos:s.tutos,types:(s.types||[]).filter(ok).map(function(t){if(!t.section)t.section=s.nom;return t})};   // un type présent dans plusieurs parties (et un test) garde sa première partie
    }).filter(function(s){return s.test||s.types.length});
    var iTest=sections.indexOf(placeTest);if(iTest>=0)sections.splice(iTest,1);

    if(!sections.length){
      $("intro").textContent="Ce chapitre est en préparation : les questions arrivent bientôt.";
      return;
    }
    $("intro").textContent=sections.length>1?"Choisis un exercice :":"";

    // Avec plusieurs parties, on ajoute un « test » qui pioche dans toutes les parties.
    // (un type répété dans une partie, pour régler sa fréquence, ne compte qu'une fois au test ;
    //  un type marqué horsTest ne sert qu'à sa partie, par exemple « angle aigu » imposé)
    var tous=[].concat.apply([],sections.map(function(s){return s.types})).filter(function(t,i,l){return l.indexOf(t)===i&&!t.horsTest});
    if(sections.length>1&&def.testAuto!==false){   // def.testAuto: false → pas de test automatique (le chapitre a ses propres tests)
      var test={nom:(placeTest&&placeTest.nom)||"Test : tout le chapitre",groupe:placeTest&&placeTest.groupe,test:true,types:tous,
        image:def.imageTest||'<span class="ill-test">'+sections.slice(0,4).map(function(s){return '<span>'+(s.image||"")+'</span>'}).join("")+'</span>'};
      if(iTest>=0)sections.splice(iTest,0,test);else sections.push(test);
    }

    // Bouton d'une partie : illustration (pour reconnaître la partie sans lire) + nom + pastille de niveau.
    // La pastille donne la MOYENNE DES 3 DERNIÈRES SÉRIES faites sur cet appareil, en 4 couleurs (BILAN) :
    // une seule bonne série ne suffit pas (pas de coup de chance), et l'élève voit sa progression.
    // « Maîtrisé » n'est possible qu'après 3 séries. Sous le niveau, une jauge de 4 barres (1 = Non acquis … 4 = Maîtrisé).
    // Plus tard, elle pourra montrer la progression enregistrée avec un compte élève.
    var BILAN=[[.4,"#c62828","Non acquis"],[.65,"#ef6c00","En cours"],[.85,"#7cb342","Acquis"],[1.01,"#2e7d32","Maîtrisé"]];
    var cle=function(s){return PREFIXE+"|"+def.titre+"|"+s.nom};
    var GARDER=10;                                   // nombre de séries gardées par partie (visibles en touchant le badge)
    // séries enregistrées d'une partie, de la plus ancienne à la plus récente : { p: réussite de 0 à 1, b: bonnes réponses,
    // n: questions, d: date }. (Ancien format : juste des nombres p.)
    function series(s){
      try{
        var v=JSON.parse(localStorage.getItem(cle(s)));
        v=Array.isArray(v)?v:(typeof v==="number"?[v]:[]);
        return v.map(function(x){return typeof x==="number"?{p:x}:x}).filter(function(x){return x&&typeof x.p==="number"});
      }catch(e){return []}
    }
    function historique(s){return series(s).slice(-3).map(function(x){return x.p})}   // les 3 dernières réussites : le niveau
    function retenir(s,p,b,n){
      var d=new Date().toLocaleString("fr-FR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});
      try{localStorage.setItem(cle(s),JSON.stringify(series(s).concat([{p:p,b:b,n:n,d:d}]).slice(-GARDER)))}catch(e){}
    }
    function rangDe(p){var i=0;while(p>=BILAN[i][0])i++;return i}   // niveau (0 à 3) d'une réussite
    function bilan(s){
      var h=historique(s);if(!h.length)return null;
      var moy=h.reduce(function(a,b){return a+b},0)/h.length,i=0;
      while(moy>=BILAN[i][0])i++;
      if(h.length<3&&i===BILAN.length-1)i--;       // « Maîtrisé » seulement après 3 séries
      return {n:h.length,moy:moy,rang:i,couleur:BILAN[i][1],nom:BILAN[i][2]};
    }
    sections.forEach(function(s,i){
      if(s.groupe&&(i===0||sections[i-1].groupe!==s.groupe)){   // titre de catégorie
        var g=document.createElement("h3");g.className="groupe-parties";g.textContent=s.groupe;$("parties").appendChild(g);
        // place des titres de cette catégorie (t.groupe), par exemple le permis d'une opération
        var zt=document.createElement("div");zt.className="titres hide";zt.setAttribute("data-groupe",s.groupe);$("parties").appendChild(zt);
      }
      var b=document.createElement("button");b.type="button";b.className="partie"+(s.test||s.commeTest?" test":"");
      b.innerHTML=(s.image?'<span class="ill" aria-hidden="true">'+s.image+'</span>':'')+'<span class="nom">'+esc(s.affiche||s.nom)+'</span><span class="etat"></span>';
      // toucher le badge de niveau ouvre les dernières séries ; toucher le reste du bouton lance une série
      b.addEventListener("click",function(e){
        if(e.target.closest&&e.target.closest(".etat.fait")){montrerSeries(i);return}
        nouvelleSerie(i);
      });
      $("parties").appendChild(b);
      // tutos animés de la partie (géométrie : commun/tuto.js), juste sous son bouton
      if(s.tutos&&window.TUTO)$("parties").appendChild(TUTO.boutons(s.tutos));
      // tutos « vidéo » des types de la partie (commun/tuto-video.js), pas pour un test
      if(window.TUTO_VIDEO&&!s.test&&!s.commeTest){var tv=TUTO_VIDEO.boutonsPartie(s);if(tv)$("parties").appendChild(tv)}
    });

    // Panneau « mes dernières séries » d'une partie : le niveau actuel expliqué, puis les 10 dernières séries
    // (date, score, niveau de la série sur la jauge à 4 barres), de la plus récente à la plus ancienne.
    function barres(rang){return '<span class="barres">'+BILAN.map(function(b,j){return '<i'+(j<=rang?' class="on"':'')+'></i>'}).join("")+'</span>'}
    function montrerSeries(i){
      var s=sections[i],l=series(s).slice().reverse(),x=bilan(s);if(!x)return;
      var explication="Ton niveau est la moyenne de tes "+(x.n>1?x.n+" dernières séries":"dernière série")+" : <b>"+Math.round(x.moy*100)+" %</b>.";
      if(x.n<3&&rangDe(x.moy)===BILAN.length-1)
        explication+=" C’est assez pour « Maîtrisé », mais ce niveau demande au moins 3 séries : encore "+(3-x.n)+" série"+(3-x.n>1?"s":"")+" !";
      else if(x.rang<BILAN.length-1)explication+=" « "+BILAN[x.rang+1][2]+" » à partir de "+Math.round(BILAN[x.rang][0]*100)+" %.";
      var c=document.createElement("div");c.className="panneau-fond";c.setAttribute("role","dialog");
      c.innerHTML='<div class="panneau"><button type="button" class="sec petit fermer">Fermer</button>'+
        '<p class="muted">Mes dernières séries</p><h2>'+esc(s.nom)+'</h2>'+
        '<div class="panneau-niveau" style="background:'+x.couleur+';color:'+(x.nom==="Acquis"?"#13210b":"#fff")+'"><b>'+x.nom+'</b>'+barres(x.rang)+'</div>'+
        '<p class="panneau-expl">'+explication+'</p><ol class="series">'+
        l.map(function(r,j){
          var rg=rangDe(r.p),score=r.n?r.b+" / "+r.n:Math.round(r.p*100)+" %";
          return '<li style="border-left-color:'+BILAN[rg][1]+'"><span class="s-date">'+(r.d||"")+(j<x.n?' <i class="s-compte">compte</i>':'')+'</span>'+
            '<b class="s-score">'+score+'</b><span class="s-niv" style="color:'+BILAN[rg][1]+'">'+barres(rg)+BILAN[rg][2]+'</span></li>';
        }).join("")+'</ol>'+
        '<p class="muted petit-txt">Les séries marquées « compte » font ton niveau. Seules les '+GARDER+' dernières sont gardées, sur cet appareil.</p></div>';
      function fermer(){c.remove()}
      c.addEventListener("click",function(e){if(e.target===c||e.target.closest(".fermer"))fermer()});
      document.body.appendChild(c);
    }
    function majEtats(){
      [].forEach.call($("parties").querySelectorAll(".partie"),function(b,i){
        var x=bilan(sections[i]),c=b.querySelector(".etat");
        c.className="etat"+(x?" fait":"");
        c.style.background=x?x.couleur:"";
        c.style.color=x&&x.nom==="Acquis"?"#13210b":"";   // texte foncé sur le vert clair (lisibilité)
        c.innerHTML=x?'<b>'+x.nom+'</b><span class="barres">'+BILAN.map(function(b,j){return '<i'+(j<=x.rang?' class="on"':'')+'></i>'}).join("")+'</span>'
                     :'<b>À faire</b>';
        c.title=x?"Moyenne des "+(x.n>1?x.n+" dernières séries":"de la dernière série"):"Pas encore fait";
      });
      majTitres();
    }

    // TITRES à débloquer (def.titres) : { nom, image, condition, bravo, tampon, puis SOIT test, SOIT parties + seuil }.
    //   image : texte HTML, ou fonction qui le fabrique (une médaille SVG neuve à chaque affichage)
    //   test : { types:[…], nb: 20, reussite: 18, echec: "message" } → la carte du titre est un gros bouton qui lance
    //     un test de nb questions (réparties équitablement entre les types) ; le titre est obtenu avec au moins
    //     « reussite » bonnes réponses. Sinon, le message « echec » s'affiche (le seuil n'est pas montré aux élèves).
    //   serie : { partie: "Test : tout le chapitre", fois: 3, minimum: 17 } → obtenu quand les « fois » dernières séries
    //     de cette partie ont chacune au moins « minimum » bonnes réponses (d'affilée). La carte est un gros bouton qui
    //     lance cette partie et montre le compteur (0 / 3, 1 / 3…) ; le minimum n'est pas montré aux élèves.
    //   requiert : [{chapitre, nom}, …] → obtenu quand tous ces titres (d'autres chapitres) sont obtenus. Avec t.chapitre,
    //     le titre est enregistré sous ce nom de chapitre : on peut alors l'afficher dans plusieurs chapitres (un seul titre).
    //   medaille : [texte du haut, texte du bas, texte du centre (facultatif, sinon un rapporteur)]
    //   groupe : (facultatif) la carte du titre est placée sous le titre de cette catégorie de parties, pas en haut
    //   parties + seuil : le titre est obtenu quand toutes ces parties ont été faites, avec une moyenne générale d'au moins
    //     t.seuil (0,9 par défaut), calculée sur les moyennes des 3 dernières séries de chaque partie.
    // Une fois obtenu, un titre est gardé (avec sa date), même si un résultat baisse.
    // La première fois : la médaille tombe sur l'écran et un tampon « validé » s'y écrase ; ensuite elle reste
    // affichée sur le côté de l'écran. Comme les pastilles, c'est enregistré dans le navigateur de l'appareil.
    // titres du chapitre + badge légendaire de son domaine (../commun/domaines.js, s'il est chargé)
    var titres=(def.titres||[]).concat(NIV==="6e"&&window.DOMAINES_6E?DOMAINES_6E.titresDe(def.titre):[]);
    function legendaire(t){return t.medaille&&t.medaille[3]==="legende"}
    function cleTitre(t){return PREFIXE+"|"+(t.chapitre||def.titre)+"|titre|"+t.nom}
    // image d'un titre : sa médaille (t.medaille = [texte du haut, texte du bas]), sinon t.image
    function imageTitre(t){return t.medaille?H.medaille.apply(null,t.medaille):typeof t.image==="function"?t.image():(t.image||"🏅")}
    function etatTitre(t){
      if(t.test){var o0=lireTitre(cleTitre(t));return {obtenable:false,date:o0&&o0.date}}   // obtenu seulement par son test
      if(t.requiert){                                // titres d'autres chapitres déjà obtenus
        var o2=lireTitre(cleTitre(t)),n=t.requiert.filter(function(r){return lireTitre(PREFIXE+"|"+r.chapitre+"|titre|"+r.nom)}).length;
        return {faits:n,total:t.requiert.length,obtenable:n===t.requiert.length,date:o2&&o2.date};
      }
      if(t.serie){                                   // compteur : séries réussies d'affilée, en partant de la dernière
        var o1=lireTitre(cleTitre(t)),sp=partieSerie(t),l=sp?series(sp):[],c=0;
        for(var i=l.length-1;i>=0&&l[i].b>=t.serie.minimum;i--)c++;
        c=Math.min(c,t.serie.fois);
        return {compte:c,obtenable:c>=t.serie.fois,date:o1&&o1.date};
      }
      var b=t.parties.map(function(n){var s=sections.filter(function(x){return x.nom===n})[0];return s&&bilan(s)}).filter(Boolean);
      var moy=b.length?b.reduce(function(a,x){return a+x.moy},0)/b.length:0,o=lireTitre(cleTitre(t));
      return {faits:b.length,total:t.parties.length,moy:moy,obtenable:b.length===t.parties.length&&moy>=(t.seuil||.9)-1e-9,date:o&&o.date};
    }
    function verifierTitres(){                       // enregistre les titres qui viennent d'être obtenus, et les renvoie
      var nouveaux=[];
      titres.forEach(function(t){
        var e=etatTitre(t);
        if(e.obtenable&&!e.date){donnerTitre(t);nouveaux.push(t)}
      });
      return nouveaux;
    }
    // on garde aussi le nom et la médaille : toutes les pages pourront l'afficher (voir afficherMedailles)
    function donnerTitre(t){
      try{localStorage.setItem(cleTitre(t),JSON.stringify({date:new Date().toLocaleDateString("fr-FR"),nom:t.nom,medaille:t.medaille||null}))}catch(_){}
    }
    // carte d'un titre ; avec un test (t.test), c'est un gros bouton qui lance le test (même une fois obtenu : pour s'entraîner)
    function partieSerie(t){return sections.filter(function(s){return s.nom===t.serie.partie})[0]}
    function carteTitre(t,sansBouton){
      var e=etatTitre(t),ok=!!e.date,bouton=(t.test||t.serie)&&!sansBouton;
      var detail=ok?esc(t.bravo||""):esc(t.condition||"")+(t.test?"":t.serie?' <b class="compteur">'+e.compte+" / "+t.serie.fois+"</b>":t.requiert?' <b class="compteur">'+e.faits+" / "+e.total+"</b>":" · "+e.faits+" / "+e.total+" parties faites");
      return '<'+(bouton?'button type="button" data-titre="'+titres.indexOf(t)+'"':'div')+' class="titre'+(ok?' obtenu':'')+(bouton?' a-passer':'')+(legendaire(t)?' legende leg-'+(t.medaille[4]||'feu'):'')+'">'+
        '<span class="titre-ill" aria-hidden="true">'+imageTitre(t)+'</span>'+
        '<span class="titre-txt"><small>'+(ok?"Titre obtenu le "+e.date:"Titre à débloquer")+'</small><b>'+esc(t.nom)+'</b>'+
        '<span>'+detail+'</span>'+(bouton?'<em class="titre-go">'+(ok?"Le repasser":"Passer le test")+' →</em>':'')+'</span>'+
        (ok||bouton?'':'<span class="titre-cadenas" aria-hidden="true">🔒</span>')+'</'+(bouton?'button':'div')+'>';
    }
    // Test d'un titre : une « partie » à part, qui n'est pas dans la liste des parties
    function lancerTestTitre(t){
      var types=t.test.types.filter(ok).map(function(x){x.section=t.nom;return x});
      lancer({nom:t.nom,permis:t,nb:t.test.nb||20,types:types});
    }
    function majTitres(){
      // titres enregistrés à l'ancien format (juste la date) : on ajoute leur médaille
      titres.forEach(function(t){
        var o=lireTitre(cleTitre(t));
        if(o&&!o.medaille&&t.medaille)try{localStorage.setItem(cleTitre(t),JSON.stringify({date:o.date,nom:t.nom,medaille:t.medaille}))}catch(_){}
      });
      afficherMedailles();
      if(!titres.length)return;
      // titres sans catégorie : en haut de la page ; titres d'une catégorie (t.groupe) : sous le titre de la catégorie
      var places=[$("titres")].concat([].slice.call($("parties").querySelectorAll("[data-groupe]")));
      places.forEach(function(z){
        var g=z.getAttribute("data-groupe"),l=titres.filter(function(t){return g?t.groupe===g:!t.groupe});
        z.className="titres"+(g?" titres-groupe":"")+(l.length?"":" hide");
        z.innerHTML=l.map(function(t){return carteTitre(t)}).join("");
      });
      [].forEach.call($("accueil").querySelectorAll("[data-titre]"),function(b){
        b.addEventListener("click",function(){
          var t=titres[+b.getAttribute("data-titre")];
          if(t.test)lancerTestTitre(t);else if(partieSerie(t))lancer(partieSerie(t));
        });
      });
    }
    // Première obtention, en 3 temps : (1) l'écran se grise ; (2) la médaille tombe en grand et s'écrase sur l'écran
    // (petite secousse) ; (3) le tampon « Validé » arrive et tamponne (deuxième secousse). Toucher l'écran pour fermer.
    // Plusieurs titres d'un coup (un permis qui complète le titre ultime) : les célébrations s'enchaînent.
    function celebrer(liste){
      liste=[].concat(liste);var t=liste[0];
      var c=document.createElement("div");c.className="celebration"+(legendaire(t)?" leg":"");c.setAttribute("role","dialog");
      c.innerHTML='<div class="cel-boite"><div class="cel-medaille">'+imageTitre(t)+'</div>'+
        '<div class="tampon">'+esc(t.tampon||"Validé")+'</div>'+
        '<p class="cel-titre">Nouveau titre<b>'+esc(t.nom)+'</b></p><p class="cel-suite">Touche l’écran pour continuer</p></div>';
      c.addEventListener("click",function(e){
        e.stopPropagation();c.classList.add("part");
        setTimeout(function(){c.remove();if(liste.length>1)celebrer(liste.slice(1))},350);
      });
      document.body.appendChild(c);
      var phase=function(nom,ms){setTimeout(function(){c.classList.add(nom)},ms)};
      phase("ph-gris",30);phase("ph-chute",600);phase("ph-impact",1450);phase("ph-tampon",2000);phase("ph-coup",2300);phase("ph-texte",2700);
    }
    majEtats();
    // titre ultime complété dans un autre chapitre : il est donné (et fêté) en arrivant ici
    (function(){var nv=verifierTitres();if(nv.length){majTitres();celebrer(nv)}})();

    var cour=null,serie=[],k=0,rep=[],fini=false,attente=null,affichee=0;   // cour : la partie (ou le test de titre) en cours

    function enTest(){return !!(cour&&(cour.test||cour.commeTest||cour.permis))}   // test : pas de tuto
    // Une série : les questions sont réparties équitablement entre les types de la partie, puis mélangées.
    function nouvelleSerie(i){lancer(sections[i])}
    function lancer(s){
      cour=s;
      var n=Math.min(s.commeTest&&s.nb>25?s.nb:25,s.test?(def.nbTest||20):(s.nb||def.nbQuestions||10)),liste=[];   // s.nb : nombre propre à une partie
      var types=H.melange(s.types);                 // au test, chaque série tombe sur des types différents
      for(var j=0;j<n;j++)liste.push(types[j%types.length]);
      liste=H.melange(liste);
      serie=[];
      liste.forEach(function(t){
        var q,essais=0;
        do{q=t.gen(H);essais++}while(essais<10&&serie.some(function(p){return p.q===q.q}));  // pas deux fois la même question
        preparer(q);
        q.type=t.nom;q.typeDef=t;q.section=q.section||t.section;serie.push(q);
      });
      k=0;rep=[];
      $("accueil").className="hide";$("fin").className="hide";$("carte").className="card";
      main.className="en-serie";                     // pendant les questions, le bandeau se replie (place sur téléphone)
      if(sections.length>1||s.permis)$("versParties").className="vers-parties";   // lien de retour vers les parties du chapitre
      document.body.classList.add("en-serie");       // … et le fond s'assombrit (plus de concentration)
      majEchelle();afficher();
    }

    // Pendant la série, le curseur part du milieu et bouge d'un cran à chaque réponse :
    // vers le vert si c'est juste, vers le rouge si c'est faux. À la fin, il est sur la proportion de bonnes réponses.
    function niveauDirect(){
      var b=rep.filter(function(r){return r.ok}).length;
      return .5+(b-(rep.length-b))/(2*serie.length);
    }
    function majEchelle(){
      var p=niveauDirect();
      $("curseur-direct").style.left=(100*p)+"%";
      $("carte").style.borderLeftColor=couleur(p);
    }

    function afficher(){
      var q=serie[k];fini=false;affichee=Date.now();
      $("prog").textContent="Question "+(k+1)+" / "+serie.length+((cour.test||cour.commeTest)&&q.section?" · "+q.section:cour.permis?" · "+cour.nom:"");
      $("q").innerHTML=q.q;
      var zq=$("q");zq.style.animation="none";void zq.offsetWidth;zq.style.animation="";   // la question arrive en glissant (flash.css)
      var av=$("avance");if(av)av.style.width=(100*k/serie.length)+"%";
      // bouton « ▶ Tuto » du type de la question (commun/tuto-video.js) ; jamais pendant un test
      if(window.TUTO_VIDEO)TUTO_VIDEO.question(enTest()?null:q.typeDef,q);
      $("fb").className="";$("fb").innerHTML="";
      $("passer").className="muted passer hide";
      var z=$("zchoix");z.innerHTML="";
      if(q.widget){                                 // question interactive : elle dessine sa propre zone de réponse
        z.className="widget";
        q.widget(z,function(ok,reponse,correction,o){if(!fini)conclure(ok,reponse,correction,o)},H);
        window.scrollTo(0,0);return;
      }
      var lg=Math.max.apply(null,q.choix.map(function(c){return String(c).replace(/<span class="frac">.*?<\/span><\/span>/g,"ab").replace(/<[^>]*>/g,"").length}));
      z.className="choix"+(q.choix.length>4&&!q.large?" nombreux":"")+(lg>8?" longs":"");   // longs : moins de colonnes sur téléphone   // q.large : propositions longues, sur 2 colonnes
      q.choix.forEach(function(c){
        var b=document.createElement("button");b.type="button";b.innerHTML=String(c);
        // les propositions ignorent les clics pendant un court instant : un double-clic pour passer
        // la question précédente ne doit pas répondre par accident à la nouvelle
        b.addEventListener("click",function(e){e.stopPropagation();if(!fini&&Date.now()-affichee>400)corriger(String(c),b)});
        z.appendChild(b);
      });
      window.scrollTo(0,0);
    }

    function corriger(choisi,bouton){
      var q=serie[k];
      // bonne réponse : q.r, ou l'une des q.autres (forme simplifiée proposée en plus)
      var juste=function(c){return [q.r].concat(q.autres||[]).some(function(x){return norm(x)===norm(c)})};
      var ok=juste(choisi);
      // Les propositions ne réagissent plus (sans être « disabled » : un bouton désactivé avalerait le clic,
      // alors qu'on veut qu'un clic n'importe où, même sur une proposition, fasse passer à la suite).
      $("zchoix").className+=" repondu";
      [].forEach.call($("zchoix").children,function(b,i){
        if(juste(q.choix[i]))b.className="bon";
        else if(b===bouton)b.className="faux";
        b.setAttribute("aria-disabled","true");
      });
      conclure(ok,choisi);
    }

    // Fin d'une question (QCM ou interactive) : on note, on affiche la correction, on programme la suite.
    // correction (facultatif) : remplace la correction prévue par la question (utile aux questions interactives).
    // o (facultatif) : o.verdict remplace « Bravo ! » ; o.montrer affiche la correction même si c'est juste
    //   (par exemple un tracé juste mais pas très précis), et laisse alors le temps de la regarder.
    function conclure(ok,choisi,correction,o){
      o=o||{};fini=true;
      var q=serie[k];
      if(correction)q.correction=correction;
      rep.push({q:q,choisi:choisi,ok:ok});
      var fb=$("fb"),montrer=!ok||q.autres||o.montrer;fb.className=ok?"ok":"ko";
      // la correction s'affiche après une erreur, et aussi quand deux réponses étaient justes (pour le faire remarquer)
      var suite=0;for(var j=rep.length-1;j>=0&&rep[j].ok;j--)suite++;   // bonnes réponses d'affilée
      fb.innerHTML='<span class="verdict">'+(o.verdict||(ok?"Bravo !":"Pas tout à fait."))+'</span>'+
        (ok&&suite>=3?' <span class="combo">🔥 '+suite+' d’affilée</span>':"")+(montrer&&q.correction?'<div>'+q.correction+'</div>':"");
      var av=$("avance");if(av)av.style.width=(100*rep.length/serie.length)+"%";
      if(!ok||o.montrer)$("passer").className="muted passer";
      // après une erreur : « Revoir avec un tuto » (le passage automatique s'arrête pendant le tuto)
      if(!ok&&!enTest()&&window.TUTO_VIDEO)TUTO_VIDEO.correction(fb,q.typeDef,q,function(){clearTimeout(attente)});
      // o.apres(fb, retenir) : la question anime sa correction (commun/resolution.js) ; retenir() arrête le passage automatique
      if(montrer&&o.apres)try{o.apres(fb,function(){clearTimeout(attente)})}catch(e){}
      majEchelle();
      // Sur téléphone, la correction arrive souvent sous le bas de l'écran : on la fait monter en douceur
      // (seulement si elle est cachée), et l'élève a alors plus de temps pour la lire.
      var loin=false;
      if(montrer){
        var r=fb.getBoundingClientRect(),bas=$("passer").getBoundingClientRect().bottom,H=innerHeight,calc=$("calc");
        if(calc&&!calc.hidden)H=Math.min(H,calc.getBoundingClientRect().top);   // calculatrice ouverte en bas : elle cache le bas de l'écran
        if(bas>H){
          loin=r.top>H-40;
          var dy=Math.min(r.top-8,bas+12-H);
          if(dy>0)window.scrollBy({top:dy,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});
        }
      }
      attente=setTimeout(suivante,ok&&!o.montrer?PAUSE_JUSTE:loin?PAUSE_FAUX_LOIN:PAUSE_FAUX);
    }

    function suivante(){
      clearTimeout(attente);attente=null;
      k++;
      if(k<serie.length){afficher();return}
      $("carte").className="card hide";$("fin").className="";main.className="";document.body.classList.remove("en-serie");
      var bonnes=rep.filter(function(r){return r.ok}).length,p=bonnes/rep.length,messageTest=null;
      var nouveauxTitres;
      if(cour.permis){                               // test d'un titre : pas de progression enregistrée, seulement le titre
        var t=cour.permis,deja=!!etatTitre(t).date;
        nouveauxTitres=[];
        if(bonnes>=(t.test.reussite||Math.ceil(.9*rep.length))){
          if(!deja){donnerTitre(t);nouveauxTitres=[t].concat(verifierTitres())}   // + un titre ultime qu'il complète
          else messageTest='<p class="msg-test reussi">Encore réussi : ton '+esc(t.nom)+' est bien mérité !</p>';
        }
        else messageTest='<p class="msg-test">'+(t.test.echec||"Pas encore cette fois. Continue à t’exercer : tu feras mieux la prochaine fois !")+'</p>';
      }else{
        retenir(cour,p,bonnes,rep.length);
        nouveauxTitres=verifierTitres();
        // titre « séries d'affilée » sur cette partie, pas encore obtenu : où en est le compteur
        titres.forEach(function(t){
          if(!t.serie||t.serie.partie!==cour.nom||nouveauxTitres.indexOf(t)>=0||etatTitre(t).date)return;
          var c=etatTitre(t).compte;
          messageTest='<p class="msg-test'+(c?' reussi':'')+'">'+esc(t.nom)+' : <b>'+c+' / '+t.serie.fois+'</b>'+
            (c?" — encore "+(t.serie.fois-c)+" test"+(t.serie.fois-c>1?"s":"")+" réussi"+(t.serie.fois-c>1?"s":"")+" d’affilée !":" — le compteur repart de zéro. Continue à t’exercer, tu feras mieux la prochaine fois !")+'</p>';
        });
      }
      $("resultat").style.background=couleur(p);$("resultat").style.color=encre(p);
      $("niveau").textContent=niveau(p);
      $("curseur").style.left=(100*p)+"%";
      // Au test : niveau de chaque partie du chapitre, pour savoir quoi retravailler
      var bil=$("bilan");bil.innerHTML=messageTest||"";
      if(cour.test||cour.commeTest){
        var par={};
        rep.forEach(function(r){var s=r.q.section;par[s]=par[s]||{ok:0,n:0};par[s].n++;if(r.ok)par[s].ok++});
        var ul=document.createElement("ul");ul.className="bilan";
        sections.forEach(function(s){
          var x=par[s.nom];if(!x)return;
          var li=document.createElement("li");li.style.borderLeftColor=couleur(x.ok/x.n);
          li.innerHTML='<span class="pastille" style="background:'+couleur(x.ok/x.n)+'"></span>'+esc(s.nom);
          ul.appendChild(li);
        });
        bil.appendChild(ul);
      }
      // Titre tout juste obtenu : la médaille tombe sur l'écran avec son tampon, et il reste annoncé en haut du bilan
      nouveauxTitres.forEach(function(t){
        bil.insertAdjacentHTML("afterbegin",'<div class="titre-gagne"><span>Nouveau titre !</span>'+carteTitre(t,true)+'</div>');
      });
      if(nouveauxTitres.length){celebrer(nouveauxTitres);majTitres()}
      else if(p>=.7)setTimeout(function(){confettis(p>=.9?70:35)},250);   // série réussie : confettis (la médaille a sa propre fête)
      var ul2=$("list");ul2.innerHTML="";
      rep.forEach(function(r){
        var li=document.createElement("li");li.className=r.ok?"ok":"ko";
        li.innerHTML='<span class="rq">'+r.q.q+'</span><br>'+(r.ok?"Juste : ":"Réponse : ")+"<b>"+r.q.r+"</b>"+
          (r.q.autres?" ou <b>"+r.q.autres.join("</b> ou <b>")+"</b>":"")+(r.ok?"":r.q.widget?" ("+r.choisi+")":" (tu avais choisi "+r.choisi+")");
        ul2.appendChild(li);
      });
      window.scrollTo(0,0);
    }

    // Après une réponse : un clic ou un toucher n'importe où sur la page, ou n'importe quelle touche,
    // passe tout de suite à la suite
    function passer(){if(fini&&attente)suivante()}
    document.addEventListener("click",passer);
    document.addEventListener("keydown",function(e){
      if(!fini||!attente||e.repeat||e.ctrlKey||e.metaKey||e.altKey||/^F\d/.test(e.key))return;   // F5, Ctrl+… gardent leur rôle
      e.preventDefault();passer();
    });

    $("prof").addEventListener("click",function(){espaceProf(def,sections)});
    // def.liens : autres pages pour s'entraîner sur le même thème (par exemple l'exerciseur du collègue)
    if(def.liens&&def.liens.length){
      $("liensChap").className="liens-chap";
      $("liensChap").innerHTML='<p class="muted">Pour aller plus loin :</p>'+def.liens.map(function(l){
        return '<a class="lien-chap" href="'+l.url+'"><b>'+l.titre+'</b>'+(l.note?'<span>'+l.note+'</span>':'')+'</a>'}).join("");
    }
    if(sections.length===1)$("autre").className="tuile hide";   // pas d'autre partie à choisir
    function accueil(){clearTimeout(attente);attente=null;majEtats();main.className="";document.body.classList.remove("en-serie");$("versParties").className="hide vers-parties";$("carte").className="card hide";$("fin").className="hide";$("accueil").className="";window.scrollTo(0,0)}
    $("versParties").addEventListener("click",function(e){e.preventDefault();e.stopPropagation();accueil()});
    $("encore").addEventListener("click",function(){lancer(cour)});
    $("autre").addEventListener("click",accueil);
    $("stop").addEventListener("click",function(e){e.stopPropagation();accueil()});
    if(sections.length===1)nouvelleSerie(0);       // chapitre sans parties : la série démarre directement
  }

  // prof : pour les outils réservés aux profs (pixel art…), même mot de passe que l'espace prof
  var prof={ouvert:profOuvert,verifier:function(t){return empreinte(String(t).trim()).then(function(h){
    if(h!==EMPREINTE_PROF)return false;try{localStorage.setItem("flash-prof",h)}catch(_){}return true})}};
  window.FLASH={chapitre:chapitre,outils:H,medailles:afficherMedailles,preparer:preparer,figuresPapier:figuresPapier,prof:prof};
})();
