import { siteLocales, type SiteLocale } from "@site/config/locales";
import { answerCopy } from "@site/data/answers";
import { answerPages } from "@site/data/answers/registry";
import { landingContent } from "@site/data/locales";
import { relatedUk } from "@site/data/tools/shared-uk";
import { generatorTexts, gradePageTexts, studyDeckTexts } from "@site/i18n";

// The cards on each language's home page that lead to its pages people search for: the verb deck,
// the generator, the answer pages, and the NMT in Ukrainian. Titles and descriptions are the pages'
// own, so a new language or page needs no text here.
export type HomeLink = { href: string; title: string; text: string };

const examLinks: Partial<Record<SiteLocale, HomeLink[]>> = {
  uk: [relatedUk.hub, relatedUk.tests, relatedUk.stress].map(({ href, title, text }) => ({ href, title, text })),
};

const deckLinks = (locale: SiteLocale): HomeLink[] =>
  studyDeckTexts
    .filter((deck) => deck.locale === locale)
    .map((deck) => ({ href: deck.path, title: deck.metaTitle, text: deck.metaDescription }));

const gradeLinks = (locale: SiteLocale): HomeLink[] =>
  gradePageTexts
    .filter((page) => page.locale === locale)
    .map((page) => ({ href: page.path, title: page.metaTitle, text: page.metaDescription }));

const generatorLink = (locale: SiteLocale): HomeLink => {
  const page = generatorTexts[locale];
  return { href: page.routePath, title: page.metaTitle, text: page.metaDescription };
};

// A comparison of two other apps is for people who search for it, not for the home page.
const NOT_ON_HOME = "/remnote-vs-obsidian/";

const answerLinks = (locale: SiteLocale): HomeLink[] =>
  answerPages
    .filter((page) => page.locale === locale && page.path !== NOT_ON_HOME)
    .map(({ path }) => ({ href: path, title: answerCopy[path].title, text: answerCopy[path].metaDescription }));

const linksOf = (locale: SiteLocale) => [...(examLinks[locale] ?? []), ...deckLinks(locale), ...gradeLinks(locale), generatorLink(locale), ...answerLinks(locale)];

// The section carries the name the footer already gives these pages: "Free tools".
const titleOf = (locale: SiteLocale) => {
  const { href } = generatorLink(locale);
  const column = landingContent[locale].footer.columns.find(({ links }) => links.some((link) => link.href === href));
  if (!column) throw new Error(`${locale}: the footer has no column with the generator`);
  return column.title;
};

export const homeLinks = Object.fromEntries(siteLocales.map((locale) => [locale, { title: titleOf(locale), links: linksOf(locale) }])) as Record<
  SiteLocale,
  { title: string; links: HomeLink[] }
>;
