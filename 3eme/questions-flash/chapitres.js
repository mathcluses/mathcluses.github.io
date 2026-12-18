// ============================================================================
//  QUESTIONS FLASH 3e : LISTE DES CHAPITRES (lue par 3eme/questions-flash/index.html)
//  Les noms et l'ordre suivent les chapitres du cours de 3e (numéros entre parenthèses).
//   • dossier : nom du sous-dossier du chapitre (il contient son index.html)
//   • pret    : true quand le chapitre a des questions ; sinon la carte est grisée « En préparation »
//               (cliquable seulement avec ?brouillons dans l'adresse)
//   • url     : (facultatif) adresse d'une autre page, par exemple un exerciseur du collègue (../exerciseurs/…)
//  Le moteur et les styles sont ceux de la 6e : 6eme/questions-flash/commun/.
// ============================================================================
var CHAPITRES_3E = [
  { domaine: "Tests de fin d’année", chapitres: [
    { titre: "Test calcul",                                 dossier: "3qf-test-calcul",                  pret: true }
  ]},
  { domaine: "Nombres et calculs", chapitres: [
    { titre: "Équations (ch. 2)",                           dossier: "3qf-equations",                    pret: true },
    // Fractions et puissances : c'est l'exerciseur du collègue (pas de chapitre de questions flash en double)
    { titre: "Rappels fractions, puissances (ch. 5)",       url: "../../3eme/exerciseurs/3exo-relatifs-fractions-puissances/index.html", pret: true, note: "Exerciseur (réponses à taper)" },
    { titre: "Arithmétique (ch. 8)",                        dossier: "3qf-arithmetique",                 pret: true },
    { titre: "Équations et programmes (ch. 10)",            dossier: "3qf-programmes",                   pret: true },
    { titre: "Factorisation et développement (ch. 11)",     dossier: "3qf-developpement-factorisation",  pret: true }
  ]},
  { domaine: "Fonctions", chapitres: [
    { titre: "Notions de fonction (ch. 6)",                 dossier: "3qf-fonctions",                    pret: true },
    { titre: "Fonctions linéaires et affines (ch. 13)",     dossier: "3qf-fonctions-affines",            pret: true }
  ]},
  { domaine: "Données et probabilités", chapitres: [
    { titre: "Statistiques (ch. 1)",                        dossier: "3qf-statistiques",                 pret: true },
    { titre: "Probabilités (ch. 4)",                        dossier: "3qf-probabilites",                 pret: true }
  ]},
  { domaine: "Espace et géométrie", chapitres: [
    { titre: "Rappels Pythagore (ch. 3)",                   dossier: "3qf-pythagore",                    pret: true },
    { titre: "Théorème de Thalès (ch. 7)",                  dossier: "3qf-thales",                       pret: true },
    { titre: "Trigonométrie (ch. 9)",                       dossier: "3qf-trigonometrie",                pret: true },
    { titre: "Transformations et homothétie (ch. 12)",      dossier: "3qf-transformations",              pret: true },
    { titre: "Espace et formules (ch. 14)",                 dossier: "3qf-espace",                       pret: true }
  ]}
];
