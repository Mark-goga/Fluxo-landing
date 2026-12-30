import type { SeoLink } from "@kit/lib/pages/seo-links";
import { localeConfig, siteLocales, type SiteLocale } from "@site/config/locales";
import { NMT_SUBJECTS, SUBJECT_NAMES } from "@site/data/nmt-official/subjects";
import { answerPages } from "@site/data/answers/registry";
import { gradePageEntries } from "@site/data/tools/grades/registry";
import { subjectPath } from "@site/data/tools/nmt-subjects-uk";

// The /go link of every group of SEO pages (kit lib/pages/seo-links.ts): an NMT subject with all its
// decks and past tests, a generator or a verb deck in one language, an answer page. `npm run
// links:publish` sends them to the backend. A published slug never changes. A page of a new kind
// needs its group here: the build fails on a tool page without one. Nothing here may need the build
// (import.meta), because the publishing script reads this file too.
type Group = SeoLink & { readonly prefix?: string };

const deckOf = (locale: SiteLocale, deck: "englishVerbs" | "englishWords"): string | undefined => {
  const config: { generator: string; englishVerbs?: string; englishWords?: string } = localeConfig[locale];
  return config[deck];
};

const groups: readonly Group[] = [
  { slug: "s-fx-nmt", landingPath: "/uk/nmt/", note: "НМТ: головна з лічильником · uk" },
  ...NMT_SUBJECTS.map((subject) => ({
    slug: `s-fx-nmt-${SUBJECT_NAMES[subject].slug}`,
    landingPath: subjectPath(subject),
    note: `НМТ ${SUBJECT_NAMES[subject].of} · uk`,
    prefix: subjectPath(subject),
  })),
  ...siteLocales.map((locale) => ({
    slug: `s-fx-cards-${locale}`,
    landingPath: localeConfig[locale].generator,
    note: `Notes to flashcards · ${locale}`,
  })),
  ...siteLocales.flatMap((locale) => {
    const path = deckOf(locale, "englishVerbs");
    return path ? [{ slug: `s-fx-verbs-${locale}`, landingPath: path, note: `English irregular verbs · ${locale}` }] : [];
  }),
  ...siteLocales.flatMap((locale) => {
    const path = deckOf(locale, "englishWords");
    return path ? [{ slug: `s-fx-words-${locale}`, landingPath: path, note: `English words by topic · ${locale}` }] : [];
  }),
  ...gradePageEntries.map(({ slug, path, note }) => ({ slug, landingPath: path, note })),
  ...answerPages.map((page) => ({
    slug: `s-fx-${page.group}-${page.locale}`,
    landingPath: page.path,
    note: `${page.label} · ${page.locale}`,
  })),
];

export const seoLinks: readonly SeoLink[] = groups.map(({ slug, landingPath, note }) => ({ slug, landingPath, note }));

export const seoCampaign = (path: string): string => {
  const group = groups.find((entry) => entry.landingPath === path) ?? groups.find((entry) => entry.prefix && path.startsWith(entry.prefix));
  if (!group) throw new Error(`${path} has no link in src/data/seo-links.ts`);
  return group.slug;
};
