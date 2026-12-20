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
//  BALANCE.tache({ gauche:{x:3,u:2}, droite:{x:0,u:11} })  → fonction widget(zone, termine, H) pour une question
//  BALANCE.question(a,b,c,d)  → question toute faite pour a x + b = c x + d (entiers ≥ 0, solution entière > 0)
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
    "@media (prefers-reduced-motion:reduce){.bl-svg .bl-part,.bl-svg .bl-reste{animation-duration:.01s}"+
      ".bl-svg .bl-barre,.bl-svg .bl-cote-g,.bl-svg .bl-cote-d{transition:none}}";
  document.head.appendChild(st);

  // ---------- écriture ----------
  function terme(x,u){                         // 3x + 2 ; x ; 7 ; 0
    var p=[];
    if(x)p.push((x===1?"":x)+"x");
    if(u||!x)p.push(String(u));
    return p.join(" + ");
  }
  function equation(e){return terme(e.g.x,e.g.u)+" = "+terme(e.d.x,e.d.u)}
  function copie(e){return {g:{x:e.g.x,u:e.g.u},d:{x:e.d.x,u:e.d.u}}}
  function pluriel(n,mot){return n+" "+mot+(n>1&&!/s$/.test(mot)?"s":"")}
  function nomOp(op){return op.t==="u"?"− "+op.n:op.t==="x"?"− "+(op.n===1?"":op.n)+"x":"÷ "+op.n}
  function isole(e){                           // x seul d'un côté, que des poids 1 de l'autre → valeur de x, sinon null
    if(e.g.x===1&&e.g.u===0&&e.d.x===0)return e.d.u;
    if(e.d.x===1&&e.d.u===0&&e.g.x===0)return e.g.u;
    return null;
  }
  // nombre minimal d'étapes : enlever les x du côté qui en a le moins, puis les poids 1 du côté des x, puis partager
  function minimum(e){
    var k=Math.min(e.g.x,e.d.x),cX=e.g.x>e.d.x?e.g:e.d;
    return (k>0?1:0)+(cX.u>0?1:0)+(Math.abs(e.g.x-e.d.x)>1?1:0);
  }
  // la résolution « modèle », pour la correction
  function modele(e0){
    var e=copie(e0),l=[],k=Math.min(e.g.x,e.d.x);
    if(k>0){e.g.x-=k;e.d.x-=k;l.push("on enlève "+(k===1?"":k)+"x des deux côtés : "+equation(e))}
    var cX=e.g.x?e.g:e.d,cA=e.g.x?e.d:e.g;
    if(cX.u>0){var u=cX.u;cX.u=0;cA.u-=u;l.push("on enlève "+u+" des deux côtés : "+equation(e))}
    if(cX.x>1){var a=cX.x;cX.x=1;cA.u/=a;l.push("on partage en "+a+" : "+equation(e))}
    return l;
  }

  // ---------- dessin ----------
  var W=360,H=212,PX=180,PY=170,DX=88,PAN=150,FOND=150,BOITE=34,GB=4,POIDS=26,GP=3,X0=12,X1=348;
  // positions des objets d'un plateau (centre du plateau en cx, fond du plateau à y = FOND) : boîtes en bas, poids au-dessus
  function places(cx,x,u){
    var res={x:[],u:[]},y=FOND-2;
    function rangs(n,taille,gap,parRang,cle){
      for(var i=0;i<n;i+=parRang){
        var k=Math.min(parRang,n-i),larg=k*taille+(k-1)*gap,x0=cx-larg/2;
        for(var j=0;j<k;j++)res[cle].push([x0+j*(taille+gap)+taille/2,y-taille/2]);
        y-=taille+gap;
      }
    }
    rangs(x,BOITE,GB,4,"x");rangs(u,POIDS,GP,5,"u");
    return res;
  }
  function objet(t,p,cls){
    var a=p[0].toFixed(1),b=p[1].toFixed(1);
    if(t==="x")return '<g class="bl-o bl-boite'+cls+'"><rect x="'+(p[0]-BOITE/2).toFixed(1)+'" y="'+(p[1]-BOITE/2).toFixed(1)+'" width="'+BOITE+'" height="'+BOITE+'" rx="5"/>'+
      '<text x="'+a+'" y="'+(p[1]+7.5).toFixed(1)+'">x</text></g>';
    return '<g class="bl-o bl-poids'+cls+'"><circle cx="'+a+'" cy="'+b+'" r="'+(POIDS/2)+'"/><text x="'+a+'" y="'+(p[1]+5.6).toFixed(1)+'">1</text></g>';
  }
  // marques : { g:{x:{i:"classe"}, u:{…}}, d:{…} } pour animer certains objets (départ, reste)
  function plateau(cote,e,marques){
    var cx=PX+(cote==="g"?-DX:DX),s=e[cote],pl=places(cx,s.x,s.u),m=(marques&&marques[cote])||{x:{},u:{}},h="";
    h+='<rect class="bl-tige" x="'+(cx-3)+'" y="'+FOND+'" width="6" height="'+(PY-FOND)+'"/>';
    h+='<path class="bl-plateau" d="M'+(cx-PAN/2)+' '+(FOND-4)+' H'+(cx+PAN/2)+' l-10 8 H'+(cx-PAN/2+10)+' Z"/>';
    pl.x.forEach(function(p,i){h+=objet("x",p,m.x[i]?" "+m.x[i]:"")});
    pl.u.forEach(function(p,i){h+=objet("u",p,m.u[i]?" "+m.u[i]:"")});
    return h;
  }
  // haut de la pile la plus haute (pour recadrer le dessin : pas de grand vide au-dessus des plateaux)
  function hautPile(e){
    return Math.min.apply(null,["g","d"].map(function(c){
      var pl=places(0,e[c].x,e[c].u),l=pl.x.map(function(p){return p[1]-BOITE/2}).concat(pl.u.map(function(p){return p[1]-POIDS/2}));
      return l.length?Math.min.apply(null,l):FOND;
    }));
  }
  function svgBalance(e,marques,label,haut){
    var y0=Math.max(0,Math.floor(haut-24));   // 24 : de quoi pencher (± 14) sans sortir du cadre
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

  // ---------- la tâche ----------
  function tache(o){
    var depart={g:{x:o.gauche.x||0,u:o.gauche.u||0},d:{x:o.droite.x||0,u:o.droite.u||0}};
    var mini=minimum(depart),haut=hautPile(depart);
    return function(zone,termine,Hf){
      Hf=Hf||FLASH.outils;
      // attente : action faite d'un seul côté, pas encore refaite en face → {t:"u"|"x", cote:"g"|"d", n:enlevés de ce côté,
      //   m:enlevés en face, av:état avant} ; null si la balance est en équilibre
      var e,hist,occupe,attente,inclin=0,debut=Date.now(),fini=false;
      var sol=(depart.d.u-depart.g.u)/(depart.g.x-depart.d.x);      // masse d'une boîte x (pour l'angle)
      zone.className="widget bl";
      zone.innerHTML='<p class="bl-aide">Enlève des objets d’<b>un</b> plateau (boutons, ou touche un objet), puis fais la même chose sur l’autre, '+
        'jusqu’à avoir <b>une boîte x seule</b> sur un plateau.</p>'+
        '<div class="bl-dessin"></div><div class="bl-eqs" aria-live="polite"></div><div class="bl-msg" aria-live="polite"></div><div class="bl-zone"></div>'+
        '<div class="bl-pied-txt"><span class="bl-compte"></span></div>';
      var zD=zone.querySelector(".bl-dessin"),zE=zone.querySelector(".bl-eqs"),zM=zone.querySelector(".bl-msg"),zB=zone.querySelector(".bl-zone");
      var COTE={g:"à gauche",d:"à droite"},NOM={u:["poids 1","poids 1"],x:["boîte x","boîtes x"]};
      function quoi(t,n){return n+" "+NOM[t][n>1?1:0]}
      function autre(c){return c==="g"?"d":"g"}

      function etapes(){return hist.length-1}
      function masse(c){return e[c].x*sol+e[c].u}
      function dessiner(marques){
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
        zB.className="bl-boutons";zB.innerHTML="";
        [["u","1"],["x","x"]].forEach(function(r){
          ["g","d"].forEach(function(c){
            var bloque=attente&&attente.t!==r[0];
            zB.appendChild(bouton('<b>− '+r[1]+'</b><small>'+COTE[c]+'</small>',"bl-moins"+r[1]+"-"+c+(bloque?" bl-bloque":""),function(){enlever(r[0],c)}));
          });
        });
        zB.appendChild(bouton('<b>÷</b><small>partager en groupes</small>',"bl-partager"+(attente?" bl-bloque":""),function(){
          if(attente){rappel(true);return}groupes()}));
        zB.appendChild(bouton('<b>↺</b><small>recommencer</small>',"bl-sec bl-recommencer",function(){init();message("On recommence depuis le début.","ok")}));
        if(attente)zB.appendChild(bouton('<b>↶ Annuler</b><small>remettre ce que j’ai enlevé '+COTE[attente.cote]+'</small>',"bl-annuler-op",annuler));
      }
      function groupes(){
        message("");
        zB.className="bl-boutons bl-groupes";zB.innerHTML="<p>Partager chaque plateau en combien de groupes égaux ?</p>";
        [2,3,4,5,6].forEach(function(n){zB.appendChild(bouton("<b>"+n+"</b>","bl-n"+n,function(){boutons();agir("d",n)}))});
        zB.appendChild(bouton("Annuler","bl-sec bl-annuler",boutons));
      }
      // toucher un objet sur un plateau = l'enlever de ce plateau
      zD.addEventListener("click",function(ev){
        var o=ev.target.closest&&ev.target.closest(".bl-o"),c=o&&o.closest(".bl-cote-g,.bl-cote-d");
        if(!o||!c||fini||occupe||Date.now()-debut<400||!zB.classList.contains("bl-boutons")||zB.classList.contains("bl-groupes"))return;
        enlever(o.classList.contains("bl-boite")?"x":"u",c.classList.contains("bl-cote-g")?"g":"d");
      });

      // message tant que la balance penche
      function rappel(bloque){
        var a=attente,reste=a.n-a.m,f=COTE[autre(a.cote)];
        message((bloque?"D’abord, rééquilibre la balance ! ":"La balance n’est plus en équilibre ! ")+
          "Tu as enlevé "+quoi(a.t,a.n)+" "+COTE[a.cote]+" : fais la même chose de l’autre côté "+
          "(encore "+quoi(a.t,reste)+" à enlever "+f+"), ou annule.","bl-penche");
      }
      // enlever un objet (t = "u" ou "x") d'UN plateau
      function enlever(t,c){
        var a=attente;
        if(a&&a.t!==t){rappel(true);return}
        if(!e[c][t]){
          if(a&&c!==a.cote)message("Il n’y a plus de "+NOM[t][1]+" "+COTE[c]+" : impossible de rééquilibrer comme ça. Annule ce que tu as fait "+COTE[a.cote]+".");
          else message("Il n’y a pas de "+NOM[t][0]+" "+COTE[c]+".");
          return;
        }
        var marques={g:{x:{},u:{}},d:{x:{},u:{}}};
        marques[c][t][e[c][t]-1]="bl-part";
        if(!a)a=attente={t:t,cote:c,n:0,m:0,av:copie(e)};
        if(c===a.cote)a.n++;else a.m++;
        var av=copie(e);e[c][t]--;
        var equilibre=a.m===a.n;
        if(equilibre){                                     // même chose des deux côtés : une étape de plus
          attente=null;
          var der=hist[hist.length-1];
          if(der.op&&der.op.t===t){der.op.n+=a.n;der.e=copie(e)}   // plusieurs « − 1 » de suite : une seule étape
          else hist.push({op:{t:t,n:a.n},e:copie(e)});
        }
        // animation : l'objet s'envole, puis la balance se redessine et s'incline (ou se redresse)
        occupe=true;
        var sv=e;e=av;dessiner(marques);e=sv;ecrire();boutons();
        if(equilibre)message("Équilibre retrouvé : tu as enlevé "+quoi(t,a.n)+" de chaque côté. ✓","ok");
        else if(a.m===0&&!e[autre(c)][t])message("La balance penche, et il n’y a pas de "+NOM[t][0]+" "+COTE[autre(c)]+
          " pour faire la même chose : annule.","bl-penche");
        else rappel();
        setTimeout(function(){
          occupe=false;
          dessiner();reincliner();
          if(!attente){var v=isole(e);if(v!==null)valeur(v)}
        },430);
      }
      function annuler(){
        if(!attente)return;
        e=attente.av;attente=null;
        dessiner();reincliner();ecrire();boutons();
        message("C’est annulé : la balance est de nouveau en équilibre.","ok");
      }

      // partager : toujours des deux côtés à la fois (balance en équilibre seulement)
      function agir(t,n){
        var g=e.g,d=e.d,av=copie(e),marques={g:{x:{},u:{}},d:{x:{},u:{}}};
        var pas=[g.x,g.u,d.x,d.u].filter(function(v){return v%n!==0});
        if(pas.length){
          var lq=[];
          [["à gauche",g],["à droite",d]].forEach(function(c){
            if(c[1].x%n)lq.push(pluriel(c[1].x,"boîte")+" "+c[0]);
            if(c[1].u%n)lq.push(pluriel(c[1].u,"poids")+" "+c[0]);
          });
          message("On ne peut pas partager "+lq.join(" et ")+" en "+n+" groupes égaux.");
          return;
        }
        message("");
        ["g","d"].forEach(function(c){["x","u"].forEach(function(k){
          var tot=av[c][k],garde=tot/n;
          for(var i=0;i<tot;i++)marques[c][k][i]=i<garde?"bl-reste":"bl-part";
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
        var cand=[v+1,v-1,v+2,v-2,depart.g.u,depart.d.u,Math.abs(depart.d.u-depart.g.u),v*2,v+3].filter(function(c,i,l){return c>0&&c!==v&&l.indexOf(c)===i});
        var props=[v].concat(Hf.melange(cand).slice(0,3)).sort(function(a,b){return a-b});
        zB.className="choix bl-choix";zB.innerHTML="";
        props.forEach(function(p){
          zB.appendChild(bouton(String(p),"",function(b){
            fini=true;zB.className+=" repondu";
            [].forEach.call(zB.children,function(c,i){if(props[i]===v)c.className="bon";else if(c===b)c.className="faux"});
            var ok=p===v,n=etapes(),corr=modele(depart);
            var verif="Vérification : "+equation(depart).replace(/(\d*)x/g,function(m0,k){return (k?k+" × ":"")+v})+" ("+
              (depart.g.x*v+depart.g.u)+" = "+(depart.d.x*v+depart.d.u)+").";
            var texte="on "+corr.join(", puis ").replace(/^on /,"")+". "+verif,Texte="O"+texte.slice(1);
            if(!ok)termine(false,"x = "+p,"La boîte x est en face de "+pluriel(v,"poids")+" 1 : x = "+v+". "+Texte);
            else if(n<=mini)termine(true,"x = "+p+" en "+pluriel(n,"étape"),undefined,{verdict:"Bravo, x = "+v+" en "+pluriel(n,"étape")+" : c’est le minimum !"});
            else termine(true,"x = "+p+" en "+pluriel(n,"étape"),"On pouvait le faire en "+pluriel(mini,"étape")+" : "+texte,
                         {verdict:"Juste, x = "+v+" ! Tu as fait "+pluriel(n,"étape")+", on pouvait en faire "+mini+".",montrer:true});
          }));
        });
      }

      function init(){
        e=copie(depart);hist=[{op:null,e:copie(e)}];occupe=false;attente=null;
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
    return { q:"Résous : <span class=\"nw\">"+eq+"</span>", widget:tache({gauche:{x:a,u:b},droite:{x:c,u:d}}), r:"x = "+v,
             correction:t.charAt(0).toUpperCase()+t.slice(1), equation:eq, valeur:v, minimum:minimum(e) };
  }

  function icone(){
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
  var NOMS={"x+b=c":"x + b = c","ax=c":"a x = c","ax+b=c":"a x + b = c","ax=cx+d":"a x = c x + d","ax+b=cx+d":"a x + b = c x + d"};
  function type(f){return {nom:"Balance : "+NOMS[f],horsTest:true,gen:function(h){return tirer(h,f)}}}

  window.BALANCE={tache:tache,question:question,type:type,icone:icone,equation:equation,minimum:minimum};
})();
