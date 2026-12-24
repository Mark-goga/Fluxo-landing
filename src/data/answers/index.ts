import type { LocaleKey } from "@kit/config/site";
import type { AnswerCopy } from "@kit/lib/pages/answer-page";
import { notesApp } from "@site/i18n/en/notes-app";
import { remnoteVsObsidian } from "@site/i18n/en/remnote-vs-obsidian";
import { nmtApps } from "@site/i18n/uk/nmt-apps";
import { storeReviews } from "./reviews";

// The texts of the answer pages, by the page's path.
export const answerCopy: Readonly<Record<string, AnswerCopy>> = {
  "/notes-app-with-flashcards/": notesApp,
  "/remnote-vs-obsidian/": remnoteVsObsidian,
  "/uk/nmt/zastosunky/": nmtApps,
};

const REVIEW_WORDS: Partial<Record<LocaleKey, { title: string; source: string }>> = {
  en: { title: "What people wrote in the App Store", source: "Reviews in the Ukrainian App Store" },
  uk: { title: "Що пишуть про Fluxo в App Store", source: "Відгуки в українському App Store" },
};

export const reviewsOf = (locale: LocaleKey) => {
  const words = REVIEW_WORDS[locale];
  return words ? { ...words, ...storeReviews } : undefined;
};
