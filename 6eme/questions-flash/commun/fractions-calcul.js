// ============================================================================
//  CALCULS SUR LES FRACTIONS EN PLUSIEURS ÉTAPES (5e, 4e)
//  À charger après flash.js : <script src="…/commun/fractions-calcul.js"></script>
//  Donne window.FRAC : des générateurs de questions « en étapes » (voir H.etapes dans flash.js) et
//  des outils pour les fractions avec signe (4e).
//
//  Une étape propose 4 lignes de calcul : la bonne et 3 erreurs typiques. Une erreur n'est gardée que si
//  sa VALEUR est différente de la bonne (une ligne juste mais écrite autrement ne peut pas être « fausse »).
//
//  Fractions : des couples [numérateur, dénominateur] (dénominateur > 0, le signe est au numérateur).
// ============================================================================
(function(){
  var H=FLASH.outils, F=H.frac;
  function pgcd(a,b){return H.pgcd(a,b)}
  function ppcm(a,b){return a/pgcd(a,b)*b}
  function red(f){var n=f[0],d=f[1];if(d<0){n=-n;d=-d}var g=pgcd(n,d)||1;return [n/g,d/g]}
  function val(f){return f[0]/f[1]}
  // écriture d'une fraction avec signe ; ent : un entier quand elle tombe juste (6/3 → 2)
  function ecr(f,ent){return H.fracS(f[0],f[1],ent)}
  // un terme précédé de son opération : « + 3/4 », « − 3/4 » ; un nombre négatif après + ou − est mis entre parenthèses
  function terme(o,f,ent){var t=ecr(f,ent);return (o==="+"?" + ":o==="−"?" − ":" "+o+" ")+(f[0]<0?"("+t+")":t)}
  function egal(a,b){return Math.abs(a-b)<1e-9}

  // Une étape : bon = [html, valeur] ; candidats = [[html, valeur], …] (valeur null : étape sans valeur, comparée au texte)
  // Les candidats de même valeur que la bonne réponse (ou en double) sont écartés.
  function etape(consigne,bon,candidats,aide,o){
    o=o||{};
    var vus=[bon],faux=[];
    candidats.forEach(function(c){
      if(!c||c[0]===undefined)return;
      if(vus.some(function(v){return v[0]===c[0]||(c[1]!==null&&v[1]!==null&&egal(v[1],c[1]))}))return;
      vus.push(c);faux.push(c[0]);
    });
    var e={consigne:consigne,r:bon[0],faux:faux,aide:aide,v:bon[1]};   // v : valeur de la bonne ligne (pour les tests)
    if(o.avant!==undefined)e.avant=o.avant;
    if(o.texte)e.texte=o.texte;
    return e;
  }
  // Question « en étapes » : énoncé, liste des étapes, chaîne complète pour la correction
  function question(depart,etapes,consigne){
    var chaine=depart+etapes.filter(function(e){return e.avant!==""}).map(function(e){return " "+(e.avant||"=")+" "+e.r}).join("");
    var fin=etapes[etapes.length-1];
    return { q:(consigne||"Calcule :")+" "+H.nw(depart), widget:H.etapes(etapes), r:fin.r, correction:chaine,
             liste:etapes };
  }

  // ----- Étape « choisir le plus petit dénominateur commun » -----
  function etapeDenominateur(b,d){
    var L=ppcm(b,d),M=Math.max(b,d),m=Math.min(b,d);
    var cand=[b+d,M,m,Math.abs(b-d),L/2,L+m,2*M+1,L-1,L+1].filter(function(x){return x>1&&x%1===0&&(x%b||x%d)});
    var e=etape("Quel est le plus petit dénominateur commun ?",[String(L),null],cand.map(function(x){return [String(x),null]}),
      "Il faut un multiple de "+b+" et de "+d+" : le plus petit est "+L+"."+(L===M?" ("+M+" est déjà un multiple de "+m+".)":""),
      {avant:"",texte:"Dénominateur commun : "+L});
    return e;
  }
  // ----- Étape « simplifier » (si possible) : renvoie null si la fraction est irréductible -----
  function etapeSimplifier(f){
    var r=red(f),g=Math.abs(f[0]/r[0])||1;
    if(g===1||f[0]===0)return null;
    var n=f[0],d=f[1],v=val(f),cand=[];
    cand.push([ecr([n/g,d]),n/g/d]);                         // seulement le numérateur divisé
    cand.push([ecr([n,d/g]),n*g/d]);                         // seulement le dénominateur divisé
    cand.push([ecr([r[1]*(n<0?-1:1),Math.abs(r[0])],true),r[1]/r[0]]);   // à l'envers
    cand.push([ecr([n-g,d-g],true),(n-g)/(d-g)]);            // on a soustrait au lieu de diviser
    cand.push([ecr([r[0]+1,r[1]],true),(r[0]+1)/r[1]]);
    cand.push([ecr([r[0],r[1]+1],true),r[0]/(r[1]+1)]);
    cand.push([ecr([-r[0],r[1]],true),-v]);
    return etape("On simplifie",[ecr(r,true),v],cand,
      "On divise le numérateur et le dénominateur par "+g+" : "+ecr(f)+" = "+ecr(r,true)+".");
  }

  // ----- Somme ou différence de deux fractions : a/b ± c/d -----
  // opt.denominateur : false pour ne pas demander le dénominateur commun (déjà vu)
  // renvoie la liste des étapes et le résultat (fraction irréductible)
  function etapesSomme(t1,o,t2,opt){
    opt=opt||{};
    var a=t1[0],b=t1[1],c=t2[0],d=t2[1],s=o==="+"?1:-1;
    var L=ppcm(b,d),ka=L/b,kc=L/d,A=a*ka,C=c*kc,N=A+s*C,v=a/b+s*c/d,et=[];
    if(b!==d){
      if(opt.denominateur!==false)et.push(etapeDenominateur(b,d));
      var cand=[
        [ecr([a,L])+terme(o,[c,L]), a/L+s*c/L],                                  // numérateurs pas changés
        [ecr([a+L-b,L])+terme(o,[c+L-d,L]), (a+L-b)/L+s*(c+L-d)/L],              // on a ajouté au lieu de multiplier
        [ecr([a*kc,L])+terme(o,[c*ka,L]), a*kc/L+s*c*ka/L],                      // facteurs inversés
        ka!==1?[ecr([a,L])+terme(o,[C,L]), a/L+s*C/L]:null,                      // une seule fraction transformée
        kc!==1?[ecr([A,L])+terme(o,[c,L]), A/L+s*c/L]:null,
        [ecr([A+1,L])+terme(o,[C,L]), (A+1)/L+s*C/L],
        [ecr([A,L])+terme(o,[C+1,L]), A/L+s*(C+1)/L],
        [ecr([A+2,L])+terme(o,[C,L]), (A+2)/L+s*C/L],
        [ecr([A,L])+terme(o,[C+2,L]), A/L+s*(C+2)/L],
        [ecr([A,2*L])+terme(o,[C,2*L]), A/(2*L)+s*C/(2*L)],
        [ecr([A-1,L])+terme(o,[C,L]), (A-1)/L+s*C/L]
      ];
      var aide=(ka!==1?F(a<0?"−"+(-a)+" × "+ka:a+" × "+ka,b+" × "+ka)+" = "+ecr([A,L]):ecr([a,b])+" garde le dénominateur "+L)+
           " et "+(kc!==1?F(c+" × "+kc,d+" × "+kc)+" = "+ecr([C,L]):ecr([c,d])+" garde le dénominateur "+L)+".";
      et.push(etape("On met les deux fractions sur "+L,[ecr([A,L])+terme(o,[C,L]),v],cand,
        "On multiplie le numérateur ET le dénominateur par le même nombre : "+aide));
    }
    var res=[N,L];
    et.push(etape(b!==d?"Même dénominateur : on "+(s>0?"additionne":"soustrait")+" les numérateurs":"On "+(s>0?"additionne":"soustrait")+" les numérateurs",
      [ecr(res,false),v],[
        [ecr([A+s*C,2*L]),(A+s*C)/(2*L)],                                         // dénominateurs ajoutés aussi
        [ecr([A-s*C,L]),(A-s*C)/L],                                               // mauvaise opération
        [ecr([a+s*c,L]),(a+s*c)/L],
        [ecr([-N,L]),-N/L],                                                        // erreur de signe
        [ecr([N+1,L]),(N+1)/L],[ecr([N-1,L]),(N-1)/L],
        [ecr([a+s*c,b+d]),(a+s*c)/(b+d)]
      ],("On garde le dénominateur "+L+" et on "+(s>0?"additionne":"soustrait")+" les numérateurs : "+A+(s>0?" + ":" − ")+(C<0?"("+C+")":C)+" = "+N+".").replace(/-/g,"−")));
    var simp=etapeSimplifier(res);
    if(simp)et.push(simp);
    return {etapes:et,resultat:red(res)};
  }

  // ----- Entier ± fraction, fraction ± entier : 2 + 3/5, 1 − 6/7, 7/4 − 1 -----
  function etapesEntier(n,o,f,entierDevant){
    var b=f[1],s=o==="+"?1:-1,nb=n*b,et=[];
    var g=entierDevant?[nb,b]:f, dr=entierDevant?f:[nb,b];        // gauche et droite après transformation
    var v=entierDevant?n+s*val(f):val(f)+s*n;
    var html=ecr(g)+terme(o,dr);
    var faux1=entierDevant?[ecr([n,b])+terme(o,f),n/b+s*val(f)]:[ecr(f)+terme(o,[n,b]),val(f)+s*n/b];
    var faux2=entierDevant?[ecr([n+b,b])+terme(o,f),(n+b)/b+s*val(f)]:[ecr(f)+terme(o,[n+b,b]),val(f)+s*(n+b)/b];
    et.push(etape("On écrit "+n+" avec le dénominateur "+b,[html,v],[faux1,faux2,
      entierDevant?[ecr([n*f[0],b])+terme(o,f),n*f[0]/b+s*val(f)]:[ecr(f)+terme(o,[n*f[0],b]),val(f)+s*n*f[0]/b],
      entierDevant?[ecr([nb+1,b])+terme(o,f),(nb+1)/b+s*val(f)]:[ecr(f)+terme(o,[nb+1,b]),val(f)+s*(nb+1)/b],
      entierDevant?[ecr([nb-1,b])+terme(o,f),(nb-1)/b+s*val(f)]:[ecr(f)+terme(o,[nb-1,b]),val(f)+s*(nb-1)/b],
      entierDevant?[ecr([n,1])+terme(o,[f[0]+n,b]),n+s*(f[0]+n)/b]:[ecr([f[0]+n,b])+terme(o,[n,1]),(f[0]+n)/b+s*n],
      entierDevant?[ecr([nb,b*b])+terme(o,f),nb/(b*b)+s*val(f)]:[ecr(f)+terme(o,[nb,b*b]),val(f)+s*nb/(b*b)],
      entierDevant?[ecr([nb+2,b])+terme(o,f),(nb+2)/b+s*val(f)]:[ecr(f)+terme(o,[nb+2,b]),val(f)+s*(nb+2)/b],
      entierDevant?[ecr([nb,2*b])+terme(o,f),nb/(2*b)+s*val(f)]:[ecr(f)+terme(o,[nb,2*b]),val(f)+s*nb/(2*b)],
      entierDevant?[ecr([nb,b])+terme(o,[f[0],2*b]),n+s*f[0]/(2*b)]:[ecr([f[0],2*b])+terme(o,[nb,b]),f[0]/(2*b)+s*n]],
      n+" = "+F(n+" × "+b,b)+" = "+ecr([nb,b])+"."));
    var N=entierDevant?nb+s*f[0]:f[0]+s*nb;
    et.push(etape("On "+(s>0?"additionne":"soustrait")+" les numérateurs",[ecr([N,b]),v],[
      [ecr(entierDevant?[n+s*f[0],b]:[f[0]+s*n,b]),(entierDevant?n+s*f[0]:f[0]+s*n)/b],
      [ecr([N,2*b]),N/(2*b)],[ecr([-N,b]),-N/b],[ecr([N+1,b]),(N+1)/b],[ecr([N-1,b]),(N-1)/b]],
      ("On garde le dénominateur "+b+" : "+(entierDevant?nb+(s>0?" + ":" − ")+f[0]:f[0]+(s>0?" + ":" − ")+nb)+" = "+N+".").replace(/-/g,"−")));
    var simp=etapeSimplifier([N,b]);if(simp)et.push(simp);
    return {etapes:et,resultat:red([N,b])};
  }

  // ----- Produit de deux fractions (avec simplification) : a/b × c/d -----
  function etapesProduit(t1,t2){
    var a=t1[0],b=t1[1],c=t2[0],d=t2[1],v=a*c/(b*d),et=[];
    var signe=(a*c<0)?"−":"",A=Math.abs(a),C=Math.abs(c);
    var une=function(n1,n2,d1,d2,sg){return (sg?'<span class="nw">−&#8202;':'')+F(n1+" × "+n2,d1+" × "+d2)+(sg?'</span>':'')};
    et.push(etape("On multiplie les numérateurs entre eux et les dénominateurs entre eux",[une(A,C,b,d,signe),v],[
      [une(A,d,b,C,signe),A*d/(b*C)*(signe?-1:1)],                  // en croix
      [F(A+" + "+C,b+" + "+d),(A+C)/(b+d)*(signe?-1:1)],
      [une(A,C,b,d,!signe),-v],                                         // erreur de signe
      [(signe?'<span class="nw">−&#8202;':'')+F(A+" × "+C,b+d)+(signe?'</span>':''),A*C/(b+d)*(signe?-1:1)],
      [une(A,C,b,d+1,signe),A*C/(b*(d+1))*(signe?-1:1)],
      [une(A+1,C,b,d,signe),(A+1)*C/(b*d)*(signe?-1:1)],
      [une(C,b,A,d,signe),C*b/(A*d)*(signe?-1:1)],
      [(signe?'<span class="nw">−&#8202;':'')+F(A+" + "+C,b+" × "+d)+(signe?'</span>':''),(A+C)/(b*d)*(signe?-1:1)]
    ],"Le produit de deux fractions : "+F("numérateur × numérateur","dénominateur × dénominateur")+(signe?" ; un seul facteur négatif : le produit est négatif.":a<0&&c<0?" ; deux facteurs négatifs : le produit est positif.":"."),
    {}));
    var r=red([a*c,b*d]);
    et.push(etape("On calcule et on donne la fraction la plus simple",[ecr(r,true),v],[
      [ecr([-r[0],r[1]],true),-v],[ecr([a*d,b*c],true),a*d/(b*c)],[ecr([r[0]+1,r[1]],true),(r[0]+1)/r[1]],
      [ecr([a*c,b+d],true),a*c/(b+d)],[ecr([r[0],r[1]+1],true),r[0]/(r[1]+1)],[ecr([r[1],r[0]],true),r[1]/r[0]]],
      F(A+" × "+C,b+" × "+d)+" = "+F(A*C,b*d)+(pgcd(a*c,b*d)>1?" = "+ecr([Math.abs(r[0]),r[1]],true)+" (on simplifie par "+pgcd(a*c,b*d)+")":"")+"."));
    return {etapes:et,resultat:r};
  }

  // ----- Quotient de deux fractions : a/b ÷ c/d = a/b × d/c -----
  function etapesQuotient(t1,t2){
    var a=t1[0],b=t1[1],c=t2[0],d=t2[1],v=(a/b)/(c/d),et=[];
    var inv=c<0?[-d,-c]:[d,c];                                       // inverse de c/d, signe au numérateur
    et.push(etape(d===1?"Diviser par "+Math.abs(c)+", c’est multiplier par son inverse":"Diviser par une fraction, c’est multiplier par son inverse",[ecr(t1)+terme("×",inv,true),v],[
      [ecr(t1)+terme("×",t2,true),a/b*c/d],
      [ecr(c<0?[-b,-a]:[b,a],true)+terme("×",inv,true),b/a*d/c],
      [ecr(c<0?[-b,-a]:[b,a],true)+terme("×",t2,true),b/a*c/d],
      [ecr(t1)+terme("×",[-inv[0],inv[1]],true),-v]
    ],"L’inverse de "+ecr(t2,true)+" est "+ecr(inv,true)+" : "+ecr(t1)+" ÷ "+(c<0?"("+ecr(t2,true)+")":ecr(t2,true))+" = "+ecr(t1)+terme("×",inv,true)+"."));
    var p=etapesProduit(t1,inv);
    return {etapes:et.concat(p.etapes),resultat:p.resultat};
  }

  // ----- Propositions de fractions avec signe (QCM en une étape, 4e) -----
  // bonne : [n, d] ; pieges : [[n, d], …] ; renvoie { choix, r } prêts pour le moteur
  function choixSignes(h,bonne,pieges,nb){
    var b=red(bonne),v=val(b),liste=[[ecr(b,true),v]];
    var cand=(pieges||[]).concat([[-b[0],b[1]],[b[0]+1,b[1]],[b[0]-1,b[1]],[b[0],b[1]+1],[b[1],b[0]],[-b[1],b[0]],[b[0]*2,b[1]],[b[0]+2,b[1]],[b[0],b[1]+2]]);
    cand.forEach(function(c){
      if(!c[1])return;var r=red(c),vv=val(r);
      if(liste.some(function(x){return egal(x[1],vv)||x[0]===ecr(r,true)}))return;
      liste.push([ecr(r,true),vv]);
    });
    var n=nb||h.rnd(6,8);
    return {choix:H.melange(liste.slice(0,n).map(function(x){return x[0]})),r:liste[0][0]};
  }

  window.FRAC={pgcd:pgcd,ppcm:ppcm,red:red,val:val,ecr:ecr,terme:terme,etape:etape,question:question,
    etapeDenominateur:etapeDenominateur,etapeSimplifier:etapeSimplifier,etapesSomme:etapesSomme,etapesEntier:etapesEntier,
    etapesProduit:etapesProduit,etapesQuotient:etapesQuotient,choixSignes:choixSignes};
})();
