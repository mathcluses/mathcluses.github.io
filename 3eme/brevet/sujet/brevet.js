// ============================================================================
//  BREVET (DNB) : GÉNÉRATEUR DE SUJETS D’ENTRAÎNEMENT — PARTIE 2 « RAISONNEMENT ET RÉSOLUTION DE PROBLÈMES »
//  Format de la session 2026 : partie 2 sur 14 points (dont 2 points pour la clarté des raisonnements
//  et la qualité de la rédaction), 1 h 40, calculatrice autorisée. La partie 1 (automatismes,
//  6 points, 20 min, sans calculatrice) est traitée ailleurs.
//
//  Chaque MODÈLE d’exercice est une fonction qui tire des valeurs au hasard (avec le générateur
//  reproductible R) et renvoie : { id, theme, titre, poids, enonce (HTML), corrige (HTML), params, rep }.
//    • poids  : importance de l’exercice (sert à répartir le barème)
//    • params : les valeurs tirées (le test automatique recalcule les réponses à partir d’elles)
//    • rep    : les réponses clés (aussi écrites dans le corrigé, dans des <b class="rep" data-k data-v>)
//  Pour ajouter un modèle : écrire la fonction puis l’ajouter dans THEMES (en bas du fichier).
// ============================================================================
(function(){
"use strict";

// ---------------------------------------------------------------- hasard reproductible
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
var R=mulberry32(1);
function ent(a,b){return a+Math.floor(R()*(b-a+1))}
function choix(t){return t[Math.floor(R()*t.length)]}
function melange(t){t=t.slice();for(var i=t.length-1;i>0;i--){var j=Math.floor(R()*(i+1));var x=t[i];t[i]=t[j];t[j]=x}return t}

// ---------------------------------------------------------------- nombres
function arr(x,d){var p=Math.pow(10,d);return (x<0?-1:1)*Math.round(Math.abs(x)*p+1e-7)/p}
function propre(x){return arr(x,6)}
// écriture française : virgule, espace fine pour les milliers (à partir de 10 000), signe moins typographique
function nf(x,d){
  if(d===undefined)d=6;
  var r=arr(x,d);if(r===0)r=0;
  var neg=r<0,s=Math.abs(r).toFixed(d);
  if(s.indexOf(".")>=0)s=s.replace(/0+$/,"").replace(/\.$/,"");
  var p=s.split("."),ip=p[0];
  if(ip.length>=4)ip=ip.replace(/\B(?=(\d{3})+(?!\d))/g,"\u202f");
  return (neg?"−":"")+ip+(p[1]?","+p[1]:"");
}
function par(x,d){return x<0?"("+nf(x,d)+")":nf(x,d)}           // nombre entre parenthèses s’il est négatif
function eg(x,d){return Math.abs(arr(x,d)-x)<1e-9?"=":"≈"}       // « = » si la valeur est exacte, sinon « ≈ »
function euro(x){x=arr(x,2);return (Math.abs(x-Math.round(x))<1e-9?nf(x):x.toFixed(2).replace(".",","))+" €"}
function px(x){return x.toFixed(2).replace(".",",")}
function pgcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){var t=a%b;a=b;b=t}return a}
function fr(n,d){return '<span class="fr"><span>'+n+'</span><span>'+d+'</span></span>'}  // fraction écrite telle quelle
function frac(n,d){                                                // fraction simplifiée
  if(d<0){n=-n;d=-d}var g=pgcd(n,d)||1;n/=g;d/=g;
  if(d===1)return nf(n);
  return (n<0?"−":"")+fr(nf(Math.abs(n)),nf(d));
}
function fracTxt(n,d){if(d<0){n=-n;d=-d}var g=pgcd(n,d)||1;return (n/g)+"/"+(d/g)}
function ang(t){return '<span class="ang">'+t+'</span>'}
function rep(k,v,html){return '<b class="rep" data-k="'+k+'" data-v="'+(typeof v==="string"?v:JSON.stringify(v))+'">'+html+'</b>'}
function point(p){return nf(p)+(p<2?" point":" points")}
function hm(min){min=Math.round(min);var h=Math.floor(min/60),m=min%60;return h===0?m+" min":(m===0?h+" h":h+" h "+(m<10?"0":"")+m+" min")}
function estPremier(n){if(n<2)return false;for(var i=2;i*i<=n;i++)if(n%i===0)return false;return true}
function decompose(n){var f=[],d=2;while(n>1){if(n%d===0){var e=0;while(n%d===0){n/=d;e++}f.push([d,e])}d++}return f}
function ecritDec(f){return f.map(function(x){return x[0]+(x[1]>1?"<sup>"+x[1]+"</sup>":"")}).join(" × ")}
function prenom(){return choix(["Léa","Hugo","Inès","Nathan","Chloé","Malik","Jade","Tom","Lina","Yanis","Emma","Noah","Sarah","Adam","Camille","Rayan"])}
function deuxPrenoms(){var a=prenom(),b;do{b=prenom()}while(b===a);return [a,b]}

// ---------------------------------------------------------------- mise en forme des questions
// Q([ ["texte de la question 1", ["sous-question a", "sous-question b"]], ["texte 2"] ]) → HTML numéroté « 1. a) b) »
function Q(liste){
  return liste.map(function(it,i){
    var h='<div class="q"><span class="num">'+(i+1)+'.</span><div class="qt">'+(it[0]||"");
    (it[1]||[]).forEach(function(s,j){h+='<div class="sq"><span class="num">'+"abcdefgh"[j]+')</span><div class="qt">'+s+'</div></div>'});
    return h+'</div></div>';
  }).join("");
}
function tableau(lignes,cls){                     // lignes : tableau de tableaux ; 1re colonne en en-tête
  return '<div class="defile"><table class="tab '+(cls||"")+'">'+lignes.map(function(l){
    return "<tr>"+l.map(function(c,j){return j===0?"<th>"+c+"</th>":"<td>"+c+"</td>"}).join("")+"</tr>"}).join("")+'</table></div>';
}

// ---------------------------------------------------------------- figures SVG
function svg(w,h,inner,cls){return '<svg class="fig '+(cls||"")+'" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" role="img" aria-label="figure">'+inner+'</svg>'}
function f1(x){return Math.round(x*10)/10}
function seg(a,b,ex){return '<line x1="'+f1(a[0])+'" y1="'+f1(a[1])+'" x2="'+f1(b[0])+'" y2="'+f1(b[1])+'" stroke="currentColor" stroke-width="1.6" '+(ex||"")+'/>'}
function txt(p,t,ex){ex=ex||"";   // les attributs de « ex » remplacent ceux par défaut (un attribut en double serait ignoré)
  var def=(/text-anchor/.test(ex)?"":'text-anchor="middle" ')+(/font-size/.test(ex)?"":'font-size="14" ');
  return '<text x="'+f1(p[0])+'" y="'+f1(p[1])+'" '+def+'dominant-baseline="central" fill="currentColor" '+ex+'>'+t+'</text>'}
function poly(pts,ex){return '<polygon points="'+pts.map(function(p){return f1(p[0])+","+f1(p[1])}).join(" ")+'" fill="none" stroke="currentColor" stroke-width="1.6" '+(ex||"")+'/>'}
function pt(p){return '<circle cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r="2.2" fill="currentColor"/>'}
// met des points (repère mathématique, y vers le haut) dans un cadre w×h avec une marge
function cadre(pts,w,h,m){
  var xs=pts.map(function(p){return p[0]}),ys=pts.map(function(p){return p[1]});
  var x0=Math.min.apply(null,xs),x1=Math.max.apply(null,xs),y0=Math.min.apply(null,ys),y1=Math.max.apply(null,ys);
  var s=Math.min((w-2*m)/Math.max(x1-x0,1e-6),(h-2*m)/Math.max(y1-y0,1e-6));
  var ox=(w-(x1-x0)*s)/2,oy=(h-(y1-y0)*s)/2;
  return function(p){return [ox+(p[0]-x0)*s,h-oy-(p[1]-y0)*s]};
}
function eti(P,G,t,d){var dx=P[0]-G[0],dy=P[1]-G[1],n=Math.hypot(dx,dy)||1;d=d||13;return txt([P[0]+dx/n*d,P[1]+dy/n*d],t)}
function milieu(a,b){return [(a[0]+b[0])/2,(a[1]+b[1])/2]}
// étiquette d’un côté [ab], placée du côté opposé au point G
function cote(a,b,G,t,d){var M=milieu(a,b),nx=-(b[1]-a[1]),ny=b[0]-a[0],n=Math.hypot(nx,ny)||1;nx/=n;ny/=n;
  if((G[0]-M[0])*nx+(G[1]-M[1])*ny>0){nx=-nx;ny=-ny}d=d||12;
  return txt([M[0]+nx*d,M[1]+ny*d],t,'font-size="12.5"')}
function angleDroit(S,P,Q,s){s=s||9;var u=[P[0]-S[0],P[1]-S[1]],v=[Q[0]-S[0],Q[1]-S[1]],nu=Math.hypot(u[0],u[1]),nv=Math.hypot(v[0],v[1]);
  u=[u[0]/nu*s,u[1]/nu*s];v=[v[0]/nv*s,v[1]/nv*s];
  return '<polyline points="'+f1(S[0]+u[0])+','+f1(S[1]+u[1])+' '+f1(S[0]+u[0]+v[0])+','+f1(S[1]+u[1]+v[1])+' '+f1(S[0]+v[0])+','+f1(S[1]+v[1])+'" fill="none" stroke="currentColor" stroke-width="1.2"/>'}
function arc(S,P,Q,r){var a1=Math.atan2(P[1]-S[1],P[0]-S[0]),a2=Math.atan2(Q[1]-S[1],Q[0]-S[0]);
  var d=a2-a1;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;
  var A=[S[0]+r*Math.cos(a1),S[1]+r*Math.sin(a1)],B=[S[0]+r*Math.cos(a2),S[1]+r*Math.sin(a2)];
  return '<path d="M'+f1(A[0])+','+f1(A[1])+' A'+r+','+r+' 0 0,'+(d>0?1:0)+' '+f1(B[0])+','+f1(B[1])+'" fill="none" stroke="currentColor" stroke-width="1.2"/>'}
var NONECH='<p class="nb">La figure n’est pas à l’échelle.</p>';

// ---------------------------------------------------------------- blocs Scratch (HTML/CSS)
function sb(cat,html){return '<div class="sb '+cat+'">'+html+'</div>'}
function sbC(cat,html,inner){return '<div class="sb c '+cat+'"><div class="sb-t">'+html+'</div><div class="sb-in">'+inner+'</div><div class="sb-b"></div></div>'}
function ov(t,cls){return '<span class="ov '+(cls||"")+'">'+t+'</span>'}
function scratch(blocs){return '<div class="scratch">'+blocs.join("")+'</div>'}
var DRAPEAU='<span class="drapeau" aria-label="drapeau vert">⚑</span>';

// =====================================================================================
//  MODÈLES D’EXERCICES
// =====================================================================================

