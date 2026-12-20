// ============================================================================
//  QUESTIONS FLASH 3e : LISTE DES CHAPITRES (lue par 3eme/questions-flash/index.html)
//  Les noms et l'ordre suivent les chapitres du cours de 3e.
//   • dossier : nom du sous-dossier du chapitre (il contient son index.html)
//   • pret    : true quand le chapitre a des questions ; sinon la carte est grisée « En préparation »
//               (cliquable seulement avec ?brouillons dans l'adresse)
//   • url     : (facultatif) adresse d'une autre page, par exemple un exerciseur du collègue (../exerciseurs/…)
//  Le moteur et les styles sont ceux de la 6e : 6eme/questions-flash/commun/.
// ============================================================================
var CHAPITRES_3E = [
  { domaine: "Tests de fin d’année", chapitres: [
    { titre: "Test calcul",                                 dossier: "3qf-test-calcul",                  pret: true },
    { titre: "Brevet : automatismes",                       dossier: "3qf-brevet-automatismes",          pret: true },
    { titre: "Brevet : sujet d’entraînement", url: "../../3eme/brevet/sujet/index.html", pret: true, note: "Sujet complet à imprimer, avec corrigé" }
  ]},
  { domaine: "Nombres et calculs", chapitres: [
    { titre: "Équations",                           dossier: "3qf-equations",                    pret: true },
    // Fractions et puissances : c'est l'exerciseur du collègue (pas de chapitre de questions flash en double)
    { titre: "Rappels fractions, puissances",       url: "../../3eme/exerciseurs/3exo-relatifs-fractions-puissances/index.html", pret: true, note: "Exerciseur (réponses à taper)" },
    { titre: "Arithmétique",                        dossier: "3qf-arithmetique",                 pret: true },
    { titre: "Équations et programmes",            dossier: "3qf-programmes",                   pret: true },
    { titre: "Factorisation et développement",     dossier: "3qf-developpement-factorisation",  pret: true }
  ]},
  { domaine: "Fonctions", chapitres: [
    { titre: "Notions de fonction",                 dossier: "3qf-fonctions",                    pret: true },
    { titre: "Fonctions linéaires et affines",     dossier: "3qf-fonctions-affines",            pret: true }
  ]},
  { domaine: "Données et probabilités", chapitres: [
    { titre: "Statistiques",                        dossier: "3qf-statistiques",                 pret: true },
    { titre: "Probabilités",                        dossier: "3qf-probabilites",                 pret: true }
  ]},
  { domaine: "Espace et géométrie", chapitres: [
    { titre: "Rappels Pythagore",                   dossier: "3qf-pythagore",                    pret: true },
    { titre: "Théorème de Thalès",                  dossier: "3qf-thales",                       pret: true },
    { titre: "Trigonométrie",                       dossier: "3qf-trigonometrie",                pret: true },
    { titre: "Transformations et homothétie",      dossier: "3qf-transformations",              pret: true },
    { titre: "Espace et formules",                 dossier: "3qf-espace",                       pret: true }
  ]}
];
