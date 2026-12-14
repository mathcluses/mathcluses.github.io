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
      function dans(x,y){return x>=0&&y>=0&&x<W&&y<H&&m[y*W+x]}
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

  window.PIXEL_DESSINS=D;
})();
