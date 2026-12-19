import type { LocaleKey } from "@kit/config/site";
import { deckUiTexts, studyDeckTexts } from "@site/i18n";
import type { StudyDeckContent } from "./types";

export const studyDeckUi = deckUiTexts;

export const studyDecks = studyDeckTexts;

// The pages of one group are the same subject in each language: each other's hreflang alternates.
export const studyDeckTranslations = (group: StudyDeckContent["group"]): Partial<Record<LocaleKey, string>> =>
  Object.fromEntries(studyDecks.filter((page) => page.group === group).map((page) => [page.locale, page.path]));
