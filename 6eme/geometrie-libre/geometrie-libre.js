// ============================================================================
//  GÉOMÉTRIE LIBRE : une grande feuille et les instruments du site
//  Les instruments (règle, équerre, compas, rapporteur, points, loupe, zoom, Annuler/Refaire) sont ceux
//  de l'atelier des questions flash : ../questions-flash/commun/geo.js (GEO.tache avec libre:true).
//  Cette page ajoute par-dessus : main levée, gomme, nommer, coder (angle droit, longueurs égales),
//  couleur et épaisseur, type de feuille et format, sauvegarde locale, image PNG, impression A4 à l'échelle.
//  La figure est en centimètres (1 unité = 1 cm), comme dans l'atelier.
// ============================================================================
(function(){
  var V=GEO.V,el=GEO.el,NS="http://www.w3.org/2000/svg";
  var $=function(i){return document.getElementById(i)};
  var CLE="geolibre|figure",CLE_R="geolibre|reglages",CLE_AIDE="geolibre|aide";
  // formats : la feuille tient dans une page A4 (marges de 1 cm) à l'échelle 1 unité = 1 cm
  var FORMATS={portrait:{w:18,h:25,zm:7},paysage:{w:26,h:17,zm:9}};
  var COULEURS=[["#1f2937","Crayon"],["#dc2626","Rouge"],["#2563eb","Bleu"],["#16a34a","Vert"],["#ea580c","Orange"],["#9333ea","Violet"]];
  var EPAISSEURS=[[.03,"Fin"],[.05,"Moyen"],[.09,"Épais"]];
  var CODES=[["droit","∟","Angle droit"],["1","/","Longueurs égales (un trait)"],["2","//","Longueurs égales (deux traits)"],["3","///","Longueurs égales (trois traits)"],["o","○","Longueurs égales (rond)"]];
  var LETTRES="ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  var etroit=function(){return innerWidth<700};

  // ----- réglages (couleur, épaisseur, codage) et figure (format, feuille, tracés) -----
  var R={couleur:COULEURS[0][0],ep:.05,code:"droit"};
  try{var r0=JSON.parse(localStorage.getItem(CLE_R)||"null");if(r0){if(r0.couleur)R.couleur=r0.couleur;if(r0.ep)R.ep=+r0.ep;if(r0.code)R.code=r0.code}}catch(_){}
  function sauverReglages(){try{localStorage.setItem(CLE_R,JSON.stringify(R))}catch(_){}}
  function figureVide(){return {format:innerWidth>innerHeight&&innerWidth>=700?"paysage":"portrait",feuille:"carreaux",etat:etatVide()}}
  function etatVide(){return {traits:[],arcs:[],points:[],libres:[],codages:[]}}
  var fig=lire()||figureVide();

  // les traits de l'atelier sont des tableaux [p, q] (avec .couleur, .ep, .nom) : on les écrit en objets
  function versJSON(){
    var e=fig.etat;
    return {v:1,format:fig.format,feuille:fig.feuille,
      traits:e.traits.map(function(t){return {a:t[0],b:t[1],couleur:t.couleur,ep:t.ep,nom:t.nom}}),
      arcs:e.arcs,points:e.points,libres:e.libres,codages:e.codages};
  }
  function pt(p){return Array.isArray(p)&&p.length===2&&isFinite(p[0])&&isFinite(p[1])}
  function depuisJSON(o){
    if(!o||o.v!==1||!FORMATS[o.format])return null;
    var e=etatVide();
    (o.traits||[]).forEach(function(t){if(!pt(t.a)||!pt(t.b))return;var x=[t.a,t.b];if(t.couleur)x.couleur=t.couleur;if(t.ep)x.ep=t.ep;if(t.nom)x.nom=t.nom;e.traits.push(x)});
    (o.arcs||[]).forEach(function(a){if(pt(a.c)&&isFinite(a.r)&&isFinite(a.a0)&&isFinite(a.bal))e.arcs.push(a)});
    (o.points||[]).forEach(function(p){if(pt(p.p))e.points.push({p:p.p,nom:String(p.nom||"")})});
    (o.libres||[]).forEach(function(l){if(l&&Array.isArray(l.pts)&&l.pts.every(pt))e.libres.push(l)});
    (o.codages||[]).forEach(function(c){if(c&&c.type)e.codages.push(c)});
    return {format:o.format,feuille:["carreaux","points","blanche"].indexOf(o.feuille)>=0?o.feuille:"carreaux",etat:e};
  }
  function lire(){try{return depuisJSON(JSON.parse(localStorage.getItem(CLE)||"null"))}catch(_){return null}}
  var minuteurSauve=null;
  function sauverBientot(){clearTimeout(minuteurSauve);minuteurSauve=setTimeout(sauver,300)}
  function sauver(){
    clearTimeout(minuteurSauve);
    try{localStorage.setItem(CLE,JSON.stringify(versJSON()));$("sauve").textContent="✓ gardée";}catch(_){$("sauve").textContent="⚠ non gardée"}
    construireImpression();
  }
  addEventListener("pagehide",sauver);
  function vide(){var e=fig.etat;return !(e.traits.length||e.arcs.length||e.points.length||e.libres.length||e.codages.length)}

  // ----- nom automatique des points : A, B, C… (le premier libre), puis A’, B’… -----
  function nomSuivant(etat){
    var pris={};etat.points.forEach(function(p){pris[p.nom]=1});
    for(var k=0;k<4;k++)for(var i=0;i<LETTRES.length;i++){var n=LETTRES[i]+["","’","’’","’’’"][k];if(!pris[n])return n}
    return "";
  }

  // ===== L'ATELIER (geo.js) =====
  var zone=$("zone"),api=null,barre=null,ligneCode=null,ligneStyle=null,bStyle=null,gPts=null,mode=null,boutonsModes={};
  function construire(vue){
    var F=FORMATS[fig.format];fig.etat.libres=fig.etat.libres||[];fig.etat.codages=fig.etat.codages||[];
    mode=null;
    GEO.tache({libre:true,largeur:F.w,hauteur:F.h,zoomMax:F.zm,outils:["regle","equerre","compas","rapporteur","point"],
      etat:fig.etat,compas:{ecart:3},nomPoint:nomSuivant,
      nouveau:function(k,item){if((k==="traits"||k==="arcs")&&!item.couleur){item.couleur=R.couleur;item.ep=R.ep}},
      dessiner:dessinerPlus,change:sauverBientot})(zone);
    api=zone.geo.api;barre=zone.querySelector(".gb-barre");
    zone.className="gl-zone gl-papier gl-"+fig.feuille;
    // Annuler / Refaire en haut de l'écran (toujours visibles)
    var an=$("annul");an.innerHTML="";
    [].slice.call(barre.querySelectorAll(".gb-b")).forEach(function(b){if(/Annuler|Refaire/.test(b.title))an.appendChild(b)});
    // le papier pointé (un point par carreau)
    gPts=el("g",{class:"gl-pts"});var gr=api.scene.querySelector(".gb-grille");api.scene.insertBefore(gPts,gr?gr.parentNode.nextSibling:null);
    for(var x=1;x<F.w;x++)for(var y=1;y<F.h;y++)el("circle",{cx:x,cy:y,r:.04},gPts);
    // icônes des instruments
    [].forEach.call(barre.querySelectorAll(".gb-b"),function(b){
      var ic={"Règle":"📏","Équerre":"📐","Rapporteur":"◠","Compas":"⟟"}[b.textContent];if(ic)b.innerHTML='<span class="gl-ic">'+ic+'</span>'+b.textContent});
    // les outils de la page
    boutonsModes={};
    outil("main","✎","Main levée","Dessiner à main levée");
    outil("gomme","⌫","Gomme","Effacer en touchant ou en frottant");
    outil("nommer","Aa","Nommer","Nommer un point ou un trait");
    outil("coder","∟","Coder","Coder un angle droit ou des longueurs égales");
    bStyle=document.createElement("button");bStyle.type="button";bStyle.className="gb-b gl-bstyle";bStyle.title="Couleur et épaisseur des traits";
    bStyle.addEventListener("click",function(e){e.stopPropagation();ligneStyle.classList.toggle("hide");bStyle.classList.toggle("actif",!ligneStyle.classList.contains("hide"))});
    barre.appendChild(bStyle);
    var bTout=document.createElement("button");bTout.type="button";bTout.className="gb-b gl-btout";bTout.innerHTML="🗑 <span>Effacer tout</span>";bTout.title="Effacer toute la figure";
    bTout.addEventListener("click",function(e){e.stopPropagation();effacerTout()});barre.appendChild(bTout);
    // sous-barres : types de codage, couleurs et épaisseurs
    ligneCode=sousBarre(CODES.map(function(c){return {html:c[1],titre:c[2],actif:function(){return R.code===c[0]},fn:function(){R.code=c[0];sauverReglages();aideMode()}}}));
    ligneStyle=sousBarre(COULEURS.map(function(c){return {html:'<i style="background:'+c[0]+'"></i>',titre:c[1],cls:"gl-coul",actif:function(){return R.couleur===c[0]},fn:function(){R.couleur=c[0];sauverReglages()}}})
      .concat(EPAISSEURS.map(function(x){return {html:'<i style="height:'+Math.max(2,Math.round(x[0]*60))+'px"></i>'+x[1],titre:"Trait "+x[1].toLowerCase(),cls:"gl-ep",actif:function(){return R.ep===x[0]},fn:function(){R.ep=x[0];sauverReglages()}}})));
    majStyle();
    // une barre d'aide propre à nos outils (en bas de la figure)
    var cadre=zone.querySelector(".gb-cadre");
    msg=document.createElement("div");msg.className="gl-msg hide";cadre.appendChild(msg);
    // quand on prend le point ou le compas de l'atelier, nos outils se rangent
    barre.addEventListener("click",function(e){var b=e.target.closest(".gb-b");if(b&&!b.dataset.mode&&/point|compas/i.test(b.title))choisirMode(null)},true);
    api.redessiner();brancher();ajuster();
    if(vue)api.regarder(vue[0],vue[1],F.w/vue[2]);else vueDepart();
    construireImpression();majMenu();
  }
  var msg=null;
  function outil(nom,ic,txt,titre){
    var b=document.createElement("button");b.type="button";b.className="gb-b gl-outil";b.dataset.mode=nom;b.title=titre;
    b.innerHTML='<span class="gl-ic">'+ic+'</span>'+txt;
    b.addEventListener("click",function(e){e.stopPropagation();choisirMode(mode===nom?null:nom)});
    barre.appendChild(b);boutonsModes[nom]=b;
  }
  function sousBarre(l){
    var d=document.createElement("div");d.className="gl-sous hide";
    l.forEach(function(o){var b=document.createElement("button");b.type="button";b.className="gb-b "+(o.cls||"");b.innerHTML=o.html;b.title=o.titre;b.setAttribute("aria-label",o.titre);
      b.addEventListener("click",function(e){e.stopPropagation();o.fn();majSous(d,l);majStyle()});d.appendChild(b)});
    majSous(d,l);barre.parentNode.insertBefore(d,barre.nextSibling);return d;
  }
  function majSous(d,l){[].forEach.call(d.children,function(b,i){b.classList.toggle("actif",l[i].actif())})}
  function majStyle(){if(bStyle)bStyle.innerHTML='<i class="gl-pastille" style="background:'+R.couleur+'"></i>Couleur'}

  // un seul outil à la fois : les nôtres, le point ou le compas de l'atelier
  function choisirMode(m){
    if(m){[].forEach.call(barre.querySelectorAll(".gb-b.actif"),function(b){if(/Placer un point|compas/.test(b.title)&&!b.dataset.mode)b.click()})}
    mode=m;
    Object.keys(boutonsModes).forEach(function(k){boutonsModes[k].classList.toggle("actif",k===m)});
    ligneCode.classList.toggle("hide",m!=="coder");
    zone.classList.toggle("gl-mode-main",m==="main");zone.classList.toggle("gl-mode-gomme",m==="gomme");
    aideMode();
  }
  function aideMode(t){
    var txt=t||{main:"✎ Dessine à main levée avec le doigt.",gomme:"⌫ Touche ou frotte ce que tu veux effacer.",
      nommer:"Aa Touche un point (ou un trait) pour lui donner un nom.",
      coder:R.code==="droit"?"∟ Touche dans l’angle droit, tout près du sommet.":"Touche le segment à coder ("+CODES.filter(function(c){return c[0]===R.code})[0][1]+")."}[mode]||"";
    if(!msg)return;msg.innerHTML=txt;msg.classList.toggle("hide",!txt);
  }
  function dire(t){aideMode(t);clearTimeout(dire.m);dire.m=setTimeout(function(){aideMode()},2600)}

  // ----- dessin de ce que l'atelier ne connaît pas : noms des traits, main levée, codages -----
  function f(x){return (+x).toFixed(3)}
  function dessinerPlus(g,etat){
    etat.traits.forEach(function(t){
      if(!t.couleur){t.couleur=R.couleur;t.ep=R.ep}
      if(t.nom){var u=V.unit(V.sub(t[1],t[0])),n=[u[1],-u[0]];if(n[1]>0)n=V.mul(n,-1);var m=V.add(V.add(t[0],V.mul(V.sub(t[1],t[0]),.85)),V.mul(n,.45));
        texte(g,m,t.nom,t.couleur)}
    });
    etat.arcs.forEach(function(a){
      if(!a.couleur){a.couleur=R.couleur;a.ep=R.ep}
      if(a.nom){var b=Math.abs(a.bal)>=359.5?-60:a.a0+a.bal/2,m=V.add(a.c,V.mul(V.rot([1,0],b),a.r+.45));texte(g,m,a.nom,a.couleur)}
    });
    (etat.libres||[]).forEach(function(l){
      var d="M"+l.pts.map(function(p){return f(p[0])+" "+f(p[1])}).join(" L");if(l.pts.length===1)d+=" L"+f(l.pts[0][0]+.001)+" "+f(l.pts[0][1]);
      var e=el("path",{d:d,class:"gl-libre"},g);e.style.stroke=l.couleur;e.style.strokeWidth=l.ep;
    });
    (etat.codages||[]).forEach(function(c){
      var e;
      if(c.type==="droit"){var s=.38,a=V.add(c.p,V.mul(c.u,s)),b=V.add(a,V.mul(c.v,s)),d=V.add(c.p,V.mul(c.v,s));
        e=el("path",{d:"M"+f(a[0])+" "+f(a[1])+" L"+f(b[0])+" "+f(b[1])+" L"+f(d[0])+" "+f(d[1]),class:"gl-code"},g)}
      else{
        var M=V.mul(V.add(c.a,c.b),.5),u=V.unit(V.sub(c.b,c.a)),nn=[-u[1],u[0]];
        if(c.type==="o"){e=el("circle",{cx:f(M[0]),cy:f(M[1]),r:.11,class:"gl-code"},g)}
        else{var k=+c.type,w=V.unit(V.add(nn,V.mul(u,.45))),dd="";
          for(var i=0;i<k;i++){var o=V.add(M,V.mul(u,(i-(k-1)/2)*.13)),p=V.add(o,V.mul(w,.2)),q=V.sub(o,V.mul(w,.2));dd+="M"+f(p[0])+" "+f(p[1])+" L"+f(q[0])+" "+f(q[1])+" "}
          e=el("path",{d:dd,class:"gl-code"},g)}
      }
      if(c.couleur)e.style.stroke=c.couleur;
    });
  }
  function texte(g,p,t,c){var e=el("text",{x:f(p[0]),y:f(p[1]),class:"gb-nom gl-nomtrait"},g);e.textContent=t;if(c)e.style.fill=c}

  // ----- nos gestes (au-dessus de l'atelier) -----
  var monGeste=null;
  addEventListener("pointerdown",function(e){if(monGeste&&e.pointerId!==monGeste.id)monGeste.annuler()},true);   // un 2e doigt : zoom
  function suivre(e,bouge,fin,annuler){
    var id=e.pointerId;
    function mv(ev){if(ev.pointerId!==id)return;ev.preventDefault();bouge(pos(ev),ev)}
    function stop(){removeEventListener("pointermove",mv);removeEventListener("pointerup",up);removeEventListener("pointercancel",up);monGeste=null}
    function up(ev){if(ev.pointerId!==id)return;stop();if(fin)fin()}
    addEventListener("pointermove",mv,{passive:false});addEventListener("pointerup",up);addEventListener("pointercancel",up);
    monGeste={id:id,annuler:function(){stop();if(annuler)annuler()}};
  }
  function pos(e){var s=api.svg,p=s.createSVGPoint();p.x=e.clientX;p.y=e.clientY;var r=p.matrixTransform(s.getScreenCTM().inverse());return [r.x,r.y]}
  function pxParCm(){var m=api.svg.getScreenCTM();return m&&m.a>0?m.a:30}
  function tol(px){return (px||(matchMedia("(pointer:coarse)").matches?18:10))/pxParCm()}
  function distSeg(p,a,b){var d=V.sub(b,a),l=V.dot(d,d);if(l<1e-12)return V.dist(p,a);var t=Math.max(0,Math.min(1,V.dot(V.sub(p,a),d)/l));return V.dist(p,V.add(a,V.mul(d,t)))}
  function surArc(p,a){if(Math.abs(a.bal)>=359)return true;var x=(V.ang(V.sub(p,a.c))-a.a0)%360;if(x<0)x+=360;return a.bal>=0?x<=a.bal+3:(360-x)<=-a.bal+3||x<3}

  // l'objet le plus proche du doigt (pour la gomme et pour nommer)
  function objetSous(p,t,sortes){
    var e=fig.etat,best=null,dm=t;
    function voir(k,item,d){if(d<dm){dm=d;best={k:k,item:item}}}
    sortes=sortes||["points","codages","libres","traits","arcs"];
    if(sortes.indexOf("points")>=0)e.points.forEach(function(q){var d=V.dist(p,q.p);if(d<t*.6)voir("points",q,d-t)});
    if(sortes.indexOf("codages")>=0)e.codages.forEach(function(c){var m=c.type==="droit"?V.add(c.p,V.mul(V.add(c.u,c.v),.19)):V.mul(V.add(c.a,c.b),.5);var d=V.dist(p,m);if(d<t*.8)voir("codages",c,d-t*.5)});
    if(sortes.indexOf("libres")>=0)e.libres.forEach(function(l){var d=l.pts.length===1?V.dist(p,l.pts[0]):1e9;for(var i=1;i<l.pts.length;i++)d=Math.min(d,distSeg(p,l.pts[i-1],l.pts[i]));voir("libres",l,d)});
    if(sortes.indexOf("traits")>=0)e.traits.forEach(function(s){voir("traits",s,distSeg(p,s[0],s[1]))});
    if(sortes.indexOf("arcs")>=0)e.arcs.forEach(function(a){if(surArc(p,a))voir("arcs",a,Math.abs(V.dist(p,a.c)-a.r))});
    return best;
  }

  function brancher(){
    var svg=api.svg;
    svg.addEventListener("pointerdown",function(e){
      if(!mode||e.target.closest(".gi"))return;                       // les instruments restent utilisables
      if(e.pointerType!=="mouse"&&!e.isPrimary)return;
      if(e.button>0)return;
      e.preventDefault();e.stopPropagation();
      var p=pos(e);
      if(mode==="main"){
        var l={pts:[p],couleur:R.couleur,ep:R.ep};fig.etat.libres.push(l);api.redessiner();
        suivre(e,function(q){var der=l.pts[l.pts.length-1];if(V.dist(q,der)>Math.max(.03,1.5/pxParCm())){l.pts.push(q);api.redessiner()}},
          function(){var i=fig.etat.libres.indexOf(l);if(i>=0){fig.etat.libres.splice(i,1);fig.etat.libres.push(l);api.noter("libres",l)}l.pts=simplifier(l.pts);api.redessiner()},
          function(){var i=fig.etat.libres.indexOf(l);if(i>=0)fig.etat.libres.splice(i,1);api.redessiner()});
      }else if(mode==="gomme"){
        var gommer=function(q){var o=objetSous(q,tol());if(o)api.effacer(o.k,o.item,q)};
        gommer(p);suivre(e,gommer);
      }else if(mode==="nommer"){nommer(p)}
      else if(mode==="coder"){coder(p)}
    },true);
    // bouger la feuille quand on a zoomé : glisser sur un endroit où l'atelier n'a rien à faire
    var cadre=zone.querySelector(".gb-cadre");
    cadre.addEventListener("pointerdown",function(e){
      if(e.target!==svg&&!svg.contains(e.target))return;
      var v=api.vue();if(v[2]>=api.W-1e-6||e.button>0)return;
      var x0=e.clientX,y0=e.clientY,v0=v.slice(),k=v0[2]/svg.getBoundingClientRect().width;svg.classList.add("gl-glisse");
      suivre(e,function(q,ev){api.regarder(v0[0]-(ev.clientX-x0)*k,v0[1]-(ev.clientY-y0)*k,api.W/v0[2])},
        function(){svg.classList.remove("gl-glisse")},function(){svg.classList.remove("gl-glisse")});
    });
    // molette : zoom autour de la souris
    svg.addEventListener("wheel",function(e){
      e.preventDefault();var v=api.vue(),z=api.W/v[2],R2=svg.getBoundingClientRect();
      var nz=Math.max(1,Math.min(FORMATS[fig.format].zm,z*Math.exp(-e.deltaY*(e.deltaMode?.05:.0015))));
      var fx=(e.clientX-R2.left)/R2.width,fy=(e.clientY-R2.top)/R2.height,F=[v[0]+fx*v[2],v[1]+fy*v[3]],w=api.W/nz,h=api.H/nz;
      api.regarder(F[0]-fx*w,F[1]-fy*h,nz);
    },{passive:false});
  }
  // un trait à main levée : on garde moins de points (sans changer la forme)
  function simplifier(l){
    if(l.length<3)return l;var r=[l[0]];
    for(var i=1;i<l.length-1;i++){var a=r[r.length-1];if(distSeg(l[i],a,l[i+1])>.012||V.dist(a,l[i])>.6)r.push(l[i])}
    r.push(l[l.length-1]);return r.map(function(p){return [Math.round(p[0]*1000)/1000,Math.round(p[1]*1000)/1000]});
  }
  function nommer(p){
    var o=objetSous(p,tol(24),["points","traits","arcs"]);
    if(!o){dire("Touche un point, un trait ou un cercle.");return}
    var avant=o.k==="points"?o.item.nom:o.item.nom||"";
    var q=o.k==="points"?"Nom du point :":o.k==="traits"?"Nom de la droite ou du segment (par exemple (d)) :":"Nom du cercle (par exemple 𝒞) :";
    var n=prompt(q,avant||(o.k==="traits"?"(d)":o.k==="arcs"?"𝒞":""));
    if(n===null)return;n=n.trim().slice(0,12);
    o.item.nom=n;api.redessiner();
  }
  function coder(p){
    var e=fig.etat,t=tol(26);
    if(R.code==="droit"){
      // les deux traits qui se croisent le plus près du doigt
      var best=null;
      for(var i=0;i<e.traits.length;i++)for(var j=i+1;j<e.traits.length;j++){
        var a=e.traits[i],b=e.traits[j],I=inter(a,b);if(!I)continue;
        if(distSeg(I,a[0],a[1])>.4||distSeg(I,b[0],b[1])>.4)continue;
        // (plusieurs traits peuvent partir du même sommet : on préfère deux traits perpendiculaires)
        var d=V.dist(I,p),sc=d+(Math.abs(V.ecartAngle(V.sub(a[1],a[0]),V.sub(b[1],b[0]))-90)>6?10:0);
        if(d<1.3&&(!best||sc<best.sc))best={d:d,sc:sc,I:I,a:a,b:b};
      }
      if(!best){dire("Touche tout près du sommet de l’angle droit (là où deux traits se croisent).");return}
      var u=V.unit(V.sub(best.a[1],best.a[0])),v=V.unit(V.sub(best.b[1],best.b[0]));
      var ec=V.ecartAngle(u,v);if(Math.abs(ec-90)>6){dire("Ces deux traits ne sont pas perpendiculaires (ils font un angle de "+Math.round(ec)+"°) : pas de codage.");return}
      var w=V.sub(p,best.I);if(V.dot(w,u)<0)u=V.mul(u,-1);if(V.dot(w,v)<0)v=V.mul(v,-1);
      // une extrémité au sommet : le codage va forcément vers l'intérieur du trait
      [[best.a,"u"],[best.b,"v"]].forEach(function(x){var s=x[0],dir=x[1]==="u"?u:v;
        var loin=V.dist(s[0],best.I)>V.dist(s[1],best.I)?s[0]:s[1];if(Math.min(V.dist(s[0],best.I),V.dist(s[1],best.I))<.3){var d2=V.unit(V.sub(loin,best.I));if(x[1]==="u")u=d2;else v=d2}});
      ajouterCode({type:"droit",p:best.I,u:u,v:v,couleur:R.couleur});
    }else{
      var tr=null,dm=t;e.traits.forEach(function(s){var d=distSeg(p,s[0],s[1]);if(d<dm){dm=d;tr=s}});
      if(!tr){dire("Touche le segment à coder.");return}
      // le morceau du trait entre deux points (ou croisements) qui entoure le doigt
      var A=tr[0],u2=V.unit(V.sub(tr[1],A)),L=V.dist(A,tr[1]),ks=[0,L];
      e.points.forEach(function(q){if(distSeg(q.p,tr[0],tr[1])<.05)ks.push(V.dot(V.sub(q.p,A),u2))});
      e.traits.forEach(function(s){if(s===tr)return;var I=inter(tr,s);if(I&&distSeg(I,tr[0],tr[1])<.02&&distSeg(I,s[0],s[1])<.02)ks.push(V.dot(V.sub(I,A),u2))});
      ks.sort(function(x,y){return x-y});var k=V.dot(V.sub(p,A),u2),k0=0,k1=L;
      for(var m=0;m<ks.length-1;m++)if(ks[m+1]-ks[m]>.2&&k>=ks[m]-.05&&k<=ks[m+1]+.05){k0=ks[m];k1=ks[m+1];break}
      ajouterCode({type:R.code,a:V.add(A,V.mul(u2,k0)),b:V.add(A,V.mul(u2,k1)),couleur:R.couleur});
    }
  }
  function ajouterCode(c){fig.etat.codages.push(c);api.noter("codages",c);api.redessiner()}
  function inter(a,b){
    var r=V.sub(a[1],a[0]),s=V.sub(b[1],b[0]),d=r[0]*s[1]-r[1]*s[0];if(Math.abs(d)<1e-9)return null;
    var t=((b[0][0]-a[0][0])*s[1]-(b[0][1]-a[0][1])*s[0])/d;return V.add(a[0],V.mul(r,t));
  }

  // ----- taille de la feuille à l'écran (elle garde ses proportions) et vue de départ -----
  function ajuster(){
    if(!api)return;var cadre=zone.querySelector(".gb-cadre"),F=FORMATS[fig.format];
    var w=cadre.clientWidth,h=cadre.clientHeight;if(!w||!h)return;
    var L=Math.min(w,h*F.w/F.h);api.svg.style.width=Math.floor(L)+"px";api.svg.style.height=Math.floor(L*F.h/F.w)+"px";
    var v=api.vue();api.regarder(v[0],v[1],F.w/v[2]);
  }
  addEventListener("resize",function(){clearTimeout(ajuster.m);ajuster.m=setTimeout(ajuster,60)});
  function vueDepart(){
    // sur un petit écran, on commence zoomé (environ 1 cm = 40 px) en haut à gauche
    var F=FORMATS[fig.format],px=api.svg.getBoundingClientRect().width/F.w,z=Math.max(1,Math.min(F.zm,40/px));
    api.regarder(0,0,z<1.15?1:z);
  }

  // ----- effacer tout (on peut revenir en arrière juste après), nouvelle figure -----
  function effacerTout(){
    if(vide())return;var avant=JSON.stringify(versJSON()),v=api.vue().slice();
    fig={format:fig.format,feuille:fig.feuille,etat:etatVide()};construire(v);sauver();
    toast("Figure effacée.",["↶ Annuler",function(){fig=depuisJSON(JSON.parse(avant));construire(v);sauver()}]);
  }
  function nouvelle(){
    if(!vide()&&!confirm("Commencer une nouvelle figure ? (celle-ci sera effacée)"))return;
    fig=figureVide();construire();sauver();fermerMenu();
  }
  var mToast=null;
  function toast(t,action){
    var d=$("toast");d.innerHTML="";d.appendChild(document.createTextNode(t));
    if(action){var b=document.createElement("button");b.type="button";b.className="gb-b";b.textContent=action[0];
      b.addEventListener("click",function(){d.classList.add("hide");action[1]()});d.appendChild(b)}
    d.classList.remove("hide");clearTimeout(mToast);mToast=setTimeout(function(){d.classList.add("hide")},action?7000:2500);
  }

  // ===== MENU =====
  var menu=$("menu"),bMenu=$("bMenu");
  function fermerMenu(){menu.classList.add("hide");bMenu.setAttribute("aria-expanded","false")}
  bMenu.addEventListener("click",function(e){e.stopPropagation();var o=menu.classList.toggle("hide");bMenu.setAttribute("aria-expanded",String(!o))});
  document.addEventListener("pointerdown",function(e){if(!menu.contains(e.target)&&e.target!==bMenu&&!bMenu.contains(e.target))fermerMenu()});
  function majMenu(){
    [].forEach.call(menu.querySelectorAll("[data-feuille]"),function(b){b.classList.toggle("actif",b.dataset.feuille===fig.feuille)});
    [].forEach.call(menu.querySelectorAll("[data-format]"),function(b){b.classList.toggle("actif",b.dataset.format===fig.format)});
    var bp=menu.querySelector('[data-action="plein"]');if(bp)bp.classList.toggle("hide",!document.fullscreenEnabled);
  }
  menu.addEventListener("click",function(e){
    var b=e.target.closest("button");if(!b)return;
    if(b.dataset.feuille){fig.feuille=b.dataset.feuille;zone.className="gl-zone gl-papier gl-"+fig.feuille+(mode==="main"?" gl-mode-main":"")+(mode==="gomme"?" gl-mode-gomme":"");sauver();majMenu();return}
    if(b.dataset.format){if(b.dataset.format!==fig.format){fig.format=b.dataset.format;construire();sauver()}return}
    var a=b.dataset.action;fermerMenu();
    if(a==="nouvelle")nouvelle();
    else if(a==="png")png();
    else if(a==="imprimer")imprimer();
    else if(a==="aide")ouvrirAide();
    else if(a==="plein"){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(function(){})}
  });
  document.addEventListener("fullscreenchange",function(){setTimeout(ajuster,100)});
  // clavier : Ctrl+Z, Ctrl+Y (ou Ctrl+Maj+Z), Échap
  addEventListener("keydown",function(e){
    if(e.target.closest&&e.target.closest("input,textarea"))return;
    var k=e.key.toLowerCase(),an=$("annul").querySelectorAll(".gb-b");
    if((e.ctrlKey||e.metaKey)&&k==="z"&&!e.shiftKey){e.preventDefault();an[0].click()}
    else if((e.ctrlKey||e.metaKey)&&(k==="y"||(k==="z"&&e.shiftKey))){e.preventDefault();an[1].click()}
    else if(k==="escape"){fermerMenu();fermerAide();choisirMode(null)}
  });

  // ===== AIDE (ouverte d'office la première fois) =====
  var aide=$("aide");
  function ouvrirAide(){aide.classList.remove("hide")}
  function fermerAide(){aide.classList.add("hide")}
  aide.addEventListener("click",function(e){if(e.target===aide||e.target.closest("[data-fermer]"))fermerAide()});
  if(window.TUTO)[["perpendiculaire","Perpendiculaire"],["parallele","Parallèle"],["triangle-compas","Triangle (compas)"],["triangle-rectangle","Triangle rectangle"],
    ["cercle","Cercle"],["rectangle","Rectangle"],["losange-cotes","Losange"],["symetrique","Symétrique d’un point"],["compas","Le compas"]].forEach(function(t){
    if(!TUTO.existe(t[0]))return;var b=document.createElement("button");b.type="button";b.className="gb-b gb-tuto";b.textContent="▶ "+t[1];
    b.addEventListener("click",function(){fermerAide();TUTO.ouvrir(t[0])});$("tutos").appendChild(b)});

  // ===== IMPRESSION ET IMAGE : la figure seule, à l'échelle =====
  var imp=$("impression");
  function construireImpression(){
    if(!api)return;var F=FORMATS[fig.format];
    imp.innerHTML='<div class="gl-imp-tete"><span>Nom : ………………………………</span><span>Date : ………………</span></div>';
    var s=el("svg",{xmlns:NS,width:F.w+"cm",height:F.h+"cm",viewBox:"0 0 "+F.w+" "+F.h,class:"gl-imp-svg"});
    el("rect",{x:0,y:0,width:F.w,height:F.h,class:"gl-imp-fond"},s);
    var g=el("g",{},s);
    if(fig.feuille==="carreaux"){for(var x=1;x<F.w;x++)el("line",{x1:x,y1:0,x2:x,y2:F.h,class:"gl-imp-grille"},g);for(var y=1;y<F.h;y++)el("line",{x1:0,y1:y,x2:F.w,y2:y,class:"gl-imp-grille"},g)}
    if(fig.feuille==="points"){for(var i=1;i<F.w;i++)for(var j=1;j<F.h;j++)el("circle",{cx:i,cy:j,r:.035,class:"gl-imp-pt"},g)}
    s.appendChild(api.gEleve.cloneNode(true));
    el("rect",{x:0,y:0,width:F.w,height:F.h,class:"gl-imp-cadre"},s);
    imp.appendChild(s);
    $("gl-page").textContent="@page{size:A4 "+(fig.format==="paysage"?"landscape":"portrait")+";margin:1cm}";
  }
  function imprimer(){sauver();setTimeout(function(){window.print()},50)}
  addEventListener("beforeprint",function(){if(api)construireImpression()});
  // image PNG : la feuille imprimée, avec les styles recopiés dans le SVG (60 pixels par cm)
  var STYLES=["fill","fill-opacity","stroke","stroke-width","stroke-opacity","stroke-dasharray","stroke-linecap","stroke-linejoin","font-size","font-family","font-weight","text-anchor","paint-order","opacity","display"];
  function svgAutonome(){
    construireImpression();var s=imp.querySelector("svg"),c=s.cloneNode(true),a=s.querySelectorAll("*"),b=c.querySelectorAll("*");
    for(var i=0;i<a.length;i++){var cs=getComputedStyle(a[i]),st="";STYLES.forEach(function(k){var v=cs.getPropertyValue(k);if(v)st+=k+":"+v+";"});b[i].setAttribute("style",st);b[i].removeAttribute("class")}
    return c;
  }
  function png(){
    var F=FORMATS[fig.format],K=60,c=svgAutonome();c.setAttribute("width",F.w*K);c.setAttribute("height",F.h*K);
    var txt=new XMLSerializer().serializeToString(c),img=new Image();
    img.onload=function(){
      var cv=document.createElement("canvas");cv.width=F.w*K;cv.height=F.h*K;var x=cv.getContext("2d");
      x.fillStyle="#fff";x.fillRect(0,0,cv.width,cv.height);x.drawImage(img,0,0,cv.width,cv.height);
      cv.toBlob(function(bl){
        var u=URL.createObjectURL(bl),l=document.createElement("a");l.href=u;l.download="figure-geometrie-"+new Date().toISOString().slice(0,10)+".png";
        document.body.appendChild(l);l.click();setTimeout(function(){URL.revokeObjectURL(u);l.remove()},1500);toast("Image enregistrée (dossier Téléchargements).");
      },"image/png");
    };
    img.onerror=function(){toast("Impossible de fabriquer l’image sur cet appareil.")};
    img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(txt);
  }
  window.GEOLIBRE={png:png,svg:svgAutonome,figure:function(){return versJSON()}};   // (pour les vérifications automatiques)

  // ===== C'EST PARTI =====
  construire();
  try{if(!localStorage.getItem(CLE_AIDE)){localStorage.setItem(CLE_AIDE,"1");ouvrirAide()}}catch(_){}
})();
