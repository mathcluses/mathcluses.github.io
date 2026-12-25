// ============================================================================
//  ATELIER DE GÉOMÉTRIE (6e) : RÈGLE, ÉQUERRE, COMPAS, RAPPORTEUR, POINTS
//  À charger après flash.js : <script src="../commun/geo.js"></script>
//
//  GEO.tache({...}) renvoie un « widget » pour une question du moteur :
//     { q: "Trace la perpendiculaire à (d) passant par A.", r: "…", widget: GEO.tache({...}) }
//  La figure est en centimètres (1 unité = 1 cm). L'élève prend les instruments qu'il veut (boutons en haut),
//  les déplace (les prendre par l'intérieur et glisser), les fait tourner (poignée ⟳), puis :
//   • en partant d'un bord de la règle ou de l'équerre (bande juste dehors) : toucher = placer un point,
//     rester appuyé ou glisser le long du bord = tracer (glisser en travers du bord déplace l'instrument) ;
//   • au compas : choisit l'écartement, touche le centre, fait glisser la mine pour tracer (puis le compas se range) ;
//   • relie deux points sans outil : toucher A puis C, ou glisser de A à C ;
//   • place un point (outil Point) : il s'accroche aux points et aux intersections proches.
//  Les instruments sont un peu « aimantés » : ils s'alignent sur les droites et passent par les points
//  quand ils en sont très près (comme quand on cale l'équerre à la main).
//  Pensé pour le doigt sur téléphone (idées reprises des logiciels de géométrie sur tablette) :
//   • une LOUPE apparaît au-dessus du doigt pendant un geste précis (tracer, poser la pointe, placer un point),
//     avec un anneau vert sur le point où ça s'accroche ;
//   • un BANDEAU dans la figure dit l'étape suivante (compas : pointe → écartement → crayon) et la mesure en direct
//     (longueur du trait, écartement, inclinaison de l'instrument) ;
//   • ZOOM à deux doigts sur la figure (la page ne bouge pas), bouton ⤢ pour revenir ; un 2e doigt annule le geste en cours ;
//   • ↶ Annuler / ↷ Refaire (un tracé effacé en le touchant revient avec ↶) ;
//   • quand on prend un outil, la page défile pour montrer toute la figure ; placer un point : appuyer, ajuster, lâcher.
//
//  Description d'une tâche :
//   donnees : { points:{A:[x,y],…}, droites:[{nom:"(d)",p:[x,y],q:[x,y]}], segments:[["A","B"]], cercles:[{c:[x,y],r:2}] }
//   outils  : ["regle","equerre","compas","rapporteur","point"] (ceux que l'élève peut prendre)
//   placer  : ["C","D"] noms des points que l'élève doit placer (dans l'ordre)
//   verifier: function(e, G) → nombre d'« écarts » : ≤ 1 juste, ≤ 2 juste mais pas très précis, au-delà faux
//             (e : ce que l'élève a fait {traits, arcs, points} ; G : outils de calcul ci-dessous)
//   corrige : { points:{nom:[x,y]}, droites:[[p,q]], cercles:[[c,r]], segments:[[p,q]] } (dessiné en pointillés verts)
//   choix, r : (facultatif) l'élève répond en touchant une proposition (par exemple après avoir mesuré à la règle)
//   repere  : (facultatif) {origine:[x,y]} repère gradué en cm (origine en bas à gauche, y vers le haut) pour placer
//             des points par leurs coordonnées : affiché quand on place un point, caché pendant qu'on trace
//             (instrument sorti, compas, trait à main levée) ; zone.geo.repere(true|false) l'allume ou l'éteint
// ============================================================================
(function(){
  var NS="http://www.w3.org/2000/svg",W=10,Hh=7.5,TOL=.35,TOL_ANG=4;   // tolérances larges (doigt, petit écran) : 3,5 mm et 4°
  var ZOOM_MAX=3,nScenes=0;

  // ---------- Calcul ----------
  var V={
    add:function(a,b){return [a[0]+b[0],a[1]+b[1]]},sub:function(a,b){return [a[0]-b[0],a[1]-b[1]]},
    mul:function(a,k){return [a[0]*k,a[1]*k]},dot:function(a,b){return a[0]*b[0]+a[1]*b[1]},
    len:function(a){return Math.hypot(a[0],a[1])},dist:function(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1])},
    unit:function(a){var l=Math.hypot(a[0],a[1])||1;return [a[0]/l,a[1]/l]},
    rot:function(a,deg){var t=deg*Math.PI/180,c=Math.cos(t),s=Math.sin(t);return [a[0]*c-a[1]*s,a[0]*s+a[1]*c]},
    ang:function(a){return Math.atan2(a[1],a[0])*180/Math.PI},
    // distance d'un point à une droite (p, q)
    distDroite:function(m,p,q){var u=V.unit(V.sub(q,p));return Math.abs((m[0]-p[0])*u[1]-(m[1]-p[1])*u[0])},
    projete:function(m,p,q){var u=V.unit(V.sub(q,p));return V.add(p,V.mul(u,V.dot(V.sub(m,p),u)))},
    // écart d'angle entre deux directions (droites : modulo 180°)
    ecartAngle:function(u,v){var d=Math.abs(V.ang(u)-V.ang(v))%180;return Math.min(d,180-d)},
    symetrique:function(m,p,q){var h=V.projete(m,p,q);return V.sub(V.mul(h,2),m)}
  };
  // intersections : droites (traits prolongés ou non) et cercles
  function interDroites(a,b){
    var r=V.sub(a[1],a[0]),s=V.sub(b[1],b[0]),d=r[0]*s[1]-r[1]*s[0];if(Math.abs(d)<1e-9)return [];
    var t=((b[0][0]-a[0][0])*s[1]-(b[0][1]-a[0][1])*s[0])/d,u=((b[0][0]-a[0][0])*r[1]-(b[0][1]-a[0][1])*r[0])/d;
    if((a.segment&&(t<-.02||t>1.02))||(b.segment&&(u<-.02||u>1.02)))return [];
    return [V.add(a[0],V.mul(r,t))];
  }
  function interDroiteCercle(a,c){
    var d=V.unit(V.sub(a[1],a[0])),f=V.sub(a[0],c.c),B=V.dot(f,d),C=V.dot(f,f)-c.r*c.r,D=B*B-C;if(D<0)return [];
    return [-B-Math.sqrt(D),-B+Math.sqrt(D)].map(function(t){return V.add(a[0],V.mul(d,t))}).filter(function(p){return surArc(p,c)&&(!a.segment||surSegment(p,a))});
  }
  function interCercles(a,b){
    var d=V.dist(a.c,b.c);if(d<1e-9||d>a.r+b.r||d<Math.abs(a.r-b.r))return [];
    var x=(d*d+a.r*a.r-b.r*b.r)/(2*d),h=Math.sqrt(Math.max(0,a.r*a.r-x*x)),u=V.unit(V.sub(b.c,a.c)),m=V.add(a.c,V.mul(u,x)),n=[-u[1],u[0]];
    return [V.add(m,V.mul(n,h)),V.sub(m,V.mul(n,h))].filter(function(p){return surArc(p,a)&&surArc(p,b)});
  }
  function surSegment(p,s){var l=V.dist(s[0],s[1]);return V.dist(p,s[0])<=l+.05&&V.dist(p,s[1])<=l+.05}
  function surArc(p,c){                              // un arc : centre, rayon, angle de départ, balayage (degrés)
    if(c.plein||Math.abs(c.bal||360)>=359)return true;
    var a=(V.ang(V.sub(p,c.c))-c.a0)%360;if(a<0)a+=360;
    return c.bal>=0?a<=c.bal+3:(360-a)<=-c.bal+3||a<3;
  }

  function el(tag,attrs,parent){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e}
  function f(x){return (+x).toFixed(3)}
  function cm(x){return FLASH.outils.nb(Math.round(x*10)/10)+" cm"}

  // ---------- LES INSTRUMENTS ----------
  // Chaque instrument : position du pivot (x, y), angle (degrés), dessin local, bords pour tracer, poignée pour tourner.
  var INSTRUMENTS={
    regle:{ nom:"Règle", pivot:[.15,6.5], angle:0,
      dessin:function(g){
        el("rect",{x:-.3,y:0,width:10.6,height:1.2,rx:.08,class:"gi-corps"},g);
        for(var i=0;i<=100;i++){var x=i/10,h=i%10===0?.38:i%5===0?.26:.15;el("line",{x1:x,y1:0,x2:x,y2:h,class:"gi-grad"},g);
          if(i%10===0)el("text",{x:x,y:.68,class:"gi-num"},g).textContent=i/10}
      },
      bords:[{a:[-.3,0],b:[10.3,0],n:[0,-1],zero:.3}], poignees:[[9.55,1.15],[.65,1.15]] },   // zero : où est le 0 (les traits s’arrêtent au mm) ; poignées sur le bord du bas (on trace en haut)
    // équerre d'écolier : angle droit en (0, 0), côtés de 6 cm (vers la droite) et 4,5 cm (vers le haut),
    // GRADUÉS TOUS LES DEUX en cm et mm à partir du sommet de l'angle droit (même échelle que la règle : 1 unité = 1 cm).
    // Tout l'intérieur (trou compris) sert à la prendre pour la déplacer ; on trace en partant du bord (bande juste dehors).
    // Poignées ⟳ à cheval sur le grand côté (l'hypoténuse), loin des bords où l'on trace.
    equerre:{ nom:"Équerre", pivot:[2.4,6.4], angle:0,
      dessin:function(g){
        el("path",{d:"M0 0 L6 0 L0 -4.5 Z",class:"gi-corps"},g);
        el("path",{d:"M.95 -.85 L3.95 -.85 L.95 -3.1 Z",class:"gi-trou"},g);
        el("path",{d:"M0 -.62 H.62 V0",class:"gi-angle"},g);           // l'angle droit (en jaune), au zéro des deux côtés
        for(var i=0;i<=57;i++){var x=i/10,h=i%10===0?.36:i%5===0?.25:.14;el("line",{x1:x,y1:0,x2:x,y2:-h,class:"gi-grad"},g);
          if(i%10===0&&i)el("text",{x:x,y:-.5,class:"gi-num gi-petit"},g).textContent=i/10}
        for(var j=1;j<=40;j++){var y=-j/10,w=j%10===0?.36:j%5===0?.25:.14;el("line",{x1:0,y1:y,x2:w,y2:y,class:"gi-grad"},g);
          if(j%10===0)el("text",{x:.56,y:y+.1,class:"gi-num gi-petit"},g).textContent=j/10}
        el("text",{x:.3,y:-.3,class:"gi-num gi-petit gi-zero"},g).textContent="0";
        el("text",{x:1.95,y:-1.6,class:"gi-prendre"},g).textContent="✥";   // « prends-moi ici pour me déplacer »
      },
      bords:[{a:[0,0],b:[6,0],n:[0,1],zero:0},{a:[0,0],b:[0,-4.5],n:[-1,0],zero:0}], poignees:[[4.68,-1.37],[1.68,-3.62]] },
    rapporteur:{ nom:"Rapporteur", pivot:[5,7], angle:0,
      dessin:function(g){
        el("path",{d:"M-4.3 0 A4.3 4.3 0 0 1 4.3 0 Z",class:"gi-corps"},g);
        el("path",{d:"M-2.4 0 A2.4 2.4 0 0 1 2.4 0 Z",class:"gi-trou"},g);
        for(var d=0;d<=180;d++){var t=d*Math.PI/180,c=Math.cos(t),s=-Math.sin(t),h=d%10===0?.4:d%5===0?.25:.13;
          el("line",{x1:f(4.3*c),y1:f(4.3*s),x2:f((4.3-h)*c),y2:f((4.3-h)*s),class:"gi-grad"},g);
          if(d%10===0){el("text",{x:f(3.6*c),y:f(3.6*s+.1),class:"gi-num gi-petit"},g).textContent=d;
                       el("text",{x:f(3.05*c),y:f(3.05*s+.1),class:"gi-num gi-petit gi-int"},g).textContent=180-d}}
        el("line",{x1:-4.3,y1:0,x2:4.3,y2:0,class:"gi-grad"},g);
        el("path",{d:"M0 -.35 V.0 M-.25 0 H.25",class:"gi-angle"},g);
      },
      bords:[], poignees:[[-3.3,-.55],[3.3,-.55]] }
  };

  // ---------- LE COMPAS (dessin partagé avec les tutos) ----------
  // Un vrai compas : pointe en métal (à gauche), tête avec sa poignée (en haut), crayon (à droite).
  // maj(P, M) : P = bout de la pointe, M = bout de la mine. R : rayon des zones à toucher (rien dans les tutos).
  function dessinCompas(g,R){
    var o={};
    function pt(p){return f(p[0])+" "+f(p[1])}
    function poly(l){return "M"+l.map(pt).join(" L")+" Z"}
    function seg(e,a,b){e.setAttribute("x1",f(a[0]));e.setAttribute("y1",f(a[1]));e.setAttribute("x2",f(b[0]));e.setAttribute("y2",f(b[1]))}
    var ai=el("line",{class:"gc-aiguille"},g),jg=el("path",{class:"gc-jambe"},g),jd=el("path",{class:"gc-jambe"},g),
        cc=el("path",{class:"gc-cr-corps"},g),cb=el("path",{class:"gc-cr-bois"},g),cmi=el("path",{class:"gc-cr-mine"},g),bg=el("path",{class:"gc-bague"},g),
        po=el("line",{class:"gc-poignee"},g),ch=el("circle",{r:.2,class:"gc-charniere"},g),bt=el("circle",{r:.3,class:"gc-bouton"},g),fl=el("text",{class:"gc-fleche"},g),
        aP=el("circle",{r:.32,class:"gc-anneau gc-anP"},g),aM=el("circle",{r:.36,class:"gc-anneau gc-anM"},g),et=el("text",{class:"gi-ouv"},g);
    fl.textContent="↔";
    if(R){o.zP=el("circle",{r:R,class:"gc-z gc-zP"},g);o.zC=el("line",{class:"gc-z gc-zC","stroke-width":R*1.7},g);o.zM=el("circle",{r:R*.8,class:"gc-z gc-zM"},g);o.zT=el("circle",{r:R*1.15,class:"gc-z gc-zT"},g)}
    function rond(e,p){e.setAttribute("cx",f(p[0]));e.setAttribute("cy",f(p[1]))}
    o.maj=function(P,M){
      var d=V.dist(P,M),u=d>1e-6?V.unit(V.sub(M,P)):[1,0];
      var L=Math.max(4.1,d*.62),h=Math.sqrt(Math.max(.36,L*L-d*d/4)),m=V.mul(V.add(P,M),.5);
      // la tête est toujours AU-DESSUS du milieu (vu de face) : le compas ne se retourne pas quand on trace.
      // Les jambes raccourcissent s'il manque de place en haut ; tout en haut de la figure seulement, la tête passe dessous.
      var haut=m[1]-1.25,bas=Hh-m[1]-1.25;
      if(o.bas&&haut>1.6)o.bas=false;else if(!o.bas&&haut<.6&&bas>haut)o.bas=true;
      var n=o.bas?[0,1]:[0,-1];h=Math.max(.6,Math.min(h,o.bas?bas:haut));
      var H=V.add(m,V.mul(n,h));
      function jambe(X,bout){var w=V.unit(V.sub(X,H)),q=[-w[1],w[0]],B=V.sub(X,V.mul(w,bout));
        return {w:w,q:q,B:B,d:poly([V.add(H,V.mul(q,.13)),V.add(B,V.mul(q,.08)),V.sub(B,V.mul(q,.08)),V.sub(H,V.mul(q,.13))])}}
      var a=jambe(P,.6);jg.setAttribute("d",a.d);seg(ai,a.B,P);
      var b=jambe(M,1.2),w=b.w,q=b.q,c1=V.sub(M,V.mul(w,.34)),k=.1;jd.setAttribute("d",b.d);
      cc.setAttribute("d",poly([V.add(b.B,V.mul(q,k)),V.add(c1,V.mul(q,k)),V.sub(c1,V.mul(q,k)),V.sub(b.B,V.mul(q,k))]));
      cb.setAttribute("d",poly([V.add(c1,V.mul(q,k)),M,V.sub(c1,V.mul(q,k))]));
      var c2=V.sub(M,V.mul(w,.12));cmi.setAttribute("d",poly([V.add(c2,V.mul(q,.036)),M,V.sub(c2,V.mul(q,.036))]));
      var b1=V.sub(b.B,V.mul(w,.06)),b2=V.add(b.B,V.mul(w,.14));
      bg.setAttribute("d",poly([V.add(b1,V.mul(q,.13)),V.add(b2,V.mul(q,.13)),V.sub(b2,V.mul(q,.13)),V.sub(b1,V.mul(q,.13))]));
      var G=V.add(H,V.mul(n,.62));seg(po,H,G);rond(ch,H);rond(bt,G);
      fl.setAttribute("x",f(G[0]));fl.setAttribute("y",f(G[1]+.11));fl.setAttribute("transform","rotate("+f(V.ang(u))+" "+f(G[0])+" "+f(G[1])+")");
      rond(aP,P);rond(aM,M);
      var t=V.add(G,V.mul(n,.5));et.setAttribute("x",f(t[0]));et.setAttribute("y",f(t[1]+.12));et.textContent=cm(d);
      if(R){rond(o.zP,P);rond(o.zM,M);seg(o.zC,V.sub(M,V.mul(w,2.1)),V.sub(M,V.mul(w,R*.8+.05)));rond(o.zT,V.add(H,V.mul(n,.35)))}
      o.P=P;o.M=M;o.H=H;o.G=G;
    };
    return o;
  }

  // ---------- LE WIDGET ----------
  function tache(T){
    GEO.derniere=T;                                  // (pour les vérifications automatiques des générateurs)
    return function(zone,termine){
      zone.innerHTML="";
      // (Géométrie libre, 6eme/geometrie-libre : feuille plus grande, zoom plus fort, figure reprise d'une sauvegarde ;
      //  sans ces réglages, rien ne change pour les questions)
      var W=T.largeur||GEO.W,Hh=T.hauteur||GEO.H,ZM=T.zoomMax||ZOOM_MAX;
      var outils=T.outils||[],aPlacer=(T.placer||[]).slice(),fait=false;
      var etat=T.etat||{traits:[],arcs:[],points:[]},histoire=[],refaire=[];
      // histoire : ce que l'élève a fait, dans l'ordre ({k:"traits"|"arcs"|"points", item, efface?, i?}) pour ↶ Annuler et ↷ Refaire
      function noter(k,item){if(T.nouveau)T.nouveau(k,item);histoire.push({k:k,item:item});refaire=[];majAnnul()}
      function oublier(k,item){var i=etat[k].indexOf(item);if(i>=0)etat[k].splice(i,1);
        for(var j=histoire.length-1;j>=0;j--)if(histoire[j].item===item){histoire.splice(j,1);break}majAnnul()}
      var D=T.donnees||{},PTS=D.points||{};
      zone.geo={tache:T,etat:etat,repere:function(on){repOn=!!on;majRepere()}};                    // (pour les vérifications automatiques : la tâche affichée et ce que l'élève a fait)
      // ----- barre d'outils -----
      var barre=document.createElement("div");barre.className="gb-barre";zone.appendChild(barre);
      function bouton(txt,titre,fn){var b=document.createElement("button");b.type="button";b.className="gb-b";b.innerHTML=txt;b.title=titre;
        b.addEventListener("click",function(e){e.stopPropagation();if(!fait)fn(b)});barre.appendChild(b);return b}
      // ----- dessin -----
      // la figure est dans un cadre qui porte aussi : le bandeau d'aide (étape suivante, mesure en direct),
      // la loupe (au-dessus du doigt) et le bouton qui remet le zoom à 100 %
      var cadre=document.createElement("div");cadre.className="gb-cadre";zone.appendChild(cadre);
      // avec un repère, une petite marge à gauche pour voir l'axe des ordonnées en entier (graduations comprises)
      var X0=T.repere&&(T.repere.origine||[0])[0]<.6?-.6:0,WF=W-X0;
      var svg=el("svg",{viewBox:f(X0)+" 0 "+f(WF)+" "+Hh,class:"gb-svg"});cadre.appendChild(svg);
      var idScene="gb-scene-"+(++nScenes),scene=el("g",{id:idScene},svg);
      el("rect",{x:X0,y:0,width:WF,height:Hh,class:"gb-fond"},scene);
      var gGrille=el("g",{},scene);for(var gx=1;gx<W;gx++)el("line",{x1:gx,y1:0,x2:gx,y2:Hh,class:"gb-grille"},gGrille);
      for(var gy=1;gy<Hh;gy++)el("line",{x1:X0,y1:gy,x2:W,y2:gy,class:"gb-grille"},gGrille);
      // repère (T.repere) : axes gradués tous les 1 cm, sur les lignes de la grille
      var gRep=null,repOn=!!T.repere,traceMain=false;
      if(T.repere){
        var RO=T.repere.origine||[0,Hh],ox=RO[0],oy=RO[1],k;gRep=el("g",{class:"gb-repere"},scene);
        el("path",{d:"M"+f(ox)+" "+f(Hh)+" V.12 M"+f(ox-.13)+" .34 L"+f(ox)+" .1 L"+f(ox+.13)+" .34 M0 "+f(oy)+" H"+f(W-.12)+" M"+f(W-.34)+" "+f(oy-.13)+" L"+f(W-.1)+" "+f(oy)+" L"+f(W-.34)+" "+f(oy+.13),class:"gb-rep-axe"},gRep);
        for(k=Math.ceil(-ox);ox+k<W-.4;k++)if(k){el("path",{d:"M"+f(ox+k)+" "+f(oy-.09)+" V"+f(oy+.09),class:"gb-rep-axe"},gRep);
          el("text",{x:f(ox+k),y:f(oy+.38),class:"gb-rep-num","text-anchor":"middle"},gRep).textContent=k}
        for(k=Math.ceil(oy-Hh);oy-k>.4;k++)if(k){el("path",{d:"M"+f(ox-.09)+" "+f(oy-k)+" H"+f(ox+.09),class:"gb-rep-axe"},gRep);
          el("text",{x:f(ox+.16),y:f(oy-k+.11),class:"gb-rep-num"},gRep).textContent=k}
        el("text",{x:f(ox+.12),y:f(oy+.38),class:"gb-rep-num"},gRep).textContent="0";   // (pas « O » : beaucoup de figures ont un point O)
      }
      // visible pour placer un point (outil Point, ou rien en main) ; caché quand on trace
      function majRepere(){if(!gRep)return;var trace=traceMain||(typeof modeCompas!=="undefined"&&modeCompas)||Object.keys(instr||{}).some(function(n){return instr[n].visible});
        gRep.classList.toggle("hide",!repOn||(trace&&!modePoint))}
      // les tracés de l'élève sont AU-DESSUS des instruments (sinon le trait le long d'un bord est caché par l'instrument)
      var gDonnees=el("g",{},scene),gInstr=el("g",{},scene),gEleve=el("g",{class:"gb-eleve"},scene),gCorr=el("g",{class:"gb-corr"},scene),gHaut=el("g",{class:"gb-eleve"},scene);
      // point d'accroche repéré pendant un geste (anneau vert) et aperçu du point qu'on va placer
      var gAccroche=el("circle",{r:.26,class:"gb-accroche hide"},gHaut);
      var gApercu=el("g",{class:"gb-apercu hide"},gHaut);
      el("path",{d:"M-.16 -.16 L.16 .16 M-.16 .16 L.16 -.16"},gApercu);
      function accrocheVue(q){if(!q){gAccroche.classList.add("hide");return}gAccroche.classList.remove("hide");gAccroche.setAttribute("cx",f(q[0]));gAccroche.setAttribute("cy",f(q[1]))}
      function apercu(p){if(!p){gApercu.classList.add("hide");return}gApercu.classList.remove("hide");gApercu.setAttribute("transform","translate("+f(p[0])+" "+f(p[1])+")")}

      // ----- bandeau d'aide dans la figure : ce qu'il faut faire maintenant, ou la mesure pendant un geste -----
      var bandeau=document.createElement("div");bandeau.className="gb-etat hide";bandeau.setAttribute("aria-live","polite");cadre.appendChild(bandeau);
      var texteBase="",texteGeste="";
      function majBandeau(){var t=texteGeste||texteBase;bandeau.innerHTML=t;bandeau.classList.toggle("hide",!t||fait)}
      function dire(t){texteGeste=t||"";majBandeau()}
      // le bandeau descend en bas de la figure quand le doigt travaille en haut (pour ne rien cacher)
      function bandeauSelon(p){var v=vue();bandeau.classList.toggle("gb-etat-bas",!!p&&(p[1]-v[1])<v[3]*.3)}

      // ----- la loupe : un rond qui montre, agrandi, ce qui est sous le doigt (comme sur les téléphones) -----
      var loupe=document.createElement("div");loupe.className="gb-loupe hide";cadre.appendChild(loupe);
      var lsvg=el("svg",{class:"gb-loupe-svg"});loupe.appendChild(lsvg);
      var luse=el("use",{},lsvg);luse.setAttribute("href","#"+idScene);luse.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href","#"+idScene);
      var lcroix=el("path",{class:"gb-loupe-croix","vector-effect":"non-scaling-stroke"},lsvg);
      var doigt=null,LOUPE_PX=104,LOUPE_K=2;               // doigt : position du doigt sur l'écran (pixels)
      function montrerLoupe(c){
        if(!TACTILE||!c||!doigt){loupe.classList.add("hide");return}
        var m=svg.getScreenCTM(),echelle=m?m.a:30,rc=LOUPE_PX/2/(echelle*LOUPE_K),R=cadre.getBoundingClientRect();
        lsvg.setAttribute("viewBox",f(c[0]-rc)+" "+f(c[1]-rc)+" "+f(2*rc)+" "+f(2*rc));
        var s=rc*.28;lcroix.setAttribute("d","M"+f(c[0]-s)+" "+f(c[1])+" H"+f(c[0]+s)+" M"+f(c[0])+" "+f(c[1]-s)+" V"+f(c[1]+s));
        // au-dessus du doigt ; s'il n'y a pas la place (haut de l'écran), à côté
        var x=doigt[0],y=doigt[1]-LOUPE_PX*.95,d=LOUPE_PX/2;
        if(y-d<4){y=doigt[1]-LOUPE_PX*.25;x=doigt[0]+(doigt[0]>innerWidth/2?-1:1)*LOUPE_PX*1.05}
        x=Math.max(d+2,Math.min(innerWidth-d-2,x));
        loupe.style.left=(x-R.left-d)+"px";loupe.style.top=(y-R.top-d)+"px";loupe.classList.remove("hide");
      }
      function cacherLoupe(){loupe.classList.add("hide");accrocheVue(null)}

      // ----- zoom de la figure à deux doigts (la page, elle, ne bouge pas) -----
      var VB=[X0,0,WF,Hh];
      function vue(){return VB}
      function regarder(x,y,z){
        z=Math.max(1,Math.min(ZM,z));var w=WF/z,h=Hh/z;
        x=Math.max(X0,Math.min(W-w,x));y=Math.max(0,Math.min(Hh-h,y));VB=[x,y,w,h];
        svg.setAttribute("viewBox",f(x)+" "+f(y)+" "+f(w)+" "+f(h));
        bZoom.classList.toggle("hide",z<1.02);bZoom.textContent="⤢ "+Math.round(z*100)+" %";
        svg.classList.toggle("gb-zoome",z>=1.02);
        if(typeof taillePoignees==="function")taillePoignees();
      }
      var bZoom=document.createElement("button");bZoom.type="button";bZoom.className="gb-zoom0 hide";bZoom.title="Revoir toute la figure";
      bZoom.addEventListener("click",function(e){e.stopPropagation();regarder(X0,0,1)});cadre.appendChild(bZoom);
      var doigts={},pince=null;
      function surEcran(e){return [e.clientX,e.clientY]}
      function versFigure(s){var pt=svg.createSVGPoint();pt.x=s[0];pt.y=s[1];var r=pt.matrixTransform(svg.getScreenCTM().inverse());return [r.x,r.y]}
      function debutPince(){
        var ids=Object.keys(doigts).slice(0,2),a=doigts[ids[0]],b=doigts[ids[1]],c=V.mul(V.add(a,b),.5);
        pince={ids:ids,d0:Math.max(10,V.dist(a,b)),z0:WF/VB[2],F:versFigure(c)};
      }
      function majPince(){
        var a=doigts[pince.ids[0]],b=doigts[pince.ids[1]];if(!a||!b)return;
        var c=V.mul(V.add(a,b),.5),z=pince.z0*V.dist(a,b)/pince.d0,R=svg.getBoundingClientRect();
        z=Math.max(1,Math.min(ZM,z));var w=W/z,h=Hh/z;
        regarder(pince.F[0]-(c[0]-R.left)/R.width*w,pince.F[1]-(c[1]-R.top)/R.height*h,z);
      }
      // (écouté AVANT tout le reste) : un 2e doigt sur la figure annule le geste du 1er et passe en zoom
      svg.addEventListener("pointerdown",function(e){
        if(e.pointerType==="mouse")return;
        if(e.isPrimary){doigts={};pince=null}         // 1er doigt d'un nouveau geste : on oublie les doigts dont on n'a pas vu le lever
        doigts[e.pointerId]=surEcran(e);
        if(pince||Object.keys(doigts).length>=2){
          e.preventDefault();e.stopImmediatePropagation();
          if(!pince){annulerGeste();debutPince()}
        }
      },true);
      function suit(e){if(!svg.isConnected){oublierDoigts();return}if(!doigts[e.pointerId])return;doigts[e.pointerId]=surEcran(e);if(pince){e.preventDefault();majPince()}}
      function leve(e){if(!svg.isConnected){oublierDoigts();return}if(!doigts[e.pointerId])return;delete doigts[e.pointerId];if(pince&&!Object.keys(doigts).length)pince=null}
      function oublierDoigts(){window.removeEventListener("pointermove",suit);window.removeEventListener("pointerup",leve);window.removeEventListener("pointercancel",leve)}   // question suivante
      window.addEventListener("pointermove",suit,{passive:false});window.addEventListener("pointerup",leve);window.addEventListener("pointercancel",leve);
      svg.addEventListener("gesturestart",function(e){e.preventDefault()});   // Safari : pas de zoom de la page sur la figure
      // le crayon : il apparaît au bout du trait pendant qu'on trace (pointe en (0, 0))
      var crayon=el("g",{class:"gb-crayon hide"},gHaut);
      el("path",{d:"M0 0 L.16 -.42 L.42 -.26 Z",class:"cr-bois"},crayon);el("path",{d:"M0 0 L.06 -.16 L.16 -.1 Z",class:"cr-mine"},crayon);
      el("path",{d:"M.16 -.42 L.86 -1.54 L1.12 -1.38 L.42 -.26 Z",class:"cr-corps"},crayon);el("path",{d:"M.86 -1.54 L.98 -1.73 L1.24 -1.57 L1.12 -1.38 Z",class:"cr-gomme"},crayon);
      function montrerCrayon(p){if(!p){crayon.classList.add("hide");return}crayon.classList.remove("hide");crayon.setAttribute("transform","translate("+f(p[0])+" "+f(p[1])+")")}
      // droites données (prolongées jusqu'au bord), segments, cercles, points
      var lignes=[];                                   // pour l'aimantation et les intersections : [p, q] (+ .segment)
      function long(p,q){var u=V.unit(V.sub(q,p));return [V.sub(p,V.mul(u,30)),V.add(p,V.mul(u,30))]}
      (D.droites||[]).forEach(function(d){
        var p=typeof d.p==="string"?PTS[d.p]:d.p,q=typeof d.q==="string"?PTS[d.q]:d.q,L=long(p,q);
        el("line",{x1:f(L[0][0]),y1:f(L[0][1]),x2:f(L[1][0]),y2:f(L[1][1]),class:"gb-donnee"},gDonnees);
        if(d.nom){var u=V.unit(V.sub(q,p)),t=V.add(q,V.add(V.mul(u,.6),V.mul([-u[1],u[0]],.35)));   // nom près de q, sans sortir du cadre
          t=[Math.max(.2,Math.min(W-.75,t[0])),Math.max(.45,Math.min(Hh-.2,t[1]))];
          el("text",{x:f(t[0]),y:f(t[1]),class:"gb-nom"},gDonnees).textContent=d.nom}
        lignes.push([p,q]);
      });
      (D.segments||[]).forEach(function(s){
        var p=PTS[s[0]],q=PTS[s[1]];el("line",{x1:f(p[0]),y1:f(p[1]),x2:f(q[0]),y2:f(q[1]),class:"gb-donnee"},gDonnees);
        var L=[p,q];L.segment=true;lignes.push(L);
      });
      var cerclesDonnes=(D.cercles||[]).map(function(c){el("circle",{cx:f(c.c[0]),cy:f(c.c[1]),r:f(c.r),class:"gb-donnee gb-vide"},gDonnees);return {c:c.c,r:c.r,plein:true}});
      Object.keys(PTS).forEach(function(n){croix(gDonnees,PTS[n],n,"gb-pt")});
      function croix(g,p,nom,cls){
        var s=.13;el("path",{d:"M"+f(p[0]-s)+" "+f(p[1]-s)+" L"+f(p[0]+s)+" "+f(p[1]+s)+" M"+f(p[0]-s)+" "+f(p[1]+s)+" L"+f(p[0]+s)+" "+f(p[1]-s),class:cls},g);
        if(nom)el("text",{x:f(p[0]+.18),y:f(p[1]-.18),class:"gb-nom"},g).textContent=nom;
      }

      // ----- ce que l'élève a fait -----
      function redessiner(){
        while(gEleve.firstChild)gEleve.removeChild(gEleve.firstChild);
        // (couleur et épaisseur propres à un tracé : Géométrie libre)
        function deco(e,o){if(o.couleur)e.style.stroke=o.couleur;if(o.ep)e.style.strokeWidth=o.ep;return e}
        etat.traits.forEach(function(t){deco(el("line",{x1:f(t[0][0]),y1:f(t[0][1]),x2:f(t[1][0]),y2:f(t[1][1]),class:"gb-trait"},gEleve),t)});
        etat.arcs.forEach(function(a){
          if(Math.abs(a.bal)>=359.5){deco(el("circle",{cx:f(a.c[0]),cy:f(a.c[1]),r:f(a.r),class:"gb-trait gb-vide"},gEleve),a);return}
          var p0=V.add(a.c,V.mul(V.rot([1,0],a.a0),a.r)),p1=V.add(a.c,V.mul(V.rot([1,0],a.a0+a.bal),a.r));
          deco(el("path",{d:"M"+f(p0[0])+" "+f(p0[1])+" A"+f(a.r)+" "+f(a.r)+" 0 "+(Math.abs(a.bal)>180?1:0)+" "+(a.bal>0?1:0)+" "+f(p1[0])+" "+f(p1[1]),class:"gb-trait gb-vide"},gEleve),a);
        });
        etat.points.forEach(function(p){croix(gEleve,p.p,p.nom,"gb-ptel")});
        if(T.dessiner)T.dessiner(gEleve,etat);if(T.change)T.change(etat);
        majBarre();majAide();
      }
      // points d'accroche : points donnés, points placés, intersections de tout ce qui est tracé
      function accroches(){
        var l=Object.keys(PTS).map(function(n){return PTS[n]}).concat(etat.points.map(function(p){return p.p}));
        var dr=lignes.concat(etat.traits.map(function(t){var s=[t[0],t[1]];s.segment=true;return s}));
        var ce=cerclesDonnes.concat(etat.arcs);
        for(var i=0;i<dr.length;i++){for(var j=i+1;j<dr.length;j++)l=l.concat(interDroites(dr[i],dr[j]));ce.forEach(function(c){l=l.concat(interDroiteCercle(dr[i],c))})}
        for(var a=0;a<ce.length;a++)for(var b=a+1;b<ce.length;b++)l=l.concat(interCercles(ce[a],ce[b]));
        return l;
      }
      function milieux(){
        return lignes.filter(function(l){return l.segment}).concat(etat.traits).map(function(l){return V.mul(V.add(l[0],l[1]),.5)});
      }
      function accrochesPoint(){return accroches().concat(milieux())}
      function pointsReels(){return Object.keys(PTS).map(function(n){return PTS[n]}).concat(etat.points.map(function(p){return p.p}))}
      function ajouterPoint(p){if(plusProche(p,pointsReels(),.08))return;var pt={p:p,nom:T.nomPoint?T.nomPoint(etat):(aPlacer[etat.points.length]||"")};etat.points.push(pt);noter("points",pt);redessiner()}
      function plusProche(p,l,max){var best=null,d=max;l.forEach(function(q){var x=V.dist(p,q);if(x<d){d=x;best=q}});return best}

      // ----- position du doigt dans la figure (en cm) -----
      function pos(e){var pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;var m=svg.getScreenCTM().inverse(),r=pt.matrixTransform(m);return [r.x,r.y]}

      // ----- instruments -----
      // Trois gestes bien séparés (retour du prof : en voulant déplacer l'équerre, on traçait) :
      //  • DÉPLACER : on prend l'instrument n'importe où à l'intérieur (trou de l'équerre compris) et on glisse ;
      //    rester appuyé un instant (sans bouger) puis bouger le fait TOURNER ;
      //  • TOURNER : les poignées ⟳ (toujours au moins 48 px à l'écran pour le doigt) ;
      //  • TRACER : en partant d'un BORD, dans une bande juste à l'extérieur (elle ne mord presque pas sur l'instrument).
      //    Si, parti du bord, le doigt s'en éloigne (au lieu de le longer), c'est qu'on voulait déplacer : l'instrument suit.
      //  Pendant le geste, l'instrument dit ce qu'il fait : contour bleu (déplacer), jaune (tourner), bande jaune (tracer).
      var TACTILE=window.matchMedia&&matchMedia("(pointer:coarse)").matches;
      var R_POIGNEE=TACTILE?.55:.42,DEHORS=TACTILE?.6:.42,DEDANS=TACTILE?.15:.12,APPUI=600,POIGNEE_PX=TACTILE?24:16;
      var instr={};
      // l'instrument suit le doigt (déplacement), depuis le point p0 où on l'a pris
      function suivreDoigt(I,p0,x0,y0,p){I.x=x0+p[0]-p0[0];I.y=y0+p[1]-p0[1];aimanterPosition(I);placer(I)}
      outils.forEach(function(nom){
        if(!INSTRUMENTS[nom])return;
        var M=INSTRUMENTS[nom],I={nom:nom,x:M.pivot[0],y:M.pivot[1],angle:M.angle,visible:false,poignees:[]};
        I.g=el("g",{class:"gi gi-"+nom+" hide"},gInstr);
        I.corps=el("g",{class:"gi-prise"},I.g);M.dessin(I.corps);
        // bords pour tracer : une bande (visible au doigt) surtout à l'extérieur du bord, à peine sur l'instrument
        I.bords=M.bords.map(function(b){
          var n=b.n,k=(DEHORS-DEDANS)/2,a=V.add(b.a,V.mul(n,k)),c=V.add(b.b,V.mul(n,k));
          var z=el("line",{x1:a[0],y1:a[1],x2:c[0],y2:c[1],class:"gi-bord","stroke-width":DEHORS+DEDANS},I.g);z.bord=b;
          return {b:b,z:z};
        });
        // poignées ⟳ : un rond bien visible et, autour, une zone à toucher plus grande (transparente)
        M.poignees.forEach(function(pg){
          var h=el("g",{class:"gi-poignee"},I.g);
          var zone=el("circle",{cx:pg[0],cy:pg[1],r:R_POIGNEE,class:"gi-p-zone"},h),rond=el("circle",{cx:pg[0],cy:pg[1],r:R_POIGNEE,class:"gi-p-rond"},h);
          var txt=el("text",{x:pg[0],y:pg[1],class:"gi-tourne"},h);txt.textContent="⟳";h.poignee=pg;
          I.poignees.push({pg:pg,zone:zone,rond:rond,txt:txt});
        });
        I.rPoignee=R_POIGNEE;
        // nombres des graduations : au premier plan (devant les poignées) et remis à l'endroit quand on tourne
        var gN=el("g",{class:"gi-nums"},I.g);I.nums=[].slice.call(I.corps.querySelectorAll(".gi-num"));I.nums.forEach(function(t){gN.appendChild(t)});
        // UN SEUL écouteur pour tout l'instrument : ce qu'on fait (tourner, tracer, déplacer) se décide sur la position
        // exacte du doigt, pas sur l'élément touché (au doigt, le navigateur « corrige » la cible vers l'élément voisin :
        // un appui sur les graduations tombait sur la bande de tracé)
        I.g.addEventListener("pointerdown",function(e){
          if(fait)return;e.stopPropagation();e.preventDefault();
          var p=pos(e),x=quoiSous(I,p,e.target);
          if(x.poignee)tourner(I,x.poignee,e);else if(x.bord)appuiBord(I,x.bord,e);else prendre(I,e);
        });
        instr[nom]=I;placer(I);
        bouton(M.nom,"Prendre ou ranger : "+M.nom,function(b){I.visible=!I.visible;I.g.classList.toggle("hide",!I.visible);b.classList.toggle("actif",I.visible);majRepere();if(I.visible){if(T.libre&&!dansVue([I.x,I.y])){amener(I,nom==="regle"?[.08,.62]:nom==="rapporteur"?[.5,.8]:[.3,.72]);placer(I)}taillePoignees();cadrer()}});
      });
      // les poignées gardent la même taille À L'ÉCRAN (au moins 48 px au doigt), quelle que soit la largeur de la figure ou le zoom
      function taillePoignees(){
        var m=svg.getScreenCTM(),e=m&&m.a>0?m.a:30,R=Math.max(R_POIGNEE,POIGNEE_PX/e),r=Math.max(.32,R*.72);
        Object.keys(instr).forEach(function(k){instr[k].rPoignee=R;instr[k].poignees.forEach(function(o){
          o.zone.setAttribute("r",f(R));o.rond.setAttribute("r",f(r));o.txt.setAttribute("font-size",f(r*1.35));o.txt.setAttribute("y",f(o.pg[1]+r*.45))})});
      }
      window.addEventListener("resize",function(){if(svg.isConnected)taillePoignees()});
      // (Géométrie libre : un instrument qu'on prend apparaît dans la partie de la feuille qu'on regarde)
      function dansVue(p){var v=VB;return p[0]>v[0]+.3&&p[0]<v[0]+v[2]-.3&&p[1]>v[1]+.3&&p[1]<v[1]+v[3]-.3}
      function amener(I,k){var v=VB;I.x=v[0]+v[2]*k[0];I.y=v[1]+v[3]*k[1]}
      // sous le doigt : une poignée ⟳ (dans son rond à toucher), sinon une bande de tracé (le long d'un bord, surtout dehors),
      // sinon l'instrument lui-même (on le prend) ; tout près mais hors de tout ça : ce que le navigateur a visé
      function quoiSous(I,p,cible){
        var M=INSTRUMENTS[I.nom],r={},dm=1e9;
        M.poignees.forEach(function(pg){var d=V.dist(p,monde(I,pg));if(d<=I.rPoignee*1.02&&d<dm){dm=d;r={poignee:pg}}});
        if(r.poignee)return r;
        M.bords.forEach(function(b){
          var a=monde(I,b.a),c=monde(I,b.b),u=V.unit(V.sub(c,a)),L=V.dist(a,c),n=V.rot(b.n,I.angle);
          var t=V.dot(V.sub(p,a),u),d=V.dot(V.sub(p,a),n);
          if(t>=-.15&&t<=L+.15&&d>=-DEDANS&&d<=DEHORS&&Math.abs(d)<dm){dm=Math.abs(d);r={bord:b}}});
        if(r.bord)return r;
        if(cible&&cible.closest&&!cible.closest(".gi-prise")){
          var h=cible.closest(".gi-poignee");if(h)return {poignee:h.poignee};
          if(cible.bord&&V.dot(V.sub(p,monde(I,cible.bord.a)),V.rot(cible.bord.n,I.angle))>=0)return {bord:cible.bord};   // dehors : tracer
        }
        return {};
      }
      // tourner avec une poignée ⟳ (autour du pivot : zéro de la règle, angle droit de l'équerre, centre du rapporteur)
      function tourner(I,pg,e){
        var r0=I.angle;I.g.classList.add("gi-rotation");direAngle(I);
        var fini=function(){I.g.classList.remove("gi-rotation")};
        glisser(e,function(p){
          I.angle=V.ang(V.sub(p,[I.x,I.y]))-V.ang(pg);aimanterAngle(I);placer(I);direAngle(I);
        },fini,function(){fini();I.angle=r0;placer(I)});
      }
      // prendre l'instrument : glisser = le déplacer ; rester appuyé sans bouger puis bouger = le tourner
      function prendre(I,e){
        var p0=pos(e),x0=I.x,y0=I.y,mode="attente",a0=0,r0=0,ang0=I.angle;
        I.g.classList.add("gi-deplace");
        var minuteur=setTimeout(function(){                // appui long sans bouger : on passe en rotation
          if(mode!=="attente")return;mode="tourner";a0=V.ang(V.sub(p0,[I.x,I.y]));r0=I.angle;I.g.classList.remove("gi-deplace");I.g.classList.add("gi-rotation");direAngle(I);
        },APPUI);
        var fini=function(){clearTimeout(minuteur);I.g.classList.remove("gi-rotation","gi-deplace")};
        glisser(e,function(p){
          if(mode==="attente"&&V.dist(p,p0)>.12){mode="glisser";clearTimeout(minuteur)}
          if(mode==="glisser")suivreDoigt(I,p0,x0,y0,p);
          else if(mode==="tourner"){I.angle=r0+(((V.ang(V.sub(p,[I.x,I.y]))-a0)%360+540)%360-180);aimanterAngle(I);direAngle(I);placer(I)}
        },function(){
          fini();
          // simple toucher sur les graduations, tout près d'un bord : un point sur ce bord (comme toucher le bord)
          if(mode==="attente"&&outils.indexOf("point")>=0){var b=bordProche(I,p0,.55);if(b)pointSurBord(I,b,p0)}
        },
        function(){fini();I.x=x0;I.y=y0;I.angle=ang0;placer(I)});
      }
      // le bord de l'instrument le plus proche d'un point (côté instrument, à moins de dmax), ou rien
      function bordProche(I,p,dmax){
        var best=null,dm=dmax;
        INSTRUMENTS[I.nom].bords.forEach(function(b){
          var a=monde(I,b.a),c=monde(I,b.b),u=V.unit(V.sub(c,a)),L=V.dist(a,c),n=V.rot(b.n,I.angle);
          var t=V.dot(V.sub(p,a),u),d=-V.dot(V.sub(p,a),n);if(t<-.1||t>L+.1||d<-.1)return;if(d<dm){dm=d;best=b}});
        return best;
      }
      function placer(I){
        I.g.setAttribute("transform","translate("+f(I.x)+" "+f(I.y)+") rotate("+f(I.angle)+")");
        var a=((I.angle%360)+360)%360,renv=a>95&&a<265;
        if(renv!==I.renv){I.renv=renv;(I.nums||[]).forEach(function(t){
          if(renv)t.setAttribute("transform","rotate(180 "+t.getAttribute("x")+" "+f(+t.getAttribute("y")-.1)+")");else t.removeAttribute("transform")})}
      }
      // pendant qu'on tourne un instrument : son inclinaison (0° = horizontal), et « aligné » quand il s'est calé
      function direAngle(I){var a=Math.round(((I.angle%180)+180)%180);if(a===180)a=0;dire("⟳ "+a+"°")}
      function monde(I,p){return V.add([I.x,I.y],V.rot(p,I.angle))}
      function directions(){return lignes.concat(etat.traits).map(function(l){return V.sub(l[1],l[0])})}
      // l'instrument tourne « tout seul » de quelques degrés pour s'aligner sur une droite (ou lui être perpendiculaire)
      function aimanterAngle(I){
        var best=null,eMin=4;
        directions().forEach(function(d){var a=V.ang(d);[0,90,180,270].forEach(function(k){
          var x=((a+k-I.angle)%360+540)%360-180;if(Math.abs(x)<eMin){eMin=Math.abs(x);best=I.angle+x}})});
        if(best!==null)I.angle=best;
      }
      // … et se cale contre une droite ou un point tout proche (bord posé sur la droite, bord passant par le point) :
      // on ne garde que la correction la plus petite (une seule), pour que l'instrument reste stable sous le doigt
      function aimanterPosition(I){
        var M=INSTRUMENTS[I.nom],pts=accroches();
        // le pivot (zéro de la règle, angle droit de l'équerre, centre du rapporteur) sur un point
        var q=plusProche([I.x,I.y],pts,.2);if(q){I.x=q[0];I.y=q[1];return}
        var best=null;
        function garder(d,n){if(!best||Math.abs(d)<Math.abs(best.d))best={d:d,n:n}}
        M.bords.forEach(function(b){
          var a=monde(I,b.a),c=monde(I,b.b),u=V.unit(V.sub(c,a)),n=[-u[1],u[0]],L=V.dist(a,c);
          lignes.concat(etat.traits).forEach(function(l){
            if(V.dist(l[0],l[1])>.3&&V.ecartAngle(u,V.sub(l[1],l[0]))<1){var d=V.dot(V.sub(l[0],a),n);if(Math.abs(d)<.3)garder(d,n)}});
          pts.forEach(function(p){var d=V.dot(V.sub(p,a),n),t=V.dot(V.sub(p,a),u);if(Math.abs(d)<.2&&t>-.2&&t<L+.2)garder(d,n)});
        });
        if(best){I.x+=best.n[0]*best.d;I.y+=best.n[1]*best.d}
      }
      // suivre le doigt (ou la souris) jusqu'à ce qu'il se lève, même s'il sort de la figure :
      // la figure entière « capture » le pointeur (comme le rapporteur)
      // annuler (facultatif) : si un 2e doigt se pose (zoom), le geste en cours est abandonné et défait
      var geste=null;
      function glisser(e,bouge,fin,annuler){
        var id=e.pointerId;try{svg.setPointerCapture(id)}catch(_){}
        doigt=[e.clientX,e.clientY];
        function mv(ev){if(ev.pointerId!==id)return;ev.preventDefault();doigt=[ev.clientX,ev.clientY];bouge(pos(ev))}
        function stop(){window.removeEventListener("pointermove",mv);window.removeEventListener("pointerup",up);window.removeEventListener("pointercancel",up);
          if(geste&&geste.id===id)geste=null;cacherLoupe();dire("")}
        function up(ev){if(ev.pointerId!==id)return;stop();if(fin)fin()}
        window.addEventListener("pointermove",mv,{passive:false});window.addEventListener("pointerup",up);window.addEventListener("pointercancel",up);
        geste={id:id,annuler:function(){stop();if(annuler)annuler()}};
      }
      function annulerGeste(){if(geste)geste.annuler()}
      // appui près d'un bord de la règle ou de l'équerre :
      //  • un simple TOUCHER place un point sur le bord (au millimètre, ou sur un point / un milieu tout proche) ;
      //  • RESTER APPUYÉ, ou glisser le doigt LE LONG du bord, TRACE : le crayon apparaît et suit le doigt ;
      //  • glisser en S'ÉLOIGNANT du bord (en travers) déplace l'instrument : on voulait le prendre, pas tracer.
      var APPUI_TRACE=350;
      function reperesBord(I,b){
        var a=monde(I,b.a),c=monde(I,b.b),u=V.unit(V.sub(c,a)),L=V.dist(a,c);
        // bord gradué : on s'arrête sur une graduation (au millimètre), comme quand on lit la règle
        var t=function(p){var x=Math.max(0,Math.min(L,V.dot(V.sub(p,a),u)));if(b.zero!=null)x=Math.max(0,Math.min(L,Math.round((x-b.zero)*10)/10+b.zero));return x};
        return {a:a,u:u,t:t};
      }
      function pointSurBord(I,b,p){var r=reperesBord(I,b),q=V.add(r.a,V.mul(r.u,r.t(p)));ajouterPoint(plusProche(q,accrochesPoint(),.25)||q)}
      function appuiBord(I,b,e){
        var r=reperesBord(I,b),a=r.a,u=r.u,t=r.t;
        var p0=pos(e),trait=null,bouge=false,x0=I.x,y0=I.y,zb=I.bords.filter(function(x){return x.b===b})[0];
        if(zb)zb.z.classList.add("vise");
        function suivre(){montrerCrayon(trait[1]);montrerLoupe(trait[1]);bandeauSelon(trait[1]);dire("Trait : <b>"+cm(V.dist(trait[0],trait[1]))+"</b>");redessiner()}
        function debuter(){
          if(trait||bouge)return;var t0=t(p0);trait=[V.add(a,V.mul(u,t0)),V.add(a,V.mul(u,t0))];
          etat.traits.push(trait);noter("traits",trait);if(zb)zb.z.classList.add("actif");suivre();
        }
        function fini(){clearTimeout(minuteur);if(zb)zb.z.classList.remove("actif","vise");I.g.classList.remove("gi-deplace");montrerCrayon(null)}
        var minuteur=setTimeout(debuter,APPUI_TRACE);
        glisser(e,function(p){
          if(!trait&&!bouge&&V.dist(p,p0)>.18){
            var d=V.sub(p,p0);
            if(Math.abs(V.dot(d,[-u[1],u[0]]))>1.5*Math.abs(V.dot(d,u))){   // en travers du bord : on déplace
              bouge=true;clearTimeout(minuteur);if(zb)zb.z.classList.remove("vise");I.g.classList.add("gi-deplace");
            }else debuter();
          }
          if(bouge)suivreDoigt(I,p0,x0,y0,p);
          else if(trait){trait[1]=V.add(a,V.mul(u,t(p)));suivre()}
        },function(){
          fini();
          if(bouge)return;
          if(!trait){                                  // simple toucher : un point sur le bord
            if(outils.indexOf("point")>=0)pointSurBord(I,b,p0);return;
          }
          if(V.dist(trait[0],trait[1])<.15)oublier("traits",trait);
          redessiner();
        },function(){fini();if(bouge){I.x=x0;I.y=y0;placer(I)}if(trait)oublier("traits",trait);redessiner()});
      }

      // ----- compas : un vrai compas à 3 prises -----
      //   • la POINTE (à gauche) : on la fait glisser sur un point (elle s'y accroche) ; toucher un point de la figure l'y pose aussi ;
      //   • la TÊTE (en haut, ↔) : on la tire vers la droite ou la gauche pour ouvrir ou fermer le compas (au millimètre) ;
      //   • le CRAYON (à droite) : appuyé sur son CORPS, on le fait tourner autour de la pointe, il trace ;
      //   • la POINTE DU CRAYON (la mine) : on la fait glisser sur le point voulu, ça règle l'écartement.
      //   Quand on lâche le crayon, l'arc reste et le compas se range (il garde sa place et son écartement).
      //   T.compas : {vers:[points cherchés]} (facultatif) : posé sur un point, le crayon part vers le point le plus probable.
      var modeCompas=false,bCompas=null,reglage=null;
      if(outils.indexOf("compas")>=0){
        var CP=T.compas||{},ecart=CP.ecart||3,dir=0,pose=null,REPOS_C=[.45,7.1],PC=REPOS_C;
        var C={g:el("g",{class:"gi gi-compas hide"},gInstr)};
        var DC=dessinCompas(C.g,TACTILE?.6:.45);
        var dessinerC=function(){C.P=PC;C.M=V.add(PC,V.mul(V.rot([1,0],dir),ecart));DC.maj(C.P,C.M);C.g.classList.toggle("gi-pose",!!pose);majAide()};
        // direction de départ du crayon : vers le point cherché le plus probable (sinon en haut à droite)
        var angleDepart=function(c){
          var l=(CP.vers||[]).filter(function(q){return V.dist(c,q)>.3});if(!l.length)return -45;
          l.sort(function(a,b){return Math.abs(V.dist(c,a)-ecart)-Math.abs(V.dist(c,b)-ecart)});return V.ang(V.sub(l[0],c))-25;
        };
        // … et toujours dans la figure (sinon on ne pourrait pas l'attraper) : on tourne un peu jusqu'à ce qu'il y soit
        // (Géométrie libre : dans la partie de la feuille qu'on regarde)
        var dedans=function(c,a){var m=V.add(c,V.mul(V.rot([1,0],a),ecart)),v=T.libre?VB:[0,0,W,Hh];return m[0]>v[0]+.35&&m[0]<v[0]+v[2]-.35&&m[1]>v[1]+.35&&m[1]<v[1]+v[3]-.35};
        var poser=function(c){var nouveau=!pose||V.dist(pose,c)>.01;pose=c;PC=c;
          if(nouveau){var a=angleDepart(c);for(var k=0;k<=12;k++){if(dedans(c,a+15*k)){a+=15*k;break}if(dedans(c,a-15*k)){a-=15*k;break}}dir=a}
          dessinerC()};
        var flash=function(){[reglage,bandeau].forEach(function(x){x.classList.remove("gb-r-flash");void x.offsetWidth;x.classList.add("gb-r-flash")})};
        // réglage de l'écartement sur une seule ligne (− / +, rester appuyé pour aller plus vite) ;
        // les étapes (pointe, écartement, crayon) sont dites dans le bandeau d'aide de la figure
        reglage=document.createElement("div");reglage.className="gb-reglage hide";
        reglage.innerHTML='<span class="gb-r-titre">Écartement</span><button type="button" class="gb-b gb-r-moins" aria-label="moins 1 mm">−</button>'+
          '<b class="gb-r-val"></b><button type="button" class="gb-b gb-r-plus" aria-label="plus 1 mm">+</button>';
        var val=reglage.querySelector(".gb-r-val");
        var majEcart=function(x){ecart=Math.max(.5,Math.min(20,Math.round(x*10)/10));val.textContent=cm(ecart);dessinerC()};
        majEcart(ecart);
        reglage.addEventListener("click",function(e){e.stopPropagation()});
        var repeter=function(btn,d){var t1=null,t2=null;
          var stop=function(){clearTimeout(t1);clearInterval(t2)};
          btn.addEventListener("pointerdown",function(e){if(fait)return;e.preventDefault();stop();majEcart(ecart+d);
            t1=setTimeout(function(){t2=setInterval(function(){majEcart(ecart+d)},70)},450)});
          ["pointerup","pointerleave","pointercancel"].forEach(function(n){btn.addEventListener(n,stop)});
          btn.addEventListener("click",function(e){if(e.detail===0&&!fait)majEcart(ecart+d)});      // au clavier
        };
        repeter(reglage.querySelector(".gb-r-moins"),-.1);repeter(reglage.querySelector(".gb-r-plus"),.1);
        barre.parentNode.insertBefore(reglage,barre.nextSibling);
        var vides=0;
        var compter=function(n){vides=n;majAide()};
        C.g.addEventListener("pointerdown",function(){compter(0)},true);
        var ranger=function(){modeCompas=false;compter(0);bCompas.classList.remove("actif");C.g.classList.add("hide");reglage.classList.add("hide")};
        var RP=TACTILE?.6:.45;
        // la pointe : on la fait glisser, elle s'accroche au point le plus proche
        DC.zP.addEventListener("pointerdown",function(e){
          if(fait||!modeCompas)return;e.stopPropagation();e.preventDefault();
          var p0=pos(e),d0=V.sub(PC,p0),pts=accrochesPoint(),avant={PC:PC,pose:pose,dir:dir};C.g.classList.add("gi-bouge");
          glisser(e,function(p){var x=V.add(p,d0),q=plusProche(x,pts,.3);pose=null;PC=q||x;dessinerC();
              montrerLoupe(PC);accrocheVue(q);bandeauSelon(PC);var n=q&&nomDe(q);dire(q?"Pointe sur "+(n?"<b>"+n+"</b>":"ce point")+" : lâche !":"Glisse la pointe jusqu’à un point.")},
            function(){C.g.classList.remove("gi-bouge");var q=plusProche(PC,pts,RP);if(q)poser(q);else{pose=null;dessinerC()}},
            function(){C.g.classList.remove("gi-bouge");PC=avant.PC;pose=avant.pose;dir=avant.dir;dessinerC()});
        });
        // la tête : la tirer vers la droite (côté crayon) ouvre le compas, vers la gauche le ferme
        DC.zT.addEventListener("pointerdown",function(e){
          if(fait||!modeCompas)return;e.stopPropagation();e.preventDefault();
          var p0=pos(e),e0=ecart,d0=dir,u0=V.rot([1,0],dir),pts=accrochesPoint();C.g.classList.add("gi-ecarte");
          glisser(e,function(p){
            var x=e0+V.dot(V.sub(p,p0),u0);
            // le crayon tout près d'un point : l'écartement prend exactement cette longueur (reporter une longueur)
            var m=V.add(PC,V.mul(u0,x)),q=plusProche(m,pts.filter(function(t){return V.dist(t,PC)>.3}),.2);
            if(q){ecart=V.dist(PC,q);dir=V.ang(V.sub(q,PC));val.textContent=cm(ecart);dessinerC()}else majEcart(x);
            montrerLoupe(C.M);accrocheVue(q);bandeauSelon(C.M);var n=q&&nomDe(q);
            dire("Écartement : <b>"+cm(ecart)+"</b>"+(q?" (crayon sur "+(n||"le point")+")":""));
          },function(){C.g.classList.remove("gi-ecarte")},
          function(){C.g.classList.remove("gi-ecarte");dir=d0;majEcart(e0)});
        });
        // la POINTE DU CRAYON (la mine) : on la fait glisser où l'on veut (la pointe du compas ne bouge pas) ;
        // elle s'accroche aux points : c'est l'écartement (reporter une longueur, viser le point où tracer)
        DC.zM.addEventListener("pointerdown",function(e){
          if(fait||!modeCompas)return;e.stopPropagation();e.preventDefault();
          var p0=pos(e),d0=V.sub(C.M,p0),e0=ecart,a0=dir,pts=accrochesPoint().filter(function(t){return V.dist(t,PC)>.3});C.g.classList.add("gi-ecarte");
          glisser(e,function(p){
            var x=V.add(p,d0),q=plusProche(x,pts,.3),m=q||x,d=V.dist(PC,m);
            if(d>.05)dir=V.ang(V.sub(m,PC));
            if(q&&d>=.5&&d<=20){ecart=d;val.textContent=cm(ecart);dessinerC()}else majEcart(d);
            montrerLoupe(C.M);accrocheVue(q);bandeauSelon(C.M);var n=q&&nomDe(q);
            dire("Écartement : <b>"+cm(ecart)+"</b>"+(q?" (crayon sur "+(n?"<b>"+n+"</b>":"le point")+")":""));
          },function(){C.g.classList.remove("gi-ecarte");accrocheVue(null)},
          function(){C.g.classList.remove("gi-ecarte");dir=a0;majEcart(e0)});
        });
        // le CRAYON (son corps) : on reste appuyé et on le fait tourner autour de la pointe, il trace (l'écartement ne change pas)
        DC.zC.addEventListener("pointerdown",function(e){
          if(fait||!modeCompas)return;e.stopPropagation();e.preventDefault();
          if(!pose){var c0=plusProche(pos(e),accrochesPoint(),RP);if(c0){compter(0);poser(c0)}else flash();return}   // d'abord la pointe sur un point (un point sous le crayon : on y pique la pointe ; sinon le bandeau clignote)
          var pied=plusProche(pos(e),accrochesPoint(),RP);                    // un point sous le crayon : simple toucher = y piquer la pointe
          var c=pose,a0=dir,prec=V.ang(V.sub(pos(e),c)),arc={c:c.slice(),r:ecart,a0:a0,bal:0};
          etat.arcs.push(arc);C.g.classList.add("gi-trace");
          var retirer=function(){var i=etat.arcs.indexOf(arc);if(i>=0)etat.arcs.splice(i,1)};
          glisser(e,function(p){
            var a=V.ang(V.sub(p,c)),dlt=((a-prec)%360+540)%360-180;prec=a;arc.bal=Math.max(-360,Math.min(360,arc.bal+dlt));
            dir=a0+arc.bal;dessinerC();redessiner();montrerLoupe(C.M);bandeauSelon(C.M);dire("Le crayon trace : rayon <b>"+cm(arc.r)+"</b>");
          },function(){
            C.g.classList.remove("gi-trace");
            if(Math.abs(arc.bal)<2){retirer();dir=a0;if(pied&&V.dist(pied,pose)>.01)poser(pied);else dessinerC();redessiner();return}
            noter("arcs",arc);redessiner();
          },function(){C.g.classList.remove("gi-trace");retirer();dir=a0;dessinerC();redessiner()});
        });
        // en mode compas, toucher un point de la figure (ailleurs que sur le compas) y pose la pointe
        svg.addEventListener("pointerdown",function(e){
          if(fait||!modeCompas||e.target.closest(".gi"))return;            // sur le compas ou un autre instrument : rien ici
          e.preventDefault();e.stopPropagation();
          var c=plusProche(pos(e),accrochesPoint(),RP);
          if(!c){if(vides>=1)ranger();else compter(1);return}        // à côté : le 2e toucher range le compas
          compter(0);poser(c);
        },true);
        bCompas=bouton("Compas","Prendre ou ranger le compas",function(b){
          if(modeCompas){ranger();return}
          modeCompas=true;b.classList.add("actif");C.g.classList.remove("hide");reglage.classList.remove("hide");
          if(T.libre&&!dansVue(PC)){pose=null;PC=[VB[0]+VB[2]*.2,VB[1]+VB[3]*.75];dir=-45}
          dessinerC();
          if(modePoint&&bPoint){modePoint=false;bPoint.classList.remove("actif")}
          choisi=null;majChoix();cadrer();
        });
      }

      // ----- point -----
      var bPoint=null,modePoint=false;
      if(outils.indexOf("point")>=0){
        bPoint=bouton("✕ Point","Placer un point",function(b){modePoint=!modePoint;b.classList.toggle("actif",modePoint);
          if(modePoint&&modeCompas)bCompas.click();choisi=null;majChoix();if(modePoint)cadrer()});
      }
      // relier deux points (sans outil, ou avec l'outil Point) : toucher A puis C (le trait [AC] apparaît),
      // ou appuyer sur A et glisser jusqu'à C (le crayon suit le doigt).
      // Avec l'outil Point, toucher un endroit vide place un point ; toucher un point déjà là le choisit (pas de doublon).
      var choisi=null,anneau=el("circle",{r:.36,class:"gb-choix-pt hide"},gHaut);
      function majChoix(){majAide();if(!choisi){anneau.classList.add("hide");return}anneau.classList.remove("hide");anneau.setAttribute("cx",f(choisi[0]));anneau.setAttribute("cy",f(choisi[1]))}
      svg.addEventListener("pointerdown",function(e){
        if(fait||modeCompas||e.target.closest(".gi"))return;
        var p0=pos(e),R=modePoint?(TACTILE?.35:.25):(TACTILE?.5:.35);
        // (pas les milieux des traits de l'élève : toucher le milieu d'un trait doit pouvoir l'effacer)
        var a=plusProche(p0,modePoint?pointsReels():accroches().concat(lignes.filter(function(l){return l.segment}).map(function(l){return V.mul(V.add(l[0],l[1]),.5)})),R);
        if(!a){
          choisi=null;majChoix();
          if(modePoint){                                 // placer un point : il apparaît sous le doigt (loupe), on peut glisser pour ajuster, il est posé quand on lâche
            e.preventDefault();e.stopPropagation();
            var acc=accrochesPoint(),n=aPlacer[etat.points.length],ici=null;
            var viser=function(p){var q=plusProche(p,acc,.3);ici=q||p;apercu(ici);accrocheVue(q);montrerLoupe(ici);bandeauSelon(ici);
              dire("Point"+(n?" <b>"+n+"</b>":"")+(q?" : accroché":"")+" · lâche pour le placer")};
            glisser(e,viser,function(){apercu(null);ajouterPoint(ici)},function(){apercu(null)});viser(p0);
            return;
          }
          var x=traceProche(p0,TACTILE?.3:.2);if(!x)return;
          e.preventDefault();e.stopPropagation();var bouge=false;            // un simple toucher sur un tracé l'efface
          glisser(e,function(p){if(V.dist(p,p0)>.25)bouge=true},function(){if(!bouge)effacerTrace(x,p0)});
          return;
        }
        e.preventDefault();e.stopPropagation();
        var pts=accrochesPoint();
        if(choisi&&V.dist(choisi,a)>.05){var tr=[choisi.slice(),a.slice()];etat.traits.push(tr);noter("traits",tr);choisi=null;majChoix();redessiner();return}
        var trait=null;
        glisser(e,function(p){
          if(!trait&&V.dist(p,p0)>.25){trait=[a.slice(),p];etat.traits.push(trait);noter("traits",trait);choisi=null;traceMain=true;majChoix()}
          if(trait){var q=plusProche(p,pts,(TACTILE?.5:.35)*.9);trait[1]=q||p;montrerCrayon(trait[1]);montrerLoupe(trait[1]);accrocheVue(q);bandeauSelon(trait[1]);
            dire("Segment : <b>"+cm(V.dist(trait[0],trait[1]))+"</b>");redessiner()}
        },function(){
          montrerCrayon(null);traceMain=false;majRepere();
          if(trait){if(V.dist(trait[0],trait[1])<.3)oublier("traits",trait);redessiner();return}
          choisi=(choisi&&V.dist(choisi,a)<.05)?null:a;majChoix();       // toucher le même point : on le « lâche »
        },function(){montrerCrayon(null);traceMain=false;if(trait)oublier("traits",trait);redessiner()});
      });
      // ----- aide : ce qu'il faut faire maintenant (dans le bandeau de la figure) -----
      function nomDe(p){var n=null;Object.keys(PTS).forEach(function(k){if(V.dist(PTS[k],p)<.02)n=k});
        etat.points.forEach(function(q){if(q.nom&&V.dist(q.p,p)<.02)n=q.nom});return n}
      function majAide(){
        var t="";
        if(modeCompas){
          if(vides===1)t="Touche encore une fois à côté pour ranger le compas.";
          else if(!pose)t="① Touche le point où piquer la <b>pointe</b> du compas.";
          else{var n=nomDe(pose);t="Pointe sur "+(n?"<b>"+n+"</b>":"le point")+" ✓ · ② glisse la <b>mine</b> du crayon sur le point voulu · ③ appuie sur le <b>crayon</b> et fais-le tourner."}
        }else if(modePoint){var m=aPlacer[etat.points.length];t="Touche où placer le point"+(m?" <b>"+m+"</b>":"")+" (glisse pour ajuster)."}
        else if(choisi)t="Touche un 2<sup>e</sup> point pour tracer le segment.";
        texteBase=t;majBandeau();majRepere();
      }
      // montrer toute la figure (et si possible la barre d'outils) quand on prend un outil : sur un petit écran,
      // la consigne et les boutons la poussent souvent en bas, à moitié cachée
      function cadrer(){
        var r=cadre.getBoundingClientRect(),h=innerHeight,haut=barre.getBoundingClientRect().top,dy=0;
        if(r.top>=0&&r.bottom<=h)return;
        if(r.bottom-haut<=h-8)dy=haut<0?haut-4:r.bottom-(h-6);
        else dy=r.bottom-(h-6);
        if(Math.abs(dy)>2)window.scrollTo({top:Math.max(0,scrollY+dy),behavior:"smooth"});
      }
      // le tracé de l'élève le plus proche du doigt (trait ou arc), à moins de tol
      function traceProche(p,tol){
        var best=null,dm=tol;
        etat.traits.forEach(function(t,i){var l=V.dist(t[0],t[1]);if(l<1e-6)return;var u=V.unit(V.sub(t[1],t[0])),k=V.dot(V.sub(p,t[0]),u);
          if(k<-.1||k>l+.1)return;var d=Math.abs(V.dot(V.sub(p,t[0]),[-u[1],u[0]]));if(d<dm){dm=d;best={k:"traits",i:i}}});
        etat.arcs.forEach(function(a,i){var d=Math.abs(V.dist(p,a.c)-a.r);if(d<dm&&surArc(p,a)){dm=d;best={k:"arcs",i:i}}});
        return best;
      }
      function effacerTrace(x,p){
        var item=etat[x.k].splice(x.i,1)[0];
        histoire.push({k:x.k,item:item,efface:true,i:x.i});refaire=[];majAnnul();     // ↶ Annuler le fait revenir
        var o=el("circle",{cx:f(p[0]),cy:f(p[1]),r:.2,class:"gb-pouf"},gHaut);setTimeout(function(){if(o.parentNode)o.parentNode.removeChild(o)},450);
        redessiner();
      }
      // ↶ Annuler (le dernier tracé, ou un effacement) et ↷ Refaire
      function defaire(h){var l=etat[h.k];if(h.efface)l.splice(Math.min(h.i,l.length),0,h.item);else{var i=l.indexOf(h.item);if(i>=0)l.splice(i,1)}}
      function rejouer(h){var l=etat[h.k];if(h.efface){var i=l.indexOf(h.item);if(i>=0)l.splice(i,1)}else l.push(h.item)}
      var bAnnul=bouton("↶ Annuler","Annuler le dernier tracé",function(){
        var h=histoire.pop();if(!h)return;defaire(h);refaire.push(h);redessiner();majAnnul()});
      var bRefaire=bouton("↷","Refaire",function(){
        var h=refaire.pop();if(!h)return;rejouer(h);histoire.push(h);redessiner();majAnnul()});
      bRefaire.classList.add("gb-refaire");bRefaire.setAttribute("aria-label","Refaire");
      // les deux ensemble, bien visibles, au bout de la barre (la flèche retour enlève les tracés un à un, du dernier au premier)
      bAnnul.innerHTML='<span class="gb-fl" aria-hidden="true">↶</span> Annuler';bRefaire.innerHTML='<span class="gb-fl" aria-hidden="true">↷</span>';
      bAnnul.classList.add("gb-annul");
      var grAnnul=document.createElement("span");grAnnul.className="gb-annuls";barre.insertBefore(grAnnul,bAnnul);grAnnul.appendChild(bAnnul);grAnnul.appendChild(bRefaire);
      function majAnnul(){if(!bAnnul)return;bAnnul.classList.toggle("gb-off",!histoire.length);bRefaire.classList.toggle("gb-off",!refaire.length)}
      majAnnul();
      function majBarre(){
        if(!bPoint)return;var n=aPlacer[etat.points.length];
        bPoint.innerHTML="✕ Point"+(n?" "+n:"");
      }
      majBarre();
      majRepere();
      // tuto animé de cette construction (commun/tuto.js) : toujours accessible, même après la réponse
      // (sous la figure : la barre du haut ne garde que les outils, elle tient en moins de lignes sur téléphone)
      var tutos=document.createElement("div");tutos.className="gb-tutos";
      function boutonTuto(cle,txt){
        var bt=document.createElement("button");bt.type="button";bt.className="gb-b gb-tuto";bt.innerHTML=txt;bt.title="Voir comment faire";
        bt.addEventListener("click",function(e){e.stopPropagation();TUTO.ouvrir(cle)});tutos.appendChild(bt);
        if(!tutos.parentNode)zone.appendChild(tutos);
      }
      if(window.TUTO){
        if(T.tuto&&TUTO.existe(T.tuto))boutonTuto(T.tuto,"▶ Tuto");
        if(outils.indexOf("compas")>=0&&T.tuto!=="compas"&&TUTO.existe("compas"))boutonTuto("compas","▶ Le compas");   // comment marche le compas
      }
      if(T.aide){var pa=document.createElement("p");pa.className="gb-aide";pa.innerHTML=T.aide;zone.insertBefore(pa,barre)}

      // rappel des gestes (si l'élève a des instruments à manipuler)
      if(!T.libre){
        // l'aide aux gestes est repliée (elle prend de la place) ; ouverte d'office les 3 premières fois sur cet appareil
        var vues=0;try{vues=+localStorage.getItem("flash6|gestes")||0;localStorage.setItem("flash6|gestes",vues+1)}catch(_){}
        var mg=document.createElement("details");mg.className="gb-gestes";if(vues<3)mg.open=true;
        mg.addEventListener("click",function(e){e.stopPropagation()});
        mg.innerHTML="<summary>✋ Comment faire les gestes ?</summary>"+(Object.keys(instr).length?"<b>Déplacer</b> : prends l’instrument par le milieu (✥) et glisse. <b>Tourner</b> : poignée <b>⟳</b> (ou reste appuyé dessus puis tourne). ":"")+
          (Object.keys(instr).some(function(k){return INSTRUMENTS[k].bords.length})?"<br><b>Tracer</b> : pars du bord gradué (la bande bleue juste dehors) et glisse le long du bord"+(outils.indexOf("point")>=0?" ; touche le bord pour placer un point":"")+". ":"")+
          (outils.indexOf("compas")>=0?"<br><b>Compas</b> : pose la pointe sur un point, glisse la <b>mine</b> du crayon (ou la tête ↔) pour l’écartement, puis appuie sur le <b>crayon</b> et fais-le tourner pour tracer.":"")+
          "<br><b>Relier deux points</b> : touche-les l’un après l’autre, ou glisse de l’un à l’autre."+
          "<br><b>Effacer un tracé</b> : touche-le (<b>↶ Annuler</b> le fait revenir)."+
          "<br><b>Zoomer</b> : écarte deux doigts sur la figure (<b>⤢</b> pour revenir).";
        mg.innerHTML=mg.innerHTML.replace("</summary><br>","</summary>");
        zone.appendChild(mg);
      }

      // ----- valider (ou répondre par une proposition) -----
      var rang=document.createElement("div");rang.className="row gb-fin";zone.insertBefore(rang,cadre.nextSibling);   // juste sous la figure
      function corriger(){
        var c=T.corrige||{};annulerGeste();cacherLoupe();majBandeau();
        (c.droites||[]).forEach(function(d){var L=long(d[0],d[1]);el("line",{x1:f(L[0][0]),y1:f(L[0][1]),x2:f(L[1][0]),y2:f(L[1][1])},gCorr)});
        (c.segments||[]).forEach(function(d){el("line",{x1:f(d[0][0]),y1:f(d[0][1]),x2:f(d[1][0]),y2:f(d[1][1])},gCorr)});
        (c.cercles||[]).forEach(function(d){el("circle",{cx:f(d[0][0]),cy:f(d[0][1]),r:f(d[1]),class:"gb-vide"},gCorr)});
        Object.keys(c.points||{}).forEach(function(n){croix(gCorr,c.points[n],n,"")});
        Object.keys(instr).forEach(function(k){instr[k].g.classList.add("gi-pale")});
      }
      if(T.libre){rang.classList.add("hide")}         // Géométrie libre : rien à valider
      else if(T.choix){
        T.choix.forEach(function(ch){var b=document.createElement("button");b.type="button";b.className="gb-choix";b.innerHTML=ch;rang.appendChild(b);
          b.addEventListener("click",function(e){e.stopPropagation();if(fait)return;fait=true;var ok=ch===T.r;b.classList.add(ok?"bon":"faux");
            [].forEach.call(rang.children,function(x){if(x.innerHTML===T.r)x.classList.add("bon")});corriger();termine(ok,ch)})});
      }else{
        var bv=document.createElement("button");bv.type="button";bv.textContent="Valider";rang.appendChild(bv);
        bv.addEventListener("click",function(e){
          e.stopPropagation();if(fait)return;fait=true;rang.classList.add("hide");
          var ecart=T.verifier(etat,G);corriger();
          if(ecart<=1)termine(true,"construction juste");
          else if(ecart<=2)termine(true,"construction un peu imprécise",null,{verdict:"Bien, mais pas très précis.",montrer:true});
          else termine(false,"construction à revoir");
        });
      }
      // (pour la Géométrie libre : de quoi ajouter ses propres outils par-dessus l'atelier)
      zone.geo.api={svg:svg,scene:scene,gEleve:gEleve,redessiner:redessiner,noter:noter,vue:vue,regarder:regarder,
        accroches:accrochesPoint,W:W,H:Hh,
        effacer:function(k,item,p){var i=etat[k].indexOf(item);if(i>=0)effacerTrace({k:k,i:i},p||[0,0])}};
    };
  }

  // ---------- OUTILS POUR LES VÉRIFICATIONS (paramètre G de verifier) ----------
  var G={
    V:V,TOL:TOL,TOL_ANG:TOL_ANG,
    // meilleur écart (en tolérances) d'une liste : 0 = parfait, 1 = limite du juste
    min:function(l){return l.length?Math.min.apply(null,l):99},
    // un trait (assez long) sur la droite passant par p, de direction dir : écart
    droite:function(e,p,dir){
      return G.min(e.traits.filter(function(t){return V.dist(t[0],t[1])>1.5}).map(function(t){
        var u=V.sub(t[1],t[0]);return Math.max(V.distDroite(p,t[0],t[1])/TOL,V.ecartAngle(u,dir)/TOL_ANG);
      }));
    },
    // un trait qui va de p à q (dans un sens ou dans l'autre)
    segment:function(e,p,q){
      return G.min(e.traits.map(function(t){return Math.min(Math.max(V.dist(t[0],p),V.dist(t[1],q)),Math.max(V.dist(t[0],q),V.dist(t[1],p)))/TOL}));
    },
    // un point placé (de préférence avec ce nom) près de q
    point:function(e,q,nom){
      var l=e.points.filter(function(p){return !nom||p.nom===nom});if(!l.length)l=e.points;
      return G.min(l.map(function(p){return V.dist(p.p,q)/TOL}));
    },
    // un cercle (ou des arcs qui en font le tour) de centre c et de rayon r
    cercle:function(e,c,r){
      var a=e.arcs.filter(function(x){return V.dist(x.c,c)<2*TOL&&Math.abs(x.r-r)<2*TOL});
      var tour=a.reduce(function(s,x){return s+Math.abs(x.bal)},0);
      if(tour<300)return 99;
      return Math.max.apply(null,a.map(function(x){return Math.max(V.dist(x.c,c),Math.abs(x.r-r))/TOL}));
    }
  };

  // (INSTRUMENTS et el servent aussi aux tutos animés : commun/tuto.js)
  window.GEO={tache:tache,V:V,G:G,W:W,H:Hh,INSTRUMENTS:INSTRUMENTS,el:el,dessinCompas:dessinCompas};
})();
