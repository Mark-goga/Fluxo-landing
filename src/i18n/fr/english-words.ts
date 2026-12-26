import { localeConfig } from "@site/config/locales";
import type { StudyDeckContent } from "@site/data/tools/study-decks/types";

export const englishWords: StudyDeckContent = {
  locale: "fr",
  group: "englishWords",
  deck: "englishWordsFr",
  path: localeConfig.fr.englishWords,
  updated: "2026-12-26",
  subjectName: "Anglais",
  cardKind: "word",
  metaTitle: "Vocabulaire anglais par thème : 200 mots et quiz",
  metaDescription: "Vocabulaire anglais par thème : 200 mots de A1 à B2 avec traduction et prononciation, flashcards et quiz de 20 questions. Gratuit, sans inscription.",
  breadcrumb: "Vocabulaire anglais",
  eyebrow: "Anglais · Flashcards gratuites",
  titleHtml: "Vocabulaire anglais : <em>200 mots avec flashcards et quiz</em>",
  lead: "Des mots de A1 à B2 répartis en dix thèmes du quotidien, chacun avec sa traduction, sa prononciation et son niveau. Apprends-les en flashcards, teste-toi avec le quiz et retrouve n’importe quel mot dans le tableau.",
  facts: ["200 mots, 10 thèmes", "Niveaux A1–B2", "Gratuit, sans inscription"],
  primaryCta: "Faire le quiz de 20 mots",
  secondaryCta: "Flashcards à partir de tes notes",
  ask: {
    card: "Qu’est-ce que ça veut dire ?",
    which: "{x} : que veut dire ce mot ?",
    what: "{x} : comment ça se dit en anglais ?",
  },
  table: {
    title: "Vocabulaire anglais par thème avec traduction",
    text: "Chaque thème commence par les mots faciles (A1) et se termine par les plus difficiles. La dernière colonne donne la prononciation britannique et le niveau. Tape un niveau dans la recherche, par exemple B1, pour n’afficher que ses mots.",
    columns: ["Anglais", "Traduction", "Phonétique et niveau"],
    searchLabel: "Chercher un mot",
    searchPlaceholder: "Tape un mot ou un niveau : kitchen, B1…",
    searchEmpty: "Aucun mot ne correspond à « {x} ».",
    keyStyle: "word",
  },
  test: {
    title: "Quiz de vocabulaire anglais",
    text: "Une nouvelle série de 20 questions à chaque fois, dans les deux sens : de l’anglais vers le français et du français vers l’anglais. Les mauvaises réponses viennent du même thème, alors répondre au hasard ne sert à rien.",
    quizTitle: "Quiz · vocabulaire anglais",
  },
  save: {
    eyebrow: "Ta propre liste marche aussi",
    title: "Les mots que tu oublies tout le temps <em>reviennent plus souvent</em>",
    text: "Colle la liste de mots de ton chapitre en cours : quiz et flashcards sont prêts en une demi-minute. Enregistre-les dans Fluxo, il te rappelle de réviser juste avant que tu oublies.",
    cta: "Créer des flashcards avec mes notes",
  },
  tips: {
    title: "Comment retenir le vocabulaire anglais pour de bon",
    text: "Quatre habitudes qui marchent, avec ou sans Fluxo.",
    items: [
      {
        title: "Prends un thème à la fois",
        text: "Vingt mots sur la cuisine ou l’aéroport se retiennent mieux ensemble que vingt mots pris au hasard. Choisis un thème au-dessus de la carte et restes-y un jour ou deux.",
      },
      {
        title: "Pars du français vers l’anglais",
        text: "Reconnaître un mot, c’est le plus facile. Regarde la traduction et dis le mot anglais avant de vérifier : c’est dans ce sens que tu en as besoin pour parler et écrire.",
      },
      {
        title: "Dis le mot à voix haute",
        text: "Des mots comme cupboard, knife ou island ne se prononcent pas comme ils s’écrivent. Dis-les une fois avec la prononciation sous les yeux, et tu ne les apprendras pas de travers.",
      },
      {
        title: "Reviens-y quelques jours plus tard",
        text: "Un quiz juste après la lecture teste ta mémoire à court terme. Le même quiz trois à six jours plus tard montre quels mots tu connais vraiment.",
      },
    ],
  },
  faqTitle: "Questions fréquentes sur le vocabulaire anglais",
  faq: [
    {
      question: "Combien de mots anglais aux niveaux A1, A2, B1 et B2 ?",
      answer: "Il n’existe pas de liste officielle unique. Le CEFR-J Vocabulary Profile, utilisé pour cette page, compte environ 1 160 mots au niveau A1, 1 410 au A2, 2 450 au B1 et 2 780 au B2. Les 200 mots proposés ici sont une sélection tirée de dix thèmes du quotidien, pas la liste complète.",
    },
    {
      question: "D’où viennent les niveaux, les traductions et la prononciation ?",
      answer: "Le niveau est celui que le CEFR-J Vocabulary Profile de l’Université des études étrangères de Tokyo attribue au mot. Chaque traduction est attestée par le Wiktionary anglais : elle figure parmi les traductions du mot anglais, ou bien sa propre entrée l’explique par ce mot. La prononciation vient de la même source et suit une seule notation dans tout le tableau.",
    },
    {
      question: "Comment lire la prononciation ?",
      answer: "C’est l’alphabet phonétique international, pour l’anglais britannique. Le signe ˈ précède la syllabe accentuée, ː indique une voyelle longue, et un son entre parenthèses peut ne pas être prononcé : garden /ˈɡɑːd(ə)n/.",
    },
    {
      question: "Peut-on réviser sans s’inscrire ?",
      answer: "Oui. Les flashcards, le quiz et le tableau fonctionnent dans le navigateur, sans compte et sans limite. La connexion ne sert qu’à enregistrer le paquet dans Fluxo.",
    },
  ],
  relatedTitle: "Pour aller plus loin",
  related: [
    {
      kind: "Flashcards gratuites",
      title: "Verbes irréguliers anglais",
      text: "102 verbes avec leurs trois formes et leur traduction, des flashcards et un quiz.",
      go: "Voir les verbes",
      target: "englishVerbs",
    },
    {
      kind: "Outil gratuit",
      title: "Flashcards à partir de tes notes",
      text: "Colle n’importe quel texte et obtiens des flashcards ou un quiz grâce à l’IA.",
      go: "Ouvrir l’outil",
      target: "generator",
    },
    {
      kind: "Application",
      title: "Fluxo sur ton téléphone",
      text: "Tes paquets de cartes et des rappels de répétition espacée, sur iPhone et Android.",
      go: "Télécharger",
      target: "download",
    },
  ],
};
