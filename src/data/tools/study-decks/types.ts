import type { StudyDeckId } from "@site/data/decks";
import type { CardLabels } from "@site/data/tools/types";
import type { DeckPracticeCopy } from "@site/lib/tools/deck-practice";
import type { QuizLabels } from "@site/lib/tools/quiz-player";
import type { StudyLocale } from "@site/config/locales";

export type { StudyLocale } from "@site/config/locales";

// The words every deck page of one language shares: buttons, labels, the memory chart.
// A new deck in that language reuses them and brings only its own page copy.
export type StudyDeckUi = {
  home: string;
  topicsAria: string;
  allTopics: string;
  // The word before the count: "Karte 1 / 102".
  card: string;
  close: string;
  clearSearch: string;
  updated: string;
  updatedDate: string;
  // With the language's colon: "Source :", "Źródło:".
  source: string;
  // `{x}` is the day the deck was checked.
  verified: string;
  // `{x}` is the source's name.
  tableSource: string;
  mistakesTitle: string;
  mistakesAgain: string;
  fineprint: string;
  saveDeck: string;
  practice: Omit<DeckPracticeCopy, "onSheet" | "sheetHint" | "ask">;
  flashcards: CardLabels;
  quiz: QuizLabels;
  letters: string[];
  curve: {
    labels: [string, string, string, string, string];
    withLabel: string;
    withoutLabel: string;
    ariaLabel: string;
  };
};

// Where a related card leads: the language's generator, download page or irregular verbs deck.
export type StudyDeckTarget = "generator" | "download" | "englishVerbs";

// One deck page outside the NMT: a deck from src/data/decks shown to the search of one
// language, with no exam countdown. The table comes first, because that is what the search wants.
export type StudyDeckContent = {
  locale: StudyLocale;
  // Pages of one group show the same subject in different languages: hreflang alternates.
  group: "englishVerbs" | "englishWords";
  deck: StudyDeckId;
  path: string;
  // The day the page came out (ISO); without it the page shows the language's common date (StudyDeckUi).
  updated?: string;
  // What the deck is about, for search engines: "Anglais", "Język angielski".
  subjectName: string;
  metaTitle: string;
  metaDescription: string;
  breadcrumb: string;
  eyebrow: string;
  titleHtml: string;
  lead: string;
  facts: string[];
  primaryCta: string;
  secondaryCta: string;
  cardKind: "year" | "word" | "formula" | "text";
  ask: { card: string; which: string; what: string };
  table: {
    title: string;
    text: string;
    columns: [string, string, string?];
    keyStyle: "number" | "word";
    searchLabel: string;
    searchPlaceholder: string;
    // `{x}` is what the visitor typed.
    searchEmpty: string;
  };
  test: { title: string; text: string; quizTitle: string };
  save: { eyebrow: string; title: string; text: string; cta: string };
  tips: { title: string; text: string; items: { title: string; text: string }[] };
  faqTitle: string;
  faq: { question: string; answer: string }[];
  relatedTitle: string;
  related: { kind: string; title: string; text: string; go: string; target: StudyDeckTarget }[];
};
