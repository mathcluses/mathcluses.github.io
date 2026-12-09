// ============================================================================
//  QUESTIONS FLASH 4e : LISTE DES CHAPITRES (lue par 4eme/questions-flash/index.html)
//   • dossier : nom du sous-dossier du chapitre (il contient son index.html)
//   • pret    : true quand le chapitre a des questions ; sinon la carte est grisée « En préparation »
//               (cliquable seulement avec ?brouillons dans l'adresse)
//   • url     : (facultatif) adresse d'une autre page, par exemple un exerciseur du collègue (../exerciseurs/…)
//  Le moteur et les styles sont ceux de la 6e : 6eme/questions-flash/commun/.
// ============================================================================
var CHAPITRES_4E = [
  { domaine: "Tests de fin d’année", chapitres: [
    { titre: "Test calcul numérique",               dossier: "4qf-test-calcul",               pret: true }
  ]},
  { domaine: "Nombres et calculs", chapitres: [
    { titre: "Nombres relatifs",                    dossier: "4qf-relatifs",                  pret: true },
    { titre: "Fractions et inverse",                dossier: "4qf-fractions",                 pret: true },
    // Puissances : c'est l'exerciseur du collègue (pas de chapitre de questions flash en double)
    { titre: "Puissances et notation scientifique", url: "../../4eme/exerciseurs/4exo-puissances-notation-scientifique/index.html", pret: true, note: "Exerciseur (réponses à taper)" },
    { titre: "Calcul littéral",                     dossier: "4qf-litteral",                  pret: true },
    { titre: "Équations",                           dossier: "4qf-equations",                 pret: true },
    { titre: "Proportionnalité, pourcentages, vitesses", dossier: "4qf-proportionnalite",     pret: true }
  ]},
  { domaine: "Données et probabilités", chapitres: [
    { titre: "Statistiques et probabilités",        dossier: "4qf-stats-probas",              pret: true }
  ]},
  { domaine: "Espace et géométrie", chapitres: [
    { titre: "Théorème de Pythagore",               dossier: "4qf-pythagore",                 pret: true },
    { titre: "Translations et rotations",           dossier: "4qf-transformations",           pret: true },
    { titre: "Pyramides, cônes, agrandissements",   dossier: "4qf-espace",                    pret: true }
  ]}
];
