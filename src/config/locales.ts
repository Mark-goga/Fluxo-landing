import type { KitLocale } from "@kit/config/site";

// The one list of fluxo.today's languages. Everything a language needs besides its texts is here;
// its texts are in src/i18n/<code>/, and src/i18n/index.ts registers that folder.
// The kit builds the home, About and Download pages, the sitemap, hreflang and the language
// switcher from `siteLocales` only.
export const siteLocales = ["en", "uk", "es", "de", "fr", "pl", "cs", "nl", "pt", "sv", "nb"] as const satisfies readonly KitLocale[];

export type SiteLocale = (typeof siteLocales)[number];

// The languages with a blog: only these get a blog index, an RSS feed and blog hreflang.
export const blogLocales = ["en", "uk", "es", "de"] as const satisfies readonly SiteLocale[];

type LocaleConfig = {
  // Language switcher: the short code and the language's own name.
  code: string;
  name: string;
  // The flashcard generator: one tool, so the pages are each other's hreflang alternates.
  generator: string;
  // The English irregular verbs deck, in the languages that have one.
  englishVerbs?: string;
  // The deck of English words by topic, in the languages that have one.
  englishWords?: string;
};

export const localeConfig = {
  en: { code: "EN", name: "English", generator: "/tools/notes-to-flashcards/" },
  uk: { code: "UA", name: "Українська", generator: "/uk/henerator-testiv/" },
  es: {
    code: "ES",
    name: "Español",
    generator: "/es/generador-de-flashcards/",
    englishVerbs: "/es/flashcards/verbos-irregulares-ingles/",
    englishWords: "/es/flashcards/vocabulario-ingles/",
  },
  de: {
    code: "DE",
    name: "Deutsch",
    generator: "/de/ki-karteikarten-generator/",
    englishVerbs: "/de/karteikarten/unregelmaessige-verben-englisch/",
    englishWords: "/de/karteikarten/englisch-vokabeln/",
  },
  fr: {
    code: "FR",
    name: "Français",
    generator: "/fr/fiches-de-revision-ia/",
    englishVerbs: "/fr/fiches/verbes-irreguliers-anglais/",
    englishWords: "/fr/fiches/vocabulaire-anglais/",
  },
  pl: {
    code: "PL",
    name: "Polski",
    generator: "/pl/generator-fiszek/",
    englishVerbs: "/pl/fiszki/czasowniki-nieregularne-angielski/",
    englishWords: "/pl/fiszki/slowka-angielskie/",
  },
  cs: {
    code: "CS",
    name: "Čeština",
    generator: "/cs/karticky-na-uceni/",
    englishVerbs: "/cs/karticky/nepravidelna-slovesa-anglictina/",
    englishWords: "/cs/karticky/anglicka-slovicka/",
  },
  nl: {
    code: "NL",
    name: "Nederlands",
    generator: "/nl/flashcards-maken/",
    englishVerbs: "/nl/flashcards/onregelmatige-werkwoorden-engels/",
    englishWords: "/nl/flashcards/engelse-woordjes/",
  },
  pt: {
    code: "PT",
    name: "Português",
    generator: "/pt/criar-flashcards/",
    englishVerbs: "/pt/flashcards/verbos-irregulares-ingles/",
    englishWords: "/pt/flashcards/vocabulario-ingles/",
  },
  sv: {
    code: "SV",
    name: "Svenska",
    generator: "/sv/skapa-flashcards/",
    englishVerbs: "/sv/flashcards/oregelbundna-verb-engelska/",
    englishWords: "/sv/flashcards/engelska-glosor/",
  },
  nb: {
    code: "NB",
    name: "Norsk",
    generator: "/nb/lag-flashcards/",
    englishVerbs: "/nb/flashcards/engelske-uregelrette-verb/",
  },
} as const satisfies Record<SiteLocale, LocaleConfig>;

// The languages with deck pages outside the NMT.
export type StudyLocale = {
  [L in SiteLocale]: (typeof localeConfig)[L] extends { englishVerbs: string } ? L : never;
}[SiteLocale];

export type WordsLocale = {
  [L in SiteLocale]: (typeof localeConfig)[L] extends { englishWords: string } ? L : never;
}[SiteLocale];

export const homePath = (locale: SiteLocale) => (locale === "en" ? "/" : `/${locale}/`);
export const aboutPath = (locale: SiteLocale) => `${homePath(locale)}about/`;
export const downloadPath = (locale: SiteLocale) => `${homePath(locale)}download/`;
