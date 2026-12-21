// ============================================================================
//  GRAPHIQUES DES QUESTIONS FLASH (tous niveaux) : repère, courbes, diagrammes, échelle de probabilité, roue
//  À charger après flash.js : <script src="…/6eme/questions-flash/commun/graphiques.js"></script>
//
//  GRAPHE.repere(o) → objet G pour dessiner dans un repère, puis G.svg() donne le texte SVG.
//    o : { xmin, xmax, ymin, ymax,          bornes du repère (en valeurs)
//          pasX, pasY,                      pas du quadrillage
//          etX, etY,                        pas des nombres écrits sur les axes (par défaut : pasX, pasY)
//          larg, haut,                      taille de la zone du quadrillage, en pixels (par défaut 290 × 190)
//          titreX, titreY,                  nom des axes (« Durée (h) », « Distance (km) »…), facultatif
//          suffixeX, suffixeY }             texte après chaque nombre écrit (« h », « ° »…), facultatif
//    G.ligne([[x,y],…], couleur, pointille)    ligne brisée (une « courbe » passe par ses points)
//    G.point([x,y], nom, couleur)              point marqué d'une croix, avec son nom
//    G.X(x), G.Y(y)                            coordonnées en pixels (pour ajouter du SVG à la main : G.ajout += …)
//  GRAPHE.echelle([[valeur, nom], …])     segment de 0 à 1 (0, ¼, ½, ¾, 1 marqués), lettres au-dessus
//  GRAPHE.roue(["jaune","bleu",…])        roue partagée en secteurs égaux, de ces couleurs, avec une flèche
//  GRAPHE.camembert([[valeur, nom], …])   diagramme circulaire (secteurs proportionnels aux valeurs)
//  GRAPHE.barres(noms, valeurs, pas)      diagramme en barres (axe gradué de pas en pas)
// ============================================================================
(function(){
  function f(x){return (Math.round(x*10)/10).toString()}
  function nb(x){return FLASH.outils.nb(Math.round(x*1e6)/1e6)}
  var GRILLE="#2c3760",AXE="#e8ecff",JAUNE="#ffd166";

  function repere(o){
    var L=o.larg||290,Hh=o.haut||190,etX=o.etX||o.pasX,etY=o.etY||o.pasY;
    var ml=o.margeG||(o.ymin<0?30:36),mt=o.titreY?24:12,mr=14,mb=24+(o.titreX?18:0);
    function X(x){return ml+(x-o.xmin)/(o.xmax-o.xmin)*L}
    function Y(y){return mt+(o.ymax-y)/(o.ymax-o.ymin)*Hh}
    var G={X:X,Y:Y,ajout:"",courbes:"",points:""};
    var ax=o.ymin<=0&&o.ymax>=0?0:o.ymin,ay=o.xmin<=0&&o.xmax>=0?0:o.xmin;   // position des axes
    var pres=function(v,p){return Math.abs(v/p-Math.round(v/p))<1e-9};
    G.ligne=function(pts,couleur,pointille){
      G.courbes+='<polyline points="'+pts.map(function(p){return f(X(p[0]))+","+f(Y(p[1]))}).join(" ")+'" fill="none" stroke="'+(couleur||JAUNE)+'" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"'+(pointille?' stroke-dasharray="5 4"':'')+'/>';
      return G;
    };
    G.point=function(p,nom,couleur){
      var x=X(p[0]),y=Y(p[1]),c=couleur||"#f472b6";
      G.points+='<path d="M'+f(x-5)+' '+f(y-5)+' L'+f(x+5)+' '+f(y+5)+' M'+f(x-5)+' '+f(y+5)+' L'+f(x+5)+' '+f(y-5)+'" stroke="'+c+'" stroke-width="2.5"/>';
      if(nom)G.points+='<text x="'+f(x+6)+'" y="'+f(y-6)+'" font-weight="700" fill="'+c+'">'+nom+'</text>';
      return G;
    };
    G.svg=function(){
      var W=ml+L+mr,HT=mt+Hh+mb,s='<svg class="fig" viewBox="0 0 '+W+' '+HT+'" width="'+W+'" role="img" aria-label="graphique">';
      var x,y;
      for(x=o.xmin;x<=o.xmax+1e-9;x+=o.pasX)s+='<line x1="'+f(X(x))+'" y1="'+f(Y(o.ymin))+'" x2="'+f(X(x))+'" y2="'+f(Y(o.ymax))+'" stroke="'+GRILLE+'"/>';
      for(y=o.ymin;y<=o.ymax+1e-9;y+=o.pasY)s+='<line x1="'+f(X(o.xmin))+'" y1="'+f(Y(y))+'" x2="'+f(X(o.xmax))+'" y2="'+f(Y(y))+'" stroke="'+GRILLE+'"/>';
      s+='<line x1="'+f(X(o.xmin))+'" y1="'+f(Y(ax))+'" x2="'+f(X(o.xmax)+8)+'" y2="'+f(Y(ax))+'" stroke="'+AXE+'" stroke-width="1.5"/>'+
         '<path d="M'+f(X(o.xmax)+8)+' '+f(Y(ax))+' l-7 -4 M'+f(X(o.xmax)+8)+' '+f(Y(ax))+' l-7 4" stroke="'+AXE+'" stroke-width="1.5" fill="none"/>';
      s+='<line x1="'+f(X(ay))+'" y1="'+f(Y(o.ymin))+'" x2="'+f(X(ay))+'" y2="'+f(Y(o.ymax)-8)+'" stroke="'+AXE+'" stroke-width="1.5"/>'+
         '<path d="M'+f(X(ay))+' '+f(Y(o.ymax)-8)+' l-4 7 M'+f(X(ay))+' '+f(Y(o.ymax)-8)+' l4 7" stroke="'+AXE+'" stroke-width="1.5" fill="none"/>';
      var origine=ax===0&&ay===0;
      for(x=o.xmin;x<=o.xmax+1e-9;x+=o.pasX)if(pres(x,etX)&&!(origine&&Math.abs(x)<1e-9))
        s+='<text x="'+f(X(x))+'" y="'+f(Y(ax)+16)+'" text-anchor="middle" font-size="12">'+nb(x)+(o.suffixeX||"")+'</text>';
      for(y=o.ymin;y<=o.ymax+1e-9;y+=o.pasY)if(pres(y,etY)&&!(origine&&Math.abs(y)<1e-9))
        s+='<text x="'+f(X(ay)-5)+'" y="'+f(Y(y)+4)+'" text-anchor="end" font-size="12">'+nb(y)+(o.suffixeY||"")+'</text>';
      if(origine)s+='<text x="'+f(X(0)-5)+'" y="'+f(Y(0)+15)+'" text-anchor="end" font-size="12">0</text>';
      if(o.titreY)s+='<text x="'+f(X(ay)+8)+'" y="'+(mt-9)+'" font-size="12" fill="#c7d2fe">'+o.titreY+'</text>';
      if(o.titreX)s+='<text x="'+f(X(o.xmax))+'" y="'+(HT-4)+'" text-anchor="end" font-size="12" fill="#c7d2fe">'+o.titreX+'</text>';
      return s+G.courbes+G.points+G.ajout+'</svg>';
    };
    return G;
  }

  // segment des probabilités, de 0 à 1 ; lettres : [[valeur, "A"], …]
  function echelle(lettres){
    var x0=20,L=280,y=46,s='<svg class="fig" viewBox="0 0 320 82" width="320" role="img" aria-label="échelle des probabilités de 0 à 1">';
    s+='<line x1="'+x0+'" y1="'+y+'" x2="'+(x0+L)+'" y2="'+y+'" stroke="'+AXE+'" stroke-width="2"/>';
    [[0,"0"],[.25,""],[.5,"½"],[.75,""],[1,"1"]].forEach(function(t){
      var x=x0+t[0]*L;s+='<line x1="'+x+'" y1="'+(y-6)+'" x2="'+x+'" y2="'+(y+6)+'" stroke="'+AXE+'" stroke-width="2"/>';
      if(t[1])s+='<text x="'+x+'" y="'+(y+24)+'" text-anchor="middle" font-size="15">'+t[1]+'</text>';
    });
    s+='<text x="'+x0+'" y="'+(y+38)+'" text-anchor="start" font-size="10" fill="#c7d2fe">impossible</text><text x="'+(x0+L)+'" y="'+(y+38)+'" text-anchor="end" font-size="10" fill="#c7d2fe">certain</text>';
    lettres.forEach(function(l){var x=x0+l[0]*L;s+='<circle cx="'+x+'" cy="'+y+'" r="5" fill="#f472b6"/><text x="'+x+'" y="'+(y-14)+'" text-anchor="middle" font-weight="700" fill="#f472b6">'+l[1]+'</text>'});
    return s+'</svg>';
  }

  var TEINTES={jaune:"#facc15",bleu:"#60a5fa",rouge:"#f87171",vert:"#4ade80",violet:"#a78bfa",orange:"#fb923c"};
  function secteur(cx,cy,r,a1,a2,fill){
    var p=function(a){return f(cx+r*Math.cos(a))+" "+f(cy+r*Math.sin(a))},grand=a2-a1>Math.PI?1:0;
    if(a2-a1>=2*Math.PI-1e-9)return '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+fill+'" stroke="#0b1020" stroke-width="1.5"/>';
    return '<path d="M'+cx+' '+cy+' L'+p(a1)+' A'+r+' '+r+' 0 '+grand+' 1 '+p(a2)+' Z" fill="'+fill+'" stroke="#0b1020" stroke-width="1.5"/>';
  }
  // roue : un secteur par couleur (secteurs égaux), avec l'initiale de la couleur dans chaque secteur
  function roue(couleurs){
    var n=couleurs.length,cx=80,cy=84,r=72,s='<svg class="fig" viewBox="0 0 160 166" width="160" role="img" aria-label="roue de '+n+' secteurs égaux">';
    couleurs.forEach(function(c,i){
      var a1=-Math.PI/2+2*Math.PI*i/n,a2=a1+2*Math.PI/n,m=(a1+a2)/2;
      s+=secteur(cx,cy,r,a1,a2,TEINTES[c]||c)+'<text x="'+f(cx+r*.68*Math.cos(m))+'" y="'+f(cy+r*.68*Math.sin(m)+5)+'" text-anchor="middle" font-size="14" font-weight="700" fill="#0b1020">'+c.charAt(0).toUpperCase()+'</text>';
    });
    return s+'<circle cx="'+cx+'" cy="'+cy+'" r="5" fill="#e8ecff"/><path d="M'+(cx-8)+' 4 L'+cx+' 20 L'+(cx+8)+' 4 Z" fill="#e8ecff"/></svg>';
  }
  // diagramme circulaire : parts [[valeur, nom], …] ; les noms sont écrits dans les secteurs
  function camembert(parts){
    var tot=parts.reduce(function(a,p){return a+p[0]},0),cx=110,cy=100,r=90,a=-Math.PI/2,cl=["#818cf8","#f472b6","#34d399","#fbbf24","#60a5fa","#fb923c"];
    var s='<svg class="fig" viewBox="0 0 220 200" width="220" role="img" aria-label="diagramme circulaire">',txt="";
    parts.forEach(function(p,i){
      var a2=a+p[0]/tot*2*Math.PI,m=(a+a2)/2;s+=secteur(cx,cy,r,a,a2,cl[i%cl.length]);
      var k=p[0]/tot<.15?.72:.58;
      txt+='<text x="'+f(cx+r*k*Math.cos(m))+'" y="'+f(cy+r*k*Math.sin(m)+5)+'" text-anchor="middle" font-size="'+(p[0]/tot<.15?12:14)+'" font-weight="700" fill="#0b1020">'+p[1]+'</text>';
      a=a2;
    });
    return s+txt+'</svg>';
  }
  // diagramme en barres : axe vertical gradué de pas en pas
  function barres(noms,valeurs,pas){
    var m=Math.max.apply(null,valeurs),haut=Math.ceil(m/pas)*pas,w=Math.min(52,Math.floor(260/noms.length));
    var G=repere({xmin:0,xmax:noms.length,ymin:0,ymax:haut,pasX:1,pasY:pas,etX:1e6,etY:haut/pas>8?2*pas:pas,larg:w*noms.length,haut:170,margeG:38});   // etX énorme : pas de nombres sur l'axe horizontal
    var s=G.svg(),b="";
    valeurs.forEach(function(v,i){
      var x1=G.X(i+.2),x2=G.X(i+.8),y=G.Y(v);
      b+='<rect x="'+f(x1)+'" y="'+f(y)+'" width="'+f(x2-x1)+'" height="'+f(G.Y(0)-y)+'" fill="#8f7bff"/><text x="'+f((x1+x2)/2)+'" y="'+f(G.Y(0)+16)+'" text-anchor="middle" font-size="12">'+noms[i]+'</text>';
    });
    return s.replace("</svg>",b+"</svg>");
  }
  window.GRAPHE={repere:repere,echelle:echelle,roue:roue,camembert:camembert,barres:barres,TEINTES:TEINTES};
})();
