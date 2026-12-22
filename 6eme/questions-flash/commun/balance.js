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
//  NIVEAU 2 (mode "n2") : des objets NÉGATIFS colorés (rose, avec le signe −, et une autre forme pour le −1) posés sur
//  les plateaux : des boîtes « −x » et des poids « −1 ». Paires nulles : x + (−x) = 0 et 1 + (−1) = 0. Pour faire
//  disparaître un objet négatif, on AJOUTE son opposé (« + x », « + 1 », ou toucher l'objet négatif) : les deux
//  s'annulent (petite animation). Chaque plateau a 4 boutons : − 1, + 1, − x, + x (toujours sur UN plateau, puis
//  la même chose sur l'autre). « − x » sans boîte x pose une boîte −x (enlever x = ajouter −x), idem pour − 1.
//  Pour l'inclinaison, un −1 compte −1 et une boîte −x compte −(valeur de x) : comme les ballons, ils allègent.
//  Les coefficients de x sont relatifs (x < 0 : boîtes −x). Si l'élève arrive à « −x = 3 », on ne lui demande pas
//  x : un message l'invite à ajouter x des deux côtés (le x doit finir avec le coefficient 1). Pas de ballons ici.
//
//  DIVISER PAR UN NÉGATIF (option divNeg, niveau 2 en 4e et 3e ; pas en 5e, où la multiplication et la division des
//  nombres relatifs ne sont pas encore au programme : on y garde « ajoute x des deux côtés ») : le bouton « ÷ » propose
//  ÷ 2 … ÷ 6 et ÷ (−1) … ÷ (−5). Diviser par −1, c'est remplacer CHAQUE objet de CHAQUE plateau par son opposé
//  (x ↔ −x, 1 ↔ −1 : les objets se retournent, face rose / face normale) ; diviser par −k, c'est retourner puis
//  partager en k groupes, en une seule étape notée « ÷ (−3) ». Comme le partage, c'est fait sur les deux plateaux à la
//  fois et seulement à l'équilibre : on divise les deux plateaux par le même nombre (ils restent de même masse, la
//  balance reste horizontale). Une division qui ne tombe pas juste est refusée et expliquée. « −x = 3 » propose
//  alors ÷ (−1) (ajouter x des deux côtés reste accepté) ; le minimum d'étapes compte aussi ce chemin
//  (−3x + 4 = 10 : − 4 puis ÷ (−3), 2 étapes).
//
//  BALANCE.tache({ gauche:{x:3,u:2}, droite:{x:0,u:11}, mode })  → fonction widget(zone, termine, H) pour une question
//                               (mode : rien = poids seulement, "ballons" = ballons pour −1, "n2" = niveau 2)
//  BALANCE.question(a,b,c,d,mode,o) → question toute faite pour a x + b = c x + d (b, d entiers relatifs ; sans mode,
//                               a, c ≥ 0 et avec un b ou un d négatif, ou une solution négative, la balance a des ballons ;
//                               en mode "n2", a et c relatifs, objets négatifs colorés ; o.divNeg : division par un
//                               négatif ; o.ecrit : l'équation telle qu'elle est écrite, ex. « 5 − 2x = 11 »)
//  BALANCE.type(f,o)          → type de question (voir plus bas), avec un tuto « vidéo » généré (commun/tuto-video.js) :
//                               même tirage que la question, balance dessinée à chaque étape, chemin minimal, piège
//                               (une opération d'un seul côté : la balance penche) et solution
//  BALANCE.icone(sorte)       → petite balance pour le bouton de la partie (sorte : rien, "ballons" ou "n2")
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
    ".bl-svg.bl-tv{width:100%;max-width:22rem;margin:0 auto}"+
    ".bl-boutons .bl-large{grid-column:1/-1;min-height:2.9rem;flex-direction:row;gap:.4rem}"+
    ".bl-boutons.bl-neg button{min-height:3rem}.bl-note{display:block;margin-bottom:.25rem;color:var(--ok)}"+
    // niveau 2 : objets négatifs roses (autre couleur, signe −, bord pointillé ; le −1 est un carré, le 1 un rond)
    ".bl-nboite rect{fill:#fb7185;stroke:#fff1f2;stroke-width:1.6;stroke-dasharray:4 2.5}.bl-nboite text{fill:#0b1020;font-weight:900;font-size:19px;font-style:italic}"+
    ".bl-npoids rect{fill:#fb7185;stroke:#fff1f2;stroke-width:1.3;stroke-dasharray:3 2}.bl-npoids text{fill:#0b1020;font-weight:900;font-size:13.5px}"+
    ".bl-boutons.bl-n2{grid-template-columns:repeat(4,1fr);gap:.4rem .3rem}.bl-boutons.bl-n2 button{min-height:3rem;padding:.25rem .15rem}"+
    ".bl-boutons.bl-n2 button b{font-size:1.2rem}.bl-boutons.bl-n2 button small{font-size:.72rem}"+
    ".bl-boutons.bl-n2 .bl-partager,.bl-boutons.bl-n2 .bl-recommencer{grid-column:span 2}"+
    ".bl-boutons.bl-n2 .bl-c-g{background:color-mix(in srgb,var(--paper) 88%,#818cf8)}"+
    ".bl-boutons.bl-n2 button.bl-plus b{color:#fb7185}"+
    ".bl-aide .bl-mini{display:inline-block;vertical-align:-.2em;font-weight:900;font-style:normal;color:#0b1020;background:#fb7185;border:1.5px dashed #fff1f2;border-radius:4px;padding:0 .2em;line-height:1.25;font-size:.85em}"+
    // division par un négatif : chaque objet se retourne (face normale → face rose, ou l'inverse)
    ".bl-svg .bl-flip1{animation:bl-flip1 .24s ease-in forwards}.bl-svg .bl-flip2{animation:bl-flip2 .26s ease-out}"+
    "@keyframes bl-flip1{to{transform:scaleX(0)}}@keyframes bl-flip2{from{transform:scaleX(0)}}"+
    ".bl-boutons.bl-groupes.bl-dn{grid-template-columns:repeat(6,1fr);gap:.4rem .3rem}.bl-boutons.bl-groupes.bl-dn button{padding:.2rem 0}"+
    ".bl-boutons.bl-groupes.bl-dn .bl-annuler{grid-column:auto;min-height:3.2rem;font-size:.8rem}"+
    ".bl-boutons.bl-groupes.bl-dn button small{font-size:.95rem;color:var(--ink);font-weight:800}.bl-boutons.bl-groupes.bl-dn button b{font-size:1.2rem}"+
    ".bl-boutons.bl-groupes button.bl-dneg{border-color:#fb7185}.bl-boutons.bl-groupes button.bl-dneg b{color:#fb7185;font-size:1.1rem}"+
    "@media (prefers-reduced-motion:reduce){.bl-svg .bl-flip1,.bl-svg .bl-flip2{animation:none}.bl-svg .bl-part,.bl-svg .bl-reste,.bl-svg .bl-arrive,.bl-svg .bl-tombe,.bl-svg .bl-eclate,.bl-svg .bl-annule,.bl-svg .bl-zero,.bl-svg .bl-fil-in{animation-duration:.01s;animation-delay:0s}"+
      ".bl-svg .bl-barre,.bl-svg .bl-cote-g,.bl-svg .bl-cote-d{transition:none}}";
  document.head.appendChild(st);

  // ---------- écriture ----------
  function fmt(n){return n<0?"−"+(-n):String(n)}
  function coef(k){return k===1?"":k===-1?"−":fmt(k)}   // 3x ; x ; −x ; −3x
  function terme(x,u){                         // 3x + 2 ; 3x − 2 ; x ; −x + 5 ; 7 ; −4 ; 0
    if(!x)return fmt(u);
    return coef(x)+"x"+(u>0?" + "+u:u<0?" − "+(-u):"");
  }
  function equation(e){return terme(e.g.x,e.g.u)+" = "+terme(e.d.x,e.d.u)}
  function copie(e){return {g:{x:e.g.x,u:e.g.u},d:{x:e.d.x,u:e.d.u}}}
  function pluriel(n,mot){return n+" "+mot+(n>1&&!/s$/.test(mot)?"s":"")}
  function nomOp(op){
    var k=op.n===1?"":op.n;
    return op.t==="u"?"− "+op.n:op.t==="p"?"+ "+op.n:op.t==="x"?"− "+k+"x":op.t==="q"?"+ "+k+"x":"÷ "+(op.n<0?"("+fmt(op.n)+")":op.n);
  }
  function isole(e){                           // x seul d'un côté, que des 1 (ou −1) de l'autre → valeur de x, sinon null
    if(e.g.x===1&&e.g.u===0&&e.d.x===0)return e.d.u;
    if(e.d.x===1&&e.d.u===0&&e.g.x===0)return e.g.u;
    return null;
  }
  function opposeSeul(e){                      // −x seul d'un côté, que des 1 de l'autre (niveau 2) → côté, sinon null
    if(e.g.x===-1&&e.g.u===0&&e.d.x===0)return "g";
    if(e.d.x===-1&&e.d.u===0&&e.g.x===0)return "d";
    return null;
  }
  // nombre minimal d'étapes : faire disparaître les x du côté qui en a le moins (coefficients relatifs : −2x < x,
  // on ajoute alors 2x), pour que x reste avec un coefficient positif ; puis les 1 du côté des x, puis partager
  // Avec la division par un négatif (divNeg), autre chemin : faire disparaître les x du côté qui en a le PLUS, les 1 de
  // l'autre côté, puis diviser par le coefficient (négatif) qui reste : −3x + 4 = 10 → −3x = 6 → x = −2 (2 étapes).
  function cheminA(e){
    var lo=Math.min(e.g.x,e.d.x),hi=Math.max(e.g.x,e.d.x),cX=e.g.x>e.d.x?e.g:e.d;
    return (lo!==0?1:0)+(cX.u!==0?1:0)+(hi-lo>1?1:0);
  }
  function cheminB(e){
    var hi=Math.max(e.g.x,e.d.x),cL=e.g.x>e.d.x?e.d:e.g;
    return (hi!==0?1:0)+(cL.u!==0?1:0)+1;
  }
  function minimum(e,divNeg){return divNeg?Math.min(cheminA(e),cheminB(e)):cheminA(e)}
  // la résolution « modèle », pour la correction
  function modele(e0,divNeg){
    if(divNeg&&cheminB(e0)<cheminA(e0))return modeleNeg(e0);
    var e=copie(e0),l=[],k=Math.min(e.g.x,e.d.x);
    if(k){e.g.x-=k;e.d.x-=k;l.push("on "+(k>0?"enlève ":"ajoute ")+coef(Math.abs(k))+"x des deux côtés : "+equation(e))}
    var cX=e.g.x?e.g:e.d,cA=e.g.x?e.d:e.g;
    if(cX.u!==0){var u=cX.u;cX.u=0;cA.u-=u;l.push("on "+(u>0?"enlève "+u:"ajoute "+(-u))+" des deux côtés : "+equation(e))}
    if(cX.x>1){var a=cX.x;cX.x=1;cA.u/=a;l.push("on partage en "+a+" : "+equation(e))}
    return l;
  }
  // le chemin « division par un négatif » : x gardé du côté qui en a le moins, avec un coefficient négatif
  function modeleNeg(e0){
    var e=copie(e0),l=[],k=Math.max(e.g.x,e.d.x);
    if(k){e.g.x-=k;e.d.x-=k;l.push("on "+(k>0?"enlève ":"ajoute ")+coef(Math.abs(k))+"x des deux côtés : "+equation(e))}
    var cX=e.g.x?e.g:e.d,cA=e.g.x?e.d:e.g;
    if(cX.u!==0){var u=cX.u;cX.u=0;cA.u-=u;l.push("on "+(u>0?"enlève "+u:"ajoute "+(-u))+" des deux côtés : "+equation(e))}
    var a=cX.x;cX.x=1;cA.u/=a;
    l.push("on divise les deux membres par "+fmt(a)+" (chaque objet devient son opposé"+(a<-1?", puis on partage en "+(-a):"")+") : "+equation(e));
    return l;
  }

  // ---------- dessin ----------
  var W=360,H=212,PX=180,PY=170,DX=88,PAN=150,FOND=150,BOITE=34,GB=4,POIDS=26,GP=3,X0=12,X1=348;
  // positions des objets d'un plateau (centre du plateau en cx, fond du plateau à y = FOND) : boîtes en bas, poids au-dessus
  var BALLON=12,FIL=16;                        // ballon : demi-largeur 12 (hauteur 28), fil de 16 au-dessus de la pile
  // clés : x boîtes x, y boîtes −x (niveau 2), u poids 1, m poids −1 (niveau 2), b ballons
  function places(cx,x,u,n2){
    var res={x:[],u:[],b:[],y:[],m:[]},y=FOND-2;
    function rangs(n,taille,gap,parRang,cle){
      for(var i=0;i<n;i+=parRang){
        var k=Math.min(parRang,n-i),larg=k*taille+(k-1)*gap,x0=cx-larg/2;
        for(var j=0;j<k;j++)res[cle].push([x0+j*(taille+gap)+taille/2,y-taille/2]);
        y-=taille+gap;
      }
    }
    rangs(Math.abs(x),BOITE,GB,4,x<0?"y":"x");
    if(n2)rangs(Math.abs(u),POIDS,GP,5,u<0?"m":"u");   // niveau 2 : les −1 sont posés sur le plateau
    else{
      rangs(u,POIDS,GP,5,"u");
      if(u<0){y-=FIL;rangs(-u,2*BALLON,4,5,"b")}  // ballons (u < 0) : au-dessus de la pile, retenus par un fil
    }
    return res;
  }
  function objet(t,p,cls){
    var a=p[0].toFixed(1),b=p[1].toFixed(1);
    if(t==="x")return '<g class="bl-o bl-boite'+cls+'"><rect x="'+(p[0]-BOITE/2).toFixed(1)+'" y="'+(p[1]-BOITE/2).toFixed(1)+'" width="'+BOITE+'" height="'+BOITE+'" rx="5"/>'+
      '<text x="'+a+'" y="'+(p[1]+7.5).toFixed(1)+'">x</text></g>';
    if(t==="y")return '<g class="bl-o bl-nboite'+cls+'"><rect x="'+(p[0]-BOITE/2+.8).toFixed(1)+'" y="'+(p[1]-BOITE/2+.8).toFixed(1)+'" width="'+(BOITE-1.6)+'" height="'+(BOITE-1.6)+'" rx="5"/>'+
      '<text x="'+(p[0]-1).toFixed(1)+'" y="'+(p[1]+6.5).toFixed(1)+'">−x</text></g>';
    if(t==="m")return '<g class="bl-o bl-npoids'+cls+'"><rect x="'+(p[0]-POIDS/2+1).toFixed(1)+'" y="'+(p[1]-POIDS/2+1).toFixed(1)+'" width="'+(POIDS-2)+'" height="'+(POIDS-2)+'" rx="3"/>'+
      '<text x="'+(p[0]-.5).toFixed(1)+'" y="'+(p[1]+4.8).toFixed(1)+'">−1</text></g>';
    if(t==="b")return '<g class="bl-o bl-ballon'+cls+'"><ellipse cx="'+a+'" cy="'+b+'" rx="'+BALLON+'" ry="14"/>'+
      '<path d="M'+a+' '+(p[1]+13).toFixed(1)+' l-3 4 h6 Z"/><text x="'+a+'" y="'+(p[1]+4.5).toFixed(1)+'">−1</text></g>';
    return '<g class="bl-o bl-poids'+cls+'"><circle cx="'+a+'" cy="'+b+'" r="'+(POIDS/2)+'"/><text x="'+a+'" y="'+(p[1]+5.6).toFixed(1)+'">1</text></g>';
  }
  // marques : { g:{x:{i:"classe"}, u:{…}, b, y, m, paire:{k,i}}, d:{…} } pour animer certains objets (départ, reste…)
  var PAIRE={b:["u","1 + (−1) = 0"],m:["u","1 + (−1) = 0"],y:["x","x + (−x) = 0"]};
  function plateau(cote,e,marques,n2){
    var cx=PX+(cote==="g"?-DX:DX),s=e[cote],pl=places(cx,s.x,s.u,n2),m=(marques&&marques[cote])||{},h="";
    ["x","u","b","y","m"].forEach(function(k){m[k]=m[k]||{}});
    pl.b.forEach(function(p,i){                // fils des ballons (derrière les boîtes), attachés au plateau
      var k=m.b[i],cf=k==="bl-arrive"?" bl-fil-in":k&&k!=="bl-reste"?" bl-fil-off":"";   // le fil suit son ballon
      h+='<path class="bl-fil'+cf+'" d="M'+p[0].toFixed(1)+' '+(p[1]+17).toFixed(1)+' Q'+(p[0]+4).toFixed(1)+' '+((p[1]+FOND)/2).toFixed(1)+' '+(cx+(p[0]-cx)*.6).toFixed(1)+' '+(FOND-4)+'"/>';
    });
    h+='<rect class="bl-tige" x="'+(cx-3)+'" y="'+FOND+'" width="6" height="'+(PY-FOND)+'"/>';
    h+='<path class="bl-plateau" d="M'+(cx-PAN/2)+' '+(FOND-4)+' H'+(cx+PAN/2)+' l-10 8 H'+(cx-PAN/2+10)+' Z"/>';
    ["x","y","u","m","b"].forEach(function(k){pl[k].forEach(function(p,i){h+=objet(k,p,m[k][i]?" "+m[k][i]:"")})});
    if(m.paire&&pl[m.paire.k][m.paire.i]){     // l'opposé vient sur l'objet négatif : 1 + (−1) = 0, les deux disparaissent
      var q=pl[m.paire.k][m.paire.i],P=PAIRE[m.paire.k],tx=Math.max(X0+44,Math.min(X1-44,q[0]));
      h+=objet(P[0],[q[0],q[1]+(m.paire.k==="b"?6:0)],' bl-annule')+
        '<text class="bl-zero" x="'+tx.toFixed(1)+'" y="'+(q[1]-(m.paire.k==="y"?22:18)).toFixed(1)+'">'+P[1]+'</text>';
    }
    return h;
  }
  // haut de la pile la plus haute (pour recadrer le dessin : pas de grand vide au-dessus des plateaux)
  function hautPile(e,n2){
    return Math.min.apply(null,["g","d"].map(function(c){
      var pl=places(0,e[c].x,e[c].u,n2),l=[];
      pl.x.concat(pl.y).forEach(function(p){l.push(p[1]-BOITE/2)});
      pl.u.concat(pl.m).forEach(function(p){l.push(p[1]-POIDS/2)});
      pl.b.forEach(function(p){l.push(p[1]-14)});
      return l.length?Math.min.apply(null,l):FOND;
    }));
  }
  function svgBalance(e,marques,label,haut,n2){
    var y0=Math.floor(haut-24);   // 24 : de quoi pencher (± 14) sans sortir du cadre
    return '<svg class="bl-svg" viewBox="'+X0+' '+y0+' '+(X1-X0)+' '+(H-y0)+'" role="img" aria-label="'+label+'">'+
      '<path class="bl-pied" d="M'+PX+' '+(PY+2)+' L'+(PX-30)+' '+(H-6)+' H'+(PX+30)+' Z"/><rect class="bl-pied" x="'+(PX-50)+'" y="'+(H-8)+'" width="100" height="7" rx="3"/>'+
      '<g class="bl-incl">'+
        '<g class="bl-cote-g">'+plateau("g",e,marques,n2)+'</g><g class="bl-cote-d">'+plateau("d",e,marques,n2)+'</g>'+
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

  // états par lesquels passent les deux résolutions habituelles (les x d'abord, ou les 1 d'abord), y compris les états
  // « à moitié faits » (l'opération faite sur un seul plateau, balance penchée) : pour réserver la place des objets
  // à venir et pour vérifier qu'une équation tirée reste lisible (pas trop d'objets). Coefficients relatifs : on fait
  // disparaître les x du côté qui en a le moins (−2x < x : on ajoute 2x), les 1 du côté des x, puis on partage.
  // Avec divNeg, on ajoute le chemin « division par un négatif » (x du côté qui en a le moins) : le retournement ne
  // change pas le nombre d'objets, seul l'état final (après partage) est à ajouter.
  function etatsChemins(e0,divNeg){
    var l=[copie(e0)],cX=e0.g.x>e0.d.x?"g":"d",cA=cX==="g"?"d":"g";
    function pousser(av,ap){
      l.push({g:copie(ap).g,d:copie(av).d},{g:copie(av).g,d:copie(ap).d},copie(ap));
    }
    [0,1].forEach(function(ordre){
      var e=copie(e0),k=Math.min(e.g.x,e.d.x);
      function X(){if(!k)return;var av=copie(e);e.g.x-=k;e.d.x-=k;pousser(av,e)}
      function U(){var u=e[cX].u;if(!u)return;var av=copie(e);e[cX].u=0;e[cA].u-=u;pousser(av,e)}
      if(ordre){X();U()}else{U();X()}
      var a=e[cX].x;                                 // partager : l'état final
      if(a>1&&e[cA].u%a===0){e[cX].x=1;e[cA].u/=a;l.push(copie(e))}
    });
    if(divNeg)[0,1].forEach(function(ordre){
      var cL=cA,cH=cX,e=copie(e0),k=Math.max(e.g.x,e.d.x);
      function X(){if(!k)return;var av=copie(e);e.g.x-=k;e.d.x-=k;pousser(av,e)}
      function U(){var u=e[cL].u;if(!u)return;var av=copie(e);e[cL].u=0;e[cH].u-=u;pousser(av,e)}
      if(ordre){X();U()}else{U();X()}
      var a=e[cL].x;
      if(a<0&&e[cH].u%a===0){e[cL].x=1;e[cH].u/=a;l.push(copie(e))}
    });
    return l;
  }
  function encombrement(e){return Math.max(Math.abs(e.g.x)+Math.abs(e.g.u),Math.abs(e.d.x)+Math.abs(e.d.u))}
  var MAXJEU=16;                                // au-delà, les boutons refusent d'ajouter des objets (chemin qui s'égare)
  var MINI_BALLON='<svg viewBox="0 0 20 30" width="16" height="24" aria-hidden="true"><ellipse cx="10" cy="11" rx="8" ry="10" fill="#f87171"/>'+
    '<path d="M10 21 l-2.5 3 h5 Z" fill="#f87171"/><path d="M10 24 q2 3 0 6" stroke="#cbd5ff" fill="none"/></svg>';

  // ---------- la tâche ----------
  // opérations sur UN plateau : u « − 1 », p « + 1 », x « − x », q « + x » (k : ce qui change, s : le sens)
  var OPS={u:{k:"u",s:-1},p:{k:"u",s:1},x:{k:"x",s:-1},q:{k:"x",s:1}};
  function tache(o){
    var depart={g:{x:o.gauche.x||0,u:o.gauche.u||0},d:{x:o.droite.x||0,u:o.droite.u||0}};
    var mode=o.mode||(o.negatifs?"ballons":""),n2=mode==="n2",neg=mode!=="";   // neg : des nombres négatifs (ballons ou niveau 2)
    var divNeg=n2&&!!o.divNeg,ecrit=o.ecrit||equation(depart);                 // divNeg : diviser par un négatif (4e, 3e)
    var mini=minimum(depart,divNeg),haut=hautPile(depart,n2);
    if(neg)haut=Math.min.apply(null,etatsChemins(depart,divNeg).map(function(s){return hautPile(s,n2)}));   // la place des objets qui viendront
    return function(zone,termine,Hf){
      Hf=Hf||FLASH.outils;
      // attente : action faite d'un seul côté, pas encore refaite en face → {t:"u"|"p"|"x"|"q", cote:"g"|"d", n:fois de ce côté,
      //   m:fois en face, av:état avant} ; null si la balance est en équilibre
      var e,hist,occupe,attente,inclin=0,debut=Date.now(),fini=false,vus,apres="";   // apres : message gardé pour la suite
      var sol=(depart.d.u-depart.g.u)/(depart.g.x-depart.d.x);      // la vraie valeur de x : masse d'une boîte x (pour l'angle)
      zone.className="widget bl";
      zone.innerHTML=(n2?'<p class="bl-aide">Les objets <b>roses</b> sont <b>négatifs</b> : <span class="bl-mini">−x</span> et <span class="bl-mini">−1</span>. '+
        '<span class="nw">x + (−x) = 0</span> et <span class="nw">1 + (−1) = 0</span> : pour en faire disparaître un, <b>ajoute</b> son opposé (+ x, + 1, ou touche-le) sur <b>un</b> plateau, '+
        'puis fais la même chose sur l’autre, jusqu’à avoir <b>une boîte x seule</b>.'+
        (divNeg?' Diviser par un <b>négatif</b> (÷) retourne chaque objet en son <b>opposé</b>.':'')+'</p>':
        neg?'<p class="bl-aide">'+MINI_BALLON+' Un <b>ballon</b> tire son plateau vers le haut : il compte pour <b>−1</b>. '+
        'Agis sur <b>un</b> plateau, puis fais la même chose sur l’autre, jusqu’à avoir <b>une boîte x seule</b>.</p>':
        '<p class="bl-aide">Enlève des objets d’<b>un</b> plateau (boutons, ou touche un objet), puis fais la même chose sur l’autre, '+
        'jusqu’à avoir <b>une boîte x seule</b> sur un plateau.</p>')+
        '<div class="bl-dessin"></div><div class="bl-eqs" aria-live="polite"></div><div class="bl-msg" aria-live="polite"></div><div class="bl-zone"></div>'+
        '<div class="bl-pied-txt"><span class="bl-compte"></span></div>';
      var zD=zone.querySelector(".bl-dessin"),zE=zone.querySelector(".bl-eqs"),zM=zone.querySelector(".bl-msg"),zB=zone.querySelector(".bl-zone");
      var COTE={g:"à gauche",d:"à droite"},NOM={u:["poids 1","poids 1"],x:["boîte x","boîtes x"]};
      var VERBE={u:"enlevé",x:"enlevé",p:"ajouté",q:"ajouté"},INF={u:"enlever",x:"enlever",p:"ajouter",q:"ajouter"};
      function quoi(t,n){                            // avec des nombres négatifs : « 2 », « 2x » plutôt que « 2 poids 1 »
        if(OPS[t].k==="x")return n2?(n===1?"x":n+"x"):n+" "+NOM.x[n>1?1:0];
        return neg?String(n):n+" "+NOM.u[n>1?1:0];
      }
      // l'action t est-elle possible sur le plateau c ? (avec des ballons, ± 1 l'est toujours ; au niveau 2, tout l'est)
      function possible(t,c){return n2||(neg&&t!=="x")?true:e[c][t]>0}
      function autre(c){return c==="g"?"d":"g"}

      function etapes(){return hist.length-1}
      function masse(c){return e[c].x*sol+e[c].u}
      function dessiner(marques){
        if(neg)haut=Math.min(haut,hautPile(e,n2));   // chemin inattendu : le dessin s'agrandit plutôt que de couper des objets
        zD.innerHTML=svgBalance(e,marques,(attente?"Balance déséquilibrée : ":"Balance en équilibre : ")+equation(e),haut,n2);
        incliner(zD.querySelector("svg"),inclin,true);               // repart de l'angle courant, sans à-coup
      }
      // la balance prend l'inclinaison de l'état actuel (transition CSS)
      function reincliner(){inclin=angle(masse("d")-masse("g"));incliner(zD.querySelector("svg"),inclin)}
      function ecrire(){
        zE.innerHTML=hist.map(function(h,i){
          return '<span class="bl-pas">'+(h.op?'<span class="bl-op"><small>'+nomOp(h.op)+'</small>⇔</span>':'')+
            '<span class="bl-eq'+(i===hist.length-1&&!attente?' bl-act':'')+'">'+(i?equation(h.e):ecrit)+'</span></span>';
        }).join("")+(attente?'<span class="bl-pas"><span class="bl-eq bl-neq">'+equation(e).replace(" = "," ≠ ")+'</span></span>':'');
        zone.querySelector(".bl-compte").textContent="Étapes : "+etapes();
      }
      function message(txt,cls){zM.innerHTML=txt||"";zM.className="bl-msg"+(txt?" "+(cls||"ko"):"")}
      function bouton(html,cls,f){
        var b=document.createElement("button");b.type="button";b.innerHTML=html;if(cls)b.className=cls;
        b.addEventListener("click",function(ev){ev.stopPropagation();if(fini||occupe||Date.now()-debut<400)return;f(b)});
        return b;
      }
      // une colonne par plateau : gauche | droite (niveau 2 : deux colonnes par plateau, « − » et « + »)
      function boutons(){
        zB.className="bl-boutons"+(n2?" bl-n2":neg?" bl-neg":"");zB.innerHTML="";
        function b1(r,c){
          var bloque=attente&&attente.t!==r[0];
          zB.appendChild(bouton('<b>'+r[1]+'</b><small>'+COTE[c]+'</small>',"bl-"+r[2]+"-"+c+" bl-c-"+c+(OPS[r[0]].s>0?" bl-plus":"")+(bloque?" bl-bloque":""),function(){agirCote(r[0],c)}));
        }
        if(n2)[[["u","− 1","moins1"],["p","+ 1","plus1"]],[["x","− x","moinsx"],["q","+ x","plusx"]]].forEach(function(ligne){
          ["g","d"].forEach(function(c){ligne.forEach(function(r){b1(r,c)})});
        });
        else (neg?[["u","− 1","moins1"],["p","+ 1","plus1"],["x","− x","moinsx"]]:[["u","− 1","moins1"],["x","− x","moinsx"]]).forEach(function(r){
          ["g","d"].forEach(function(c){b1(r,c)});
        });
        zB.appendChild(bouton('<b>÷</b><small>'+(divNeg?"diviser les deux plateaux":"partager en groupes")+'</small>',"bl-partager"+(attente?" bl-bloque":""),function(){
          if(attente){rappel(true);return}groupes()}));
        zB.appendChild(bouton('<b>↺</b><small>recommencer</small>',"bl-sec bl-recommencer",function(){init();message("On recommence depuis le début.","ok")}));
        if(attente)zB.appendChild(bouton('<b>↶ Annuler</b><small>'+(OPS[attente.t].s>0?"reprendre ce que j’ai ajouté ":neg&&(attente.t==="u"||n2)?"défaire ce que j’ai fait ":"remettre ce que j’ai enlevé ")+COTE[attente.cote]+'</small>',"bl-annuler-op",annuler));
      }
      function groupes(){
        message("");
        zB.className="bl-boutons bl-groupes";
        zB.innerHTML=divNeg?"<p>Diviser <b>les deux plateaux</b> par le même nombre : par 2, 3… on partage en groupes égaux ; "+
          "par un nombre <b>négatif</b>, chaque objet devient aussi son <b>opposé</b> (<span class=\"nw\">x ↔ −x</span>, <span class=\"nw\">1 ↔ −1</span>).</p>":
          "<p>Partager chaque plateau en combien de groupes égaux ?</p>";
        [2,3,4,5,6].forEach(function(n){zB.appendChild(bouton(divNeg?"<small>÷</small><b>"+n+"</b>":"<b>"+n+"</b>","bl-n"+n,function(){boutons();partager(n)}))});
        if(divNeg){                                    // 6 colonnes : ÷ 2 … ÷ 6, Annuler, puis ÷ (−1) … ÷ (−6)
          zB.classList.add("bl-dn");
          zB.appendChild(bouton("Annuler","bl-sec bl-annuler",boutons));
          [-1,-2,-3,-4,-5,-6].forEach(function(n){
            zB.appendChild(bouton("<small>÷</small><b>("+fmt(n)+")</b>","bl-dneg bl-n"+n,function(){boutons();partager(n)}));
          });
        }
        else zB.appendChild(bouton("Annuler","bl-sec bl-annuler",boutons));
      }
      // toucher un objet sur un plateau = l'enlever de ce plateau ; toucher un objet négatif (ballon, −1, −x) = lui
      // ajouter son opposé (+ 1, + x) : les deux s'annulent
      zD.addEventListener("click",function(ev){
        var o=ev.target.closest&&ev.target.closest(".bl-o"),c=o&&o.closest(".bl-cote-g,.bl-cote-d");
        if(!o||!c||fini||occupe||Date.now()-debut<400||!zB.classList.contains("bl-boutons")||zB.classList.contains("bl-groupes"))return;
        if(o.classList.contains("bl-annule"))return;
        var cl=o.classList,t=cl.contains("bl-boite")?"x":cl.contains("bl-nboite")?"q":cl.contains("bl-ballon")||cl.contains("bl-npoids")?"p":"u";
        agirCote(t,c.classList.contains("bl-cote-g")?"g":"d");
      });

      // message tant que la balance penche
      function rappel(bloque,note){
        var a=attente,reste=a.n-a.m,f=COTE[autre(a.cote)];
        message((note||"")+(bloque?"D’abord, rééquilibre la balance ! ":"La balance n’est plus en équilibre ! ")+
          "Tu as "+VERBE[a.t]+" "+quoi(a.t,a.n)+" "+COTE[a.cote]+" : fais la même chose de l’autre côté "+
          "(encore "+quoi(a.t,reste)+" à "+INF[a.t]+" "+f+"), ou annule.","bl-penche");
      }
      // agir sur UN plateau c : t = "u" (− 1), "x" (− x) ; avec des ballons "p" (+ 1) ; au niveau 2 aussi "q" (+ x).
      // Enlever un objet absent, c'est poser son opposé (ballon, −1, −x) ; ajouter sur un objet négatif l'annule (paire nulle).
      function agirCote(t,c){
        var a=attente,s=e[c],op=OPS[t],k=op.k;
        if(a&&a.t!==t){rappel(true);return}
        if(!possible(t,c)){
          if(a&&c!==a.cote)message("Il n’y a plus de "+NOM[t][1]+" "+COTE[c]+" : impossible de rééquilibrer comme ça. Annule ce que tu as fait "+COTE[a.cote]+".");
          else message("Il n’y a pas de "+NOM[t][0]+" "+COTE[c]+".");
          return;
        }
        if(neg){                                           // pas d'entassement sans fin d'objets
          var nv=s[k]+op.s,nb=Math.abs(nv)+Math.abs(s[k==="x"?"u":"x"]);
          if(nb>MAXJEU&&Math.abs(nv)>Math.abs(s[k])){
            message("Il y a déjà beaucoup d’objets sur ce plateau : ce n’est sûrement pas le bon chemin. "+(a?"Annule, ou recommence (↺).":"Essaie autre chose, ou recommence (↺)."));
            return;
          }
        }
        var marques={g:{},d:{}},m=marques[c],av=copie(e),vu=copie(e),note="",paire=false,cur=s[k];
        var kn=k==="x"?"y":n2?"m":"b";                    // la clé des objets négatifs de cette sorte
        ["x","u","b","y","m"].forEach(function(z){marques.g[z]={};marques.d[z]={}});
        function premiere(cle,txt){if(!vus[cle]){vus[cle]=true;note=txt}}
        if(op.s<0&&cur>0)m[k][cur-1]="bl-part";                                  // un objet s'envole
        else if(op.s<0){vu[c][k]=cur-1;m[kn][-cur]=kn==="b"?"bl-arrive":"bl-tombe";   // un objet négatif arrive (dessiné tout de suite)
          if(kn==="b")premiere("b","Pas de poids 1 à enlever "+COTE[c]+" : on accroche un ballon, il enlève 1 (il compte pour −1).");
          else if(kn==="m")premiere("m","Pas de 1 à enlever "+COTE[c]+" : on pose un −1 (enlever 1, c’est ajouter −1).");
          else premiere("y","Pas de boîte x à enlever "+COTE[c]+" : on pose une boîte −x (enlever x, c’est ajouter −x).");
        }
        else if(cur<0){m[kn][-cur-1]="bl-eclate";m.paire={k:kn,i:-cur-1};paire=true;   // l'opposé vient annuler un objet négatif
          if(kn==="b")premiere("pb","Un poids 1 et un ballon s’annulent : 1 + (−1) = 0. Ajouter 1, c’est faire éclater un ballon !");
          else if(kn==="m")premiere("pm","Un 1 et un −1 s’annulent : 1 + (−1) = 0. Ajouter 1, c’est faire disparaître un −1 !");
          else premiere("py","Une boîte x et une boîte −x s’annulent : x + (−x) = 0. Ajouter x, c’est faire disparaître un −x !");
        }
        else{vu[c][k]=cur+1;m[k][cur]="bl-tombe"}                                  // un objet de plus
        s[k]+=op.s;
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
          if(!attente)fin();
        },paire?680:430);
      }
      function annuler(){
        if(!attente)return;
        e=attente.av;attente=null;
        dessiner();reincliner();ecrire();boutons();
        message("C’est annulé : la balance est de nouveau en équilibre.","ok");
      }
      // balance en équilibre : x est-il seul ? (ou −x seul : pas encore fini, il faut x)
      function fin(){
        var v=isole(e);
        if(v!==null){valeur(v);return}
        var c=n2&&opposeSeul(e);
        if(c&&divNeg)message("Il reste <b>−x</b> seul "+COTE[c]+" : c’est l’<b>opposé</b> de x, pas x ! "+
          "Divise les deux plateaux par <b>−1</b> (÷, puis ÷ (−1)) : chaque objet devient son opposé, et tu auras x. "+
          "(Tu peux aussi ajouter x des deux côtés.)","ok");
        else if(c)message("Il reste <b>−x</b> seul "+COTE[c]+" : c’est l’<b>opposé</b> de x, pas x ! "+
          "Pour avoir x, ajoute x d’un côté puis de l’autre (+ x), puis continue.","ok");
      }

      // partager : des deux côtés à la fois (balance en équilibre seulement). Partager un seul plateau en n groupes
      // n'a pas de sens sur la balance : c'est la comparaison des deux plateaux (chaque groupe de gauche pèse autant
      // qu'un groupe de droite) qui permet de n'en garder qu'un de chaque côté.
      // n < 0 (divNeg) : diviser par −k = remplacer chaque objet des deux plateaux par son opposé (x ↔ −x, 1 ↔ −1 :
      // les deux plateaux restent de même masse, la balance reste horizontale), puis partager en k groupes. Une seule
      // étape, notée « ÷ (−k) », et comme le partage, seulement à l'équilibre et sur les deux plateaux à la fois : on
      // divise les deux plateaux par le même nombre.
      function partager(n){
        var g=e.g,d=e.d,av=copie(e),k=Math.abs(n),dn=n<0?"diviser par "+fmt(n)+" : on ne peut pas partager ":"partager ";
        var pas=[g.x,g.u,d.x,d.u].filter(function(v){return v%k!==0});
        if(pas.length){
          var lq=[];
          [["à gauche",g],["à droite",d]].forEach(function(c){
            var x=c[1].x,u=c[1].u;
            if(x%k)lq.push((x<0?(-x)+" boîte"+(x<-1?"s":"")+" −x":pluriel(x,"boîte"))+" "+c[0]);
            if(u%k)lq.push((u<0?(n2?(-u)+" poids −1":pluriel(-u,"ballon")):pluriel(u,"poids"))+" "+c[0]);
          });
          message("On ne peut pas "+dn+lq.join(" et ")+" en "+k+" groupes égaux."+
            (n<0?" Essaie un autre nombre (le coefficient de x, par exemple).":""));
          return;
        }
        var op2={g:{x:-g.x,u:-g.u},d:{x:-d.x,u:-d.u}};                      // les opposés (si n < 0)
        var mid=n<0?op2:av;                                                  // ce qu'on partage ensuite
        function vide(){var m={g:{},d:{}};["x","u","b","y","m"].forEach(function(z){m.g[z]={};m.d[z]={}});return m}
        function cles(c,k0,v){return v<0?(k0==="x"?"y":n2?"m":"b"):k0}       // la clé des objets dessinés
        function toutes(et,cls){var m=vide();["g","d"].forEach(function(c){["x","u"].forEach(function(k0){
          var v=et[c][k0];for(var i=0;i<Math.abs(v);i++)m[c][cles(c,k0,v)][i]=cls})});return m}
        var marques=vide();
        ["g","d"].forEach(function(c){["x","u"].forEach(function(k0){
          var v=mid[c][k0],tot=Math.abs(v),garde=tot/k;
          for(var i=0;i<tot;i++)marques[c][cles(c,k0,v)][i]=i<garde?"bl-reste":"bl-part";
        })});
        g.x=mid.g.x/k;g.u=mid.g.u/k;d.x=mid.d.x/k;d.u=mid.d.u/k;
        hist.push({op:{t:"d",n:n},e:copie(e)});
        if(n<0)message(apres=(vus.dneg?"":'<span class="bl-note">Diviser par un négatif : on divise les deux plateaux par le même nombre, '+
          'donc chaque objet des <b>deux</b> plateaux devient son opposé (<span class="nw">x ↔ −x</span>, <span class="nw">1 ↔ −1</span>)'+(k>1?", puis on partage en "+k+" groupes":"")+'.</span>')+
          "Les deux plateaux sont divisés par "+fmt(n)+" : la balance reste en équilibre. ✓ ","ok");
        else message(apres="");
        vus.dneg=vus.dneg||n<0;
        // animation : (n < 0) les objets se retournent, puis les objets enlevés s'envolent, puis la balance se redessine
        occupe=true;
        var calme=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
        var sv=e,suite=[];
        if(n<0&&!calme)suite.push([av,toutes(av,"bl-flip1"),240],[op2,toutes(op2,"bl-flip2"),k>1?300:280]);
        if(k>1)suite.push([mid,marques,560]);
        ecrire();
        (function pas(i){
          if(i>=suite.length){e=sv;occupe=false;dessiner();fin();return}
          e=suite[i][0];dessiner(suite[i][1]);e=sv;
          setTimeout(function(){pas(i+1)},suite[i][2]);
        })(0);
      }

      // x est seul : l'élève choisit sa valeur
      function valeur(v){
        message((apres||"")+"La boîte x est seule sur son plateau : <b>x = ?</b>","ok");apres="";
        var cand=(neg?[v+1,v-1,-v,v+2,v-2,depart.g.u,depart.d.u,depart.g.u+depart.d.u,v*2,v+3]:
                  [v+1,v-1,v+2,v-2,depart.g.u,depart.d.u,Math.abs(depart.d.u-depart.g.u),v*2,v+3])
          .filter(function(c,i,l){return (neg?c!==0:c>0)&&c!==v&&l.indexOf(c)===i});
        var props=[v].concat(Hf.melange(cand).slice(0,3)).sort(function(a,b){return a-b});
        zB.className="choix bl-choix";zB.innerHTML="";
        props.forEach(function(p){
          zB.appendChild(bouton(fmt(p),"",function(b){
            fini=true;zB.className+=" repondu";
            [].forEach.call(zB.children,function(c,i){if(props[i]===v)c.className="bon";else if(c===b)c.className="faux"});
            var ok=p===v,n=etapes(),corr=modele(depart,divNeg);
            var verif="Vérification : "+ecrit.replace(/(\d*)x/g,function(m0,k){return (k?k+" × ":"")+(v<0?"("+fmt(v)+")":v)})+" ("+
              fmt(depart.g.x*v+depart.g.u)+" = "+fmt(depart.d.x*v+depart.d.u)+").";
            var texte="on "+corr.join(", puis ").replace(/^on /,"")+". "+verif,Texte="O"+texte.slice(1);
            var fv=fmt(v),fp=fmt(p);
            var face=v<0?(n2?(-v)+" poids −1":pluriel(-v,"ballon")+" (−1 chacun)"):pluriel(v,"poids")+" 1";
            if(!ok)termine(false,"x = "+fp,"La boîte x est en face de "+face+" : x = "+fv+". "+Texte);
            else if(n<=mini)termine(true,"x = "+fp+" en "+pluriel(n,"étape"),undefined,{verdict:"Bravo, x = "+fv+" en "+pluriel(n,"étape")+" : c’est le minimum !"});
            else termine(true,"x = "+fp+" en "+pluriel(n,"étape"),"On pouvait le faire en "+pluriel(mini,"étape")+" : "+texte,
                         {verdict:"Juste, x = "+fv+" ! Tu as fait "+pluriel(n,"étape")+", on pouvait en faire "+mini+".",montrer:true});
          }));
        });
      }

      function init(){
        e=copie(depart);hist=[{op:null,e:copie(e)}];occupe=false;attente=null;vus={};apres="";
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
  function question(a,b,c,d,mode,o){
    o=o||{};
    var dn=mode==="n2"&&!!o.divNeg,e={g:{x:a,u:b},d:{x:c,u:d}},v=(d-b)/(a-c),eq=o.ecrit||equation(e),l=modele(e,dn);
    var t="On "+l.join(", puis ").replace(/^on /,"")+".";
    if(!mode&&(b<0||d<0||v<0))mode="ballons";
    return { q:"Résous : <span class=\"nw\">"+eq+"</span>", widget:tache({gauche:{x:a,u:b},droite:{x:c,u:d},mode:mode,divNeg:dn,ecrit:o.ecrit}), r:"x = "+fmt(v),
             correction:t.charAt(0).toUpperCase()+t.slice(1), equation:eq, valeur:v, minimum:minimum(e,dn), coefs:[a,b,c,d] };
  }

  function icone(sorte){
    if(sorte==="n2")return '<svg class="fig" viewBox="0 0 120 70" width="96" aria-hidden="true">'+
      '<path d="M60 52 L48 68 H72 Z" fill="#56619a"/><rect x="14" y="48" width="92" height="5" rx="2.5" fill="#cbd5ff"/>'+
      '<path d="M8 42 H52 l-4 4 H12 Z M68 42 H112 l-4 4 H72 Z" fill="#9aa6d4"/>'+
      '<rect x="12" y="25" width="16" height="16" rx="3" fill="#818cf8"/><text x="20" y="37.5" font-size="12" font-weight="900" font-style="italic" text-anchor="middle" fill="#0b1020">x</text>'+
      '<rect x="31" y="29" width="12" height="12" rx="2" fill="#fb7185" stroke="#fff1f2" stroke-dasharray="2 1.5"/><text x="37" y="38" font-size="7.5" font-weight="900" text-anchor="middle" fill="#0b1020">−1</text>'+
      '<rect x="72" y="25" width="16" height="16" rx="3" fill="#fb7185" stroke="#fff1f2" stroke-dasharray="3 2"/><text x="80" y="37" font-size="10.5" font-weight="900" font-style="italic" text-anchor="middle" fill="#0b1020">−x</text>'+
      '<circle cx="96" cy="35" r="6" fill="#fbbf24"/><circle cx="109" cy="35" r="6" fill="#fbbf24"/></svg>';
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
  // NIVEAU 2 : objets négatifs colorés (boîtes −x, poids −1), coefficients relatifs ; solution entière non nulle,
  // éventuellement négative. Chemin modèle : faire disparaître les x du côté qui en a le moins (en ajoutant si c'est
  // −x), donc x finit toujours avec un coefficient positif ; au plus MAX objets par plateau à chaque étape.
  //   ax-b=c          a x − b = c                (5e, 4e)
  //   -x+b=c          −x + b = c                 (5e, 4e)
  //   x+b=-x+d        x + b = −x + d             (5e : a = c = 1)
  //   -ax+b=c         −a x + b = c               (3e)
  //   ax+b=-cx+d      a x + b = −c x + d         (4e, 3e)
  //   ax-b=cx-d       a x − b = c x − d          (4e, 3e ; parfois a < c : x finit à droite)
  //   -ax+b=cx-d      −a x + b = c x − d         (3e)
  //   -ax=c           −a x = c                   (4e, 3e : division par un négatif, ex. −3x = 6, −x = 2)
  //   b-ax=c          b − a x = c, écrit ainsi   (4e, 3e : 5 − 2x = 11 → − 5 puis ÷ (−2))
  // divNeg : la balance permet de diviser par un négatif (le chemin ÷ (−a) est aussi vérifié : au plus MAX objets).
  function tirerN2(h,f,neg,divNeg){
    function rel(m,M){var v;do v=h.rnd(m,M);while(!v);return v}
    for(var essai=0;essai<800;essai++){
      var a,b,c,x,d;
      x=neg?rel(-4,6):h.rnd(1,6);
      if(f==="ax-b=c"){a=h.rnd(2,4);b=-h.rnd(1,8);c=0}
      else if(f==="-x+b=c"){a=-1;b=h.rnd(1,8);c=0;x=neg?rel(-4,8):h.rnd(1,8)}
      else if(f==="-ax+b=c"){a=-h.rnd(2,4);b=h.rnd(1,9);c=0}
      else if(f==="-ax=c"){a=-h.rnd(1,5);b=0;c=0;if(a===-1&&Math.random()<.5)continue}
      else if(f==="b-ax=c"){a=-h.rnd(1,4);b=h.rnd(1,9);c=0}
      else if(f==="x+b=-x+d"){a=1;c=-1;b=h.rnd(1,6)}
      else if(f==="ax+b=-cx+d"){a=h.rnd(1,4);c=-h.rnd(1,3);b=h.rnd(0,6)}
      else if(f==="ax-b=cx-d"){a=h.rnd(1,5);c=h.rnd(1,5);b=-h.rnd(1,7);if(a===c)continue}
      else{a=-h.rnd(1,3);c=h.rnd(1,4);b=h.rnd(1,6)}                       // -ax+b=cx-d
      d=(a-c)*x+b;
      if(f==="ax-b=cx-d"||f==="-ax+b=cx-d"){if(d>=0)continue}                // un « − d » à droite
      if(f==="b-ax=c"&&d===0)continue;
      if(Math.abs(a-c)>6)continue;                                           // le bouton ÷ va jusqu'à 6 (et −6)
      var e={g:{x:a,u:b},d:{x:c,u:d}};
      if(Math.max.apply(null,etatsChemins(e,divNeg).map(encombrement))>MAX)continue;
      if(Math.abs(a-c)===1&&Math.random()<.3&&f!=="-x+b=c"&&f!=="-ax=c")continue;   // souvent un partage à faire
      if(f==="ax+b=-cx+d"&&d===0&&Math.random()<.7)continue;
      var inv=Math.random()<.25,o={divNeg:divNeg};
      if(f==="b-ax=c"){var bx=b+" − "+coef(-a)+"x";o.ecrit=inv?fmt(d)+" = "+bx:bx+" = "+fmt(d)}   // « 5 − 2x = 11 »
      return inv?question(c,d,a,b,"n2",o):question(a,b,c,d,"n2",o);
    }
    return question(2,-3,0,5,"n2",{divNeg:divNeg});
  }
  // ---------- tuto « vidéo » automatique (commun/tuto-video.js) pour chaque type ----------
  // Un exemple tiré comme la question (même gen), la balance dessinée (statique) à chaque étape, le chemin minimal
  // (celui de la correction : modele / modeleNeg), l'équation écrite à chaque étape, le piège (une opération d'un seul
  // côté : la balance penche) et la solution. Vocabulaire selon la balance : poids, ballons, objets roses (niveau 2),
  // retournement (÷ (−1)) seulement avec divNeg (4e, 3e).
  var NOMOBJ={x:[["boîte x","boîtes x"],["boîte −x","boîtes −x"]],u:[["poids 1","poids 1"],["poids −1","poids −1"]]};
  function nObj(n,t,neg,mode){
    var s=t==="u"&&neg&&mode==="ballons"?["ballon","ballons"]:NOMOBJ[t][neg?1:0];
    return n+" "+s[n>1?1:0];
  }
  // ce que l'on fait sur un plateau dont l'objet t vaut v quand on lui ajoute delta (« enlève 2 poids 1 », « accroche 3 ballons »…)
  function geste(t,v,delta,mode){
    var n=Math.abs(delta),p,q;
    if(delta<0){
      p=Math.min(n,Math.max(v,0));q=n-p;
      return (p?"enlève "+nObj(p,t,false,mode):"")+(p&&q?" et ":"")+(q?(mode==="ballons"?"accroche ":"pose ")+nObj(q,t,true,mode):"");
    }
    p=Math.min(n,Math.max(-v,0));
    return "ajoute "+nObj(n,t,false,mode)+(p?(mode==="ballons"?(n>1?" (ils font":" (il fait")+" éclater "+nObj(p,t,true,mode)+")":" (paires nulles)"):"");
  }
  function signeOp(t,delta){var n=Math.abs(delta);return (delta<0?"− ":"+ ")+(t==="x"?(n===1?"":n)+"x":n)}
  function statique(e,haut,n2,deg){
    var s=svgBalance(e,null,"balance : "+equation(e),haut,n2).replace('class="bl-svg"','class="bl-svg bl-tv"');
    if(deg){
      var dy=DX*Math.sin(deg*Math.PI/180);
      s=s.replace('<g class="bl-barre"','<g class="bl-barre" style="transform:rotate('+deg.toFixed(2)+'deg)"')
         .replace('<g class="bl-cote-g"','<g class="bl-cote-g" style="transform:translateY('+(-dy).toFixed(2)+'px)"')
         .replace('<g class="bl-cote-d"','<g class="bl-cote-d" style="transform:translateY('+dy.toFixed(2)+'px)"');
    }
    return s;
  }
  function tuto(q,mode,divNeg){
    var a=q.coefs[0],b=q.coefs[1],c=q.coefs[2],d=q.coefs[3],v=q.valeur,n2=mode==="n2";
    var e0={g:{x:a,u:b},d:{x:c,u:d}},neg=divNeg&&cheminB(e0)<cheminA(e0),e=copie(e0),ops=[];
    function masse(s){return s.x*v+s.u}
    var k=neg?Math.max(e.g.x,e.d.x):Math.min(e.g.x,e.d.x);
    if(k){var av=copie(e);e.g.x-=k;e.d.x-=k;ops.push({t:"x",delta:-k,av:av,ap:copie(e)})}
    var cX=e.g.x?"g":"d",cA=cX==="g"?"d":"g";
    if(e[cX].u){var u=e[cX].u;av=copie(e);e[cX].u=0;e[cA].u-=u;ops.push({t:"u",delta:-u,av:av,ap:copie(e)})}
    var div=e[cX].x;
    if(div!==1){av=copie(e);e[cX].x=1;e[cA].u/=div;ops.push({t:"d",n:div,av:av,ap:copie(e)})}
    var etats=[e0];ops.forEach(function(op){etats.push({g:op.ap.g,d:op.av.d},op.ap)});
    var haut=Math.min.apply(null,etats.map(function(s){return hautPile(s,n2)}));
    var fin=e.g.x?"g":"d";
    var objets=function(s){
      var l=[];
      if(s.x)l.push(nObj(Math.abs(s.x),"x",s.x<0,mode));
      if(s.u)l.push(nObj(Math.abs(s.u),"u",s.u<0,mode));
      return l.length?l.join(" et "):"rien";
    };
    var et=[{dit:"La balance est en équilibre : "+q.equation+". À gauche "+objets(e0.g)+", à droite "+objets(e0.d)+".",
      lignes:["[["+q.equation+"]]"],svg:statique(e0,haut,n2),efface:true}];
    if(n2&&(e0.g.x<0||e0.d.x<0||e0.g.u<0||e0.d.u<0))et.push({dit:"Les objets roses sont négatifs : x + (−x) = 0 et 1 + (−1) = 0, ce sont des paires nulles.",
      lignes:["x + (−x) = 0 ; 1 + (−1) = 0"]});
    else if(mode==="ballons"&&et.length<2&&(e0.g.u<0||e0.d.u<0))et.push({dit:"Un ballon tire vers le haut : il compte pour −1. Un poids et un ballon s'annulent.",
      lignes:["1 + (−1) = 0"]});
    ops.forEach(function(op,i){
      var half={g:op.ap.g,d:op.av.d},deg=angle(masse(half.d)-masse(half.g)),txt,ligne;
      if(op.t==="d"){
        var m=Math.abs(op.n);
        txt=op.n<0?"On divise par "+fmt(op.n)+" : on retourne chaque objet (x ↔ −x, 1 ↔ −1)"+(m>1?" puis on partage en "+m+" groupes":"")+"."
                  :"On partage chaque plateau en "+m+" groupes égaux et on en garde un.";
        ligne="⇔ "+equation(op.ap)+" &nbsp;(÷ "+(op.n<0?"("+fmt(op.n)+")":op.n)+" des deux côtés)";
      }else{
        var gG=geste(op.t,op.av.g[op.t],op.delta,mode),gD=geste(op.t,op.av.d[op.t],op.delta,mode),so=signeOp(op.t,op.delta);
        ligne="⇔ "+equation(op.ap)+" &nbsp;("+so+" des deux côtés)";
        txt=gG===gD?"On "+gG+" de chaque côté : la balance reste en équilibre.":"À gauche, on "+gG+" ; à droite, on "+gD+".";
      }
      if(i===0){        // le piège : la même opération d'un seul côté
        var anime=function(s,x){
          var r=deg*x,dy=DX*Math.sin(r*Math.PI/180),l=[".bl-barre",".bl-cote-g",".bl-cote-d"].map(function(c){return s.querySelector(c)});
          if(!l[0])return;
          l.forEach(function(el){el.style.transition="none"});
          l[0].style.transform="rotate("+r.toFixed(2)+"deg)";l[1].style.transform="translateY("+(-dy).toFixed(2)+"px)";l[2].style.transform="translateY("+dy.toFixed(2)+"px)";
        };
        et.push({dit:op.t==="d"?"Si on partage seulement le plateau de gauche… la balance penche !"
                    :"Si on "+gG+" seulement à gauche… la balance penche !",
          lignes:["!!Une opération d'un seul côté : la balance penche !!"],svg:statique(half,haut,n2,deg),anime:anime,dureeAnime:1.6});
        et.push({dit:op.t==="d"?"Il faut partager les DEUX plateaux : la balance revient à l'équilibre."
                    :"Il faut faire la même chose à droite"+(gD===gG?"":" : on "+gD)+". La balance revient à l'équilibre.",
          lignes:[ligne],svg:statique(op.ap,haut,n2)});
      }else et.push({dit:txt,lignes:[ligne],svg:statique(op.ap,haut,n2)});
    });
    var mg=e0.g.x*v+e0.g.u,cv=e0.g.x?e0.g:e0.d,vs=v<0?"("+fmt(v)+")":fmt(v);
    et.push({dit:"La boîte x est seule, en face de "+fmt(v)+" : x = "+fmt(v)+". Vérification : chaque côté vaut "+fmt(mg)+".",
      lignes:["{{x = "+fmt(v)+"}}","Vérif : "+(cv.x===1?vs:cv.x===-1?"−"+vs:fmt(cv.x)+" × "+vs)+(cv.u>0?" + "+cv.u:cv.u<0?" − "+(-cv.u):"")+" = "+fmt(mg)+" ✔"]});
    return {titre:"Résoudre "+q.equation+" avec la balance",r:q.r,etapes:et};
  }
  var NOMS={"x-b=c":"x − b = c","ax-b=c":"a x − b = c","ax-b=cx+d":"a x − b = c x + d","ax+b=cx-d":"a x + b = c x − d (x négatif)","x+b=c":"x + b = c","ax=c":"a x = c","ax+b=c":"a x + b = c","ax=cx+d":"a x = c x + d","ax+b=cx+d":"a x + b = c x + d",
    "-x+b=c":"−x + b = c","-ax+b=c":"−a x + b = c","x+b=-x+d":"x + b = −x + d","ax+b=-cx+d":"a x + b = −c x + d","ax-b=cx-d":"a x − b = c x − d","-ax+b=cx-d":"−a x + b = c x − d",
    "-ax=c":"−a x = c","b-ax=c":"b − a x = c"};
  // type("ax+b=c") : niveau 1 ; type("ax-b=c") : ballons ; type("ax-b=c",{niveau2:true}) : niveau 2 (objets négatifs
  // colorés), avec {niveau2:true,positif:true} pour une solution toujours positive, {niveau2:true,divNeg:true} pour
  // pouvoir diviser par un négatif (4e, 3e)
  function type(f,o){
    o=o||{};
    if(o.niveau2)return {nom:"Balance niveau 2 : "+NOMS[f]+(o.positif?"":" (x relatif)"),horsTest:true,gen:function(h){return tirerN2(h,f,!o.positif,!!o.divNeg)},
      tuto:function(h){return tuto(tirerN2(h,f,!o.positif,!!o.divNeg),"n2",!!o.divNeg)}};
    function gen(h){return /-/.test(f)?tirerNeg(h,f):tirer(h,f)}
    return {nom:"Balance : "+NOMS[f],horsTest:true,gen:gen,tuto:function(h){
      var q=gen(h),k=q.coefs;return tuto(q,k[1]<0||k[3]<0||q.valeur<0?"ballons":"",false)}};
  }

  window.BALANCE={tache:tache,question:question,type:type,icone:icone,equation:equation,minimum:minimum,
    _:{etatsChemins:etatsChemins,encombrement:encombrement,modele:modele}};   // outils (pour les tests)
})();