// ---------- 1. Triangle rectangle : Pythagore + trigonométrie
function mPythagore(){
  var N=choix([["A","B","C","E"],["R","S","T","U"],["M","N","P","K"],["D","E","F","G"]]);
  var A=N[0],B=N[1],C=N[2],E=N[3];
  var tri,k,ab,bc,ac,an,cands;
  do{
    tri=choix([[3,4,5],[5,12,13],[8,15,17],[7,24,25],[20,21,29],[6,8,10],[9,12,15],[12,16,20]]);
    k=choix([0.5,1,1.5,2,3]);
    if(R()<0.5){ab=tri[0]*k;bc=tri[1]*k}else{ab=tri[1]*k;bc=tri[0]*k}
    ac=tri[2]*k;
    an=Math.atan(bc/ab)*180/Math.PI;
    cands=[15,20,25,30,35,40,45,50,55].filter(function(t){return t<=an-6});
  }while(ac>40||ab<3||bc<3||cands.length===0);
  var th=choix(cands),be=ab*Math.tan(th*Math.PI/180),ec=bc-be,mode=choix(["hyp","cote"]);
  var ctx=choix([
    "On considère la figure ci-dessous.",
    "Un professeur trace la figure ci-dessous au tableau.",
    "La figure ci-dessous représente le plan d’un jardin (les longueurs sont en mètres sur le terrain ; on travaille ici en centimètres sur le plan)."]);
  // figure (B en bas à gauche, A au-dessus, C à droite)
  var t=cadre([[0,0],[0,ab],[bc,0]],330,210,30),PB=t([0,0]),PA=t([0,ab]),PC=t([bc,0]),PE=t([be,0]),G=t([bc/3,ab/3]);
  var g=poly([PA,PB,PC])+seg(PA,PE)+angleDroit(PB,PA,PC)+pt(PE)+
    eti(PA,G,A)+eti(PB,G,B)+eti(PC,G,C)+txt([PE[0],PE[1]+14],E)+
    cote(PA,PB,G,nf(ab)+" cm")+(mode==="hyp"?cote(PB,PC,G,nf(bc)+" cm"):cote(PA,PC,G,nf(ac)+" cm"))+
    arc(PA,PB,PE,26);
  var bis=[(PB[0]-PA[0])/Math.hypot(PB[0]-PA[0],PB[1]-PA[1])+(PE[0]-PA[0])/Math.hypot(PE[0]-PA[0],PE[1]-PA[1]),(PB[1]-PA[1])/Math.hypot(PB[0]-PA[0],PB[1]-PA[1])+(PE[1]-PA[1])/Math.hypot(PE[0]-PA[0],PE[1]-PA[1])];
  var nb=Math.hypot(bis[0],bis[1]);g+=txt([PA[0]+bis[0]/nb*40,PA[1]+bis[1]/nb*40],th+"°",'font-size="12.5"');
  var donnees=mode==="hyp"?A+B+" = "+nf(ab)+" cm et "+B+C+" = "+nf(bc)+" cm":A+B+" = "+nf(ab)+" cm et "+A+C+" = "+nf(ac)+" cm";
  var en='<p>'+ctx+' Le triangle '+A+B+C+' est rectangle en '+B+', avec '+donnees+'. Le point '+E+' appartient au segment ['+B+C+'] et l’angle '+ang(B+A+E)+' mesure '+th+'°.</p>'+
    '<div class="figure">'+svg(330,210,g)+NONECH+'</div>'+
    Q([["Calculer la longueur "+(mode==="hyp"?A+C:B+C)+"."],
       ["Calculer la mesure de l’angle "+ang(B+A+C)+", arrondie au degré."],
       ["",["Calculer la longueur "+B+E+", arrondie au dixième de centimètre.","En déduire une valeur approchée de la longueur "+E+C+"."]]]);
  var c1=mode==="hyp"?
    "Le triangle "+A+B+C+" est rectangle en "+B+". D’après le théorème de Pythagore :<br>"+A+C+"² = "+A+B+"² + "+B+C+"² = "+nf(ab)+"² + "+nf(bc)+"² = "+nf(ab*ab)+" + "+nf(bc*bc)+" = "+nf(ac*ac)+".<br>Donc "+A+C+" = √"+nf(ac*ac)+" = "+rep("lg",ac,nf(ac)+" cm")+"."
   :"Le triangle "+A+B+C+" est rectangle en "+B+", d’hypoténuse ["+A+C+"]. D’après le théorème de Pythagore : "+A+C+"² = "+A+B+"² + "+B+C+"².<br>Donc "+B+C+"² = "+A+C+"² − "+A+B+"² = "+nf(ac)+"² − "+nf(ab)+"² = "+nf(ac*ac)+" − "+nf(ab*ab)+" = "+nf(bc*bc)+".<br>Donc "+B+C+" = √"+nf(bc*bc)+" = "+rep("lg",bc,nf(bc)+" cm")+".";
  var c2=mode==="hyp"?
    "Dans le triangle "+A+B+C+" rectangle en "+B+" : tan("+ang(B+A+C)+") = "+fr("côté opposé","côté adjacent")+" = "+fr(B+C,A+B)+" = "+fr(nf(bc),nf(ab))+".<br>À la calculatrice : "+ang(B+A+C)+" = arctan("+fr(nf(bc),nf(ab))+") "+rep("ang",Math.round(an),"≈ "+Math.round(an)+"°")+"."
   :"Dans le triangle "+A+B+C+" rectangle en "+B+" : cos("+ang(B+A+C)+") = "+fr("côté adjacent","hypoténuse")+" = "+fr(A+B,A+C)+" = "+fr(nf(ab),nf(ac))+".<br>À la calculatrice : "+ang(B+A+C)+" = arccos("+fr(nf(ab),nf(ac))+") "+rep("ang",Math.round(an),"≈ "+Math.round(an)+"°")+".";
  var c3a="Le point "+E+" appartient à ["+B+C+"], donc le triangle "+A+B+E+" est rectangle en "+B+".<br>tan("+ang(B+A+E)+") = "+fr(B+E,A+B)+", donc "+B+E+" = "+A+B+" × tan("+ang(B+A+E)+") = "+nf(ab)+" × tan("+th+"°) "+rep("be",arr(be,1),"≈ "+nf(be,1)+" cm")+".";
  var c3b=E+" appartient au segment ["+B+C+"], donc "+E+C+" = "+B+C+" − "+B+E+" ≈ "+nf(bc)+" − "+nf(be,1)+", soit "+rep("ec",arr(ec,1),E+C+" ≈ "+nf(ec,1)+" cm")+".";
  return {id:"pythagore",theme:"Géométrie",titre:"Triangle rectangle",poids:3,enonce:en,
    corrige:Q([[c1],[c2],["",[c3a,c3b]]]),params:{ab:ab,bc:bc,ac:ac,th:th,mode:mode},
    rep:{lg:mode==="hyp"?ac:bc,ang:Math.round(an),be:arr(be,1),ec:arr(ec,1)}};
}

// ---------- 2. Théorème de Thalès (triangle emboîté ou papillon) et réciproque
function mThales(){
  var N=choix([["A","B","C","D","E","F","G"],["O","M","N","P","R","S","T"],["S","T","U","V","W","K","L"]]);
  var A=N[0],B=N[1],C=N[2],D=N[3],E=N[4],F=N[5],Gp=N[6];
  var variante=choix(["triangle","papillon"]);
  var p,q,ab,ad,bc,de,ac,ae,xA,yA,r;
  do{
    r=choix([[1,2],[2,3],[3,4],[2,5],[3,5],[4,5],[3,7],[5,8]]);p=r[0];q=r[1];
    var m=choix([1,1.5,2,2.5,3,4]),n=choix([1,1.2,1.5,2,2.5,3]),t=choix([1,1.2,1.4,1.5,2,2.5,3]);
    ab=propre(q*m);ad=propre(p*m);bc=propre(q*n);de=propre(p*n);ac=propre(q*t);ae=propre(p*t);
    xA=(ab*ab-ac*ac+bc*bc)/(2*bc);yA=Math.sqrt(Math.max(0,ab*ab-xA*xA));
  }while(ab>20||ac>20||bc>20||ab<4||ac<4||bc<4||!(yA>0.45*bc&&yA<1.5*bc)||xA<-0.2*bc||xA>1.2*bc||Math.abs(ab-ac)<0.5);
  var k=ad/ab,PA=[xA,yA],PB=[0,0],PC=[bc,0],PD,PE;
  if(variante==="triangle"){PD=[xA+k*(0-xA),yA+k*(0-yA)];PE=[xA+k*(bc-xA),yA+k*(0-yA)]}
  else{PD=[xA-k*(0-xA),yA-k*(0-yA)];PE=[xA-k*(bc-xA),yA-k*(0-yA)]}
  var T=cadre([PA,PB,PC,PD,PE],330,variante==="triangle"?220:250,28),a=T(PA),b=T(PB),c=T(PC),d=T(PD),e=T(PE);
  var Gt=T([(PA[0]+PB[0]+PC[0])/3,(PA[1]+PB[1]+PC[1])/3]),Gd=T([(PA[0]+PD[0]+PE[0])/3,(PA[1]+PD[1]+PE[1])/3]);
  var g=seg(b,c)+seg(d,e);
  if(variante==="triangle"){g+=seg(a,b)+seg(a,c)+eti(a,Gt,A)+eti(b,Gt,B)+eti(c,Gt,C)+eti(d,[c[0],d[1]],D)+eti(e,[d[0],e[1]],E)}
  else{var ub=[b[0]-a[0],b[1]-a[1]],ue=[e[0]-a[0],e[1]-a[1]],nb=Math.hypot(ub[0],ub[1]),ne=Math.hypot(ue[0],ue[1]),bi=[ub[0]/nb+ue[0]/ne,ub[1]/nb+ue[1]/ne],nbi=Math.hypot(bi[0],bi[1])||1;
    g+=seg(d,b)+seg(e,c)+txt([a[0]+bi[0]/nbi*15,a[1]+bi[1]/nbi*15],A)+eti(b,Gt,B)+eti(c,Gt,C)+eti(d,Gd,D)+eti(e,Gd,E)}
  g+=pt(a)+pt(d)+pt(e);
  var FG="",oui=null,af=0,ag=0;
  if(variante==="triangle"){
    var essais=0;
    do{
      essais++;
      var rr=choix([[1,4],[1,3],[2,5],[1,2],[3,5],[2,3],[3,4],[4,5]]);
      af=arr(ab*rr[0]/rr[1],1);oui=R()<0.5;
      if(oui){ag=ac*af/ab;if(Math.abs(ag*10-Math.round(ag*10))>1e-7){oui=null;continue}ag=arr(ag,1)}
      else{ag=propre(arr(ac*af/ab,1)+choix([-0.2,-0.1,0.1,0.2]));
        if(Math.round(af*10)*Math.round(ac*10)===Math.round(ag*10)*Math.round(ab*10))oui=null}
    }while((oui===null||af<1||af>ab-1||ag<1||ag>ac-1||Math.abs(af-ad)<0.4)&&essais<200);
    if(oui===null){oui=true;af=ad;ag=ae}
  }
  var ordre=variante==="triangle"?"les points "+A+", "+D+", "+B+" sont alignés, ainsi que les points "+A+", "+E+", "+C:
    "les points "+D+", "+A+", "+B+" sont alignés dans cet ordre, ainsi que les points "+E+", "+A+", "+C;
  var en='<p>Sur la figure ci-dessous, '+ordre+'. Les droites ('+D+E+') et ('+B+C+') sont parallèles.</p>'+
    '<p>On donne : '+A+D+' = '+nf(ad)+' cm, '+A+B+' = '+nf(ab)+' cm, '+B+C+' = '+nf(bc)+' cm et '+A+E+' = '+nf(ae)+' cm.</p>'+
    '<div class="figure">'+svg(330,variante==="triangle"?220:250,g)+NONECH+'</div>';
  var qs=[["Calculer la longueur "+D+E+"."],["",["Calculer la longueur "+A+C+".","En déduire la longueur "+E+C+"."]]];
  if(variante==="triangle")qs.push(["On place le point "+F+" sur le segment ["+A+B+"] et le point "+Gp+" sur le segment ["+A+C+"] tels que "+A+F+" = "+nf(af)+" cm et "+A+Gp+" = "+nf(ag)+" cm. Les droites ("+F+Gp+") et ("+B+C+") sont-elles parallèles ? Justifier."]);
  else qs.push(["Calculer le périmètre du triangle "+A+D+E+"."]);
  en+=Q(qs);
  var ec=variante==="triangle"?propre(ac-ae):propre(ac+ae),per=propre(ad+ae+de);
  var c1="Les droites ("+B+D+") et ("+C+E+") sont sécantes en "+A+" et les droites ("+D+E+") et ("+B+C+") sont parallèles. D’après le théorème de Thalès :<br>"+
    fr(A+D,A+B)+" = "+fr(A+E,A+C)+" = "+fr(D+E,B+C)+", soit "+fr(nf(ad),nf(ab))+" = "+fr(nf(ae),A+C)+" = "+fr(D+E,nf(bc))+".<br>"+
    "Donc "+D+E+" = "+fr(nf(bc)+" × "+nf(ad),nf(ab))+" = "+rep("de",de,nf(de)+" cm")+".";
  var c2a="D’après l’égalité précédente, "+A+C+" = "+fr(nf(ae)+" × "+nf(ab),nf(ad))+" = "+rep("ac",ac,nf(ac)+" cm")+".";
  var c2b=variante==="triangle"?E+" appartient au segment ["+A+C+"], donc "+E+C+" = "+A+C+" − "+A+E+" = "+nf(ac)+" − "+nf(ae)+" = "+rep("ec",ec,nf(ec)+" cm")+".":
    "Les points "+E+", "+A+", "+C+" sont alignés dans cet ordre, donc "+E+C+" = "+E+A+" + "+A+C+" = "+nf(ae)+" + "+nf(ac)+" = "+rep("ec",ec,nf(ec)+" cm")+".";
  var c3;
  if(variante==="triangle"){
    var p1=propre(af*ac),p2=propre(ab*ag);
    c3="On compare les quotients "+fr(A+F,A+B)+" = "+fr(nf(af),nf(ab))+" et "+fr(A+Gp,A+C)+" = "+fr(nf(ag),nf(ac))+" en calculant les produits en croix :<br>"+
      nf(af)+" × "+nf(ac)+" = "+nf(p1)+" et "+nf(ab)+" × "+nf(ag)+" = "+nf(p2)+".<br>";
    c3+=oui?"Les produits sont égaux, donc "+fr(A+F,A+B)+" = "+fr(A+Gp,A+C)+". De plus, les points "+A+", "+F+", "+B+" et les points "+A+", "+Gp+", "+C+" sont alignés dans le même ordre. D’après la réciproque du théorème de Thalès, "+rep("para","oui","les droites ("+F+Gp+") et ("+B+C+") sont parallèles")+"."
      :"Les produits sont différents, donc "+fr(A+F,A+B)+" ≠ "+fr(A+Gp,A+C)+". Si les droites ("+F+Gp+") et ("+B+C+") étaient parallèles, ces quotients seraient égaux d’après le théorème de Thalès. Donc "+rep("para","non","les droites ("+F+Gp+") et ("+B+C+") ne sont pas parallèles")+".";
  }else c3="Le périmètre du triangle "+A+D+E+" est "+A+D+" + "+A+E+" + "+D+E+" = "+nf(ad)+" + "+nf(ae)+" + "+nf(de)+" = "+rep("per",per,nf(per)+" cm")+".";
  var rp={de:de,ac:ac,ec:ec};if(variante==="triangle")rp.para=oui?"oui":"non";else rp.per=per;
  return {id:"thales",theme:"Géométrie",titre:"Théorème de Thalès",poids:3,enonce:en,corrige:Q([[c1],["",[c2a,c2b]],[c3]]),
    params:{variante:variante,ab:ab,ad:ad,bc:bc,ae:ae,af:af,ag:ag},rep:rp};
}

