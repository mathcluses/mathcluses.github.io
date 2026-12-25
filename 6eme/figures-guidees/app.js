// ============================================================================
//  FIGURES GUIDÉES : LA PAGE (galerie, consignes, correction animée, à l'écran, impression)
//  Les figures et le moteur sont dans figures.js ; l'atelier de géométrie dans ../questions-flash/commun/geo.js.
// ============================================================================
(function(){
  var $=function(i){return document.getElementById(i)};
  var FIGS=FG.figures,NOMS_INSTR=FG.INSTRUMENTS;
  function h(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
  function etoiles(n){return "★★★".slice(0,n)+'<span class="fg-off">'+"★★★".slice(n)+"</span>"}
  function instruments(f){return f.instruments.map(function(i){return NOMS_INSTR[i]}).join(", ")}
  function sansBalises(s){return s.replace(/<[^>]+>/g,"")}
  function etapesTrace(f){return f.etapes.map(function(e,i){return i}).filter(function(i){return f.etapes[i].objets.some(function(o){return o.k!=="col"})})}
  function estCol(f,i){return f.etapes[i].objets.every(function(o){return o.k==="col"})}

  // ---------- galerie ----------
  var filtre={niveau:"tous",instr:{regle:true,equerre:true,compas:true,rapporteur:true}};
  function galerie(){
    var z=$("galerie");z.innerHTML="";var n=0;
    FIGS.forEach(function(f){
      var ok=(filtre.niveau==="tous"||f.niveau===filtre.niveau)&&f.instruments.every(function(i){return filtre.instr[i]});
      if(!ok)return;n++;
      var a=h("a","fg-carte");a.href="#"+f.id;a.dataset.id=f.id;
      a.innerHTML='<div class="fg-vignette">'+FG.svg(f,{aides:"cache"})+'</div><div class="fg-carte-txt"><b>'+f.titre+'</b>'+
        '<span class="fg-meta"><span class="fg-niv">'+f.niveau+'</span><span class="fg-etoiles" title="difficulté">'+etoiles(f.etoiles)+'</span><span>⏱ '+f.duree+'</span></span>'+
        '<span class="fg-instr">'+instruments(f)+" · "+f.etapes.length+' étapes</span><span class="fg-resume">'+f.resume+"</span></div>";
      z.appendChild(a);
    });
    $("galerie-vide").classList.toggle("hide",n>0);
  }
  function filtres(){
    var zn=$("filtre-niveau");
    ["tous","6e","5e","4e","3e"].forEach(function(nv){var b=h("button","fg-puce"+(nv===filtre.niveau?" actif":""),nv==="tous"?"Tous les niveaux":nv);b.type="button";
      b.addEventListener("click",function(){filtre.niveau=nv;[].forEach.call(zn.children,function(x){x.classList.toggle("actif",x===b)});galerie()});zn.appendChild(b)});
    var zi=$("filtre-instr");
    Object.keys(NOMS_INSTR).filter(function(i){return FIGS.some(function(f){return f.instruments.indexOf(i)>=0})}).forEach(function(i){
      var b=h("button","fg-puce actif","✓ "+NOMS_INSTR[i]);b.type="button";b.setAttribute("aria-pressed","true");
      b.addEventListener("click",function(){filtre.instr[i]=!filtre.instr[i];b.classList.toggle("actif",filtre.instr[i]);b.setAttribute("aria-pressed",filtre.instr[i]);
        b.innerHTML=(filtre.instr[i]?"✓ ":"✗ ")+NOMS_INSTR[i];galerie()});zi.appendChild(b)});
  }

  // ---------- une figure ----------
  var cur=null,minuteur=null,ecran=null;
  function ouvrir(id,onglet){
    var f=FIGS.filter(function(x){return x.id===id})[0];if(!f){fermer();return}
    cur={f:f,k:0};clearInterval(minuteur);
    $("vue-galerie").classList.add("hide");$("vue-figure").classList.remove("hide");
    $("fig-titre").textContent=f.titre;
    $("fig-meta").innerHTML='<span class="fg-niv">'+f.niveau+'</span><span class="fg-etoiles">'+etoiles(f.etoiles)+'</span><span>⏱ '+f.duree+'</span><span>🛠 '+instruments(f)+'</span>';
    $("fig-resume").innerHTML=f.resume+(f.notions?' <span class="muted">Notions : '+f.notions+".</span>":"");
    $("fig-apercu").innerHTML=FG.svg(f,{aides:"cache"});
    var ol=$("fig-consignes");ol.innerHTML="";
    f.etapes.forEach(function(e,i){var li=h("li","",FG.texte(f,i));li.title="Voir cette étape dans la correction";
      li.addEventListener("click",function(){onglet_("correction");montrerEtape(i)});ol.appendChild(li)});
    onglet_(onglet||"consignes");montrerEtape(0);majImpression();
    window.scrollTo(0,0);
  }
  function fermer(){cur=null;clearInterval(minuteur);arreterEcran();$("vue-figure").classList.add("hide");$("vue-galerie").classList.remove("hide")}
  function onglet_(nom){
    [].forEach.call(document.querySelectorAll(".fg-onglets button"),function(b){var on=b.dataset.o===nom;b.classList.toggle("actif",on);b.setAttribute("aria-selected",on)});
    [].forEach.call(document.querySelectorAll(".fg-panneau"),function(p){p.classList.toggle("hide",p.id!=="p-"+nom)});
    if(nom!=="correction"){clearInterval(minuteur);majLecture(false)}
    if(nom==="ecran")lancerEcran();else arreterEcran();
    if(nom==="imprimer")majImpression();
  }

  // ---------- correction animée ----------
  function montrerEtape(k){
    var f=cur.f;k=Math.max(0,Math.min(f.etapes.length-1,k));cur.k=k;
    $("corr-svg").innerHTML=FG.svg(f,{jusqua:k,actuelle:k,points:$("corr-noms").checked,aides:"leger",repere:FG.aCoord(f,k),classe:"fg-anime"});
    $("corr-num").textContent="Étape "+(k+1)+" / "+f.etapes.length;
    $("corr-texte").innerHTML=FG.texte(f,k);
    $("corr-prec").disabled=k===0;$("corr-suiv").disabled=k===f.etapes.length-1;
  }
  function majLecture(on){$("corr-lire").textContent=on?"⏸ Pause":"▶ Lecture";$("corr-lire").dataset.on=on?"1":""}
  function lecture(){
    if($("corr-lire").dataset.on){clearInterval(minuteur);majLecture(false);return}
    if(cur.k>=cur.f.etapes.length-1)montrerEtape(0);majLecture(true);
    minuteur=setInterval(function(){if(cur.k>=cur.f.etapes.length-1){clearInterval(minuteur);majLecture(false);return}montrerEtape(cur.k+1)},2600);
  }

  // ---------- faire à l'écran (atelier geo.js) ----------
  // Réglage « propre » : à chaque étape, l'atelier repart de la figure juste des étapes d'avant (déjà tracée) ;
  // sinon l'élève garde ses propres tracés d'une étape à l'autre (un seul atelier pour toute la figure).
  function arreterEcran(){if(ecran){$("ecran-atelier").innerHTML="";ecran=null}}
  function lancerEcran(){if(!cur)return;arreterEcran();ecran={k:0,propre:$("ecran-propre").checked,zone:null,etapeWidget:-1};etapeEcran(0)}
  function outilsDe(f){return ["regle","equerre","compas","rapporteur"].filter(function(i){return f.instruments.indexOf(i)>=0}).concat(["point"])}
  function creerAtelier(k){
    var f=cur.f,pts={},segs=[],cercles=[],placer=[],i;
    if(ecran.propre){
      for(i=0;i<k;i++)f.etapes[i].objets.forEach(function(o){
        FG.pointsDe(o).forEach(function(n){pts[n]=f.P[n]});
        FG.traits(o).forEach(function(t){if(t.t==="S"&&t.a&&t.b)segs.push([t.a,t.b]);if(t.t==="C")cercles.push({c:t.C,r:t.r})});
      });
      f.etapes[k].objets.forEach(function(o){placer=placer.concat(FG.pointsDe(o))});
    }else placer=f.ordre.slice();
    var T={donnees:{points:pts,segments:segs,cercles:cercles},outils:outilsDe(f),placer:placer,verifier:function(){return 0},corrige:{},
      repere:FG.figACoord(f)?{origine:FG.ORIGINE}:null};      // repère : seulement aux étapes qui donnent des coordonnées (voir etapeEcran)
    var box=$("ecran-atelier");box.innerHTML="";var zone=h("div","fg-zone");box.appendChild(zone);
    GEO.tache(T)(zone,function(){});
    ecran.zone=zone;ecran.etapeWidget=k;
    var scene=zone.querySelector(".gb-svg > g");
    var sous=document.createElementNS("http://www.w3.org/2000/svg","g");sous.setAttribute("class","fg-sur-geo");
    if(ecran.propre&&k>0){sous.innerHTML=FG.svg(f,{interieur:true,jusqua:k-1,aides:"leger"});
      [].forEach.call(sous.querySelectorAll("line,circle"),function(x){x.parentNode.removeChild(x)})}   // (segments et cercles : déjà dessinés par l'atelier)
    scene.insertBefore(sous,scene.children[2]);
    var voir=document.createElementNS("http://www.w3.org/2000/svg","g");voir.setAttribute("class","fg-voir");scene.appendChild(voir);ecran.voir=voir;
  }
  function etapeEcran(k){
    var f=cur.f;k=Math.max(0,Math.min(f.etapes.length-1,k));ecran.k=k;clearTimeout(ecran.auto);
    if(ecran.propre||!ecran.zone)creerAtelier(k);
    ecran.zone.geo.repere(FG.aCoord(f,k));
    ecran.voir.innerHTML="";
    $("ecran-num").textContent="Étape "+(k+1)+" / "+f.etapes.length;
    $("ecran-texte").innerHTML=FG.texte(f,k);
    $("ecran-msg").className="fg-msg hide";
    $("ecran-prec").disabled=k===0;$("ecran-suiv").textContent=k===f.etapes.length-1?"✓ Terminer":"Étape suivante →";
    $("ecran-verif").classList.toggle("hide",estCol(f,k));
    $("ecran-voir").textContent=estCol(f,k)?"🎨 Colorier":"👁 Voir l’étape";
  }
  function voirEtape(){
    var f=cur.f,k=ecran.k;
    ecran.voir.innerHTML=FG.svg(f,{interieur:true,seulement:k,points:true,aides:"leger"})+(estCol(f,k)?"":"");
    ecran.voir.classList.toggle("fg-voir-col",estCol(f,k));
  }
  function verifierEcran(){
    var f=cur.f,res=FG.ecart(f,ecran.k,ecran.zone.geo.etat),m=$("ecran-msg");
    var faux=res.filter(function(r){return r.ecart>2}),flou=res.filter(function(r){return r.ecart>1&&r.ecart<=2});
    if(!faux.length&&!flou.length){m.className="fg-msg ok";m.innerHTML="Bravo, l’étape "+(ecran.k+1)+" est juste !"}
    else if(!faux.length){m.className="fg-msg ok";m.innerHTML="C’est juste, mais pas très précis : "+flou.map(function(r){return r.quoi}).join(", ")+"."}
    // juste : on passe tout seul à l'étape suivante 1 seconde après (pas besoin d'appuyer sur « Étape suivante »)
    if(!faux.length){var k0=ecran.k,der=k0===f.etapes.length-1;clearTimeout(ecran.auto);
      if(!der)m.innerHTML+=" <span class=\"fg-auto\">Étape suivante…</span>";
      ecran.auto=setTimeout(function(){if(cur.f===f&&ecran.k===k0)$("ecran-suiv").click()},1000)}
    else{m.className="fg-msg ko";m.innerHTML="Pas encore : "+faux.map(function(r){return r.quoi}).join(", ")+" "+(faux.length>1?"manquent ou sont":"manque ou est")+" mal placé"+(faux.length>1?"s":"")+". Touche « Voir l’étape » si tu es bloqué."}
    return res;
  }

  // ---------- impression ----------
  function reglagesImp(){return {grille:+$("imp-grille").value,depart:$("imp-depart").checked,couleurs:$("imp-couleurs").checked}}
  function ficheEleve(f,r){
    var et=f.etapes.map(function(e,i){return i}).filter(function(i){return r.couleurs||!estCol(f,i)});
    var rep=FG.figACoord(f),cad=FG.svg(f,{jusqua:-1,cm:true,grille:r.grille||0,repere:rep,depart:r.depart?FG.depart(f):"",classe:"fi-svg"});
    return '<section class="fiche fiche-eleve"><div class="fi-tete"><span>Nom : ………………………</span><span>Prénom : ………………………</span><span>Classe : ………</span></div>'+
      '<h1>Figure guidée : '+f.titre+'</h1><p class="fi-info">Niveau '+f.niveau+" · difficulté "+etoiles(f.etoiles)+" · instruments : "+instruments(f).toLowerCase()+(r.couleurs?", crayons de couleur":"")+" · durée : "+f.duree+"</p>"+
      '<p class="fi-repere">Construis la figure dans le cadre ci-dessous, en suivant les étapes dans l’ordre. Le cadre mesure 10 cm sur 7,5 cm.'+(rep?' Le point (x ; y) se place dans le repère tracé : on part de l’origine (le 0, en bas à gauche), on avance de <b>x cm vers la droite</b>, puis on monte de <b>y cm vers le haut</b>.':"")+
      (r.depart?" Les points de l’étape 1 sont déjà placés : vérifie leur position.":"")+" Trace légèrement : tu pourras gommer les traits de construction.</p>"+
      '<ol class="fi-consignes">'+et.map(function(i){return "<li>"+FG.texte(f,i)+"</li>"}).join("")+"</ol>"+
      '<div class="fi-cadre">'+cad+'</div><p class="fi-controle">Contrôle de l’impression (taille réelle, échelle 100 %) : ce trait mesure 5 cm. <svg width="5cm" height="0.3cm" viewBox="0 0 5 .3"><path d="M0 0V.3M5 0V.3M0 .15H5" stroke="#000" stroke-width=".03"/></svg></p></section>';
  }
  function ficheCorrige(f,r){
    var et=f.etapes.map(function(e,i){return i}).filter(function(i){return r.couleurs||!estCol(f,i)});
    return '<section class="fiche fiche-corrige"><h1>Corrigé : '+f.titre+'</h1><p class="fi-info">Figure en taille réelle (à superposer à la feuille de l’élève), puis les étapes une à une (en rouge : ce qu’on trace à cette étape).</p>'+
      '<div class="fi-cadre">'+FG.svg(f,{cm:true,points:true,aides:"leger",couleurs:r.couleurs,grille:r.grille||0,repere:FG.figACoord(f),classe:"fi-svg"})+"</div>"+
      '<div class="fi-etapes">'+et.map(function(i,j){return '<figure>'+FG.svg(f,{jusqua:i,actuelle:i,points:true,aides:"leger",couleurs:r.couleurs,classe:"fi-mini"})+
        "<figcaption><b>"+(j+1)+".</b> "+FG.texte(f,i).replace(/ <i>.*<\/i>$/,"")+"</figcaption></figure>"}).join("")+"</div></section>";
  }
  function preparerImpression(quoi){
    var f=cur.f,r=reglagesImp(),s="";
    if(quoi!=="corrige")s+=ficheEleve(f,r);
    if(quoi!=="eleve")s+=ficheCorrige(f,r);
    $("impression").innerHTML=s;return s;
  }
  function majImpression(){if(cur)$("imp-apercu").innerHTML='<div class="fi-papier">'+ficheEleve(cur.f,reglagesImp())+"</div>"}
  function imprimer(quoi){preparerImpression(quoi);setTimeout(function(){window.print()},50)}

  // ---------- mise en route ----------
  function route(){var id=decodeURIComponent(location.hash.slice(1));if(id)ouvrir(id);else fermer()}
  filtres();galerie();
  $("fig-retour").addEventListener("click",function(){location.hash=""});
  [].forEach.call(document.querySelectorAll(".fg-onglets button"),function(b){b.addEventListener("click",function(){onglet_(b.dataset.o)})});
  $("corr-prec").addEventListener("click",function(){montrerEtape(cur.k-1)});
  $("corr-suiv").addEventListener("click",function(){montrerEtape(cur.k+1)});
  $("corr-debut").addEventListener("click",function(){montrerEtape(0)});
  $("corr-fin").addEventListener("click",function(){montrerEtape(cur.f.etapes.length-1)});
  $("corr-lire").addEventListener("click",lecture);
  $("corr-noms").addEventListener("change",function(){montrerEtape(cur.k)});
  $("ecran-propre").addEventListener("change",lancerEcran);
  $("ecran-prec").addEventListener("click",function(){etapeEcran(ecran.k-1)});
  $("ecran-suiv").addEventListener("click",function(){if(ecran.k===cur.f.etapes.length-1){voirEtape();$("ecran-msg").className="fg-msg ok";$("ecran-msg").innerHTML="Figure terminée ! Compare avec l’aperçu, puis imprime la fiche pour la faire en vrai.";return}etapeEcran(ecran.k+1)});
  $("ecran-voir").addEventListener("click",voirEtape);
  $("ecran-verif").addEventListener("click",verifierEcran);
  ["imp-grille","imp-depart","imp-couleurs"].forEach(function(i){$(i).addEventListener("change",majImpression)});
  $("imp-eleve").addEventListener("click",function(){imprimer("eleve")});
  $("imp-corrige").addEventListener("click",function(){imprimer("corrige")});
  $("imp-tout").addEventListener("click",function(){imprimer("tout")});
  window.addEventListener("hashchange",route);route();
  // (pour les vérifications automatiques)
  window.FGAPP={ouvrir:ouvrir,onglet:onglet_,etape:montrerEtape,etapeEcran:function(k){etapeEcran(k)},voir:voirEtape,verifier:verifierEcran,
    ecran:function(){return ecran},preparerImpression:preparerImpression,cur:function(){return cur}};
})();
