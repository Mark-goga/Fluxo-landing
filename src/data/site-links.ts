import { storeLinks } from "@site/config/stores";
import { aboutPath, blogLocales, downloadPath, homePath, localeConfig, type SiteLocale } from "@site/config/locales";
import { gradePageEntries } from "@site/data/tools/grades/registry";

// The header menu and the footer columns of every language, built here once: each language
// gives only its words, so every one of them has the same menu, the same columns in the same
// order and every page it has, and a new page or language cannot be linked from one footer and
// forgotten in another. A column a language has nothing for (no blog, no exam) is left out.
type Link = { label: string; href: string };

export type SiteLinkWords = {
  columns: { product: string; company: string; tools: string };
  product: { why: string; features: string; pricing: string; faq: string; download: string };
  company: { about: string; contact: string; privacy: string; cookies: string; terms: string; refund: string };
  // Every free tool and deck page of the language; `englishVerbs` and `englishWords` where localeConfig has that deck.
  // `answers` are the labels of its answer pages (src/data/answers/registry.ts), by path.
  tools: { generator: string; englishVerbs?: string; englishWords?: string; answers?: Link[] };
  // A language with a blog (blogLocales): its menu label, the footer column and the articles in it.
  blog?: { label: string; column: string; articles: Link[] };
  // The exam pages of a language that prepares for one (the NMT in Ukrainian): the menu leads to
  // the exam's hub instead of the generator, and the footer gets the exam's column.
  exam?: { title: string; menu: string; hub: string; links: Link[] };
};

const hasBlog = (locale: SiteLocale): boolean => (blogLocales as readonly SiteLocale[]).includes(locale);

function blogOf(locale: SiteLocale, words: SiteLinkWords): SiteLinkWords["blog"] {
  if (hasBlog(locale) !== Boolean(words.blog))
    throw new Error(`${locale}: a language in blogLocales gives its blog words, and only such a language`);
  return words.blog;
}

const blogPath = (locale: SiteLocale) => `${homePath(locale)}blog/`;

export function toolLinks(locale: SiteLocale, words: SiteLinkWords): Link[] {
  const config: { generator: string; englishVerbs?: string; englishWords?: string } = localeConfig[locale];
  if (Boolean(config.englishVerbs) !== Boolean(words.tools.englishVerbs))
    throw new Error(`${locale}: the English verbs deck and its footer label must come together`);
  if (Boolean(config.englishWords) !== Boolean(words.tools.englishWords))
    throw new Error(`${locale}: the English words deck and its footer label must come together`);
  return [
    { label: words.tools.generator, href: config.generator },
    ...(config.englishVerbs && words.tools.englishVerbs ? [{ label: words.tools.englishVerbs, href: config.englishVerbs }] : []),
    ...(config.englishWords && words.tools.englishWords ? [{ label: words.tools.englishWords, href: config.englishWords }] : []),
    ...gradePageEntries.filter((page) => page.locale === locale).map((page) => ({ label: page.footerLabel, href: page.path })),
    ...(words.tools.answers ?? []),
  ];
}

export function siteNav(locale: SiteLocale, words: SiteLinkWords): Link[] {
  const blog = blogOf(locale, words);
  const tools = words.exam
    ? { label: words.exam.menu, href: words.exam.hub }
    : { label: words.tools.generator, href: localeConfig[locale].generator };
  return [
    { label: words.product.features, href: "#features" },
    { label: words.product.pricing, href: "#pricing" },
    tools,
    ...(blog ? [{ label: blog.label, href: blogPath(locale) }] : []),
    { label: words.company.about, href: aboutPath(locale) },
  ];
}

export function footerColumns(locale: SiteLocale, words: SiteLinkWords): { title: string; links: Link[] }[] {
  const blog = blogOf(locale, words);
  return [
    {
      title: words.columns.product,
      links: [
        { label: words.product.why, href: "#why" },
        { label: words.product.features, href: "#features" },
        { label: words.product.pricing, href: "#pricing" },
        { label: words.product.faq, href: "#faq" },
        { label: words.product.download, href: downloadPath(locale) },
        { label: "App Store", href: storeLinks.appStore },
        { label: "Google Play", href: storeLinks.googlePlay },
      ],
    },
    {
      title: words.columns.company,
      links: [
        { label: words.company.about, href: aboutPath(locale) },
        ...(blog ? [{ label: blog.label, href: blogPath(locale) }] : []),
        { label: words.company.contact, href: "/support/" },
        { label: words.company.privacy, href: "/privacy/" },
        { label: words.company.cookies, href: "/cookies/" },
        { label: words.company.terms, href: "/terms/" },
        { label: words.company.refund, href: "/refund/" },
      ],
    },
    { title: words.columns.tools, links: toolLinks(locale, words) },
    ...(blog ? [{ title: blog.column, links: blog.articles }] : []),
    ...(words.exam ? [{ title: words.exam.title, links: words.exam.links }] : []),
  ];
}
