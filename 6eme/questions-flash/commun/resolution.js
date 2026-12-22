// ============================================================================
//  « JE RÉSOUS À MA FAÇON » : RÉSOUDRE UNE ÉQUATION EN CHOISISSANT SES OPÉRATIONS (5e, 4e, 3e)
//  À charger après flash.js, fractions-calcul.js et algebre.js. Donne window.RESOUDRE.
//
//  L'élève voit l'équation a x + b = c x + d, en grand, les deux membres bien séparés. À chaque étape :
//    1. il choisit ce qu'il fait AUX DEUX MEMBRES (gros boutons : ajouter, enlever, multiplier, diviser) ;
//    2. il tape la quantité sur le pavé : un nombre, un terme en x (touche x), un NÉGATIF (touche « (−) négatif ») ;
//    3. l'aperçu écrit l'opération des deux côtés (« 3x + 5 − 5 = 11 − 5 ») ; il touche « Appliquer » ;
//    4. l'opération s'anime des deux côtés, puis l'équation se simplifie et s'ajoute au calcul (⇔).
//  C'est juste quand on arrive à x = valeur (ou valeur = x). Tout chemin correct est accepté ; les opérations
//  interdites (× 0, ÷ 0, × x…) ou inutiles (+ 0, × 1) sont expliquées et ne comptent pas.
//  Au-delà de o.max étapes (8 par défaut ; 4 pour « à ma façon en 4 étapes »), la question est comptée fausse.
//  À la fin, une CORRECTION ANIMÉE déroule le chemin conseillé, étape par étape (pourquoi, opération écrite
//  des deux côtés, simplification), la vérification, et compare avec le chemin de l'élève (◀ ▶, « Revoir »).
//
//  Calcul exact en fractions : un nombre est un couple [numérateur, dénominateur] (dénominateur > 0).
//  Un membre est {x: coefficient de x, c: nombre} ; une équation est {g: membre de gauche, d: membre de droite}.
//
//  Utilisation dans un chapitre :
//    gen: function(h){ return RESOUDRE.question(3, 5, 0, 11) }                 // 3x + 5 = 11
//    gen: function(h){ return RESOUDRE.question(3, 5, 0, 11, {max:4}) }        // en 4 étapes au plus
//  Options (dernier paramètre) :
//    max       : nombre d'étapes permis (8 par défaut). Avec max ≤ 6, des pastilles « étapes restantes ».
//    negatifs  : false → pas de touche « (−) négatif » ni d'idée négative (5e : pas de division par un négatif).
//    consigne  : texte avant l'équation (par défaut « Résous à ta façon »).
//    liste     : étapes de FRAC.question / ALG.etapesEquation : la question s'imprime alors (fiche) et entre
//                dans les grands tests de niveau (commun/test-niveau.js) ; à l'écran, c'est toujours l'outil.
//    guide     : visite guidée (voir LECONS plus bas) ; retenir : phrase montrée à la fin de la leçon.
//  Tutoriel interactif : { nom: "Découvrir l’outil", horsTest: true, tuto: RESOUDRE.tutoOutil, gen: RESOUDRE.decouverte() }
//  (une partie de RESOUDRE.LECONS.length questions : les leçons se suivent dans l'ordre).
// ============================================================================
(function(){
  var H=FLASH.outils;
  var MAX_ETAPES=8, GRAND=999;
  function reduit(){try{return matchMedia("(prefers-reduced-motion:reduce)").matches}catch(e){return false}}

  // ---------- nombres rationnels exacts ----------
  function pgcd(a,b){return H.pgcd(a,b)}
  function Q(n,d){d=d===undefined?1:d;if(d<0){n=-n;d=-d}var g=pgcd(n,d)||1;return [n/g,d/g]}
  function add(a,b){return Q(a[0]*b[1]+b[0]*a[1],a[1]*b[1])}
  function neg(a){return [-a[0],a[1]]}
  function sub(a,b){return add(a,neg(b))}
  function mul(a,b){return Q(a[0]*b[0],a[1]*b[1])}
  function div(a,b){return Q(a[0]*b[1],a[1]*b[0])}
  function nul(a){return a[0]===0}
  function un(a){return a[0]===1&&a[1]===1}
  function moinsUn(a){return a[0]===-1&&a[1]===1}
  function egal(a,b){return a[0]===b[0]&&a[1]===b[1]}
  function abs(a){return [Math.abs(a[0]),a[1]]}
  function cmp(a,b){return a[0]*b[1]-b[0]*a[1]}
  function trop(a){return Math.abs(a[0])>GRAND||a[1]>GRAND}

  // ---------- écriture ----------
  function entier(n){return (n<0?"−":"")+Math.abs(n)}
  // nombre positif ou négatif : 3, −3, 2/3, −2/3
  function nombre(q){
    if(q[1]===1)return entier(q[0]);
    return (q[0]<0?'<span class="nw">−&#8202;':'')+H.frac(Math.abs(q[0]),q[1])+(q[0]<0?'</span>':'');
  }
  function nombreP(q){return q[0]<0?"("+nombre(q)+")":nombre(q)}      // entre parenthèses s'il est négatif
  // terme sans son signe : 5, 3x, x, 2/3 x
  function corps(q,enX){
    var a=abs(q);
    if(!enX)return nombre(a);
    if(un(a))return "x";
    return nombre(a)+"x";
  }
  // un membre : « 3x − 5 », « −x », « 0 »
  function membre(m){
    var t=[];
    if(!nul(m.x))t.push([m.x,true]);
    if(!nul(m.c))t.push([m.c,false]);
    if(!t.length)return "0";
    return t.map(function(u,i){
      var s=u[0][0]<0;
      return i===0?(s?"−":"")+corps(u[0],u[1]):(s?" − ":" + ")+corps(u[0],u[1]);
    }).join("");
  }
  function nbTermes(m){return (nul(m.x)?0:1)+(nul(m.c)?0:1)}
  function equation(e){return membre(e.g)+" = "+membre(e.d)}
  function texte(s){return String(s).replace(/<span class="frac"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g,"$1/$2").replace(/<[^>]*>/g,"").replace(/&#8202;/g,"")}
  function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}

  // ---------- opérations ----------
  // op = {o:"+"|"−"|"×"|"÷", q:{x,c}} pour + et − ; {o, k:[n,d]} pour × et ÷
  function appliquerM(m,op){
    if(op.o==="+")return {x:add(m.x,op.q.x),c:add(m.c,op.q.c)};
    if(op.o==="−")return {x:sub(m.x,op.q.x),c:sub(m.c,op.q.c)};
    if(op.o==="×")return {x:mul(m.x,op.k),c:mul(m.c,op.k)};
    return {x:div(m.x,op.k),c:div(m.c,op.k)};
  }
  function appliquer(e,op){return {g:appliquerM(e.g,op),d:appliquerM(e.d,op)}}
  function quantite(op){   // ce qu'on ajoute, soustrait, etc., écrit sans signe d'opération : 5, 2x, (−3), (−2x)
    if(op.o==="+"||op.o==="−"){var enX=!nul(op.q.x),v=enX?op.q.x:op.q.c;return (v[0]<0?"("+(enX?"−"+corps(v,true):nombre(v))+")":corps(v,enX))}
    return nombreP(op.k);
  }
  function quantiteNue(op){   // sans parenthèses : 5, −3, −2x
    if(op.o==="+"||op.o==="−"){var enX=!nul(op.q.x),v=enX?op.q.x:op.q.c;return (v[0]<0?"−":"")+corps(v,enX)}
    return nombre(op.k);
  }
  function etiquette(op){return op.o+"&#8202;"+quantite(op)}
  // « on enlève 5 des deux côtés », « on divise les deux côtés par −3 »
  function phrase(op){
    if(op.o==="+")return "on ajoute "+quantiteNue(op)+" des deux côtés";
    if(op.o==="−")return "on enlève "+quantiteNue(op)+" des deux côtés";
    return (op.o==="×"?"on multiplie":"on divise")+" les deux côtés par "+quantiteNue(op);
  }
  // le membre avec l'opération écrite, avant simplification : « 3x + 5 − 5 », « (3x + 5) × 2 », fraction pour ÷
  function brut(m,op){
    var s=membre(m),o='<span class="rs-op">';
    if(op.o==="+"||op.o==="−")return s+' '+o+op.o+'&#8202;'+quantite(op)+'</span>';
    var p=nbTermes(m)>1?"("+s+")":s;
    if(op.o==="×")return p+' '+o+'×&#8202;'+quantite(op)+'</span>';
    return H.frac(s,o+nombre(op.k)+'</span>');
  }
  function resolue(e){
    if(un(e.g.x)&&nul(e.g.c)&&nul(e.d.x))return e.d.c;
    if(un(e.d.x)&&nul(e.d.c)&&nul(e.g.x))return e.g.c;
    return null;
  }
  function cle(e){return [e.g.x,e.g.c,e.d.x,e.d.c].map(function(q){return q.join("/")}).join(";")}

  // opérations « naturelles » proposées : enlever un terme, diviser par un coefficient, multiplier par −1 ou un dénominateur
  function idees(e,o,sansNeg){
    var l=[],vus={};
    function mettre(op){
      if(sansNeg&&((op.k&&op.k[0]<0)||(op.q&&(op.q.x[0]<0||op.q.c[0]<0))))return;
      var k=op.o+(op.q?op.q.x+"|"+op.q.c:op.k);if(!vus[k]){vus[k]=1;l.push(op)}
    }
    var termes=[];
    [e.g,e.d].forEach(function(m){if(!nul(m.c))termes.push({x:[0,1],c:m.c});if(!nul(m.x))termes.push({x:m.x,c:[0,1]})});
    if(!o||o==="+"||o==="−")termes.forEach(function(t){
      var v=nul(t.x)?t.c:t.x,pos={x:abs(t.x),c:abs(t.c)};
      if(!o)mettre({o:v[0]>0?"−":"+",q:pos});     // pour enlever ce terme
      else mettre({o:o,q:pos});
    });
    if(!o||o==="÷")[e.g.x,e.d.x].forEach(function(a){if(!nul(a)&&!un(a))mettre({o:"÷",k:a})});
    if(!o||o==="×"){
      [e.g.x,e.g.c,e.d.x,e.d.c].forEach(function(q){if(q[1]>1)mettre({o:"×",k:[q[1],1]})});
      if(e.g.x[0]<0||e.d.x[0]<0||o)mettre({o:"×",k:[-1,1]});
    }
    return l;
  }
  // chemin le plus court (recherche en largeur parmi les idées)
  function plusCourt(e0){
    var file=[{e:e0,ch:[]}],vus={},p=0;vus[cle(e0)]=1;
    while(p<file.length&&p<20000){
      var n=file[p++];
      if(resolue(n.e))return n.ch;
      if(n.ch.length>=6)continue;
      idees(n.e).forEach(function(op){
        var e=appliquer(n.e,op),k=cle(e);
        if(vus[k]||[e.g.x,e.g.c,e.d.x,e.d.c].some(trop))return;
        if(nul(e.g.x)&&nul(e.d.x))return;
        vus[k]=1;file.push({e:e,ch:n.ch.concat([op])});
      });
    }
    return null;
  }
  // le chemin « du cahier » : les x d'un côté (on enlève le plus petit), puis les nombres de l'autre, puis ÷
  function classique(e0){
    var e=e0,ch=[];
    for(var n=0;n<6&&!resolue(e);n++){
      var op;
      if(!nul(e.g.x)&&!nul(e.d.x)){
        var t=cmp(e.g.x,e.d.x)<0?e.g.x:e.d.x;
        op={o:t[0]>0?"−":"+",q:{x:abs(t),c:[0,1]}};
      }else{
        var m=nul(e.g.x)?e.d:e.g;
        if(nul(m.x))return null;
        if(!nul(m.c))op={o:m.c[0]>0?"−":"+",q:{x:[0,1],c:abs(m.c)}};
        else if(moinsUn(m.x))op={o:"×",k:[-1,1]};
        else op={o:"÷",k:m.x};
      }
      ch.push(op);e=appliquer(e,op);
    }
    return resolue(e)?ch:null;
  }
  // chemin conseillé : celui du cahier, sauf s'il existe plus court
  function conseil(e0){
    var a=classique(e0),b=plusCourt(e0);
    if(!a)return b||[];
    return b&&b.length<a.length?b:a;
  }
  // pourquoi on fait cette étape (e : avant, e2 : après)
  function raison(e,op,e2){
    var P=phrase(op);
    if(op.q)return (nul(op.q.x)?"On veut les nombres d’un seul côté : ":"On veut les x d’un seul côté : ")+P+".";
    if(op.o==="×"&&moinsUn(op.k))return "On a −x, on veut x : "+P+".";
    if(op.o==="×")return "Pour faire disparaître la fraction, "+P+".";
    if(resolue(e2)){var m=nul(e.g.x)?e.d:e.g;return "Il reste "+membre({x:m.x,c:[0,1]})+" : pour avoir x tout seul, "+P+"."}
    return "Pour simplifier, "+P+".";
  }

  // ---------- correction (HTML) ----------
  // remplace x par s dans un membre : [écriture du calcul, valeur]
  function remplace(m,s){
    var t="",v=[0,1];
    if(!nul(m.x)){t=un(m.x)?nombreP(s):moinsUn(m.x)?"−"+nombreP(s):nombre(m.x)+" × "+nombreP(s);v=mul(m.x,s)}
    if(!nul(m.c)){t+=t?(m.c[0]<0?" − ":" + ")+nombre(abs(m.c)):nombre(m.c);v=add(v,m.c)}
    return [t||"0",v,!nul(m.x)];
  }
  function verification(e0,s){
    function cote(nom,m){var r=remplace(m,s);return '<span class="nw">'+nom+" : "+r[0]+(r[2]&&(nbTermes(m)>1||!un(m.x))?" = "+nombre(r[1]):"")+'</span>'}
    return "On remplace x par "+nombre(s)+" dans l’équation de départ.<br>"+cote("À gauche",e0.g)+" · "+cote("à droite",e0.d)+
      '<br><b class="rs-vok">Les deux côtés sont égaux ✓</b>';
  }
  function puce(op){return '<i class="rs-puce rs-p'+{"+":"a","−":"s","×":"m","÷":"d"}[op.o]+'">'+etiquette(op)+'</i>'}
  // info : {ops: étapes de l'élève (facultatif), ok, max}
  function correctionRiche(e0,ch,info){
    info=info||{};
    var e=e0,s=resolue(e0),h='<div class="rs-cor"><div class="rs-cor-tete"><b>Correction pas à pas</b> · '+ch.length+' étape'+(ch.length>1?'s':'')+
      '<span class="rs-cor-nav" hidden><button type="button" data-c="prec" aria-label="étape précédente">◀</button><button type="button" data-c="suiv" aria-label="étape suivante">▶</button>'+
      '<button type="button" data-c="revoir">↻ Revoir</button></span></div>'+
      '<div class="rs-cor-dep"><span class="nw">'+equation(e0)+'</span></div>';
    ch.forEach(function(op,i){
      var e2=appliquer(e,op);
      h+='<div class="rs-cor-et" data-i="'+(i+1)+'"><div class="rs-cor-pq"><b>Étape '+(i+1)+'</b> · '+raison(e,op,e2)+'</div>'+
        '<div class="rs-cor-brut"><span class="nw">'+brut(e.g,op)+'</span> = <span class="nw">'+brut(e.d,op)+'</span></div>'+
        '<div class="rs-cor-res">'+puce(op)+'<span class="rs-cor-eqv">⇔</span> <span class="nw">'+equation(e2)+'</span></div></div>';
      e=e2;
    });
    s=resolue(e);
    if(s)h+='<div class="rs-cor-et rs-cor-verif" data-i="'+(ch.length+1)+'"><div class="rs-cor-pq"><b>Vérification</b> · '+verification(e0,s)+'</div>'+
      '<div class="rs-cor-sol">x = '+nombre(s)+'</div></div>';
    if(info.ops){
      var n=info.ops.length,m=ch.length,t;
      if(info.ok)t=n<=m?"Ton chemin est le plus court : bravo !":"Ton chemin est juste, mais plus long : "+n+" étapes, alors que "+m+" suffisent.";
      else{
        t=n?"Tes étapes : "+info.ops.map(puce).join(" ")+"<br>Chaque opération faite des deux côtés garde l’équation juste : tu n’as rien cassé !":"Tu n’as pas encore fait d’étape.";
        // une étape qui a compliqué l'équation ?
        var f=e0,k=-1;
        (info.ops||[]).forEach(function(op,i){var f2=appliquer(f,op);if(k<0&&nbTermes(f2.g)+nbTermes(f2.d)>nbTermes(f.g)+nbTermes(f.d))k=i;f=f2});
        if(k>=0)t+="<br>À l’étape "+(k+1)+" ("+puce(info.ops[k])+"), l’équation s’est compliquée. À la place, il valait mieux faire : « "+phrase(conseil(info.etats[k])[0]||info.ops[k])+" ».";
        else if(info.etats&&n){var r=conseil(info.etats[n]);if(r&&r.length)t+="<br>Il te restait "+r.length+" étape"+(r.length>1?"s":"")+" : d’abord, "+phrase(r[0])+"."}
        if(info.max)t+="<br>Avec le chemin conseillé, "+m+" étape"+(m>1?"s":"")+" suffisent (tu en avais "+info.max+").";
      }
      h+='<div class="rs-cor-toi"><b>Et toi ?</b> '+t+'</div>';
    }
    return h+'</div>';
  }
  // correction courte (fiche imprimée, fin de série) : une ligne par étape
  function correction(e0,ch){
    var e=e0,s='<span class="rs-corr"><span class="nw rs-cl">'+equation(e)+'</span>';
    ch.forEach(function(op){e=appliquer(e,op);s+='<span class="nw rs-cl">⇔ '+equation(e)+' <span class="rs-cop">('+etiquette(op)+')</span></span>'});
    return s+'</span>';
  }
  // anime une correction riche déjà dans la page : les étapes apparaissent une à une ; ◀ ▶ ↻
  // retenir : fonction appelée dès que l'élève touche un bouton (pour que la question suivante attende)
  function animerCorrection(zone,retenir){
    var c=zone&&zone.querySelector(".rs-cor");if(!c||c.getAttribute("data-anime"))return;
    c.setAttribute("data-anime","1");
    var et=[].slice.call(c.querySelectorAll(".rs-cor-et")),i=0,minuteur=null,N=et.length,lent=!reduit();
    var nav=c.querySelector(".rs-cor-nav");nav.hidden=false;
    function voir(k,anim){
      i=Math.max(0,Math.min(N,k));
      et.forEach(function(x,j){x.classList.toggle("rs-cache",j>=i);x.classList.toggle("rs-actu",j===i-1);if(j===i-1&&anim&&lent){x.classList.remove("rs-joue");void x.offsetWidth;x.classList.add("rs-joue")}});
      nav.querySelector('[data-c="prec"]').disabled=i<=0;nav.querySelector('[data-c="suiv"]').disabled=i>=N;
    }
    function lire(){clearTimeout(minuteur);if(i>=N)return;voir(i+1,true);minuteur=setTimeout(lire,lent?2300:900)}
    nav.addEventListener("click",function(ev){
      var b=ev.target.closest("button");ev.stopPropagation();if(!b)return;
      if(retenir)retenir();clearTimeout(minuteur);
      var a=b.getAttribute("data-c");
      if(a==="prec")voir(i-1,false);else if(a==="suiv")voir(i+1,true);else{voir(0);minuteur=setTimeout(lire,350)}
    });
    c.addEventListener("click",function(ev){if(ev.target.closest(".rs-cor-et,.rs-cor-dep")&&i<N){ev.stopPropagation();if(retenir)retenir();clearTimeout(minuteur);voir(i+1,true)}});
    if(!lent){voir(N);return}
    voir(0);minuteur=setTimeout(lire,700);
  }

  // ---------- styles ----------
  var st=document.createElement("style");
  st.textContent=
    "#q .rs-enonce{display:none}"+
    ".rs{--rs-a:#34d399;--rs-s:#fb7185;--rs-m:#fbbf24;--rs-d:#60a5fa;--rs-op:#fbbf24;--rs-op-bg:rgba(251,191,36,.16);position:relative;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}"+
    // compteur d'étapes
    ".rs-haut{display:flex;align-items:center;gap:.5rem;justify-content:center;margin:-.4rem 0 .35rem;font-size:.85rem;color:var(--muted);font-weight:700}"+
    ".rs-past{display:inline-flex;gap:.3rem}.rs-past i{width:.95rem;height:.95rem;border-radius:50%;background:var(--niv,#818cf8);box-shadow:0 0 0 2px color-mix(in srgb,var(--niv,#818cf8) 35%,transparent);transition:transform .25s,background .25s}"+
    ".rs-past i.rs-use{background:transparent;box-shadow:inset 0 0 0 2px var(--line);transform:scale(.8)}"+
    ".rs-haut b{font-size:1.15rem;color:var(--ink)}"+
    ".rs-haut.rs-fin b,.rs-haut.rs-fin{color:#fbbf24}.rs-haut.rs-fin .rs-past i:not(.rs-use){background:#fbbf24;animation:rs-pouls 1s infinite}"+
    // le calcul
    ".rs-calc{font-weight:700;margin:0 0 .4rem;font-size:clamp(1.25rem,6.4vw,1.8rem)}"+
    ".rs-l,.rs-a{display:grid;grid-template-columns:1.4rem minmax(0,1fr) 1.3rem minmax(0,1fr);align-items:center}"+
    ".rs-l{min-height:2em;color:var(--muted);font-size:.72em;transition:color .3s}"+
    ".rs-l>span{white-space:nowrap;overflow:hidden}"+
    ".rs-l .rs-g{text-align:right;padding-right:.2em}.rs-l .rs-d{text-align:left;padding-left:.2em}"+
    ".rs-l .rs-eq,.rs-l .rs-eqv{text-align:center}.rs-l .rs-eqv{font-size:.8em;color:var(--niv-clair,#c7d2fe)}"+
    ".rs-l .frac{font-size:.92em}"+
    ".rs-l.rs-cur{color:var(--ink);font-size:1.18em;min-height:2.6em;margin-top:.15rem}"+
    ".rs-l.rs-cur .rs-m{padding:.28em .45em;border-radius:14px;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 2px var(--line);overflow:visible;transition:box-shadow .3s,background .3s}"+
    ".rs-l.rs-cur .rs-g{text-align:center}.rs-l.rs-cur .rs-d{text-align:center}"+
    ".rs-l.rs-cur .rs-eq{font-size:1.1em;color:var(--niv-clair,#c7d2fe)}"+
    ".rs-l.rs-fini{color:var(--ok)}.rs-l.rs-fini .rs-m{box-shadow:inset 0 0 0 2px var(--ok);background:var(--ok-bg)}"+
    ".rs-l.rs-flash .rs-m{box-shadow:inset 0 0 0 3px var(--rs-op),0 0 18px var(--rs-op-bg);background:var(--rs-op-bg)}"+
    ".rs-l.rs-nouv{animation:rs-arrive .3s ease-out}"+
    ".rs-op{color:var(--rs-op);display:inline-block;animation:rs-pop .45s cubic-bezier(.3,1.6,.5,1) both}"+
    ".frac .rs-op{display:inline}"+
    ".rs-simp{display:inline-block;animation:rs-fond .45s ease-out}"+
    ".rs-a{font-size:.55em;font-weight:800;min-height:1.4em}"+
    ".rs-a.rs-nouv{animation:rs-arrive .3s ease-out}"+
    ".rs-a span{justify-self:end}.rs-a span+span{justify-self:start}.rs-a span:nth-child(2),.rs-a span:nth-child(4){justify-self:center}"+
    ".rs-a i{font-style:normal}"+
    ".rs-puce{display:inline-block;font-style:normal;font-weight:800;color:var(--rs-op);background:var(--rs-op-bg);border-radius:999px;padding:0 .55em;white-space:nowrap;line-height:1.5}"+
    ".rs-pa{--rs-op:#34d399;--rs-op-bg:rgba(52,211,153,.16)}.rs-ps{--rs-op:#fb7185;--rs-op-bg:rgba(251,113,133,.16)}"+
    ".rs-pm{--rs-op:#fbbf24;--rs-op-bg:rgba(251,191,36,.16)}.rs-pd{--rs-op:#60a5fa;--rs-op-bg:rgba(96,165,250,.18)}"+
    ".rs-a .frac,.rs-puce .frac{font-size:.8em}"+
    // aperçu
    ".rs-apercu{margin:.1rem 0 .45rem;padding:.25rem .3rem .35rem;border:2px dashed var(--rs-op);border-radius:14px;background:var(--rs-op-bg);font-weight:700;font-size:clamp(1.05rem,5.2vw,1.45rem);animation:rs-arrive .2s ease-out}"+
    ".rs-apercu[hidden]{display:none}"+
    ".rs-apercu .rs-ap-t{display:block;font-size:.72rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--rs-op);text-align:center;margin-bottom:.1rem}"+
    ".rs-apercu .rs-l{color:var(--ink);font-size:1em;min-height:1.8em}"+
    ".rs-apercu .rs-op{animation:none}"+
    ".rs-apercu.rs-interdit{border-color:var(--ko);background:var(--ko-bg)}.rs-apercu.rs-interdit .rs-ap-t{color:var(--ko)}"+
    // opérations
    ".rs-quoi{margin:.15rem 0 .35rem;font-size:.95rem;font-weight:800;color:var(--ink);text-align:center}"+
    ".rs-ops{display:grid;grid-template-columns:repeat(4,1fr);gap:.4rem}"+
    ".rs-ops button{--c:var(--rs-a);display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:4rem;padding:.2rem 0;font-size:2rem;font-weight:900;line-height:1;"+
      "background:color-mix(in srgb,var(--c) 12%,var(--paper));color:var(--c);border:2px solid color-mix(in srgb,var(--c) 55%,transparent);border-radius:16px;box-shadow:0 4px 0 color-mix(in srgb,var(--c) 40%,#000);transition:transform .08s,box-shadow .08s,background .15s}"+
    ".rs-ops button[data-o='−']{--c:var(--rs-s)}.rs-ops button[data-o='×']{--c:var(--rs-m)}.rs-ops button[data-o='÷']{--c:var(--rs-d)}"+
    ".rs-ops button small{font-size:.72rem;font-weight:800;color:var(--ink);margin-top:.25rem}"+
    ".rs-ops button:active{transform:translateY(4px);box-shadow:none}"+
    ".rs-ops button.rs-choisi{background:var(--c);color:#0b1020;border-color:var(--c)}"+
    ".rs-ops button.rs-choisi small{color:#0b1020}"+
    ".rs-ops.rs-un button:not(.rs-choisi){opacity:.55;min-height:3.1rem;font-size:1.5rem}"+
    // panneau de saisie
    ".rs-pan{margin-top:.5rem;padding:.55rem;border:2px solid color-mix(in srgb,var(--rs-op) 45%,var(--line));border-radius:16px;background:rgba(255,255,255,.035);animation:rs-arrive .2s ease-out}"+
    ".rs-pan[hidden]{display:none}"+
    ".rs-titre{font-size:.9rem;font-weight:800;color:var(--ink);margin-bottom:.35rem}"+
    ".rs-saisie{display:flex;align-items:center;justify-content:center;gap:.5rem;margin-bottom:.45rem}"+
    ".rs-saisie .rs-sym{font-size:2rem;font-weight:900;color:var(--rs-op)}"+
    ".rs-val{min-width:5rem;padding:.15rem .7rem;border:2px dashed var(--rs-op);border-radius:12px;color:var(--ink);font-size:1.8rem;font-weight:800;text-align:center;line-height:1.3}"+
    ".rs-val.rs-vide{color:var(--muted)}"+
    ".rs-saisie .rs-txt{font-size:.85rem;color:var(--muted);font-weight:700;line-height:1.15}"+
    ".rs-idees{display:flex;flex-wrap:wrap;align-items:center;gap:.35rem;margin-bottom:.45rem}"+
    ".rs-idees>span{font-size:.78rem;color:var(--muted);font-weight:700}"+
    ".rs-idees button{min-height:2.75rem;min-width:2.9rem;padding:0 .75rem;font-size:1.15rem;font-weight:800;background:transparent;color:var(--accent);border:2px solid var(--accent);border-radius:999px}"+
    ".rs-idees button:active{background:var(--accent);color:var(--btn-text)}"+
    ".rs-pave{display:grid;grid-template-columns:repeat(5,1fr);gap:.35rem}"+
    ".rs-pave button{min-height:2.9rem;padding:0;font-size:1.35rem;font-weight:800;background:#222b4d;color:#e8ecff;border:0;border-radius:12px;box-shadow:0 3px 0 #141a33}"+
    ".rs-pave button:active{filter:brightness(1.4);transform:translateY(2px);box-shadow:none}"+
    ".rs-pave .rs-k2{grid-column:span 2}.rs-pave .rs-k3{grid-column:span 3}"+
    ".rs-pave button.rs-x{background:#3b3f7a;font-style:italic}"+
    ".rs-pave button.rs-neg{background:#4a2338;color:#fecdd3;font-size:1.1rem}"+
    ".rs-pave button.rs-neg small{font-size:.75rem;font-weight:700;margin-left:.3em}"+
    ".rs-pave button.rs-neg.rs-on{background:#fb7185;color:#2b0710;box-shadow:0 3px 0 #9f1239}"+
    ".rs-pave button.rs-off{opacity:.4}"+
    ".rs-ok{display:block;width:100%;margin-top:.5rem;min-height:3.1rem;font-size:1.08rem;font-weight:900;border-radius:14px;background:var(--rs-op);color:#0b1020;border:0;box-shadow:0 4px 0 color-mix(in srgb,var(--rs-op) 45%,#000)}"+
    ".rs-ok[disabled]{opacity:.4;box-shadow:none}"+
    ".rs-ok:active{transform:translateY(3px);box-shadow:none}"+
    ".rs-bas{display:flex;align-items:center;gap:.4rem;margin-top:.55rem;flex-wrap:wrap}"+
    ".rs-bas button{min-height:2.75rem;padding:0 .8rem;font-size:.95rem;font-weight:700;background:transparent;color:var(--ink);border:2px solid var(--line);border-radius:12px}"+
    ".rs-bas button[disabled]{opacity:.35}"+
    ".rs-compte{margin-left:auto;font-size:.8rem;color:var(--muted)}"+
    ".rs-msg{min-height:0;font-size:.95rem;border-radius:12px;font-weight:700}"+
    ".rs-msg:not(:empty){margin:.4rem 0;padding:.5rem .75rem;background:var(--ko-bg);color:var(--ko);animation:rs-arrive .2s ease-out}"+
    ".rs-msg.rs-info:not(:empty){background:rgba(129,140,248,.16);color:#c7d2fe}"+
    ".rs.rs-bloque .rs-ops,.rs.rs-bloque .rs-pan,.rs.rs-bloque .rs-bas{pointer-events:none}"+
    ".rs.rs-termine .rs-ops,.rs.rs-termine .rs-pan,.rs.rs-termine .rs-bas,.rs.rs-termine .rs-quoi,.rs.rs-termine .rs-apercu,.rs.rs-termine .rs-bulle{display:none}"+
    // visite guidée
    ".rs-bulle{position:relative;margin:.35rem 0 .7rem;padding:.6rem .8rem;border-radius:16px;background:#fef3c7;color:#422006;font-size:.98rem;font-weight:700;line-height:1.35;box-shadow:0 6px 18px rgba(0,0,0,.3);animation:rs-arrive .3s ease-out}"+
    ".rs-bulle::after{content:'';position:absolute;left:50%;bottom:-9px;margin-left:-9px;border:9px solid transparent;border-bottom:0;border-top-color:#fef3c7}"+
    ".rs-bulle .rs-bulle-n{display:block;font-size:.72rem;text-transform:uppercase;letter-spacing:.06em;color:#b45309;margin-bottom:.1rem}"+
    ".rs-bulle .rs-op,.rs-bulle b{color:#9a3412}"+
    ".rs-bulle button{display:block;margin:.45rem 0 0 auto;min-height:2.75rem;padding:0 1.1rem;border-radius:12px;background:#b45309;color:#fff;border:0;font-weight:900;font-size:1rem}"+
    ".rs-cible{position:relative;z-index:1;animation:rs-cible 1.2s ease-in-out infinite!important;outline:3px solid #fbbf24!important;outline-offset:2px}"+
    ".rs-l.rs-cible{outline-offset:4px;border-radius:12px}"+
    ".rs.rs-verrou button:not(.rs-cible):not(.rs-bulle button){opacity:.38}"+
    ".rs-bulle.rs-secoue{animation:rs-secoue .3s}"+
    // correction animée
    ".rs-corr{display:block;margin-top:.25rem}.rs-corr .rs-cl{display:block}"+
    ".rs-corr .rs-cop{color:#b45309;font-weight:700;font-size:.85em;margin-left:.3em}"+
    "#fb .rs-corr .rs-cop{color:#fbbf24}"+
    ".rs-cor{margin-top:.5rem;padding:.6rem .7rem;border-radius:14px;background:rgba(8,12,28,.55);color:#eef2ff;font-weight:600;line-height:1.4;text-align:left}"+
    ".rs-cor-tete{display:flex;align-items:center;flex-wrap:wrap;gap:.3rem;font-size:.92rem;color:#c7d2fe;margin-bottom:.35rem}"+
    ".rs-cor-nav{display:inline-flex;gap:.3rem;margin-left:auto}.rs-cor-nav[hidden]{display:none}"+
    ".rs-cor-nav button{min-width:2.75rem;min-height:2.75rem;padding:0 .6rem;border-radius:12px;background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.25);font-weight:800;font-size:.95rem}"+
    ".rs-cor-nav button[disabled]{opacity:.35}"+
    ".rs-cor-dep{font-size:1.25rem;font-weight:800;text-align:center;padding:.2rem 0}"+
    ".rs-cor-et{margin-top:.4rem;padding:.45rem .55rem;border-radius:12px;background:rgba(255,255,255,.05);border-left:4px solid rgba(255,255,255,.15);transition:background .3s,border-color .3s}"+
    ".rs-cor-et.rs-actu{background:rgba(129,140,248,.14);border-left-color:#a5b4fc}"+
    ".rs-cor-et.rs-cache{display:none}"+
    ".rs-cor-pq{font-size:.92rem;color:#e0e7ff}"+
    ".rs-cor-pq b{color:#fde68a}"+
    ".rs-cor-brut{text-align:center;font-size:1.15rem;font-weight:800;margin-top:.25rem;color:#cbd5ff}"+
    ".rs-cor-brut .rs-op{animation:none;color:#fbbf24}"+
    ".rs-cor-res{display:flex;align-items:center;justify-content:center;gap:.4rem;font-size:1.25rem;font-weight:900;margin-top:.15rem}"+
    ".rs-cor-res .rs-puce{font-size:.75em}"+
    ".rs-cor-eqv{color:#a5b4fc}"+
    ".rs-cor-sol{text-align:center;font-size:1.35rem;font-weight:900;color:#86efac;margin-top:.2rem}"+
    ".rs-vok{color:#86efac}"+
    ".rs-cor-toi{margin-top:.5rem;padding:.45rem .55rem;border-radius:12px;background:rgba(251,191,36,.12);color:#fef3c7;font-size:.92rem}"+
    ".rs-cor-toi b{color:#fde68a}.rs-cor-toi .rs-puce{font-size:.9em;margin:.1rem 0}"+
    ".rs-joue .rs-cor-pq{animation:rs-arrive .35s ease-out both}"+
    ".rs-joue .rs-cor-brut{animation:rs-arrive .35s ease-out .45s both}"+
    ".rs-joue .rs-cor-brut .rs-op{animation:rs-pop .45s cubic-bezier(.3,1.6,.5,1) .65s both}"+
    ".rs-joue .rs-cor-res{animation:rs-arrive .4s ease-out 1.2s both}"+
    ".rs-joue .rs-cor-res .rs-puce{animation:rs-pop .45s cubic-bezier(.3,1.6,.5,1) 1.3s both}"+
    ".rs-joue .rs-cor-sol{animation:rs-pop .5s cubic-bezier(.3,1.6,.5,1) 1.1s both}"+
    "@keyframes rs-pop{from{transform:scale(.2);opacity:0}}"+
    "@keyframes rs-fond{from{opacity:0;filter:blur(3px);transform:scale(.9)}}"+
    "@keyframes rs-arrive{from{opacity:0;transform:translateY(-6px)}}"+
    "@keyframes rs-secoue{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}"+
    "@keyframes rs-pouls{50%{transform:scale(1.25)}}"+
    "@keyframes rs-cible{50%{outline-color:rgba(251,191,36,.25)}}"+
    ".rs-secoue{animation:rs-secoue .3s}"+
    "@media (prefers-reduced-motion:reduce){.rs *,.rs-cor *{animation:none!important;transition:none!important}}";
  document.head.appendChild(st);

  // ---------- le widget ----------
  // t = {a, b, c, d} (entiers) : équation a x + b = c x + d
  var NOMS={"+":"ajouter","−":"enlever","×":"multiplier","÷":"diviser"};
  var TITRES={"+":"J’ajoute aux deux côtés :","−":"J’enlève aux deux côtés :","×":"Je multiplie les deux côtés par :","÷":"Je divise les deux côtés par :"};
  var COUL={"+":"--rs-a","−":"--rs-s","×":"--rs-m","÷":"--rs-d"};
  function tache(t,o){
    o=o||{};
    var e0={g:{x:Q(t.a),c:Q(t.b)},d:{x:Q(t.c),c:Q(t.d)}};
    var max=o.max||MAX_ETAPES,pastilles=max<=6,avecNeg=o.negatifs!==false;
    return function(z,termine){
      var pile=[e0],ops=[],op=null,saisie={ch:"",neg:false,x:false},debut=Date.now(),occupe=false,fini=false;
      var G=o.guide||null,gi=0,bulle=null;
      z.className="widget";
      z.innerHTML='<div class="rs">'+
        '<div class="rs-haut" aria-live="polite"></div>'+
        '<div class="rs-calc"></div>'+
        '<div class="rs-apercu" hidden><span class="rs-ap-t">Aperçu</span><div class="rs-l"></div></div>'+
        '<div class="rs-msg" role="status"></div>'+
        '<p class="rs-quoi">Que fais-tu aux deux côtés ?</p>'+
        '<div class="rs-ops" role="group" aria-label="Opération à faire des deux côtés">'+
          ["+","−","×","÷"].map(function(s){return '<button type="button" data-o="'+s+'" aria-label="'+NOMS[s]+'">'+s+'<small>'+NOMS[s]+'</small></button>'}).join("")+'</div>'+
        '<div class="rs-pan" hidden>'+
          '<div class="rs-titre"></div>'+
          '<div class="rs-saisie"><span class="rs-sym"></span><span class="rs-val"></span><span class="rs-txt"></span></div>'+
          '<div class="rs-idees"></div>'+
          '<div class="rs-pave">'+"1234567890".split("").map(function(c){return '<button type="button" data-k="'+c+'">'+c+'</button>'}).join("")+
            (avecNeg?'<button type="button" class="rs-neg rs-k2" data-k="neg" aria-label="nombre négatif" aria-pressed="false">(−)<small>négatif</small></button>':'')+
            '<button type="button" class="rs-x'+(avecNeg?'':' rs-k2')+'" data-k="x" aria-label="x">x</button>'+
            '<button type="button" class="'+(avecNeg?'rs-k2':'rs-k3')+'" data-k="del" aria-label="effacer">⌫ effacer</button></div>'+
          '<button type="button" class="rs-ok" disabled>✓ Appliquer des deux côtés</button>'+
        '</div>'+
        '<div class="rs-bas"><button type="button" class="rs-annuler">↶ Annuler</button><button type="button" class="rs-recommencer">⟲ Recommencer</button><span class="rs-compte"></span></div>'+
      '</div>';
      var R=z.querySelector(".rs"),calc=z.querySelector(".rs-calc"),pan=z.querySelector(".rs-pan"),msg=z.querySelector(".rs-msg"),ap=z.querySelector(".rs-apercu");
      var $=function(s){return z.querySelector(s)};
      var lent=!reduit();

      function ligneHTML(i,gauche,droite){
        return '<span class="rs-eqv">'+(i?"⇔":"")+'</span><span class="rs-g rs-m">'+gauche+'</span><span class="rs-eq">=</span><span class="rs-d rs-m">'+droite+'</span>';
      }
      function annotation(op){var et=puce(op);return '<span></span><span>'+et+'</span><span></span><span>'+et+'</span>'}
      // une ligne trop longue pour l'écran : on diminue sa taille
      function ajuster(l){
        l.style.fontSize="";
        var f=parseFloat(getComputedStyle(l).fontSize)||16,n=0;
        var deborde=function(){return [].some.call(l.children,function(c){return c.scrollWidth>c.clientWidth+1})};
        while(deborde()&&n<14){f*=.92;l.style.fontSize=f+"px";n++}
      }
      function dessiner(){
        calc.innerHTML="";
        pile.forEach(function(e,i){
          if(i){var a=document.createElement("div");a.className="rs-a";a.innerHTML=annotation(ops[i-1]);calc.appendChild(a)}
          var l=document.createElement("div");l.className="rs-l"+(i===pile.length-1?" rs-cur":"");
          l.innerHTML=ligneHTML(i,membre(e.g),membre(e.d));calc.appendChild(l);
        });
        [].forEach.call(calc.querySelectorAll(".rs-l"),ajuster);
        majBas();
      }
      function majBas(){
        var n=pile.length-1,reste=max-n;
        $(".rs-annuler").disabled=n<1;$(".rs-recommencer").disabled=n<1;
        var h=$(".rs-haut");
        if(pastilles){
          var p="";for(var i=0;i<max;i++)p+='<i class="'+(i<reste?"":"rs-use")+'"></i>';
          h.className="rs-haut"+(reste<=1?" rs-fin":"");
          h.innerHTML='<span>'+(reste<1?"Plus d’étape":reste===1?"Dernière étape !":"Étapes restantes")+'</span><span class="rs-past" aria-hidden="true">'+p+'</span><b>'+reste+'</b>';
          $(".rs-compte").textContent="";
        }else{
          h.innerHTML="";h.style.display="none";
          $(".rs-compte").textContent=n+" étape"+(n>1?"s":"")+" · "+max+" au plus";
        }
      }
      function dire(t,info){msg.className="rs-msg"+(info?" rs-info":"");msg.innerHTML=t||""}

      // ----- saisie de la quantité -----
      function valeur(){
        if(!saisie.ch&&!saisie.x)return null;
        var n=saisie.ch?parseInt(saisie.ch,10):1;
        return Q(saisie.neg?-n:n);
      }
      function opSaisie(){
        var v=valeur();if(!v||!op)return null;
        return op==="+"||op==="−"?{o:op,q:saisie.x?{x:v,c:[0,1]}:{x:[0,1],c:v}}:{o:op,k:v};
      }
      // une opération interdite ou inutile : le message, sinon ""
      function refus(p){
        if(p.q&&nul(p.q.x)&&nul(p.q.c))return (p.o==="+"?"Ajouter":"Enlever")+" 0 ne change rien : choisis autre chose.";
        if(p.k&&nul(p.k))return p.o==="×"?"× 0 interdit : les deux côtés deviendraient 0 = 0, on perdrait l’équation !":"÷ 0 interdit : on ne divise jamais par 0 !";
        if(p.k&&un(p.k))return (p.o==="×"?"Multiplier":"Diviser")+" par 1 ne change rien : choisis autre chose.";
        var e2=appliquer(pile[pile.length-1],p);
        if([e2.g.x,e2.g.c,e2.d.x,e2.d.c].some(trop))return "Les nombres deviennent trop grands : essaie autre chose.";
        return "";
      }
      function majSaisie(){
        var v=$(".rs-val"),vide=!saisie.ch&&!saisie.x;
        v.className="rs-val"+(vide?" rs-vide":"");
        var s=(saisie.neg?"−":"")+(saisie.x&&saisie.ch==="1"?"":saisie.ch)+(saisie.x?"x":"");
        v.textContent=vide?(saisie.neg?"(−…)":"?"):(saisie.neg?"("+s+")":s);
        var nb=$(".rs-neg");if(nb){nb.classList.toggle("rs-on",saisie.neg);nb.setAttribute("aria-pressed",saisie.neg?"true":"false")}
        var bx=$('[data-k="x"]');bx.classList.toggle("rs-off",op==="×"||op==="÷");
        majApercu();
      }
      function majApercu(){
        var p=opSaisie(),ok=$(".rs-ok");
        if(!p){ap.hidden=true;ok.disabled=true;return}
        var e=pile[pile.length-1],r=refus(p),l=ap.querySelector(".rs-l");
        ap.hidden=false;ap.className="rs-apercu"+(r?" rs-interdit":"");
        ap.querySelector(".rs-ap-t").textContent=r?"Impossible":"Aperçu : "+cap(phrase(p));
        l.innerHTML=r?'<span></span><span style="grid-column:2/5;white-space:normal;text-align:center;font-size:.7em">'+r+'</span>':ligneHTML(0,brut(e.g,p),brut(e.d,p));
        if(!r)ajuster(l);
        ok.disabled=!!r;
        ok.textContent=r?"✓ Appliquer des deux côtés":"✓ Appliquer "+texte(etiquette(p))+" des deux côtés";
      }
      function choisirOp(o2){
        if(op===o2){op=null;pan.hidden=true;saisie={ch:"",neg:false,x:false};majOps();majSaisie();emit("op",null);return}
        op=o2;pan.hidden=false;
        if((op==="×"||op==="÷")&&saisie.x){saisie.x=false}
        R.style.setProperty("--rs-op","var("+COUL[op]+")");
        R.style.setProperty("--rs-op-bg","color-mix(in srgb,var("+COUL[op]+") 16%,transparent)");
        $(".rs-sym").textContent=op;
        $(".rs-titre").textContent=TITRES[op];
        $(".rs-txt").textContent=op==="+"||op==="−"?"des deux côtés":"chaque côté";
        var l=idees(pile[pile.length-1],op,!avecNeg).slice(0,5),id=$(".rs-idees");
        id.innerHTML=l.length?'<span>Idées :</span>':"";
        l.forEach(function(p,i){var b=document.createElement("button");b.type="button";b.setAttribute("data-idee",i);b.innerHTML=quantite(p);b._op=p;id.appendChild(b)});
        majOps();majSaisie();dire("");emit("op",op);
        // le pavé doit se voir en entier (petits écrans)
        voirBas(pan);
      }
      function voirBas(el){try{var r=el.getBoundingClientRect();if(r.bottom>innerHeight)window.scrollBy({top:Math.min(r.bottom-innerHeight+10,r.top-10),behavior:lent?"smooth":"auto"})}catch(_){}}
      function majOps(){
        [].forEach.call(z.querySelectorAll(".rs-ops button"),function(b){b.classList.toggle("rs-choisi",b.getAttribute("data-o")===op)});
        $(".rs-ops").classList.toggle("rs-un",!!op);
      }
      function touche(k){
        dire("");
        if(k==="del"){if(saisie.ch)saisie.ch=saisie.ch.slice(0,-1);else if(saisie.x)saisie.x=false;else saisie.neg=false}
        else if(k==="x"){
          if(op==="×"||op==="÷"){dire("On ne "+(op==="×"?"multiplie":"divise")+" pas par x : x pourrait valoir 0 ! Avec un terme en x, on ajoute ou on enlève.");secouer();return}
          saisie.x=!saisie.x;
        }
        else if(k==="neg"){if(!avecNeg)return;saisie.neg=!saisie.neg}
        else if(saisie.ch.length<3)saisie.ch=(saisie.ch==="0"?"":saisie.ch)+k;
        majSaisie();emit("touche",k);
      }
      function secouer(){var v=$(".rs-val");v.classList.remove("rs-secoue");void v.offsetWidth;v.classList.add("rs-secoue")}
      function valider(){
        var p=opSaisie();
        if(!p){dire("Tape d’abord un nombre (au pavé ou parmi les idées).");secouer();return}
        essayer(p);
      }
      // ----- une opération demandée -----
      function essayer(p){
        var r=refus(p);
        if(r){dire(r);secouer();return}
        jouer(pile[pile.length-1],appliquer(pile[pile.length-1],p),p);
      }
      function jouer(e,e2,p){
        occupe=true;R.classList.add("rs-bloque");dire("");
        op=null;pan.hidden=true;ap.hidden=true;majOps();saisie={ch:"",neg:false,x:false};
        var vieille=calc.querySelector(".rs-cur");
        if(vieille){vieille.classList.remove("rs-cur");ajuster(vieille)}
        // 1. l'opération apparaît des deux côtés, en même temps
        var a=document.createElement("div");a.className="rs-a rs-nouv";a.innerHTML=annotation(p);calc.appendChild(a);
        var l=document.createElement("div");l.className="rs-l rs-cur rs-nouv rs-flash";
        l.style.setProperty("--rs-op","var("+COUL[p.o]+")");l.style.setProperty("--rs-op-bg","color-mix(in srgb,var("+COUL[p.o]+") 18%,transparent)");
        l.innerHTML=ligneHTML(1,brut(e.g,p),brut(e.d,p));calc.appendChild(l);ajuster(l);
        voirBas(l);
        setTimeout(function(){
          // 2. on simplifie
          l.classList.remove("rs-nouv","rs-flash");
          l.innerHTML=ligneHTML(1,'<span class="rs-simp">'+membre(e2.g)+'</span>','<span class="rs-simp">'+membre(e2.d)+'</span>');ajuster(l);
          pile.push(e2);ops.push(p);majBas();
          occupe=false;R.classList.remove("rs-bloque");
          var s=resolue(e2);
          if(s)return gagne(s,l);
          if(pile.length-1>=max)return perdu();
          if(nbTermes(e2.g)+nbTermes(e2.d)>nbTermes(e.g)+nbTermes(e.d))dire("C’est juste, mais l’équation se complique… Tu peux annuler (↶).",true);
          else if(max-(pile.length-1)===1)dire("Dernière étape : il faut trouver x = … maintenant !",true);
          emit("applique",p);
        },lent?1100:350);
      }
      function sol(s){return "x = "+texte(nombre(s))}
      function info(ok){return {ops:ops.slice(),etats:pile.slice(),ok:ok,max:ok?0:max}}
      function gagne(s,l){
        fini=true;l.classList.add("rs-fini");R.classList.add("rs-termine");
        var n=pile.length-1,court=conseil(e0),m=Math.min(court.length,n);
        var et=function(k){return k+" étape"+(k>1?"s":"")};
        setTimeout(function(){
          if(G){termine(true,sol(s)+" en "+et(n),o.retenir?'<div class="rs-cor"><b>À retenir</b> · '+o.retenir+'</div>':undefined,{verdict:"Bravo, "+sol(s)+" !",montrer:!!o.retenir});return}
          termine(true,sol(s)+" en "+et(n),n>court.length?correctionRiche(e0,court,info(true)):undefined,
            {verdict:n>court.length?"Bravo, "+sol(s)+" en "+et(n)+" !":"Bravo, "+sol(s)+" en "+et(n)+" : le plus court !",montrer:n>court.length,apres:animerCorrection});
        },lent?500:150);
      }
      function perdu(){
        fini=true;R.classList.add("rs-termine");
        setTimeout(function(){
          termine(false,"pas résolu en "+max+" étapes",correctionRiche(e0,conseil(e0),info(false)),
            {verdict:"Plus d’étapes ! Regarde la correction.",apres:animerCorrection});
        },lent?500:150);
      }
      function annuler(){
        if(pile.length<2)return;
        pile.pop();ops.pop();dessiner();dire("");op=null;pan.hidden=true;ap.hidden=true;majOps();emit("annule");
      }
      function recommencer(){pile=[e0];ops=[];dessiner();dire("");op=null;pan.hidden=true;ap.hidden=true;majOps();emit("annule")}
      function pret(){return !occupe&&!fini&&Date.now()-debut>400}

      // ----- visite guidée -----
      function etapeG(){return G&&G[gi]}
      function montrerG(){
        if(bulle&&bulle.parentNode)bulle.parentNode.removeChild(bulle);bulle=null;
        [].forEach.call(z.querySelectorAll(".rs-cible"),function(c){c.classList.remove("rs-cible")});
        R.classList.remove("rs-verrou");
        var s=etapeG();if(!s||fini)return;
        bulle=document.createElement("div");bulle.className="rs-bulle";bulle.setAttribute("role","note");
        bulle.innerHTML='<span class="rs-bulle-n">'+(s.titre||"Guide · "+(gi+1)+" / "+G.length)+'</span>'+s.txt+(s.bouton?'<button type="button" class="rs-bulle-ok">'+s.bouton+'</button>':'');
        var ref=s.avant?$(s.avant):null;
        if(ref&&!ref.hidden)ref.parentNode.insertBefore(bulle,ref);else R.insertBefore(bulle,$(".rs-calc"));
        var c=s.cible?$(s.cible):null;if(c)c.classList.add("rs-cible");
        if(!s.libre)R.classList.add("rs-verrou");
        try{var r=bulle.getBoundingClientRect(),bas=(c||bulle).getBoundingClientRect().bottom;
          if(r.top<0||bas>innerHeight)window.scrollBy({top:Math.min(r.top-12,bas-innerHeight+16),behavior:lent?"smooth":"auto"})}catch(_){}
      }
      function emit(evt,data){
        var s=etapeG();if(!s||!s.attend)return;
        if(s.attend(evt,data,{saisie:saisie,op:op,pile:pile})){gi++;setTimeout(montrerG,evt==="applique"?200:80)}
      }
      function bloqueParGuide(b){
        if(!R.classList.contains("rs-verrou"))return false;
        if(b.classList.contains("rs-cible")||b.classList.contains("rs-bulle-ok"))return false;
        if(bulle){bulle.classList.remove("rs-secoue");void bulle.offsetWidth;bulle.classList.add("rs-secoue")}
        return true;
      }

      // ----- événements (au doigt : de simples touchers ; les clics ne remontent pas jusqu'à la page) -----
      z.addEventListener("click",function(ev){
        var b=ev.target.closest("button");if(!b||!z.contains(b))return;
        ev.stopPropagation();
        if(b.classList.contains("rs-bulle-ok")){gi++;montrerG();return}
        if(!pret()||bloqueParGuide(b))return;
        if(b.hasAttribute("data-idee"))return essayer(b._op);
        if(b.hasAttribute("data-o"))return choisirOp(b.getAttribute("data-o"));
        if(b.hasAttribute("data-k"))return touche(b.getAttribute("data-k"));
        if(b.classList.contains("rs-ok"))return valider();
        if(b.classList.contains("rs-annuler"))return annuler();
        if(b.classList.contains("rs-recommencer"))return recommencer();
      });
      // au clavier (ordinateur) : + − * / pour l'opération, chiffres, x, « - » pour un négatif une fois l'opération choisie,
      // Retour arrière, Entrée
      function clavier(ev){
        if(!document.body.contains(z)||!z.querySelector(".rs")){document.removeEventListener("keydown",clavier);return}
        if(!pret()||ev.ctrlKey||ev.metaKey||ev.altKey||R.classList.contains("rs-verrou"))return;
        var k=ev.key;
        if(op&&(k==="-"||k==="−")&&avecNeg){touche("neg");ev.preventDefault();return}
        var o2={"+":"+","-":"−","*":"×","/":"÷",":":"÷"}[k];
        if(o2){if(op!==o2)choisirOp(o2);ev.preventDefault();return}
        if(!op)return;
        if(/^[0-9]$/.test(k))touche(k);
        else if(k==="x"||k==="X")touche("x");
        else if(k==="Backspace")touche("del");
        else if(k==="Enter"){valider();ev.preventDefault()}
        else if(k==="Escape"){choisirOp(op)}
      }
      document.addEventListener("keydown",clavier);
      dessiner();
      if(G)setTimeout(montrerG,lent?350:0);
    };
  }

  // ---------- question complète ----------
  // a x + b = c x + d ; o : voir en tête du fichier
  function question(a,b,c,d,o){
    o=o||{};
    var e0={g:{x:Q(a),c:Q(b)},d:{x:Q(c),c:Q(d)}};
    var s=div(sub(Q(d),Q(b)),Q(a-c)),ch=conseil(e0);
    var q={ q:(o.consigne||(o.max&&o.max<=6?"Résous en "+o.max+" étapes au plus":"Résous à ta façon"))+'<span class="rs-enonce"> : '+H.nw(equation(e0))+'</span>',
            widget:tache({a:a,b:b,c:c,d:d},o), r:"x = "+nombre(s),
            correction:correction(e0,ch), solution:s, court:ch.length };
    if(o.liste){q.liste=o.liste;q.correction=H.nw(equation(e0))+" ⇔ "+o.liste.map(function(e){return e.r}).join(" ⇔ ")}
    return q;
  }

  // ---------- tutoriel interactif : « découvrir l'outil » ----------
  // Chaque leçon : une équation, des étapes de guide { txt, avant (bloc devant lequel la bulle se place), cible (le bouton
  // à toucher, mis en valeur ; les autres sont grisés), attend(evt, donnée, état) → vrai quand c'est fait, bouton (texte
  // du bouton de la bulle, pour une simple explication), libre (rien n'est bloqué) }.
  function apres(evt){return function(e){return e===evt}}
  function tape(k){return function(e,d,s){return e==="touche"&&d===k}}
  function opChoisie(o){return function(e,d){return e==="op"&&d===o}}
  var LECONS=[
    function(h){var b=h.rnd(2,9),x=h.rnd(1,9);
      return question(1,b,0,x+b,{max:4,consigne:"Découvre l’outil · 1 / 6",retenir:"on choisit l’opération, on tape le nombre, on regarde l’aperçu, on applique : l’outil fait la même chose <b>des deux côtés</b>.",guide:[
        {txt:"Voici l’équation. Le signe = sépare <b>deux côtés</b> : à gauche x + "+b+", à droite "+(x+b)+". Le but : arriver à <b>x = …</b>",avant:".rs-calc",cible:".rs-cur",bouton:"Suivant ▶"},
        {txt:"En haut, les <b>étapes restantes</b> : ici, tu as 4 étapes au plus pour finir.",avant:".rs-calc",cible:".rs-haut",bouton:"Suivant ▶"},
        {txt:"Pour faire partir le "+b+", on va l’<b>enlever des deux côtés</b>. Touche « − enlever ».",avant:".rs-ops",cible:'[data-o="−"]',attend:opChoisie("−")},
        {txt:"Tape le nombre <b>"+b+"</b> sur le pavé.",avant:".rs-pave",cible:'[data-k="'+b+'"]',attend:tape(String(b))},
        {txt:"L’<b>aperçu</b> (en pointillés, plus haut) écrit l’opération des deux côtés : x + "+b+" − "+b+" = "+(x+b)+" − "+b+". Touche « Appliquer ».",avant:".rs-ok",cible:".rs-ok",attend:apres("applique")}
      ]})},
    function(h){var a=-h.rnd(2,5),x=h.rnd(1,6)*h.choix([1,-1]);
      return question(a,0,0,a*x,{max:4,consigne:"Découvre l’outil · 2 / 6",retenir:"pour diviser par un nombre <b>négatif</b>, on touche « (−) négatif » puis le nombre.",guide:[
        {txt:"Ici, x est multiplié par <b>"+entier(a)+"</b>. Pour avoir x tout seul, on <b>divise par "+entier(a)+"</b>.",avant:".rs-calc",cible:".rs-cur",bouton:"Suivant ▶"},
        {txt:"Touche « ÷ diviser ».",avant:".rs-ops",cible:'[data-o="÷"]',attend:opChoisie("÷")},
        {txt:"C’est un nombre <b>négatif</b> : touche d’abord « (−) négatif »…",avant:".rs-pave",cible:'[data-k="neg"]',attend:function(e,d,s){return e==="touche"&&d==="neg"&&s.saisie.neg}},
        {txt:"… puis tape <b>"+(-a)+"</b>.",avant:".rs-pave",cible:'[data-k="'+(-a)+'"]',attend:tape(String(-a))},
        {txt:"L’aperçu montre la division des deux côtés par ("+entier(a)+"). Touche « Appliquer ».",avant:".rs-ok",cible:".rs-ok",attend:apres("applique")}
      ]})},
    function(h){var c=h.rnd(1,3),a=c+2,x=h.rnd(1,5),b=h.rnd(1,4),d=(a-c)*x+b;
      return question(a,b,c,d,{max:4,consigne:"Découvre l’outil · 3 / 6",retenir:"pour un terme en x, on tape le nombre puis x ; si ça se complique, « ↶ Annuler » enlève la dernière étape.",guide:[
        {txt:"Des x des deux côtés ! Essayons d’abord une <b>mauvaise idée</b> : touche « + ajouter ».",avant:".rs-ops",cible:'[data-o="+"]',attend:opChoisie("+")},
        {txt:"Tape <b>"+b+"</b>…",avant:".rs-pave",cible:'[data-k="'+b+'"]',attend:tape(String(b))},
        {txt:"… et applique.",avant:".rs-ok",cible:".rs-ok",attend:apres("applique")},
        {txt:"C’est juste, mais ça n’avance pas : les nombres grossissent ! Pas grave : touche « ↶ Annuler » pour revenir en arrière.",avant:".rs-bas",cible:".rs-annuler",attend:apres("annule")},
        {txt:"Enlevons plutôt les x de droite. Touche « − enlever ».",avant:".rs-ops",cible:'[data-o="−"]',attend:opChoisie("−")},
        {txt:(c===1?"Pour enlever <b>x</b>, touche simplement la touche <b>x</b>.":"Tape <b>"+c+"</b>, puis la touche <b>x</b> : ça fait "+c+"x."),avant:".rs-pave",cible:c===1?'[data-k="x"]':'[data-k="'+c+'"]',attend:c===1?tape("x"):tape(String(c))}
      ].concat(c===1?[]:[{txt:"Maintenant la touche <b>x</b>.",avant:".rs-pave",cible:'[data-k="x"]',attend:tape("x")}]).concat([
        {txt:"Applique : "+c+"x part des deux côtés.",avant:".rs-ok",cible:".rs-ok",attend:apres("applique")},
        {txt:"À toi de finir tout seul ! Il te reste <b>2 étapes</b>.",bouton:"J’y vais !",avant:".rs-quoi"}
      ])})},
    function(h){var a=h.rnd(2,5),b=-h.rnd(1,9),x=h.rnd(1,6);
      return question(a,b,0,a*x+b,{max:4,consigne:"Découvre l’outil · 4 / 6",retenir:"les <b>idées</b> sous le titre sont des raccourcis : un toucher, et l’opération est faite.",guide:[
        {txt:"Tout seul maintenant ! Astuce : après avoir choisi l’opération, des <b>idées</b> toutes prêtes s’affichent.",avant:".rs-quoi",libre:true,attend:function(e,d){return e==="op"&&d}}
      ]})},
    function(h){var c=h.rnd(1,4),a=c+h.rnd(2,4),b=h.rnd(-9,9)||3,x=h.rnd(-5,6);
      return question(a,b,c,(a-c)*x+b,{max:4,consigne:"Entraînement · 5 / 6",guide:[
        {txt:"Entraînement : à toi, sans aide. 4 étapes au plus !",avant:".rs-quoi",libre:true,attend:apres("op")}]})},
    function(h){var a=-h.rnd(2,6),b=h.rnd(1,9),x=h.rnd(-5,5)||2;
      return question(a,b,0,a*x+b,{max:4,consigne:"Entraînement · 6 / 6",guide:[
        {txt:"Dernière : attention au nombre devant x, il est négatif !",avant:".rs-quoi",libre:true,attend:apres("op")}]})}
  ];
  // générateur du tutoriel : les leçons se suivent (une série = les 6 leçons dans l'ordre)
  function decouverte(){
    var i=0,t=0;
    return function(h){var m=Date.now();if(m-t>250)i=0;t=m;var q=LECONS[i%LECONS.length](h||H);i++;return q};
  }
  // tuto vidéo de l'outil (format de commun/tuto-video.js)
  function tutoOutil(h){
    var b=h.rnd(2,9),x=h.rnd(1,9),c=x+b,a=-h.rnd(2,5);
    return { titre:"L’outil « à ma façon »", r:"x = "+x, etapes:[
      { dit:"On résout x + "+b+" = "+c+" avec l’outil. Le but : x tout seul.", lignes:["x + "+b+" = "+c] },
      { dit:"1. On choisit ce qu’on fait aux DEUX côtés : ajouter, enlever, multiplier ou diviser.", lignes:["[[+ ajouter]]  [[− enlever]]  [[× multiplier]]  [[÷ diviser]]"] },
      { dit:"2. On tape le nombre sur le pavé. Ici, on enlève "+b+".", lignes:["− [["+b+"]]"] },
      { dit:"3. L’aperçu écrit l’opération des deux côtés. On touche Appliquer.", lignes:["x + "+b+" [[− "+b+"]] = "+c+" [[− "+b+"]]"] },
      { dit:"L’outil simplifie tout seul : x = "+x+".", lignes:["⇔ x = "+x] },
      { dit:"Un nombre négatif ? On touche (−) négatif, puis le nombre. Un terme en x ? Le nombre, puis x.", lignes:["÷ [[("+entier(a)+")]]     − [[2x]]"] },
      { dit:"Piège : on ne divise jamais par 0. Une étape qui complique ? On touche Annuler.", lignes:["!!÷ 0 interdit · ↶ Annuler!!"] },
      { dit:"La solution est x = "+x+".", lignes:["{{x = "+x+"}}"] } ] };
  }

  window.RESOUDRE={tache:tache,question:question,MAX_ETAPES:MAX_ETAPES,decouverte:decouverte,tutoOutil:tutoOutil,LECONS:LECONS,
    animerCorrection:animerCorrection,
    // outils (pour les tests)
    _:{Q:Q,appliquer:appliquer,resolue:resolue,plusCourt:plusCourt,conseil:conseil,classique:classique,equation:equation,membre:membre,idees:idees,texte:texte,correctionRiche:correctionRiche}};
})();
