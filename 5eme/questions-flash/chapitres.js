// ============================================================================
//  QUESTIONS FLASH 5e : LISTE DES CHAPITRES (lue par 5eme/questions-flash/index.html)
//   • dossier : nom du sous-dossier du chapitre (il contient son index.html)
//   • pret    : true quand le chapitre a des questions ; sinon la carte est grisée « En préparation »
//               (cliquable seulement avec ?brouillons dans l'adresse)
//   • url     : (facultatif) adresse d'une autre page, par exemple un exerciseur du collègue (../exerciseurs/…)
//  Le moteur et les styles sont ceux de la 6e : 6eme/questions-flash/commun/.
// ============================================================================
var CHAPITRES_5E = [
  { domaine: "Tests de fin d’année", chapitres: [
    { titre: "Test calcul numérique",               dossier: "5qf-test-calcul",               pret: true }
  ]},
  { domaine: "Nombres et calculs", chapitres: [
    { titre: "Priorités et calcul mental",          dossier: "5qf-priorites",                 pret: true },
    { titre: "Nombres relatifs",                    dossier: "5qf-relatifs",                  pret: true },
    { titre: "Relatifs : additions et soustractions", url: "../../5eme/exerciseurs/5exo-relatifs-additions-soustractions/index.html", pret: true, note: "Exerciseur (réponses à taper)" },
    { titre: "Fractions",                           dossier: "5qf-fractions",                 pret: true },
    { titre: "Proportionnalité",                    dossier: "5qf-proportionnalite",          pret: true },
    { titre: "Arithmétique",                        dossier: "5qf-arithmetique",              pret: true },
    { titre: "Calcul littéral et équations",        dossier: "5qf-litteral",                  pret: true }
  ]},
  { domaine: "Données et probabilités", chapitres: [
    { titre: "Statistiques et probabilités",        dossier: "5qf-stats-probas",              pret: true }
  ]},
  { domaine: "Espace et géométrie", chapitres: [
    { titre: "Angles et triangles",                 dossier: "5qf-angles-triangles",          pret: true },
    { titre: "Symétrie centrale et parallélogrammes", dossier: "5qf-symetrie-parallelogramme", pret: true },
    { titre: "Aires et volumes",                    dossier: "5qf-aires-volumes",             pret: true }
  ]}
];
