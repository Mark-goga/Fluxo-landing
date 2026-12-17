import type { LocaleKey } from "@kit/config/site";
import { englishVerbsFr } from "./english-verbs-fr";
import { englishVerbsPl } from "./english-verbs-pl";
import type { StudyDeckContent, StudyDeckUi, StudyLocale } from "./types";
import { uiFr } from "./ui-fr";
import { uiPl } from "./ui-pl";

export const studyDeckUi: Record<StudyLocale, StudyDeckUi> = { fr: uiFr, pl: uiPl };

export const studyDecks: StudyDeckContent[] = [englishVerbsFr, englishVerbsPl];

// The pages of one group are the same subject in each language: each other's hreflang alternates.
export const studyDeckTranslations = (group: StudyDeckContent["group"]): Partial<Record<LocaleKey, string>> =>
  Object.fromEntries(studyDecks.filter((page) => page.group === group).map((page) => [page.locale, page.path]));
