// ============================================================================
//  MODÈLES DESSINÉS (grandes grilles, pour tout le verso) — outil « Pixel art mathématique »
//  Chaque dessin est fait de calques de formes (disques, ellipses, polygones, traits) en coordonnées de cases.
//  Un calque : {f: forme, c: crayon, contour: crayon du trait (défaut noir, false = pas de trait),
//               ombre: {c: crayon, dx, dy} (ombre « en croissant » : la partie de la forme hors de la forme décalée)}
// ============================================================================
(function(){
  var D=[];
  // ---------- formes ----------
  var F={
    disque:function(cx,cy,r){return function(x,y){return (x-cx)*(x-cx)+(y-cy)*(y-cy)<=r*r}},
    ellipse:function(cx,cy,rx,ry,rot){var c=Math.cos(rot||0),s=Math.sin(rot||0);return function(x,y){var u=(x-cx)*c+(y-cy)*s,v=-(x-cx)*s+(y-cy)*c;return (u*u)/(rx*rx)+(v*v)/(ry*ry)<=1}},
    rect:function(x0,y0,w,h){return function(x,y){return x>=x0&&x<x0+w&&y>=y0&&y<y0+h}},
    poly:function(p){return function(x,y){var c=false;for(var i=0,j=p.length-1;i<p.length;j=i++){
      if(((p[i][1]>y)!==(p[j][1]>y))&&(x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0]))c=!c}return c}},
    trait:function(x0,y0,x1,y1,ep){var dx=x1-x0,dy=y1-y0,L=dx*dx+dy*dy;return function(x,y){var t=Math.max(0,Math.min(1,((x-x0)*dx+(y-y0)*dy)/L));var px=x0+t*dx-x,py=y0+t*dy-y;return px*px+py*py<=ep*ep/4}},
    arc:function(cx,cy,r,ep,a0,a1){return function(x,y){var d=Math.sqrt((x-cx)*(x-cx)+(y-cy)*(y-cy));if(Math.abs(d-r)>ep/2)return false;var a=Math.atan2(y-cy,x-cx);return a>=a0&&a<=a1}},
    etoile:function(cx,cy,R,r,n,rot){var p=[];for(var i=0;i<2*n;i++){var a=(rot===undefined?-Math.PI/2:rot)+i*Math.PI/n,q=i%2?r:R;p.push([cx+q*Math.cos(a),cy+q*Math.sin(a)])}return F.poly(p)},
    coeur:function(cx,cy,s){return function(x,y){var a=(x-cx)/s,b=-(y-cy)/s+0.25;var q=a*a+b*b-1;return q*q*q-a*a*b*b*b<=0}},
    ou:function(){var l=[].slice.call(arguments);return function(x,y){for(var i=0;i<l.length;i++)if(l[i](x,y))return true;return false}},
    et:function(f,g){return function(x,y){return f(x,y)&&g(x,y)}},
    sauf:function(f,g){return function(x,y){return f(x,y)&&!g(x,y)}},
    miroir:function(f,W){return function(x,y){return f(x,y)||f(W-x,y)}},
    decale:function(f,dx,dy){return function(x,y){return f(x-dx,y-dy)}}
  };
  // ---------- rendu ----------
  // le dessin est conçu sur une grille W0 × H0, puis calculé avec « ech » fois plus de cases (contours toujours fins : 1 case)
  function dessin(nom,W0,H0,fond,calques,ech){
    ech=ech||1;var W=Math.round(W0*ech),H=Math.round(H0*ech);
    var g=[];for(var y=0;y<H;y++)for(var x=0;x<W;x++)g.push(typeof fond==="function"?fond(Math.floor((x+.5)/ech),Math.floor((y+.5)/ech),x,y):fond);
    calques.forEach(function(k){
      var m=new Array(W*H);for(var y=0;y<H;y++)for(var x=0;x<W;x++)m[y*W+x]=k.f((x+.5)/ech,(y+.5)/ech);
      function dans(x,y){if(x<0||y<0||x>=W||y>=H)return true;return m[y*W+x]}   // pas de trait sur le bord de la feuille
      var om=k.ombre?F.decale(k.f,-k.ombre.dx,-k.ombre.dy):null;
      for(var y=0;y<H;y++)for(var x=0;x<W;x++){if(!m[y*W+x])continue;
        var c=k.c;
        if(om&&!om((x+.5)/ech,(y+.5)/ech))c=k.ombre.c;
        if(k.motif){var mc=k.motif(x,y);if(mc)c=mc}
        if(k.contour!==false&&(!dans(x-1,y)||!dans(x+1,y)||!dans(x,y-1)||!dans(x,y+1)))c=k.contour||"noir";
        g[y*W+x]=c;
      }
    });
    D.push({nom:nom,sujet:nom,W:W,H:H,cases:g});
  }
  // yeux « kawaii » : grand œil noir, iris coloré en bas, deux reflets blancs
  function oeil(cx,cy,rx,ry,iris,irisFonce){return [
    {f:F.ellipse(cx,cy,rx,ry),c:"noir",contour:false},
    {f:F.et(F.ellipse(cx,cy,rx-1,ry-1),function(x,y){return y>cy-ry*.15}),c:iris,contour:false,ombre:irisFonce?{c:irisFonce,dx:0,dy:-ry*.55}:null},
    {f:F.ellipse(cx,cy+ry*.15,rx*.42,ry*.5),c:"noir",contour:false},
    {f:F.disque(cx-rx*.38,cy-ry*.4,Math.max(1.1,rx*.34)),c:"blanc",contour:false},
    {f:F.disque(cx+rx*.3,cy+ry*.42,Math.max(.7,rx*.16)),c:"blanc",contour:false}]}

  // ===== CHAT (48 × 52) =====
  (function(){var W=48,H=52,S=F;
    var tete=S.ou(S.ellipse(24,29,21,16.5),S.miroir(S.poly([[5,24],[6,3],[19,15]]),W));
    var calques=[
      // collier + grelot
      {f:S.ellipse(24,46,13,4),c:"rouge",ombre:{c:"bordeaux",dx:1.5,dy:1.5}},
      {f:S.disque(24,48.5,3.4),c:"jaune",ombre:{c:"ocre",dx:1.2,dy:1.2}},
      {f:S.rect(23,48,2,1),c:"noir",contour:false},
      // tête
      {f:tete,c:"orange",ombre:{c:"rouge orangé",dx:2.2,dy:2.2}},
      {f:S.miroir(S.poly([[8,20],[8.6,8],[16,15]]),W),c:"rose",contour:false},
      // rayures du front
      {f:S.ou(S.poly([[22,13],[26,13],[24,19]]),S.miroir(S.poly([[16,14.5],[19.5,13.6],[19,18]]),W)),c:"rouge orangé",contour:false},
      {f:S.miroir(S.ou(S.trait(4,30,8,30.5,1.3),S.trait(4,34,8,33,1.3)),W),c:"rouge orangé",contour:false},
      // museau
      {f:S.ou(S.ellipse(20.5,37,5,3.8),S.ellipse(27.5,37,5,3.8),S.ellipse(24,39.5,4,2.5)),c:"blanc",contour:false},
      // joues
      {f:S.miroir(S.ellipse(9.5,36,3.2,1.8),W),c:"rose",contour:false},
      // nez + bouche
      {f:S.poly([[21.5,33.2],[26.5,33.2],[24,36.2]]),c:"rose",ombre:{c:"rose fuchsia",dx:.8,dy:.8},contour:false},
      {f:S.ou(S.trait(24,35.6,24,37.4,1),S.arc(21.8,37.3,2.2,1,0.1,2.9),S.arc(26.2,37.3,2.2,1,0.25,3.05)),c:"noir",contour:false},
      // moustaches
      {f:S.miroir(S.ou(S.trait(.5,33,10,35,1),S.trait(.5,39,10,37.5,1)),W),c:"noir",contour:false}
    ].concat(oeil(14.5,28,5.6,6.4,"vert","vert foncé"),oeil(33.5,28,5.6,6.4,"vert","vert foncé"));
    dessin("Chat",W,H,function(x,y,X,Y){return ((X*7+Y*13)%53===0&&y<40)?"blanc":"bleu ciel"},calques,4/3);
  })();

  // ===== BÉBÉ DRAGON (48 × 60 → 64 × 80) =====
  (function(){var W=48,S=F;
    var calques=[
      {f:S.ou(S.ellipse(9,7,5,2.2),S.ellipse(12,5.8,3.2,2.2),S.ellipse(38,12,4.5,2),S.ellipse(35.5,11,2.8,2)),c:"blanc",contour:"bleu clair"},
      {f:S.ellipse(24,66,42,16),c:"vert clair",ombre:{c:"vert",dx:2,dy:2}},
      {f:S.miroir(S.ou(S.disque(5,56,1.5),S.disque(7.6,56,1.5),S.disque(6.3,54.4,1.5),S.disque(6.3,57.6,1.5)),W),c:"blanc",contour:"vert"},
      {f:S.miroir(S.disque(6.3,56,.9),W),c:"jaune",contour:false},
      // queue
      {f:S.poly([[42,37],[47.5,36.5],[45.5,30]]),c:"rose fuchsia"},
      {f:S.ou(S.disque(31,48,5),S.disque(35.5,48.5,4.5),S.disque(39.5,47,4),S.disque(42.5,44,3.4),S.disque(44,40.5,2.8),S.disque(44.6,37.5,2.2)),c:"mauve",ombre:{c:"violet",dx:1.2,dy:1.2}},
      // ailes
      {f:S.miroir(S.poly([[15,31],[3,17],[5.5,25],[1.5,28],[7,31.5],[3.5,36],[14,37]]),W),c:"rose",ombre:{c:"rose fuchsia",dx:1.5,dy:1.5}},
      {f:S.miroir(S.ou(S.trait(13,32,5,24,.8),S.trait(13,34,6,32,.8)),W),c:"rose fuchsia",contour:false},
      // pieds
      {f:S.ou(S.ellipse(17,51,4.6,3),S.ellipse(31,51,4.6,3)),c:"mauve",ombre:{c:"violet",dx:1,dy:1}},
      {f:S.ou(S.disque(14.5,52.6,1),S.disque(17,53,1),S.disque(19.5,52.6,1),S.disque(28.5,52.6,1),S.disque(31,53,1),S.disque(33.5,52.6,1)),c:"beige",contour:false},
      // corps
      {f:S.ellipse(24,41,11.5,10.5),c:"mauve",ombre:{c:"violet",dx:2,dy:2}},
      {f:S.ellipse(24,43.5,7,7.5),c:"jaune pâle",ombre:{c:"ocre",dx:1.2,dy:1.2},motif:function(x,y){return y%5===0?"ocre":null}},
      {f:S.miroir(S.ellipse(14.6,40,2.6,4.2,-.5),W),c:"mauve",ombre:{c:"violet",dx:.8,dy:.8}},
      // cornes, crête, oreilles
      {f:S.miroir(S.poly([[12.5,14],[8.5,2.5],[17.5,10.5]]),W),c:"beige",ombre:{c:"ocre",dx:1.2,dy:1.2}},
      {f:S.ou(S.poly([[21.5,11],[24,5.5],[26.5,11]]),S.miroir(S.poly([[16.5,12],[17.5,7.5],[20.5,11]]),W)),c:"rose fuchsia"},
      {f:S.miroir(S.poly([[11,19],[2.5,15.5],[5,21],[3,25],[11,25]]),W),c:"rose",ombre:{c:"rose fuchsia",dx:1,dy:1}},
      // tête
      {f:S.ellipse(24,21.5,14,11.5),c:"mauve",ombre:{c:"violet",dx:2,dy:2}},
      {f:S.ellipse(24,28,7.5,4.2),c:"mauve",ombre:{c:"violet",dx:1,dy:1}},
      {f:S.ou(S.ellipse(21.4,26.6,.9,.6),S.ellipse(26.6,26.6,.9,.6)),c:"noir",contour:false},
      {f:S.arc(24,27.8,3.2,1,.35,2.8),c:"noir",contour:false},
      {f:S.et(S.disque(24,30.6,1.6),function(x,y){return y>30.6}),c:"rose fuchsia",contour:false},
      {f:S.miroir(S.ellipse(12.8,26.2,2.4,1.4),W),c:"rose",contour:false}
    ].concat(oeil(17.6,20.5,4.4,5.2,"bleu","bleu foncé"),oeil(30.4,20.5,4.4,5.2,"bleu","bleu foncé"));
    dessin("Bébé dragon",W,60,"bleu ciel",calques,4/3);
  })();

  // ===== FÉE (48 × 60 → 64 × 80) =====
  (function(){var W=48,S=F;
    var etoiles=[[5,6,2.2],[42,5,2],[8,46,1.6],[43,50,1.8],[38,33,1.4],[4,30,1.8],[17,3,1.8]];
    var calques=[
      {f:S.ou.apply(null,etoiles.map(function(e){return S.etoile(e[0],e[1],e[2],e[2]*.35,4)})),c:"jaune",contour:false},
      {f:S.sauf(S.disque(38,12,4.5),S.disque(40.2,10.6,4)),c:"jaune pâle",contour:false},
      // ailes
      {f:S.miroir(S.ellipse(12,29,10,6.5,-.65),W),c:"bleu ciel",contour:"bleu",ombre:{c:"turquoise",dx:1.5,dy:1.5},
        motif:function(x,y){return (x*5+y*3)%19===0?"blanc":null}},
      {f:S.miroir(S.ellipse(14,40,6,4,.55),W),c:"bleu ciel",contour:"bleu",ombre:{c:"turquoise",dx:1,dy:1}},
      // cheveux longs (derrière)
      {f:S.ou(S.ellipse(24,21,14.5,13.5),S.miroir(S.ellipse(12.5,31,4.2,9),W)),c:"rose",ombre:{c:"rose fuchsia",dx:1.5,dy:1.5}},
      // jambes et chaussons
      {f:S.ou(S.rect(20,47,2.6,7),S.rect(25.4,47,2.6,7)),c:"couleur peau",ombre:{c:"saumon",dx:.8,dy:0}},
      {f:S.ou(S.ellipse(20.6,54.8,2.8,1.7),S.ellipse(27.4,54.8,2.8,1.7)),c:"rose fuchsia"},
      // robe
      {f:S.ou(S.poly([[18.5,33.5],[29.5,33.5],[35,48],[13,48]]),S.ou(S.disque(15,48,2.2),S.disque(19.5,48.4,2.2),S.disque(24,48.6,2.2),S.disque(28.5,48.4,2.2),S.disque(33,48,2.2))),c:"turquoise",ombre:{c:"bleu",dx:1.6,dy:1.6},
        motif:function(x,y){return ((x%6===2&&y%6===2)||(x%6===5&&y%6===5))?"blanc":null}},
      {f:S.rect(18.5,38,11,1.6),c:"rose fuchsia",contour:false},
      // bras + baguette
      {f:S.trait(18.5,35.5,13,42,3),c:"couleur peau"},{f:S.disque(12.6,42.4,1.8),c:"couleur peau"},
      {f:S.trait(39.5,19,36,30,1.3),c:"marron clair"},
      {f:S.trait(29.5,35.5,35.5,30,3),c:"couleur peau"},{f:S.disque(36,29.6,1.9),c:"couleur peau"},
      {f:S.etoile(40.5,16,5,2.2,5),c:"jaune",ombre:{c:"ocre",dx:1,dy:1}},
      // cou, oreilles, visage
      {f:S.rect(22.6,30,2.8,4.5),c:"couleur peau",contour:false},
      {f:S.miroir(S.poly([[14,21.5],[9.5,17.5],[14.5,25.5]]),W),c:"couleur peau"},
      {f:S.ellipse(24,22.5,10.4,9.6),c:"couleur peau",ombre:{c:"saumon",dx:1,dy:1}},
      // frange
      {f:S.poly([[12.5,21],[13,12],[18,7.5],[24,6.5],[30,7.5],[35,12],[35.5,21],[32.5,16],[29.5,19],[27,14.5],[24,18],[21,14.5],[18.5,19],[15.5,16]]),c:"rose",ombre:{c:"rose fuchsia",dx:1,dy:1}},
      // fleur dans les cheveux
      {f:S.ou(S.disque(33,9,1.7),S.disque(36,9,1.7),S.disque(34.5,6.6,1.7),S.disque(34.5,11.4,1.7)),c:"blanc"},
      {f:S.disque(34.5,9,1.1),c:"jaune",contour:false},
      // visage
      {f:S.miroir(S.ellipse(16,27.4,1.9,1.1),W),c:"saumon",contour:false},
      {f:S.arc(24,26.8,1.8,1,.5,2.6),c:"rose fuchsia",contour:false}
    ].concat(oeil(19.4,23,3.3,4.1,"mauve","violet"),oeil(28.6,23,3.3,4.1,"mauve","violet"));
    dessin("Fée",W,60,"bleu foncé",calques,4/3);
  })();

  // ===== LICORNE sur un nuage =====
  (function(){var W=48,S=F;
    var et=[[6,6,2],[41,7,2.2],[5,28,1.8],[43,26,1.8],[12,2.5,1.5]];
    var calques=[
      {f:S.ou.apply(null,et.map(function(e){return S.etoile(e[0],e[1],e[2],e[2]*.35,4)})),c:"jaune",contour:false},
      // nuage
      {f:S.ou(S.ellipse(24,57,22,5),S.disque(9,53,5),S.disque(17,51,6),S.disque(28,50.5,6.5),S.disque(38,53,5.5)),c:"blanc",contour:"bleu clair"},
      // queue (mèches)
      {f:S.ellipse(39.5,49.5,5,2.3,-.3),c:"mauve",ombre:{c:"violet",dx:.6,dy:.6}},
      {f:S.ellipse(40.5,40.5,5.2,2.3,-1.3),c:"turquoise",ombre:{c:"bleu",dx:.6,dy:.6}},
      {f:S.ellipse(37.5,45.5,5.2,2.5,-.85),c:"rose",ombre:{c:"rose fuchsia",dx:.6,dy:.6}},
      // corps, cou, pattes
      {f:S.ellipse(25,43,11.5,8.5),c:"blanc",ombre:{c:"gris clair",dx:1.6,dy:1.6}},
      {f:S.ou(S.rect(17.5,45,4.6,10),S.rect(25.5,45,4.6,10)),c:"blanc",ombre:{c:"gris clair",dx:.9,dy:0}},
      {f:S.ou(S.rect(17.5,52.5,4.6,2.5),S.rect(25.5,52.5,4.6,2.5)),c:"mauve",ombre:{c:"violet",dx:0,dy:.8}},
      {f:S.poly([[17.5,27],[30.5,27],[31.5,38],[17,38]]),c:"blanc",ombre:{c:"gris clair",dx:1,dy:0}},
      // oreilles
      {f:S.miroir(S.poly([[14,12.5],[11.5,2.5],[19.5,9]]),W),c:"blanc",ombre:{c:"gris clair",dx:.8,dy:.8}},
      {f:S.miroir(S.poly([[14.5,10.5],[12.8,5],[17.5,8.8]]),W),c:"rose",contour:false},
      // tête + museau
      {f:S.ellipse(24,20.5,12.5,10.5),c:"blanc",ombre:{c:"gris clair",dx:1.4,dy:1.4}},
      {f:S.ellipse(24,28,7.5,4.8),c:"blanc",ombre:{c:"gris clair",dx:.8,dy:.8}},
      {f:S.miroir(S.ellipse(21.4,27.6,.8,.6),W),c:"noir",contour:false},
      {f:S.arc(24,29.2,1.9,1,.5,2.65),c:"noir",contour:false},
      // crinière arc-en-ciel (mèches qui ondulent)
      {f:S.ellipse(17.5,9.5,5,2.6,-.45),c:"rose",ombre:{c:"rose fuchsia",dx:.6,dy:.6}},
      {f:S.ellipse(12.4,13.5,5.2,2.6,-1),c:"mauve",ombre:{c:"violet",dx:.6,dy:.6}},
      {f:S.ellipse(9.6,20,5.6,2.6,-1.45),c:"turquoise",ombre:{c:"bleu",dx:.6,dy:.6}},
      {f:S.ellipse(9.4,27,5.4,2.6,1.4),c:"rose",ombre:{c:"rose fuchsia",dx:.6,dy:.6}},
      {f:S.ellipse(11.2,33.4,5,2.4,.95),c:"mauve",ombre:{c:"violet",dx:.6,dy:.6}},
      {f:S.ellipse(29.6,9.4,4.4,2.3,.45),c:"turquoise",ombre:{c:"bleu",dx:.6,dy:.6}},
      // corne
      {f:S.poly([[21.8,11],[24,1.2],[26.2,11]]),c:"jaune",ombre:{c:"ocre",dx:.6,dy:.6},motif:function(x,y){return (x+2*y)%5===0?"ocre":null}},
      {f:S.miroir(S.ellipse(14.6,25.2,2.3,1.3),W),c:"rose",contour:false}
    ].concat(oeil(18.6,19.6,3.7,4.5,"mauve","violet"),oeil(29.4,19.6,3.7,4.5,"mauve","violet"));
    dessin("Licorne",W,60,"bleu ciel",calques,4/3);
  })();

  // ===== SIRÈNE =====
  (function(){var W=48,S=F;
    var bulles=[[7,9,1.8],[5,15,1.2],[9,20,1],[41,6,2],[43,13,1.3],[39,19,1.1],[44,30,1.4]];
    function algue(x0){var p=[];for(var i=0;i<=8;i++){var y=60-i*3.2;p.push(S.disque(x0+(i%2?1.3:-1.3),y,1.7))}return S.ou.apply(null,p)}
    var calques=[
      {f:S.ou.apply(null,bulles.map(function(b){return S.disque(b[0],b[1],b[2])})),c:"bleu ciel",contour:false},
      {f:S.ou(algue(4),algue(44.5)),c:"vert",contour:"vert foncé"},
      // rocher
      {f:S.ellipse(24,56,20,8),c:"gris",ombre:{c:"gris foncé",dx:2,dy:2}},
      // queue et nageoire
      {f:S.poly([[31,47],[43,40.5],[41.5,47.5],[45.5,53],[32.5,51.5]]),c:"vert d’eau",ombre:{c:"turquoise",dx:1,dy:1}},
      {f:S.ou(S.ellipse(24,42,7.5,5),S.poly([[17,42],[30,40],[35,48],[29,51],[22,47]])),c:"vert d’eau",ombre:{c:"turquoise",dx:1.4,dy:1.4},
        motif:function(x,y){return ((x+(Math.floor(y/2)%2?1:0))%4===0&&y%2===0)?"turquoise":null}},
      // cheveux longs (derrière)
      {f:S.ou(S.ellipse(24,20,13.5,12.5),S.miroir(S.ellipse(13,31,4.5,11),W)),c:"jaune",ombre:{c:"ocre",dx:1.4,dy:1.4}},
      // buste
      {f:S.poly([[19.5,28.5],[28.5,28.5],[30,39.5],[18,39.5]]),c:"couleur peau",ombre:{c:"saumon",dx:1,dy:0}},
      {f:S.ou(S.disque(21.3,32.2,2.7),S.disque(26.7,32.2,2.7)),c:"rose",ombre:{c:"rose fuchsia",dx:.7,dy:.7}},
      // bras
      {f:S.trait(19.5,30.5,14.5,41,2.8),c:"couleur peau"},{f:S.disque(14.2,41.4,1.7),c:"couleur peau"},
      {f:S.trait(28.5,30.5,33.5,40,2.8),c:"couleur peau"},{f:S.disque(33.8,40.4,1.7),c:"couleur peau"},
      // cou, visage, frange
      {f:S.rect(22.6,28,2.8,4),c:"couleur peau",contour:false},
      {f:S.ellipse(24,21,9.6,9),c:"couleur peau",ombre:{c:"saumon",dx:1,dy:1}},
      {f:S.poly([[13.5,20],[14,11.5],[19,7.5],[25,6.5],[31,8],[35,12.5],[35,21],[32,15],[27,16.5],[29,12],[23,15],[18,13.5],[16,17.5]]),c:"jaune",ombre:{c:"ocre",dx:1,dy:1}},
      // coquillage dans les cheveux
      {f:S.et(S.disque(32.5,9.5,2.6),function(x,y){return y<10.3}),c:"rose",ombre:{c:"rose fuchsia",dx:.6,dy:.6}},
      {f:S.miroir(S.ellipse(16.5,25.6,1.8,1.05),W),c:"saumon",contour:false},
      {f:S.arc(24,25.3,1.7,1,.5,2.6),c:"rose fuchsia",contour:false}
    ].concat(oeil(19.8,21.4,3.1,3.9,"vert d’eau","turquoise"),oeil(28.2,21.4,3.1,3.9,"vert d’eau","turquoise"));
    dessin("Sirène",W,60,"bleu",calques,4/3);
  })();

  // ===== RENARDEAU DE FEU (créature) =====
  (function(){var W=48,S=F;
    var calques=[
      {f:S.ellipse(24,66,42,16),c:"vert clair",ombre:{c:"vert",dx:2,dy:2}},
      // queue de flammes
      {f:S.poly([[29,49],[41,46],[46,36],[44,25],[41.5,31],[40,21],[36.5,29],[34,23],[33,33],[30,38]]),c:"orange",ombre:{c:"rouge",dx:1.6,dy:1.6}},
      {f:S.poly([[32,46],[39.5,43.5],[42.5,36],[41,30],[39,35],[37.5,29],[35.5,35],[33,38]]),c:"jaune",contour:false},
      {f:S.poly([[34.5,44],[38.5,42],[40,37.5],[37.5,39],[36,35.5],[35,40]]),c:"jaune pâle",contour:false},
      // pattes, corps, poitrail
      {f:S.ou(S.ellipse(18.5,51,4.2,2.8),S.ellipse(29.5,51,4.2,2.8)),c:"orange",ombre:{c:"rouge orangé",dx:.8,dy:.8}},
      {f:S.ou(S.ellipse(18.5,52,2.6,1.4),S.ellipse(29.5,52,2.6,1.4)),c:"blanc",contour:false},
      {f:S.ellipse(24,42.5,10,9),c:"orange",ombre:{c:"rouge orangé",dx:1.6,dy:1.6}},
      {f:S.ou(S.ellipse(24,41,5.5,5.5),S.poly([[19,43],[24,50],[29,43]])),c:"blanc",ombre:{c:"gris clair",dx:.8,dy:.8}},
      // oreilles
      {f:S.miroir(S.poly([[12,16.5],[7,1.5],[20.5,12]]),W),c:"orange",ombre:{c:"rouge orangé",dx:1,dy:1},motif:function(x,y){return y<9?"rouge":null}},
      {f:S.miroir(S.poly([[12.8,14.5],[9.6,5.5],[17.8,11.8]]),W),c:"rose",contour:false},
      // tête
      {f:S.ou(S.ellipse(24,23,13,11),S.miroir(S.poly([[12,22],[6,29],[14,30]]),W)),c:"orange",ombre:{c:"rouge orangé",dx:1.6,dy:1.6}},
      {f:S.ou(S.ellipse(24,28.5,7.5,4.6),S.miroir(S.poly([[11.5,25],[7.5,29],[13.5,29.5]]),W)),c:"blanc",contour:false},
      {f:S.poly([[22,14],[24,8.5],[26,14],[24,16]]),c:"jaune",ombre:{c:"orange",dx:.5,dy:.5}},
      {f:S.ellipse(24,26.4,1.5,1),c:"noir",contour:false},
      {f:S.ou(S.arc(22.5,27.6,1.6,1,.2,2.9),S.arc(25.5,27.6,1.6,1,.25,2.95)),c:"noir",contour:false},
      {f:S.miroir(S.ellipse(14.5,26,2.2,1.3),W),c:"rose",contour:false}
    ].concat(oeil(18,21.6,4.2,5,"ocre","marron"),oeil(30,21.6,4.2,5,"ocre","marron"));
    dessin("Renardeau de feu",W,60,"bleu ciel",calques,4/3);
  })();

  // ===== AXOLOTL =====
  (function(){var W=48,S=F;
    var bulles=[[8,8,2],[6,14,1.3],[40,9,1.8],[43,15,1.2],[42,30,1.3]];
    function algue(x0){var p=[];for(var i=0;i<=6;i++){var y=56-i*3.2;p.push(S.disque(x0+(i%2?1.3:-1.3),y,1.7))}return S.ou.apply(null,p)}
    var calques=[
      {f:S.ou.apply(null,bulles.map(function(b){return S.disque(b[0],b[1],b[2])})),c:"bleu ciel",contour:"blanc"},
      {f:S.ou(algue(5),algue(43)),c:"vert",contour:"vert foncé"},
      {f:S.ellipse(24,66,42,15),c:"jaune pâle",ombre:{c:"ocre",dx:2,dy:2}},
      {f:S.ou(S.ellipse(8,57.5,2.2,1.4),S.ellipse(40,58.5,2.6,1.5),S.ellipse(13,59.5,1.5,1)),c:"gris"},
      // queue
      {f:S.poly([[32,47],[43,41],[46,44.5],[36,51]]),c:"rose",ombre:{c:"rose fuchsia",dx:1,dy:1},motif:function(x,y){return y<58?"mauve":null}},
      // pattes, corps, ventre
      {f:S.ou(S.ellipse(17.5,51,4,2.6),S.ellipse(30.5,51,4,2.6)),c:"rose",ombre:{c:"rose fuchsia",dx:.8,dy:.8}},
      {f:S.ellipse(24,43,11.5,9.5),c:"rose",ombre:{c:"rose fuchsia",dx:1.6,dy:1.6}},
      {f:S.ellipse(24,45,6.5,6),c:"saumon",contour:false},
      {f:S.miroir(S.ellipse(13.4,44,2.4,3.6,-.6),W),c:"rose",ombre:{c:"rose fuchsia",dx:.6,dy:.6}},
      // branchies
      {f:S.miroir(S.ou(S.ellipse(7.5,16.5,4.6,1.9,-.65),S.ellipse(5,23,4.8,1.9,0),S.ellipse(7.5,29.5,4.6,1.9,.65)),W),c:"rose fuchsia",ombre:{c:"prune",dx:.6,dy:.6}},
      // tête
      {f:S.ellipse(24,24,14.5,11),c:"rose",ombre:{c:"rose fuchsia",dx:1.6,dy:1.6}},
      {f:S.ou(S.disque(20,15.5,1.2),S.disque(28,15.5,1.2),S.disque(24,14,1.3)),c:"mauve",contour:false},
      {f:S.arc(24,25.5,5.5,1,.45,2.7),c:"noir",contour:false},
      {f:S.miroir(S.ellipse(12.5,29,2.3,1.3),W),c:"saumon",contour:false}
    ].concat(oeil(15.8,23.6,3.6,4.3,"bleu","bleu foncé"),oeil(32.2,23.6,3.6,4.3,"bleu","bleu foncé"));
    dessin("Axolotl",W,60,"bleu clair",calques,4/3);
  })();

  window.PIXEL_DESSINS=D;
})();