// ---------- 3. Fonctions affines : comparer deux tarifs (avec graphique)
function mTarifs(){
  var L=choix([{l:"À la piscine municipale",u:"entrée",us:"entrées",art:"l’entrée"},{l:"À la salle d’escalade",u:"séance",us:"séances",art:"la séance"},
               {l:"À la patinoire",u:"entrée",us:"entrées",art:"l’entrée"},{l:"Au cinéma du quartier",u:"séance",us:"séances",art:"la séance"}]);
  var d,x0,c,q,p;
  do{d=choix([1,1.5,2,2.5,3,4]);x0=ent(6,14);c=propre(d*x0);q=choix([2,2.5,3,3.5,4,4.5,5,6]);p=propre(q+d)}while(c>60||c<10||p>12);
  var n1=ent(3,x0-2),y0=propre(p*x0);
  var noms=melange(["(d<sub>1</sub>)","(d<sub>2</sub>)"]),dA=noms[0],dB=noms[1];
  // graphique
  var X=x0+ent(3,6),Y=p*X,pas=[5,10,20,25,50].filter(function(s){return Math.ceil(Y/s)<=10})[0],Ym=Math.ceil(Y/pas)*pas;
  var W=380,H=290,gx=40,gy=30,pw=W-gx-52,ph=H-gy-36;
  function P(x,y){return [gx+x/X*pw,gy+ph-y/Ym*ph]}
  var g="";
  for(var i=0;i<=X;i++){var a=P(i,0),b=P(i,Ym);g+='<line x1="'+f1(a[0])+'" y1="'+f1(a[1])+'" x2="'+f1(b[0])+'" y2="'+f1(b[1])+'" class="grille"/>';
    if(i%(X>14?2:1)===0)g+=txt([a[0],a[1]+12],i,'font-size="10.5"')}
  var sub=pas/(pas===25?5:(pas>=10?(pas===20?4:5):5));
  for(var y=0;y<=Ym+1e-9;y=propre(y+sub)){var a2=P(0,y),b2=P(X,y);g+='<line x1="'+f1(a2[0])+'" y1="'+f1(a2[1])+'" x2="'+f1(b2[0])+'" y2="'+f1(b2[1])+'" class="grille'+(Math.abs(y/pas-Math.round(y/pas))<1e-9?"":" fine")+'"/>';
    if(Math.abs(y/pas-Math.round(y/pas))<1e-9)g+=txt([a2[0]-6,a2[1]],nf(y),'font-size="10.5" text-anchor="end"')}
  g+=seg(P(0,0),P(X,0))+seg(P(0,0),P(0,Ym));
  g+=txt([gx+pw/2,H-6],"Nombre de "+L.us,'font-size="11"')+txt([gx-30,gy-18],"Prix (en €)",'font-size="11" text-anchor="start"');
  var fA=P(X,p*X),fB=P(X,c+q*X);
  g+=seg(P(0,0),fA,'stroke-width="2"')+seg(P(0,c),fB,'stroke-width="2"');
  var yA=fA[1],yB=fB[1];if(Math.abs(yA-yB)<16){var mid=(yA+yB)/2,sg=yA<yB?-1:1;yA=mid+sg*8;yB=mid-sg*8}
  var enSvg=function(d){return d.replace(/<sub>(\d)<\/sub>/,'<tspan baseline-shift="sub" font-size="10">$1</tspan>')};
  g+=txt([fA[0]+5,yA],enSvg(dA),'font-size="14" text-anchor="start"')+txt([fB[0]+5,yB],enSvg(dB),'font-size="14" text-anchor="start"');
  var nx=L.u==="entrée"?"le nombre d’entrées":"le nombre de séances";
  var en='<p>'+L.l+', deux tarifs sont proposés :</p><ul><li><b>Tarif A</b> : '+euro(p)+' '+L.art+' ;</li><li><b>Tarif B</b> : un abonnement de '+euro(c)+' pour l’année, puis '+euro(q)+' '+L.art+'.</li></ul>'+'<div class="figure">'+svg(W,H,g,"graphe")+'</div>'+
    Q([["Calculer le prix payé pour "+n1+" "+L.us+" avec chacun des deux tarifs."],
       ["On note <i>x</i> "+nx+" dans l’année, <i>f</i>(<i>x</i>) le prix payé avec le tarif A et <i>g</i>(<i>x</i>) le prix payé avec le tarif B.",
        ["Exprimer <i>f</i>(<i>x</i>) et <i>g</i>(<i>x</i>) en fonction de <i>x</i>.","L’une de ces deux fonctions est linéaire. Laquelle ? Justifier."]],
       ["Les droites "+noms[0]+" et "+noms[1]+" tracées dans le repère ci-dessus représentent les fonctions <i>f</i> et <i>g</i>.",
        ["Associer chaque droite à la fonction qu’elle représente. Justifier.","Par lecture graphique, déterminer "+nx+" pour lequel les deux tarifs sont égaux. Quel est alors le prix payé ?"]],
       ["Résoudre l’inéquation "+nf(q)+"<i>x</i> + "+nf(c)+" &lt; "+nf(p)+"<i>x</i>. En déduire à partir de combien "+(L.u==="entrée"?"d’":"de ")+L.us+" le tarif B est le plus avantageux."]]);
  var pa=propre(p*n1),pb=propre(c+q*n1);
  var co=Q([
    ["Tarif A : "+n1+" × "+euro(p)+" = "+rep("pa",pa,euro(pa))+".<br>Tarif B : "+euro(c)+" + "+n1+" × "+euro(q)+" = "+nf(c)+" + "+nf(propre(q*n1))+" = "+rep("pb",pb,euro(pb))+"."],
    ["",["<i>f</i>(<i>x</i>) = "+nf(p)+"<i>x</i> et <i>g</i>(<i>x</i>) = "+nf(q)+"<i>x</i> + "+nf(c)+".",
         "La fonction <i>f</i> est linéaire, car <i>f</i>(<i>x</i>) est de la forme <i>ax</i> (avec <i>a</i> = "+nf(p)+") : le prix est proportionnel au nombre "+(L.u==="entrée"?"d’":"de ")+L.us+". La fonction <i>g</i> est affine mais pas linéaire, car <i>g</i>(0) = "+nf(c)+" ≠ 0."]],
    ["",["La représentation d’une fonction linéaire est une droite qui passe par l’origine du repère : "+dA+" représente <i>f</i>. Donc "+dB+" représente <i>g</i> (elle coupe l’axe des ordonnées au point d’ordonnée "+nf(c)+").",
         "Les deux droites se coupent au point d’abscisse "+rep("x0",x0,String(x0))+" : les deux tarifs sont égaux pour "+x0+" "+L.us+". Le prix est alors d’environ "+rep("y0",y0,euro(y0))+".<br>Vérification : <i>f</i>("+x0+") = "+nf(p)+" × "+x0+" = "+nf(y0)+" et <i>g</i>("+x0+") = "+nf(q)+" × "+x0+" + "+nf(c)+" = "+nf(y0)+"."]],
    [nf(q)+"<i>x</i> + "+nf(c)+" &lt; "+nf(p)+"<i>x</i><br>"+nf(c)+" &lt; "+nf(p)+"<i>x</i> − "+nf(q)+"<i>x</i><br>"+nf(c)+" &lt; "+(d===1?"":nf(d))+"<i>x</i><br>"+(d===1?"":fr(nf(c),nf(d))+" &lt; <i>x</i> (on divise les deux membres par "+nf(d)+", qui est positif)<br>"+x0+" &lt; <i>x</i>.<br>")+
     "Le tarif B est strictement moins cher quand <i>x</i> &gt; "+x0+", donc "+rep("seuil",x0+1,"à partir de "+(x0+1)+" "+L.us)+"."]]);
  return {id:"tarifs",theme:"Fonctions",titre:"Comparer deux tarifs",poids:4,enonce:en,corrige:co,
    params:{p:p,q:q,c:c,n1:n1},rep:{pa:pa,pb:pb,x0:x0,y0:y0,seuil:x0+1}};
}

// ---------- 4. Tableur et fonction du second degré
function mTableur(){
  var p,q;do{p=ent(-4,4);q=ent(-4,4)}while(p===q||p===0||q===0||p+q===0);
  var s=p+q,P=p*q;
  function f(x){return x*x+s*x+P}
  function terme(c,v,premier){if(c===0)return "";var sg=c<0?" − ":(premier?"":" + ");var a=Math.abs(c);return sg+(a===1&&v?"":nf(a))+v}
  var expr="<i>x</i>²"+terme(s,"<i>x</i>")+terme(P,"");
  function facteur(r){return "(<i>x</i> "+(r<0?"− "+(-r):"+ "+r)+")"}
  var formule="=B1^2"+(s===1?"+B1":s===-1?"-B1":(s>0?"+":"-")+Math.abs(s)+"*B1")+(P>0?"+":"-")+Math.abs(P);
  var xs=[-3,-2,-1,0,1,2,3,4],vals=xs.map(f),cols="ABCDEFGHI".split("");
  var compte={};vals.forEach(function(v){compte[v]=(compte[v]||0)+1});
  var multi=vals.filter(function(v,i){return compte[v]>1&&xs[i]!==2&&v!==0});
  var v=multi.length?choix(multi):choix(vals.filter(function(v,i){return xs[i]!==2&&v!==f(2)&&v!==0}));
  var antes=xs.filter(function(x){return f(x)===v});
  var tab='<div class="defile"><table class="tab tableur"><tr><th></th>'+cols.map(function(c){return "<th>"+c+"</th>"}).join("")+'</tr>'+
    '<tr><th>1</th><td><i>x</i></td>'+xs.map(function(x){return "<td>"+nf(x)+"</td>"}).join("")+'</tr>'+
    '<tr><th>2</th><td><i>f</i>(<i>x</i>)</td>'+vals.map(function(y){return "<td>"+nf(y)+"</td>"}).join("")+'</tr></table></div>';
  var en='<p>On considère la fonction <i>f</i> définie par <i>f</i>(<i>x</i>) = '+expr+'.</p><p>On a utilisé un tableur pour calculer des images par la fonction <i>f</i> :</p>'+tab+
    Q([["Quelle est l’image de 2 par la fonction <i>f</i> ?"],
       ["Donner un antécédent de "+nf(v)+" par la fonction <i>f</i>."],
       ["Quelle formule a-t-on pu saisir dans la cellule B2, avant de l’étirer vers la droite jusqu’à la cellule I2 ?"],
       ["Calculer l’image de 10 par la fonction <i>f</i>."],
       ["",["Montrer que, pour tout nombre <i>x</i>, <i>f</i>(<i>x</i>) = "+facteur(p)+facteur(q)+".","En déduire tous les antécédents de 0 par la fonction <i>f</i>."]]]);
  var f10=f(10),racines=[-p,-q].sort(function(a,b){return a-b});
  var dev="("+"<i>x</i> "+(p<0?"− "+(-p):"+ "+p)+")(<i>x</i> "+(q<0?"− "+(-q):"+ "+q)+") = <i>x</i>² "+(q<0?"− "+(-q===1?"":-q):"+ "+(q===1?"":q))+"<i>x</i> "+(p<0?"− "+(-p===1?"":-p):"+ "+(p===1?"":p))+"<i>x</i> "+(P<0?"− "+(-P):"+ "+P)+" = "+expr+" = <i>f</i>(<i>x</i>).";
  var co=Q([
    ["Dans la colonne G, on lit que l’image de 2 par <i>f</i> est "+rep("f2",f(2),nf(f(2)))+"."],
    ["Dans le tableau, "+nf(v)+" est l’image de "+antes.map(function(x){return nf(x)}).join(" et de ")+". Donc "+rep("ante",antes,nf(antes[0]))+" est un antécédent de "+nf(v)+" par <i>f</i>"+(antes.length>1?" ("+nf(antes[1])+" convient aussi)":"")+"."],
    ["On peut saisir "+rep("formule",formule,'<code>'+formule+'</code>')+" (ou <code>=B1*B1"+formule.slice(5)+"</code>)."],
    ["<i>f</i>(10) = 10² "+(s<0?"− "+(-s):"+ "+s)+" × 10 "+(P<0?"− "+(-P):"+ "+P)+" = 100 "+(s<0?"− ":"+ ")+Math.abs(10*s)+" "+(P<0?"− ":"+ ")+Math.abs(P)+" = "+rep("f10",f10,nf(f10))+"."],
    ["",["On développe : "+dev,
         "<i>f</i>(<i>x</i>) = 0 ⇔ "+facteur(p)+facteur(q)+" = 0. Un produit est nul si et seulement si l’un au moins de ses facteurs est nul :<br><i>x</i> "+(p<0?"− "+(-p):"+ "+p)+" = 0 ou <i>x</i> "+(q<0?"− "+(-q):"+ "+q)+" = 0, soit <i>x</i> = "+nf(-p)+" ou <i>x</i> = "+nf(-q)+".<br>Les antécédents de 0 par <i>f</i> sont "+rep("racines",racines,nf(racines[0])+" et "+nf(racines[1]))+"."]]]);
  return {id:"tableur",theme:"Fonctions",titre:"Tableur et fonction",poids:3,enonce:en,corrige:co,params:{p:p,q:q,v:v},
    rep:{f2:f(2),ante:antes,formule:formule,f10:f10,racines:racines}};
}

