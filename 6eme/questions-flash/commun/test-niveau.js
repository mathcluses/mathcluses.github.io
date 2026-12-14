// ============================================================================
//  GRANDS TESTS DE NIVEAU (par exemple « Calcul numérique 5e »)
//  À charger après flash.js. Une page de test appelle :
//    FLASH.testNiveau({
//      niveau: "5e", titre: "Test calcul numérique", image: "…",
//      chapitres: [ { dossier: "../5qf-fractions" },                     // tout le chapitre
//                   { dossier: "../../../6eme/questions-flash/6qf-fractions", parties: ["Fraction d’une quantité"] } ],
//      nbTest: 40, titres: [ … ] })
//  La page va lire les questions DANS LES CHAPITRES EUX-MÊMES (leur index.html) : un chapitre amélioré
//  améliore aussi le test, sans rien recopier. Chaque chapitre devient une partie (pour s'entraîner) et le
//  grand test pioche dans tous, chapitre par chapitre à tour de rôle (chaque chapitre a sa part du test).
//  Les questions à manipuler (tracés…) sont laissées de côté (sansWidget: false pour les garder).
//  Ne marche qu'en ligne ou avec un petit serveur local (pas en double-cliquant sur le fichier).
// ============================================================================
(function(){
  var charges={};
  function chargerScript(url){
    if(charges[url])return charges[url];
    if([].some.call(document.scripts,function(s){return s.src===url}))return (charges[url]=Promise.resolve());
    return (charges[url]=new Promise(function(ok,ko){
      var s=document.createElement("script");s.src=url;s.onload=ok;s.onerror=function(){ko(new Error("script introuvable : "+url))};
      document.head.appendChild(s);
    }));
  }
  // lit un chapitre : ses scripts (dans l'ordre), puis son script de questions, en mode « collecte »
  function lireChapitre(dossier){
    var page=new URL(dossier.replace(/\/?$/,"/")+"index.html",location.href).href;
    return fetch(page,{cache:"no-cache"}).then(function(r){if(!r.ok)throw new Error("chapitre introuvable : "+dossier);return r.text()}).then(function(html){
      var doc=new DOMParser().parseFromString(html,"text/html");
      var scripts=[].slice.call(doc.querySelectorAll("script"));
      var chaine=Promise.resolve();
      scripts.forEach(function(s){
        var src=s.getAttribute("src");
        if(src)chaine=chaine.then(function(){return chargerScript(new URL(src,page).href)});
      });
      return chaine.then(function(){
        window.FLASH_COLLECTE=[];
        scripts.forEach(function(s){if(!s.getAttribute("src")&&/FLASH\.chapitre\(/.test(s.textContent))(0,eval)(s.textContent)});
        var def=window.FLASH_COLLECTE[0];delete window.FLASH_COLLECTE;
        if(!def)throw new Error("pas de questions dans "+dossier);
        def.lien=page;return def;
      });
    });
  }
  function testNiveau(o){
    var zone=document.getElementById("flash");
    zone.innerHTML='<p class="card">Chargement des questions des chapitres…</p>';
    Promise.all(o.chapitres.map(function(c){return lireChapitre(c.dossier).then(function(d){return {c:c,d:d}})})).then(function(l){
      var sections=[{test:true,nom:o.nomTest||"Le grand test",groupe:o.groupeTest||"Le grand test"}];
      l.forEach(function(x){
        var types=[];
        (x.d.sections||[{types:x.d.types||[]}]).forEach(function(s){
          if(s.test||!s.types)return;
          if(x.c.parties&&x.c.parties.indexOf(s.nom)<0)return;
          s.types.forEach(function(t){
            if(t.horsTest||types.indexOf(t)>=0)return;
            if(o.sansWidget!==false&&t.widget)return;
            // on essaie la question une fois : une question à manipuler (sans étapes) est écartée
            try{var q=t.gen(FLASH.outils);if(o.sansWidget!==false&&q.widget&&!q.liste)return}catch(e){return}
            t.section=x.c.nom||x.d.titre;types.push(t);
          });
        });
        if(types.length)sections.push({nom:x.c.nom||x.d.titre,groupe:o.groupeChapitres||"S’entraîner chapitre par chapitre",image:x.c.image||x.d.image,types:types});
      });
      // grand test équilibré : chaque chapitre a la même part ; dans un chapitre, les types tournent
      var parts=sections.slice(1);
      var tourne={
        nom:"tous",gen:function(h){
          var s=parts[tourne.i++%parts.length],t=h.choix(s.types);
          var q=t.gen(h);q.section=s.nom;return q;
        },i:0
      };
      FLASH.chapitre({niveau:o.niveau,titre:o.titre,image:o.image,nbQuestions:o.nbQuestions||12,nbTest:o.nbTest||40,
        titres:o.titres,testAuto:false,liens:o.liens,
        sections:[{nom:sections[0].nom,groupe:sections[0].groupe,commeTest:true,nb:o.nbTest||40,image:o.imageTest||o.image,types:[tourne]}].concat(parts)});
    }).catch(function(e){
      zone.innerHTML='<p class="card">Impossible de charger le test : '+String(e.message||e)+'.</p>';
    });
  }
  FLASH.testNiveau=testNiveau;
  FLASH.lireChapitre=lireChapitre;   // aussi pour l'outil pixel art
})();
