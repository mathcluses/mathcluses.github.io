// ============================================================================
//  THÈME CLAIR / SOMBRE ET COULEUR DU NIVEAU (pages sans flash.js : listes de chapitres, sujet de brevet…)
//  À charger dans le <head> (avant l'affichage, pas de « flash » de la mauvaise couleur).
//  • thème : celui du téléphone ou de l'ordinateur (prefers-color-scheme), sauf si l'élève a choisi
//    avec le bouton ☀️ / 🌙 (choix gardé sur l'appareil, clé « theme-site ») ;
//  • niveau : <html data-niveau="6|5|4|3"> d'après l'adresse (…/5eme/…), pour les couleurs du niveau ;
//  • le bouton se place tout seul dans la ligne « .retour » (ou dans un élément [data-theme-place]).
//  flash.js contient le même code (les chapitres ne chargent que flash.js) : garder les deux pareils.
// ============================================================================
(function(){
  if(window.THEME)return;
  var CLE="theme-site",html=document.documentElement;
  var mq=window.matchMedia?matchMedia("(prefers-color-scheme: light)"):null;
  var m=location.pathname.match(/\/([3-6])eme\//);if(m&&!html.getAttribute("data-niveau"))html.setAttribute("data-niveau",m[1]);
  function choisi(){try{return localStorage.getItem(CLE)}catch(e){return null}}
  function actuel(){return html.getAttribute("data-theme")||"sombre"}
  function maj(b){var c=actuel()==="clair";b.textContent=c?"🌙":"☀️";b.setAttribute("aria-label",c?"Passer en mode sombre":"Passer en mode clair");b.title=b.getAttribute("aria-label")}
  function appliquer(){
    var t=choisi();if(t!=="clair"&&t!=="sombre")t=mq&&mq.matches?"clair":"sombre";
    html.setAttribute("data-theme",t);
    [].forEach.call(document.querySelectorAll(".theme-btn"),maj);
    try{document.dispatchEvent(new CustomEvent("theme",{detail:t}))}catch(e){}
  }
  function bouton(parent){
    if(!parent||parent.querySelector(".theme-btn"))return;
    var b=document.createElement("button");b.type="button";b.className="theme-btn";maj(b);
    b.addEventListener("click",function(e){
      e.stopPropagation();
      try{localStorage.setItem(CLE,actuel()==="clair"?"sombre":"clair")}catch(_){}
      appliquer();
    });
    parent.appendChild(b);
  }
  function auto(){bouton(document.querySelector("[data-theme-place]")||document.querySelector(".retour"))}
  appliquer();
  if(mq){var f=function(){if(!choisi())appliquer()};if(mq.addEventListener)mq.addEventListener("change",f);else if(mq.addListener)mq.addListener(f)}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",auto);else auto();
  window.THEME={bouton:bouton,appliquer:appliquer,actuel:actuel};
})();