// ---------- 5. Probabilités : une urne
function mUrne(){
  var C=choix([
    {lieu:"Une urne opaque contient",obj:"boules",un:"une boule",c:["rouges","bleues","vertes"],s:["rouge","bleue","verte"],tire:"une boule"},
    {lieu:"Un sachet opaque contient",obj:"bonbons",un:"un bonbon",c:["à la fraise","au citron","à la menthe"],s:["à la fraise","au citron","à la menthe"],tire:"un bonbon"},
    {lieu:"Un sac opaque contient",obj:"jetons",un:"un jeton",c:["jaunes","noirs","blancs"],s:["jaune","noir","blanc"],tire:"un jeton"}]);
  var r,b,v,N;do{r=ent(3,9);b=ent(2,9);v=ent(2,7);N=r+b+v}while(N<12||N>25||N-2*v<2||r===b);
  var nom=prenom(),x=N-2*v;
  var en='<p>'+C.lieu+' '+N+' '+C.obj+' indiscernables au toucher : '+r+' '+C.c[0]+', '+b+' '+C.c[1]+' et les autres sont '+C.c[2]+'. On tire au hasard '+C.tire+(C.obj==="bonbons"?" et on note son parfum":" et on note sa couleur")+'.</p>'+
    Q([["Combien y a-t-il de "+C.obj+" "+C.c[2]+" ?"],
       ["Quelle est la probabilité de tirer "+C.un+" "+C.s[0]+" ?"],
       ["Quelle est la probabilité de ne pas tirer "+C.un+" "+C.s[2]+" ?"],
       [nom+" affirme : « On a plus de chances de tirer "+C.un+" "+C.s[1]+" que "+C.un+" "+C.s[0]+". » A-t-"+(["Léa","Inès","Chloé","Jade","Lina","Emma","Sarah","Camille"].indexOf(nom)>=0?"elle":"il")+" raison ? Justifier."],
       ["On ajoute dans le sac des "+C.obj+" "+C.c[2]+". Combien faut-il en ajouter pour que la probabilité de tirer "+C.un+" "+C.s[2]+" soit égale à "+fr(1,2)+" ?"]]).replace("dans le sac","dans "+(C.lieu.indexOf("urne")>=0?"l’urne":C.lieu.indexOf("sachet")>=0?"le sachet":"le sac"));
  var co=Q([
    [N+" − "+r+" − "+b+" = "+rep("v",v,String(v))+" : il y a "+v+" "+C.obj+" "+C.c[2]+"."],
    ["On tire au hasard : chaque "+C.obj.slice(0,-1)+" a la même probabilité d’être tiré"+(C.obj==="boules"?"e":"")+". Il y a "+r+" "+C.obj+" "+C.c[0]+" sur "+N+", donc la probabilité est "+fr(r,N)+(pgcd(r,N)>1?" = "+frac(r,N):"")+rep("pr",fracTxt(r,N),"")+"."],
    ["Il y a "+N+" − "+v+" = "+(N-v)+" "+C.obj+" qui ne sont pas "+C.c[2]+", donc la probabilité est "+fr(N-v,N)+(pgcd(N-v,N)>1?" = "+frac(N-v,N):"")+rep("pnv",fracTxt(N-v,N),"")+"."],
    ["P("+C.s[1]+") = "+fr(b,N)+" et P("+C.s[0]+") = "+fr(r,N)+". "+(b>r?"Comme "+b+" &gt; "+r+", "+rep("aff","oui","l’affirmation est vraie"):"Comme "+b+" &lt; "+r+", "+rep("aff","non","l’affirmation est fausse"))+"."],
    ["La probabilité est égale à "+fr(1,2)+" quand il y a autant de "+C.obj+" "+C.c[2]+" que de "+C.obj+" d’une autre couleur. Il y a "+(N-v)+" "+C.obj+" qui ne sont pas "+C.c[2]+", il faut donc "+(N-v)+" "+C.obj+" "+C.c[2]+" : il faut en ajouter "+(N-v)+" − "+v+" = "+rep("ajout",x,String(x))+".<br>Vérification : "+fr(v+" + "+x,N+" + "+x)+" = "+fr(v+x,N+x)+" = "+fr(1,2)+"."]]);
  return {id:"urne",theme:"Probabilités",titre:"Tirage au hasard",poids:2.5,enonce:en,corrige:co,params:{r:r,b:b,N:N},
    rep:{v:v,pr:fracTxt(r,N),pnv:fracTxt(N-v,N),aff:b>r?"oui":"non",ajout:x}};
}

// ---------- 6. Probabilités : somme de deux dés (tableau à double entrée)
function mDes(){
  var F=choix([6,6,4]),noms=deuxPrenoms();
  var cases=[];for(var i=1;i<=F;i++)for(var j=1;j<=F;j++)cases.push([i,j]);
  function nb(pred){return cases.filter(function(c){return pred(c[0]+c[1])}).length}
  var s;do{s=ent(3,2*F-1)}while(nb(function(x){return x===s})<2);
  var m=F===6?choix([8,9,10]):choix([5,6]);
  var conds=[{t:"un nombre premier",pl:"des nombres premiers",f:estPremier},{t:"un multiple de 3",pl:"des multiples de 3",f:function(x){return x%3===0}},{t:"un nombre pair",pl:"des nombres pairs",f:function(x){return x%2===0}},
             {t:"un multiple de 4",pl:"des multiples de 4",f:function(x){return x%4===0}},{t:"inférieure ou égale à "+(F===6?5:4),pl:"inférieures ou égales à "+(F===6?5:4),f:function(x){return x<=(F===6?5:4)}}];
  var cc=melange(conds).slice(0,2);
  // tableau à compléter : quelques cases déjà remplies
  var plein={};cases.forEach(function(c){plein[c]=R()<0.4||c[0]===1});
  function tab(tout){var h='<div class="defile"><table class="tab des"><tr><th>+</th>';for(var j=1;j<=F;j++)h+="<th>"+j+"</th>";h+="</tr>";
    for(var i=1;i<=F;i++){h+="<tr><th>"+i+"</th>";for(var j2=1;j2<=F;j2++)h+="<td>"+(tout||plein[[i,j2]]?(i+j2):"")+"</td>";h+="</tr>"}return h+"</table></div>"}
  var nS=nb(function(x){return x===s}),nM=nb(function(x){return x>=m}),n1=nb(cc[0].f),n2=nb(cc[1].f),T=F*F;
  var de=F===6?"deux dés équilibrés à six faces, numérotées de 1 à 6":"deux dés équilibrés à quatre faces (tétraèdres), numérotées de 1 à 4";
  var en='<p>On lance '+de+', et on calcule la somme des deux nombres obtenus.</p>'+tab(false)+
    Q([["Recopier et compléter le tableau ci-dessus, qui donne toutes les sommes possibles."],
       ["Quelle est la probabilité d’obtenir une somme égale à "+s+" ?"],
       ["Quelle est la probabilité d’obtenir une somme supérieure ou égale à "+m+" ?"],
       [noms[0]+" et "+noms[1]+" jouent avec ces dés. "+noms[0]+" marque un point si la somme est "+cc[0].t+" ; "+noms[1]+" marque un point si la somme est "+cc[1].t+". Qui a le plus de chances de marquer un point ? Justifier."]]);
  function liste(pred){var r=[];for(var x=2;x<=2*F;x++)if(pred(x))r.push(x);return r}
  var qui=n1>n2?noms[0]:n2>n1?noms[1]:"égalité";
  var co=Q([
    ["Tableau complet :"+tab(true)],
    ["Les "+T+" issues du tableau sont équiprobables (dés équilibrés). La somme "+s+" apparaît "+nS+" fois, donc la probabilité est "+fr(nS,T)+(pgcd(nS,T)>1?" = "+frac(nS,T):"")+rep("ps",fracTxt(nS,T),"")+"."],
    ["Les sommes supérieures ou égales à "+m+" ("+liste(function(x){return x>=m}).join(", ")+") apparaissent "+nM+" fois, donc la probabilité est "+fr(nM,T)+(pgcd(nM,T)>1?" = "+frac(nM,T):"")+rep("pm",fracTxt(nM,T),"")+"."],
    [noms[0]+" : les sommes qui sont "+cc[0].pl+" sont "+liste(cc[0].f).join(", ")+" ; elles apparaissent "+n1+" fois : probabilité "+fr(n1,T)+".<br>"+
     noms[1]+" : les sommes qui sont "+cc[1].pl+" sont "+liste(cc[1].f).join(", ")+" ; elles apparaissent "+n2+" fois : probabilité "+fr(n2,T)+".<br>"+
     (qui==="égalité"?rep("qui","égalité","Ils ont autant de chances l’un que l’autre")+".":"Comme "+Math.max(n1,n2)+" &gt; "+Math.min(n1,n2)+", c’est "+rep("qui",qui,qui)+" qui a le plus de chances de marquer un point.")]]);
  return {id:"des",theme:"Probabilités",titre:"Somme de deux dés",poids:3,enonce:en,corrige:co,params:{F:F,s:s,m:m,c1:cc[0].t,c2:cc[1].t,noms:noms},
    rep:{ps:fracTxt(nS,T),pm:fracTxt(nM,T),qui:qui}};
}

