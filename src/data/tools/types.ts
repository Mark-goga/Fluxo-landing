import type { DeckId } from "@site/data/decks";
import type { GeneratorResult } from "@site/lib/tools/generator-result";
import type { QuizLabels } from "@site/lib/tools/quiz-player";
import type { ToolFailure } from "@site/lib/tools/tools-api";
import type { subjectsUk, toolPaths } from "./shared-uk";

export type CardLabels = { flip: string; forgot: string; remember: string; of: string; done: string; restart: string };

export type GeneratorSample = GeneratorResult & {
  text: string;
  quiz: NonNullable<GeneratorResult["quiz"]>;
  flashcards: NonNullable<GeneratorResult["flashcards"]>;
};

// What the widget script reads at run time (lib/tools/generator-widget.ts).
export type GeneratorRuntimeCopy = {
  placeholder: { quiz: string; flashcards: string };
  submit: { quiz: string; flashcards: string };
  generating: string;
  sample: string;
  sampleText: string;
  ready: string;
  readyText: string;
  cardHint: string;
  used: string;
  quota: string;
  quotaLeft: string;
  quotaEmpty: string;
  tooShortHint: string;
  signInCta: string;
  failures: Record<ToolFailure, string>;
  quizLabels: QuizLabels;
};

export type GeneratorToolCopy = {
  notesLabel: string;
  clear: string;
  counter: string;
  numberLocale: string;
  modeLabel: string;
  modeQuiz: string;
  modeCards: string;
  privacy: string;
  cardLabel: string;
  emptyQuiz: string;
  emptyCards: string;
  makeQuiz: string;
  makeCards: string;
  aiWarning: string;
  saveCta: string;
  saveNote: string;
  regenerate: string;
  cardLabels: CardLabels;
  runtime: GeneratorRuntimeCopy;
};

export type GeneratorTool = {
  page: string;
  defaultKind: "quiz" | "flashcards";
  letters: string[];
  sample: GeneratorSample;
  copy: GeneratorToolCopy;
};

export type ToolSlug = keyof typeof toolPaths;

export type DeckContent = {
  slug: ToolSlug;
  deck: DeckId;
  subject: keyof typeof subjectsUk;
  metaTitle: string;
  metaDescription: string;
  breadcrumb: string;
  eyebrow: string;
  titleHtml: string;
  lead: string;
  primaryCta: string;
  secondaryCta: string;
  cardKind: "year" | "word" | "formula" | "text";
  // The test's own question for a verb or pair deck; `{x}` is where the card goes.
  ask?: { card: string; which: string; what: string };
  // Short filter names over the deck's own topics, by topic key. Without them each topic is a filter.
  periods?: { label: string; topics: string[] }[];
  itemsWord: { one: string; few: string; many: string };
  test: { title: string; text: string; quizTitle: string };
  // The flashcards in their own section: the page puts something else beside its title (slot "aside").
  cards?: { title: string; text: string };
  // "Весь список" after the first screen; `file` is its PDF in public/assets/lists/.
  list?: { title: string; text: string; file: string };
  table: {
    title: string;
    text: string;
    columns: [string, string, string?];
    keyStyle: "number" | "word";
  };
  save: { eyebrow: string; title: string; text: string; cta: string };
  tips: { title: string; text: string; items: { title: string; text: string }[] };
  faqTitle: string;
  faq: { question: string; answer: string }[];
  related: ToolSlug[];
};
