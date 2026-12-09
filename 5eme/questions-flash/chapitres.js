// ============================================================================
//  QUESTIONS FLASH 5e : LISTE DES CHAPITRES (lue par 5eme/questions-flash/index.html)
//   • dossier : nom du sous-dossier du chapitre (il contient son index.html)
//   • pret    : true quand le chapitre a des questions ; sinon la carte est grisée « En préparation »
//               (cliquable seulement avec ?brouillons dans l'adresse)
//   • url     : (facultatif) adresse d'une autre page, par exemple un exerciseur du collègue (../exerciseurs/…)
//  Le moteur et les styles sont ceux de la 6e : 6eme/questions-flash/commun/.
// ============================================================================
var CHAPITRES_5E = [
  { domaine: "Nombres et calculs", chapitres: [
    { titre: "Fractions",                           dossier: "5qf-fractions",                 pret: true }
  ]},
  { domaine: "Exerciseurs", chapitres: [
    { titre: "Exerciseur : additions et soustractions de relatifs", url: "../../5eme/exerciseurs/5exo-relatifs-additions-soustractions/index.html", pret: true, note: "Exerciseur (réponses à taper)" }
  ]}
];