// ---------- 7. Statistiques (série brute ou diagramme en bâtons)
function mediane(t){t=t.slice().sort(function(a,b){return a-b});var n=t.length;return n%2?t[(n-1)/2]:(t[n/2-1]+t[n/2])/2}
function mStats(){
  if(R()<0.5){
    var C=choix([
      {intro:function(n){return "Voici les températures maximales (en °C) relevées dans une ville pendant "+n+" jours :"},ind:"Jour",val:"Température (°C)",u:"°C",lo:12,hi:29,
       q4:function(S){return "Quel est le pourcentage des jours où la température maximale a atteint au moins "+S+" °C ? Arrondir à l’unité."},nom:"jours"},
      {intro:function(n){return "On a demandé à "+n+" élèves la durée (en minutes) de leur trajet entre leur domicile et le collège :"},ind:"Élève",val:"Durée (min)",u:"min",lo:5,hi:40,
       q4:function(S){return "Quel est le pourcentage des élèves interrogés dont le trajet dure au moins "+S+" minutes ? Arrondir à l’unité."},nom:"élèves"},
      {intro:function(n){return "Voici les notes sur 20 obtenues par "+n+" élèves à un contrôle :"},ind:"Élève",val:"Note",u:"",lo:4,hi:20,
       q4:function(S){return "Quel est le pourcentage des élèves qui ont obtenu au moins "+S+" sur 20 ? Arrondir à l’unité."},nom:"élèves"}]);
    var n=ent(10,13),t=[];for(var i=0;i<n;i++)t.push(ent(C.lo,C.hi));
    var tri=t.slice().sort(function(a,b){return a-b}),S=tri[ent(Math.floor(n/3),Math.floor(2*n/3))];
    var somme=t.reduce(function(a,b){return a+b},0),moy=somme/n,med=mediane(t),et=tri[n-1]-tri[0],nS=t.filter(function(x){return x>=S}).length,pc=nS/n*100;
    var lignes=[],h="";for(var k=0;k<n;k+=7){var idx=[],va=[];for(var j=k;j<Math.min(n,k+7);j++){idx.push(j+1);va.push(t[j])}h+=tableau([[C.ind].concat(idx),[C.val].concat(va)],"stat")}
    var u=C.u?" "+C.u:"";
    var en='<p>'+C.intro(n)+'</p>'+h+Q([["Calculer l’étendue de cette série."],["Calculer la moyenne de cette série. Arrondir au dixième."],["Déterminer la médiane de cette série. Interpréter le résultat."],[C.q4(S)]]);
    var medTxt=n%2?"L’effectif est "+n+", nombre impair : la médiane est la "+((n+1)/2)+"<sup>e</sup> valeur de la série rangée, soit "+rep("med",med,nf(med)+u)+".":
      "L’effectif est "+n+", nombre pair : la médiane est la moyenne des "+(n/2)+"<sup>e</sup> et "+(n/2+1)+"<sup>e</sup> valeurs, soit "+fr(tri[n/2-1]+" + "+tri[n/2],2)+" = "+rep("med",med,nf(med)+u)+".";
    var co=Q([
      ["La plus grande valeur est "+tri[n-1]+", la plus petite est "+tri[0]+". L’étendue est "+tri[n-1]+" − "+tri[0]+" = "+rep("et",et,et+u)+"."],
      ["Moyenne : "+fr(t.join(" + "),n)+" = "+fr(somme,n)+" "+rep("moy",arr(moy,1),eg(moy,1)+" "+nf(moy,1)+u)+"."],
      ["On range les valeurs dans l’ordre croissant : "+tri.join(" ; ")+".<br>"+medTxt+"<br>Interprétation : pour au moins la moitié des "+C.nom+", la valeur est inférieure ou égale à "+nf(med)+u+" ; pour au moins la moitié, elle est supérieure ou égale à "+nf(med)+u+"."],
      [nS+" valeurs sont supérieures ou égales à "+S+" sur "+n+". "+fr(nS,n)+" × 100 "+rep("pc",Math.round(pc),eg(pc,0)+" "+Math.round(pc)+" %")+"."]]);
    return {id:"stats",theme:"Statistiques",titre:"Série de données",poids:3,enonce:en,corrige:co,params:{type:"serie",t:t,S:S},rep:{et:et,moy:arr(moy,1),med:med,pc:Math.round(pc)}};
  }
  var D=choix([
    {intro:"On a demandé aux élèves de 3<sup>e</sup> d’un collège combien de livres ils ont lus pendant les vacances. Les résultats sont donnés dans le diagramme ci-dessous.",x:[0,1,2,3,4,5],lab:"Nombre de livres lus",q:"ont lu au moins",u:"livre"},
    {intro:"On a relevé la pointure des élèves d’un club de sport. Les résultats sont donnés dans le diagramme ci-dessous.",x:[36,37,38,39,40,41,42],lab:"Pointure",q:"ont une pointure supérieure ou égale à",u:""},
    {intro:"On a demandé à des élèves de 3<sup>e</sup> combien de frères et sœurs ils ont. Les résultats sont donnés dans le diagramme ci-dessous.",x:[0,1,2,3,4],lab:"Nombre de frères et sœurs",q:"ont au moins",u:"frère ou sœur"}]);
  var ef,tot;do{ef=D.x.map(function(){return ent(1,9)});tot=ef.reduce(function(a,b){return a+b},0)}while(tot<20||tot>35);
  var vals=[];D.x.forEach(function(x,i){for(var j=0;j<ef[i];j++)vals.push(x)});
  var sx=D.x.reduce(function(a,x,i){return a+x*ef[i]},0),moy=sx/tot,med=mediane(vals);
  var ki=ent(2,D.x.length-2),K=D.x[ki],nK=vals.filter(function(v){return v>=K}).length,pc=nK/tot*100;
  // diagramme en bâtons
  var W=330,H=246,gx=36,gy=30,pw=W-gx-12,ph=H-gy-44,Ym=Math.max.apply(null,ef)+1,g="";
  for(var y=0;y<=Ym;y++){var yy=gy+ph-y/Ym*ph;g+='<line x1="'+gx+'" y1="'+f1(yy)+'" x2="'+(gx+pw)+'" y2="'+f1(yy)+'" class="grille"/>'+txt([gx-8,yy],y,'font-size="10.5"')}
  var bw=pw/D.x.length;
  D.x.forEach(function(x,i){var cx=gx+bw*(i+.5),hh=ef[i]/Ym*ph;g+='<rect x="'+f1(cx-bw*0.22)+'" y="'+f1(gy+ph-hh)+'" width="'+f1(bw*0.44)+'" height="'+f1(hh)+'" class="baton"/>'+txt([cx,gy+ph+12],x,'font-size="11"')});
  g+=seg([gx,gy+ph],[gx+pw,gy+ph])+seg([gx,gy],[gx,gy+ph])+txt([gx+pw/2,H-10],D.lab,'font-size="11.5"')+txt([gx-28,gy-18],"Effectif",'font-size="11" text-anchor="start"');
  var unite=function(k){return D.u?(k>1&&D.u==="livre"?"livres":(k>1?"frères ou sœurs":D.u)):""};
  var en='<p>'+D.intro+'</p><div class="figure">'+svg(W,H,g,"graphe")+'</div>'+
    Q([["Combien d’élèves ont été interrogés ?"],["Calculer la moyenne de cette série. Arrondir au dixième."],["Déterminer la médiane de cette série. Justifier."],
       ["Quel pourcentage des élèves interrogés "+D.q+" "+K+(D.u?" "+unite(K):"")+" ? Arrondir à l’unité."]]);
  var cum=[],acc=0;ef.forEach(function(e){acc+=e;cum.push(acc)});
  var medTxt=tot%2?"L’effectif total est "+tot+", nombre impair : la médiane est la "+((tot+1)/2)+"<sup>e</sup> valeur de la série rangée dans l’ordre croissant.":
    "L’effectif total est "+tot+", nombre pair : la médiane est la moyenne des "+(tot/2)+"<sup>e</sup> et "+(tot/2+1)+"<sup>e</sup> valeurs de la série rangée dans l’ordre croissant.";
  var co=Q([
    [ef.join(" + ")+" = "+rep("tot",tot,String(tot))+" élèves ont été interrogés."],
    ["Moyenne : "+fr(D.x.map(function(x,i){return x+" × "+ef[i]}).join(" + "),tot)+" = "+fr(sx,tot)+" "+rep("moy",arr(moy,1),eg(moy,1)+" "+nf(moy,1))+"."],
    [medTxt+"<br>Effectifs cumulés : "+D.x.map(function(x,i){return x+" → "+cum[i]}).join(" ; ")+".<br>La médiane est donc "+rep("med",med,nf(med))+"."],
    ["Il y a "+D.x.slice(ki).map(function(x,i){return ef[ki+i]}).join(" + ")+" = "+nK+" élèves concernés sur "+tot+". "+fr(nK,tot)+" × 100 "+rep("pc",Math.round(pc),eg(pc,0)+" "+Math.round(pc)+" %")+"."]]);
  return {id:"stats",theme:"Statistiques",titre:"Diagramme en bâtons",poids:3,enonce:en,corrige:co,params:{type:"diagramme",x:D.x,ef:ef,K:K},rep:{tot:tot,moy:arr(moy,1),med:med,pc:Math.round(pc)}};
}

// ---------- 8. Programme de calcul en Scratch et calcul littéral
function mProgCalcul(){
  var a=choix([2,3,4,5]),x=choix([-3,-2,-1,1,2,4,5,6,7,8,10,12]),R0=2*a*x+a*a;
  var v1=(3+a)*(3+a)-9,v2=(a-2)*(a-2)-4;
  var blocs=[sb("ev hat","quand "+DRAPEAU+" est cliqué"),sb("sens","demander "+ov("Choisis un nombre.","blanc")+" et attendre"),
    sb("var","mettre "+ov("nombre ▾","menu")+" à "+ov("réponse","sens")),
    sb("var","mettre "+ov("résultat ▾","menu")+" à "+ov(ov("nombre","var")+" + "+ov(a,"blanc"),"op")),
    sb("var","mettre "+ov("résultat ▾","menu")+" à "+ov(ov("résultat","var")+" * "+ov("résultat","var"),"op")),
    sb("var","mettre "+ov("résultat ▾","menu")+" à "+ov(ov("résultat","var")+" − "+ov(ov("nombre","var")+" * "+ov("nombre","var"),"op"),"op")),
    sb("look","dire "+ov("résultat","var")+" pendant "+ov(2,"blanc")+" secondes")];
  var en='<p>Voici deux programmes de calcul.</p><div class="deux-col"><div><p class="leg"><b>Programme A</b> (écrit avec Scratch)</p>'+scratch(blocs)+'</div>'+
    '<div><p class="leg"><b>Programme B</b></p><div class="cadre-prog">• Choisir un nombre.<br>• Le multiplier par '+(2*a)+'.<br>• Ajouter '+(a*a)+' au résultat.</div></div></div>'+
    Q([["",["Montrer que si l’on choisit le nombre 3 au départ, le programme A affiche "+nf(v1)+".","Quel nombre le programme A affiche-t-il si l’on choisit −2 au départ ?"]],
       ["Quel résultat obtient-on avec le programme B si l’on choisit 3 au départ ? Que remarque-t-on ?"],
       ["On note <i>x</i> le nombre choisi au départ. Démontrer que les deux programmes donnent toujours le même résultat."],
       ["Quel nombre faut-il choisir au départ pour que les deux programmes affichent "+nf(R0)+" ?"]]);
  var co=Q([
    ["",["(3 + "+a+")² − 3² = "+(3+a)+"² − 9 = "+((3+a)*(3+a))+" − 9 = "+rep("v1",v1,String(v1))+".",
         "(−2 + "+a+")² − (−2)² = "+par(a-2)+"² − 4 = "+((a-2)*(a-2))+" − 4 = "+rep("v2",v2,nf(v2))+"."]],
    ["3 × "+(2*a)+" + "+(a*a)+" = "+(6*a)+" + "+(a*a)+" = "+rep("b3",6*a+a*a,String(6*a+a*a))+". On obtient le même résultat qu’avec le programme A."],
    ["Programme A : (<i>x</i> + "+a+")² − <i>x</i>² = <i>x</i>² + 2 × <i>x</i> × "+a+" + "+a+"² − <i>x</i>² = <i>x</i>² + "+(2*a)+"<i>x</i> + "+(a*a)+" − <i>x</i>² = "+(2*a)+"<i>x</i> + "+(a*a)+" (identité remarquable (<i>a</i> + <i>b</i>)² = <i>a</i>² + 2<i>ab</i> + <i>b</i>²).<br>"+
     "Programme B : <i>x</i> × "+(2*a)+" + "+(a*a)+" = "+(2*a)+"<i>x</i> + "+(a*a)+".<br>Les deux expressions sont égales pour tout nombre <i>x</i> : les deux programmes donnent toujours le même résultat."],
    ["On résout "+(2*a)+"<i>x</i> + "+(a*a)+" = "+nf(R0)+" ; "+(2*a)+"<i>x</i> = "+nf(R0)+" − "+(a*a)+" = "+nf(R0-a*a)+" ; <i>x</i> = "+fr(nf(R0-a*a),2*a)+" = "+nf(x)+". Il faut choisir "+rep("x",x,nf(x))+"."]]);
  return {id:"progcalcul",theme:"Algorithmique",titre:"Programmes de calcul",poids:3,enonce:en,corrige:co,params:{a:a,R:R0},rep:{v1:v1,v2:v2,b3:6*a+a*a,x:x}};
}

