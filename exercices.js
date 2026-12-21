// ============================================================================
//  LISTE DES EXERCICES DU SITE
//  C'est le seul fichier à modifier pour ajouter, retirer ou classer un exercice.
//  La page d'accueil (index.html) lit ce fichier et construit le catalogue.
// ============================================================================
//
//  ATTENTION À LA SYNTAXE (une erreur ici fait disparaître tout le catalogue) :
//   • les textes sont entre guillemets droits "…" ; pour une apostrophe, écrire ’ (pas ')
//   • les listes sont entre crochets [ ] avec des virgules entre les éléments
//   • une virgule après chaque exercice { … }, sauf (au choix) après le dernier
//   • si le catalogue est vide ou affiche une erreur : touche F12 dans le navigateur
//     pour voir la ligne fautive
// ============================================================================


// ----- RÉGLAGES GÉNÉRAUX ----------------------------------------------------
var SITE = {
  titre: "Exercices de mathématiques",
  intro: "Choisis un niveau et un thème, puis un exercice.",

  // Ordre d'affichage des boutons de filtre. Seuls les niveaux et thèmes utilisés par
  // au moins un exercice sont affichés. Pour créer un nouveau niveau ou thème :
  // l'ajouter ici (à la place voulue), puis l'utiliser dans les exercices.
  niveaux: ["6eme", "5eme", "4eme", "3eme"],
  themes: [
    "Nombres relatifs",
    "Fractions",
    "Puissances",
    "Notation scientifique",
    "Géométrie",
    "Brevet"
  ]
};


// ----- LES EXERCICES --------------------------------------------------------
//  Modèle à copier-coller pour un nouvel exercice :
//
//  {
//    titre: "Titre de l’exercice",
//    description: "Une phrase qui dit ce qu’on y travaille.",   // facultatif (non affiché sur les cartes)
//    niveaux: ["4eme"],                    // un ou plusieurs niveaux (déclarés dans SITE.niveaux)
//    themes: ["Fractions"],              // un ou plusieurs thèmes (déclarés dans SITE.themes)
//    format: "Séries de 10 questions",   // facultatif (non affiché sur les cartes)
//    url: "4eme/exerciseurs/4exo-nom-du-dossier/index.html",   // chemin du fichier de l’exerciseur
//    brouillon: true                     // facultatif : masque l’exercice (visible avec ?brouillons dans l’adresse)
//  },
//
var EXERCICES = [

  {
    titre: "Figures guidées : dessins géométriques à construire",
    description: "Rosace, hibou, chat, tigre, mandala, spirale d’or… : 13 dessins à construire pas à pas à la règle, à l’équerre et au compas, avec aperçu, correction animée, construction à l’écran et fiches A4 (élève et corrigé) à imprimer.",
    niveaux: ["6eme", "5eme", "4eme", "3eme"],
    themes: ["Géométrie"],
    format: "Programmes de construction · Correction animée · Impression A4",
    url: "6eme/figures-guidees/index.html"
  },

  {
    titre: "3eme Brevet : sujet d’entraînement",
    description: "Un sujet de brevet original à chaque clic (partie problèmes, format 2026), avec barème et corrigé détaillé, à imprimer.",
    niveaux: ["3eme"],
    themes: ["Brevet"],
    format: "Sujet complet · Corrigé · Impression A4",
    url: "3eme/brevet/sujet/index.html"
  },

  {
    titre: "4eme Exerciseurs : puissances et notation scientifique",
    description: "Calcul de puissances (exposants positifs ou négatifs, bases positives ou négatives), produits, quotients, notation scientifique. Séries de 10 questions ou mode progression.",
    niveaux: ["4eme"],
    themes: ["Puissances", "Notation scientifique"],
    format: "Séries de 10 questions · Mode progression",
    url: "4eme/exerciseurs/4exo-puissances-notation-scientifique/index.html"
  },

  {
    titre: "3eme Exerciseurs : relatifs, fractions, puissances",
    description: "Séries de 10 questions avec correction détaillée, ou parcours en 20 étapes où chaque type de calcul doit être réussi avant de passer au suivant.",
    niveaux: ["3eme"],
    themes: ["Fractions", "Puissances"],
    format: "Séries de 10 questions · Mode progression",
    url: "3eme/exerciseurs/3exo-relatifs-fractions-puissances/index.html"
  },

  {
    titre: "5eme Exerciseurs : additions et soustractions de relatifs",
    description: "Additions, soustractions et mélanges de 4 à 7 nombres relatifs, avec options écriture simplifiée et nombres décimaux.",
    niveaux: ["5eme"],
    themes: ["Nombres relatifs"],
    format: "Séries de 10 questions",
    url: "5eme/exerciseurs/5exo-relatifs-additions-soustractions/index.html"
  },

  {
    titre: "Géométrie libre : règle, équerre, compas, rapporteur",
    description: "Une grande feuille (quadrillée, pointée ou blanche) pour tracer librement avec les instruments virtuels, nommer et coder, puis imprimer en A4 à l’échelle ou télécharger l’image.",
    niveaux: ["6eme", "5eme", "4eme", "3eme"],
    themes: ["Géométrie"],
    format: "Outil · Impression A4 · Image PNG",
    url: "6eme/geometrie-libre/index.html"
  }

];
