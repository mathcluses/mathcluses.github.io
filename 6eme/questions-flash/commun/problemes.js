// ============================================================================
//  PROBLÈMES 6e (2 ou 3 opérations), rangés par chapitre puis par thème.
//  Utilisés par l'outil « Pixel art » (pixel-art/index.html) : option « Problème ».
//  Chaque générateur reçoit h (= FLASH.outils) et renvoie
//    { q: énoncé, r: nombre (la réponse), unite: "€" (facultatif), correction: "calcul détaillé" }
//  Les nombres sont choisis pour que les calculs tombent juste (pas de division qui ne se termine pas).
// ============================================================================
(function(){
  var PRENOMS=["Léa","Yanis","Inès","Noah","Maëlys","Adam","Jade","Ibrahim","Chloé","Rayan","Lina","Enzo","Sofia","Moussa","Camille","Ilyes"];
  function p(h){return h.choix(PRENOMS)}
  function e(h,x){return h.nb(Math.round(x*100)/100)}               // nombre écrit à la française
  function eur(h,x){return e(h,x)+" €"}
  function c2(x){return Math.round(x*100)/100}                      // arrondi au centime (erreurs de virgule flottante)
  function prix(h,a,b){return h.rnd(a*10,b*10)/10+h.choix([0,0,0.05,0.09])}  // prix « réaliste » en euros

  var PB={
    "6qf-nombres-entiers":[
      {nom:"Additionner et soustraire de grands nombres",gens:[
        function(h){var a=h.rnd(120,480)*100+h.rnd(0,99),b=h.rnd(80,300)*100+h.rnd(0,99),c=h.rnd(10,90)*100;
          return {q:"Un stade compte "+e(h,a)+" places en tribune nord et "+e(h,b)+" places en tribune sud. Lors d’un match, "+e(h,c)+" places sont restées vides. Combien y avait-il de spectateurs ?",
                  r:a+b-c,correction:e(h,a)+" + "+e(h,b)+" = "+e(h,a+b)+" places ; "+e(h,a+b)+" − "+e(h,c)+" = "+e(h,a+b-c)+" spectateurs."}},
        function(h){var a=h.rnd(1200,4800),b=h.rnd(300,1100),c=h.rnd(200,900);
          return {q:"Une ville avait "+e(h,a*10)+" habitants. En dix ans, "+e(h,b*10)+" personnes sont arrivées et "+e(h,c*10)+" sont parties. Combien y a-t-il d’habitants maintenant ?",
                  r:(a+b-c)*10,correction:e(h,a*10)+" + "+e(h,b*10)+" − "+e(h,c*10)+" = "+e(h,(a+b-c)*10)+" habitants."}}
      ]},
      {nom:"Multiplier puis additionner",gens:[
        function(h){var n1=h.rnd(3,6),c1=h.rnd(24,30),n2=h.rnd(2,5),c2_=h.rnd(20,29);
          return {q:"Un collège a "+n1+" classes de 6e de "+c1+" élèves et "+n2+" classes de 5e de "+c2_+" élèves. Combien d’élèves y a-t-il en 6e et en 5e ?",
                  r:n1*c1+n2*c2_,correction:n1+" × "+c1+" = "+(n1*c1)+" ; "+n2+" × "+c2_+" = "+(n2*c2_)+" ; "+(n1*c1)+" + "+(n2*c2_)+" = "+(n1*c1+n2*c2_)+" élèves."}},
        function(h){var r=h.rnd(12,25),pl=h.rnd(18,32),v=h.rnd(10,60);
          return {q:"Une salle de spectacle a "+r+" rangées de "+pl+" fauteuils. "+v+" fauteuils sont vides. Combien de spectateurs sont assis ?",
                  r:r*pl-v,correction:r+" × "+pl+" = "+(r*pl)+" fauteuils ; "+(r*pl)+" − "+v+" = "+(r*pl-v)+" spectateurs."}}
      ]}
    ],
    "6qf-nombres-decimaux":[
      {nom:"Monnaie à rendre",gens:[
        function(h){var a=prix(h,2,9),b=prix(h,1,6),bil=a+b<10?10:20,n=p(h);
          return {q:n+" achète un livre à "+eur(h,a)+" et un cahier à "+eur(h,b)+". "+(n)+" paie avec un billet de "+bil+" €. Combien doit-on lui rendre ?",
                  r:c2(bil-a-b),unite:"€",correction:e(h,a)+" + "+e(h,b)+" = "+e(h,c2(a+b))+" € ; "+bil+" − "+e(h,c2(a+b))+" = "+e(h,c2(bil-a-b))+" €."}},
        function(h){var a=prix(h,8,19),b=prix(h,3,9),c=prix(h,1,4),n=p(h),t=c2(a+b+c),bil=t<30?30:50;
          return {q:"Au marché, "+n+" dépense "+eur(h,a)+" chez le boucher, "+eur(h,b)+" chez le fromager et "+eur(h,c)+" pour du pain. "+n+" avait "+bil+" €. Combien lui reste-t-il ?",
                  r:c2(bil-t),unite:"€",correction:e(h,a)+" + "+e(h,b)+" + "+e(h,c)+" = "+e(h,t)+" € ; "+bil+" − "+e(h,t)+" = "+e(h,c2(bil-t))+" €."}}
      ]},
      {nom:"Longueurs et masses",gens:[
        function(h){var L=h.rnd(8,15),a=h.rnd(15,45)/10,b=h.rnd(10,35)/10;
          return {q:"Une corde mesure "+L+" m. On en coupe un morceau de "+e(h,a)+" m, puis un autre de "+e(h,b)+" m. Quelle longueur de corde reste-t-il (en m) ?",
                  r:c2(L-a-b),unite:"m",correction:e(h,a)+" + "+e(h,b)+" = "+e(h,c2(a+b))+" m ; "+L+" − "+e(h,c2(a+b))+" = "+e(h,c2(L-a-b))+" m."}},
        function(h){var v=c2(h.rnd(4,9)/10+h.rnd(1,9)/100),n=h.rnd(3,6),w=h.choix([0.8,1.2,0.45,1.35,0.65]),t=c2(n*w);
          return {q:"Un sac vide pèse "+e(h,v)+" kg. On y met "+n+" livres de "+e(h,w)+" kg chacun. Combien pèse le sac rempli (en kg) ?",
                  r:c2(v+t),unite:"kg",correction:n+" × "+e(h,w)+" = "+e(h,t)+" kg ; "+e(h,v)+" + "+e(h,t)+" = "+e(h,c2(v+t))+" kg."}}
      ]}
    ],
    "6qf-addition-soustraction":[
      {nom:"Achats et monnaie",gens:[
        function(h){var a=prix(h,3,12),b=prix(h,2,8),n=p(h),bil=a+b<20?20:50;
          return {q:n+" achète un ballon à "+eur(h,a)+" et une gourde à "+eur(h,b)+". Combien rend-on à "+n+" qui paie avec un billet de "+bil+" € ?",
                  r:c2(bil-a-b),unite:"€",correction:e(h,a)+" + "+e(h,b)+" = "+e(h,c2(a+b))+" € ; "+bil+" − "+e(h,c2(a+b))+" = "+e(h,c2(bil-a-b))+" €."}},
        function(h){var s=h.rnd(40,90),a=prix(h,5,15),b=prix(h,10,20),n=p(h);
          return {q:n+" a "+s+" € d’économies. Sa grand-mère lui donne "+eur(h,a)+", puis "+n+" s’achète un jeu à "+eur(h,b)+". Combien d’argent a maintenant "+n+" ?",
                  r:c2(s+a-b),unite:"€",correction:s+" + "+e(h,a)+" = "+e(h,c2(s+a))+" € ; "+e(h,c2(s+a))+" − "+e(h,b)+" = "+e(h,c2(s+a-b))+" €."}}
      ]},
      {nom:"Distances",gens:[
        function(h){var t=h.rnd(180,320)/10,a=h.rnd(55,90)/10,b=h.rnd(60,95)/10;
          return {q:"Une randonnée fait "+e(h,t)+" km. Le matin, le groupe parcourt "+e(h,a)+" km, puis "+e(h,b)+" km l’après-midi. Combien de kilomètres reste-t-il pour le lendemain ?",
                  r:c2(t-a-b),unite:"km",correction:e(h,a)+" + "+e(h,b)+" = "+e(h,c2(a+b))+" km ; "+e(h,t)+" − "+e(h,c2(a+b))+" = "+e(h,c2(t-a-b))+" km."}}
      ]}
    ],
    "6qf-multiplication-division":[
      {nom:"Achats en quantité",gens:[
        function(h){var n=h.rnd(3,8),pa=h.choix([1.2,1.5,2.4,0.8,1.75,2.5]),m=h.rnd(2,6),pb=h.choix([0.6,0.9,1.1,0.45,1.3]);
          return {q:"Pour la rentrée, on achète "+n+" cahiers à "+eur(h,pa)+" l’un et "+m+" stylos à "+eur(h,pb)+" l’un. Quel est le prix total ?",
                  r:c2(n*pa+m*pb),unite:"€",correction:n+" × "+e(h,pa)+" = "+e(h,c2(n*pa))+" € ; "+m+" × "+e(h,pb)+" = "+e(h,c2(m*pb))+" € ; total : "+e(h,c2(n*pa+m*pb))+" €."}},
        function(h){var n=h.rnd(3,6),pa=h.choix([12.5,8.9,15.4,9.95,6.5]),bil=Math.ceil(n*pa/10+0.001)*10+h.choix([0,10,20]);   // jamais le compte juste
          return {q:"Une famille achète "+n+" places de cinéma à "+eur(h,pa)+" chacune et paie avec "+bil+" €. Combien lui rend-on ?",
                  r:c2(bil-n*pa),unite:"€",correction:n+" × "+e(h,pa)+" = "+e(h,c2(n*pa))+" € ; "+bil+" − "+e(h,c2(n*pa))+" = "+e(h,c2(bil-n*pa))+" €."}}
      ]},
      {nom:"Partager",gens:[
        function(h){var k=h.rnd(3,6),part=h.rnd(8,25)+h.choix([0,0.5]),rem=h.rnd(1,4)*5;
          var tot=c2(k*part+rem);
          return {q:k+" amis vont au restaurant. L’addition est de "+eur(h,tot)+", mais ils ont un bon de réduction de "+rem+" €. Ils partagent le reste en parts égales. Combien paie chacun ?",
                  r:part,unite:"€",correction:e(h,tot)+" − "+rem+" = "+e(h,c2(tot-rem))+" € ; "+e(h,c2(tot-rem))+" ÷ "+k+" = "+e(h,part)+" €."}},
        function(h){var pp=h.choix([0.45,0.6,0.75,0.35,1.2]),n=h.choix([4,6,8,10,12]),m=h.rnd(3,9)*n/ (n%2?1:2);
          m=Math.round(m);
          return {q:"Un paquet de "+n+" yaourts coûte "+eur(h,c2(pp*n))+". Combien coûtent "+m+" yaourts ?",
                  r:c2(pp*m),unite:"€",correction:e(h,c2(pp*n))+" ÷ "+n+" = "+e(h,pp)+" € le yaourt ; "+m+" × "+e(h,pp)+" = "+e(h,c2(pp*m))+" €."}}
      ]}
    ],
    "6qf-multiples-diviseurs":[
      {nom:"Ranger, transporter (division euclidienne)",gens:[
        function(h){var cap=h.choix([6,12]),n=h.rnd(40,160);if(n%cap===0)n++;
          return {q:"Un fermier a ramassé "+n+" œufs. Il les range dans des boîtes de "+cap+". Combien de boîtes lui faut-il pour ranger tous les œufs ?",
                  r:Math.ceil(n/cap),correction:n+" = "+cap+" × "+Math.floor(n/cap)+" + "+(n%cap)+" : il faut "+Math.floor(n/cap)+" boîtes pleines et une de plus pour les "+(n%cap)+" œufs restants, soit "+Math.ceil(n/cap)+" boîtes."}},
        function(h){var el=h.rnd(95,230),acc=h.rnd(6,14),cap=h.choix([50,55,60]);if((el+acc)%cap===0)acc++;
          return {q:el+" élèves et "+acc+" accompagnateurs partent en sortie. Un car peut transporter "+cap+" personnes. Combien de cars faut-il réserver ?",
                  r:Math.ceil((el+acc)/cap),correction:el+" + "+acc+" = "+(el+acc)+" personnes ; "+(el+acc)+" = "+cap+" × "+Math.floor((el+acc)/cap)+" + "+((el+acc)%cap)+", donc "+Math.ceil((el+acc)/cap)+" cars."}}
      ]},
      {nom:"Combien de paquets ?",gens:[
        function(h){var k=h.rnd(3,8),t=h.choix([24,36,48,60,72]);var b=k*t+h.rnd(1,t-1);
          return {q:"Une librairie reçoit "+b+" livres. Elle remplit le plus possible d’étagères de "+t+" livres. Combien de livres reste-t-il, qui ne remplissent pas une étagère entière ?",
                  r:b%t,correction:b+" = "+t+" × "+Math.floor(b/t)+" + "+(b%t)+" : "+Math.floor(b/t)+" étagères pleines, il reste "+(b%t)+" livres."}}
      ]}
    ],
    "6qf-fractions":[
      {nom:"Fraction d’une quantité, puis ce qui reste",gens:[
        function(h){var d=h.choix([4,5,8,3,6]),n=h.rnd(1,d-1);while(h.pgcd(n,d)>1)n=h.rnd(1,d-1);var tot=d*h.rnd(3,8);
          return {q:"Dans une classe de "+tot+" élèves, "+h.frac(n,d)+" des élèves mangent à la cantine. Combien d’élèves ne mangent pas à la cantine ?",
                  r:tot-tot/d*n,correction:tot+" ÷ "+d+" = "+(tot/d)+" ; "+(tot/d)+" × "+n+" = "+(tot/d*n)+" mangent à la cantine ; "+tot+" − "+(tot/d*n)+" = "+(tot-tot/d*n)+" élèves."}},
        function(h){var d=h.choix([5,4,10,3]),n=h.rnd(1,d-1);while(h.pgcd(n,d)>1)n=h.rnd(1,d-1);var s=d*h.rnd(5,12),c=h.rnd(3,9),nm=p(h);
          if(s-s/d*n-c<=0)c=1;
          return {q:nm+" a "+s+" €. "+nm+" dépense "+h.frac(n,d)+" de cette somme pour un livre, puis "+c+" € pour le cinéma. Combien lui reste-t-il ?",
                  r:s-s/d*n-c,unite:"€",correction:s+" ÷ "+d+" × "+n+" = "+(s/d*n)+" € pour le livre ; "+s+" − "+(s/d*n)+" − "+c+" = "+(s-s/d*n-c)+" €."}}
      ]},
      {nom:"Parts d’un gâteau, d’une durée",gens:[
        function(h){var a=h.choix([4,6,12]),nb=h.rnd(1,a/2),nc=h.rnd(1,a/2-1||1);
          return {q:"Un gâteau est coupé en "+a+" parts égales. Lucas en mange "+nb+", Emma en mange "+nc+". Quelle fraction du gâteau reste-t-il ?",
                  fraction:[a-nb-nc,a],correction:nb+" + "+nc+" = "+(nb+nc)+" parts mangées sur "+a+" ; il reste "+(a-nb-nc)+" parts : "+(a-nb-nc)+"/"+a+" du gâteau."}},
        function(h){var d=h.choix([3,4,6]),n=h.rnd(1,d-1);
          return {q:"Un film dure 2 heures. On en a déjà regardé "+h.frac(n,d)+". Combien de minutes reste-t-il ?",
                  r:120-120/d*n,unite:"min",correction:"2 h = 120 min ; 120 ÷ "+d+" × "+n+" = "+(120/d*n)+" min déjà vues ; 120 − "+(120/d*n)+" = "+(120-120/d*n)+" min."}}
      ]}
    ],
    "6qf-proportionnalite":[
      {nom:"Prix et quantités",gens:[
        function(h){var u=h.choix([0.9,1.2,0.75,1.5,2.4,0.6]),a=h.choix([4,5,6,8]),b=h.choix([3,7,9,10,12,15]);if(a===b)b++;
          return {q:a+" croissants coûtent "+eur(h,c2(u*a))+". Combien coûtent "+b+" croissants ?",
                  r:c2(u*b),unite:"€",correction:e(h,c2(u*a))+" ÷ "+a+" = "+e(h,u)+" € le croissant ; "+b+" × "+e(h,u)+" = "+e(h,c2(u*b))+" €."}},
        function(h){var a=h.choix([2,3,4,5]),q=h.choix([1.5,2,2.5,3.2]),b=a*h.choix([2,3,4]);
          return {q:a+" kg de pommes coûtent "+eur(h,c2(a*q))+". Combien coûtent "+b+" kg de pommes ?",
                  r:c2(b*q),unite:"€",correction:b+" kg, c’est "+(b/a)+" fois plus que "+a+" kg : "+e(h,c2(a*q))+" × "+(b/a)+" = "+e(h,c2(b*q))+" €."}}
      ]},
      {nom:"Recettes",gens:[
        function(h){var p0=h.choix([4,6]),f=p0*h.choix([25,40,50,60]),pn=h.choix([2,3,8,9,10,12]);if(pn===p0)pn=10;   // f divisible par p0
          return {q:"Pour faire un gâteau pour "+p0+" personnes, il faut "+f+" g de farine. Quelle masse de farine faut-il pour "+pn+" personnes (en g) ?",
                  r:f/p0*pn,unite:"g",correction:f+" ÷ "+p0+" = "+e(h,f/p0)+" g par personne ; "+e(h,f/p0)+" × "+pn+" = "+e(h,f/p0*pn)+" g."}},
        function(h){var c=h.choix([5,6,7,8]),d=h.choix([150,250,300,350,400]);
          return {q:"Une voiture consomme "+c+" L d’essence pour 100 km. Combien de litres consomme-t-elle pour "+d+" km ?",
                  r:c*d/100,unite:"L",correction:d+" km, c’est "+e(h,d/100)+" fois 100 km : "+c+" × "+e(h,d/100)+" = "+e(h,c*d/100)+" L."}}
      ]}
    ],
    "6qf-pourcentages":[
      {nom:"Soldes et réductions",gens:[
        function(h){var pr=h.choix([20,40,60,80,120,30,50]),t=h.choix([10,20,25,50,30]);
          return {q:"Un pull coûte "+pr+" €. Pendant les soldes, il est réduit de "+t+" %. Quel est son nouveau prix ?",
                  r:pr-pr*t/100,unite:"€",correction:t+" % de "+pr+" = "+e(h,pr*t/100)+" € de réduction ; "+pr+" − "+e(h,pr*t/100)+" = "+e(h,pr-pr*t/100)+" €."}}
      ]},
      {nom:"Effectifs",gens:[
        function(h){var n=h.choix([20,25,30,40,50]),t=h.choix([10,20,40,60,30]);if((n*t)%100)t=20;
          return {q:"Dans un club de "+n+" adhérents, "+t+" % sont des filles. Combien y a-t-il de garçons ?",
                  r:n-n*t/100,correction:t+" % de "+n+" = "+(n*t/100)+" filles ; "+n+" − "+(n*t/100)+" = "+(n-n*t/100)+" garçons."}},
        function(h){var n=h.choix([200,300,400,500,600]),t=h.choix([10,25,50,75,20]);
          return {q:"Un collège a "+n+" élèves. "+t+" % sont demi-pensionnaires. Combien d’élèves ne sont pas demi-pensionnaires ?",
                  r:n-n*t/100,correction:t+" % de "+n+" = "+(n*t/100)+" ; "+n+" − "+(n*t/100)+" = "+(n-n*t/100)+" élèves."}}
      ]}
    ],
    "6qf-longueurs-perimetres":[
      {nom:"Clôtures et tours",gens:[
        function(h){var L=h.rnd(12,30),l=h.rnd(6,L-2),po=h.choix([2,3,4]);
          return {q:"Un jardin rectangulaire mesure "+L+" m sur "+l+" m. On veut l’entourer de grillage en laissant un portail de "+po+" m. Quelle longueur de grillage faut-il (en m) ?",
                  r:2*(L+l)-po,unite:"m",correction:"Périmètre : 2 × ("+L+" + "+l+") = "+(2*(L+l))+" m ; "+(2*(L+l))+" − "+po+" = "+(2*(L+l)-po)+" m."}},
        function(h){var L=h.choix([60,80,100]),l=h.choix([30,40,50]),t=h.rnd(2,5);
          return {q:"Une piste a la forme d’un rectangle de "+L+" m sur "+l+" m. Inès fait "+t+" tours de piste. Quelle distance parcourt-elle (en m) ?",
                  r:t*2*(L+l),unite:"m",correction:"Un tour : 2 × ("+L+" + "+l+") = "+(2*(L+l))+" m ; "+t+" × "+(2*(L+l))+" = "+(t*2*(L+l))+" m."}}
      ]},
      {nom:"Prix d’une bordure",gens:[
        function(h){var c=h.rnd(3,9),pm=h.choix([2,3,4,5,1.5]);
          return {q:"On pose une bordure tout autour d’un bac à sable carré de "+c+" m de côté. La bordure coûte "+eur(h,pm)+" le mètre. Quel est le prix de la bordure ?",
                  r:c2(4*c*pm),unite:"€",correction:"Périmètre : 4 × "+c+" = "+(4*c)+" m ; "+(4*c)+" × "+e(h,pm)+" = "+e(h,c2(4*c*pm))+" €."}}
      ]}
    ],
    "6qf-aires":[
      {nom:"Peinture et carrelage",gens:[
        function(h){var L=h.rnd(5,8),l=h.rnd(3,L-1),pm=h.choix([20,25,30,15,12]);
          return {q:"Une chambre rectangulaire mesure "+L+" m sur "+l+" m. Le carrelage coûte "+pm+" € le m². Combien coûte le carrelage de toute la chambre ?",
                  r:L*l*pm,unite:"€",correction:"Aire : "+L+" × "+l+" = "+(L*l)+" m² ; "+(L*l)+" × "+pm+" = "+(L*l*pm)+" €."}},
        function(h){var L=h.rnd(4,9),H=h.choix([2.5,3]),pl=h.choix([1,2]),ph=2;
          return {q:"Un mur mesure "+L+" m de long et "+e(h,H)+" m de haut. Il a une porte de "+pl+" m sur "+ph+" m qu’on ne peint pas. Quelle aire faut-il peindre (en m²) ?",
                  r:c2(L*H-pl*ph),unite:"m²",correction:"Mur : "+L+" × "+e(h,H)+" = "+e(h,L*H)+" m² ; porte : "+pl+" × "+ph+" = "+(pl*ph)+" m² ; "+e(h,L*H)+" − "+(pl*ph)+" = "+e(h,c2(L*H-pl*ph))+" m²."}}
      ]}
    ],
    "6qf-volumes":[
      {nom:"Aquariums et boîtes",gens:[
        function(h){var L=h.choix([40,50,60,80]),l=h.choix([20,25,30]),H=h.choix([20,30,40]);
          return {q:"Un aquarium a la forme d’un pavé droit de "+L+" cm sur "+l+" cm sur "+H+" cm. Combien de litres d’eau peut-il contenir ? (1 L = 1 000 cm³)",
                  r:L*l*H/1000,unite:"L",correction:L+" × "+l+" × "+H+" = "+e(h,L*l*H)+" cm³ ; "+e(h,L*l*H)+" cm³ = "+e(h,L*l*H/1000)+" L."}},
        function(h){var a=h.rnd(3,6),b=h.rnd(2,5),c=h.rnd(2,4),k=h.rnd(3,9);
          return {q:"Une boîte en forme de pavé droit de "+a+" cm sur "+b+" cm sur "+c+" cm est remplie de cubes de 1 cm de côté. On en retire "+k+". Combien de cubes reste-t-il ?",
                  r:a*b*c-k,correction:a+" × "+b+" × "+c+" = "+(a*b*c)+" cubes ; "+(a*b*c)+" − "+k+" = "+(a*b*c-k)+" cubes."}}
      ]}
    ]
  };
  // les prix s'écrivent avec deux chiffres après la virgule : « 7,5 € » devient « 7,50 € »
  function centimes(t){return String(t).replace(/(\d,\d)(?!\d)(\s| )*€/g,"$10 €")}
  Object.keys(PB).forEach(function(ch){PB[ch].forEach(function(th){th.gens=th.gens.map(function(g){return function(h){
    var r=g(h);r.q=centimes(r.q);if(r.correction)r.correction=centimes(r.correction);return r}})})});
  window.PROBLEMES_6E=PB;
  window.PROBLEMES_CENTIMES=centimes;
})();
