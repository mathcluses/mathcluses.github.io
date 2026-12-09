// ============================================================================
//  CALCUL LITTÉRAL ET ÉQUATIONS EN ÉTAPES (5e, 4e)
//  À charger après flash.js et fractions-calcul.js. Donne window.ALG.
//  Une expression du 2nd degré au plus est un tableau [c2, c1, c0] : c2 x² + c1 x + c0.
//  Pour reconnaître une ligne fausse, chaque ligne a une « valeur » :
//   • expression : sa valeur pour x = 1,37 (deux écritures égales ont la même valeur) ;
//   • équation   : sa solution (deux équations équivalentes ont la même solution).
// ============================================================================
(function(){
  var H=FLASH.outils,R=FRAC,X0=1.37;
  function moins(s){return String(s).replace(/-/g,"−")}
  // un terme c·x^p bien écrit, avec son signe si ce n'est pas le premier
  function terme(c,p,premier,v){
    v=v||"x";if(c===0)return "";
    var a=Math.abs(c),lettre=p===0?"":p===1?v:v+"²";
    var corps=(a===1&&p>0?"":String(a))+lettre;
    if(premier)return (c<0?"−":"")+corps;
    return (c<0?" − ":" + ")+corps;
  }
  // [c2, c1, c0] → « 3x² − 2x + 5 »
  function poly(P,v){
    var s="",deg=[[P[0],2],[P[1],1],[P[2],0]];
    deg.forEach(function(d){if(d[0]!==0){s+=terme(d[0],d[1],s==="",v)}});
    return s||"0";
  }
  function lin(a,b,v){return poly([0,a,b],v)}
  function valeur(P,x){x=x===undefined?X0:x;return P[0]*x*x+P[1]*x+P[2]}
  // un facteur entre parenthèses : (2x + 3)
  function par(a,b,v){return "("+lin(a,b,v)+")"}
  // nombre écrit avec −, et entre parenthèses s'il est négatif
  function n(x){return moins(H.nb(x))}
  function np(x){return x<0?"("+n(x)+")":n(x)}

  // ----- Équation a·x + b = c·x + d, résolue en étapes -----
  function solution(a,b,c,d){return a===c?null:(d-b)/(a-c)}
  function eq(a,b,c,d,v){return lin(a,b,v)+" = "+lin(c,d,v)}
  function etapesEquation(a,b,c,d,v){
    v=v||"x";var et=[],sol=solution(a,b,c,d);
    if(c!==0){
      var A=a-c;
      et.push(R.etape((c>0?"On enlève "+lin(c,0,v):"On ajoute "+lin(-c,0,v))+" des deux côtés",[eq(A,b,0,d,v),sol],[
        [eq(a+c,b,0,d,v),solution(a+c,b,0,d)],[eq(A,b,0,d+c,v),solution(A,b,0,d+c)],[eq(a,b-c,0,d,v),solution(a,b-c,0,d)],
        [eq(-A,b,0,d,v),solution(-A,b,0,d)],[eq(A,b,0,-d,v),solution(A,b,0,-d)],[eq(A+1||A+2,b,0,d,v),solution(A+1||A+2,b,0,d)],[eq(A,-b,0,d,v),solution(A,-b,0,d)]],
        "On veut les "+v+" d’un seul côté : "+lin(a,0,v)+(c>0?" − ":" + ")+lin(Math.abs(c),0,v)+" = "+lin(A,0,v)+".",{avant:"⇔"}));
      a=A;c=0;
    }
    if(b!==0){
      et.push(R.etape((b>0?"On enlève "+b:"On ajoute "+(-b))+" des deux côtés",[eq(a,0,0,d-b,v),sol],[
        [eq(a,0,0,d+b,v),solution(a,0,0,d+b)],[eq(a,0,0,b-d,v),solution(a,0,0,b-d)],[eq(a,0,0,d*b,v),solution(a,0,0,d*b)],
        [eq(a-b,0,0,d,v),solution(a-b,0,0,d)],[eq(a,0,0,d-b+1,v),solution(a,0,0,d-b+1)],[eq(-a,0,0,d-b,v),solution(-a,0,0,d-b)],[eq(a,0,0,d-2*b,v),solution(a,0,0,d-2*b)],[eq(a,0,0,d-b-1,v),solution(a,0,0,d-b-1)]],
        (b>0?"On soustrait "+b:"On ajoute "+(-b))+" de chaque côté : "+n(d)+(b>0?" − "+b:" + "+(-b))+" = "+n(d-b)+".",{avant:"⇔"}));
      d=d-b;b=0;
    }
    if(a!==1){
      var f=R.red([d,a]),txt=v+" = "+R.ecr(f,true);
      var faux=[[v+" = "+n(d-a),d-a],[v+" = "+R.ecr(R.red([a,d||1]),true),d?a/d:null],[v+" = "+n(d*a),d*a],[v+" = "+R.ecr([-f[0],f[1]],true),-d/a],[v+" = "+n(d+a),d+a]];
      et.push(R.etape("On divise les deux côtés par "+np(a),[txt,sol],faux,
        lin(a,0,v)+" = "+n(d)+" : "+v+" = "+F(n(d),n(a))+" = "+R.ecr(f,true)+".",{avant:"⇔"}));
    }
    return et;
  }
  function F(a,b){return H.frac(a,b)}

  // ----- Double distributivité (a x + b)(c x + d), en étapes -----
  function etapesDouble(a,b,c,d,v){
    v=v||"x";var P=[a*c,a*d+b*c,b*d],val=valeur(P),et=[];
    var quatre=function(t1,t2,t3,t4){   // a·c x² + a·d x + b·c x + b·d, sans réduire
      var s=terme(t1,2,true,v)+terme(t2,1,false,v)+terme(t3,1,false,v)+terme(t4,0,false,v);
      return s.replace(/^\s*\+\s*/,"");
    };
    var x=X0;
    et.push(R.etape("Chaque terme de la 1re parenthèse multiplie chaque terme de la 2e",[quatre(a*c,a*d,b*c,b*d),val],[
      [quatre(a*c,0,0,b*d),a*c*x*x+b*d],                                     // seulement « premier × premier, dernier × dernier »
      [quatre(a*c,a*d,b*c,0)+terme(b+d,0,false,v),a*c*x*x+(a*d+b*c)*x+b+d],  // b + d au lieu de b × d
      [quatre(a+c,a*d,b*c,b*d).replace(/^/,""),(a+c)*x*x+(a*d+b*c)*x+b*d],
      [quatre(a*c,a*d,-b*c,b*d),a*c*x*x+(a*d-b*c)*x+b*d],
      [quatre(a*c,a+d,b+c,b*d),a*c*x*x+(a+d+b+c)*x+b*d]],
      "("+lin(a,b,v)+")("+lin(c,d,v)+") = "+moins(a)+v+" × "+moins(c)+v+" + "+moins(a)+v+" × "+np(d)+" + "+np(b)+" × "+moins(c)+v+" + "+np(b)+" × "+np(d)+"."));
    et.push(R.etape("On réduit (on regroupe les termes en "+v+")",[poly(P,v),val],[
      [poly([P[0],a*d-b*c,P[2]],v),valeur([P[0],a*d-b*c,P[2]])],[poly([P[0],P[1]+1,P[2]],v),valeur([P[0],P[1]+1,P[2]])],
      [poly([0,P[0]+P[1],P[2]],v),valeur([0,P[0]+P[1],P[2]])],[poly([P[0],P[1],-P[2]],v),valeur([P[0],P[1],-P[2]])],
      [poly([P[0]+P[1],0,P[2]],v),valeur([P[0]+P[1],0,P[2]])]],
      moins(a*d)+v+" + "+np(b*c)+v+" = "+lin(P[1],0,v)+"."));
    return et;
  }

  window.ALG={terme:terme,poly:poly,lin:lin,valeur:valeur,par:par,n:n,np:np,moins:moins,
    solution:solution,eq:eq,etapesEquation:etapesEquation,etapesDouble:etapesDouble,X0:X0};
})();
