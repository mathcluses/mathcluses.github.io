// ============================================================================
//  TUTOS « VIDÉO » DES QUESTIONS FLASH (6e → 3e)
//  Pour chaque TYPE de question, un petit tuto animé (15 à 45 s) qui montre la méthode sur un exemple :
//  lecture automatique, Pause, ◀ ▶ étape, vitesse 0,75× / 1× / 1,5×, barre de progression, Revoir,
//  voix (synthèse vocale du navigateur, coupée par défaut, bouton 🔊).
//
//  ► CHARGEMENT dans un chapitre : juste APRÈS la ligne qui charge flash.js, avec le même début de chemin :
//      <script src="../../../6eme/questions-flash/commun/flash.js"></script>
//      <script src="../../../6eme/questions-flash/commun/tuto-video.js"></script>
//    Sans ce fichier, ou pour un type sans tuto, rien ne change.
//
//  ► OÙ LES TUTOS APPARAISSENT (rien à faire de plus) :
//    • pendant une question : bouton « ▶ Tuto » dans la barre de la carte (avec un AUTRE exemple que la question) ;
//    • après une erreur : lien « ▶ Revoir avec un tuto » dans la correction ;
//    • dans la liste des parties : bouton « ▶ Tutos » sous chaque partie qui a des tutos.
//    Jamais pendant un test (test du chapitre, test d'un titre, partie commeTest).
//
//  ► LE FORMAT : sur un type de question, à côté de gen :
//
//    { nom: "…", gen: function(h){…},
//      tuto: function(h){ return { titre: "…", etapes: [ étape, étape, … ] } } }
//
//    h : le même objet aléatoire que gen (h.rnd, h.choix, h.nb, h.frac…) : l'exemple change à chaque fois.
//    titre : titre du tuto (par défaut : le nom du type).
//    r (facultatif) : la réponse de l'exemple. Le lecteur s'en sert pour ne pas montrer, pendant une question,
//        un exemple qui a la même réponse que la question (il retire un autre exemple).
//    etapes : 3 à 8 étapes (« plans » de la vidéo). Chaque étape :
//      dit    : le sous-titre (et ce que dit la voix), ≤ 140 caractères. Phrases courtes !
//      lignes : ["…", "…"] lignes ajoutées au tableau à cette étape, écrites progressivement (HTML permis).
//               Balises légères dans les lignes (et dans dit) :
//                 [[…]] surligné jaune      ~~…~~ barré      {{…}} réponse en vert      !!…!! piège / astuce en orange
//               Une ligne entière !!…!! devient un encadré orange ; une ligne entière {{…}} un encadré vert.
//      svg    : figure facultative affichée au-dessus des lignes (une chaîne "<svg viewBox=…>…</svg>",
//               largeur 100 %). Elle remplace la figure précédente.
//      efface : true → le tableau est vidé avant l'étape.
//      duree  : secondes (sinon calculée d'après la longueur de dit et des lignes, ~2,5 à 6,5 s).
//    La DERNIÈRE étape contient la réponse en {{…}}.
//
//    tuto: "rectangle"  (une chaîne) → réutilise un tuto de géométrie de commun/tuto.js (TUTO.ouvrir).
//
//  ► OPTIONS EN PLUS (facultatives) :
//      anime : function(svg, e){…}  pilote la figure de l'étape (ou la dernière affichée) : e va de 0 à 1
//              pendant l'étape (ou pendant dureeAnime secondes). À e = 1, la figure doit être dans son état final.
//              Exemple : faire glisser un point, faire grandir une barre, tracer un segment.
//      voix  : texte lu par la voix à la place de dit (si la prononciation de dit est mauvaise).
//      Dans une ligne, {nom|…} donne un nom à un morceau (sans changer son allure), {#nom|…} un morceau caché
//      (sa place est gardée) qu'on fera apparaître avec TUTO_VIDEO.T.montre("nom") ; puis
//      fait: [ … ] : effets sur ces morceaux, joués après l'écriture des lignes, l'un après l'autre :
//        TUTO_VIDEO.T.surligne("nom", couleur)  TUTO_VIDEO.T.encadre("nom", couleur)  TUTO_VIDEO.T.barre("nom")
//        TUTO_VIDEO.T.remplace("nom", "nouveau HTML")  TUTO_VIDEO.T.fleche("de", "vers", "texte")
//        TUTO_VIDEO.T.pose("+", [127.5, 46.25])   (opération posée en colonnes, résultat écrit chiffre par chiffre)
//        couleurs : "jaune", "vert", "orange", "bleu", "rose", "rouge".
//      Le 2e paramètre de tuto est aussi TUTO_VIDEO.T :  tuto: function(h, T){ … T.pose("+",[a,b]) … }
//
//  ► EXEMPLE 1 : un calcul
//    tuto: function(h){
//      var a=h.rnd(2,9), b=h.rnd(2,9);
//      return { titre: "Ajouter deux nombres négatifs", r: -(a+b), etapes: [
//        { dit: "On veut calculer (−"+a+") + (−"+b+").", lignes: ["(−"+a+") + (−"+b+")"] },
//        { dit: "Les deux nombres sont négatifs : ils ont le même signe.", lignes: ["[[−]]"+a+" et [[−]]"+b+" : même signe"] },
//        { dit: "On additionne les distances à zéro.", lignes: [a+" + "+b+" = "+(a+b)] },
//        { dit: "Et on garde le signe commun : moins.", lignes: ["!!On garde le signe −!!"] },
//        { dit: "Donc (−"+a+") + (−"+b+") = −"+(a+b)+".", lignes: ["(−"+a+") + (−"+b+") = {{−"+(a+b)+"}}"] } ] };
//    }
//
//  ► EXEMPLE 2 : une fraction (h.frac écrit la fraction avec un trait horizontal)
//    tuto: function(h){
//      var d=h.choix([3,4,5]), k=h.rnd(2,4), n=h.rnd(1,d-1);
//      return { titre: "Simplifier une fraction", etapes: [
//        { dit: "On veut simplifier cette fraction.", lignes: [h.frac(n*k,d*k)] },
//        { dit: "On cherche un nombre qui divise en haut ET en bas : "+k+".", lignes: [h.frac("[["+n*k+"]] ÷ "+k,"[["+d*k+"]] ÷ "+k)] },
//        { dit: "On divise les deux par "+k+".", lignes: ["= "+h.frac(n,d)] },
//        { dit: "!!Attention : on divise TOUJOURS les deux par le même nombre.!!", lignes: ["!!Même nombre en haut et en bas!!"] },
//        { dit: "La fraction simplifiée est "+n+" sur "+d+".", lignes: [h.frac(n*k,d*k)+" = {{"+h.frac(n,d)+"}}"] } ] };
//    }
//
//  ► EXEMPLE 3 : un graphique (figure SVG pilotée par anime)
//    tuto: function(h){
//      var a=h.rnd(-4,-1), b=h.rnd(3,6), X=function(v){return 160+v*25};
//      var svg='<svg viewBox="0 0 320 70">'+'<line x1="5" y1="35" x2="315" y2="35" stroke="#e8ecff" stroke-width="2"/>'+
//        '<circle id="pt" cx="'+X(a)+'" cy="35" r="7" fill="#fbbf24"/></svg>';
//      return { titre: "Additionner sur la droite graduée", etapes: [
//        { dit: "On part de "+a+".", svg: svg, lignes: [a+" + "+b] },
//        { dit: "Ajouter "+b+", c'est avancer de "+b+" vers la droite.", dureeAnime: 3,
//          anime: function(s,e){ s.querySelector("#pt").setAttribute("cx", X(a+b*e)) } },
//        { dit: "On arrive à "+(a+b)+".", lignes: [a+" + "+b+" = {{"+(a+b)+"}}"] } ] };
//    }
//    (dans anime, l'élément est cherché dans la figure : préférez querySelector("#id") ou ("[data-t=…]") ;
//     un id doit être unique dans la figure.)
//
//  ► VÉRIFIER : node verifier-tutos.js <port> <dossier-chapitre> (voir le script de test), ou dans la console
//    de la page : TUTO_VIDEO.valider(type) → liste des problèmes (vide si tout va bien).
// ============================================================================
(function(){
  if(window.TUTO_VIDEO)return;
  var doc=document;
  function H(){return (window.FLASH&&FLASH.outils)||{rnd:function(a,b){return Math.floor(Math.random()*(b-a+1))+a},choix:function(l){return l[Math.floor(Math.random()*l.length)]}}}
  function reduit(){try{return matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){return false}}
  function lisse(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

  // ---------- balises légères ----------
  function balises(html){
    var s=String(html==null?"":html);
    s=s.replace(/\{(#?)([A-Za-z][\w-]*)\|([^{}]*)\}/g,function(_,c,id,x){return '<span class="tv-m"'+(c?' style="visibility:hidden"':'')+' data-t="'+id+'">'+x+'</span>'});
    s=s.replace(/\{\{([\s\S]*?)\}\}/g,'<span class="tv-rep">$1</span>');
    s=s.replace(/\[\[([\s\S]*?)\]\]/g,'<span class="tv-sur">$1</span>');
    s=s.replace(/~~([\s\S]*?)~~/g,'<span class="tv-bar">$1</span>');
    s=s.replace(/!!([\s\S]*?)!!/g,'<span class="tv-pie">$1</span>');
    return s;
  }
  function texteDe(html){var d=doc.createElement("div");d.innerHTML=balises(html);return d.textContent||""}
  // texte lu par la voix : fractions « a sur b », signes en mots
  function pourVoix(html){
    var d=doc.createElement("div");d.innerHTML=balises(html);
    [].slice.call(d.querySelectorAll(".frac")).forEach(function(f){var p=f.children;f.textContent=" "+(p[0]?p[0].textContent:"")+" sur "+(p[1]?p[1].textContent:"")+" "});
    return (d.textContent||"").replace(/−/g," moins ").replace(/\+/g," plus ").replace(/×/g," fois ").replace(/÷/g," divisé par ")
      .replace(/=/g," égale ").replace(/</g," est inférieur à ").replace(/>/g," est supérieur à ").replace(/\s+/g," ").trim();
  }

  // ---------- effets « fait » (sur des morceaux nommés {nom|…}) ----------
  var COUL={jaune:1,vert:1,orange:1,bleu:1,rose:1,rouge:1};
  function trouve(S,id){var l=[].slice.call(S.tab.querySelectorAll('[data-t="'+id+'"]'));if(!l.length)avert("morceau introuvable : "+id);return l}
  var AVERT=[];function avert(m){if(AVERT.indexOf(m)<0)AVERT.push(m)}
  function effet(d,debut,f,fin){return {d:d,debut:debut||function(){},f:f||function(){},fin:fin||function(){}}}
  var T={
    n:function(x){return H().nb?H().nb(x):String(x)},
    frac:function(a,b){return H().frac?H().frac(a,b):a+"/"+b},
    surligne:function(id,c){c=COUL[c]?c:"jaune";var l;return effet(.5,function(S){l=trouve(S,id);l.forEach(function(x){x.classList.add("tv-x-sur","tv-c-"+c)})},
      function(S,e){l.forEach(function(x){x.style.setProperty("--e",e)})},function(){l.forEach(function(x){x.style.removeProperty("--e")})})},
    encadre:function(id,c){c=COUL[c]?c:"jaune";var l;return effet(.5,function(S){l=trouve(S,id);l.forEach(function(x){x.classList.add("tv-x-cad","tv-c-"+c)})},
      function(S,e){l.forEach(function(x){x.style.setProperty("--e",e)})},function(){l.forEach(function(x){x.style.removeProperty("--e")})})},
    colore:function(id,c){c=COUL[c]?c:"jaune";return effet(.3,function(S){trouve(S,id).forEach(function(x){x.classList.add("tv-x-col","tv-c-"+c)})})},
    barre:function(id){var l;return effet(.5,function(S){l=trouve(S,id);l.forEach(function(x){x.classList.add("tv-x-bar")})},
      function(S,e){l.forEach(function(x){x.style.setProperty("--e",e)})},function(){l.forEach(function(x){x.style.removeProperty("--e")})})},
    remplace:function(id,html,c){var l,fait;return effet(.8,function(S){l=trouve(S,id);fait=false},
      function(S,e){if(e>=.5&&!fait){fait=true;l.forEach(function(x){x.innerHTML=balises(html);x.classList.add("tv-x-col","tv-c-"+(COUL[c]?c:"bleu"))})}
        l.forEach(function(x){x.style.opacity=e<.5?1-2*e:2*e-1})},
      function(){l.forEach(function(x){if(!fait){x.innerHTML=balises(html);x.classList.add("tv-x-col","tv-c-"+(COUL[c]?c:"bleu"))}x.style.opacity=""});fait=true})},
    montre:function(id){var l;return effet(.4,function(S){l=trouve(S,id);l.forEach(function(x){x.style.visibility="visible";x.style.opacity=0})},
      function(S,e){l.forEach(function(x){x.style.opacity=e})},function(){l.forEach(function(x){x.style.visibility="visible";x.style.opacity=""})})},
    fleche:function(de,vers,txt,o){o=o||{};var p,tete,lab;return effet(.8,function(S){
        var a=trouve(S,de)[0],b=trouve(S,vers)[0];if(!a||!b)return;
        var R=S.cont.getBoundingClientRect(),ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect(),sx=0,sy=0;   // repère : le bloc du contenu (il peut se déplacer, la flèche le suit)
        var bas=!!o.dessous,x1=ra.left+ra.width/2-R.left+sx,x2=rb.left+rb.width/2-R.left+sx;
        var y1=(bas?ra.bottom:ra.top)-R.top+sy,y2=(bas?rb.bottom:rb.top)-R.top+sy,h=Math.max(18,Math.min(46,Math.abs(x2-x1)*.35))*(bas?1:-1);
        var cy=Math.min(y1,y2)+h;if(bas)cy=Math.max(y1,y2)+h;
        var svg=S.calque();var ns="http://www.w3.org/2000/svg";
        p=doc.createElementNS(ns,"path");p.setAttribute("d","M"+x1+" "+y1+" Q"+(x1+x2)/2+" "+cy+" "+x2+" "+y2);p.setAttribute("class","tv-fl tv-c-"+(COUL[o.couleur]?o.couleur:"orange"));
        p.setAttribute("pathLength","1");svg.appendChild(p);
        var ang=Math.atan2(y2-cy,x2-(x1+x2)/2),L=9;
        tete=doc.createElementNS(ns,"path");tete.setAttribute("d","M"+x2+" "+y2+" L"+(x2-L*Math.cos(ang-.45))+" "+(y2-L*Math.sin(ang-.45))+" M"+x2+" "+y2+" L"+(x2-L*Math.cos(ang+.45))+" "+(y2-L*Math.sin(ang+.45)));
        tete.setAttribute("class","tv-fl tv-c-"+(COUL[o.couleur]?o.couleur:"orange"));svg.appendChild(tete);
        if(txt){lab=doc.createElementNS(ns,"text");lab.setAttribute("x",(x1+x2)/2);lab.setAttribute("y",(y1+cy)/2+(bas?14:-2));lab.setAttribute("class","tv-fl-txt");lab.textContent=texteDe(txt);svg.appendChild(lab)}
      },function(S,e){if(!p)return;p.style.strokeDashoffset=1-e;tete.style.opacity=e>.85?1:0;if(lab)lab.style.opacity=e},
      function(){if(!p)return;p.style.strokeDashoffset=0;tete.style.opacity=1;if(lab)lab.style.opacity=1})},
    // opération posée en colonnes (+, −, ×) : nombres positifs ; le résultat s'écrit de droite à gauche
    pose:function(op,nombres,o){o=o||{};var cases;return effet(o.d||Math.max(1.2,.25*String(nombres[0]).length+1),function(S){
        var res=op==="+"?nombres.reduce(function(a,b){return a+b}):op==="−"||op==="-"?nombres[0]-nombres[1]:nombres.reduce(function(a,b){return a*b});
        res=Math.round(res*1e9)/1e9;
        var tous=nombres.concat([res]),dec=Math.max.apply(null,tous.map(function(x){var s=String(x).split(".");return s[1]?s[1].length:0}));
        if(op==="×")dec=0;   // (le produit garde ses propres décimales)
        var txt=function(x){var s=op==="×"?String(x):(+x).toFixed(dec);return s.replace(".",",")};
        var lignes=nombres.map(txt),r=txt(res),w=Math.max.apply(null,lignes.concat([r]).map(function(s){return s.length}))+1;
        var g=doc.createElement("div");g.className="tv-ligne tv-pose";g.style.setProperty("--n",w);
        var ligneHTML=function(s,signe,cls){var c=[],pad=w-s.length;for(var i=0;i<w;i++){var ch=i<pad?(i===0&&signe?signe:""):s.charAt(i-pad);c.push('<span class="'+(cls||"")+'">'+ch+'</span>')}return '<div class="tv-p-l">'+c.join("")+'</div>'};
        var h=lignes.map(function(s,i){return ligneHTML(s,i===lignes.length-1?(op==="-"?"−":op):"")}).join("")+'<div class="tv-p-trait"></div>'+ligneHTML(r,"","tv-p-r");
        g.innerHTML=h;S.ajoute(g);
        cases=[].slice.call(g.querySelectorAll(".tv-p-r")).filter(function(x){return x.textContent!==""}).reverse();
        cases.forEach(function(x){x.style.opacity=0});
      },function(S,e){var k=Math.floor(e*cases.length+.0001);cases.forEach(function(x,i){x.style.opacity=i<k?1:0})},
      function(){cases.forEach(function(x){x.style.opacity=""})})},
    attendre:function(s){return effet(s)},
    anime:function(fn,d){var svg;return effet(d||2,function(S){svg=S.fig.querySelector("svg")},function(S,e){if(svg)fn(svg,lisse(e))},function(){if(svg)fn(svg,1)})}
  };

  // ---------- préparer un tuto (étapes → actions minutées) ----------
  function dureeEcriture(html){return Math.max(.35,Math.min(1.6,texteDe(html).length*.035))}
  function preparer(o){
    var L=[];
    (o.etapes||[]).forEach(function(E){
      if(!E)return;
      var acts=[],t=.2;
      var lignes=E.lignes==null?[]:Array.isArray(E.lignes)?E.lignes:[E.lignes];
      lignes.forEach(function(x){var a=actLigne(x);a.t=t;t+=a.d+.15;acts.push(a)});
      var fait=E.fait==null?[]:Array.isArray(E.fait)?E.fait:[E.fait];
      fait.forEach(function(a){if(!a||typeof a.debut!=="function")return;a=Object.create(a);a.t=t;t+=a.d+.1;acts.push(a)});
      var lecture=1.2+texteDe(E.dit||"").length*.06;
      var duree=+E.duree>0?+E.duree:Math.max(2.5,Math.min(6.5,Math.max(lecture,t+.9)));
      if(E.anime&&typeof E.anime==="function"){var an=T.anime(E.anime,+E.dureeAnime>0?+E.dureeAnime:Math.max(.8,duree-.7));an.t=.2;acts.push(an);duree=Math.max(duree,an.d+.9)}
      L.push({E:E,acts:acts,duree:Math.max(duree,t+.3)});
    });
    return L;
  }
  function actLigne(html){
    var l,noeuds,longueurs,total;
    var entier=String(html).trim(),cls="";
    if(/^!![\s\S]*!!$/.test(entier)&&entier.slice(2,-2).indexOf("!!")<0)cls=" tv-l-pie";
    else if(/^\{\{[\s\S]*\}\}$/.test(entier)&&entier.slice(2,-2).indexOf("}}")<0)cls=" tv-l-rep";
    return {d:dureeEcriture(html),debut:function(S){
        l=doc.createElement("div");l.className="tv-ligne"+cls;l.innerHTML=balises(html);S.ajoute(l);
        noeuds=[];var w=doc.createTreeWalker(l,NodeFilter.SHOW_TEXT,null,false),n;while((n=w.nextNode()))noeuds.push([n,n.nodeValue]);
        total=noeuds.reduce(function(s,x){return s+x[1].length},0);noeuds.forEach(function(x){x[0].nodeValue=""});l.classList.add("tv-ecrit");
      },f:function(S,e){var k=Math.round(e*total);noeuds.forEach(function(x){var m=Math.min(k,x[1].length);x[0].nodeValue=x[1].slice(0,m);k-=m})},
      fin:function(S){noeuds.forEach(function(x){x[0].nodeValue=x[1]});l.classList.remove("tv-ecrit");l.classList.add("tv-vu")}};
  }

  // ---------- fabriquer le tuto d'un type ----------
  function norm(s){return String(s==null?"":s).replace(/<[^>]*>/g,"").replace(/\s+/g,"").replace(/−/g,"-").toLowerCase()}
  function fabriquer(type,eviter){
    var tu=type.tuto,o=null,err=null;
    for(var essai=0;essai<15;essai++){
      try{o=typeof tu==="function"?tu(H(),T):tu}catch(e){err=e;o=null;break}
      if(!o||!eviter||typeof tu!=="function")break;
      if(o.r!==undefined&&eviter.r!==undefined&&norm(o.r)===norm(eviter.r))continue;
      break;
    }
    if(err||!o||!Array.isArray(o.etapes)||!o.etapes.length)return {erreur:err?String(err.message||err):"tuto vide",titre:(o&&o.titre)||type.nom};
    return {titre:o.titre||type.nom,etapes:preparer(o),brut:o};
  }

  // ---------- LE LECTEUR ----------
  var VIT=[1,1.5,.75],voixOn=false;
  try{voixOn=localStorage.getItem("tuto-voix")==="1"}catch(e){}
  var SY=window.speechSynthesis&&window.SpeechSynthesisUtterance?window.speechSynthesis:null;
  var ouvertActuel=null;
  function ouvrir(type,opt){
    opt=opt||{};
    if(!type||!type.tuto)return;
    if(typeof type.tuto==="string"){if(window.TUTO&&TUTO.existe(type.tuto))TUTO.ouvrir(type.tuto);return}
    if(ouvertActuel)ouvertActuel.fermer();
    var retour=opt.retour||doc.activeElement;
    var V=fabriquer(type,opt.eviter);
    var fond=doc.createElement("div");fond.className="tv-fond";
    fond.innerHTML='<div class="tv" role="dialog" aria-modal="true" aria-labelledby="tv-titre">'+
      '<div class="tv-tete"><span class="tv-titre" id="tv-titre">▶ '+esc(V.titre)+'</span><button type="button" class="tv-b tv-x" aria-label="Fermer le tuto">Fermer</button></div>'+
      '<div class="tv-ecran"><div class="tv-tab"><div class="tv-contenu"><div class="tv-fig"></div><div class="tv-lignes"></div></div></div></div>'+
      '<div class="tv-st" aria-live="polite"></div>'+
      '<div class="tv-barre" role="slider" tabindex="0" aria-label="Avancement du tuto" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="tv-barre-fond"><i></i></div></div>'+
      '<div class="tv-cmd">'+
        '<button type="button" class="tv-b tv-prec" aria-label="Étape précédente" title="Étape précédente">◀</button>'+
        '<button type="button" class="tv-b tv-lec" aria-label="Pause" title="Pause (espace)">⏸</button>'+
        '<button type="button" class="tv-b tv-suiv" aria-label="Étape suivante" title="Étape suivante">▶</button>'+
        '<button type="button" class="tv-b tv-rev" aria-label="Revoir depuis le début" title="Revoir">⟲</button>'+
        '<button type="button" class="tv-b tv-vit" aria-label="Vitesse : 1 fois" title="Vitesse">1×</button>'+
        (SY?'<button type="button" class="tv-b tv-voix" aria-pressed="false" aria-label="Voix" title="Lire les sous-titres à voix haute">🔇</button>':'')+
        (typeof type.tuto==="function"?'<button type="button" class="tv-b tv-autre" aria-label="Autre exemple" title="Autre exemple">🎲</button>':'')+
      '</div></div>';
    var boite=fond.firstChild,q=function(s){return boite.querySelector(s)};
    var tab=q(".tv-tab"),cont=q(".tv-contenu"),fig=q(".tv-fig"),zl=q(".tv-lignes"),st=q(".tv-st"),barre=q(".tv-barre"),jauge=q(".tv-barre-fond i");
    var bLec=q(".tv-lec"),bVit=q(".tv-vit"),bVoix=q(".tv-voix"),bRev=q(".tv-rev");
    var calqueSvg=null;
    var S={tab:tab,cont:cont,fig:fig,
      ajoute:function(n){zl.appendChild(n);tab.scrollTop=tab.scrollHeight},
      calque:function(){if(!calqueSvg){calqueSvg=doc.createElementNS("http://www.w3.org/2000/svg","svg");calqueSvg.setAttribute("class","tv-calque")}
        calqueSvg.setAttribute("width",cont.offsetWidth);calqueSvg.setAttribute("height",cont.offsetHeight);if(!calqueSvg.parentNode)cont.appendChild(calqueSvg);return calqueSvg}};
    var L=V.etapes||[],i=0,t=0,pause=false,fini=false,vi=0,raf=null,dernier=null,ouvert=true,commence=[],acheve=[],parle=false,debutParole=0,parleDemarre=false;
    var total=L.reduce(function(s,x){return s+x.duree},0),debuts=[];
    L.reduce(function(s,x,j){debuts[j]=s;return s+x.duree},0);
    // repères des étapes sur la barre
    debuts.forEach(function(d,j){if(!j)return;var m=doc.createElement("b");m.style.left=(d/total*100)+"%";q(".tv-barre-fond").appendChild(m)});

    function vider(){fig.innerHTML="";zl.innerHTML="";if(calqueSvg&&calqueSvg.parentNode)calqueSvg.parentNode.removeChild(calqueSvg);calqueSvg=null}
    function poserFig(E){if(E.svg){fig.innerHTML=String(E.svg);var s=fig.querySelector("svg");if(s){s.setAttribute("class",(s.getAttribute("class")||"")+" tv-svg");s.removeAttribute("width");s.removeAttribute("height")}}}
    function appliquer(j){   // une étape, d'un coup (étapes déjà vues, ou mouvement réduit)
      var x=L[j];if(x.E.efface)vider();poserFig(x.E);
      x.acts.forEach(function(a){a.debut(S);a.fin(S)});
    }
    function parler(txt){
      if(!SY||!voixOn)return;
      try{
        SY.cancel();var u=new SpeechSynthesisUtterance(txt);u.lang="fr-FR";u.rate=Math.min(2,VIT[vi]);
        var v=(SY.getVoices()||[]).filter(function(v){return /^fr/i.test(v.lang)});if(v.length)u.voice=v[0];
        parle=true;parleDemarre=false;debutParole=Date.now();
        u.onstart=function(){parleDemarre=true};u.onend=u.onerror=function(){parle=false};
        SY.speak(u);
      }catch(e){parle=false}
    }
    function taire(){parle=false;if(SY)try{SY.cancel()}catch(e){}}
    function commencer(j){
      i=j;t=0;fini=false;commence=[];acheve=[];
      var x=L[j];
      st.innerHTML=balises(x.E.dit||"");st.classList.toggle("tv-st-fin",j===L.length-1);
      if(reduit()){appliquer(j);x.acts.forEach(function(a,k){commence[k]=acheve[k]=true})}
      else{if(x.E.efface)vider();poserFig(x.E)}
      parler(x.E.voix?String(x.E.voix):pourVoix(x.E.dit||""));
      maj();
    }
    function allerA(j){
      j=Math.max(0,Math.min(L.length-1,j));taire();vider();
      for(var k=0;k<j;k++)appliquer(k);
      commencer(j);
      if(!raf&&ouvert)raf=requestAnimationFrame(boucle);
    }
    function terminer(){fini=true;taire();bLec.textContent="⟲";bLec.setAttribute("aria-label","Revoir");bRev.classList.add("tv-encore");maj()}
    function avancer(dt){
      var x=L[i];t+=dt;
      x.acts.forEach(function(a,k){
        if(acheve[k])return;
        var e=(t-a.t)/(a.d||.001);if(e<0)return;
        if(!commence[k]){commence[k]=true;a.debut(S)}
        if(e>=1){a.f(S,1);a.fin(S);acheve[k]=true}else a.f(S,e);
      });
      if(t>=x.duree){
        // la voix n'a pas fini sa phrase : on l'attend (au plus 12 s ; 1,5 s si elle n'a jamais démarré)
        if(parle&&voixOn&&Date.now()-debutParole<(parleDemarre?12000:1500)){t=x.duree;return}
        x.acts.forEach(function(a,k){if(!commence[k])a.debut(S);if(!acheve[k]){a.f(S,1);a.fin(S)}commence[k]=acheve[k]=true});
        if(i+1<L.length)commencer(i+1);else terminer();
      }
    }
    function maj(){
      var p=fini?1:(debuts[i]+Math.min(t,L[i].duree))/total;
      jauge.style.width=(p*100).toFixed(1)+"%";barre.setAttribute("aria-valuenow",Math.round(p*100));
      barre.setAttribute("aria-valuetext","Étape "+(i+1)+" sur "+L.length);
      if(!fini){bLec.textContent=pause?"▶":"⏸";bLec.setAttribute("aria-label",pause?"Lecture":"Pause");bRev.classList.remove("tv-encore")}
    }
    function boucle(ts){
      raf=null;if(!ouvert)return;
      var dt=dernier===null?0:Math.min(.25,(ts-dernier)/1000);dernier=ts;
      if(!pause&&!fini){avancer(dt*VIT[vi]*(API.accelere||1));maj()}
      if(!fini)raf=requestAnimationFrame(boucle);else dernier=null;
    }
    function lecture(){
      if(fini){pause=false;allerA(0);return}
      pause=!pause;if(pause)taire();maj();
      if(!pause){dernier=null;if(!raf)raf=requestAnimationFrame(boucle)}
    }
    function fermer(){
      if(!ouvert)return;ouvert=false;taire();if(raf)cancelAnimationFrame(raf);
      doc.removeEventListener("keydown",touche,true);window.removeEventListener("resize",redim);
      if(fond.parentNode)fond.parentNode.removeChild(fond);doc.documentElement.classList.remove("tv-ouvert");
      ouvertActuel=null;if(opt.aLaFermeture)try{opt.aLaFermeture()}catch(e){}
      if(retour&&retour.focus&&doc.contains(retour))try{retour.focus({preventScroll:true})}catch(e){}
    }
    function touche(e){
      if(!ouvert)return;
      e.stopPropagation();               // le chapitre ne réagit pas aux touches pendant le tuto
      var k=e.key;
      if(k==="Escape"){e.preventDefault();fermer()}
      else if(k===" "&&!(e.target&&e.target.tagName==="BUTTON")){e.preventDefault();lecture()}
      else if(k==="ArrowRight"&&!V.erreur){e.preventDefault();if(fini)return;allerA(i+1>=L.length?i:i+1);if(i===L.length-1&&t===0){}}
      else if(k==="ArrowLeft"&&!V.erreur){e.preventDefault();allerA(fini?L.length-1:i-1)}
      else if(k==="Tab"){   // le focus reste dans la fenêtre
        var f=[].slice.call(boite.querySelectorAll("button,[tabindex]")).filter(function(b){return !b.disabled&&b.offsetParent!==null});
        if(!f.length)return;var a=f.indexOf(doc.activeElement);
        e.preventDefault();f[(a+(e.shiftKey?-1:1)+f.length)%f.length].focus();
      }
    }
    var largeur=innerWidth,tmr=null;
    function redim(){if(innerWidth===largeur)return;largeur=innerWidth;clearTimeout(tmr);tmr=setTimeout(function(){if(ouvert&&!V.erreur&&!fini)allerA(i)},200)}
    fond.addEventListener("click",function(e){e.stopPropagation();if(e.target===fond)fermer()});
    fond.addEventListener("pointerdown",function(e){e.stopPropagation()});
    q(".tv-x").addEventListener("click",fermer);
    API.dernier={fermer:fermer,etat:function(){return {etape:i,nb:L.length,fini:fini,pause:pause,vitesse:VIT[vi],duree:total,erreur:V.erreur||null}}};
    ouvertActuel=API.dernier;
    doc.addEventListener("keydown",touche,true);window.addEventListener("resize",redim);
    doc.body.appendChild(fond);doc.documentElement.classList.add("tv-ouvert");
    if(V.erreur){
      st.innerHTML="Ce tuto n’est pas disponible pour le moment. Regarde la correction des questions, ou demande à ton professeur.";
      [].forEach.call(q(".tv-cmd").querySelectorAll("button"),function(b){b.disabled=true});barre.style.visibility="hidden";
      if(window.console)console.warn("Tuto « "+V.titre+" » : "+V.erreur);
      q(".tv-x").focus({preventScroll:true});return;
    }
    q(".tv-prec").addEventListener("click",function(){allerA(fini?L.length-1:(t<.8&&i>0?i-1:i))});
    q(".tv-suiv").addEventListener("click",function(){if(fini)return;if(i+1<L.length)allerA(i+1);else{vider();for(var k=0;k<L.length;k++)appliquer(k);terminer()}});
    bRev.addEventListener("click",function(){pause=false;allerA(0)});
    bLec.addEventListener("click",lecture);
    bVit.addEventListener("click",function(){vi=(vi+1)%VIT.length;var v=String(VIT[vi]).replace(".",",");bVit.textContent=v+"×";bVit.setAttribute("aria-label","Vitesse : "+v+" fois");bVit.classList.toggle("tv-actif",vi!==0)});
    if(bVoix){
      var majVoix=function(){bVoix.textContent=voixOn?"🔊":"🔇";bVoix.setAttribute("aria-pressed",voixOn?"true":"false");bVoix.classList.toggle("tv-actif",voixOn)};majVoix();
      bVoix.addEventListener("click",function(){voixOn=!voixOn;try{localStorage.setItem("tuto-voix",voixOn?"1":"0")}catch(e){}majVoix();
        if(voixOn&&!pause&&!fini)parler(L[i].E.voix?String(L[i].E.voix):pourVoix(L[i].E.dit||""));else taire()});
    }
    var bAutre=q(".tv-autre");
    if(bAutre)bAutre.addEventListener("click",function(){var r=retour;fermer();ouvrir(type,{retour:r,aLaFermeture:opt.aLaFermeture})});
    function versPosition(cx){var R=barre.getBoundingClientRect(),p=Math.max(0,Math.min(1,(cx-R.left)/R.width))*total,j=0;
      while(j+1<L.length&&debuts[j+1]<=p+.01)j++;pause=false;allerA(j)}
    barre.addEventListener("click",function(e){versPosition(e.clientX)});
    q(".tv-lec").focus({preventScroll:true});
    allerA(0);
  }

  // ---------- validation (pour les tests) ----------
  function valider(type,n){
    var pb=[];n=n||20;
    if(!type||!type.tuto)return ["pas de tuto"];
    if(typeof type.tuto==="string")return window.TUTO&&TUTO.existe(type.tuto)?[]:["tuto de géométrie inconnu (ou tuto.js non chargé) : "+type.tuto];
    for(var k=0;k<n;k++){
      var o;AVERT.length=0;
      try{o=typeof type.tuto==="function"?type.tuto(H(),T):type.tuto}catch(e){pb.push("exception : "+e.message);break}
      if(!o||typeof o!=="object"){pb.push("tuto() ne renvoie pas un objet");break}
      if(!Array.isArray(o.etapes)||!o.etapes.length){pb.push("pas d'étapes");break}
      var E=o.etapes;
      if(E.length<3||E.length>8)pb.push(E.length+" étapes (3 à 8 attendues)");
      var tout=JSON.stringify(o,function(k,v){return typeof v==="function"?undefined:v});
      if(/undefined|NaN|Infinity|\[object/.test(tout))pb.push("texte suspect : "+tout.match(/.{0,40}(undefined|NaN|Infinity|\[object).{0,30}/)[0]);
      E.forEach(function(e,j){
        if(!e||typeof e!=="object"){pb.push("étape "+(j+1)+" vide");return}
        if(!e.dit)pb.push("étape "+(j+1)+" sans dit");
        else if(texteDe(e.dit).length>140)pb.push("étape "+(j+1)+" : dit trop long ("+texteDe(e.dit).length+" > 140)");
        [].concat(e.lignes||[],e.dit||[]).forEach(function(l){var s=String(l);
          [["[[","]]"],["{{","}}"]].forEach(function(b){if(s.split(b[0]).length!==s.split(b[1]).length)pb.push("étape "+(j+1)+" : balise "+b[0]+"…"+b[1]+" mal fermée")});
          ["~~","!!"].forEach(function(b){if((s.split(b).length-1)%2)pb.push("étape "+(j+1)+" : balise "+b+"…"+b+" mal fermée")})});
        if(e.svg&&!/^\s*<svg[\s>]/i.test(String(e.svg)))pb.push("étape "+(j+1)+" : svg ne commence pas par <svg");
      });
      var der=E[E.length-1];
      if(der&&!/\{\{/.test([].concat(der.lignes||[]).join(" ")+" "+(der.dit||"")))pb.push("la dernière étape n'a pas de réponse en {{…}}");
      var L=preparer(o),d=L.reduce(function(s,x){return s+x.duree},0);
      if(d<15)pb.push("trop court : "+d.toFixed(1)+" s (15 à 45 s)");
      if(d>45)pb.push("trop long : "+d.toFixed(1)+" s (15 à 45 s)");
      if(pb.length)break;
    }
    return pb.filter(function(x,i,l){return l.indexOf(x)===i});
  }
  function existe(type){return !!(type&&type.tuto&&(typeof type.tuto!=="string"||(window.TUTO&&TUTO.existe(type.tuto))))}
  function info(type){var V=fabriquer(type);return {titre:V.titre,erreur:V.erreur||null,nb:(V.etapes||[]).length,duree:(V.etapes||[]).reduce(function(s,x){return s+x.duree},0)}}

  // ---------- branchements dans le chapitre (appelés par flash.js) ----------
  // pendant une question : bouton « ▶ Tuto » dans la barre de la carte (type = null en test : pas de bouton)
  var qEnCours=null,tEnCours=null;
  function question(type,q){
    var stop=doc.getElementById("stop"),barreQ=stop&&stop.parentNode,b=doc.getElementById("tv-btn");
    if(!barreQ)return;
    if(!b){
      b=doc.createElement("button");b.type="button";b.id="tv-btn";b.className="tv-btn-q";b.innerHTML='▶ <span class="tv-lib">Tuto</span>';
      b.title="Voir un tuto (sur un autre exemple)";b.setAttribute("aria-label","Voir un tuto sur un autre exemple");
      b.addEventListener("click",function(e){e.stopPropagation();if(tEnCours)ouvrir(tEnCours,{eviter:qEnCours,retour:b})});
      barreQ.insertBefore(b,stop);
    }
    qEnCours=q;tEnCours=existe(type)?type:null;b.hidden=!tEnCours;
  }
  // après une erreur : lien dans la correction ; quandOuvert() : flash.js arrête le passage automatique
  function correction(fb,type,q,quandOuvert){
    if(!fb||!existe(type))return;
    var a=doc.createElement("button");a.type="button";a.className="tv-lien";a.textContent="▶ Revoir avec un tuto";
    a.addEventListener("click",function(e){e.stopPropagation();if(quandOuvert)quandOuvert();ouvrir(type,{eviter:q,retour:a})});
    fb.appendChild(a);
  }
  // sous une partie : bouton « ▶ Tutos » (la liste de ses tutos)
  function boutonsPartie(s){
    var vus=[],deja=s.tutos||[];
    var types=(s.types||[]).filter(function(t){
      if(!existe(t)||vus.indexOf(t)>=0)return false;
      if(typeof t.tuto==="string"&&deja.indexOf(t.tuto)>=0&&window.TUTO)return false;   // déjà montré par tuto.js
      vus.push(t);return true});
    if(!types.length)return null;
    var d=doc.createElement("div");d.className="tv-partie";
    var nomTuto=function(t){return typeof t.tuto==="string"?(window.TUTO&&TUTO.liste&&TUTO.liste[t.tuto])||t.nom:t.nom};
    if(types.length===1){
      var b1=doc.createElement("button");b1.type="button";b1.className="tv-pb";b1.textContent="▶ Tuto : "+nomTuto(types[0]);
      b1.addEventListener("click",function(e){e.stopPropagation();ouvrir(types[0],{retour:b1})});d.appendChild(b1);return d;
    }
    var b=doc.createElement("button");b.type="button";b.className="tv-pb";b.setAttribute("aria-expanded","false");b.textContent="▶ Tutos ("+types.length+")";
    var l=doc.createElement("div");l.className="tv-pliste";l.hidden=true;
    types.forEach(function(t){var x=doc.createElement("button");x.type="button";x.className="tv-pi";x.textContent="▶ "+nomTuto(t);
      x.addEventListener("click",function(e){e.stopPropagation();ouvrir(t,{retour:x})});l.appendChild(x)});
    b.addEventListener("click",function(e){e.stopPropagation();l.hidden=!l.hidden;b.setAttribute("aria-expanded",l.hidden?"false":"true")});
    d.appendChild(b);d.appendChild(l);return d;
  }

  var API=window.TUTO_VIDEO={T:T,ouvrir:ouvrir,existe:existe,valider:valider,info:info,question:question,correction:correction,
    boutonsPartie:boutonsPartie,balises:balises,avertissements:AVERT,accelere:1,dernier:null};
})();
