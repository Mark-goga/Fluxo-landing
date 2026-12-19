import type { StudyDeckContent } from "@site/data/tools/study-decks/types";
import { localeConfig } from "@site/config/locales";

export const englishVerbs: StudyDeckContent = {
  locale: "fr",
  group: "englishVerbs",
  deck: "englishVerbsFr",
  path: localeConfig.fr.englishVerbs,
  subjectName: "Anglais",
  cardKind: "word",
  metaTitle: "Verbes irréguliers anglais : liste avec traduction et quiz",
  metaDescription: "Verbes irréguliers anglais avec traduction : liste des trois formes à imprimer, flashcards et exercices en quiz de 20 questions. Gratuit, sans inscription.",
  breadcrumb: "Verbes irréguliers",
  eyebrow: "Anglais · Collège et lycée",
  titleHtml: "Verbes irréguliers anglais : <em>liste, flashcards et quiz</em>",
  lead: "Plus de cent verbes irréguliers avec leur traduction, classés selon la façon dont leurs formes changent. Apprends-les en flashcards, entraîne-toi avec le quiz et imprime le tableau.",
  facts: ["102 verbes", "Avec traduction", "Gratuit, sans inscription"],
  primaryCta: "Faire le quiz de 20 verbes",
  secondaryCta: "Flashcards à partir de tes notes",
  ask: {
    card: "Prétérit et participe passé ?",
    which: "{x} : quels sont le prétérit et le participe passé ?",
    what: "{x} : de quel verbe s’agit-il ?",
  },
  table: {
    title: "Liste des verbes irréguliers anglais avec traduction",
    text: "Base verbale, prétérit et participe passé, avec la traduction. Quand l’anglais britannique et l’anglais américain n’ont pas la même forme, les deux sont données, séparées par une barre oblique.",
    columns: ["Base verbale", "Prétérit — participe passé", "Traduction"],
    searchLabel: "Chercher un verbe",
    searchPlaceholder: "Tape un verbe : go, went, gone…",
    searchEmpty: "Aucun verbe ne correspond à « {x} ».",
    keyStyle: "word",
  },
  test: {
    title: "Quiz sur les verbes irréguliers anglais",
    text: "Une nouvelle série de 20 questions à chaque fois : retrouve les formes d’un verbe, ou le verbe qui se cache derrière ses formes. Les mauvaises réponses viennent du même groupe, alors répondre au hasard ne sert à rien.",
    quizTitle: "Quiz · verbes irréguliers",
  },
  save: {
    eyebrow: "Ta propre liste marche aussi",
    title: "Les verbes que tu oublies <em>reviennent plus souvent</em>",
    text: "Colle la liste de mots de ton cours ou de ton manuel : quiz et flashcards sont prêts en une demi-minute. Enregistre-les dans Fluxo, il te rappelle de réviser juste avant que tu oublies.",
    cta: "Créer des flashcards avec mes notes",
  },
  tips: {
    title: "Comment apprendre les verbes irréguliers anglais",
    text: "Quatre habitudes qui marchent, avec ou sans Fluxo.",
    items: [
      {
        title: "Apprends-les par groupes, pas par ordre alphabétique",
        text: "cut — cut — cut, put — put — put : dès qu’on voit que les formes sont identiques, dix verbes s’apprennent comme un seul. Le tableau ci-dessus est classé exactement comme ça.",
      },
      {
        title: "Récite les trois formes à voix haute",
        text: "begin — began — begun a son propre rythme. Ce que tu dis à voix haute se retient mieux que ce que tu lis seulement des yeux.",
      },
      {
        title: "Repère-les dans de vrais textes",
        text: "Chansons, séries en VO, textes du manuel : chaque fois que tu remarques un prétérit, retrouve les deux autres formes.",
      },
      {
        title: "Reviens-y quelques jours plus tard",
        text: "Un quiz juste après avoir lu la liste teste ta mémoire à court terme. Le même quiz trois à six jours plus tard montre ce qui tiendra jusqu’au contrôle.",
      },
    ],
  },
  faqTitle: "Questions fréquentes sur les verbes irréguliers anglais",
  faq: [
    {
      question: "Combien y a-t-il de verbes irréguliers en anglais ?",
      answer: "Environ deux cents, dont beaucoup sont rares. Au collège et au lycée, la liste à connaître dépend du professeur et du manuel. Les 102 verbes de ce tableau sont parmi les plus courants : ce sont eux qu’on retrouve sans cesse dans les textes, les exercices et les contrôles, jusqu’au brevet et au bac.",
    },
    {
      question: "Prétérit ou participe passé : lequel utiliser ?",
      answer: "Le prétérit sert à raconter une action passée et terminée : I went to London last year. Le participe passé s’emploie notamment après have, au present perfect (I have seen this film), et au passif (The book was written in 1990).",
    },
    {
      question: "Faut-il s’inscrire pour s’entraîner ?",
      answer: "Non. Les flashcards, le quiz et le tableau fonctionnent dans le navigateur, sans compte et sans limite.",
    },
    {
      question: "D’où viennent les formes et les traductions ?",
      answer: "Les trois formes de chaque verbe ont été vérifiées dans la liste des verbes irréguliers anglais du Wiktionary, et chaque traduction parmi les traductions françaises de la page du verbe sur le Wiktionary. Le lien vers la source se trouve sous le tableau.",
    },
  ],
  relatedTitle: "Pour aller plus loin",
  related: [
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
