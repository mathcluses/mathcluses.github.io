// ============================================================================
//  « JE RÉSOUS À MA FAÇON » : RÉSOUDRE UNE ÉQUATION EN CHOISISSANT SES OPÉRATIONS (5e, 4e, 3e)
//  À charger après flash.js, fractions-calcul.js et algebre.js. Donne window.RESOUDRE.
//
//  L'élève voit l'équation a x + b = c x + d. À chaque étape, il choisit ce qu'il fait AUX DEUX MEMBRES :
//  ajouter, soustraire (un nombre ou un terme en x), multiplier ou diviser (par un nombre non nul).
//  L'opération s'écrit des deux côtés, puis l'équation se simplifie toute seule, et la ligne suivante
//  s'ajoute au calcul (⇔), comme sur le cahier. C'est juste quand on arrive à x = valeur (ou valeur = x).
//  Tout chemin correct est accepté ; les opérations interdites (× 0, ÷ 0, × x…) ou inutiles (+ 0, × 1)
//  sont expliquées et ne comptent pas. Au-delà de MAX_ETAPES lignes, la question est comptée fausse.
//  À la fin, la correction montre un chemin le plus court (cherché parmi les opérations « naturelles »).
//
//  Calcul exact en fractions : un nombre est un couple [numérateur, dénominateur] (dénominateur > 0).
//  Un membre est {x: coefficient de x, c: nombre} ; une équation est {g: membre de gauche, d: membre de droite}.
//
//  Utilisation dans un chapitre :
//    gen: function(h){ return RESOUDRE.question(3, 5, 0, 11) }        // 3x + 5 = 11
//  ou   { q: "…", widget: RESOUDRE.tache({a:3,b:5,c:0,d:11}), r: "x = 2", correction: "…" }
// ============================================================================
(function(){
  var H=FLASH.outils;
  var MAX_ETAPES=8, GRAND=999;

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
  function egal(a,b){return a[0]===b[0]&&a[1]===b[1]}
  function abs(a){return [Math.abs(a[0]),a[1]]}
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

  // ---------- opérations ----------
  // op = {o:"+"|"−"|"×"|"÷", q:{x,c}} pour + et − ; {o, k:[n,d]} pour × et ÷
  function appliquerM(m,op){
    if(op.o==="+")return {x:add(m.x,op.q.x),c:add(m.c,op.q.c)};
    if(op.o==="−")return {x:sub(m.x,op.q.x),c:sub(m.c,op.q.c)};
    if(op.o==="×")return {x:mul(m.x,op.k),c:mul(m.c,op.k)};
    return {x:div(m.x,op.k),c:div(m.c,op.k)};
  }
  function appliquer(e,op){return {g:appliquerM(e.g,op),d:appliquerM(e.d,op)}}
  function quantite(op){   // ce qu'on ajoute, soustrait, etc., écrit sans signe d'opération
    if(op.o==="+"||op.o==="−"){var enX=!nul(op.q.x),v=enX?op.q.x:op.q.c;return (v[0]<0?"("+(enX?"−"+corps(v,true):nombre(v))+")":corps(v,enX))}
    return nombreP(op.k);
  }
  function etiquette(op){return op.o+"&#8202;"+quantite(op)}
  function phrase(op){
    var q=quantite(op);
    return {"+":"On ajoute ","−":"On soustrait ","×":"On multiplie par ","÷":"On divise par "}[op.o]+q+(op.o==="+"||op.o==="−"?" des deux côtés":"");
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
  function idees(e,o){
    var l=[],vus={};
    function mettre(op){var k=op.o+(op.q?op.q.x+"|"+op.q.c:op.k);if(!vus[k]){vus[k]=1;l.push(op)}}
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
  function correction(e0,ch){
    // une ligne par étape, avec l'opération faite des deux côtés au bout : « ⇔ 6x = 2x + 16   − 10 »
    var e=e0,s='<span class="rs-corr"><span class="nw rs-cl">'+equation(e)+'</span>';
    ch.forEach(function(op){e=appliquer(e,op);s+='<span class="nw rs-cl">⇔ '+equation(e)+' <span class="rs-cop">('+etiquette(op)+')</span></span>'});
    return s+'</span>';
  }

  // ---------- styles ----------
  var st=document.createElement("style");
  st.textContent=
    "#q .rs-enonce{display:none}"+
    ".rs{--rs-op:#fbbf24;--rs-op-bg:rgba(251,191,36,.14);user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}"+
    ".rs-calc{font-weight:650;margin:-.2rem 0 .55rem;font-size:clamp(1.3rem,6.8vw,1.9rem)}"+
    ".rs-l,.rs-a{display:grid;grid-template-columns:1.5rem minmax(0,1fr) 1.5rem minmax(0,1fr);align-items:center}"+
    ".rs-l{min-height:2.3em;color:var(--muted);font-size:.86em;transition:color .3s}"+
    ".rs-l.rs-cur{color:var(--ink);font-size:1em}"+
    ".rs-l.rs-fini{color:var(--ok)}"+
    ".rs-l>span{white-space:nowrap;overflow:hidden}"+
    ".rs-l .rs-g{text-align:right;padding-right:.15em}.rs-l .rs-d{text-align:left;padding-left:.15em}"+
    ".rs-l .rs-eq,.rs-l .rs-eqv{text-align:center}.rs-l .rs-eqv{font-size:.8em}"+
    ".rs-l .frac{font-size:.92em}"+
    ".rs-l.rs-nouv{animation:rs-arrive .3s ease-out}"+
    ".rs-op{color:var(--rs-op);display:inline-block;animation:rs-pop .38s cubic-bezier(.3,1.6,.5,1)}"+
    ".frac .rs-op{display:inline}"+
    ".rs-simp{animation:rs-fond .35s ease-out}"+
    ".rs-a{font-size:.62em;font-weight:700;min-height:1.35em;animation:rs-arrive .3s ease-out}"+
    ".rs-a span{justify-self:end}.rs-a span+span{justify-self:start}"+
    ".rs-a i{font-style:normal;color:var(--rs-op);background:var(--rs-op-bg);border-radius:999px;padding:0 .55em;white-space:nowrap}"+
    ".rs-a .frac{font-size:.8em}"+
    ".rs-ops{display:grid;grid-template-columns:repeat(4,1fr);gap:.4rem}"+
    ".rs-ops button{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:3.4rem;padding:.15rem 0;font-size:1.75rem;font-weight:800;line-height:1;"+
      "background:var(--paper);color:var(--ink);border:2px solid var(--line);border-radius:14px;box-shadow:0 3px 0 var(--line);transition:transform .08s,box-shadow .08s,background .15s}"+
    ".rs-ops button small{font-size:.6rem;font-weight:600;color:var(--muted);margin-top:.2rem;letter-spacing:.01em}"+
    ".rs-ops button:active{transform:translateY(3px);box-shadow:none}"+
    ".rs-ops button.rs-choisi{background:var(--btn);border-color:var(--btn);color:var(--btn-text);box-shadow:0 3px 0 #4f46e5}"+
    ".rs-ops button.rs-choisi small{color:var(--btn-text)}"+
    ".rs-pan{margin-top:.5rem;padding:.5rem;border:1px solid var(--line);border-radius:14px;background:rgba(255,255,255,.03);animation:rs-arrive .2s ease-out}"+
    ".rs-pan[hidden]{display:none}"+
    ".rs-saisie{display:flex;align-items:center;gap:.4rem;margin-bottom:.45rem;font-size:1rem;color:var(--muted)}"+
    ".rs-saisie .rs-sym{font-size:1.5rem;font-weight:800;color:var(--rs-op);min-width:1.1rem;text-align:center}"+
    ".rs-val{min-width:3.4rem;padding:.12rem .5rem;border:2px dashed var(--btn);border-radius:10px;color:var(--ink);font-size:1.35rem;font-weight:700;text-align:center}"+
    ".rs-val.rs-vide{color:var(--muted)}"+
    ".rs-saisie .rs-txt{flex:1;font-size:.82rem;line-height:1.15}"+
    ".rs-saisie button{min-height:2.6rem;padding:0 .8rem;border-radius:12px;font-weight:800}"+
    ".rs-saisie button.rs-pm{padding:0 .55rem;background:transparent;color:var(--ink);border-color:var(--line)}"+
    ".rs-idees{display:flex;flex-wrap:wrap;gap:.35rem;margin-bottom:.45rem}"+
    ".rs-idees button{min-height:2.5rem;min-width:2.9rem;padding:0 .7rem;font-size:1.15rem;font-weight:700;background:transparent;color:var(--accent);border:2px solid var(--accent);border-radius:999px}"+
    ".rs-idees button:active{background:var(--accent);color:var(--btn-text)}"+
    ".rs-pave{display:grid;grid-template-columns:repeat(6,1fr);gap:.3rem}"+
    ".rs-pave button{min-height:2.55rem;padding:0;font-size:1.2rem;font-weight:700;background:#222b4d;color:var(--ink);border:0;border-radius:10px}"+
    ".rs-pave button:active{filter:brightness(1.4)}"+
    ".rs-pave button.rs-x{background:#3b3f7a;font-style:italic}"+
    ".rs-bas{display:flex;align-items:center;gap:.4rem;margin-top:.55rem;flex-wrap:wrap}"+
    ".rs-bas button{min-height:2.5rem;padding:0 .75rem;font-size:.92rem;background:transparent;color:var(--ink);border:1px solid var(--line);border-radius:12px}"+
    ".rs-bas button[disabled]{opacity:.35}"+
    ".rs-compte{margin-left:auto;font-size:.8rem;color:var(--muted)}"+
    ".rs-msg{min-height:0;font-size:.9rem;border-radius:10px}"+
    ".rs-msg:not(:empty){margin-top:.5rem;padding:.45rem .7rem;background:var(--ko-bg);color:var(--ko);animation:rs-arrive .2s ease-out}"+
    ".rs-msg.rs-info:not(:empty){background:rgba(129,140,248,.14);color:#c7d2fe}"+
    ".rs.rs-bloque .rs-ops,.rs.rs-bloque .rs-pan,.rs.rs-bloque .rs-bas{pointer-events:none}"+
    ".rs.rs-termine .rs-ops,.rs.rs-termine .rs-pan,.rs.rs-termine .rs-bas{display:none}"+
    ".rs-corr{display:block;margin-top:.25rem}.rs-corr .rs-cl{display:block}"+
    ".rs-corr .rs-cop{color:#b45309;font-weight:700;font-size:.85em;margin-left:.3em}"+
    "#fb .rs-corr .rs-cop{color:#fbbf24}"+
    "@keyframes rs-pop{from{transform:scale(.2);opacity:0}}"+
    "@keyframes rs-fond{from{opacity:0;filter:blur(3px)}}"+
    "@keyframes rs-arrive{from{opacity:0;transform:translateY(-6px)}}"+
    "@keyframes rs-secoue{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}"+
    ".rs-secoue{animation:rs-secoue .3s}"+
    "@media (prefers-reduced-motion:reduce){.rs *{animation:none!important;transition:none!important}}";
  document.head.appendChild(st);

  // ---------- le widget ----------
  // t = {a, b, c, d} (entiers) : équation a x + b = c x + d
  function tache(t,o){
    o=o||{};
    var e0={g:{x:Q(t.a),c:Q(t.b)},d:{x:Q(t.c),c:Q(t.d)}};
    var max=o.max||MAX_ETAPES;
    return function(z,termine){
      var pile=[e0],ops=[],op=null,saisie={ch:"",neg:false,x:false},debut=Date.now(),occupe=false,fini=false;
      z.className="widget";
      z.innerHTML='<div class="rs">'+
        '<div class="rs-calc" aria-live="polite"></div>'+
        '<div class="rs-ops" role="group" aria-label="Opération à faire des deux côtés">'+
          [["+","ajouter"],["−","soustraire"],["×","multiplier"],["÷","diviser"]].map(function(b){
            return '<button type="button" data-o="'+b[0]+'" aria-label="'+b[1]+'">'+b[0]+'<small>'+b[1]+'</small></button>'}).join("")+'</div>'+
        '<div class="rs-pan" hidden>'+
          '<div class="rs-saisie"><span class="rs-sym"></span><button type="button" class="rs-pm" aria-label="changer le signe">±</button>'+
            '<span class="rs-val"></span><span class="rs-txt"></span><button type="button" class="rs-ok">OK</button></div>'+
          '<div class="rs-idees"></div>'+
          '<div class="rs-pave">'+"1234567890".split("").map(function(c){return '<button type="button" data-k="'+c+'">'+c+'</button>'}).join("")+
            '<button type="button" class="rs-x" data-k="x">x</button><button type="button" data-k="del" aria-label="effacer">⌫</button></div>'+
        '</div>'+
        '<div class="rs-msg" role="status"></div>'+
        '<div class="rs-bas"><button type="button" class="rs-annuler">↶ Annuler</button><button type="button" class="rs-recommencer">⟲ Recommencer</button><span class="rs-compte"></span></div>'+
      '</div>';
      var R=z.querySelector(".rs"),calc=z.querySelector(".rs-calc"),pan=z.querySelector(".rs-pan"),msg=z.querySelector(".rs-msg");
      var $=function(s){return z.querySelector(s)};

      function ligneHTML(e,i,gauche,droite){
        return '<span class="rs-eqv">'+(i?"⇔":"")+'</span><span class="rs-g">'+gauche+'</span><span class="rs-eq">=</span><span class="rs-d">'+droite+'</span>';
      }
      function annotation(op){var et='<i>'+etiquette(op)+'</i>';return '<span></span><span>'+et+'</span><span></span><span>'+et+'</span>'}
      // une ligne trop longue pour l'écran : on diminue sa taille
      function ajuster(l){
        l.style.fontSize="";
        var f=l.classList.contains("rs-cur")?1:.86,n=0;
        var deborde=function(){return [].some.call(l.children,function(c){return c.scrollWidth>c.clientWidth+1})};
        while(deborde()&&n<12){f*=.92;l.style.fontSize=f+"em";n++}
      }
      function dessiner(){
        calc.innerHTML="";
        pile.forEach(function(e,i){
          if(i){var a=document.createElement("div");a.className="rs-a";a.innerHTML=annotation(ops[i-1]);a.style.animation="none";calc.appendChild(a)}
          var l=document.createElement("div");l.className="rs-l"+(i===pile.length-1?" rs-cur":"");
          l.innerHTML=ligneHTML(e,i,membre(e.g),membre(e.d));calc.appendChild(l);
        });
        [].forEach.call(calc.querySelectorAll(".rs-l"),ajuster);
        majBas();
      }
      function majBas(){
        $(".rs-annuler").disabled=pile.length<2;$(".rs-recommencer").disabled=pile.length<2;
        $(".rs-compte").textContent=(pile.length-1)+" étape"+(pile.length>2?"s":"")+" · "+max+" au plus";
      }
      function dire(t,info){msg.className="rs-msg"+(info?" rs-info":"");msg.innerHTML=t||""}

      // ----- saisie de la quantité -----
      function valeur(){
        if(!saisie.ch&&!saisie.x)return null;
        var n=saisie.ch?parseInt(saisie.ch,10):1;
        return Q(saisie.neg?-n:n);
      }
      function majSaisie(){
        var v=$(".rs-val"),vide=!saisie.ch&&!saisie.x;
        v.className="rs-val"+(vide?" rs-vide":"");
        v.textContent=vide?"?":(saisie.neg?"−":"")+(saisie.x&&saisie.ch==="1"?"":saisie.ch)+(saisie.x?"x":"");
      }
      function choisirOp(o2){
        if(op===o2){op=null;pan.hidden=true;saisie={ch:"",neg:false,x:false};majOps();return}
        op=o2;pan.hidden=false;
        if(op==="+"||op==="−")saisie.neg=false;
        if((op==="×"||op==="÷")&&saisie.x){saisie.x=false}
        $(".rs-sym").textContent=op;
        $(".rs-pm").style.display=op==="×"||op==="÷"?"":"none";
        $(".rs-txt").textContent=op==="+"||op==="−"?"des deux côtés":"chaque côté";
        var l=idees(pile[pile.length-1],op);
        $(".rs-idees").innerHTML="";
        l.slice(0,6).forEach(function(p){
          var b=document.createElement("button");b.type="button";b.innerHTML=quantite(p);
          b.addEventListener("click",function(ev){ev.stopPropagation();if(pret())essayer(p)});
          $(".rs-idees").appendChild(b);
        });
        majOps();majSaisie();dire("");
        // le pavé doit se voir en entier (petits écrans)
        try{var r=pan.getBoundingClientRect();if(r.bottom>innerHeight)window.scrollBy({top:r.bottom-innerHeight+8,behavior:"smooth"})}catch(_){}
      }
      function majOps(){[].forEach.call(z.querySelectorAll(".rs-ops button"),function(b){b.className=b.getAttribute("data-o")===op?"rs-choisi":""})}
      function touche(k){
        dire("");
        if(k==="del"){if(saisie.x&&!saisie.ch.length)saisie.x=false;else if(saisie.ch)saisie.ch=saisie.ch.slice(0,-1);else if(saisie.x)saisie.x=false;else saisie.neg=false}
        else if(k==="x"){
          if(op==="×"||op==="÷"){dire("On ne "+(op==="×"?"multiplie":"divise")+" pas par x : x pourrait valoir 0 ! Avec un terme en x, on ajoute ou on soustrait.");secouer();return}
          saisie.x=!saisie.x;
        }
        else if(k==="pm")saisie.neg=!saisie.neg;
        else if(saisie.ch.length<3)saisie.ch=(saisie.ch==="0"?"":saisie.ch)+k;
        majSaisie();
      }
      function secouer(){var v=$(".rs-val");v.classList.remove("rs-secoue");void v.offsetWidth;v.classList.add("rs-secoue")}
      function valider(){
        var v=valeur();
        if(!v){dire("Choisis d’abord un nombre (au pavé ou parmi les idées).");secouer();return}
        var p=op==="+"||op==="−"?{o:op,q:saisie.x?{x:v,c:[0,1]}:{x:[0,1],c:v}}:{o:op,k:v};
        essayer(p);
      }
      // ----- une opération demandée -----
      function essayer(p){
        var e=pile[pile.length-1];
        if(p.q&&nul(p.q.x)&&nul(p.q.c)){dire((p.o==="+"?"Ajouter":"Soustraire")+" 0 ne change rien : choisis autre chose.");secouer();return}
        if(p.k&&nul(p.k)){dire(p.o==="×"?"Multiplier par 0 ? Les deux côtés deviendraient 0 = 0 : on perdrait l’équation !":"Diviser par 0, c’est impossible !");secouer();return}
        if(p.k&&un(p.k)){dire((p.o==="×"?"Multiplier":"Diviser")+" par 1 ne change rien : choisis autre chose.");secouer();return}
        var e2=appliquer(e,p);
        if([e2.g.x,e2.g.c,e2.d.x,e2.d.c].some(trop)){dire("Les nombres deviennent trop grands : essaie autre chose.");secouer();return}
        jouer(e,e2,p);
      }
      function jouer(e,e2,p){
        occupe=true;R.classList.add("rs-bloque");dire("");
        op=null;pan.hidden=true;majOps();saisie={ch:"",neg:false,x:false};
        [].forEach.call(calc.querySelectorAll(".rs-cur"),function(l){l.classList.remove("rs-cur");ajuster(l)});
        // 1. l'opération apparaît des deux côtés
        var l=document.createElement("div");l.className="rs-l rs-cur rs-nouv";
        l.innerHTML=ligneHTML(e2,1,brut(e.g,p),brut(e.d,p));calc.appendChild(l);ajuster(l);
        try{var r=$(".rs-ops").getBoundingClientRect();if(r.bottom>innerHeight)window.scrollBy({top:r.bottom-innerHeight+8,behavior:"smooth"})}catch(_){}
        setTimeout(function(){
          // 2. on simplifie
          var a=document.createElement("div");a.className="rs-a";a.innerHTML=annotation(p);calc.insertBefore(a,l);
          l.classList.remove("rs-nouv");
          l.innerHTML=ligneHTML(e2,1,'<span class="rs-simp">'+membre(e2.g)+'</span>','<span class="rs-simp">'+membre(e2.d)+'</span>');ajuster(l);
          pile.push(e2);ops.push(p);majBas();
          occupe=false;R.classList.remove("rs-bloque");
          var s=resolue(e2);
          if(s)return gagne(s,l);
          if(pile.length-1>=max)return perdu();
          if(nbTermes(e2.g)+nbTermes(e2.d)>nbTermes(e.g)+nbTermes(e.d))dire("C’est juste, mais l’équation se complique… Tu peux annuler (↶).",true);
          else if(pile.length-1===max-2)dire("Attention : plus que 2 étapes pour trouver x.",true);
        },820);
      }
      function sol(s){return "x = "+texte(nombre(s))}
      function gagne(s,l){
        fini=true;l.classList.add("rs-fini");R.classList.add("rs-termine");
        var n=pile.length-1,court=plusCourt(e0)||ops,m=court.length;
        var et=function(k){return k+" étape"+(k>1?"s":"")};
        setTimeout(function(){
          termine(true,sol(s)+" en "+et(n),n>m?"Un chemin plus court ("+et(m)+") : "+correction(e0,court):undefined,
            {verdict:n>m?"Bravo, "+sol(s)+" en "+et(n)+" !":"Bravo, "+sol(s)+" en "+et(n)+" : le plus court !",montrer:n>m});
        },450);
      }
      function perdu(){
        fini=true;R.classList.add("rs-termine");
        var court=plusCourt(e0);
        setTimeout(function(){
          termine(false,"pas résolu en "+max+" étapes","Pas encore résolu après "+max+" étapes. Un chemin possible : "+(court?correction(e0,court):""),
            {verdict:"Trop d’étapes !"});
        },450);
      }
      function annuler(){
        if(pile.length<2)return;
        pile.pop();ops.pop();dessiner();dire("");op=null;pan.hidden=true;majOps();
      }
      function recommencer(){pile=[e0];ops=[];dessiner();dire("");op=null;pan.hidden=true;majOps()}
      function pret(){return !occupe&&!fini&&Date.now()-debut>400}

      // ----- événements (au doigt : de simples touchers ; les clics ne remontent pas jusqu'à la page) -----
      z.addEventListener("click",function(ev){
        var b=ev.target.closest("button");if(!b||!z.contains(b))return;
        ev.stopPropagation();
        if(!pret()||b.closest(".rs-idees"))return;
        if(b.hasAttribute("data-o"))return choisirOp(b.getAttribute("data-o"));
        if(b.hasAttribute("data-k"))return touche(b.getAttribute("data-k"));
        if(b.classList.contains("rs-pm"))return touche("pm");
        if(b.classList.contains("rs-ok"))return valider();
        if(b.classList.contains("rs-annuler"))return annuler();
        if(b.classList.contains("rs-recommencer"))return recommencer();
      });
      // au clavier (ordinateur) : + − * / pour l'opération, chiffres, x, Retour arrière, Entrée
      function clavier(ev){
        if(!document.body.contains(z)||!z.querySelector(".rs")){document.removeEventListener("keydown",clavier);return}
        if(!pret()||ev.ctrlKey||ev.metaKey||ev.altKey)return;
        var k=ev.key,o2={"+":"+","-":"−","*":"×","/":"÷",":":"÷"}[k];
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
    };
  }

  // ---------- question complète ----------
  // a x + b = c x + d ; o.consigne : texte avant l'équation (par défaut « Résous à ta façon »)
  function question(a,b,c,d,o){
    o=o||{};
    var e0={g:{x:Q(a),c:Q(b)},d:{x:Q(c),c:Q(d)}};
    var s=div(sub(Q(d),Q(b)),Q(a-c)),ch=plusCourt(e0)||[];
    return { q:(o.consigne||"Résous à ta façon")+'<span class="rs-enonce"> : '+H.nw(equation(e0))+'</span>',
             widget:tache({a:a,b:b,c:c,d:d},o), r:"x = "+nombre(s),
             correction:"Un chemin le plus court : "+correction(e0,ch),
             solution:s, court:ch.length };
  }

  window.RESOUDRE={tache:tache,question:question,MAX_ETAPES:MAX_ETAPES,
    // outils (pour les tests)
    _:{Q:Q,appliquer:appliquer,resolue:resolue,plusCourt:plusCourt,equation:equation,membre:membre,idees:idees,texte:texte}};
})();