// ---------- 9. Scratch : tracé de polygones réguliers (frise)
var POLY={3:"un triangle équilatéral",4:"un carré",5:"un pentagone régulier",6:"un hexagone régulier",8:"un octogone régulier",9:"un ennéagone régulier (polygone régulier à 9 côtés)",10:"un décagone régulier",12:"un dodécagone régulier"};
function tortue(x0,n,L,k,D){       // simule le programme ; renvoie la liste des segments tracés (repère Scratch) et la position finale
  var x=x0,y=0,h=90,segs=[];
  for(var i=0;i<k;i++){for(var j=0;j<n;j++){var nx=x+L*Math.sin(h*Math.PI/180),ny=y+L*Math.cos(h*Math.PI/180);segs.push([[x,y],[nx,ny]]);x=nx;y=ny;h+=360/n}x+=D*Math.sin(h*Math.PI/180);y+=D*Math.cos(h*Math.PI/180)}
  return {segs:segs,x:x,y:y};
}
var POLYPL={3:"triangles équilatéraux",4:"carrés",5:"pentagones réguliers",6:"hexagones réguliers",8:"octogones réguliers"};
// les trois dessins sont à la même échelle (sinon la taille des figures trahirait la réponse)
function dessinsTortue(ts,w,h){
  var bornes=ts.map(function(t){var xs=[],ys=[];t.segs.forEach(function(s){xs.push(s[0][0],s[1][0]);ys.push(s[0][1],s[1][1])});
    return {x0:Math.min.apply(null,xs),x1:Math.max.apply(null,xs),y0:Math.min.apply(null,ys),y1:Math.max.apply(null,ys)}});
  var e=Math.min.apply(null,bornes.map(function(b){return Math.min((w-16)/(b.x1-b.x0),(h-16)/(b.y1-b.y0))}));
  return ts.map(function(t,i){var b=bornes[i],ox=8,oy=(h-(b.y1-b.y0)*e)/2;
    function T(p){return [ox+(p[0]-b.x0)*e,h-oy-(p[1]-b.y0)*e]}
    return svg(w,h,t.segs.map(function(s){return seg(T(s[0]),T(s[1]),'stroke-width="1.8"')}).join(""),"petit")});
}
function mScratchDessin(){
  var n,L,k,D,x0,t,ok;
  do{n=choix([3,4,5,6,8]);L=choix([30,40,50]);k=choix([3,4,5]);D=choix([L+20,L+30,2*L]);x0=-230+10*ent(0,3);t=tortue(x0,n,L,k,D);
    ok=t.x<=230&&t.segs.every(function(s){return s[1][0]>=-236&&s[1][0]<=236&&s[1][1]>=-176&&s[1][1]<=176})&&k!==n}while(!ok);
  var m;do{m=choix([3,4,5,6,8,9,10,12])}while(m===n);
  var alpha=360/n;
  var prog=scratch([sb("ev hat","quand "+DRAPEAU+" est cliqué"),sb("pen","effacer tout"),sb("mot","aller à x: "+ov(x0,"blanc")+" y: "+ov(0,"blanc")),
    sb("mot","s’orienter à "+ov(90,"blanc")),
    sbC("ctrl","répéter "+ov(k,"blanc")+" fois",sb("pen","stylo en position d’écriture")+sbC("ctrl","répéter "+ov(n,"blanc")+" fois",sb("mot","avancer de "+ov(L,"blanc")+" pas")+sb("mot","tourner ↻ de "+ov(alpha,"blanc")+" degrés"))+
      sb("pen","relever le stylo")+sb("mot","avancer de "+ov(D,"blanc")+" pas"))]);
  // trois dessins proposés
  var n2;do{n2=choix([3,4,5,6,8])}while(n2===n);
  var opts=melange([{ok:true,t:t},{ok:false,t:tortue(x0,n,L,k===3?4:k-1,D)},{ok:false,t:tortue(x0,n2,L,k,D)}]);
  var bon=opts.map(function(o){return o.ok}).indexOf(true)+1;
  var images=dessinsTortue(opts.map(function(o){return o.t}),200,80);
  var dessins='<div class="dessins">'+opts.map(function(o,i){return '<figure>'+images[i]+'<figcaption>Dessin '+(i+1)+'</figcaption></figure>'}).join("")+'</div>';
  var xf=x0+k*D;
  var en='<p>On a écrit le programme ci-dessous avec Scratch. On rappelle que « s’orienter à 90 » oriente le lutin vers la droite et que la scène est un repère dont l’abscisse va de −240 à 240 et l’ordonnée de −180 à 180.</p>'+
    '<div class="figure">'+prog+'</div>'+
    Q([["On s’intéresse à la boucle « répéter "+n+" fois ».",["Quelle figure le lutin trace-t-il avec cette boucle ? Justifier.","Quel est le périmètre de cette figure, en pas ?"]],
       ["Parmi les trois dessins ci-dessous, lequel est obtenu avec ce programme ? Justifier."+dessins],
       ["Quelles sont les coordonnées du lutin à la fin du programme ?"],
       ["Quelles modifications faut-il apporter au programme pour que le lutin trace "+POLY[m].replace(" (polygone régulier à 9 côtés)","")+" à la place de chaque figure ?"]]);
  var co=Q([
    ["",["Le lutin trace "+n+" côtés de même longueur ("+L+" pas) en tournant toujours du même angle ("+nf(alpha)+"°, et "+n+" × "+nf(alpha)+"° = 360°) : il revient à son point de départ. C’est "+rep("fig",n,POLY[n])+".",
         "Périmètre : "+n+" × "+L+" = "+rep("per",n*L,(n*L)+" pas")+"."]],
    ["La boucle principale est répétée "+k+" fois : le programme trace "+k+" figures identiques (des "+POLYPL[n]+"), séparées par un déplacement sans tracer. C’est le "+rep("dessin",bon,"dessin "+bon)+"."],
    ["Après chaque figure, le lutin est revenu à son point de départ et orienté de nouveau vers la droite (il a tourné de 360° en tout). Il avance ensuite de "+D+" pas vers la droite, sans changer d’ordonnée. Après "+k+" répétitions, son abscisse est "+nf(x0)+" + "+k+" × "+D+" = "+nf(xf)+". Ses coordonnées sont "+rep("xf",xf,"("+nf(xf)+" ; 0)")+"."],
    ["Il faut remplacer « répéter "+n+" fois » par "+rep("m",m,"« répéter "+m+" fois »")+" et l’angle "+nf(alpha)+" par 360 ÷ "+m+" = "+rep("am",arr(360/m,6),nf(360/m))+" degrés."]]);
  return {id:"scratchdessin",theme:"Algorithmique",titre:"Scratch : polygones",poids:3,enonce:en,corrige:co,params:{n:n,L:L,k:k,D:D,x0:x0,m:m,opts:opts.map(function(o){return o.ok})},
    rep:{fig:n,per:n*L,dessin:bon,xf:xf,m:m,am:arr(360/m,6)}};
}

// ---------- 10. Arithmétique : décomposition en facteurs premiers, plus grand nombre de lots
function mArith(){
  var C=choix([{qui:"Un fleuriste",il:"Il",o1:"roses",o2:"tulipes",lot:"bouquets",un:"bouquet"},{qui:"Une association",il:"Elle",o1:"cahiers",o2:"stylos",lot:"colis",un:"colis"},
               {qui:"Un pâtissier",il:"Il",o1:"macarons",o2:"chouquettes",lot:"boîtes",un:"boîte"},{qui:"Le foyer du collège",il:"Il",o1:"crêpes",o2:"gaufres",lot:"plateaux",un:"plateau"}]);
  var g,p,q,a,b;
  do{g=choix([12,14,15,16,18,20,21,24,28,30,35,36,40,42,45,48]);p=ent(2,15);q=ent(2,15);a=g*p;b=g*q}while(p===q||pgcd(p,q)!==1||a<60||b<60||a>999||b>999);
  var oui=R()<0.5,m,divs=[];for(var d=3;d<g;d++)if(g%d===0)divs.push(d);
  if(!divs.length)oui=false;
  if(oui)m=choix(divs);else{do{m=ent(4,25)}while(a%m===0&&b%m===0)}
  var da=decompose(a),db=decompose(b),dg=decompose(g);
  var en='<p>'+C.qui+' dispose de '+a+' '+C.o1+' et de '+b+' '+C.o2+'. '+C.il+' souhaite répartir la totalité des '+C.o1+' et des '+C.o2+' dans des '+C.lot+' ayant tous la même composition.</p>'+
    Q([["",["Décomposer "+a+" en produit de facteurs premiers.","Décomposer "+b+" en produit de facteurs premiers."]],
       ["Peut-on réaliser "+m+" "+C.lot+" ? Justifier."],
       ["",["Quel est le plus grand nombre de "+C.lot+" que l’on peut réaliser ? Justifier.","Quelle est alors la composition de chaque "+C.un+" ?"]]]);
  var co=Q([
    ["",[a+" = "+rep("da",a,ecritDec(da))+".",b+" = "+rep("db",b,ecritDec(db))+"."]],
    [oui?m+" divise "+a+" ("+a+" = "+m+" × "+(a/m)+") et "+m+" divise "+b+" ("+b+" = "+m+" × "+(b/m)+") : "+rep("m","oui","oui")+", chaque "+C.un+" contiendra alors "+(a/m)+" "+C.o1+" et "+(b/m)+" "+C.o2+".":
      (a%m!==0?a+" ÷ "+m+" ≈ "+nf(a/m,2)+" n’est pas un nombre entier":b+" ÷ "+m+" ≈ "+nf(b/m,2)+" n’est pas un nombre entier")+" : "+m+" n’est pas un diviseur commun de "+a+" et "+b+". Donc "+rep("m","non","non")+", on ne peut pas réaliser "+m+" "+C.lot+"."],
    ["",["Le nombre de "+C.lot+" doit être un diviseur commun de "+a+" et de "+b+". Le plus grand est le PGCD : on prend les facteurs premiers communs aux deux décompositions, avec le plus petit exposant : "+ecritDec(dg)+" = "+g+".<br>On peut réaliser au maximum "+rep("g",g,g+" "+C.lot)+".",
         a+" ÷ "+g+" = "+p+" et "+b+" ÷ "+g+" = "+q+" : chaque "+C.un+" contient "+rep("p",p,p+" "+C.o1)+" et "+rep("q",q,q+" "+C.o2)+"."]]]);
  return {id:"arith",theme:"Arithmétique",titre:"Diviseurs communs",poids:2.5,enonce:en,corrige:co,params:{a:a,b:b,m:m},rep:{da:a,db:b,m:oui?"oui":"non",g:g,p:p,q:q}};
}

