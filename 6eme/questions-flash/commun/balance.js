// ============================================================================
//  ÉQUATIONS SUR UNE BALANCE (questions flash 5e, 4e, 3e) — à charger après flash.js. Donne window.BALANCE.
//
//  Une balance à plateaux, en équilibre : des boîtes « x » (toutes de la même masse inconnue) et des poids « 1 ».
//  L'élève agit sur UN plateau à la fois (gros boutons « − 1 à gauche », « − x à droite »… ou en touchant un objet) :
//    il enlève un poids 1 ou une boîte x d'un seul plateau → la balance PENCHE (du côté le plus lourd, d'autant plus
//    que le déséquilibre est grand, borné) et un message demande de faire la même chose de l'autre côté. Tant que ce
//    n'est pas rééquilibré, les autres opérations sont bloquées (on peut continuer la même, ou « Annuler »).
//    Quand l'autre plateau a perdu autant, la balance revient à l'horizontale : l'étape est notée (− 2, − x…).
//    « Partager »  partager chaque plateau en n groupes égaux et n'en garder qu'un (diviser par n) : reste fait
//    des deux côtés à la fois (partager un seul plateau n'a pas de « même chose » simple à refaire en face).
//  L'équation écrite suit sous la balance : 3x + 2 = 11 ⇔ 3x = 9 ⇔ x = 3 (l'opération est notée sur chaque ⇔ ;
//  plusieurs « − 1 » de suite forment une seule étape, « − 2 »).
//  Une action impossible (plus de poids 1 sur ce plateau, 3 boîtes en 2 groupes…) est refusée et expliquée.
//  Quand une boîte x est seule sur un plateau, en face de poids 1 seulement, l'élève choisit la valeur de x.
//  Juste si la valeur est la bonne ; le nombre d'étapes est comparé au minimum (remarque si on pouvait faire plus court).
//
//  NOMBRES NÉGATIFS : des BALLONS (gonflés à l'hélium) accrochés aux plateaux. Un ballon tire vers le haut : il compte
//  pour −1 (il allège son plateau, la balance penche en conséquence). Un poids 1 et un ballon s'annulent :
//  1 + (−1) = 0 (le ballon éclate). Ainsi x − 3 = 5 : une boîte x et 3 ballons à gauche, 5 poids à droite.
//  Dans ces équations (option negatifs), chaque plateau a aussi « + 1 » (un poids qui fait éclater un ballon, ou un
//  poids de plus ; toucher un ballon fait pareil), et « − 1 » enlève un poids ou, s'il n'y en a pas, accroche un ballon
//  (enlever 1 = ajouter −1). Un plateau a des poids OU des ballons (jamais les deux) : u < 0 = −u ballons.
//
//  BALANCE.tache({ gauche:{x:3,u:2}, droite:{x:0,u:11} })  → fonction widget(zone, termine, H) pour une question
//  BALANCE.question(a,b,c,d)  → question toute faite pour a x + b = c x + d (a, c ≥ 0 ; b, d entiers relatifs ;
//                               avec un b ou un d négatif, ou une solution négative, la balance a des ballons)
//  BALANCE.icone()            → petite balance pour le bouton de la partie
// ============================================================================
(function(){
  if(!window.FLASH)return;

  // ---------- styles ----------
  var st=document.createElement("style");
  st.textContent=
    ".bl{touch-action:manipulation;user-select:none;-webkit-user-select:none}"+
    ".bl-aide{margin:0 0 .3rem;color:var(--muted);font-size:.9rem;line-height:1.3}"+
    ".bl-svg{display:block;width:calc(100% + 1.2rem);max-width:26rem;height:auto;margin:0 -.6rem .2rem}"+
    ".bl-fleau{fill:#cbd5ff}.bl-pied{fill:#56619a}.bl-plateau{fill:#9aa6d4}.bl-tige{fill:#9aa6d4}"+
    ".bl-boite rect{fill:#818cf8;stroke:#c7d2fe;stroke-width:1.5}.bl-boite text{fill:#0b1020;font-weight:900;font-size:22px;font-style:italic}"+
    ".bl-poids circle{fill:#fbbf24;stroke:#fde68a;stroke-width:1.2}.bl-poids text{fill:#0b1020;font-weight:900;font-size:16px}"+
    ".bl-svg text{text-anchor:middle;font-family:var(--police)}"+
    ".bl-svg g.bl-o{transform-box:fill-box;transform-origin:center}"+
    ".bl-svg .bl-part{animation:bl-envol .42s ease-in forwards}"+
    ".bl-svg .bl-reste{animation:bl-brille .5s ease-out}"+
    "@keyframes bl-envol{to{opacity:0;transform:translateY(-26px) scale(.6)}}"+
    "@keyframes bl-brille{0%{filter:brightness(1.6)}100%{filter:none}}"+
    ".bl-eqs{display:flex;flex-wrap:wrap;align-items:flex-end;gap:.1rem .35rem;margin:.1rem 0 .5rem;font-size:clamp(1.05rem,4.8vw,1.35rem);font-weight:600;line-height:1.2}"+
    ".bl-pas{display:inline-flex;align-items:flex-end;gap:.35rem;white-space:nowrap}.bl-eq{white-space:nowrap;color:var(--muted)}.bl-eq.bl-act{color:var(--ink);font-size:1.18em}"+
    ".bl-op{display:inline-flex;flex-direction:column;align-items:center;color:var(--muted);white-space:nowrap}"+
    ".bl-op small{font-size:.62em;font-weight:700;color:#fbbf24;line-height:1}"+
    ".bl-boutons{display:grid;grid-template-columns:1fr 1fr;gap:.45rem}"+
    ".bl-boutons button{min-height:3.5rem;padding:.3rem .4rem;border-radius:14px;background:var(--paper);color:var(--ink);border-color:var(--line);"+
      "box-shadow:0 2px 0 var(--line);display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1}"+
    ".bl-boutons button b{font-size:1.35rem}.bl-boutons button small{font-size:.78rem;color:var(--muted);font-weight:600}"+
    ".bl-boutons button:active{transform:translateY(1px);box-shadow:none}"+
    ".bl-boutons button.bl-sec{border-style:dashed}"+
    ".bl-boutons.bl-groupes{grid-template-columns:repeat(5,1fr)}.bl-boutons.bl-groupes button{min-height:3.2rem}"+
    ".bl-boutons.bl-groupes p{grid-column:1/-1;margin:0;color:var(--muted);font-size:.92rem}"+
    ".bl-boutons.bl-groupes .bl-annuler{grid-column:1/-1;min-height:2.6rem}"+
    ".bl-pied-txt{display:flex;justify-content:space-between;gap:.5rem;margin-top:.35rem;color:var(--muted);font-size:.85rem}"+
    ".bl-msg{border-radius:12px;font-size:.95rem;line-height:1.35}"+
    ".bl-msg.ko{background:var(--ko-bg);color:var(--ko);padding:.55rem .8rem;margin:0 0 .5rem}"+
    ".bl-msg.ok{background:var(--ok-bg);color:var(--ok);padding:.55rem .8rem;margin:0 0 .5rem}"+
    ".bl-choix{grid-template-columns:repeat(4,1fr)}.bl-choix button{min-height:3.6rem;font-size:1.5rem}"+
    // inclinaison (balance déséquilibrée) : transitions CSS sur le fléau et les deux plateaux
    ".bl-svg .bl-barre{transform-origin:180px 170px}"+                  // le pivot (PX, PY)
    ".bl-svg .bl-barre,.bl-svg .bl-cote-g,.bl-svg .bl-cote-d{transition:transform .6s cubic-bezier(.3,1.4,.5,1)}"+
    ".bl-svg .bl-o{cursor:pointer}"+
    ".bl-boutons button.bl-bloque{opacity:.45}"+
    ".bl-boutons button.bl-annuler-op{grid-column:1/-1;border-style:dashed;border-color:var(--ko);color:var(--ko)}"+
    ".bl-eq.bl-neq{color:var(--ko);font-size:1.18em}"+
    ".bl-msg.bl-penche{background:var(--ko-bg);color:var(--ko);padding:.55rem .8rem;margin:0 0 .5rem;font-weight:600}"+
    ".bl-ballon ellipse{fill:#f87171;stroke:#fecaca;stroke-width:1.2}.bl-ballon path{fill:#f87171}.bl-ballon text{fill:#fff;font-weight:900;font-size:13px}"+
    ".bl-fil{fill:none;stroke:#cbd5ff;stroke-width:1.1;opacity:.75}.bl-svg .bl-fil-off{opacity:0;transition:opacity .2s}.bl-svg .bl-fil-in{animation:bl-fil-in .45s ease-in}"+
    "@keyframes bl-fil-in{from{opacity:0}}"+
    ".bl-zero{fill:#4ade80;font-weight:900;font-size:13px;opacity:0}"+
    ".bl-svg .bl-arrive{animation:bl-arrive .45s ease-out}.bl-svg .bl-tombe{animation:bl-tombe .4s ease-in}"+
    ".bl-svg .bl-eclate{animation:bl-eclate .3s ease-out .3s forwards}.bl-svg .bl-annule{animation:bl-annule .6s ease-in forwards}"+
    ".bl-svg .bl-zero{animation:bl-zero .65s ease-out forwards}"+
    "@keyframes bl-arrive{from{opacity:0;transform:translateY(24px) scale(.5)}}"+
    "@keyframes bl-tombe{from{opacity:0;transform:translateY(-28px)}}"+
    "@keyframes bl-eclate{to{opacity:0;transform:scale(1.5)}}"+
    "@keyframes bl-annule{0%{opacity:0;transform:translateY(-26px)}45%{opacity:1;transform:none}70%{opacity:1}100%{opacity:0;transform:scale(.5)}}"+
    "@keyframes bl-zero{30%{opacity:1}80%{opacity:1}100%{opacity:0;transform:translateY(-8px)}}"+
    ".bl-aide svg{vertical-align:-.35em}"+
    ".bl-boutons .bl-large{grid-column:1/-1;min-height:2.9rem;flex-direction:row;gap:.4rem}"+
    ".bl-boutons.bl-neg button{min-height:3rem}.bl-note{display:block;margin-bottom:.25rem;color:var(--ok)}"+
    "@media (prefers-reduced-motion:reduce){.bl-svg .bl-part,.bl-svg .bl-reste,.bl-svg .bl-arrive,.bl-svg .bl-tombe,.bl-svg .bl-eclate,.bl-svg .bl-annule,.bl-svg .bl-zero,.bl-svg .bl-fil-in{animation-duration:.01s;animation-delay:0s}"+
      ".bl-svg .bl-barre,.bl-svg .bl-cote-g,.bl-svg .bl-cote-d{transition:none}}";
  document.head.appendChild(st);

  // ---------- écriture ----------
  function fmt(n){return n<0?"−"+(-n):String(n)}
  function terme(x,u){                         // 3x + 2 ; 3x − 2 ; x ; 7 ; −4 ; 0
    if(!x)return fmt(u);
    return (x===1?"":x)+"x"+(u>0?" + "+u:u<0?" − "+(-u):"");
  }
  function equation(e){return terme(e.g.x,e.g.u)+" = "+terme(e.d.x,e.d.u)}
  function copie(e){return {g:{x:e.g.x,u:e.g.u},d:{x:e.d.x,u:e.d.u}}}
  function pluriel(n,mot){return n+" "+mot+(n>1&&!/s$/.test(mot)?"s":"")}
  function nomOp(op){return op.t==="u"?"− "+op.n:op.t==="p"?"+ "+op.n:op.t==="x"?"− "+(op.n===1?"":op.n)+"x":"÷ "+op.n}
  function isole(e){                           // x seul d'un côté, que des poids 1 de l'autre → valeur de x, sinon null
    if(e.g.x===1&&e.g.u===0&&e.d.x===0)return e.d.u;
    if(e.d.x===1&&e.d.u===0&&e.g.x===0)return e.g.u;
    return null;
  }
  // nombre minimal d'étapes : enlever les x du côté qui en a le moins, puis les poids 1 du côté des x, puis partager
  function minimum(e){
    var k=Math.min(e.g.x,e.d.x),cX=e.g.x>e.d.x?e.g:e.d;
    return (k>0?1:0)+(cX.u!==0?1:0)+(Math.abs(e.g.x-e.d.x)>1?1:0);
  }
  // la résolution « modèle », pour la correction
  function modele(e0){
    var e=copie(e0),l=[],k=Math.min(e.g.x,e.d.x);
    if(k>0){e.g.x-=k;e.d.x-=k;l.push("on enlève "+(k===1?"":k)+"x des deux côtés : "+equation(e))}
    var cX=e.g.x?e.g:e.d,cA=e.g.x?e.d:e.g;
    if(cX.u!==0){var u=cX.u;cX.u=0;cA.u-=u;l.push("on "+(u>0?"enlève "+u:"ajoute "+(-u))+" des deux côtés : "+equation(e))}
    if(cX.x>1){var a=cX.x;cX.x=1;cA.u/=a;l.push("on partage en "+a+" : "+equation(e))}
    return l;
  }

  // ---------- dessin ----------
  var W=360,H=212,PX=180,PY=170,DX=88,PAN=150,FOND=150,BOITE=34,GB=4,POIDS=26,GP=3,X0=12,X1=348;
  // positions des objets d'un plateau (centre du plateau en cx, fond du plateau à y = FOND) : boîtes en bas, poids au-dessus
  var BALLON=12,FIL=16;                        // ballon : demi-largeur 12 (hauteur 28), fil de 16 au-dessus de la pile
  function places(cx,x,u){
    var res={x:[],u:[],b:[]},y=FOND-2;
    function rangs(n,taille,gap,parRang,cle){
      for(var i=0;i<n;i+=parRang){
        var k=Math.min(parRang,n-i),larg=k*taille+(k-1)*gap,x0=cx-larg/2;
        for(var j=0;j<k;j++)res[cle].push([x0+j*(taille+gap)+taille/2,y-taille/2]);
        y-=taille+gap;
      }
    }
    rangs(x,BOITE,GB,4,"x");rangs(u,POIDS,GP,5,"u");
    if(u<0){y-=FIL;rangs(-u,2*BALLON,4,5,"b")}  // ballons (u < 0) : au-dessus de la pile, retenus par un fil
    return res;
  }
  function objet(t,p,cls){
    var a=p[0].toFixed(1),b=p[1].toFixed(1);
    if(t==="x")return '<g class="bl-o bl-boite'+cls+'"><rect x="'+(p[0]-BOITE/2).toFixed(1)+'" y="'+(p[1]-BOITE/2).toFixed(1)+'" width="'+BOITE+'" height="'+BOITE+'" rx="5"/>'+
      '<text x="'+a+'" y="'+(p[1]+7.5).toFixed(1)+'">x</text></g>';
    if(t==="b")return '<g class="bl-o bl-ballon'+cls+'"><ellipse cx="'+a+'" cy="'+b+'" rx="'+BALLON+'" ry="14"/>'+
      '<path d="M'+a+' '+(p[1]+13).toFixed(1)+' l-3 4 h6 Z"/><text x="'+a+'" y="'+(p[1]+4.5).toFixed(1)+'">−1</text></g>';
    return '<g class="bl-o bl-poids'+cls+'"><circle cx="'+a+'" cy="'+b+'" r="'+(POIDS/2)+'"/><text x="'+a+'" y="'+(p[1]+5.6).toFixed(1)+'">1</text></g>';
  }
  // marques : { g:{x:{i:"classe"}, u:{…}}, d:{…} } pour animer certains objets (départ, reste)
  function plateau(cote,e,marques){
    var cx=PX+(cote==="g"?-DX:DX),s=e[cote],pl=places(cx,s.x,s.u),m=(marques&&marques[cote])||{x:{},u:{}},h="";
    pl.b.forEach(function(p,i){                // fils des ballons (derrière les boîtes), attachés au plateau
      var k=m.b&&m.b[i],cf=k==="bl-arrive"?" bl-fil-in":k&&k!=="bl-reste"?" bl-fil-off":"";   // le fil suit son ballon
      h+='<path class="bl-fil'+cf+'" d="M'+p[0].toFixed(1)+' '+(p[1]+17).toFixed(1)+' Q'+(p[0]+4).toFixed(1)+' '+((p[1]+FOND)/2).toFixed(1)+' '+(cx+(p[0]-cx)*.6).toFixed(1)+' '+(FOND-4)+'"/>';
    });
    h+='<rect class="bl-tige" x="'+(cx-3)+'" y="'+FOND+'" width="6" height="'+(PY-FOND)+'"/>';
    h+='<path class="bl-plateau" d="M'+(cx-PAN/2)+' '+(FOND-4)+' H'+(cx+PAN/2)+' l-10 8 H'+(cx-PAN/2+10)+' Z"/>';
    pl.x.forEach(function(p,i){h+=objet("x",p,m.x[i]?" "+m.x[i]:"")});
    pl.u.forEach(function(p,i){h+=objet("u",p,m.u[i]?" "+m.u[i]:"")});
    pl.b.forEach(function(p,i){h+=objet("b",p,m.b&&m.b[i]?" "+m.b[i]:"")});
    if(m.paire!=null&&pl.b[m.paire]){          // un poids 1 vient sur le ballon : 1 + (−1) = 0, les deux disparaissent
      var q=pl.b[m.paire];
      h+=objet("u",[q[0],q[1]+6],' bl-annule')+'<text class="bl-zero" x="'+q[0].toFixed(1)+'" y="'+(q[1]-18).toFixed(1)+'">1 + (−1) = 0</text>';
    }
    return h;
  }
  // haut de la pile la plus haute (pour recadrer le dessin : pas de grand vide au-dessus des plateaux)
  function hautPile(e){
    return Math.min.apply(null,["g","d"].map(function(c){
      var pl=places(0,e[c].x,e[c].u),l=pl.x.map(function(p){return p[1]-BOITE/2}).concat(pl.u.map(function(p){return p[1]-POIDS/2}),pl.b.map(function(p){return p[1]-14}));
      return l.length?Math.min.apply(null,l):FOND;
    }));
  }
  function svgBalance(e,marques,label,haut){
    var y0=Math.floor(haut-24);   // 24 : de quoi pencher (± 14) sans sortir du cadre
    return '<svg class="bl-svg" viewBox="'+X0+' '+y0+' '+(X1-X0)+' '+(H-y0)+'" role="img" aria-label="'+label+'">'+
      '<path class="bl-pied" d="M'+PX+' '+(PY+2)+' L'+(PX-30)+' '+(H-6)+' H'+(PX+30)+' Z"/><rect class="bl-pied" x="'+(PX-50)+'" y="'+(H-8)+'" width="100" height="7" rx="3"/>'+
      '<g class="bl-incl">'+
        '<g class="bl-cote-g">'+plateau("g",e,marques)+'</g><g class="bl-cote-d">'+plateau("d",e,marques)+'</g>'+
        '<g class="bl-barre"><rect class="bl-fleau" x="'+(PX-DX-14)+'" y="'+(PY-4)+'" width="'+(2*DX+28)+'" height="8" rx="4"/><circle class="bl-pied" cx="'+PX+'" cy="'+PY+'" r="6"/></g>'+
      '</g></svg>';
  }
  // incline la balance de « deg » degrés (positif : le plateau droit descend) ; style CSS → transition douce
  // (sans transition si « net » : juste après un redessin, pour repartir de l'angle courant)
  function incliner(svg,deg,net){
    var r=deg*Math.PI/180,dy=DX*Math.sin(r),l=[".bl-barre",".bl-cote-g",".bl-cote-d"].map(function(c){return svg.querySelector(c)});
    if(net)l.forEach(function(el){el.style.transition="none"});
    l[0].style.transform="rotate("+deg.toFixed(2)+"deg)";
    l[1].style.transform="translateY("+(-dy).toFixed(2)+"px)";
    l[2].style.transform="translateY("+dy.toFixed(2)+"px)";
    if(net){svg.getBoundingClientRect();l.forEach(function(el){el.style.transition=""})}
  }
  // angle pour une différence de masse (droite − gauche), proportionnel mais borné à ± 12°
  function angle(diff){
    if(!diff)return 0;
    return (diff>0?1:-1)*Math.min(12,4+2*Math.abs(diff));
  }

  // états par lesquels passent les deux résolutions habituelles (les x d'abord, ou les 1 d'abord) : pour réserver
  // la place des ballons à venir et pour vérifier qu'une équation tirée reste lisible (pas trop d'objets)
  function etatsChemins(e0){
    var l=[copie(e0)],cX=e0.g.x>e0.d.x?"g":"d",cA=cX==="g"?"d":"g";
    [0,1].forEach(function(ordre){
      var e=copie(e0),k=Math.min(e.g.x,e.d.x);
      function X(){e.g.x-=k;e.d.x-=k;l.push(copie(e))}
      function U(){var u=e[cX].u;e[cX].u=0;e[cA].u-=u;l.push(copie(e))}
      if(ordre){X();U()}else{U();X()}
    });
    return l;
  }
  function encombrement(e){return Math.max(e.g.x+Math.abs(e.g.u),e.d.x+Math.abs(e.d.u))}
  var MAXJEU=16;                                // au-delà, « + 1 » / « − 1 » refusent d'ajouter des objets (chemin qui s'égare)
  var MINI_BALLON='<svg viewBox="0 0 20 30" width="16" height="24" aria-hidden="true"><ellipse cx="10" cy="11" rx="8" ry="10" fill="#f87171"/>'+
    '<path d="M10 21 l-2.5 3 h5 Z" fill="#f87171"/><path d="M10 24 q2 3 0 6" stroke="#cbd5ff" fill="none"/></svg>';

  // ---------- la tâche ----------
  function tache(o){
    var depart={g:{x:o.gauche.x||0,u:o.gauche.u||0},d:{x:o.droite.x||0,u:o.droite.u||0}};
    var mini=minimum(depart),haut=hautPile(depart),neg=!!o.negatifs;
    if(neg)haut=Math.min.apply(null,etatsChemins(depart).map(hautPile));   // la place des ballons qui viendront
    return function(zone,termine,Hf){
      Hf=Hf||FLASH.outils;
      // attente : action faite d'un seul côté, pas encore refaite en face → {t:"u"|"p"|"x", cote:"g"|"d", n:fois de ce côté,
      //   m:fois en face, av:état avant} ; null si la balance est en équilibre (t : "u" − 1, "p" + 1, "x" − x)
      var e,hist,occupe,attente,inclin=0,debut=Date.now(),fini=false,vuPaire,vuBallon;
      var sol=(depart.d.u-depart.g.u)/(depart.g.x-depart.d.x);      // masse d'une boîte x (pour l'angle)
      zone.className="widget bl";
      zone.innerHTML=(neg?'<p class="bl-aide">'+MINI_BALLON+' Un <b>ballon</b> tire son plateau vers le haut : il compte pour <b>−1</b>. '+
        'Agis sur <b>un</b> plateau, puis fais la même chose sur l’autre, jusqu’à avoir <b>une boîte x seule</b>.</p>':
        '<p class="bl-aide">Enlève des objets d’<b>un</b> plateau (boutons, ou touche un objet), puis fais la même chose sur l’autre, '+
        'jusqu’à avoir <b>une boîte x seule</b> sur un plateau.</p>')+
        '<div class="bl-dessin"></div><div class="bl-eqs" aria-live="polite"></div><div class="bl-msg" aria-live="polite"></div><div class="bl-zone"></div>'+
        '<div class="bl-pied-txt"><span class="bl-compte"></span></div>';
      var zD=zone.querySelector(".bl-dessin"),zE=zone.querySelector(".bl-eqs"),zM=zone.querySelector(".bl-msg"),zB=zone.querySelector(".bl-zone");
      var COTE={g:"à gauche",d:"à droite"},NOM={u:["poids 1","poids 1"],x:["boîte x","boîtes x"]};
      var VERBE={u:"enlevé",x:"enlevé",p:"ajouté"},INF={u:"enlever",x:"enlever",p:"ajouter"};
      function quoi(t,n){return neg&&t!=="x"?String(n):n+" "+NOM[t][n>1?1:0]}   // avec des ballons : « 1 », pas « poids 1 »
      // l'action t est-elle possible sur le plateau c ? (avec des ballons, ± 1 l'est toujours)
      function possible(t,c){return t==="x"||(t==="u"&&!neg)?e[c][t]>0:true}
      function autre(c){return c==="g"?"d":"g"}

      function etapes(){return hist.length-1}
      function masse(c){return e[c].x*sol+e[c].u}
      function dessiner(marques){
        if(neg)haut=Math.min(haut,hautPile(e));   // chemin inattendu : le dessin s'agrandit plutôt que de couper des ballons
        zD.innerHTML=svgBalance(e,marques,(attente?"Balance déséquilibrée : ":"Balance en équilibre : ")+equation(e),haut);
        incliner(zD.querySelector("svg"),inclin,true);               // repart de l'angle courant, sans à-coup
      }
      // la balance prend l'inclinaison de l'état actuel (transition CSS)
      function reincliner(){inclin=angle(masse("d")-masse("g"));incliner(zD.querySelector("svg"),inclin)}
      function ecrire(){
        zE.innerHTML=hist.map(function(h,i){
          return '<span class="bl-pas">'+(h.op?'<span class="bl-op"><small>'+nomOp(h.op)+'</small>⇔</span>':'')+
            '<span class="bl-eq'+(i===hist.length-1&&!attente?' bl-act':'')+'">'+equation(h.e)+'</span></span>';
        }).join("")+(attente?'<span class="bl-pas"><span class="bl-eq bl-neq">'+equation(e).replace(" = "," ≠ ")+'</span></span>':'');
        zone.querySelector(".bl-compte").textContent="Étapes : "+etapes();
      }
      function message(txt,cls){zM.innerHTML=txt||"";zM.className="bl-msg"+(txt?" "+(cls||"ko"):"")}
      function bouton(html,cls,f){
        var b=document.createElement("button");b.type="button";b.innerHTML=html;if(cls)b.className=cls;
        b.addEventListener("click",function(ev){ev.stopPropagation();if(fini||occupe||Date.now()-debut<400)return;f(b)});
        return b;
      }
      // une colonne par plateau : gauche | droite
      function boutons(){
        zB.className="bl-boutons"+(neg?" bl-neg":"");zB.innerHTML="";
        (neg?[["u","− 1","moins1"],["p","+ 1","plus1"],["x","− x","moinsx"]]:[["u","− 1","moins1"],["x","− x","moinsx"]]).forEach(function(r){
          ["g","d"].forEach(function(c){
            var bloque=attente&&attente.t!==r[0];
            zB.appendChild(bouton('<b>'+r[1]+'</b><small>'+COTE[c]+'</small>',"bl-"+r[2]+"-"+c+(bloque?" bl-bloque":""),function(){enlever(r[0],c)}));
          });
        });
        zB.appendChild(bouton('<b>÷</b><small>partager en groupes</small>',"bl-partager"+(attente?" bl-bloque":""),function(){
          if(attente){rappel(true);return}groupes()}));
        zB.appendChild(bouton('<b>↺</b><small>recommencer</small>',"bl-sec bl-recommencer",function(){init();message("On recommence depuis le début.","ok")}));
        if(attente)zB.appendChild(bouton('<b>↶ Annuler</b><small>'+(attente.t==="p"?"reprendre ce que j’ai ajouté ":neg&&attente.t==="u"?"défaire ce que j’ai fait ":"remettre ce que j’ai enlevé ")+COTE[attente.cote]+'</small>',"bl-annuler-op",annuler));
      }
      function groupes(){
        message("");
        zB.className="bl-boutons bl-groupes";zB.innerHTML="<p>Partager chaque plateau en combien de groupes égaux ?</p>";
        [2,3,4,5,6].forEach(function(n){zB.appendChild(bouton("<b>"+n+"</b>","bl-n"+n,function(){boutons();agir("d",n)}))});
        zB.appendChild(bouton("Annuler","bl-sec bl-annuler",boutons));
      }
      // toucher un objet sur un plateau = l'enlever de ce plateau (toucher un ballon : + 1, il éclate)
      zD.addEventListener("click",function(ev){
        var o=ev.target.closest&&ev.target.closest(".bl-o"),c=o&&o.closest(".bl-cote-g,.bl-cote-d");
        if(!o||!c||fini||occupe||Date.now()-debut<400||!zB.classList.contains("bl-boutons")||zB.classList.contains("bl-groupes"))return;
        if(o.classList.contains("bl-annule"))return;
        enlever(o.classList.contains("bl-boite")?"x":o.classList.contains("bl-ballon")?"p":"u",c.classList.contains("bl-cote-g")?"g":"d");
      });

      // message tant que la balance penche
      function rappel(bloque,note){
        var a=attente,reste=a.n-a.m,f=COTE[autre(a.cote)];
        message((note||"")+(bloque?"D’abord, rééquilibre la balance ! ":"La balance n’est plus en équilibre ! ")+
          "Tu as "+VERBE[a.t]+" "+quoi(a.t,a.n)+" "+COTE[a.cote]+" : fais la même chose de l’autre côté "+
          "(encore "+quoi(a.t,reste)+" à "+INF[a.t]+" "+f+"), ou annule.","bl-penche");
      }
      // agir sur UN plateau : t = "u" (− 1), "x" (− x) ou, avec des ballons, "p" (+ 1).
      // Avec des ballons, « − 1 » enlève un poids ou accroche un ballon ; « + 1 » fait éclater un ballon ou ajoute un poids.
      function enlever(t,c){
        var a=attente,s=e[c];
        if(a&&a.t!==t){rappel(true);return}
        if(!possible(t,c)){
          if(a&&c!==a.cote)message("Il n’y a plus de "+NOM[t][1]+" "+COTE[c]+" : impossible de rééquilibrer comme ça. Annule ce que tu as fait "+COTE[a.cote]+".");
          else message("Il n’y a pas de "+NOM[t][0]+" "+COTE[c]+".");
          return;
        }
        if(t!=="x"&&neg){                                  // pas d'entassement sans fin de ballons ou de poids
          var nu=s.u+(t==="p"?1:-1);
          if(s.x+Math.abs(nu)>MAXJEU&&Math.abs(nu)>Math.abs(s.u)){
            message("Il y a déjà beaucoup d’objets sur ce plateau : ce n’est sûrement pas le bon chemin. "+(a?"Annule, ou recommence (↺).":"Essaie autre chose, ou recommence (↺)."));
            return;
          }
        }
        var marques={g:{x:{},u:{},b:{}},d:{x:{},u:{},b:{}}},m=marques[c],av=copie(e),vu=copie(e),note="",paire=false;
        if(t==="x"){m.x[s.x-1]="bl-part";s.x--}
        else if(t==="u"&&s.u>0){m.u[s.u-1]="bl-part";s.u--}                  // un poids s'envole
        else if(t==="u"){vu[c].u=s.u-1;m.b[-s.u]="bl-arrive";s.u--;           // un ballon arrive (dessiné tout de suite)
          if(!vuBallon){vuBallon=true;note="Pas de poids 1 à enlever "+COTE[c]+" : on accroche un ballon, il enlève 1 (il compte pour −1)."}}
        else if(s.u<0){m.b[-s.u-1]="bl-eclate";m.paire=-s.u-1;s.u++;paire=true; // un poids vient annuler un ballon
          if(!vuPaire){vuPaire=true;note="Un poids 1 et un ballon s’annulent : 1 + (−1) = 0. Ajouter 1, c’est faire éclater un ballon !"}}
        else{vu[c].u=s.u+1;m.u[s.u]="bl-tombe";s.u++}                          // un poids de plus
        note=note?'<span class="bl-note">'+note+'</span>':"";
        if(!a)a=attente={t:t,cote:c,n:0,m:0,av:av};
        if(c===a.cote)a.n++;else a.m++;
        var equilibre=a.m===a.n;
        if(equilibre){                                     // même chose des deux côtés : une étape de plus
          attente=null;
          var der=hist[hist.length-1];
          if(der.op&&der.op.t===t){der.op.n+=a.n;der.e=copie(e)}   // plusieurs « − 1 » de suite : une seule étape
          else hist.push({op:{t:t,n:a.n},e:copie(e)});
        }
        // animation : l'objet s'envole, puis la balance se redessine et s'incline (ou se redresse)
        occupe=true;
        var sv=e;e=vu;dessiner(marques);e=sv;ecrire();boutons();
        if(equilibre)message(note+"Équilibre retrouvé : tu as "+VERBE[t]+" "+quoi(t,a.n)+" de chaque côté. ✓","ok");
        else if(a.m===0&&!possible(t,autre(c)))message(note+"La balance penche, et il n’y a pas de "+NOM[t][0]+" "+COTE[autre(c)]+
          " pour faire la même chose : annule.","bl-penche");
        else rappel(false,note);
        setTimeout(function(){
          occupe=false;
          dessiner();reincliner();
          if(!attente){var v=isole(e);if(v!==null)valeur(v)}
        },paire?680:430);
      }
      function annuler(){
        if(!attente)return;
        e=attente.av;attente=null;
        dessiner();reincliner();ecrire();boutons();
        message("C’est annulé : la balance est de nouveau en équilibre.","ok");
      }

      // partager : toujours des deux côtés à la fois (balance en équilibre seulement)
      function agir(t,n){
        var g=e.g,d=e.d,av=copie(e),marques={g:{x:{},u:{},b:{}},d:{x:{},u:{},b:{}}};
        var pas=[g.x,g.u,d.x,d.u].filter(function(v){return v%n!==0});
        if(pas.length){
          var lq=[];
          [["à gauche",g],["à droite",d]].forEach(function(c){
            if(c[1].x%n)lq.push(pluriel(c[1].x,"boîte")+" "+c[0]);
            if(c[1].u%n)lq.push((c[1].u<0?pluriel(-c[1].u,"ballon"):pluriel(c[1].u,"poids"))+" "+c[0]);
          });
          message("On ne peut pas partager "+lq.join(" et ")+" en "+n+" groupes égaux.");
          return;
        }
        message("");
        ["g","d"].forEach(function(c){["x","u"].forEach(function(k){
          var tot=av[c][k],kk=k;
          if(tot<0){tot=-tot;kk="b"}                                       // des ballons
          var garde=tot/n;
          for(var i=0;i<tot;i++)marques[c][kk][i]=i<garde?"bl-reste":"bl-part";
        })});
        g.x/=n;g.u/=n;d.x/=n;d.u/=n;
        hist.push({op:{t:"d",n:n},e:copie(e)});
        // animation : les objets enlevés s'envolent, puis la balance se redessine
        occupe=true;
        var sv=e;e=av;dessiner(marques);e=sv;ecrire();
        setTimeout(function(){
          occupe=false;
          dessiner();
          var v=isole(e);
          if(v!==null)valeur(v);
        },560);
      }

      // x est seul : l'élève choisit sa valeur
      function valeur(v){
        message("La boîte x est seule sur son plateau : <b>x = ?</b>","ok");
        var cand=(neg?[v+1,v-1,-v,v+2,v-2,depart.g.u,depart.d.u,depart.g.u+depart.d.u,v*2,v+3]:
                  [v+1,v-1,v+2,v-2,depart.g.u,depart.d.u,Math.abs(depart.d.u-depart.g.u),v*2,v+3])
          .filter(function(c,i,l){return (neg?c!==0:c>0)&&c!==v&&l.indexOf(c)===i});
        var props=[v].concat(Hf.melange(cand).slice(0,3)).sort(function(a,b){return a-b});
        zB.className="choix bl-choix";zB.innerHTML="";
        props.forEach(function(p){
          zB.appendChild(bouton(fmt(p),"",function(b){
            fini=true;zB.className+=" repondu";
            [].forEach.call(zB.children,function(c,i){if(props[i]===v)c.className="bon";else if(c===b)c.className="faux"});
            var ok=p===v,n=etapes(),corr=modele(depart);
            var verif="Vérification : "+equation(depart).replace(/(\d*)x/g,function(m0,k){return (k?k+" × ":"")+(v<0?"("+fmt(v)+")":v)})+" ("+
              fmt(depart.g.x*v+depart.g.u)+" = "+fmt(depart.d.x*v+depart.d.u)+").";
            var texte="on "+corr.join(", puis ").replace(/^on /,"")+". "+verif,Texte="O"+texte.slice(1);
            var fv=fmt(v),fp=fmt(p);
            if(!ok)termine(false,"x = "+fp,"La boîte x est en face de "+(v<0?pluriel(-v,"ballon")+" (−1 chacun)":pluriel(v,"poids")+" 1")+" : x = "+fv+". "+Texte);
            else if(n<=mini)termine(true,"x = "+fp+" en "+pluriel(n,"étape"),undefined,{verdict:"Bravo, x = "+fv+" en "+pluriel(n,"étape")+" : c’est le minimum !"});
            else termine(true,"x = "+fp+" en "+pluriel(n,"étape"),"On pouvait le faire en "+pluriel(mini,"étape")+" : "+texte,
                         {verdict:"Juste, x = "+fv+" ! Tu as fait "+pluriel(n,"étape")+", on pouvait en faire "+mini+".",montrer:true});
          }));
        });
      }

      function init(){
        e=copie(depart);hist=[{op:null,e:copie(e)}];occupe=false;attente=null;vuPaire=vuBallon=false;
        message("");dessiner();reincliner();ecrire();boutons();
      }
      init();
      // petit écran : si les boutons sont sous le bord, on fait défiler juste assez (la question reste visible)
      setTimeout(function(){
        var bas=zB.getBoundingClientRect().bottom,q=document.getElementById("q"),haut=q?q.getBoundingClientRect().top-6:0;
        if(bas>window.innerHeight&&haut>0)window.scrollBy(0,Math.min(bas-window.innerHeight+10,haut));
      },30);
    };
  }

  // question toute faite : a x + b = c x + d
  function question(a,b,c,d){
    var e={g:{x:a,u:b},d:{x:c,u:d}},v=(d-b)/(a-c),eq=equation(e),l=modele(e);
    var t="On "+l.join(", puis ").replace(/^on /,"")+".";
    return { q:"Résous : <span class=\"nw\">"+eq+"</span>", widget:tache({gauche:{x:a,u:b},droite:{x:c,u:d},negatifs:b<0||d<0||v<0}), r:"x = "+fmt(v),
             correction:t.charAt(0).toUpperCase()+t.slice(1), equation:eq, valeur:v, minimum:minimum(e) };
  }

  function icone(sorte){
    if(sorte==="ballons")return '<svg class="fig" viewBox="0 0 120 70" width="96" aria-hidden="true">'+
      '<path d="M60 52 L48 68 H72 Z" fill="#56619a"/><rect x="14" y="48" width="92" height="5" rx="2.5" fill="#cbd5ff"/>'+
      '<path d="M8 42 H52 l-4 4 H12 Z M68 42 H112 l-4 4 H72 Z" fill="#9aa6d4"/>'+
      '<path d="M30 42 Q33 30 34 22 M30 42 Q25 30 22 20" stroke="#cbd5ff" fill="none"/>'+
      '<ellipse cx="22" cy="12" rx="7" ry="8.5" fill="#f87171"/><ellipse cx="38" cy="14" rx="7" ry="8.5" fill="#f87171"/>'+
      '<rect x="22" y="26" width="16" height="16" rx="3" fill="#818cf8"/><text x="30" y="38.5" font-size="12" font-weight="900" font-style="italic" text-anchor="middle" fill="#0b1020">x</text>'+
      '<circle cx="76" cy="35" r="6" fill="#fbbf24"/><circle cx="90" cy="35" r="6" fill="#fbbf24"/><circle cx="104" cy="35" r="6" fill="#fbbf24"/></svg>';
    return '<svg class="fig" viewBox="0 0 120 70" width="96" aria-hidden="true">'+
      '<path d="M60 52 L48 68 H72 Z" fill="#56619a"/><rect x="14" y="48" width="92" height="5" rx="2.5" fill="#cbd5ff"/>'+
      '<path d="M8 42 H52 l-4 4 H12 Z M68 42 H112 l-4 4 H72 Z" fill="#9aa6d4"/>'+
      '<rect x="14" y="25" width="16" height="16" rx="3" fill="#818cf8"/><text x="22" y="37.5" font-size="12" font-weight="900" font-style="italic" text-anchor="middle" fill="#0b1020">x</text>'+
      '<circle cx="40" cy="35" r="6" fill="#fbbf24"/><circle cx="76" cy="35" r="6" fill="#fbbf24"/><circle cx="90" cy="35" r="6" fill="#fbbf24"/><circle cx="104" cy="35" r="6" fill="#fbbf24"/>'+
      '<circle cx="83" cy="23.5" r="6" fill="#fbbf24"/><circle cx="97" cy="23.5" r="6" fill="#fbbf24"/></svg>';
  }

  // ---------- types de questions prêts à l'emploi (pour FLASH.chapitre) ----------
  // Valeurs tirées au hasard, toujours avec une solution entière positive, et au plus 12 objets par plateau (lisible).
  // Parfois l'équation est écrite à l'envers (11 = 3x + 2) : la boîte x finit alors sur le plateau de droite.
  // horsTest : ces questions à manipuler sont longues, elles ne vont pas dans le test « tout le chapitre ».
  var MAX=12;
  function tirer(h,f){
    for(var essai=0;essai<500;essai++){
      var a,b,c,x,ok;
      if(f==="x+b=c"){a=1;c=0;b=h.rnd(1,7);x=h.rnd(1,9)}
      else if(f==="ax=c"){a=h.rnd(2,5);c=0;b=0;x=h.rnd(2,6)}
      else if(f==="ax+b=c"){a=h.rnd(2,4);c=0;b=h.rnd(1,8);x=h.rnd(1,5)}
      else if(f==="ax=cx+d"){a=h.rnd(2,7);c=h.rnd(1,a-1);b=0;x=h.rnd(1,5)}
      else{a=h.rnd(2,7);c=h.rnd(1,a-1);b=h.rnd(1,6);x=h.rnd(1,5)}
      var d=(a-c)*x+b;
      ok=a+b<=MAX&&c+d<=MAX&&x>=1&&!(f==="ax+b=c"&&x===1&&Math.random()<.7)&&!(c>0&&a-c===1&&Math.random()<.5);
      if(ok)return Math.random()<(f==="ax=c"?.15:.25)?question(c,d,a,b):question(a,b,c,d);
    }
    return question(2,1,0,7);
  }
  // avec des nombres négatifs (des ballons) : x − b = c, a x − b = c, a x − b = c x + d (solution > 0),
  // a x + b = c x − d (solution négative : la boîte x finit en face de ballons)
  function tirerNeg(h,f){
    for(var essai=0;essai<500;essai++){
      var a,b,c,x;
      if(f==="x-b=c"){a=1;c=0;b=-h.rnd(1,6);x=h.rnd(2,9)}
      else if(f==="ax-b=c"){a=h.rnd(2,4);c=0;b=-h.rnd(1,8);x=h.rnd(1,5)}
      else if(f==="ax-b=cx+d"){a=h.rnd(2,6);c=h.rnd(1,a-1);b=-h.rnd(1,6);x=h.rnd(1,4)}
      else{a=h.rnd(2,5);c=Math.random()<.5?0:h.rnd(1,a-1);b=h.rnd(c?0:1,7);x=-h.rnd(1,4)}
      var d=(a-c)*x+b,e={g:{x:a,u:b},d:{x:c,u:d}};
      var ok=(f==="ax+b=cx-d"?d<0:f==="ax-b=cx+d"?true:d>0)&&!(c>0&&a-c===1&&Math.random()<.5)&&
        Math.max.apply(null,etatsChemins(e).map(encombrement))<=MAX;
      if(ok)return Math.random()<.25?question(c,d,a,b):question(a,b,c,d);
    }
    return f==="ax+b=cx-d"?question(2,3,0,-5):question(1,-3,0,5);
  }
  var NOMS={"x-b=c":"x − b = c","ax-b=c":"a x − b = c","ax-b=cx+d":"a x − b = c x + d","ax+b=cx-d":"a x + b = c x − d (x négatif)","x+b=c":"x + b = c","ax=c":"a x = c","ax+b=c":"a x + b = c","ax=cx+d":"a x = c x + d","ax+b=cx+d":"a x + b = c x + d"};
  function type(f){return {nom:"Balance : "+NOMS[f],horsTest:true,gen:function(h){return /-/.test(f)?tirerNeg(h,f):tirer(h,f)}}}

  window.BALANCE={tache:tache,question:question,type:type,icone:icone,equation:equation,minimum:minimum};
})();
