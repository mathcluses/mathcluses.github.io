// ============================================================================
//  QUESTIONS FLASH 4e : LISTE DES CHAPITRES (lue par 4eme/questions-flash/index.html)
//   • dossier : nom du sous-dossier du chapitre (il contient son index.html)
//   • pret    : true quand le chapitre a des questions ; sinon la carte est grisée « En préparation »
//               (cliquable seulement avec ?brouillons dans l'adresse)
//   • url     : (facultatif) adresse d'une autre page, par exemple un exerciseur du collègue (../exerciseurs/…)
//  Le moteur et les styles sont ceux de la 6e : 6eme/questions-flash/commun/.
// ============================================================================
var CHAPITRES_4E = [
  { domaine: "Nombres et calculs", chapitres: [
    { titre: "Fractions et inverse",                dossier: "4qf-fractions",                 pret: true }
  ]},
  { domaine: "Exerciseurs", chapitres: [
    { titre: "Exerciseur : puissances et notation scientifique", url: "../../4eme/exerciseurs/4exo-puissances-notation-scientifique/index.html", pret: true, note: "Exerciseur (réponses à taper)" }
  ]}
];