// ---------- 11. Volume d’un cône et réduction
function mCone(){
  var Rr,H,k,h,V,Vl,B,nbv;
  do{Rr=choix([3,3.5,4,4.5,5]);H=choix([8,9,10,12,15]);k=choix([[1,2],[2,3],[3,4],[3,5],[4,5]]);h=H*k[0]/k[1];B=choix([1,1.5,2]);
    V=Math.PI*Rr*Rr*H/3;Vl=V*Math.pow(k[0]/k[1],3);nbv=Math.floor(B*1000/Vl);}
  while(Math.abs(h*2-Math.round(h*2))>1e-9||Math.floor(B*1000/Math.round(Vl))!==nbv||B*1000/Vl-nbv<0.03||nbv>60);
  var kk=k[0]/k[1];
  var g='<ellipse cx="150" cy="30" rx="80" ry="14" fill="none" stroke="currentColor" stroke-width="1.6"/>'+seg([70,30],[150,190])+seg([230,30],[150,190])+
    '<ellipse cx="150" cy="'+(190-160*kk)+'" rx="'+f1(80*kk)+'" ry="'+f1(14*kk)+'" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="4 3"/>'+
    seg([150,30],[150,190],'stroke-dasharray="3 3" stroke-width="1"')+seg([150,30],[230,30],'stroke-width="1"')+pt([150,30])+pt([150,190])+
    txt([190,22],"R",'font-size="13"')+txt([140,110],"H",'font-size="13"')+txt([150,203],"S",'font-size="13"')+txt([140,22],"O",'font-size="13"');
  var liq=choix(["du jus d’orange","du sirop de menthe","du lait-fraise"]);
  var en='<p>Un verre a la forme d’un cône de révolution de sommet S, de hauteur H = SO = '+nf(H)+' cm et dont la base a pour rayon R = '+nf(Rr)+' cm.</p>'+
    '<div class="figure">'+svg(300,212,g)+NONECH+'</div>'+
    '<p class="rappel">Rappel : volume d’un cône = '+fr("1",3)+' × aire de la base × hauteur.</p>'+
    Q([["Calculer le volume du verre, en cm³. Arrondir à l’unité."],
       ["On verse "+liq+" dans ce verre jusqu’à une hauteur de "+nf(h)+" cm (mesurée depuis le sommet S). Le liquide forme alors un petit cône qui est une réduction du verre.",
        ["Quel est le coefficient de cette réduction ?","Calculer le volume de liquide, en cm³. Arrondir à l’unité."]],
       ["Combien de verres peut-on remplir ainsi jusqu’à "+nf(h)+" cm avec une bouteille de "+nf(B)+" L ? (On rappelle que 1 L = 1 000 cm³.)"]]);
  var co=Q([
    ["V = "+fr("1",3)+" × π × R² × H = "+fr("1",3)+" × π × "+nf(Rr)+"² × "+nf(H)+" = "+fr("π × "+nf(Rr*Rr)+" × "+nf(H),3)+" "+rep("V",Math.round(V),"≈ "+Math.round(V)+" cm³")+"."],
    ["",["Le coefficient de réduction est "+fr(nf(h),nf(H))+" = "+rep("k",fracTxt(k[0],k[1]),frac(k[0],k[1]))+".",
         "Dans une réduction de coefficient <i>k</i>, les volumes sont multipliés par <i>k</i>³.<br>V<sub>liquide</sub> = ("+frac(k[0],k[1])+")³ × V = "+fr(Math.pow(k[0],3),Math.pow(k[1],3))+" × "+fr("π × "+nf(Rr*Rr)+" × "+nf(H),3)+" "+rep("Vl",Math.round(Vl),"≈ "+Math.round(Vl)+" cm³")+"."]],
    [nf(B)+" L = "+nf(B*1000)+" cm³. "+nf(B*1000)+" ÷ "+Math.round(Vl)+" ≈ "+nf(B*1000/Math.round(Vl),2)+". On peut remplir "+rep("nb",nbv,nbv+" verres")+" (le liquide restant ne suffit pas pour un verre de plus)."]]);
  return {id:"cone",theme:"Espace",titre:"Cône et réduction",poids:3,enonce:en,corrige:co,params:{R:Rr,H:H,h:h,B:B},rep:{V:Math.round(V),k:fracTxt(k[0],k[1]),Vl:Math.round(Vl),nb:nbv}};
}

// ---------- 12. Cuve cylindrique, contenance et débit
function mCuve(){
  var r,h,D,V,VL,tmin,tq,hq;
  do{r=choix([0.4,0.5,0.6,0.75,0.8,1]);h=choix([1,1.2,1.5,1.8,2]);D=choix([8,10,12,15,20,25]);
    V=Math.PI*r*r*h;VL=V*1000;tmin=VL/D;tq=choix([15,20,30,45]);hq=D*tq/1000/(Math.PI*r*r)*100;}
  while(tmin<40||tmin>400||tq>tmin*0.8||Math.abs(tmin-Math.round(tmin)-0.5)<0.05||Math.abs(hq-Math.round(hq)-0.5)<0.05||Math.abs(VL-Math.round(VL)-0.5)<0.05);
  var g='<ellipse cx="150" cy="34" rx="70" ry="16" fill="none" stroke="currentColor" stroke-width="1.6"/>'+
    '<path d="M80,174 A70,16 0 0,0 220,174" fill="none" stroke="currentColor" stroke-width="1.6"/>'+
    '<path d="M80,174 A70,16 0 0,1 220,174" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="4 3"/>'+
    seg([80,34],[80,174])+seg([220,34],[220,174])+seg([150,34],[220,34],'stroke-width="1"')+pt([150,34])+
    seg([236,34],[236,174],'stroke-width="1"')+txt([185,44],nf(r)+" m",'font-size="12"')+txt([262,104],nf(h)+" m",'font-size="12"');
  var en='<p>Pour arroser son potager, une famille installe une cuve de récupération d’eau. Elle a la forme d’un cylindre de révolution de rayon '+nf(r)+' m et de hauteur '+nf(h)+' m.</p>'+
    '<div class="figure">'+svg(290,200,g)+NONECH+'</div><p class="rappel">Rappels : volume d’un cylindre = aire de la base × hauteur ; 1 m³ = 1 000 L.</p>'+
    Q([["Calculer le volume de la cuve, en m³. Arrondir au millième."],["En déduire la contenance de la cuve, en litres. Arrondir au litre."],
       ["La cuve, vide au départ, est remplie par un tuyau dont le débit est de "+D+" litres par minute. Combien de temps faut-il pour la remplir entièrement ? Donner la réponse en heures et minutes, arrondie à la minute."],
       ["Quelle est la hauteur d’eau dans la cuve au bout de "+tq+" minutes de remplissage ? Arrondir au centimètre."]]);
  var co=Q([
    ["V = π × r² × h = π × "+nf(r)+"² × "+nf(h)+" "+rep("V",arr(V,3),"≈ "+nf(V,3)+" m³")+"."],
    ["1 m³ = 1 000 L, donc la contenance est π × "+nf(r*r)+" × "+nf(h)+" × 1 000 "+rep("VL",Math.round(VL),"≈ "+nf(Math.round(VL))+" L")+"."],
    ["Durée : "+nf(VL,1)+" ÷ "+D+" ≈ "+nf(tmin,1)+" min, soit environ "+Math.round(tmin)+" min.<br>"+Math.round(tmin)+" min = "+rep("t",Math.round(tmin),hm(Math.round(tmin)))+" (car "+Math.floor(Math.round(tmin)/60)+" × 60 = "+(60*Math.floor(Math.round(tmin)/60))+")."],
    ["En "+tq+" minutes, il entre "+tq+" × "+D+" = "+(tq*D)+" L = "+nf(tq*D/1000)+" m³ d’eau. L’eau forme un cylindre de même base, de hauteur <i>h</i> :<br>π × "+nf(r)+"² × <i>h</i> = "+nf(tq*D/1000)+", donc <i>h</i> = "+fr(nf(tq*D/1000),"π × "+nf(r*r))+" ≈ "+nf(hq/100,4)+" m, soit "+rep("hq",Math.round(hq),"environ "+Math.round(hq)+" cm")+"."]]);
  return {id:"cuve",theme:"Espace",titre:"Cuve cylindrique",poids:3,enonce:en,corrige:co,params:{r:r,h:h,D:D,tq:tq},rep:{V:arr(V,3),VL:Math.round(VL),t:Math.round(tmin),hq:Math.round(hq)}};
}

// ---------- 13. Vitesses moyennes
function mVitesse(){
  var nom=prenom(),v1,t1,d1,v2,t2,d2,vm,moyA;
  do{v1=choix([12,15,16,18,20,24,25,30]);t1=choix([45,75,90,105,135,150]);d1=v1*t1/60;
     v2=choix([10,12,15,18,20,24,30]);t2=choix([20,25,30,35,40,50,55,70,80]);d2=v2*t2/60;
     vm=(d1+d2)/((t1+t2)/60);moyA=(v1+v2)/2;}
  while(Math.abs(d1*2-Math.round(d1*2))>1e-9||Math.abs(d2*2-Math.round(d2*2))>1e-9||v1===v2||Math.abs(vm-moyA)<0.3||d2<4);
  var en='<p>'+nom+' fait une randonnée à vélo en deux étapes.</p><ul><li>Première étape : '+nf(d1)+' km parcourus en '+hm(t1)+'.</li><li>Seconde étape : '+nf(d2)+' km parcourus à la vitesse moyenne de '+v2+' km/h.</li></ul>'+
    Q([["Convertir "+hm(t1)+" en heures, sous forme décimale."],["Calculer la vitesse moyenne de "+nom+" pendant la première étape."],
       ["Combien de temps a duré la seconde étape ? Donner la réponse en minutes."],
       [nom+" affirme : « Sur l’ensemble de la randonnée, ma vitesse moyenne est de "+nf(moyA)+" km/h. » A-t-"+(["Léa","Inès","Chloé","Jade","Lina","Emma","Sarah","Camille"].indexOf(nom)>=0?"elle":"il")+" raison ? Justifier."]]);
  var co=Q([
    [hm(t1)+" = "+(t1<60?fr(t1,60)+" h = ":Math.floor(t1/60)+" h + "+fr(t1%60,60)+" h = ")+rep("t1",propre(t1/60),nf(t1/60)+" h")+"."],
    ["<i>v</i> = "+fr("<i>d</i>","<i>t</i>")+" = "+fr(nf(d1)+" km",nf(t1/60)+" h")+" = "+rep("v1",v1,v1+" km/h")+"."],
    ["<i>t</i> = "+fr("<i>d</i>","<i>v</i>")+" = "+fr(nf(d2),v2)+" h. En minutes : "+fr(nf(d2),v2)+" × 60 = "+rep("t2",t2,t2+" min")+"."],
    ["Distance totale : "+nf(d1)+" + "+nf(d2)+" = "+nf(d1+d2)+" km. Durée totale : "+t1+" + "+t2+" = "+(t1+t2)+" min = "+fr(t1+t2,60)+" h.<br>Vitesse moyenne : "+fr(nf(d1+d2),fr(t1+t2,60))+" = "+fr(nf(d1+d2)+" × 60",t1+t2)+" "+rep("vm",arr(vm,1),eg(vm,1)+" "+nf(vm,1)+" km/h")+".<br>"+
     "Ce n’est pas "+nf(moyA)+" km/h (la moyenne des deux vitesses), car les deux étapes n’ont pas la même durée : "+rep("aff","non",nom+" a tort")+"."]]);
  return {id:"vitesse",theme:"Grandeurs",titre:"Vitesses",poids:3,enonce:en,corrige:co,params:{d1:d1,t1:t1,d2:d2,v2:v2},rep:{t1:propre(t1/60),v1:v1,t2:t2,vm:arr(vm,1),aff:"non"}};
}

// ---------- 14. Pourcentages : réductions successives
function mSoldes(){
  var obj=choix(["une paire de chaussures de sport","un casque audio","une veste","une trottinette","un sac à dos"]),P,t1,t2,t;
  do{P=4*ent(10,45);t1=choix([10,15,20,25,30]);t2=choix([10,15,20,25,30]);t=t1+t2}while(t>50);
  var PA=propre(P*(100-t)/100),PB1=propre(P*(100-t1)/100),PB=propre(PB1*(100-t2)/100),tg=propre(100-(100-t1)*(100-t2)/100),aug=(P/PA-1)*100;
  var en='<p>Pendant les soldes, '+obj+' coûte '+euro(P)+' avant réduction dans deux magasins.</p><ul><li><b>Magasin A</b> : une réduction de '+t+' % sur le prix initial.</li><li><b>Magasin B</b> : une réduction de '+t1+' %, puis une seconde réduction de '+t2+' % sur le prix déjà réduit.</li></ul>'+
    Q([["Calculer le prix payé dans le magasin A."],["Calculer le prix payé dans le magasin B."],["Quel magasin propose le prix le plus bas ? À quel pourcentage de réduction unique correspond l’offre du magasin B ?"],
       ["Après les soldes, le magasin A remet l’article à son prix initial de "+euro(P)+". Quel pourcentage d’augmentation applique-t-il au prix soldé ? Arrondir au dixième."]]);
  var co=Q([
    ["Diminuer de "+t+" %, c’est multiplier par 1 − "+fr(t,100)+" = "+nf(1-t/100)+". "+euro(P)+" × "+nf(1-t/100)+" = "+rep("PA",PA,euro(PA))+"."],
    ["Première réduction : "+nf(P)+" × "+nf(1-t1/100)+" = "+euro(PB1)+". Seconde réduction : "+nf(PB1)+" × "+nf(1-t2/100)+" = "+rep("PB",PB,euro(PB))+"."],
    ["Comme "+euro(PA)+" &lt; "+euro(PB)+", "+rep("mag","A","le magasin A")+" propose le prix le plus bas.<br>Dans le magasin B, le prix est multiplié par "+nf(1-t1/100)+" × "+nf(1-t2/100)+" = "+nf((1-t1/100)*(1-t2/100))+" = 1 − "+nf(tg/100)+" : cela correspond à une réduction unique de "+rep("tg",tg,nf(tg)+" %")+" (et non de "+t+" %)."],
    ["Augmentation : "+nf(P)+" − "+nf(PA)+" = "+nf(propre(P-PA))+" €. "+fr(nf(propre(P-PA)),nf(PA))+" × 100 "+rep("aug",arr(aug,1),eg(aug,1)+" "+nf(aug,1)+" %")+". Le magasin augmente le prix soldé d’environ "+nf(aug,1)+" %."]]);
  return {id:"soldes",theme:"Grandeurs",titre:"Pourcentages",poids:3,enonce:en,corrige:co,params:{P:P,t1:t1,t2:t2},rep:{PA:PA,PB:PB,mag:"A",tg:tg,aug:arr(aug,1)}};
}

