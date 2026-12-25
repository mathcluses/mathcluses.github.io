// ============================================================================
//  FIGURES GUIDÉES : LE MOTEUR ET LES FIGURES
//  Chaque figure est décrite UNE SEULE FOIS, comme une suite d'étapes de construction
//  (points, segments, cercles, arcs, milieux, carrés, coloriage…). Ces données servent à :
//   • écrire le texte des consignes (FG.texte) ;
//   • dessiner l'aperçu du résultat final, la correction animée et la fiche corrigé (FG.svg) ;
//   • vérifier ce que l'élève trace à l'écran (FG.ecart, avec l'atelier ../questions-flash/commun/geo.js) ;
//   • contrôler la figure elle-même (FG.controler : milieux, intersections, carrés… tout est recalculé).
//  Le cadre fait 10 cm × 7,5 cm (comme l'atelier de géométrie) : 1 unité = 1 cm. DANS CE FICHIER, les positions
//  sont celles du dessin (SVG) : x vers la droite depuis le bord gauche, y vers le BAS depuis le bord du haut.
//  Les consignes, elles, donnent les coordonnées « comme en maths », dans le repère tracé pour l'élève :
//  origine (marquée 0) en bas à gauche, sur la dernière ligne de la grille (ORIGINE = [0 ; 7] du dessin), y vers le HAUT.
//  Le point écrit F.pt("A",[2,1]) est donc annoncé « A (2 ; 6) » (xy() fait la conversion, y annoncé = 7 − y).
//
//  Pour AJOUTER une figure : copier un bloc fig({...}) en bas du fichier. Dans construire(F) :
//   F.etape({plus:"astuce"})               nouvelle étape (le texte est écrit tout seul ; txt:"…" pour l'imposer)
//   F.pt("A",[2,1])                         point placé dans le cadre (x ; y)
//   F.pt("E",{de:"O",dx:-1.5,dy:-2})        point placé à partir d'un autre (à gauche / au-dessus…)
//   F.pt("C",[3,4],{ou:"sur [AB], tel que AC = 2 cm", sur:["[AB]"]})   texte libre (+ contrôle facultatif)
//   F.milieu("I","A","B")   F.inter("O",["[AC]","[BD]"],[5,4])   F.report(["B","C"],"A","c",3)
//   F.seg("A","B",{aide:true})   F.poly(["A","B","C"],{nom:"le triangle ABC"})
//   F.cercle("c","O",3)  ou  F.cercle("c","O",{par:"A"})
//   F.arc("A","F","B",{par:"O"})            arc de centre A qui va de F à B en passant par O
//   F.arc("I","A","C",{via:[2,3],ou:"au-dessus de [AB]"})
//   F.arcCoupe("E",1,"c",true)              partie du cercle (E ; 1 cm) à l'extérieur du cercle c
//   F.carre(["A","B","C","D"],[5,5],"en dessous de [AB]")   F.equi("E","A","M",[4,0])
//   F.sym(["X₁"],["X₄"],["V","W"])          symétriques par rapport à la droite (VW)
//   F.col(Z.disque(O,3),"bleu","le disque")  coloriage (Z.poly, Z.disque, Z.lentille, Z.chemin)
// ============================================================================
(function(){
  // ---------- calcul ----------
  function add(a,b){return [a[0]+b[0],a[1]+b[1]]}function sub(a,b){return [a[0]-b[0],a[1]-b[1]]}
  function mul(a,k){return [a[0]*k,a[1]*k]}function dist(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1])}
  function unit(a){var l=Math.hypot(a[0],a[1])||1;return [a[0]/l,a[1]/l]}
  function dot(a,b){return a[0]*b[0]+a[1]*b[1]}
  function mid(a,b){return [(a[0]+b[0])/2,(a[1]+b[1])/2]}
  function ang(v){return Math.atan2(v[1],v[0])*180/Math.PI}          // degrés, repère de l'écran (y vers le bas)
  function mod(a,m){return ((a%m)+m)%m}
  function surAng(c,r,deg){var t=deg*Math.PI/180;return [c[0]+r*Math.cos(t),c[1]+r*Math.sin(t)]}
  // angle « comme en maths » (sens inverse des aiguilles d'une montre, 0° vers la droite)
  function polaire(c,r,deg){return surAng(c,r,-deg)}
  function distSeg(m,p,q){var u=sub(q,p),l=dot(u,u);if(l<1e-12)return dist(m,p);var t=Math.max(0,Math.min(1,dot(sub(m,p),u)/l));return dist(m,add(p,mul(u,t)))}
  function r2(x){return Math.round(x*100)/100}
  function nb(x){x=r2(x);return String(x).replace("-","−").replace(".",",")}
  function f(x){return (+x).toFixed(3).replace(/\.?0+$/,"")||"0"}

  // arc de centre c qui va de P à Q (en passant par via, sinon le petit arc) : {c,r,a0,bal} comme geo.js
  function arcDe(c,P,Q,via){
    var r=dist(c,P),a0=ang(sub(P,c)),d=mod(ang(sub(Q,c))-a0,360),bal;
    if(d<1e-7)return {c:c,r:r,a0:a0,bal:360};
    if(via){var am=mod(ang(sub(via,c))-a0,360);bal=am<=d?d:d-360}else bal=d<=180?d:d-360;
    return {c:c,r:r,a0:a0,bal:bal};
  }
  function finArc(a){return surAng(a.c,a.r,a.a0+a.bal)}
  function debArc(a){return surAng(a.c,a.r,a.a0)}
  function surLArc(p,a,tol){                                 // p est-il dans le balayage de l'arc a ?
    if(Math.abs(a.bal)>=359.5)return true;tol=tol||0;
    var x=mod(ang(sub(p,a.c))-a.a0,360);
    return a.bal>=0?(x<=a.bal+tol||x>=360-tol):(x>=360+a.bal-tol||x<=tol);
  }
  function cheminArc(a){var e=finArc(a);return "A"+f(a.r)+" "+f(a.r)+" 0 "+(Math.abs(a.bal)>180?1:0)+" "+(a.bal>0?1:0)+" "+f(e[0])+" "+f(e[1])}

  // ---------- zones à colorier (chemins SVG) ----------
  var Z={
    poly:function(l){return "M"+l.map(function(p){return f(p[0])+" "+f(p[1])}).join(" L")+" Z"},
    disque:function(c,r){return "M"+f(c[0]-r)+" "+f(c[1])+" A"+f(r)+" "+f(r)+" 0 1 1 "+f(c[0]+r)+" "+f(c[1])+" A"+f(r)+" "+f(r)+" 0 1 1 "+f(c[0]-r)+" "+f(c[1])+" Z"},
    // départ P puis une liste de morceaux : {L:point} ou {A:[centre, arrivée, (point de passage)]}
    chemin:function(P,l){var s="M"+f(P[0])+" "+f(P[1]),cur=P;
      l.forEach(function(m){if(m.L){s+=" L"+f(m.L[0])+" "+f(m.L[1]);cur=m.L}else{s+=" "+cheminArc(arcDe(m.A[0],cur,m.A[1],m.A[2]));cur=m.A[1]}});
      return s+" Z"},
    lentille:function(c1,c2,P,Q){return Z.chemin(P,[{A:[c1,Q]},{A:[c2,P]}])}
  };

  // ---------- intersections (pour placer les points « à l'intersection de… ») ----------
  function formes(o){                                         // un objet → des formes simples
    if(!o)return [];
    if(o.k==="seg")return [{S:[o.P,o.Q]}];
    if(o.k==="poly"){var l=[];o.Pts.forEach(function(p,i){if(i<o.Pts.length-1||o.ferme!==false)l.push({S:[p,o.Pts[(i+1)%o.Pts.length]]})});return l}
    if(o.k==="cercle")return [{C:o.C,r:o.r}];
    if(o.k==="arc")return [{C:o.A.c,r:o.A.r,arc:o.A}];
    if(o.k==="virtuel")return [{C:o.C,r:o.r}];
    return [];
  }
  function surForme(p,s,tol){tol=tol||1e-6;
    if(s.S)return distSeg(p,s.S[0],s.S[1])<tol;
    return Math.abs(dist(p,s.C)-s.r)<tol&&(!s.arc||surLArc(p,s.arc,.01));
  }
  function interFormes(a,b){
    var res=[];
    if(a.S&&b.S){var p=a.S[0],r=sub(a.S[1],p),q=b.S[0],s=sub(b.S[1],q),d=r[0]*s[1]-r[1]*s[0];if(Math.abs(d)<1e-12)return [];
      var t=((q[0]-p[0])*s[1]-(q[1]-p[1])*s[0])/d;res=[add(p,mul(r,t))]}
    else if(a.S||b.S){var S=a.S?a:b,C=a.S?b:a,dd=unit(sub(S.S[1],S.S[0])),ff=sub(S.S[0],C.C),B=dot(ff,dd),Cc=dot(ff,ff)-C.r*C.r,D=B*B-Cc;
      if(D>=-1e-12){D=Math.sqrt(Math.max(0,D));res=[add(S.S[0],mul(dd,-B-D)),add(S.S[0],mul(dd,-B+D))]}}
    else{var e=dist(a.C,b.C);if(e<1e-12||e>a.r+b.r+1e-9||e<Math.abs(a.r-b.r)-1e-9)return [];
      var x=(e*e+a.r*a.r-b.r*b.r)/(2*e),h=Math.sqrt(Math.max(0,a.r*a.r-x*x)),u=unit(sub(b.C,a.C)),m=add(a.C,mul(u,x)),n=[-u[1],u[0]];
      res=[add(m,mul(n,h)),sub(m,mul(n,h))]}
    return res.filter(function(p){return surForme(p,a,1e-6)&&surForme(p,b,1e-6)});
  }

  // ---------- construction d'une figure ----------
  function Constr(){this.P={};this.O={};this.etapes=[];this.cur=null;this.ordre=[]}
  var CP=Constr.prototype;
  CP.p=function(n){if(Array.isArray(n))return n;if(!this.P[n])throw new Error("point inconnu : "+n);return this.P[n]};
  CP.etape=function(o){o=o||{};this.cur={txt:o.txt,plus:o.plus,objets:[]};this.etapes.push(this.cur);return this};
  CP._add=function(o){o.etape=this.etapes.length-1;this.cur.objets.push(o);if(o.id)this.O[o.id]=o;return o};
  CP._pt=function(n,p,o){if(this.P[n])throw new Error("point déjà défini : "+n);this.P[n]=p;o.n=n;o.p=p;o.k=o.k||"pt";this.ordre.push(n);return this._add(o)};
  CP.pt=function(n,p,opt){opt=opt||{};var o={ou:opt.ou,sur:opt.sur,lab:opt.lab,verifie:opt.verifie};
    if(!Array.isArray(p)){o.de=p.de;o.dx=p.dx||0;o.dy=p.dy||0;p=add(this.p(p.de),[o.dx,o.dy])}
    return this._pt(n,p,o)};
  CP.milieu=function(n,a,b){return this._pt(n,mid(this.p(a),this.p(b)),{k:"milieu",a:a,b:b})};
  CP.virtuel=function(id,c,r,nom){this.O[id]={k:"virtuel",id:id,C:this.p(c),c:c,r:r,nom:nom||("le cercle de centre "+c+" et de rayon "+nb(r)+" cm")};return this};
  CP.inter=function(n,ids,pres,opt){opt=opt||{};var self=this,F1=[],F2=[];
    ids.forEach(function(id,i){if(!self.O[id])throw new Error("objet inconnu : "+id);(i?F2:F1).push.apply(i?F2:F1,formes(self.O[id]))});
    var c=[];F1.forEach(function(a){F2.forEach(function(b){c=c.concat(interFormes(a,b))})});
    if(!c.length)throw new Error("pas d'intersection pour "+n);
    c.sort(function(u,v){return dist(u,pres)-dist(v,pres)});
    return this._pt(n,c[0],{k:"inter",sur:ids,ou:opt.ou,lab:opt.lab});
  };
  // reporter une longueur (corde) sur un cercle, à partir d'un point, dans le sens des aiguilles d'une montre (ou non)
  CP.report=function(noms,depuis,idc,corde,antihoraire){
    var C=this.O[idc],p=this.p(depuis),pas=2*Math.asin(corde/(2*C.r))*180/Math.PI*(antihoraire?-1:1),a=ang(sub(p,C.C)),self=this;
    var o=this._add({k:"report",noms:noms,depuis:depuis,cercle:idc,corde:corde,anti:!!antihoraire});
    noms.forEach(function(n,i){var q=surAng(C.C,C.r,a+pas*(i+1));self.P[n]=q;self.ordre.push(n)});
    o.pts=noms.map(function(n){return self.P[n]});return o;
  };
  CP.seg=function(a,b,opt){opt=opt||{};return this._add({k:"seg",id:"["+a+b+"]",a:a,b:b,P:this.p(a),Q:this.p(b),aide:opt.aide,nom:opt.nom,epais:opt.epais})};
  CP.poly=function(l,opt){opt=opt||{};var self=this;return this._add({k:"poly",id:opt.id||l.join(""),pts:l,Pts:l.map(function(n){return self.p(n)}),nom:opt.nom,aide:opt.aide,ferme:opt.ferme})};
  CP.cercle=function(id,c,r,opt){opt=opt||{};var par=null;if(typeof r==="object"){par=r.par;r=dist(this.p(c),this.p(par))}
    return this._add({k:"cercle",id:id,c:c,C:this.p(c),r:r,par:par,aide:opt.aide,nom:opt.nom||("le cercle de centre "+c)})};
  CP.arc=function(c,de,a,opt){opt=opt||{};var A=arcDe(this.p(c),this.p(de),this.p(a),opt.par?this.p(opt.par):opt.via);
    return this._add({k:"arc",id:opt.id||("arc"+c+de+a),c:c,de:de,a:a,par:opt.par,ou:opt.ou,A:A,r:A.r,aide:opt.aide,epais:opt.epais,quart:opt.quart,nom:opt.nom||("l’arc de centre "+c)})};
  // partie du cercle (c ; r) à l'extérieur (ou à l'intérieur) du cercle idc
  CP.arcCoupe=function(c,r,idc,ext,opt){opt=opt||{};var K=this.O[idc],C=this.p(c),I=interFormes({C:C,r:r},{C:K.C,r:K.r});
    if(I.length<2)throw new Error("arcCoupe : pas deux intersections");
    var via=add(C,mul(unit(sub(C,K.C)),ext?r:-r)),A=arcDe(C,I[0],I[1],via);
    return this._add({k:"arc",coupe:idc,ext:ext,id:opt.id||("arc"+c+r),c:c,A:A,r:r,X:I,nom:opt.nom||("l’arc de centre "+c)})};
  // carré ABCD construit sur [AB] déjà placé : C et D du côté du point « vers »
  CP.carre=function(l,vers,ou){var A=this.p(l[0]),B=this.p(l[1]),u=sub(B,A),n=[-u[1],u[0]];if(dot(n,sub(vers,A))<0)n=mul(n,-1);
    var o=this._add({k:"carre",pts:l,ou:ou,id:"carre"+l.join("")});
    this.P[l[2]]=add(B,n);this.P[l[3]]=add(A,n);this.ordre.push(l[2],l[3]);
    o.Pts=l.map(function(k){return this.P[k]},this);return o};
  CP.equi=function(n,a,b,vers,ou){var A=this.p(a),B=this.p(b),u=sub(B,A),m=mid(A,B),h=unit([-u[1],u[0]]);if(dot(h,sub(vers,m))<0)h=mul(h,-1);
    var o=this._pt(n,add(m,mul(h,dist(A,B)*Math.sqrt(3)/2)),{k:"equi",a:a,b:b,ou:ou});o.id="equi"+a+b+n;return o};
  CP.sym=function(src,dst,axe){var P=this.p(axe[0]),Q=this.p(axe[1]),u=unit(sub(Q,P)),self=this;
    var o=this._add({k:"sym",src:src,dst:dst,axe:axe});
    src.forEach(function(s,i){var m=self.p(s),h=add(P,mul(u,dot(sub(m,P),u)));self.P[dst[i]]=sub(mul(h,2),m);self.ordre.push(dst[i])});
    return o};
  CP.col=function(d,couleur,quoi){return this._add({k:"col",d:d,couleur:couleur,quoi:quoi})};

  var COULEURS={jaune:"#fde047",orange:"#fb923c",rouge:"#ef4444",rose:"#f9a8d4",violet:"#a78bfa",bleu:"#3b82f6","bleu clair":"#bae6fd",
    "bleu foncé":"#1e3a8a",turquoise:"#2dd4bf",vert:"#22c55e","vert clair":"#bbf7d0",marron:"#a16207",beige:"#fde7c4",noir:"#1f2937",
    blanc:"#ffffff",gris:"#9ca3af","gris clair":"#e5e7eb",bordeaux:"#9f1239","jaune clair":"#fef9c3",or:"#facc15"};

  // ---------- les points définis par chaque objet ----------
  function pointsDe(o){
    if(o.n)return [o.n];
    if(o.k==="report")return o.noms.slice();
    if(o.k==="carre")return o.pts.slice(2);
    if(o.k==="sym")return o.dst.slice();
    return [];
  }
  // les traits qu'un objet fait tracer (pour le dessin et la vérification) : {t:"S",P,Q,a,b} {t:"C",C,r} {t:"A",A}
  function traits(o){
    if(o.k==="seg")return [{t:"S",P:o.P,Q:o.Q,a:o.a,b:o.b,aide:o.aide,epais:o.epais}];
    if(o.k==="poly"||o.k==="carre"){var l=[],P=o.Pts,N=o.pts;P.forEach(function(p,i){if(i<P.length-1||o.ferme!==false)l.push({t:"S",P:p,Q:P[(i+1)%P.length],a:N[i],b:N[(i+1)%P.length],aide:o.aide})});return l}
    if(o.k==="equi")return o.cotes||[];        // (les deux côtés, calculés une fois la figure finie : voir plus bas)
    if(o.k==="cercle")return [{t:"C",C:o.C,r:o.r,aide:o.aide}];
    if(o.k==="arc")return [{t:"A",A:o.A,aide:o.aide,epais:o.epais}];
    return [];
  }

  // ---------- texte des consignes ----------
  function liste(l){return l.length<2?l.join(""):l.slice(0,-1).join(", ")+" et "+l[l.length-1]}
  var ORIGINE=[0,7];                                          // origine du repère, en coordonnées du dessin
  function xy(p){return "("+nb(p[0]-ORIGINE[0])+" ; "+nb(ORIGINE[1]-p[1])+")"}
  // l'étape i fait-elle placer des points par leurs coordonnées ? (alors on montre le repère)
  function aCoord(fig,i){return fig.etapes[i].objets.some(function(o){return o.k==="pt"&&!o.ou&&!o.de})}
  function figACoord(fig){return fig.etapes.some(function(e,i){return aCoord(fig,i)})}
  // le repère gradué (axes sur les lignes de la grille, graduations tous les 1 cm, numérotées)
  // (sans) : abscisses à ne pas numéroter, parce qu'un point nommé de la figure est posé là, sur l'axe (son nom serait sur le nombre)
  function repere(W,H,sans){sans=sans||[];var ox=ORIGINE[0],oy=ORIGINE[1],k,d="M"+f(ox)+" "+f(H)+" V.12 M"+f(ox-.13)+" .34 L"+f(ox)+" .1 L"+f(ox+.13)+" .34 M0 "+f(oy)+" H"+f(W-.12)+" M"+f(W-.34)+" "+f(oy-.13)+" L"+f(W-.1)+" "+f(oy)+" L"+f(W-.34)+" "+f(oy+.13),t="";
    for(k=Math.ceil(-ox);ox+k<W-.4;k++)if(k){d+=" M"+f(ox+k)+" "+f(oy-.09)+" V"+f(oy+.09);if(!sans.some(function(x){return Math.abs(x-ox-k)<.45}))t+='<text x="'+f(ox+k)+'" y="'+f(oy+.36)+'" text-anchor="middle">'+k+"</text>"}
    for(k=Math.ceil(oy-H);oy-k>.4;k++)if(k){d+=" M"+f(ox-.09)+" "+f(oy-k)+" H"+f(ox+.09);t+='<text x="'+f(ox+.16)+'" y="'+f(oy-k+.1)+'">'+k+"</text>"}
    return '<g class="fg-repere"><path d="'+d+'"/>'+t+'<text x="'+f(ox+.12)+'" y="'+f(oy+.36)+'">0</text></g>'}   // (« 0 », pas « O » : beaucoup de figures ont déjà un point O)

  function relatif(o){var t=[];
    if(o.dx)t.push(nb(Math.abs(o.dx))+" cm "+(o.dx<0?"à gauche":"à droite"));
    if(o.dy)t.push(nb(Math.abs(o.dy))+" cm "+(o.dy<0?"au-dessus":"en dessous"));
    return "à "+liste(t).replace(/^à /,"")+" de "+o.de}
  function nomPoly(o){if(o.nom)return o.nom;var n=o.pts.length;
    return (n===3?"le triangle ":n===4?"le quadrilatère ":n===6?"l’hexagone ":n===12?"le dodécagone ":"le polygone ")+o.pts.join("")}
  function nomObj(fig,id){var o=fig.O[id];if(!o)return id;if(o.nom)return o.nom;if(o.k==="seg")return id;if(o.k==="poly")return nomPoly(o);return id}
  function phraseArc(o){
    if(o.coupe)return "la partie du cercle de centre "+o.c+" et de rayon "+nb(o.r)+" cm qui est "+(o.ext?"à l’extérieur":"à l’intérieur")+" de "+o.coupeNom;
    return "de centre "+o.c+", de "+o.de+" à "+o.a+(o.ou?" ("+o.ou+")":"");
  }
  // une étape → une ou plusieurs phrases (les objets voisins de même sorte sont regroupés)
  function texte(fig,i){
    var et=fig.etapes[i];if(et.txt)return et.txt+(et.plus?" <i>"+et.plus+"</i>":"");
    var ob=et.objets,phr=[],j=0;
    function cle(o){
      if(o.k==="pt")return o.ou?"pt-ou-"+j:o.de?"pt-de":"pt-xy";
      if(o.k==="seg"||o.k==="poly")return "trace-"+(o.aide?1:0)+(o.k==="poly"&&o.nom?"-"+j:"");
      if(o.k==="cercle")return o.par?"cercle-par":"cercle-"+r2(o.r)+"-"+(o.aide?1:0);
      if(o.k==="arc")return o.coupe?"coupe-"+r2(o.r)+"-"+o.coupe+o.ext:"arc-"+(o.par||"")+(o.quart?"q":"");
      if(o.k==="carre")return "carre-"+o.ou;
      if(o.k==="equi")return "equi";
      return o.k;
    }
    while(j<ob.length){
      var k=cle(ob[j]),g=[ob[j]];j++;
      while(j<ob.length&&cle(ob[j])===k&&!/^pt-ou|^(inter|report|sym)$/.test(k)){g.push(ob[j]);j++}
      var o=g[0];
      switch(o.k){
        case "pt":
          if(o.ou)phr.push("Place le point "+o.n+" "+o.ou+".");
          else if(o.de)phr.push(g.length===1?"Place le point "+o.n+" "+relatif(o)+".":"Place les points : "+g.map(function(x){return x.n+" "+relatif(x)}).join(" ; ")+".");
          else phr.push(g.length===1?"Place le point "+o.n+" "+xy(o.p)+".":"Place les points "+liste(g.map(function(x){return x.n+" "+xy(x.p)}))+".");
          g.forEach(function(x){if(x.verifie)phr.push("<i>"+x.verifie+"</i>")});
          break;
        case "milieu":
          phr.push(g.length===1?"Place le milieu "+o.n+" du segment ["+o.a+o.b+"].":"Place les milieux "+liste(g.map(function(x){return x.n}))+" des segments "+liste(g.map(function(x){return "["+x.a+x.b+"]"}))+".");break;
        case "inter":
          phr.push("Place le point "+o.n+" à l’intersection de "+nomObj(fig,o.sur[0])+" et de "+nomObj(fig,o.sur[1])+(o.ou?" ("+o.ou+")":"")+".");break;
        case "report":
          phr.push("Écartement du compas : "+nb(o.corde)+" cm. Pointe sur "+o.depuis+" et marque le point "+o.noms[0]+" sur "+nomObj(fig,o.cercle)+", en tournant dans le sens "+(o.anti?"inverse des aiguilles":"des aiguilles")+" d’une montre ; pointe sur "+o.noms[0]+" pour marquer "+o.noms[1]+(o.noms.length>2?", et ainsi de suite jusqu’à "+o.noms[o.noms.length-1]:"")+".");break;
        case "seg":case "poly":
          var noms=g.map(function(x){return x.k==="seg"?(x.nom||x.id):nomPoly(x)}),tout=g.every(function(x){return x.k==="seg"&&!x.nom});
          phr.push("Trace"+(o.aide?" au crayon léger":"")+" "+(tout?(g.length===1?"le segment ":"les segments ")+liste(noms):liste(noms))+".");break;
        case "cercle":
          if(o.par)phr.push("Trace "+(o.aide?"au crayon léger ":"")+"le cercle de centre "+o.c+" qui passe par "+o.par+".");
          else phr.push("Trace "+(o.aide?"au crayon léger ":"")+(g.length===1?"le cercle de centre "+o.c:"les cercles de centres "+liste(g.map(function(x){return x.c})))+" et de rayon "+nb(o.r)+" cm.");
          break;
        case "arc":
          if(o.coupe){g.forEach(function(x){x.coupeNom=nomObj(fig,x.coupe)});
            phr.push("Trace "+(g.length===1?phraseArc(o):"les parties des cercles de centres "+liste(g.map(function(x){return x.c}))+" et de rayon "+nb(o.r)+" cm qui sont "+(o.ext?"à l’extérieur":"à l’intérieur")+" de "+o.coupeNom)+".")}
          else if(o.par)phr.push(g.length===1?"Trace l’arc de cercle de centre "+o.c+" qui va de "+o.de+" à "+o.a+" en passant par "+o.par+".":
            "Trace les arcs de cercle qui passent par "+o.par+" : "+g.map(function(x){return "de centre "+x.c+", de "+x.de+" à "+x.a}).join(" ; ")+".");
          else phr.push((g.length===1?"Trace l’arc de cercle "+phraseArc(o):"Trace les "+(o.quart?"quarts de cercle":"arcs de cercle")+" : "+g.map(phraseArc).join(" ; "))+".");
          break;
        case "carre":
          phr.push((g.length===1?"Construis le carré "+o.pts.join(""):"Construis les carrés "+liste(g.map(function(x){return x.pts.join("")})))+(o.ou?", "+o.ou:"")+" (à l’équerre et à la règle), puis trace "+(g.length===1?"ses côtés":"leurs côtés")+".");break;
        case "equi":
          g.forEach(function(x){phr.push("Construis au compas le point "+x.n+" tel que "+x.a+x.b+x.n+" soit un triangle équilatéral"+(x.ou?" ("+x.ou+")":"")+", puis trace ["+x.a+x.n+"] et ["+x.b+x.n+"].")});break;
        case "sym":
          phr.push("Place "+(o.dst.length>1?"les points "+liste(o.dst)+", symétriques de "+liste(o.src):"le point "+o.dst[0]+", symétrique de "+o.src[0])+" par rapport à la droite ("+o.axe.join("")+").");break;
        case "col":
          var c=g.map(function(x){return x.quoi+" en "+x.couleur});
          phr.push("Colorie "+liste(c)+".");break;
      }
    }
    return phr.join(" ").replace(/\bde le /g,"du ").replace(/\bà le /g,"au ")+(et.plus?" <i>"+et.plus+"</i>":"");
  }
  // phrase courte qui désigne un trait (pour dire à l'élève ce qui manque)
  function decrire(t){
    if(t.t==="S")return t.a&&t.b?"["+t.a+t.b+"]":"un segment";
    if(t.t==="C")return "le cercle de rayon "+nb(t.r)+" cm";
    return "l’arc de rayon "+nb(t.A.r)+" cm";
  }

  // ---------- dessin (SVG) ----------
  // o : {jusqua, actuelle, seulement, couleurs, points, aides:"leger"|"cache", theme:"papier"|"sombre", cadre, grille, repere, cm, interieur}
  function svg(fig,o){
    o=o||{};var n=fig.etapes.length,j0=o.seulement!=null?o.seulement:0,j1=o.seulement!=null?o.seulement:(o.jusqua==null?n-1:o.jusqua);
    var fills=[],lignes=[],pts=[],vus={};
    for(var i=j0;i<=j1;i++){
      fig.etapes[i].objets.forEach(function(ob,k){
        var nouv=i===o.actuelle?" fg-new":"",sig=' data-e="'+i+"."+k+'"';
        if(ob.k==="col"){if(o.couleurs!==false)fills.push('<path class="fg-col'+nouv+'"'+sig+' d="'+ob.d+'" fill="'+(COULEURS[ob.couleur]||ob.couleur)+'"/>');return}
        traits(ob).forEach(function(t,m){
          if(t.aide&&o.aides==="cache")return;
          var cl="fg-l"+(t.aide?" fg-aide":"")+(t.epais?" fg-epais":"")+nouv,s=sig+(m?' data-m="'+m+'"':"");
          if(t.t==="S")lignes.push('<line class="'+cl+'"'+s+' pathLength="1" x1="'+f(t.P[0])+'" y1="'+f(t.P[1])+'" x2="'+f(t.Q[0])+'" y2="'+f(t.Q[1])+'"/>');
          else if(t.t==="C")lignes.push('<circle class="'+cl+'"'+s+' pathLength="1" cx="'+f(t.C[0])+'" cy="'+f(t.C[1])+'" r="'+f(t.r)+'"/>');
          else{var d=debArc(t.A);lignes.push('<path class="'+cl+'"'+s+' pathLength="1" d="M'+f(d[0])+" "+f(d[1])+" "+cheminArc(t.A)+'"/>')}
        });
        if(o.points)pointsDe(ob).forEach(function(nm){if(vus[nm])return;vus[nm]=1;var p=fig.P[nm],q=etiquette(fig,nm),s=.11;
          pts.push('<g class="fg-pt'+nouv+'"><path d="M'+f(p[0]-s)+" "+f(p[1]-s)+"L"+f(p[0]+s)+" "+f(p[1]+s)+"M"+f(p[0]-s)+" "+f(p[1]+s)+"L"+f(p[0]+s)+" "+f(p[1]-s)+'"/><text x="'+f(q[0])+'" y="'+f(q[1])+'">'+nm+"</text></g>")});
      });
    }
    // les points déjà placés aux étapes d'avant (quand on ne dessine qu'une étape, ils ne sont pas répétés)
    var corps='<g class="fg-fills">'+fills.join("")+'</g><g class="fg-lignes">'+lignes.join("")+'</g><g class="fg-pts">'+pts.join("")+"</g>";
    if(o.interieur)return corps;
    var W=fig.W,H=fig.H,fond="";
    if(o.cadre!==false)fond+='<rect class="fg-fond" x="0" y="0" width="'+W+'" height="'+H+'"/>';
    if(o.grille){var g=[],pas=o.grille;for(var x=pas;x<W-1e-9;x+=pas)g.push('<line x1="'+f(x)+'" y1="0" x2="'+f(x)+'" y2="'+H+'"/>');
      for(var y=pas;y<H-1e-9;y+=pas)g.push('<line x1="0" y1="'+f(y)+'" x2="'+W+'" y2="'+f(y)+'"/>');fond+='<g class="fg-grille">'+g.join("")+"</g>"}
    if(o.repere){var noms=Object.keys(vus).concat(o.depart?fig.etapes[0].objets.reduce(function(l,ob){return l.concat(pointsDe(ob))},[]):[]);
      fond+=repere(W,H,noms.filter(function(nm){return Math.abs(fig.P[nm][1]-ORIGINE[1])<.3}).map(function(nm){return fig.P[nm][0]}))}
    if(o.depart)fond+=o.depart;
    var X0=o.repere&&ORIGINE[0]<.6?-.6:0;                     // avec un repère : petite marge à gauche pour voir tout l'axe des ordonnées
    var taille=o.cm?' width="'+f(W-X0)+'cm" height="'+H+'cm"':"";
    return '<svg xmlns="http://www.w3.org/2000/svg" class="fg-svg fg-'+(o.theme||"papier")+(o.classe?" "+o.classe:"")+'" viewBox="'+f(X0)+' 0 '+f(W-X0)+" "+H+'"'+taille+' role="img" aria-label="'+fig.titre+'">'+fond+corps+(o.cadre!==false?'<rect class="fg-bord" x="0" y="0" width="'+W+'" height="'+H+'"/>':"")+"</svg>";
  }
  function etiquette(fig,nm){
    var p=fig.P[nm],o=fig.lab[nm];if(o)return add(p,o);
    var u=unit(sub(p,fig.centre));if(dist(p,fig.centre)<.05)u=[.7,-.7];
    return add(p,[u[0]*.32-.1,u[1]*.32+.12]);
  }
  // les points « de départ » (première étape) dessinés sur la fiche élève
  function depart(fig){var s="";fig.etapes[0].objets.forEach(function(o){pointsDe(o).forEach(function(nm){var p=fig.P[nm],q=etiquette(fig,nm),k=.11;
    s+='<g class="fg-pt"><path d="M'+f(p[0]-k)+" "+f(p[1]-k)+"L"+f(p[0]+k)+" "+f(p[1]+k)+"M"+f(p[0]-k)+" "+f(p[1]+k)+"L"+f(p[0]+k)+" "+f(p[1]-k)+'"/><text x="'+f(q[0])+'" y="'+f(q[1])+'">'+nm+"</text></g>"})});return s}

  // ---------- vérifier ce que l'élève a tracé (atelier geo.js) ----------
  // e : {traits:[[p,q]…], arcs:[{c,r,a0,bal}…], points:[{p,nom}…]} ; renvoie [{quoi, ecart}] (écart en tolérances : ≤ 1 juste)
  var TOL=.35;
  function couvre(q,e,rCible,cCible){                  // distance de q au plus proche trait de l'élève
    var best=99;
    e.traits.forEach(function(t){best=Math.min(best,distSeg(q,t[0],t[1]))});
    e.arcs.forEach(function(a){if(cCible&&(dist(a.c,cCible)>2*TOL||Math.abs(a.r-rCible)>2*TOL))return;
      if(surLArc(q,a,4))best=Math.min(best,Math.abs(dist(q,a.c)-a.r))});
    return best;
  }
  function ecartTrait(t,e){
    var ech=[],k;
    if(t.t==="S"){for(k=0;k<=8;k++)ech.push(add(t.P,mul(sub(t.Q,t.P),k/8)));
      return Math.max.apply(null,ech.map(function(q){var m=99;e.traits.forEach(function(s){m=Math.min(m,distSeg(q,s[0],s[1]))});return m}))/TOL}
    var A=t.t==="C"?{c:t.C,r:t.r,a0:0,bal:360}:t.A,n=t.t==="C"?16:Math.max(4,Math.round(Math.abs(A.bal)/20));
    for(k=0;k<=n;k++){if(t.t==="C"&&k===n)break;var u=t.t==="C"?k/n:(.04+.92*k/n);ech.push(surAng(A.c,A.r,A.a0+A.bal*u))}
    return Math.max.apply(null,ech.map(function(q){return couvre(q,e,A.r,A.c)}))/TOL;
  }
  function ecartPoint(p,nom,e){var l=e.points.filter(function(x){return x.nom===nom});if(!l.length)l=e.points;
    return l.length?Math.min.apply(null,l.map(function(x){return dist(x.p,p)}))/TOL:99}
  function ecart(fig,i,e){
    var res=[];
    fig.etapes[i].objets.forEach(function(o){
      if(o.k==="col")return;
      traits(o).forEach(function(t){res.push({quoi:decrire(t),ecart:ecartTrait(t,e)})});
      pointsDe(o).forEach(function(nm){res.push({quoi:"le point "+nm,ecart:ecartPoint(fig.P[nm],nm,e)})});
    });
    return res;
  }

  // ---------- contrôle de la figure (pour l'auteur et les tests automatiques) ----------
  // tout ce que disent les consignes est recalculé : milieux, intersections, reports, carrés, symétries, rayons, cadre
  function controler(fig){
    var err=[],E=1e-6,connus={},W=fig.W,H=fig.H;
    function ok(c,m){if(!c)err.push(fig.id+" : "+m)}
    function dedans(p,m,marge){marge=marge==null?.25:marge;ok(p[0]>=marge-E&&p[0]<=W-marge+E&&p[1]>=marge-E&&p[1]<=H-marge+E,m+" hors du cadre "+xy(p))}
    function connu(n,m){ok(connus[n],m+" : le point "+n+" est utilisé avant d’être placé")}
    ok(W<=18&&H<=26,"cadre trop grand pour une feuille A4");
    fig.etapes.forEach(function(et,i){
      ok(et.objets.length>0,"étape "+(i+1)+" vide");
      ok(texte(fig,i).length>10,"étape "+(i+1)+" sans texte");
      et.objets.forEach(function(o){
        var m="étape "+(i+1)+" ("+o.k+")";
        ["a","b","c","de","par"].forEach(function(k){if(typeof o[k]==="string"&&fig.P[o[k]])connu(o[k],m)});
        (o.k==="poly"||o.k==="carre"?o.pts.slice(0,o.k==="carre"?2:99):[]).forEach(function(n){connu(n,m)});
        if(o.k==="report")connu(o.depuis,m);
        if(o.k==="sym"){o.src.concat(o.axe).forEach(function(n){connu(n,m)})}
        if(o.k==="milieu")ok(dist(o.p,mid(fig.P[o.a],fig.P[o.b]))<E,m+" milieu faux");
        if(o.k==="inter"||(o.k==="pt"&&o.sur))o.sur.forEach(function(id){var F=formes(fig.O[id]);ok(F.length&&F.some(function(s){return surForme(o.p,s,1e-6)}),m+" : "+o.n+" n’est pas sur "+id)});
        if(o.k==="report"){var C=fig.O[o.cercle],prec=fig.P[o.depuis];ok(Math.abs(dist(prec,C.C)-C.r)<E,m+" départ hors du cercle");
          o.noms.forEach(function(n){var p=fig.P[n];ok(Math.abs(dist(p,C.C)-C.r)<E,m+" "+n+" hors du cercle");ok(Math.abs(dist(p,prec)-o.corde)<E,m+" "+n+" mauvais report");prec=p})}
        if(o.k==="carre"){var P=o.Pts,s=dist(P[0],P[1]);for(var q=0;q<4;q++){ok(Math.abs(dist(P[q],P[(q+1)%4])-s)<E,m+" côtés inégaux");
          ok(Math.abs(dot(sub(P[(q+1)%4],P[q]),sub(P[(q+2)%4],P[(q+1)%4])))<E,m+" angle non droit")}}
        if(o.k==="equi"){var A=fig.P[o.a],B=fig.P[o.b];ok(Math.abs(dist(A,o.p)-dist(A,B))<E&&Math.abs(dist(B,o.p)-dist(A,B))<E,m+" triangle non équilatéral")}
        if(o.k==="sym"){var X=fig.P[o.axe[0]],Y=fig.P[o.axe[1]];o.src.forEach(function(s,j){var a=fig.P[s],b=fig.P[o.dst[j]],h=mid(a,b);
          ok(Math.abs((h[0]-X[0])*(Y[1]-X[1])-(h[1]-X[1])*(Y[0]-X[0]))<E&&Math.abs(dot(sub(b,a),sub(Y,X)))<E,m+" symétrique faux")})}
        if(o.k==="cercle"&&o.par)ok(Math.abs(dist(o.C,fig.P[o.par])-o.r)<E,m+" rayon faux");
        if(o.k==="arc"){var A2=o.A;
          if(!o.coupe){ok(Math.abs(dist(fig.P[o.a],A2.c)-A2.r)<E,m+" : "+o.a+" n’est pas sur l’arc de centre "+o.c);
            ok(dist(finArc(A2),fig.P[o.a])<1e-5,m+" fin d’arc fausse");
            if(o.par){var pp=fig.P[o.par];ok(Math.abs(dist(pp,A2.c)-A2.r)<E&&surLArc(pp,A2,.01),m+" : l’arc ne passe pas par "+o.par)}}
          else{var K=fig.O[o.coupe];o.X.forEach(function(x){ok(Math.abs(dist(x,K.C)-K.r)<E,m+" coupe fausse")})}}
        if(o.k==="pt"&&!o.ou&&!o.de)ok(o.p[0]>=ORIGINE[0]+.2-E&&o.p[1]<=ORIGINE[1]+E,m+" : "+o.n+" est en dehors du repère (coordonnée négative)");
        pointsDe(o).forEach(function(n){connus[n]=1;dedans(fig.P[n],m+" : "+n)});
        traits(o).forEach(function(t){
          if(t.t==="S"){dedans(t.P,m,0);dedans(t.Q,m,0)}
          else{var A3=t.t==="C"?{c:t.C,r:t.r,a0:0,bal:360}:t.A;for(var z=0;z<=36;z++)dedans(surAng(A3.c,A3.r,A3.a0+A3.bal*z/36),m+" (tracé)",.05)}
        });
      });
    });
    return err;
  }

  // ---------- les figures ----------
  var FIGURES=[];
  function fig(def){
    var F=new Constr();def.construire(F,Z);
    var o={id:def.id,titre:def.titre,resume:def.resume,niveau:def.niveau,etoiles:def.etoiles,duree:def.duree,instruments:def.instruments,
      notions:def.notions||"",W:10,H:7.5,P:F.P,O:F.O,etapes:F.etapes,ordre:F.ordre,lab:def.lab||{},centre:def.centre||[5,3.75],source:def.source||""};
    FIGURES.push(o);
  }
  var NIV={"6e":1,"5e":2,"4e":3,"3e":4};

  // 1. Vitrail à quatre pétales ------------------------------------------------
  fig({id:"vitrail",titre:"Vitrail à quatre pétales",niveau:"6e",etoiles:1,duree:"20 min",instruments:["regle","compas"],centre:[5,4],
    resume:"Un carré, ses milieux et quatre demi-cercles : une rosace de vitrail gothique.",notions:"milieu, diagonales, demi-cercle",
    lab:{O:[.18,-.2]},
    construire:function(F,Z){
      F.etape();F.pt("A",[2,1]);F.pt("B",[8,1]);F.pt("C",[8,7]);F.pt("D",[2,7]);F.poly(["A","B","C","D"],{nom:"le carré ABCD"});
      F.etape();F.milieu("I","A","B");F.milieu("J","B","C");F.milieu("K","C","D");F.milieu("L","D","A");
      F.etape();F.seg("A","C");F.seg("B","D");F.inter("O",["[AC]","[BD]"],[5,4]);
      F.etape({plus:"Pointe du compas sur I, écartement IA (3 cm) : l’arc reste à l’intérieur du carré."});
      F.arc("I","A","B",{par:"O"});F.arc("J","B","C",{par:"O"});F.arc("K","C","D",{par:"O"});F.arc("L","D","A",{par:"O"});
      F.etape();F.cercle("c","O",{par:"I"});
      var P=F.P;
      F.etape();F.col(Z.poly([P.A,P.B,P.C,P.D]),"jaune","le reste du carré");F.col(Z.disque(P.O,3),"bleu","le reste du disque");
      F.col([Z.lentille(P.I,P.J,P.O,P.B),Z.lentille(P.J,P.K,P.O,P.C),Z.lentille(P.K,P.L,P.O,P.D),Z.lentille(P.L,P.I,P.O,P.A)].join(" "),"rouge","les quatre pétales");
    }});

  // 2. Hibou ---------------------------------------------------------------------
  fig({id:"hibou",titre:"Hibou en cercles",niveau:"6e",etoiles:1,duree:"20 min",instruments:["regle","compas"],centre:[5,4.5],
    resume:"Un hibou tout rond posé sur sa branche : cercles, triangles et un peu de symétrie.",notions:"cercle (centre, rayon), segment",
    lab:{G:[-.2,-.22],H:[.05,-.22],O:[.15,.4],V:[.15,.4]},
    construire:function(F,Z){
      F.etape();F.pt("O",[5,4.5]);F.cercle("corps","O",2.5,{nom:"le grand cercle"});
      F.etape({plus:"Les deux yeux se touchent."});F.pt("G",[4,3.5]);F.pt("H",[6,3.5]);F.cercle("og","G",1);F.cercle("oh","H",1);
      F.etape();F.cercle("pg","G",.4);F.cercle("ph","H",.4);
      F.etape();F.pt("K",[4.6,4.6]);F.pt("L",[5.4,4.6]);F.pt("M",[5,5.3]);F.poly(["K","L","M"],{nom:"le bec KLM (un triangle)"});
      F.etape({plus:"Ce sont les oreilles. P, Q, S et T sont sur le grand cercle : vérifie-le au compas."});
      F.pt("P",[3.5,2.5],{sur:["corps"]});F.pt("Q",[3,3],{sur:["corps"]});F.pt("R",[2.6,1.4]);F.pt("S",[6.5,2.5],{sur:["corps"]});F.pt("T",[7,3],{sur:["corps"]});F.pt("U",[7.4,1.4]);
      F.seg("Q","R");F.seg("R","P");F.seg("T","U");F.seg("U","S");
      F.etape();F.pt("V",[5,6.1]);F.cercle("ventre","V",.8);
      F.etape({plus:"Le hibou est posé dessus : la branche touche le grand cercle."});F.pt("W",[1,7]);F.pt("X",[9,7]);F.seg("W","X",{nom:"la branche [WX]"});
      var P=F.P;
      F.etape();F.col(Z.poly([P.P,P.Q,P.R])+" "+Z.poly([P.S,P.T,P.U])+" "+Z.disque(P.O,2.5),"marron","le corps et les oreilles");
      F.col(Z.disque(P.V,.8),"beige","le ventre");F.col(Z.disque(P.G,1)+" "+Z.disque(P.H,1),"jaune","les yeux");
      F.col(Z.disque(P.G,.4)+" "+Z.disque(P.H,.4),"noir","les pupilles");F.col(Z.poly([P.K,P.L,P.M]),"orange","le bec");
    }});

  // 3. Frise de vagues -----------------------------------------------------------
  fig({id:"frise",titre:"Frise de vagues",niveau:"6e",etoiles:1,duree:"25 min",instruments:["regle","compas"],centre:[5,4],
    resume:"Des demi-cercles qui ondulent au-dessus et au-dessous d’une ligne : une frise à prolonger.",notions:"milieu, demi-cercle, diamètre",
    lab:{A:[-.45,.12],B:[.12,.12],C:[-.15,-.18],D:[.08,-.18],E:[.08,-.18],I:[-.12,.42],J:[-.12,-.15],K:[-.12,.42],L:[-.12,-.15]},
    construire:function(F,Z){
      F.etape();F.pt("A",[1,4]);F.pt("B",[9,4]);F.seg("A","B");
      F.etape();F.pt("C",[3,4],{ou:"sur [AB], tel que AC = 2 cm",sur:["[AB]"]});F.pt("D",[5,4],{ou:"sur [AB], tel que AD = 4 cm",sur:["[AB]"]});F.pt("E",[7,4],{ou:"sur [AB], tel que AE = 6 cm",sur:["[AB]"]});
      F.etape();F.milieu("I","A","C");F.milieu("J","C","D");F.milieu("K","D","E");F.milieu("L","E","B");
      F.etape({plus:"Un au-dessus, un au-dessous : la vague ondule."});
      F.arc("I","A","C",{via:[2,3],ou:"au-dessus de [AB]"});F.arc("J","C","D",{via:[4,5],ou:"au-dessous"});F.arc("K","D","E",{via:[6,3],ou:"au-dessus"});F.arc("L","E","B",{via:[8,5],ou:"au-dessous"});
      F.etape();F.arc("C","A","D",{via:[3,6],ou:"au-dessous de [AB]"});F.arc("E","D","B",{via:[7,2],ou:"au-dessus de [AB]"});
      F.etape();F.cercle("ci","I",.5);F.cercle("cj","J",.5);F.cercle("ck","K",.5);F.cercle("cl","L",.5);
      var P=F.P;function demi(c,a,b,v){return Z.chemin(a,[{A:[c,b,v]},{L:a}])}
      F.etape();F.col(demi(P.C,P.A,P.D,[3,6])+" "+demi(P.E,P.D,P.B,[7,2]),"bleu clair","les deux grands demi-disques");
      F.col(demi(P.I,P.A,P.C,[2,3])+" "+demi(P.J,P.C,P.D,[4,5])+" "+demi(P.K,P.D,P.E,[6,3])+" "+demi(P.L,P.E,P.B,[8,5]),"bleu","les quatre petits demi-disques");
      F.col([P.I,P.J,P.K,P.L].map(function(c){return Z.disque(c,.5)}).join(" "),"jaune","les petits cercles");
    }});

  // 4. Rosace à six pétales -------------------------------------------------------
  fig({id:"rosace",titre:"Rosace à six pétales",niveau:"6e",etoiles:2,duree:"20 min",instruments:["compas"],centre:[5,3.5],
    resume:"La rosace classique au compas seul : on reporte le rayon six fois sur le cercle.",notions:"cercle, report de longueur au compas",
    lab:{O:[.15,.42]},
    construire:function(F,Z){
      F.etape();F.pt("O",[5,3.5]);
      F.etape();F.cercle("c","O",3,{nom:"le cercle"});
      F.etape();F.pt("A",{de:"O",dy:-3},{sur:["c"],verifie:"A est sur le cercle."});
      F.etape({plus:"Si tout est précis, on revient pile sur A."});F.report(["B","C","D","E","F"],"A","c",3);
      F.etape({plus:"Même écartement : 3 cm."});F.arc("A","F","B",{par:"O"});F.arc("C","B","D",{par:"O"});F.arc("E","D","F",{par:"O"});
      F.etape();F.arc("B","A","C",{par:"O"});F.arc("D","C","E",{par:"O"});F.arc("F","E","A",{par:"O"});
      var P=F.P,L=["A","B","C","D","E","F"];
      F.etape();F.col(Z.disque(P.O,3),"bleu","le fond");
      F.col(L.map(function(n,i){return Z.lentille(P[L[(i+5)%6]],P[L[(i+1)%6]],P.O,P[n])}).join(" "),"jaune","les six pétales");
    }});

  // 5. Cube en perspective ---------------------------------------------------------
  fig({id:"cube",titre:"Cube en trompe-l’œil",niveau:"6e",etoiles:2,duree:"15 min",instruments:["regle","compas"],centre:[5,3.5],
    resume:"Un hexagone régulier coupé en trois losanges : avec trois couleurs, il devient un cube.",notions:"hexagone régulier, losange",
    lab:{O:[.12,.42]},
    construire:function(F,Z){
      F.etape();F.pt("O",[5,3.5]);
      F.etape();F.cercle("c","O",3,{aide:true,nom:"le cercle"});F.pt("A",{de:"O",dy:-3},{sur:["c"]});
      F.etape();F.report(["B","C","D","E","F"],"A","c",3);
      F.etape();F.poly(["A","B","C","D","E","F"],{nom:"l’hexagone ABCDEF"});
      F.etape();F.seg("O","B");F.seg("O","D");F.seg("O","F");
      var P=F.P;
      F.etape({plus:"Garde la couleur la plus claire pour le dessus : c’est la face éclairée."});
      F.col(Z.poly([P.B,P.C,P.D,P.O]),"rouge","la face de droite OBCD");F.col(Z.poly([P.F,P.O,P.D,P.E]),"orange","la face de gauche ODEF");F.col(Z.poly([P.A,P.B,P.O,P.F]),"jaune","le dessus ABOF");
    }});

  // 6. Étoile à six branches --------------------------------------------------------
  fig({id:"etoile",titre:"Étoile à six branches",niveau:"6e",etoiles:2,duree:"25 min",instruments:["regle","compas"],centre:[5,3.5],
    resume:"Deux triangles équilatéraux croisés, et des couleurs qui donnent du relief.",notions:"triangle équilatéral, diamètre",
    lab:{O:[.15,.42]},
    construire:function(F,Z){
      F.etape();F.pt("O",[5,3.5]);F.cercle("c","O",3,{aide:true,nom:"le cercle"});
      F.etape();F.pt("A",{de:"O",dy:-3},{sur:["c"]});F.report(["B","C","D","E","F"],"A","c",3);
      F.etape();F.poly(["A","C","E"]);
      F.etape();F.poly(["B","D","F"]);
      F.etape();F.seg("A","D");F.seg("B","E");F.seg("C","F");
      var O=F.P.O,T=[],X=[],M=[],i,jau=[],ora=[],r1=[],r2=[];
      for(i=0;i<6;i++){T.push(polaire(O,3,90-60*i));X.push(polaire(O,3/Math.sqrt(3),60-60*i));M.push(polaire(O,1.5,90-60*i))}
      for(i=0;i<6;i++){jau.push(Z.poly([T[i],M[i],X[i]]));ora.push(Z.poly([T[i],M[i],X[(i+5)%6]]));(i%2?r2:r1).push(Z.poly([O,M[i],X[i],M[(i+1)%6]]))}
      F.etape({plus:"« À droite » : quand on regarde la pointe depuis O."});
      F.col(jau.join(" "),"jaune","la moitié droite de chaque branche");F.col(ora.join(" "),"orange","la moitié gauche de chaque branche");
      F.col(r1.join(" "),"rouge","un morceau sur deux du centre");F.col(r2.join(" "),"violet","les autres morceaux du centre");
    }});

  // 7. Poisson ---------------------------------------------------------------------
  fig({id:"poisson",titre:"Poisson",niveau:"6e",etoiles:2,duree:"25 min",instruments:["regle","compas"],centre:[4.5,4],
    resume:"Un corps en amande fait de deux arcs, une queue triangulaire et des bulles.",notions:"arc de cercle, milieu, intersection",
    lab:{M:[.08,.4],A:[-.42,.12],B:[-.1,.45],G:[-.05,-.15],H:[-.05,.45]},
    construire:function(F,Z){
      F.etape();F.pt("A",[1,4]);F.pt("B",[6,4]);F.seg("A","B",{aide:true});
      F.etape();F.milieu("M","A","B");F.pt("P",{de:"M",dy:1});F.pt("Q",{de:"M",dy:-1});
      F.etape({plus:"Ces deux arcs forment le corps."});F.arc("P","A","B",{ou:"au-dessus de [AB]",nom:"l’arc du dessus"});F.arc("Q","A","B",{ou:"au-dessous de [AB]",nom:"l’arc du dessous"});
      F.etape();F.pt("R",[8.5,2.5]);F.pt("S",[8.5,5.5]);F.poly(["B","R","S"],{nom:"la queue BRS (un triangle)"});
      F.virtuel("cg","A",2);
      F.etape({txt:"Pointe le compas sur A avec un écartement de 2 cm : marque le point G sur l’arc du dessus et le point H sur l’arc du dessous, puis trace l’arc de centre A qui va de G à H (l’ouïe)."});
      F.inter("G",["cg","arcPAB"],[2.8,3]);F.inter("H",["cg","arcQAB"],[2.8,5]);F.arc("A","G","H");
      F.etape();F.pt("E",[2.2,3.6]);F.cercle("oe","E",.35);F.cercle("pe","E",.15);
      F.etape({plus:"Des bulles !"});F.pt("U",[1.2,2.6]);F.pt("V",[.8,1.6]);F.pt("W",[1.3,.8]);F.cercle("b1","U",.3);F.cercle("b2","V",.25);F.cercle("b3","W",.2);
      var P=F.P;
      F.etape();F.col(Z.chemin(P.A,[{A:[P.P,P.B]},{A:[P.Q,P.A]}]),"orange","le corps");F.col(Z.chemin(P.A,[{A:[P.P,P.G]},{A:[P.A,P.H]},{A:[P.Q,P.A]}]),"jaune","la tête");
      F.col(Z.poly([P.B,P.R,P.S]),"rouge","la queue");F.col(Z.disque(P.E,.35),"blanc","l’œil");F.col(Z.disque(P.E,.15),"noir","la pupille");
      F.col(Z.disque(P.U,.3)+" "+Z.disque(P.V,.25)+" "+Z.disque(P.W,.2),"bleu clair","les bulles");
    }});

  // 8. Chat -------------------------------------------------------------------------
  fig({id:"chat",titre:"Tête de chat",niveau:"6e",etoiles:2,duree:"30 min",instruments:["regle","equerre","compas"],centre:[5,4.3],
    resume:"Un carré, deux triangles équilatéraux pour les oreilles, des moustaches et un sourire.",notions:"carré à l’équerre, triangle équilatéral au compas",
    lab:{M:[-.12,.42],E:[-.12,-.12],F:[-.12,-.12],K:[-.5,-.45],L:[.22,-.45],Q:[-.12,-.14],R:[-.15,-.14],S:[-.1,-.14],T:[-.42,.05],U:[.1,.05],N:[-.25,-.12],P:[.02,-.12]},
    construire:function(F,Z){
      F.etape();F.pt("A",[3,2.5]);F.pt("B",{de:"A",dx:4});
      F.etape();F.carre(["A","B","C","D"],[5,5],"avec C et D en dessous de [AB]");
      F.etape();F.milieu("M","A","B");
      F.etape({plus:"Ce sont les oreilles."});F.equi("E","A","M",[4,0],"E au-dessus de [AB]");F.equi("F","M","B",[6,0],"F au-dessus de [AB]");
      F.etape();F.pt("K",[4,4]);F.pt("L",[6,4]);F.cercle("yk","K",.6);F.cercle("yl","L",.6);F.cercle("pk","K",.25);F.cercle("pl","L",.25);
      F.etape();F.pt("N",[4.6,4.9]);F.pt("P",[5.4,4.9]);F.pt("Q",[5,5.4]);F.poly(["N","P","Q"],{nom:"le nez NPQ (un triangle)"});
      F.etape({plus:"Deux demi-cercles de rayon 0,4 cm : le sourire."});F.pt("R",{de:"Q",dx:-.4});F.pt("S",{de:"Q",dx:.4});F.pt("T",{de:"Q",dx:-.8});F.pt("U",{de:"Q",dx:.8});
      F.arc("R","Q","T",{via:[4.6,5.8],ou:"au-dessous de Q"});F.arc("S","Q","U",{via:[5.4,5.8],ou:"au-dessous"});
      F.etape();F.pt("V",[2,4.5]);F.pt("W",[2,5.2]);F.pt("X",[8,4.5]);F.pt("Y",[8,5.2]);F.seg("N","V");F.seg("N","W");F.seg("P","X");F.seg("P","Y");
      var P=F.P;
      F.etape();F.col(Z.poly([P.A,P.B,P.C,P.D])+" "+Z.poly([P.A,P.M,P.E])+" "+Z.poly([P.M,P.B,P.F]),"orange","la tête et les oreilles");
      F.col(Z.disque(P.K,.6)+" "+Z.disque(P.L,.6),"vert","les yeux");F.col(Z.disque(P.K,.25)+" "+Z.disque(P.L,.25),"noir","les pupilles");F.col(Z.poly([P.N,P.P,P.Q]),"rose","le nez");
    }});

  // 9. Carrés emboîtés --------------------------------------------------------------
  fig({id:"carres",titre:"Carrés emboîtés",niveau:"5e",etoiles:2,duree:"25 min",instruments:["regle"],centre:[5,4],
    resume:"On relie les milieux, encore et encore : un tunnel de carrés qui tournent.",notions:"milieu, carré, aire divisée par 2",
    construire:function(F,Z){
      var P=F.P;
      F.etape();F.pt("A",[2,1]);F.pt("B",[8,1]);F.pt("C",[8,7]);F.pt("D",[2,7]);F.poly(["A","B","C","D"],{nom:"le carré ABCD"});
      F.etape();F.milieu("E","A","B");F.milieu("F","B","C");F.milieu("G","C","D");F.milieu("H","D","A");F.poly(["E","F","G","H"],{nom:"le carré EFGH"});
      F.etape();F.milieu("I","E","F");F.milieu("J","F","G");F.milieu("K","G","H");F.milieu("L","H","E");F.poly(["I","J","K","L"],{nom:"le carré IJKL"});
      F.etape();F.milieu("M","I","J");F.milieu("N","J","K");F.milieu("O","K","L");F.milieu("R","L","I");F.poly(["M","N","O","R"],{nom:"le carré MNOR"});
      F.etape({plus:"Chaque carré a une aire deux fois plus petite que le précédent : peux-tu l’expliquer ?"});F.milieu("S","M","N");F.milieu("T","N","O");F.milieu("U","O","R");F.milieu("W","R","M");F.poly(["S","T","U","W"],{nom:"le carré STUW"});
      function coins(Q,R){return [0,1,2,3].map(function(i){return Z.poly([Q[i],R[i],R[(i+3)%4]])}).join(" ")}
      F.etape();
      F.col(coins([P.A,P.B,P.C,P.D],[P.E,P.F,P.G,P.H]),"bleu foncé","les 4 triangles des coins de ABCD");
      F.col(coins([P.E,P.F,P.G,P.H],[P.I,P.J,P.K,P.L]),"bleu","ceux de EFGH");
      F.col(coins([P.I,P.J,P.K,P.L],[P.M,P.N,P.O,P.R]),"turquoise","ceux de IJKL");
      F.col(coins([P.M,P.N,P.O,P.R],[P.S,P.T,P.U,P.W]),"vert clair","ceux de MNOR");
      F.col(Z.poly([P.S,P.T,P.U,P.W]),"jaune","le petit carré STUW");
    }});

  // 10. Tigre ------------------------------------------------------------------------
  fig({id:"tigre",titre:"Tête de tigre",niveau:"5e",etoiles:3,duree:"40 min",instruments:["regle","compas"],centre:[5,4],
    resume:"Le grand classique : un tigre en cercles et en arcs, avec des rayures symétriques.",notions:"cercle, arc, symétrie axiale",
    lab:{O:[.12,.42],E:[-.5,.1],F:[.15,.1],V:[.12,-.1],W:[.12,.4],K:[-.25,-.55],L:[.0,-.55],Q:[-.12,.4],N:[-.4,-.05],P:[.08,-.05],G:[-.4,0],H:[.1,0],
      "Z₁":[-.45,-.08],"Z₂":[.06,-.08],"Z₃":[-.5,.3],"X₁":[-.55,-.05],"X₂":[-.55,.25],"X₃":[.05,-.08],"Y₁":[-.55,.05],"Y₂":[-.4,.35],"Y₃":[.08,-.05],
      "X₄":[.1,-.05],"X₅":[.1,.25],"X₆":[-.55,-.08],"Y₄":[.1,.05],"Y₅":[.08,.35],"Y₆":[-.55,-.05]},
    construire:function(F,Z){
      F.etape();F.pt("O",[5,4]);F.cercle("t","O",2.5,{nom:"le cercle de la tête"});
      F.etape({plus:"E et F sont sur le cercle de la tête : vérifie-le au compas (OE = OF = 2,5 cm)."});F.pt("E",{de:"O",dx:-1.5,dy:-2},{sur:["t"]});F.pt("F",{de:"O",dx:1.5,dy:-2},{sur:["t"]});
      F.etape({plus:"Ce sont les oreilles."});F.arcCoupe("E",1,"t",true);F.arcCoupe("F",1,"t",true);
      F.etape();F.arcCoupe("E",.5,"t",true);F.arcCoupe("F",.5,"t",true);
      F.etape();F.pt("K",[4,3.5]);F.pt("L",[6,3.5]);F.cercle("yk","K",.5);F.cercle("yl","L",.5);F.cercle("pk","K",.2);F.cercle("pl","L",.2);
      F.etape();F.pt("N",[4.4,4.4]);F.pt("P",[5.6,4.4]);F.pt("Q",[5,5]);F.poly(["N","P","Q"],{nom:"la truffe NPQ (un triangle)"});
      F.etape();F.pt("R",{de:"Q",dx:-.5});F.pt("S",{de:"Q",dx:.5});F.pt("G",{de:"Q",dx:-1});F.pt("H",{de:"Q",dx:1});
      F.arc("R","Q","G",{via:[4.5,5.5],ou:"au-dessous de Q"});F.arc("S","Q","H",{via:[5.5,5.5],ou:"au-dessous"});
      F.etape({plus:"La droite (VW) est l’axe de symétrie de la tête."});F.pt("V",{de:"O",dy:-2.5},{sur:["t"]});F.pt("W",{de:"O",dy:2.5},{sur:["t"]});F.seg("V","W",{aide:true});
      F.etape();F.pt("Z₁",[4.6,1.6]);F.pt("Z₂",[5.4,1.6]);F.pt("Z₃",[5,2.8]);F.poly(["Z₁","Z₂","Z₃"]);
      F.pt("X₁",[2.7,3.3]);F.pt("X₂",[2.7,4.1]);F.pt("X₃",[3.4,3.7]);F.poly(["X₁","X₂","X₃"]);
      F.pt("Y₁",[2.9,4.6]);F.pt("Y₂",[3.1,5.3]);F.pt("Y₃",[3.7,4.7]);F.poly(["Y₁","Y₂","Y₃"]);
      F.etape({plus:"Compte les carreaux de part et d’autre de l’axe."});F.sym(["X₁","X₂","X₃","Y₁","Y₂","Y₃"],["X₄","X₅","X₆","Y₄","Y₅","Y₆"],["V","W"]);F.poly(["X₄","X₅","X₆"]);F.poly(["Y₄","Y₅","Y₆"]);
      var P=F.P,ore=[];
      F.etapes[2].objets.concat(F.etapes[3].objets).forEach(function(a){ore.push(Z.chemin(a.X[0],[{A:[a.A.c,a.X[1],add(a.A.c,mul(unit(sub(a.A.c,P.O)),a.r))]},{A:[P.O,a.X[0]]}]))});
      F.etape();F.col(ore[0]+" "+ore[1]+" "+Z.disque(P.O,2.5),"orange","la tête et les oreilles");F.col(ore[2]+" "+ore[3],"rose","l’intérieur des oreilles");
      F.col([["Z₁","Z₂","Z₃"],["X₁","X₂","X₃"],["Y₁","Y₂","Y₃"],["X₄","X₅","X₆"],["Y₄","Y₅","Y₆"]].map(function(t){return Z.poly(t.map(function(n){return P[n]}))}).join(" "),"noir","les rayures");
      F.col(Z.disque(P.K,.5)+" "+Z.disque(P.L,.5),"vert clair","les yeux");F.col(Z.disque(P.K,.2)+" "+Z.disque(P.L,.2),"noir","les pupilles");F.col(Z.poly([P.N,P.P,P.Q]),"rose","la truffe");
    }});

  // 11. Mandala ----------------------------------------------------------------------
  fig({id:"mandala",titre:"Mandala au compas",niveau:"5e",etoiles:3,duree:"35 min",instruments:["compas"],centre:[5,4],
    resume:"Une rosace entourée de six cercles qui se touchent, dans un grand cercle.",notions:"cercles tangents, report au compas",
    lab:{O:[.12,.42]},
    construire:function(F,Z){
      F.etape();F.pt("O",[5,4]);F.cercle("c","O",2,{nom:"le cercle de rayon 2 cm"});
      F.etape();F.pt("A",{de:"O",dy:-2},{sur:["c"]});F.report(["B","C","D","E","F"],"A","c",2);
      F.etape({plus:"Écartement 2 cm : les six pétales de la rosace."});["A","B","C","D","E","F"].forEach(function(n,i,L){F.arc(n,L[(i+5)%6],L[(i+1)%6],{par:"O"})});
      F.etape({plus:"Les petits cercles se touchent deux à deux."});["A","B","C","D","E","F"].forEach(function(n){F.cercle("p"+n,n,1)});
      F.etape({plus:"Il touche les six petits cercles."});F.cercle("g","O",3);
      F.etape();F.cercle("m","O",.5);
      var P=F.P,L=["A","B","C","D","E","F"];
      F.etape();F.col(Z.disque(P.O,3),"bleu foncé","le fond du grand disque");
      F.col(Z.disque(P.A,1)+" "+Z.disque(P.C,1)+" "+Z.disque(P.E,1),"rose","les petits disques A, C et E");F.col(Z.disque(P.B,1)+" "+Z.disque(P.D,1)+" "+Z.disque(P.F,1),"violet","les petits disques B, D et F");
      F.col(L.map(function(n,i){return Z.lentille(P[L[(i+5)%6]],P[L[(i+1)%6]],P.O,P[n])}).join(" "),"jaune","les pétales");F.col(Z.disque(P.O,.5),"rouge","le cœur");
    }});

  // 12. Rosace hexagonale ------------------------------------------------------------
  fig({id:"pompei",titre:"Rosace de carrés et de triangles",niveau:"4e",etoiles:3,duree:"45 min",instruments:["regle","equerre","compas"],centre:[5,3.5],
    resume:"Six carrés posés sur un hexagone : entre eux naissent des triangles équilatéraux (motif de mosaïque romaine).",notions:"hexagone, carré, triangle équilatéral, angles (360 − 120 − 90 − 90 = 60)",
    lab:{O:[.12,.42]},
    construire:function(F,Z){
      F.etape();F.pt("O",[5,3.5]);F.cercle("c","O",1.5,{aide:true,nom:"le cercle"});
      F.etape();F.pt("A",{de:"O",dy:-1.5},{sur:["c"]});F.report(["B","C","D","E","F"],"A","c",1.5);
      F.etape();F.poly(["A","B","C","D","E","F"],{nom:"l’hexagone ABCDEF"});
      F.etape({plus:"Chaque carré a pour côté 1,5 cm."});var O=F.P.O;
      [["A","B","H","G"],["B","C","J","I"],["C","D","L","K"],["D","E","N","M"],["E","F","Q","P"],["F","A","S","R"]].forEach(function(l){var m=mid(F.P[l[0]],F.P[l[1]]);F.carre(l,add(m,mul(unit(sub(m,O)),2)),"à l’extérieur de l’hexagone")});
      F.etape({plus:"Les triangles entre deux carrés (comme BHI) sont équilatéraux : pourquoi ?"});F.poly(["G","H","I","J","K","L","M","N","P","Q","R","S"],{nom:"le dodécagone GHIJKLMNPQRS (12 côtés)"});
      F.etape({plus:"Il passe par les 12 sommets du dodécagone."});F.cercle("g","O",{par:"G"});
      var P=F.P;
      F.etape();F.col(Z.disque(O,dist(O,P.G)),"vert clair","le fond du disque");
      F.col([["B","H","I"],["C","J","K"],["D","L","M"],["E","N","P"],["F","Q","R"],["A","S","G"]].map(function(t){return Z.poly(t.map(function(n){return P[n]}))}).join(" "),"rouge","les six triangles");
      F.col([["A","B","H","G"],["B","C","J","I"],["C","D","L","K"],["D","E","N","M"],["E","F","Q","P"],["F","A","S","R"]].map(function(t){return Z.poly(t.map(function(n){return P[n]}))}).join(" "),"bleu","les six carrés");
      F.col(Z.poly(["A","B","C","D","E","F"].map(function(n){return P[n]})),"jaune","l’hexagone");
    }});

  // 13. Spirale d'or -----------------------------------------------------------------
  fig({id:"spirale",titre:"Spirale d’or",niveau:"3e",etoiles:3,duree:"40 min",instruments:["regle","equerre","compas"],centre:[5,3.5],
    resume:"Des carrés de côtés 1, 1, 2, 3, 5 (suite de Fibonacci) et des quarts de cercle : la spirale du nautile.",notions:"carré, quart de cercle, suite de Fibonacci, rapport 8/5 ≈ nombre d’or",
    lab:{A:[-.42,-.08],B:[-.1,-.12],E:[.1,-.08],C:[-.35,.42],D:[-.42,.42],F:[.1,.12],H:[.1,.42],I:[-.1,.42],J:[.1,-.12],G:[-.4,-.12],K:[.12,.12],L:[-.42,.12]},
    construire:function(F,Z){
      F.etape();F.pt("A",[1,1]);F.pt("B",{de:"A",dx:5});
      F.etape();F.carre(["A","B","C","D"],[3,4],"avec C et D en dessous de [AB]");
      F.etape();F.pt("E",{de:"B",dx:3},{ou:"sur la demi-droite [AB), tel que BE = 3 cm"});F.carre(["B","E","F","G"],[7,3],"en dessous de [BE]");
      F.etape();F.pt("H",{de:"F",dy:2},{ou:"sur la demi-droite [EF), tel que FH = 2 cm"});F.carre(["F","H","I","J"],[7,5],"à gauche de [FH]");
      F.etape({plus:"Les deux derniers carrés ont pour côté 1 cm."});F.milieu("K","I","J");F.milieu("L","C","G");F.seg("K","L");
      F.etape({plus:"Chaque quart de cercle reste dans son carré : les cinq arcs se suivent sans à-coup."});
      F.arc("C","D","B",{quart:true,epais:true});F.arc("G","B","F",{quart:true,epais:true});F.arc("J","F","I",{quart:true,epais:true});F.arc("K","I","L",{quart:true,epais:true});F.arc("K","L","J",{quart:true,epais:true});
      var P=F.P;
      F.etape({plus:"Pour aller plus loin : calcule 8 ÷ 5 et 5 ÷ 3. Que remarques-tu ?"});
      F.col(Z.poly([P.A,P.B,P.C,P.D]),"jaune","le carré ABCD");F.col(Z.poly([P.B,P.E,P.F,P.G]),"rouge","le carré BEFG");F.col(Z.poly([P.F,P.H,P.I,P.J]),"bleu","le carré FHIJ");
      F.col(Z.poly([P.I,P.C,P.L,P.K]),"bleu clair","le carré CIKL");F.col(Z.poly([P.L,P.G,P.J,P.K]),"gris clair","le petit carré LGJK");
    }});

  // les côtés des triangles équilatéraux (F.equi) sont dessinés comme des segments
  FIGURES.forEach(function(fg){fg.etapes.forEach(function(et){et.objets.forEach(function(o){
    if(o.k==="equi")o.cotes=[[o.a,o.n],[o.b,o.n]].map(function(s){return {t:"S",P:fg.P[s[0]],Q:fg.P[s[1]],a:s[0],b:s[1]}})})})});

  window.FG={figures:FIGURES,texte:texte,svg:svg,depart:depart,ecart:ecart,controler:controler,traits:function(o){return traits(o)},pointsDe:pointsDe,
    arcDe:arcDe,debArc:debArc,finArc:finArc,nb:nb,xy:xy,ORIGINE:ORIGINE,aCoord:aCoord,figACoord:figACoord,NIV:NIV,COULEURS:COULEURS,
    INSTRUMENTS:{regle:"Règle",equerre:"Équerre",compas:"Compas",rapporteur:"Rapporteur"}};
})();
