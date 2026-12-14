// ============================================================================
//  MODÈLES DE PIXEL ART (outil prof « Pixel art mathématique »)
//  Chaque modèle = un SUJET (fraise, fusée, hibou…) posé sur un DÉCOR (ciel et herbe, nuit étoilée…).
//  Les sujets sont décrits avec des formes simples (disques, ellipses, polygones…) sur une grille de 32 × 32,
//  puis « pixellisés » comme en pixel art : contour noir, ombre en bas à droite, petit reflet blanc.
//  Les couleurs sont des NOMS de crayons (ceux de la palette de l'outil).
//  PIXEL_MODELES.liste(n) → les modèles qui ont exactement n couleurs (donc n questions).
//  Tout est calculé avec un hasard « fixe » (graine) : la liste est toujours la même.
// ============================================================================
(function(){
  var T=32;   // taille de la grille

  // ---------- hasard reproductible ----------
  function graine(s){return function(){s=(s*1664525+1013904223)%4294967296;return s/4294967296}}

  // ---------- formes : fonctions (x, y) → dedans ? (x, y = centre de la case) ----------
  var F={
    disque:function(cx,cy,r){return function(x,y){return (x-cx)*(x-cx)+(y-cy)*(y-cy)<=r*r}},
    ellipse:function(cx,cy,rx,ry){return function(x,y){var a=(x-cx)/rx,b=(y-cy)/ry;return a*a+b*b<=1}},
    rect:function(x0,y0,w,h){return function(x,y){return x>=x0&&x<x0+w&&y>=y0&&y<y0+h}},
    arrondi:function(x0,y0,w,h,r){return function(x,y){if(x<x0||x>=x0+w||y<y0||y>=y0+h)return false;
      var dx=Math.max(x0+r-x,0,x-(x0+w-r)),dy=Math.max(y0+r-y,0,y-(y0+h-r));return dx*dx+dy*dy<=r*r}},
    poly:function(p){return function(x,y){var c=false;for(var i=0,j=p.length-1;i<p.length;j=i++){
      if(((p[i][1]>y)!==(p[j][1]>y))&&(x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0]))c=!c}return c}},
    anneau:function(cx,cy,r1,r2){return function(x,y){var d=(x-cx)*(x-cx)+(y-cy)*(y-cy);return d<=r2*r2&&d>=r1*r1}},
    etoile:function(cx,cy,R,r,n,rot){var p=[];for(var i=0;i<2*n;i++){var a=(rot||-Math.PI/2)+i*Math.PI/n,q=i%2?r:R;p.push([cx+q*Math.cos(a),cy+q*Math.sin(a)])}return F.poly(p)},
    coeur:function(cx,cy,s){return function(x,y){var a=(x-cx)/s,b=-(y-cy)/s+0.25;var q=a*a+b*b-1;return q*q*q-a*a*b*b*b<=0}},
    et:function(f,g){return function(x,y){return f(x,y)&&g(x,y)}},
    ou:function(){var l=[].slice.call(arguments);return function(x,y){return l.some(function(f){return f(x,y)})}},
    sauf:function(f,g){return function(x,y){return f(x,y)&&!g(x,y)}},
    haut:function(yl){return function(x,y){return y<yl}},
    bas:function(yl){return function(x,y){return y>=yl}}
  };

  // ---------- dessin d'un modèle ----------
  // couches : [{f, c (couleur), o (contour, défaut oui), ombre (couleur), reflet (bool), motif:function(x,y)→couleur|null}]
  // groupes : [{couches, dx}] (dx = décalage horizontal du sujet, pour les duos) ; W = largeur de la grille
  function rendre(fond,groupes,W){
    W=W||T;var g=[];for(var y=0;y<T;y++)for(var x=0;x<W;x++)g.push(fond(x,y));
    groupes.forEach(function(gr){var dx=gr.dx||0;gr.couches.forEach(function(k){
      var m=new Array(W*T),x0=W,y0=T,x1=0,y1=0,trouve=false;
      for(var y=0;y<T;y++)for(var x=Math.max(0,dx);x<Math.min(W,dx+T);x++){var d=k.f(x-dx+.5,y+.5);m[y*W+x]=d;if(d){trouve=true;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}}
      if(!trouve)return;
      var bw=Math.max(1,x1-x0+1),bh=Math.max(1,y1-y0+1);
      function dans(x,y){return x>=0&&y>=0&&x<W&&y<T&&m[y*W+x]}
      for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++){if(!m[y*W+x])continue;
        var c=k.c;
        if(k.motif){var mc=k.motif(x-dx,y);if(mc)c=mc}
        if(k.ombre&&((x-x0+.5)/bw+(y-y0+.5)/bh)>(k.seuil||1.3))c=k.ombre;
        var bord=!dans(x-1,y)||!dans(x+1,y)||!dans(x,y-1)||!dans(x,y+1);
        if(bord&&k.o!==false)c=k.contour||"noir";
        g[y*W+x]=c;
      }
      if(k.reflet){var rx=Math.round(x0+bw*.28),ry=Math.round(y0+bh*.26);
        [[0,0],[1,0],[0,1]].forEach(function(d){var X=rx+d[0],Y=ry+d[1];
          if(dans(X,Y)&&dans(X-1,Y)&&dans(X+1,Y)&&dans(X,Y-1)&&dans(X,Y+1))g[Y*W+X]="blanc"})}
    })});
    return g;
  }

  // ---------- décors (fonctions (x, y) → couleur), avec la liste de leurs couleurs ----------
  var DECORS=[
    {nom:"fond uni",cs:function(c){return [c[0]]},f:function(c){return function(){return c[0]}},choix:[["bleu ciel"],["jaune pâle"],["vert d’eau"],["mauve"],["rose"],["gris clair"],["beige"]]},
    {nom:"ciel et herbe",cs:function(c){return c},f:function(c){return function(x,y){return y>=25?c[1]:c[0]}},choix:[["bleu ciel","vert"],["bleu ciel","vert clair"],["bleu clair","vert"]]},
    {nom:"ciel, herbe et soleil",cs:function(c){return c},f:function(c){return function(x,y){
      if(y>=25)return c[1];var dx=x-27.5,dy=y-3.5;if(dx*dx+dy*dy<=10)return c[2];
      if((x-4)*(x-4)/9+(y-4)*(y-4)/2.2<=1||(x-6.5)*(x-6.5)/5+(y-3)*(y-3)/2.5<=1)return c[3];return c[0]}},
      choix:[["bleu ciel","vert","jaune","blanc"],["bleu clair","vert clair","jaune","blanc"]]},
    {nom:"nuit étoilée",cs:function(c){return c},f:function(c){var et=[[3,4],[9,2],[15,5],[22,2],[28,8],[5,12],[26,15],[2,20],[29,23],[12,28],[20,29],[7,26]];
      return function(x,y){if((x-26)*(x-26)+(y-5)*(y-5)<=9&&!((x-27.5)*(x-27.5)+(y-4)*(y-4)<=7))return c[2];
        for(var i=0;i<et.length;i++)if(et[i][0]===x&&et[i][1]===y)return c[1];return c[0]}},choix:[["bleu foncé","jaune","jaune pâle"],["prune","jaune","jaune pâle"]]},
    {nom:"coucher de soleil",cs:function(c){return c},f:function(c){return function(x,y){if(y>=26)return c[3];if(y<8)return c[0];if(y<17)return c[1];return c[2]}},
      choix:[["violet","rose","orange","vert foncé"],["mauve","saumon","jaune pâle","vert"],["bleu foncé","violet","rose fuchsia","prune"]]},
    {nom:"bord de mer",cs:function(c){return c},f:function(c){return function(x,y){if(y>=27)return c[3];if(y>=19)return (y===19&&x%4<2)||(y===23&&(x+2)%5<2)?c[2]:c[1];return c[0]}},
      choix:[["bleu ciel","bleu","bleu clair","beige"],["jaune pâle","turquoise","vert d’eau","ocre"]]},
    {nom:"damier",cs:function(c){return c},f:function(c){return function(x,y){return (Math.floor(x/4)+Math.floor(y/4))%2?c[1]:c[0]}},choix:[["jaune pâle","beige"],["bleu ciel","blanc"],["rose","blanc"],["vert d’eau","blanc"]]},
    {nom:"rayures",cs:function(c){return c},f:function(c){return function(x,y){return Math.floor((x+y)/3)%2?c[1]:c[0]}},choix:[["mauve","rose"],["bleu ciel","bleu clair"],["jaune pâle","jaune"],["vert d’eau","vert clair"]]},
    {nom:"pois",cs:function(c){return c},f:function(c){return function(x,y){return (x%6===2&&y%6===2)||(x%6===5&&y%6===5)?c[1]:c[0]}},choix:[["rose","blanc"],["bleu ciel","blanc"],["jaune pâle","orange"],["mauve","jaune pâle"]]},
    {nom:"rayons de soleil",cs:function(c){return c},f:function(c){return function(x,y){var a=Math.atan2(y-16,x-16);return Math.floor((a+Math.PI)/(Math.PI/8))%2?c[1]:c[0]}},choix:[["jaune","jaune pâle"],["orange","jaune"],["bleu ciel","bleu clair"],["rose","saumon"]]},
    {nom:"arc-en-ciel",cs:function(c){return c},f:function(c){return function(x,y){var d=Math.sqrt((x-16)*(x-16)+(y-34)*(y-34));
      if(d>27&&d<=30)return c[1];if(d>24&&d<=27)return c[2];if(d>21&&d<=24)return c[3];return c[0]}},choix:[["bleu ciel","rouge","jaune","vert clair"],["blanc","rose","jaune pâle","vert d’eau"]]},
    // --- décors riches (beaucoup de couleurs, pour 13 à 16 questions) ---
    {nom:"jardin fleuri",cs:function(c){return c},f:function(c){var fl=[[2,28,4],[6,30,5],[10,27,4],[22,29,5],[26,27,4],[29,30,5],[14,30,4],[18,28,5]];
      return function(x,y){
        if(y>=25){for(var i=0;i<fl.length;i++)if(fl[i][0]===x&&fl[i][1]===y)return c[fl[i][2]];return (x+y)%5===0?c[2]:c[1]}
        if((x-26.5)*(x-26.5)+(y-4.5)*(y-4.5)<=9)return c[3];
        if((x-5)*(x-5)/10+(y-5)*(y-5)/2.5<=1||(x-8)*(x-8)/5+(y-4)*(y-4)/2.5<=1)return c[6];return c[0]}},
      choix:[["bleu ciel","vert","vert foncé","jaune","rouge","rose fuchsia","blanc"],["bleu clair","vert clair","vert","jaune","rouge","violet","blanc"]]},
    {nom:"plage",cs:function(c){return c},f:function(c){return function(x,y){
      if(y>=26){if((x===5&&y===29)||(x===26&&y===28)||(x===16&&y===30))return c[5];return c[4]}
      if(y>=18)return (y===18&&x%4<2)||(y===22&&(x+2)%5<2)?c[3]:c[2];
      if((x-4.5)*(x-4.5)+(y-4.5)*(y-4.5)<=9)return c[1];return c[0]}},
      choix:[["bleu ciel","jaune","bleu","bleu clair","beige","saumon"],["jaune pâle","orange","turquoise","vert d’eau","ocre","rose"]]},
    {nom:"fête",cs:function(c){return c},f:function(c){return function(x,y){var k=(x*7+y*11)%23;
      if(k===0)return c[1];if(k===6)return c[2];if(k===12)return c[3];if(k===18)return c[4];return c[0]}},
      choix:[["jaune pâle","rouge","bleu","vert clair","rose fuchsia"],["blanc","orange","turquoise","violet","jaune"],["bleu ciel","rose","jaune","vert","rouge orangé"]]},
    {nom:"grand arc-en-ciel",cs:function(c){return c},f:function(c){return function(x,y){var d=Math.sqrt((x-16)*(x-16)+(y-36)*(y-36));
      if((x-4)*(x-4)/12+(y-27)*(y-27)/5<=1||(x-28)*(x-28)/12+(y-27)*(y-27)/5<=1)return c[7];
      for(var i=0;i<6;i++)if(d>31-2*i-2&&d<=31-2*i)return c[1+i];return c[0]}},
      choix:[["bleu ciel","rouge","orange","jaune","vert","bleu","violet","blanc"]]},
    {nom:"arc-en-ciel sur la prairie",cs:function(c){return c},f:function(c){return function(x,y){var d=Math.sqrt((x-16)*(x-16)+(y-36)*(y-36));
      if(y>=27)return (x+y)%6===0?c[9]:c[8];
      if((x-4)*(x-4)/12+(y-25)*(y-25)/4<=1||(x-28)*(x-28)/12+(y-25)*(y-25)/4<=1)return c[7];
      for(var i=0;i<6;i++)if(d>31-2*i-2&&d<=31-2*i)return c[1+i];return c[0]}},
      choix:[["bleu ciel","rouge","orange","jaune","vert clair","bleu","violet","blanc","vert","vert foncé"],["jaune pâle","rose fuchsia","saumon","jaune","vert d’eau","bleu clair","mauve","blanc","vert clair","vert"]]},
    {nom:"nuit magique",cs:function(c){return c},f:function(c){var et=[[3,4],[9,2],[15,5],[22,2],[5,12],[26,13],[2,18],[29,19]];
      return function(x,y){if(y>=27)return c[4];if(y>=24)return (x%6<3)?c[3]:c[4];
        if((x-26)*(x-26)+(y-5)*(y-5)<=9&&!((x-27.5)*(x-27.5)+(y-4)*(y-4)<=7))return c[2];
        for(var i=0;i<et.length;i++)if(et[i][0]===x&&et[i][1]===y)return c[1];return c[0]}},
      choix:[["bleu foncé","jaune","jaune pâle","mauve","violet"],["prune","jaune","blanc","bleu clair","bleu"]]}
  ];

  // ---------- sujets : (r = hasard) → {nom, couches} ----------
  var S=F;
  function pick(r,l){return l[Math.floor(r()*l.length)]}
  var SUJETS=[
    function fraise(r){return {nom:"Fraise",couches:[
      {f:S.poly([[16,29],[6,16],[6,12],[9,9],[23,9],[26,12],[26,16]]),c:"rouge",ombre:"bordeaux",reflet:true,
        motif:function(x,y){return (x+2*y)%5===0&&y>10&&y<26?"jaune":null}},
      {f:S.ou(S.etoile(16,9,7,2.6,5,-Math.PI/2+Math.PI),S.rect(15,3,2,5)),c:"vert",ombre:"vert foncé",seuil:1.2}]}},
    function pomme(r){var c=pick(r,[["rouge","bordeaux"],["vert clair","vert"],["jaune","ocre"]]);return {nom:"Pomme",couches:[
      {f:S.ou(S.disque(12,18,9.5),S.disque(20,18,9.5),S.disque(16,22,8.5)),c:c[0],ombre:c[1],reflet:true},
      {f:S.rect(15,3,2,7),c:"marron"},{f:S.ellipse(21,6,4.5,2.2),c:"vert",ombre:"vert foncé"}]}},
    function cerises(r){return {nom:"Cerises",couches:[
      {f:S.ou(S.poly([[10,20],[16,4],[17,5],[11.5,20]]),S.poly([[21,22],[16,4],[17,4],[22.5,22]])),c:"vert foncé",o:false},
      {f:S.ellipse(19,6,4.5,2),c:"vert",ombre:"vert foncé"},
      {f:S.disque(10,22,6.5),c:"rouge",ombre:"bordeaux",reflet:true},{f:S.disque(22,23,6.5),c:"rouge",ombre:"bordeaux",reflet:true}]}},
    function pasteque(r){var dans=S.et(S.disque(16,10,15),S.bas(11));return {nom:"Pastèque",couches:[
      {f:dans,c:"vert foncé"},{f:S.et(S.disque(16,10,13),S.bas(11)),c:"vert clair",o:false},
      {f:S.et(S.disque(16,10,11.5),S.bas(11)),c:"rouge",o:false,ombre:"rouge orangé",seuil:1.5,
        motif:function(x,y){return ((x*3+y*7)%11===0&&y>12&&y<19)?"noir":null}}]}},
    function glace(r){var b=pick(r,[["rose","rose fuchsia"],["vert d’eau","turquoise"],["marron clair","marron"],["jaune pâle","jaune"]]),b2=pick(r,[["mauve","violet"],["blanc","gris clair"],["saumon","rouge orangé"]]);
      return {nom:"Glace",couches:[
      {f:S.poly([[9,17],[23,17],[16,31]]),c:"ocre",ombre:"marron clair",motif:function(x,y){return (x+y)%4===0||(x-y+40)%4===0?"marron clair":null}},
      {f:S.disque(16,15,7.5),c:b2[0],ombre:b2[1],reflet:true},
      {f:S.disque(16,8,6.5),c:b[0],ombre:b[1],reflet:true},{f:S.disque(17,2.6,2.4),c:"rouge"}]}},
    function cupcake(r){var cr=pick(r,[["rose","rose fuchsia"],["mauve","violet"],["blanc","gris clair"],["vert d’eau","turquoise"]]),pa=pick(r,[["bleu clair","bleu"],["jaune","orange"],["vert clair","vert"]]);
      return {nom:"Cupcake",couches:[
      {f:S.poly([[7,18],[25,18],[22,30],[10,30]]),c:pa[0],motif:function(x){return x%3===0?pa[1]:null}},
      {f:S.ou(S.ellipse(16,16,10,4),S.ellipse(16,12,8,4),S.ellipse(16,8.5,5.5,3.5)),c:cr[0],ombre:cr[1],reflet:true,
        motif:function(x,y){return (x*5+y*3)%13===0?"jaune":null}},{f:S.disque(16,4,2.6),c:"rouge"}]}},
    function champignon(r){var ch=pick(r,[["rouge","bordeaux"],["orange","rouge orangé"],["bleu","bleu foncé"],["violet","prune"]]);return {nom:"Champignon",couches:[
      {f:S.arrondi(11,16,10,13,3),c:"beige",ombre:"marron clair"},
      {f:S.et(S.ellipse(16,17,14,13),S.haut(18)),c:ch[0],ombre:ch[1],seuil:1.35,reflet:true,
        motif:function(x,y){var p=[[10,9,2.2],[18,7,2.6],[23,13,2],[13,14,1.6],[6,14,1.4]];for(var i=0;i<p.length;i++){var dx=x+.5-p[i][0],dy=y+.5-p[i][1];if(dx*dx+dy*dy<=p[i][2]*p[i][2])return "blanc"}return null}},
      {f:S.ou(S.rect(13,21,2,3),S.rect(17,21,2,3)),c:"noir",o:false}]}},
    function maison(r){var m=pick(r,[["jaune pâle","beige"],["saumon","rose"],["bleu clair","bleu ciel"]]),t=pick(r,[["rouge","bordeaux"],["marron clair","marron"],["bleu","bleu foncé"]]);return {nom:"Maison",couches:[
      {f:S.rect(7,14,18,15),c:m[0],ombre:m[1],seuil:1.6},{f:S.poly([[4,15],[16,4],[28,15]]),c:t[0],ombre:t[1]},
      {f:S.rect(14,20,5,9),c:"marron"},{f:S.rect(9,17,4,4),c:"bleu ciel"},{f:S.rect(20,17,4,4),c:"bleu ciel"},
      {f:S.rect(21,5,3,6),c:"gris foncé"}]}},
    function fusee(r){var c=pick(r,[["rouge","bordeaux"],["bleu","bleu foncé"],["violet","prune"]]);return {nom:"Fusée",couches:[
      {f:S.poly([[13,26],[19,26],[18,31],[16,29],[14,31]]),c:"orange",motif:function(x,y){return y>=28?"jaune":null},o:false},
      {f:S.ou(S.poly([[10,18],[13,18],[13,26],[8,27]]),S.poly([[22,18],[19,18],[19,26],[24,27]])),c:c[0],ombre:c[1]},
      {f:S.ou(S.ellipse(16,14,5.5,12),S.rect(11,14,10,13)),c:"gris clair",ombre:"gris",seuil:1.25},
      {f:S.et(S.ellipse(16,14,5.5,12),S.haut(8)),c:c[0],ombre:c[1]},{f:S.disque(16,14,3),c:"bleu ciel",reflet:true}]}},
    function montgolfiere(r){var a=pick(r,[["rouge","jaune"],["bleu","blanc"],["violet","rose"],["vert","orange"]]);return {nom:"Montgolfière",couches:[
      {f:S.ou(S.disque(16,12,10.5),S.poly([[8,17],[24,17],[19,24],[13,24]])),c:a[0],
        motif:function(x){return Math.floor((x-5)/3)%2?a[1]:null}},
      {f:S.ou(S.rect(13,24,1,3),S.rect(18,24,1,3)),c:"marron",o:false},{f:S.rect(12,26,8,5),c:"marron clair",ombre:"marron"}]}},
    function bateau(r){var v=pick(r,["blanc","jaune pâle","rose"]);return {nom:"Voilier",couches:[
      {f:S.poly([[16,3],[16,20],[26,20]]),c:v},{f:S.poly([[15,6],[15,20],[7,20]]),c:pick(r,["rouge","orange","turquoise"])},
      {f:S.rect(15,2,2,20),c:"marron",o:false},{f:S.poly([[4,21],[28,21],[24,27],[8,27]]),c:"marron clair",ombre:"marron",
        motif:function(x,y){return y===23?"jaune":null}}]}},
    function arbre(r){var f=pick(r,[["vert","vert foncé"],["vert clair","vert"],["orange","rouge orangé"]]);return {nom:"Arbre",couches:[
      {f:S.rect(13,18,6,12),c:"marron",ombre:"marron",motif:function(x){return x===14?"marron clair":null}},
      {f:S.ou(S.disque(16,10,7.5),S.disque(9.5,15,6),S.disque(22.5,15,6),S.disque(16,17,6)),c:f[0],ombre:f[1],reflet:true,
        motif:function(x,y){return (x*7+y*5)%17===0?"rouge":null}}]}},
    function fleur(r){var p=pick(r,[["rose","rose fuchsia"],["jaune","orange"],["mauve","violet"],["rouge","bordeaux"],["blanc","gris clair"]]);
      var pet=[];for(var i=0;i<6;i++){var a=i*Math.PI/3;pet.push(S.disque(16+6*Math.cos(a),11+6*Math.sin(a),4.4))}
      return {nom:"Fleur",couches:[
      {f:S.rect(15,15,2,15),c:"vert",o:false},{f:S.ellipse(11,24,4,2),c:"vert",ombre:"vert foncé"},{f:S.ellipse(21,21,4,2),c:"vert",ombre:"vert foncé"},
      {f:S.ou.apply(null,pet),c:p[0],ombre:p[1]},{f:S.disque(16,11,3.4),c:pick(r,["jaune","orange","marron"]),reflet:true}]}},
    function papillon(r){var a=pick(r,[["bleu","bleu ciel"],["orange","jaune"],["rose fuchsia","rose"],["violet","mauve"]]);return {nom:"Papillon",couches:[
      {f:S.ou(S.ellipse(9.5,11,7,7),S.ellipse(22.5,11,7,7)),c:a[0],motif:function(x,y){var d=[[9,10],[23,10]];for(var i=0;i<2;i++){var dx=x+.5-d[i][0],dy=y+.5-d[i][1];if(dx*dx+dy*dy<=7)return a[1]}return null}},
      {f:S.ou(S.ellipse(11,22,5,5),S.ellipse(21,22,5,5)),c:a[1],motif:function(x,y){var dx=Math.abs(x+.5-16);return dx>6&&dx<8&&y>19&&y<24?a[0]:null}},
      {f:S.ellipse(16,16,2,11),c:"gris foncé"},{f:S.ou(S.poly([[15,5],[11,1],[12,1],[16,5]]),S.poly([[17,5],[21,1],[20,1],[16,5]])),c:"noir",o:false}]}},
    function coccinelle(r){return {nom:"Coccinelle",couches:[
      {f:S.disque(16,8,5.5),c:"noir"},{f:S.ou(S.disque(14,6.5,1.2),S.disque(18,6.5,1.2)),c:"blanc",o:false},
      {f:S.ellipse(16,19,11,10),c:"rouge",ombre:"bordeaux",reflet:true,
        motif:function(x,y){if(Math.abs(x+.5-16)<.6)return "noir";var p=[[10,16],[22,16],[11,23],[21,23],[16,26]];for(var i=0;i<p.length;i++){var dx=x+.5-p[i][0],dy=y+.5-p[i][1];if(dx*dx+dy*dy<=5)return "noir"}return null}}]}},
    function poisson(r){var c=pick(r,[["orange","rouge orangé"],["bleu","bleu foncé"],["jaune","ocre"],["violet","prune"]]);return {nom:"Poisson",couches:[
      {f:S.poly([[22,16],[30,8],[30,24]]),c:c[1]},
      {f:S.ellipse(14,16,11,8),c:c[0],ombre:c[1],reflet:true,motif:function(x){return x===12||x===13||x===18||x===19?"blanc":null}},
      {f:S.disque(8,14,2),c:"blanc"},{f:S.disque(8,14,1),c:"noir",o:false},{f:S.poly([[13,8],[20,8],[17,4]]),c:c[1]}]}},
    function hibou(r){var c=pick(r,[["marron clair","marron"],["gris","gris foncé"],["violet","prune"],["ocre","marron"]]);return {nom:"Hibou",couches:[
      {f:S.ou(S.ellipse(16,18,11,12),S.poly([[5,5],[11,10],[6,12]]),S.poly([[27,5],[21,10],[26,12]])),c:c[0],ombre:c[1]},
      {f:S.ellipse(16,22,6,7),c:"beige",motif:function(x,y){return (y%3===0&&x%2===0)?"marron clair":null}},
      {f:S.ou(S.disque(11.5,13,4),S.disque(20.5,13,4)),c:"blanc"},{f:S.ou(S.disque(12,13,1.8),S.disque(20,13,1.8)),c:"noir",o:false},
      {f:S.poly([[14.5,16],[17.5,16],[16,19.5]]),c:"orange",o:false},{f:S.rect(5,29,22,2),c:"marron"}]}},
    function pingouin(r){var e=pick(r,["rouge","bleu ciel","vert","jaune"]);return {nom:"Pingouin",couches:[
      {f:S.ou(S.ellipse(10,28,4,2),S.ellipse(22,28,4,2)),c:"orange"},
      {f:S.ellipse(16,17,10,12),c:"gris foncé",ombre:"noir"},{f:S.ellipse(16,19,6.5,9),c:"blanc",o:false},
      {f:S.ou(S.disque(13,11,1.5),S.disque(19,11,1.5)),c:"noir",o:false},{f:S.poly([[14,13],[18,13],[16,16]]),c:"orange",o:false},
      {f:S.et(S.rect(7,14,18,3),S.ellipse(16,17,10,12)),c:e,o:false}]}},
    function grenouille(r){var c=pick(r,[["vert","vert foncé"],["vert clair","vert"],["turquoise","bleu"]]);return {nom:"Grenouille",couches:[
      {f:S.ou(S.ellipse(16,19,13,9),S.disque(9,10,4.5),S.disque(23,10,4.5)),c:c[0],ombre:c[1]},
      {f:S.ou(S.disque(9,10,3),S.disque(23,10,3)),c:"blanc",o:false},{f:S.ou(S.disque(9.5,10.5,1.6),S.disque(22.5,10.5,1.6)),c:"noir",o:false},
      {f:S.et(S.anneau(16,17,6,7.3),S.bas(19)),c:"noir",o:false},{f:S.ou(S.ellipse(7,20,2.2,1.4),S.ellipse(25,20,2.2,1.4)),c:"rose",o:false},
      {f:S.ellipse(16,26,8,2.5),c:"vert clair",o:false}]}},
    function poussin(r){return {nom:"Poussin",couches:[
      {f:S.ou(S.rect(12,27,1,3),S.rect(19,27,1,3),S.rect(10,29,5,1),S.rect(17,29,5,1)),c:"orange",o:false},
      {f:S.ou(S.disque(16,19,10),S.poly([[14,9],[16,4],[18,9]])),c:"jaune",ombre:"ocre",reflet:true},
      {f:S.ellipse(23,20,3,5),c:"jaune",ombre:"ocre"},
      {f:S.ou(S.disque(12,16,1.4),S.disque(20,16,1.4)),c:"noir",o:false},{f:S.poly([[14,18],[18,18],[16,21]]),c:"orange"},
      {f:S.ou(S.ellipse(10,20,1.8,1.2),S.ellipse(22,20,1.8,1.2)),c:"rose",o:false}]}},
    function chat(r){var c=pick(r,[["orange","rouge orangé"],["gris","gris foncé"],["marron clair","marron"],["blanc","gris clair"]]);return {nom:"Chat",couches:[
      {f:S.ou(S.ellipse(16,18,12,10),S.poly([[5,13],[7,3],[13,9]]),S.poly([[27,13],[25,3],[19,9]])),c:c[0],ombre:c[1],seuil:1.45,
        motif:function(x,y){return (c[0]!=="blanc"&&y<12&&(x===15||x===17))?c[1]:null}},
      {f:S.ou(S.poly([[7,10],[8,6],[11,9]]),S.poly([[25,10],[24,6],[21,9]])),c:"rose",o:false},
      {f:S.ou(S.ellipse(11,17,2,2.5),S.ellipse(21,17,2,2.5)),c:"vert",o:false},{f:S.ou(S.rect(11,16,1,3),S.rect(21,16,1,3)),c:"noir",o:false},
      {f:S.poly([[15,20],[17,20],[16,21.5]]),c:"rose",o:false},
      {f:S.ou(S.rect(1,20,7,1),S.rect(24,20,7,1),S.rect(2,23,6,1),S.rect(24,23,6,1)),c:"noir",o:false}]}},
    function panda(r){return {nom:"Panda",couches:[
      {f:S.ou(S.disque(7,7,4.5),S.disque(25,7,4.5)),c:"noir"},
      {f:S.ellipse(16,17,13,11.5),c:"blanc",ombre:"gris clair",seuil:1.5},
      {f:S.ou(S.ellipse(10.5,15,3.5,4.5),S.ellipse(21.5,15,3.5,4.5)),c:"noir",o:false},
      {f:S.ou(S.disque(11,14,1.2),S.disque(21,14,1.2)),c:"blanc",o:false},{f:S.ellipse(16,21,2.5,1.6),c:"noir",o:false},
      {f:S.ou(S.ellipse(7,21,2,1.3),S.ellipse(25,21,2,1.3)),c:"rose",o:false}]}},
    function robot(r){var c=pick(r,[["gris clair","gris"],["bleu ciel","bleu clair"],["jaune","ocre"]]),y=pick(r,["rouge","vert clair","bleu ciel","orange"]);return {nom:"Robot",couches:[
      {f:S.rect(15,2,2,5),c:"gris foncé",o:false},{f:S.disque(16,3,2),c:y},
      {f:S.ou(S.rect(4,12,3,6),S.rect(25,12,3,6)),c:"gris foncé"},
      {f:S.arrondi(6,7,20,18,3),c:c[0],ombre:c[1],seuil:1.55},{f:S.arrondi(9,10,14,7,2),c:"bleu foncé"},
      {f:S.ou(S.disque(12.5,13.5,1.7),S.disque(19.5,13.5,1.7)),c:y,o:false},
      {f:S.rect(11,20,10,2),c:"gris foncé",o:false,motif:function(x){return x%2?"blanc":null}},{f:S.rect(10,26,12,5),c:c[1]}]}},
    function alien(r){var c=pick(r,[["vert clair","vert"],["mauve","violet"],["turquoise","bleu"]]);return {nom:"Extraterrestre",couches:[
      {f:S.ou(S.rect(9,2,1,6),S.rect(22,2,1,6)),c:"gris foncé",o:false},{f:S.ou(S.disque(9.5,2.5,1.8),S.disque(22.5,2.5,1.8)),c:"jaune"},
      {f:S.ou(S.ellipse(16,16,12,10),S.ellipse(16,24,8,6)),c:c[0],ombre:c[1],reflet:true},
      {f:S.ou(S.ellipse(10.5,15,3.6,4.5),S.ellipse(21.5,15,3.6,4.5)),c:"noir",o:false},{f:S.ou(S.disque(9.5,13.5,1),S.disque(20.5,13.5,1)),c:"blanc",o:false},
      {f:S.et(S.anneau(16,22,3,4.2),S.bas(23)),c:"noir",o:false}]}},
    function planete(r){var p=pick(r,[["orange","rouge orangé"],["mauve","violet"],["ocre","marron clair"],["turquoise","bleu"]]),a=pick(r,["jaune pâle","rose","vert d’eau"]);return {nom:"Planète",couches:[
      {f:S.disque(16,16,9.5),c:p[0],ombre:p[1],reflet:true,motif:function(x,y){return y===12||y===19?p[1]:null}},
      {f:S.sauf(S.ellipse(16,17,15,4.5),S.ou(S.ellipse(16,17,11,2.6),S.et(S.disque(16,16,9.5),S.haut(17)))),c:a}]}},
    function soleil(r){return {nom:"Soleil",couches:[
      {f:S.etoile(16,16,15,9,12),c:"orange",o:false},{f:S.disque(16,16,10),c:"jaune",ombre:"ocre",seuil:1.5},
      {f:S.ou(S.arrondi(8,12,7,5,2),S.arrondi(17,12,7,5,2),S.rect(14,13,4,1)),c:"noir",o:false},
      {f:S.ou(S.rect(9,13,2,1),S.rect(18,13,2,1)),c:"blanc",o:false},
      {f:S.et(S.anneau(16,17,4,5.2),S.bas(19)),c:"rouge",o:false},{f:S.ou(S.ellipse(9,19,1.6,1),S.ellipse(23,19,1.6,1)),c:"rose",o:false}]}},
    function donut(r){var g=pick(r,[["rose","rose fuchsia"],["marron","marron"],["mauve","violet"],["blanc","gris clair"]]);return {nom:"Donut",couches:[
      {f:S.anneau(16,16,4.5,13),c:"ocre",ombre:"marron clair"},
      {f:S.ou(S.anneau(16,15,5,11),S.et(S.anneau(16,15,5,12),function(x,y){return Math.sin(x*1.1)>0})),c:g[0],o:false,
        motif:function(x,y){var k=(x*7+y*13)%19;return k===0?"jaune":k===5?"bleu ciel":k===11?"vert clair":null}}]}},
    function cactus(r){var p=pick(r,[["orange","rouge orangé"],["bleu","bleu foncé"],["rose fuchsia","prune"]]);return {nom:"Cactus",couches:[
      {f:S.ou(S.arrondi(12,4,8,22,4),S.arrondi(5,10,5,10,2.5),S.rect(6,17,8,3),S.arrondi(22,7,5,10,2.5),S.rect(18,14,8,3)),c:"vert",ombre:"vert foncé",seuil:1.4,
        motif:function(x,y){return (x+y*3)%7===0?"vert clair":null}},
      {f:S.disque(16,4,2.2),c:"rose"},
      {f:S.poly([[8,24],[24,24],[22,31],[10,31]]),c:p[0],ombre:p[1]}]}},
    function etoile(r){return {nom:"Étoile",couches:[
      {f:S.etoile(16,17,15,6.5,5),c:"jaune",ombre:"orange",seuil:1.2,reflet:true},
      {f:S.ou(S.rect(12,15,2,3),S.rect(18,15,2,3)),c:"noir",o:false},{f:S.et(S.anneau(16,19,2,3.2),S.bas(20)),c:"noir",o:false},
      {f:S.ou(S.ellipse(10,20,1.5,1),S.ellipse(22,20,1.5,1)),c:"rose",o:false}]}},
    function coeur(r){var c=pick(r,[["rouge","bordeaux"],["rose","rose fuchsia"],["violet","prune"]]);return {nom:"Cœur",couches:[
      {f:S.coeur(16,15,12),c:c[0],ombre:c[1],reflet:true},
      {f:S.ou(S.disque(12,15,1.4),S.disque(20,15,1.4)),c:"noir",o:false},{f:S.et(S.anneau(16,17,2,3.2),S.bas(18)),c:"noir",o:false}]}},
    function tortue(r){var c=pick(r,[["vert","vert foncé"],["ocre","marron"],["turquoise","bleu"]]);return {nom:"Tortue",couches:[
      {f:S.ou(S.disque(27,18,3.6),S.rect(7,21,4,5),S.rect(20,21,4,5),S.poly([[3,20],[7,18],[7,21]])),c:"vert clair",ombre:"vert"},
      {f:S.ou(S.disque(28,17,.9)),c:"noir",o:false},
      {f:S.et(S.ellipse(15,21,11,11),S.haut(22)),c:c[0],ombre:c[1],reflet:true,
        motif:function(x,y){return ((x+(y%4<2?0:2))%4===0||y%4===0)&&y<21?c[1]:null}}]}},
    function baleine(r){var c=pick(r,[["bleu","bleu foncé"],["turquoise","bleu"],["mauve","violet"]]);return {nom:"Baleine",couches:[
      {f:S.ou(S.rect(9,4,1,5),S.rect(7,5,1,2),S.rect(11,5,1,2)),c:"bleu ciel",o:false},
      {f:S.ou(S.ellipse(14,20,12,8),S.poly([[23,19],[30,11],[31,17],[26,22]])),c:c[0],ombre:c[1],seuil:1.4,reflet:true},
      {f:S.et(S.ellipse(14,22,10,5),S.bas(22)),c:"bleu ciel",o:false},{f:S.disque(8,18,1.1),c:"noir",o:false}]}},
    function abeille(r){return {nom:"Abeille",couches:[
      {f:S.ou(S.ellipse(11,9,5,6),S.ellipse(21,9,5,6)),c:"bleu ciel",ombre:"blanc"},
      {f:S.poly([[27,18],[31,18],[27,20]]),c:"noir"},
      {f:S.ellipse(16,19,11,8),c:"jaune",ombre:"ocre",reflet:true,motif:function(x){return x===13||x===14||x===19||x===20?"noir":null}},
      {f:S.disque(6,18,1.2),c:"noir",o:false},{f:S.ellipse(6,22,1.5,1),c:"rose",o:false}]}},
    function couronne(r){var g=pick(r,[["rouge","bleu"],["vert","rose fuchsia"],["bleu ciel","rouge"]]);return {nom:"Couronne",couches:[
      {f:S.poly([[4,25],[4,9],[10,17],[16,6],[22,17],[28,9],[28,25]]),c:"jaune",ombre:"ocre",reflet:true},
      {f:S.rect(4,22,25,4),c:"ocre"},{f:S.disque(16,19,2.4),c:g[0]},{f:S.ou(S.disque(9,20,1.8),S.disque(23,20,1.8)),c:g[1]},
      {f:S.ou(S.disque(4.5,8,1.8),S.disque(16,5,1.8),S.disque(27.5,8,1.8)),c:"blanc"}]}},
    function potion(r){var l=pick(r,[["rose fuchsia","prune"],["vert clair","vert"],["bleu ciel","bleu"],["orange","rouge orangé"]]);return {nom:"Potion",couches:[
      {f:S.rect(12,2,8,3),c:"marron clair",ombre:"marron"},{f:S.rect(13,5,6,6),c:"bleu ciel",o:true},
      {f:S.disque(16,20,10),c:"bleu ciel",reflet:true},
      {f:S.et(S.disque(16,20,10),S.bas(18)),c:l[0],ombre:l[1],o:false,motif:function(x,y){return (x===13&&y===22)||(x===19&&y===25)||(x===16&&y===20)?"blanc":null}}]}}
  ];

  // ---------- construction des modèles ----------
  function compter(g){var c={};g.forEach(function(x){c[x]=(c[x]||0)+1});return c}
  // couleurs principales d'un sujet (les 2 plus étendues, hors contour) : le décor ne doit pas les reprendre
  var cacheP={};
  function principales(couches){var cle=couches.map(function(k){return k.c+"/"+(k.ombre||"")}).join("|");if(cacheP[cle])return cacheP[cle];var c=compter(rendre(function(){return "__"},[{couches:couches}]));
    var res=Object.keys(c).filter(function(k){return k!=="__"&&k!=="noir"}).sort(function(a,b){return c[b]-c[a]}).slice(0,2);return cacheP[cle]=res}
  var cache=null;
  function construire(){
    var r=graine(20261214),parN={};for(var n=8;n<=16;n++)parN[n]=[];
    var dejaVu={},total={};
    function plein(){for(var n=8;n<=16;n++)if(parN[n].length<10)return false;return true}
    function essayer(sujets,W,nom,riche){
      var d=riche?DECORS[11+Math.floor(r()*(DECORS.length-11))]:DECORS[Math.floor(r()*DECORS.length)],dc=d.choix[Math.floor(r()*d.choix.length)];
      var interdit=[];sujets.forEach(function(sj){interdit=interdit.concat(principales(sj.couches))});
      if(d.cs(dc).some(function(c){return interdit.indexOf(c)>=0}))return;
      var g=rendre(d.f(dc),sujets.map(function(sj,i){return {couches:sj.couches,dx:sj.dx}}),W),cpt=compter(g),couls=Object.keys(cpt);
      if(couls.some(function(c){return cpt[c]<3}))return;              // une couleur doit couvrir au moins 3 cases
      var n=couls.length;if(n<8||n>16)return;
      var l=parN[n];if(l.length>=10)return;
      var cle=g.join(",");if(dejaVu[cle])return;dejaVu[cle]=1;
      // variété : au plus 2 fois le même sujet par nombre de couleurs
      var parts=nom.split(" et ");
      if(l.some(function(m){return parts.some(function(p){return m.sujet.toLowerCase().indexOf(p.toLowerCase())>=0})}))return;
      if(parts.some(function(p){return (total[p.toLowerCase()]||0)>=9}))return;
      parts.forEach(function(p){total[p.toLowerCase()]=(total[p.toLowerCase()]||0)+1});
      l.push({nom:nom+" · "+d.nom,sujet:nom,W:W,H:T,cases:g});
    }
    for(var essai=0;essai<20000&&!plein();essai++){var sj=SUJETS[Math.floor(r()*SUJETS.length)](r);sj.dx=0;essayer([sj],T,sj.nom)}
    // duos (deux sujets côte à côte, grille plus large) : surtout pour 14 à 16 couleurs
    for(var e2=0;e2<20000&&!plein();e2++){
      var a=SUJETS[Math.floor(r()*SUJETS.length)](r),b=SUJETS[Math.floor(r()*SUJETS.length)](r);
      if(a.nom===b.nom)continue;a.dx=-1;b.dx=23;essayer([a,b],54,a.nom+" et "+b.nom.toLowerCase(),e2%2===0);
    }
    return parN;
  }
  window.PIXEL_MODELES={liste:function(n){if(!cache)cache=construire();return cache[n]||[]},taille:T};
})();