// ---------- 15. Problème ouvert : repeindre une chambre (prise d’initiative)
function mPeinture(){
  var nom=prenom(),l1,l2,H,fen,S,c1,c2,A,Lit,best,essais;
  do{l1=choix([3,3.5,4,4.5,5]);l2=choix([2.5,3,3.5,4]);H=choix([2.4,2.5,2.6]);fen=choix([[1.2,1],[1.4,1.2],[1,1],[1.5,1.2]]);S=choix([10,12]);
     c1=choix([19.9,21.9,23.5,24.9,27.9]);c2=propre(choix([1.6,1.7,1.8,1.9])*c1);c2=propre(Math.round(c2)-0.1);
     A=propre(2*(l1+l2)*H-0.8*2-fen[0]*fen[1]);Lit=2*A/S;
     var opts=[];for(var nb=0;nb<=Math.ceil(Lit/5);nb++){var ns=Math.max(0,Math.ceil((Lit-5*nb)/2.5-1e-9));opts.push({b:nb,s:ns,c:propre(nb*c2+ns*c1)})}
     opts.sort(function(a,b){return a.c-b.c});best=opts[0];essais=opts;}
  while(Math.abs(Lit/2.5-Math.round(Lit/2.5))<0.06||Math.abs(Lit/5-Math.round(Lit/5))<0.03||Math.abs(essais[1].c-essais[0].c)<0.5||Lit<3);
  // plan de la chambre (vue de dessus)
  var g='<rect x="40" y="30" width="'+f1(l1*40)+'" height="'+f1(l2*40)+'" fill="none" stroke="currentColor" stroke-width="2.4"/>'+
    txt([40+l1*20,18],nf(l1)+" m",'font-size="12"')+txt([24,30+l2*20],nf(l2)+" m",'font-size="12" transform="rotate(-90 24 '+f1(30+l2*20)+')"')+
    '<line x1="'+f1(40+l1*40-50)+'" y1="'+f1(30+l2*40)+'" x2="'+f1(40+l1*40-18)+'" y2="'+f1(30+l2*40)+'" class="ouv"/>'+txt([40+l1*40-34,44+l2*40],"porte",'font-size="11"')+
    '<line x1="'+f1(40+l1*20-fen[0]*20)+'" y1="30" x2="'+f1(40+l1*20+fen[0]*20)+'" y2="30" class="ouv"/>'+txt([40+l1*20,44],"fenêtre",'font-size="11"');
  var en='<p>'+nom+' veut repeindre les quatre murs de sa chambre (pas le plafond). La chambre a la forme d’un pavé droit : le sol est un rectangle de '+nf(l1)+' m sur '+nf(l2)+' m et la hauteur sous plafond est de '+nf(H)+' m.</p>'+
    '<div class="figure">'+svg(Math.max(260,f1(l1*40+60)),f1(l2*40+60),g)+'<p class="nb">Plan de la chambre vue de dessus (pas à l’échelle).</p></div>'+
    '<div class="docs"><div class="doc"><b>Document 1 : ouvertures</b><br>La porte mesure 0,8 m sur 2 m. La fenêtre mesure '+nf(fen[0])+' m sur '+nf(fen[1])+' m. On ne les peint pas.</div>'+
    '<div class="doc"><b>Document 2 : la peinture</b><br>Il faut appliquer deux couches. 1 litre de peinture couvre '+S+' m² pour une couche.<br>Pot de 2,5 L : '+euro(c1)+'<br>Pot de 5 L : '+euro(c2)+'</div></div>'+
    Q([["Montrer que l’aire des murs à peindre est de "+nf(A)+" m²."],["Quelle quantité de peinture faut-il, en litres, pour peindre les murs avec deux couches ? Arrondir au centième."],
       ["Combien "+nom+" va-t-"+(["Léa","Inès","Chloé","Jade","Lina","Emma","Sarah","Camille"].indexOf(nom)>=0?"elle":"il")+" dépenser au minimum pour acheter la peinture nécessaire ? Justifier.<br><i>Toute trace de recherche, même incomplète, sera prise en compte dans l’évaluation.</i>"]]);
  var lignes=essais.slice().sort(function(a,b){return a.b-b.b}).map(function(o){var vol=o.b*5+o.s*2.5;
    return "<tr><td>"+o.b+"</td><td>"+o.s+"</td><td>"+nf(vol)+" L</td><td>"+(o.b?o.b+" × "+px(c2)+(o.s?" + ":""):"")+(o.s?o.s+" × "+px(c1):"")+(!o.b&&!o.s?"0":"")+" = "+euro(o.c)+"</td></tr>"}).join("");
  var co=Q([
    ["Aire des quatre murs : deux murs de "+nf(l1)+" m sur "+nf(H)+" m et deux murs de "+nf(l2)+" m sur "+nf(H)+" m : 2 × "+nf(l1)+" × "+nf(H)+" + 2 × "+nf(l2)+" × "+nf(H)+" = "+nf(2*(l1+l2)*H)+" m².<br>"+
     "On enlève la porte (0,8 × 2 = 1,6 m²) et la fenêtre ("+nf(fen[0])+" × "+nf(fen[1])+" = "+nf(fen[0]*fen[1])+" m²) : "+nf(2*(l1+l2)*H)+" − 1,6 − "+nf(fen[0]*fen[1])+" = "+rep("A",A,nf(A)+" m²")+"."],
    ["Deux couches : 2 × "+nf(A)+" = "+nf(2*A)+" m² à couvrir. "+nf(2*A)+" ÷ "+S+" "+rep("L",arr(Lit,2),eg(Lit,2)+" "+nf(Lit,2)+" L")+" de peinture."],
    ["Il faut "+(Math.abs(Lit*100-Math.round(Lit*100))<1e-6?"":"un peu plus de ")+nf(Math.floor(Lit*100+1e-6)/100)+" L de peinture. On compare les achats possibles (pour chaque nombre de grands pots, on complète avec le plus petit nombre de petits pots) :"+
     '<div class="defile"><table class="tab"><tr><th>Pots de 5 L</th><th>Pots de 2,5 L</th><th>Quantité</th><th>Prix</th></tr>'+lignes+'</table></div>'+
     "La dépense minimale est de "+rep("cout",best.c,euro(best.c))+" ("+(best.b?best.b+" pot"+(best.b>1?"s":"")+" de 5 L":"")+(best.b&&best.s?" et ":"")+(best.s?best.s+" pot"+(best.s>1?"s":"")+" de 2,5 L":"")+")."]]);
  return {id:"peinture",theme:"Grandeurs",titre:"Problème ouvert",poids:3,enonce:en,corrige:co,params:{l1:l1,l2:l2,H:H,fen:fen,S:S,c1:c1,c2:c2},rep:{A:A,L:arr(Lit,2),cout:best.c}};
}

// =====================================================================================
//  ASSEMBLAGE D’UN SUJET
// =====================================================================================
var THEMES={geo:[mPythagore,mThales],fonc:[mTarifs,mTableur],proba:[mUrne,mDes],stat:[mStats],algo:[mProgCalcul,mScratchDessin],
            arith:[mArith],espace:[mCone,mCuve],grand:[mVitesse,mSoldes,mPeinture]};
// répartition des 12 points d’exercices (les 2 points restants : clarté des raisonnements et rédaction)
var BAREMES={4:[[4,3,3,2],[3.5,3,3,2.5],[3,3,3,3],[4,3.5,2.5,2],[3.5,3.5,3,2]],5:[[3,2.5,2.5,2,2],[3,3,2,2,2],[2.5,2.5,2.5,2.5,2]],6:[[2.5,2,2,2,2,1.5],[2,2,2,2,2,2],[2.5,2.5,2,2,1.5,1.5]]};
var MODELES={pythagore:mPythagore,thales:mThales,tarifs:mTarifs,tableur:mTableur,urne:mUrne,des:mDes,stats:mStats,progcalcul:mProgCalcul,
  scratchdessin:mScratchDessin,arith:mArith,cone:mCone,cuve:mCuve,vitesse:mVitesse,soldes:mSoldes,peinture:mPeinture};
// force (facultatif) : liste d’identifiants de modèles à utiliser (adresse ?modeles=thales,cone,…), pour vérifier un modèle précis
function genere(graine,n,force){
  force=(force||[]).filter(function(id){return MODELES[id]});
  if(force.length)n=Math.min(6,Math.max(4,force.length));
  n=BAREMES[n]?n:4;
  R=mulberry32((graine*2654435761+n*97)>>>0);
  var cles=Object.keys(THEMES),cats,ex;
  if(force.length){ex=[];for(var i=0;i<n;i++)ex.push(MODELES[force[i%force.length]]())}
  else{
    do{cats=melange(cles).slice(0,n)}while(!((cats.indexOf("geo")>=0||cats.indexOf("espace")>=0)&&(cats.indexOf("fonc")>=0||cats.indexOf("algo")>=0)&&(cats.indexOf("proba")>=0||cats.indexOf("stat")>=0)));
    ex=cats.map(function(c){return choix(THEMES[c])()});
  }
  var bar=choix(BAREMES[n]).slice().sort(function(a,b){return b-a});
  var ordre=ex.map(function(e,i){return i}).sort(function(i,j){return ex[j].poids-ex[i].poids||i-j});
  ordre.forEach(function(i,r){ex[i].points=bar[r]});
  return {graine:graine,n:n,exercices:ex,total:bar.reduce(function(a,b){return a+b},0)+2};
}

// typographie : espaces insécables avant : ; ? ! et entre un nombre et son unité
function typo(racine){
  var w=document.createTreeWalker(racine,NodeFilter.SHOW_TEXT,null),n,l=[];while((n=w.nextNode()))l.push(n);
  l.forEach(function(t){if(t.parentNode&&/^(CODE|SCRIPT|STYLE)$/.test(t.parentNode.nodeName))return;
    t.nodeValue=t.nodeValue.replace(/ ([:;?!»])/g,"\u00a0$1").replace(/« /g,"«\u00a0")
      .replace(/(\d) (?=(cm|m|km|L|€|%|°C|min|h|pas|points?|litres)(?![A-Za-zÀ-ÿ]))/g,"$1\u00a0")});
}

function rendu(s){
  var bareme=s.exercices.map(function(e,i){return "Exercice "+(i+1)+" : "+point(e.points)}).join(" · ");
  var h='<header class="entete"><div class="ligne1"><span>Diplôme national du brevet</span><span>Sujet d’entraînement n° '+s.graine+'</span></div>'+
    '<h2>Mathématiques</h2><p class="sous-titre">Partie 2 : raisonnement et résolution de problèmes</p>'+
    '<p class="infos"><b>Durée : 1 h 40</b> · <b>14 points</b> · Calculatrice autorisée (en mode examen)</p></header>'+
    '<div class="consignes"><p>Ce sujet comporte '+s.n+' exercices indépendants, qui peuvent être traités dans l’ordre de son choix. '+
    'Toute trace de recherche, même incomplète, ou d’initiative, même non fructueuse, sera prise en compte dans l’évaluation.</p>'+
    '<p>La clarté et la précision des raisonnements ainsi que la qualité de la rédaction sont évaluées sur 2 points.</p><p class="bareme">'+bareme+' · Rédaction : 2 points</p></div>';
  s.exercices.forEach(function(e,i){h+='<section class="ex" data-id="'+e.id+'"><h3>Exercice '+(i+1)+' <span class="pts">('+point(e.points)+')</span><span class="th">'+e.theme+'</span></h3>'+e.enonce+'</section>'});
  h+='<p class="fin">Fin du sujet · Sujet généré automatiquement, non officiel</p>';
  var c='<header class="entete"><div class="ligne1"><span>Diplôme national du brevet</span><span>Sujet d’entraînement n° '+s.graine+'</span></div><h2>Corrigé</h2>'+
    '<p class="sous-titre">Partie 2 : raisonnement et résolution de problèmes</p></header>';
  s.exercices.forEach(function(e,i){c+='<section class="cor" data-id="'+e.id+'"><h3>Exercice '+(i+1)+' <span class="pts">('+point(e.points)+')</span><span class="th">'+e.theme+' · '+e.titre+'</span></h3>'+e.corrige+'</section>'});
  return {sujet:h,corrige:c};
}

window.BREVET={genere:genere,rendu:rendu,typo:typo,THEMES:THEMES,MODELES:MODELES};
})();
