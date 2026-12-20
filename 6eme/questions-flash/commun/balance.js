// ============================================================================
//  ÉQUATIONS SUR UNE BALANCE (questions flash 5e, 4e, 3e) — à charger après flash.js. Donne window.BALANCE.
//
//  Une balance à plateaux, en équilibre : des boîtes « x » (toutes de la même masse inconnue) et des poids « 1 ».
//  L'élève résout l'équation avec de gros boutons (au doigt) qui agissent TOUJOURS DES DEUX CÔTÉS à la fois :
//    « − 1 »       enlever un poids 1 de chaque plateau
//    « − x »       enlever une boîte x de chaque plateau
//    « Partager »  partager chaque plateau en n groupes égaux et n'en garder qu'un (diviser par n)
//  L'équation écrite suit sous la balance : 3x + 2 = 11 ⇔ 3x = 9 ⇔ x = 3 (l'opération est notée sur chaque ⇔ ;
//  plusieurs « − 1 » de suite forment une seule étape, « − 2 »).
//  Une action impossible des deux côtés (plus de poids 1 à droite, 3 boîtes en 2 groupes…) est refusée et expliquée ;
//  quand elle ne serait possible que d'un côté, la balance montre ce qui se passerait : elle penche, puis revient.
//  Quand une boîte x est seule sur un plateau, en face de poids 1 seulement, l'élève choisit la valeur de x.
//  Juste si la valeur est la bonne ; le nombre d'étapes est comparé au minimum (remarque si on pouvait faire plus court).
//
//
//  NOMBRES NÉGATIFS : des BALLONS (gonflés à l'hélium) accrochés aux plateaux. Un ballon tire vers le haut : il compte
//  pour −1 (il allège son plateau). Un poids 1 et un ballon s'annulent : 1 + (−1) = 0 (le ballon éclate).
//  Ainsi x − 3 = 5 : une boîte x et 3 ballons à gauche, 5 poids à droite. Dans ces équations (option negatifs),
//  l'élève a aussi le bouton « + 1 » : ajouter 1 des deux côtés (un poids qui fait éclater un ballon, ou un poids de plus),
//  et « − 1 » enlève un poids ou, s'il n'y en a pas, accroche un ballon (enlever 1 = ajouter −1).
//  Dans l'état, un plateau a des poids OU des ballons (jamais les deux : ils s'annulent) : u < 0 = −u ballons.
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
    "@media (prefers-reduced-motion:reduce){.bl-svg .bl-part,.bl-svg .bl-reste,.bl-svg .bl-arrive,.bl-svg .bl-tombe,.bl-svg .bl-eclate,.bl-svg .bl-annule,.bl-svg .bl-zero,.bl-svg .bl-fil-in{animation-duration:.01s;animation-delay:0s}}";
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
  // incline la balance de « deg » degrés (positif : le plateau droit descend)
  function incliner(svg,deg){
    var r=deg*Math.PI/180,dy=DX*Math.sin(r);
    svg.querySelector(".bl-barre").setAttribute("transform","rotate("+deg.toFixed(2)+" "+PX+" "+PY+")");
    svg.querySelector(".bl-cote-g").setAttribute("transform","translate(0 "+(-dy).toFixed(2)+")");
    svg.querySelector(".bl-cote-d").setAttribute("transform","translate(0 "+dy.toFixed(2)+")");
  }
  function animer(duree,etape,fin){
    var t0=null;
    function f(t){if(t0===null)t0=t;var k=Math.min(1,(t-t0)/duree);etape(k);if(k<1)requestAnimationFrame(f);else if(fin)fin()}
    requestAnimationFrame(f);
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
      var e,hist,occupe,debut=Date.now(),fini=false,vuPaire,vuBallon;
      zone.className="widget bl";
      zone.innerHTML=(neg?'<p class="bl-aide">'+MINI_BALLON+' Un <b>ballon</b> tire son plateau vers le haut : il compte pour <b>−1</b>. Fais la même chose des deux côtés, jusqu’à avoir <b>une boîte x seule</b>.</p>':
        '<p class="bl-aide">Fais la même chose des deux côtés, jusqu’à avoir <b>une boîte x seule</b> sur un plateau.</p>')+
        '<div class="bl-dessin"></div><div class="bl-eqs" aria-live="polite"></div><div class="bl-msg" aria-live="polite"></div><div class="bl-zone"></div>'+
        '<div class="bl-pied-txt"><span class="bl-compte"></span></div>';
      var zD=zone.querySelector(".bl-dessin"),zE=zone.querySelector(".bl-eqs"),zM=zone.querySelector(".bl-msg"),zB=zone.querySelector(".bl-zone");

      function etapes(){return hist.length-1}
      function dessiner(marques){
        if(neg)haut=Math.min(haut,hautPile(e));   // chemin inattendu : le dessin s'agrandit plutôt que de couper des ballons
        zD.innerHTML=svgBalance(e,marques,"Balance en équilibre : "+equation(e),haut);
      }
      function ecrire(){
        zE.innerHTML=hist.map(function(h,i){
          return '<span class="bl-pas">'+(h.op?'<span class="bl-op"><small>'+nomOp(h.op)+'</small>⇔</span>':'')+
            '<span class="bl-eq'+(i===hist.length-1?' bl-act':'')+'">'+equation(h.e)+'</span></span>';
        }).join("");
        zone.querySelector(".bl-compte").textContent="Étapes : "+etapes();
      }
      function message(txt,cls){zM.innerHTML=txt||"";zM.className="bl-msg"+(txt?" "+(cls||"ko"):"")}
      function bouton(html,cls,f){
        var b=document.createElement("button");b.type="button";b.innerHTML=html;if(cls)b.className=cls;
        b.addEventListener("click",function(ev){ev.stopPropagation();if(fini||occupe||Date.now()-debut<400)return;f(b)});
        return b;
      }
      function boutons(){
        zB.className="bl-boutons";zB.innerHTML="";
        if(neg){boutonsNeg();return}
        zB.appendChild(bouton('<b>− 1</b><small>des deux côtés</small>',"bl-moins1",function(){agir("u")}));
        zB.appendChild(bouton('<b>− x</b><small>des deux côtés</small>',"bl-moinsx",function(){agir("x")}));
        zB.appendChild(bouton('<b>÷</b><small>partager en groupes</small>',"bl-partager",groupes));
        zB.appendChild(bouton('<b>↺</b><small>recommencer</small>',"bl-sec bl-recommencer",function(){init();message("On recommence depuis le début.","ok")}));
      }
      // avec des ballons : « − 1 » et « + 1 » des deux côtés, « − x », « ÷ », et « recommencer » en large
      function boutonsNeg(){
        zB.appendChild(bouton('<b>− 1</b><small>des deux côtés</small>',"bl-moins1",function(){agirSigne(-1)}));
        zB.appendChild(bouton('<b>+ 1</b><small>des deux côtés</small>',"bl-plus1",function(){agirSigne(1)}));
        zB.appendChild(bouton('<b>− x</b><small>des deux côtés</small>',"bl-moinsx",function(){agir("x")}));
        zB.appendChild(bouton('<b>÷</b><small>partager en groupes</small>',"bl-partager",groupes));
        zB.appendChild(bouton('<b>↺</b> <small>recommencer</small>',"bl-sec bl-large bl-recommencer",function(){init();message("On recommence depuis le début.","ok")}));
      }
      // ajouter (sgn = 1) ou enlever (sgn = −1) 1 des deux côtés. Sur chaque plateau :
      //   − 1 : un poids s'envole, ou (plus de poids) un ballon arrive ;  + 1 : un ballon éclate (paire nulle), ou un poids arrive
      function agirSigne(sgn){
        var av=copie(e),vu=copie(e),marques={g:{x:{},u:{},b:{}},d:{x:{},u:{},b:{}}},quoi={},cotes=["g","d"];
        if(cotes.some(function(c){var s2=e[c];return s2.x+Math.abs(s2.u+sgn)>MAXJEU&&Math.abs(s2.u+sgn)>Math.abs(s2.u)})){
          message("Il y a déjà beaucoup d’objets sur la balance : ce n’est sûrement pas le bon chemin. Essaie l’autre bouton, ou recommence (↺).");
          return;
        }
        cotes.forEach(function(c){
          var u=av[c].u,m=marques[c];
          if(sgn<0&&u>0){m.u[u-1]="bl-part";quoi[c]="poids-"}                 // le poids du haut s'envole
          else if(sgn<0){vu[c].u=u-1;m.b[-u]="bl-arrive";quoi[c]="ballon+"}   // nouveau ballon (dessiné tout de suite)
          else if(u<0){m.b[-u-1]="bl-eclate";m.paire=-u-1;quoi[c]="paire"}     // un poids vient annuler un ballon
          else{vu[c].u=u+1;m.u[u]="bl-tombe";quoi[c]="poids+"}
          e[c].u+=sgn;
        });
        var der=hist[hist.length-1],t=sgn<0?"u":"p";
        if(der.op&&der.op.t===t){der.op.n++;der.e=copie(e)}
        else hist.push({op:{t:t,n:1},e:copie(e)});
        // explication, la première fois
        var paire=cotes.some(function(c){return quoi[c]==="paire"}),txt="";
        if(paire&&!vuPaire){vuPaire=true;
          txt="Un poids 1 et un ballon s’annulent : 1 + (−1) = 0. Ajouter 1, c’est faire éclater un ballon !"}
        else if(cotes.some(function(c){return quoi[c]==="ballon+"})&&!vuBallon){vuBallon=true;
          var c0=quoi.g==="ballon+"?(quoi.d==="ballon+"?"":" à gauche"):" à droite";
          txt="Pas de poids 1 à enlever"+c0+" : on accroche un ballon, il enlève 1 (il compte pour −1)."}
        message(txt,"ok");
        occupe=true;
        var sv=e;e=vu;dessiner(marques);e=sv;ecrire();
        setTimeout(function(){
          occupe=false;
          dessiner();
          var v=isole(e);
          if(v!==null)valeur(v);
        },paire?680:450);
      }
      function groupes(){
        message("");
        zB.className="bl-boutons bl-groupes";zB.innerHTML="<p>Partager chaque plateau en combien de groupes égaux ?</p>";
        [2,3,4,5,6].forEach(function(n){zB.appendChild(bouton("<b>"+n+"</b>","bl-n"+n,function(){boutons();agir("d",n)}))});
        zB.appendChild(bouton("Annuler","bl-sec bl-annuler",boutons));
      }

      // la balance penche vers le côté le plus lourd (démonstration d'une action faite d'un seul côté), puis revient
      // (les boutons restent actifs : une vraie action redessine la balance, droite)
      function pencher(sens){
        var svg=zD.querySelector("svg"),amp=9*sens;
        if(svg.penche)return;
        svg.penche=true;
        animer(450,function(k){incliner(svg,amp*Math.sin(k*Math.PI/2))},function(){
          setTimeout(function(){animer(450,function(k){incliner(svg,amp*Math.cos(k*Math.PI/2))},function(){svg.penche=false})},650);
        });
      }

      function agir(t,n){
        var g=e.g,d=e.d,av=copie(e),marques={g:{x:{},u:{}},d:{x:{},u:{}}};
        if(t==="u"||t==="x"){
          var nom=t==="u"?"poids 1":"boîte x",nomPl=t==="u"?"poids 1":"boîtes x";
          if(!g[t]&&!d[t]){message("Il n’y a plus de "+nomPl+" sur la balance.");return}
          if(!g[t]||!d[t]){
            var vide=g[t]?"droite":"gauche";
            message("À "+vide+", il n’y a pas de "+nom+". En enlever un seulement à "+(vide==="droite"?"gauche":"droite")+" ferait pencher la balance : ce que tu fais d’un côté, fais-le de l’autre !");
            pencher(g[t]?1:-1);                // le côté qui perd un objet remonte
            return;
          }
          message("");
          marques.g[t][g[t]-1]="bl-part";marques.d[t][d[t]-1]="bl-part";
          g[t]--;d[t]--;
          var der=hist[hist.length-1];
          if(der.op&&der.op.t===t){der.op.n++;der.e=copie(e)}       // plusieurs « − 1 » de suite : une seule étape
          else hist.push({op:{t:t,n:1},e:copie(e)});
        }else{
          var pas=[g.x,g.u,d.x,d.u].filter(function(v){return v%n!==0});
          if(pas.length){
            var quoi=[];
            [["à gauche",g],["à droite",d]].forEach(function(c){
              if(c[1].x%n)quoi.push(pluriel(c[1].x,"boîte")+" "+c[0]);
              if(c[1].u%n)quoi.push((c[1].u<0?pluriel(-c[1].u,"ballon"):pluriel(c[1].u,"poids"))+" "+c[0]);
            });
            message("On ne peut pas partager "+quoi.join(" et ")+" en "+n+" groupes égaux.");
            return;
          }
          message("");
          ["g","d"].forEach(function(c){["x","u"].forEach(function(k){
            var tot=av[c][k],kk=k;
            if(tot<0){tot=-tot;kk="b";marques[c].b={}}                         // des ballons
            var garde=tot/n;
            for(var i=0;i<tot;i++)marques[c][kk][i]=i<garde?"bl-reste":"bl-part";
          })});
          g.x/=n;g.u/=n;d.x/=n;d.u/=n;
          hist.push({op:{t:"d",n:n},e:copie(e)});
        }
        // animation : les objets enlevés s'envolent, puis la balance se redessine
        occupe=true;
        var sv=e;e=av;dessiner(marques);e=sv;ecrire();
        setTimeout(function(){
          occupe=false;
          var m={g:{x:{},u:{}},d:{x:{},u:{}}};
          dessiner(m);
          var v=isole(e);
          if(v!==null)valeur(v);
        },t==="d"?560:430);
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
        e=copie(depart);hist=[{op:null,e:copie(e)}];occupe=false;vuPaire=vuBallon=false;
        message("");dessiner();ecrire();boutons();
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
