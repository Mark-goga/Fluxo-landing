import type { DownloadContent } from "@kit/lib/download";
import type { GeneratorPageContent } from "@site/components/tools/GeneratorPage.astro";
import { siteLocales, type SiteLocale, type StudyLocale, type WordsLocale } from "@site/config/locales";
import type { AboutContent } from "@site/data/about";
import type { LandingContent } from "@site/data/locales";
import type { GradePageContent } from "@site/data/tools/grades/types";
import type { StudyDeckContent, StudyDeckUi } from "@site/data/tools/study-decks/types";
import * as cs from "./cs";
import * as de from "./de";
import { gradeAverage as gradeAverageDe } from "./de/grade-average";
import { gradePoints as gradePointsDe } from "./de/grade-points";
import * as en from "./en";
import * as es from "./es";
import * as fr from "./fr";
import * as nb from "./nb";
import * as nl from "./nl";
import * as pl from "./pl";
import * as pt from "./pt";
import * as sv from "./sv";
import * as uk from "./uk";

// Every text of the site, one folder per language. A language with a deck page adds its deck
// texts; the type makes the folder of every language in src/config/locales.ts complete.
type LocaleTexts = {
  landing: LandingContent;
  about: AboutContent;
  download: DownloadContent;
  generator: GeneratorPageContent;
};

type DeckTexts = { deckUi: StudyDeckUi; englishVerbs: StudyDeckContent };

type WordsTexts = { englishWords: StudyDeckContent };

type SiteTexts = {
  [L in SiteLocale]: LocaleTexts & (L extends StudyLocale ? DeckTexts : unknown) & (L extends WordsLocale ? WordsTexts : unknown);
};

export const texts: SiteTexts = { en, uk, es, de, fr, pl, cs, nl, pt, sv, nb };

const textsOf = <K extends keyof LocaleTexts>(part: K) =>
  Object.fromEntries(siteLocales.map((locale) => [locale, texts[locale][part]])) as Record<SiteLocale, LocaleTexts[K]>;

export const landingTexts = textsOf("landing");
export const aboutTexts = textsOf("about");
export const downloadTexts = textsOf("download");
export const generatorTexts = textsOf("generator");

const hasDeck = (locale: SiteLocale): locale is StudyLocale => "deckUi" in texts[locale];

export const studyLocales = siteLocales.filter(hasDeck);

export const deckUiTexts = Object.fromEntries(studyLocales.map((locale) => [locale, texts[locale].deckUi])) as Record<
  StudyLocale,
  StudyDeckUi
>;

const hasWords = (locale: SiteLocale): locale is WordsLocale => "englishWords" in texts[locale];

export const studyDeckTexts: StudyDeckContent[] = [
  ...studyLocales.map((locale) => texts[locale].englishVerbs),
  ...siteLocales.filter(hasWords).map((locale) => texts[locale].englishWords),
];

// The grade calculators: every country has its own rules, so a page exists only where it was written.
export const gradePageTexts: GradePageContent[] = [gradeAverageDe, gradePointsDe];
