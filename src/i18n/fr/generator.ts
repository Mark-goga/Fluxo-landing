import type { GeneratorPageContent } from "@site/components/tools/GeneratorPage.astro";
import { localeConfig } from "@site/config/locales";

export const generator: GeneratorPageContent = {
  locale: "fr",
  routePath: localeConfig.fr.generator,
  metaTitle: "Fiche de révision IA gratuite : flashcards et QCM",
  metaDescription: "Colle ton cours et l’IA crée tes fiches de révision : flashcards ou QCM corrigé. Gratuit, sans inscription. Fluxo te les fait réviser au bon moment.",
  breadcrumbs: [
    { label: "Fluxo", href: "/fr/" },
    { label: "Fiches de révision IA" },
  ],
  eyebrow: "Outil gratuit · IA",
  titleHtml: "Fiches de révision IA : <em>ton cours en flashcards ou en QCM</em>",
  lead: "Colle un cours, un chapitre de manuel ou ta propre synthèse, et l’IA crée des flashcards ou un QCM à réviser ici même. Gratuit et sans inscription. Fluxo peut ensuite te ramener les cartes avant que tu les oublies.",
  facts: ["Sans inscription", "Toutes les langues", "Flashcards ou QCM"],
  tool: {
    page: "fr/fiches-de-revision-ia",
    defaultKind: "flashcards",
    letters: ["A", "B", "C", "D", "E"],
    sample: {
      text: "La photosynthèse\nLa photosynthèse transforme l’énergie lumineuse en énergie chimique, stockée dans le glucose. Elle se déroule dans les chloroplastes, surtout dans les cellules du mésophylle de la feuille.\n\nLa phase photochimique a lieu dans la membrane des thylakoïdes. La chlorophylle absorbe la lumière, l’eau est décomposée et du dioxygène est libéré comme sous-produit. Cette phase produit de l’ATP et du NADPH.\n\nLe cycle de Calvin se déroule dans le stroma. Il utilise l’ATP et le NADPH pour fixer le dioxyde de carbone sous forme de sucre. L’enzyme RuBisCO catalyse la première étape de la fixation du carbone.\n\nBilan : 6 CO2 + 6 H2O + énergie lumineuse → C6H12O6 + 6 O2.",
      quiz: {
        questions: [
          {
            type: "single",
            question: "Où se déroule la phase photochimique ?",
            options: [
              "Dans le stroma",
              "Dans la membrane des thylakoïdes",
              "Dans les mitochondries",
              "Dans la paroi cellulaire",
            ],
            correct: [1],
            explanation: "Dans la membrane des thylakoïdes. C’est le cycle de Calvin qui se déroule dans le stroma.",
          },
          {
            type: "single",
            question: "D’où vient le dioxygène libéré par la photosynthèse ?",
            options: ["Du dioxyde de carbone", "Du glucose", "De l’eau", "De la RuBisCO"],
            correct: [2],
            explanation: "L’eau est décomposée pendant la phase photochimique, et le dioxygène est libéré comme sous-produit.",
          },
          {
            type: "multiple",
            question: "Quelles molécules apportent l’énergie de la phase photochimique au cycle de Calvin ? Coche toutes les bonnes réponses.",
            options: ["ATP", "NADPH", "Glucose", "Dioxygène"],
            correct: [0, 1],
            explanation: "L’ATP et le NADPH. Le glucose est produit par le cycle de Calvin ; le dioxygène est un sous-produit.",
          },
          {
            type: "trueFalse",
            question: "La RuBisCO catalyse la première étape de la fixation du carbone.",
            options: ["Vrai", "Faux"],
            correct: [0],
            explanation: "Vrai : la RuBisCO fixe le dioxyde de carbone au début du cycle de Calvin.",
          },
        ],
      },
      flashcards: {
        cards: [
          {
            front: "En quoi la photosynthèse transforme-t-elle l’énergie lumineuse ?",
            back: "En énergie chimique, stockée dans le glucose",
          },
          {
            front: "Où se déroule la photosynthèse ?",
            back: "Dans les chloroplastes, surtout dans les cellules du mésophylle de la feuille",
          },
          { front: "Où a lieu la phase photochimique ?", back: "Dans la membrane des thylakoïdes" },
          {
            front: "D’où vient le dioxygène libéré ?",
            back: "De l’eau, décomposée pendant la phase photochimique",
          },
          { front: "Que produit la phase photochimique ?", back: "De l’ATP et du NADPH" },
          {
            front: "Où se déroule le cycle de Calvin, et à quoi sert-il ?",
            back: "Dans le stroma ; il fixe le dioxyde de carbone sous forme de sucre grâce à l’ATP et au NADPH",
          },
          { front: "RuBisCO", back: "L’enzyme qui catalyse la première étape de la fixation du carbone" },
        ],
      },
    },
    copy: {
      notesLabel: "Ton cours",
      clear: "Effacer",
      counter: "caractères",
      numberLocale: "fr-FR",
      modeLabel: "Créer",
      modeQuiz: "QCM",
      modeCards: "Flashcards",
      privacy: "Ton texte est traité par une IA et supprimé au bout de 7 jours. Personne d’autre ne le voit.",
      cardLabel: "Carte",
      emptyQuiz: "Pas encore de QCM pour ce texte.",
      emptyCards: "Pas encore de flashcards pour ce texte.",
      makeQuiz: "Créer aussi un QCM",
      makeCards: "Créer aussi des flashcards",
      aiWarning: "L’IA peut se tromper sur les chiffres et les noms. Vérifie les cartes avec ton manuel avant l’examen.",
      saveCta: "Enregistrer et réviser dans Fluxo",
      saveNote: "Fluxo garde ton cours avec les cartes et le QCM, et te les ramène au moment où tu commences à oublier.",
      regenerate: "Utiliser un autre texte",
      cardLabels: {
        flip: "Retourner la carte",
        forgot: "À revoir",
        remember: "Je sais",
        of: "sur",
        done: "Aucune carte oubliée cette fois. Encore un tour, et elles resteront plus longtemps.",
        restart: "Encore un tour",
      },
      runtime: {
        placeholder: {
          quiz: "Colle ton cours ici : un paragraphe de manuel, tes notes de cours ou ta propre synthèse. Un seul sujet à la fois, c’est l’idéal.",
          flashcards: "Colle des mots traduits ou des termes avec leur définition :\nachieve — accomplir\nosmose — passage de l’eau à travers une membrane\nOu simplement ton cours.",
        },
        submit: { quiz: "Créer un QCM", flashcards: "Créer des flashcards" },
        generating: "Création en cours… 10 à 20 secondes",
        sample: "À quoi ressemblera ton résultat",
        sampleText: "Cet exemple vient d’un cours de biologie sur la photosynthèse.",
        ready: "Ton résultat est prêt",
        readyText: "Créé à partir de ton cours.",
        cardHint: "Touche pour vérifier",
        used: "{used}/{limit} utilisées",
        quota: "Sans compte : {limit} générations par jour.",
        quotaLeft: "Il t’en reste {left}.",
        quotaEmpty: "Tu as utilisé tes générations gratuites du jour. Fluxo t’offre des crédits gratuits pour continuer.",
        tooShortHint: "Ajoute quelques phrases : une seule ligne ne suffit pas pour créer des cartes.",
        signInCta: "Se connecter à Fluxo",
        failures: {
          tooShort: "Ce texte est trop court. Ajoute quelques phrases avec des faits, des termes ou des dates.",
          tooLong: "Ce texte est trop long pour une seule fois. Découpe-le en parties de 6 000 caractères maximum.",
          limit: "Sans compte, tu as droit à 3 générations par jour, et celles d’aujourd’hui sont épuisées. Connecte-toi à Fluxo pour continuer avec des crédits gratuits.",
          busy: "L’outil gratuit est très demandé aujourd’hui. Réessaie demain, ou connecte-toi à Fluxo, où cette limite ne s’applique pas.",
          unavailable: "L’IA ne répond pas pour le moment. Réessaie dans une minute : cette tentative n’a pas été comptée.",
          off: "L’outil est désactivé pour le moment. Réessaie plus tard.",
          captcha: "Impossible de vérifier que tu n’es pas un robot. Recharge la page et réessaie.",
          network: "Impossible de joindre le serveur. Vérifie ta connexion et réessaie.",
          generic: "Une erreur s’est produite. Réessaie.",
        },
        quizLabels: {
          question: "Question",
          of: "sur",
          next: "Question suivante",
          check: "Vérifier",
          finish: "Voir le résultat",
          right: "Bonne réponse",
          wrong: "Pas tout à fait",
          score: "Bonnes réponses",
          multiple: "Plusieurs réponses sont correctes",
          result: "Bonnes réponses : {ok} sur {all}",
          again: "Recommencer",
          mistakesAgain: "Revoir les erreurs",
          statQuestions: "Questions",
          statAccuracy: "Précision",
          statTime: "Temps",
          mistakesTitle: "À revoir",
          perfect: "Aucune erreur. Refais-le dans quelques jours : c’est là qu’on voit ce qui reste.",
        },
      },
    },
  },
  save: {
    eyebrow: "Garde ce que tu as créé",
    title: "Apprends plus efficacement avec <em>Fluxo</em>",
    text: "Garde tes QCM, tes flashcards et tes cours au même endroit. Fluxo te rappelle quand il est temps d’y revenir et de réviser, pour que tes connaissances durent.",
    cta: "Enregistrer dans l’appli",
    fineprint: "Disponible sur le web, Android et iPhone.",
    curve: {
      labels: ["aujourd’hui", "+2 jours", "+6 jours", "+2 semaines", "+1 mois"],
      withLabel: "avec les révisions dans Fluxo",
      withoutLabel: "lu une seule fois",
      ariaLabel: "Courbe de mémorisation : après une seule lecture, il ne reste presque rien au bout de deux semaines ; avec les révisions dans Fluxo, le souvenir remonte à 100 % à chaque fois et s’efface plus lentement.",
    },
  },
  steps: {
    title: "Comment faire des fiches de révision avec l’IA",
    items: [
      {
        title: "Colle ton cours",
        text: "Un paragraphe ou quelques pages : notes de cours, chapitre de manuel, ta propre synthèse. Jusqu’à 6 000 caractères à la fois.",
      },
      {
        title: "Obtiens des flashcards ou un QCM",
        text: "En 10 à 20 secondes : une notion par carte, ou des questions avec explications, tirées de ton propre texte.",
      },
      {
        title: "Fluxo te les ramène",
        text: "Enregistre le paquet : chaque carte revient selon un planning jusqu’à ce que tu la saches pour de bon, bien après le contrôle de demain.",
      },
    ],
  },
  tips: {
    title: "Comment faire des flashcards efficaces",
    text: "Une carte ne vaut que ce que vaut le cours d’où elle vient. Ces conseils marchent avec n’importe quel outil de flashcards.",
    items: [
      {
        title: "Un seul sujet à la fois",
        text: "Des notes sur un seul processus donnent des cartes précises. Trois chapitres d’un coup donnent des cartes floues.",
      },
      {
        title: "Garde les termes et les chiffres",
        text: "Noms, définitions, dates et formules font les meilleures cartes. Ne les supprime pas pour gagner de la place.",
      },
      {
        title: "Écris des phrases complètes",
        text: "« Cycle de Calvin → stroma » donne une moins bonne carte que « Le cycle de Calvin se déroule dans le stroma. »",
      },
      {
        title: "Une notion par carte",
        text: "Si la réponse d’une carte compte trois éléments, découpe-la. Tu sauras exactement lequel tu oublies à chaque fois.",
      },
      {
        title: "Reteste-toi quelques jours plus tard",
        text: "Un QCM juste après la lecture mesure ta mémoire du jour. Le même QCM trois à six jours plus tard montre ce qui tiendra jusqu’à l’examen.",
      },
    ],
  },
  limits: {
    title: "Limites de l’outil gratuit",
    items: [
      {
        value: "3",
        title: "générations par jour sans compte",
        text: "Connecte-toi à Fluxo pour avoir des crédits gratuits et plus de générations.",
      },
      {
        value: "7 jours",
        title: "de conservation de ton texte",
        text: "Ensuite, il est supprimé. Il est traité par un fournisseur d’IA et n’est jamais publié sur le site.",
      },
      {
        value: "IA",
        title: "peut se tromper",
        text: "Surtout sur les chiffres et les noms. Chaque carte est courte : la vérifier prend quelques secondes.",
      },
    ],
  },
  faqTitle: "Questions fréquentes sur les fiches de révision IA",
  faq: [
    {
      question: "C’est gratuit ? Faut-il s’inscrire ?",
      answer: "C’est gratuit et sans inscription : sans compte, tu as droit à 3 générations par jour. Un compte Fluxo gratuit t’en donne plus et garde tout ce que tu crées.",
    },
    {
      question: "Combien de cartes vais-je obtenir ?",
      answer: "Ça dépend de ton cours : un court paragraphe donne 2 à 4 cartes, quelques pages jusqu’à 15 cartes ou 8 questions de QCM. L’IA n’invente pas de faits absents de ton texte.",
    },
    {
      question: "Ça marche avec un PDF ?",
      answer: "Sur cette page, uniquement avec du texte : copie le passage de ton PDF et colle-le ici. L’app Fluxo, elle, importe les PDF, les documents Word et les photos de notes.",
    },
    {
      question: "Ça marche en français ?",
      answer: "Oui. Les cartes et les questions sortent dans la langue de ton texte : français, anglais, espagnol, allemand, ukrainien et bien d’autres.",
    },
    {
      question: "Quelle différence avec les autres générateurs de fiches de révision IA ?",
      answer: "La plupart s’arrêtent aux cartes. Fluxo programme le retour de chaque carte juste avant que tu l’oublies, et ne te prévient que s’il y a quelque chose à réviser.",
    },
    {
      question: "Quelqu’un voit-il mes notes ?",
      answer: "Non. Ton texte est traité par une IA, il n’est jamais publié et il est supprimé au bout de 7 jours.",
    },
  ],
  relatedTitle: "À lire aussi",
  related: [
    {
      kind: "Fiches gratuites",
      title: "Verbes irréguliers anglais",
      text: "La liste complète avec traduction, des flashcards et un quiz.",
      go: "Réviser les verbes",
      href: localeConfig.fr.englishVerbs,
    },
    {
      kind: "App",
      title: "Fluxo sur iPhone, Android et le web",
      text: "Notes, flashcards et répétition espacée au même endroit.",
      href: "/fr/download/",
      go: "Télécharger Fluxo",
    },
  ],
};
