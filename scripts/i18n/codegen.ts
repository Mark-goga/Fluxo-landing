// Turns a translator's JSON (<in-dir>/<name>.<lang>.json, shaped like export-en.ts wrote it) into the
// site's TypeScript data for one language:
// node scripts/i18n/run-vite.mjs scripts/i18n/codegen.ts <lang> <in-dir> <part…>
// Parts: `site` (landing.ts, about.ts, download.ts), `generator` (generator.ts), `deck` (english-verbs.ts and
// deck-ui.ts), `words` (english-words.ts, from words-page.<lang>.json shaped like words-page.en.json), all in src/i18n/<lang>/, plus that folder's index.ts. The language must be in
// src/config/locales.ts first (its generator address, and its deck address for `deck`); then add
// `import * as <lang> from "./<lang>"` to src/i18n/index.ts.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { storeLinks, webAppLinks } from "@site/config/stores";
import { brandProfiles, footerSocials } from "@site/config/brand-profiles";
import { siteConfig } from "@kit/config/site";
import { localeConfig } from "@site/config/locales";

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
type Link = { label: string; href: string };
type Card = { kind: string; title: string; text: string; go: string };

const [lang, inDir, ...parts] = process.argv.slice(3);
if (!lang || !inDir || parts.length === 0) {
  throw new Error("Usage: node scripts/i18n/run-vite.mjs scripts/i18n/codegen.ts <lang> <in-dir> <site|generator|deck|words…>");
}

const ROOT = process.cwd();
const DIR = join(ROOT, "src/i18n", lang);
const Cap = `${lang.charAt(0).toUpperCase()}${lang.slice(1)}`;
const OG_LOCALES: Record<string, string> = {
  cs: "cs_CZ",
  de: "de_DE",
  es: "es_ES",
  fr: "fr_FR",
  nb: "nb_NO",
  nl: "nl_NL",
  pl: "pl_PL",
  pt: "pt_PT",
  sv: "sv_SE",
};

const write = (file: string, source: string) => {
  mkdirSync(DIR, { recursive: true });
  writeFileSync(join(DIR, `${file}.ts`), source);
};

const read = (name: string): any => JSON.parse(readFileSync(join(inDir, `${name}.${lang}.json`), "utf8"));
const config = (localeConfig as Record<string, { generator: string; englishVerbs?: string; englishWords?: string } | undefined>)[lang];
const generatorPath = config?.generator;
const deckPath = config?.englishVerbs;
const wordsPath = config?.englishWords;

const SITE_NAV = "\u0000siteNav";
const FOOTER_COLUMNS = "\u0000footerColumns";

const ident = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
const brandedPaths = new Set([
  "meta.title",
  "meta.ogTitle",
  "meta.twitterTitle",
  "header.homeAria",
  "footer.brandAlt",
  "footer.copyright",
  "blog.metaTitle",
]);

const refs = new Map<string, string>([
  [storeLinks.appStore, "storeLinks.appStore"],
  [storeLinks.googlePlay, "storeLinks.googlePlay"],
  [webAppLinks.signIn, "webAppLinks.signIn"],
  ...(generatorPath ? [[generatorPath, `localeConfig.${lang}.generator`] as [string, string]] : []),
  ...(deckPath ? [[deckPath, `localeConfig.${lang}.englishVerbs`] as [string, string]] : []),
  ...(wordsPath ? [[wordsPath, `localeConfig.${lang}.englishWords`] as [string, string]] : []),
  [SITE_NAV, `siteNav("${lang}", links)`],
  [FOOTER_COLUMNS, `footerColumns("${lang}", links)`],
]);

const ts = (value: Json, path: string, indent = ""): string => {
  const next = `${indent}  `;
  if (typeof value === "string") {
    const ref = refs.get(value);
    if (ref) return ref;
    if (brandedPaths.has(path) && value.includes(siteConfig.name)) {
      return `\`${value
        .replace(/[`\\$]/g, (c) => `\\${c}`)
        .split(siteConfig.name)
        .join("${siteConfig.name}")}\``;
    }
    return JSON.stringify(value);
  }
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) {
    if (JSON.stringify(value) === JSON.stringify(brandProfiles)) return "brandProfiles";
    if (JSON.stringify(value) === JSON.stringify(footerSocials)) return "footerSocials";
    if (value.every((entry) => typeof entry !== "object" || entry === null) && JSON.stringify(value).length < 90) {
      return `[${value.map((entry, index) => ts(entry, `${path}[${index}]`)).join(", ")}]`;
    }
    return `[\n${value.map((entry, index) => `${next}${ts(entry, `${path}[${index}]`, next)},`).join("\n")}\n${indent}]`;
  }
  const entries = Object.entries(value);
  const flat = entries.every(([, entry]) => typeof entry !== "object" || entry === null);
  const body = entries.map(([key, entry]) => `${ident.test(key) ? key : JSON.stringify(key)}: ${ts(entry, path ? `${path}.${key}` : key, next)}`);
  const oneLine = `{ ${body.join(", ")} }`;
  if (flat && oneLine.length + indent.length < 110) return oneLine;
  return `{\n${body.map((line) => `${next}${line},`).join("\n")}\n${indent}}`;
};

const withoutNotes = (value: any): any =>
  Array.isArray(value)
    ? value.map(withoutNotes)
    : value && typeof value === "object"
      ? Object.fromEntries(Object.entries(value).filter(([key]) => !key.startsWith("_")).map(([key, entry]) => [key, withoutNotes(entry)]))
      : value;

const price = (text: string) =>
  text.replace(/\$(\d+)(?:\.(\d{2}))?/g, (_, whole: string, cents?: string) => `${whole}${cents ? `,${cents}` : ""} $`);

const localizePrices = (value: any): any =>
  typeof value === "string"
    ? price(value)
    : Array.isArray(value)
      ? value.map(localizePrices)
      : value && typeof value === "object"
        ? Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, localizePrices(entry)]))
        : value;

const site = () => {
  if (!generatorPath) throw new Error(`${lang} is missing in src/config/locales.ts`);
  const ogLocale = OG_LOCALES[lang];
  if (!ogLocale) throw new Error(`No Open Graph locale for ${lang}`);
  const content = withoutNotes(read("landing"));
  const generator = read("generator");
  const extras = read("extras");
  const generatorLabel: string = generator.breadcrumbs[1].label;
  content.key = lang;
  content.lang = lang;
  content.path = `/${lang}/`;
  content.ogLocale = ogLocale;
  content.ogLocaleAlternate = "en_US";
  const [product, company] = content.footer.columns;
  const label = (column: { links: Link[] }, href: string): string => {
    const link = column.links.find((entry) => entry.href === href);
    if (!link) throw new Error(`landing.${lang}.json: no footer link to ${href}`);
    return link.label;
  };
  const links = {
    columns: { product: product.title, company: company.title, tools: extras.toolsTitle },
    product: {
      why: label(product, "#why"),
      features: label(product, "#features"),
      pricing: label(product, "#pricing"),
      faq: label(product, "#faq"),
      download: label(product, "/download/"),
    },
    company: {
      about: label(company, "/about/"),
      contact: label(company, "/support/"),
      privacy: label(company, "/privacy/"),
      cookies: label(company, "/cookies/"),
      terms: label(company, "/terms/"),
      refund: label(company, "/refund/"),
    },
    tools: deckPath ? { generator: generatorLabel, englishVerbs: read("deck-page").page.breadcrumb } : { generator: generatorLabel },
  };
  content.header.nav = SITE_NAV;
  content.footer.columns = FOOTER_COLUMNS;
  const localized = localizePrices(content);
  const imports = [
    'import { siteConfig } from "@kit/config/site";',
    'import { brandProfiles, footerSocials } from "@site/config/brand-profiles";',
    'import { storeLinks, webAppLinks } from "@site/config/stores";',
    'import type { LandingContent } from "@site/data/locales";',
    'import { footerColumns, siteNav, type SiteLinkWords } from "@site/data/site-links";',
  ];
  write(
    "landing",
    `${imports.join("\n")}

// The home page in this language. Its blog column links the site's own tools: there is no blog in this language.
const links: SiteLinkWords = ${ts(localizePrices(links), "")};

export const landing: LandingContent = ${ts(localized, "")};
`,
  );
  write(
    "about",
    `import type { AboutContent } from "@site/data/about";

export const about: AboutContent = ${ts(localizePrices(withoutNotes(read("about"))), "")};
`,
  );
  write(
    "download",
    `import type { DownloadContent } from "@kit/lib/download";

export const download: DownloadContent = ${ts(localizePrices(withoutNotes(read("download"))), "")};
`,
  );
};

const generator = () => {
  if (!generatorPath) throw new Error(`${lang} is missing in src/config/locales.ts`);
  const content = withoutNotes(read("generator"));
  const extras = read("extras");
  const app = content.related.find((link: { href: string }) => link.href === "/download/");
  content.related = deckPath
    ? [{ ...(extras.deckLink as Card), href: deckPath }, { ...app, href: `/${lang}/download/` }]
    : [{ ...app, href: `/${lang}/download/` }, { ...(extras.homeLink as Card), href: `/${lang}/` }];
  content.locale = lang;
  content.routePath = generatorPath;
  content.breadcrumbs[0].href = `/${lang}/`;
  content.tool.page = generatorPath.replace(/^\/|\/$/g, "");
  write(
    "generator",
    `import type { GeneratorPageContent } from "@site/components/tools/GeneratorPage.astro";
import { localeConfig } from "@site/config/locales";

export const generator: GeneratorPageContent = ${ts(content, "")};
`,
  );
};

const deck = () => {
  if (!deckPath) throw new Error(`localeConfig.${lang}.englishVerbs is missing in src/config/locales.ts`);
  const { page, ui } = withoutNotes(read("deck-page"));
  const extras = read("extras");
  const { itemsWord: _itemsWord, ...copy } = page;
  const content = {
    locale: lang,
    group: "englishVerbs",
    deck: `englishVerbs${Cap}`,
    path: deckPath,
    subjectName: extras.subjectName,
    cardKind: "word",
    ...copy,
  };
  content.table = { ...content.table, keyStyle: "word" };
  write(
    "english-verbs",
    `import { localeConfig } from "@site/config/locales";
import type { StudyDeckContent } from "@site/data/tools/study-decks/types";

export const englishVerbs: StudyDeckContent = ${ts(content as Json, "")};
`,
  );
  write(
    "deck-ui",
    `import type { StudyDeckUi } from "@site/data/tools/study-decks/types";

export const deckUi: StudyDeckUi = ${ts(ui, "")};
`,
  );
};

// The subject's name is the one the language's verbs page already gives it.
const words = async () => {
  if (!wordsPath) throw new Error(`localeConfig.${lang}.englishWords is missing in src/config/locales.ts`);
  const { page } = withoutNotes(read("words-page"));
  const { englishVerbs } = (await import(join(DIR, "english-verbs.ts"))) as { englishVerbs: { subjectName: string } };
  const content = {
    locale: lang,
    group: "englishWords",
    deck: `englishWords${Cap}`,
    path: wordsPath,
    updated: new Date().toISOString().slice(0, 10),
    subjectName: englishVerbs.subjectName,
    cardKind: "word",
    ...page,
  };
  content.table = { ...content.table, keyStyle: "word" };
  write(
    "english-words",
    `import { localeConfig } from "@site/config/locales";
import type { StudyDeckContent } from "@site/data/tools/study-decks/types";

export const englishWords: StudyDeckContent = ${ts(content as Json, "")};
`,
  );
};

// The folder's index.ts exports every part the folder has, so src/i18n/index.ts can import it whole.
const writeIndex = () => {
  const exports = [
    ["landing", "landing"],
    ["about", "about"],
    ["download", "download"],
    ["generator", "generator"],
    ["deckUi", "deck-ui"],
    ["englishVerbs", "english-verbs"],
    ["englishWords", "english-words"],
  ].filter(([, file]) => existsSync(join(DIR, `${file}.ts`)));
  writeFileSync(join(DIR, "index.ts"), exports.map(([name, file]) => `export { ${name} } from "./${file}";\n`).join(""));
};

const PARTS: Record<string, () => void | Promise<void>> = { site, generator, deck, words };
const runs = parts.map((part) => {
  const run = PARTS[part];
  if (!run) throw new Error(`Unknown part ${part}; use site, generator, deck or words`);
  return run;
});
await Promise.all(runs.map((run) => run()));
writeIndex();
console.log(`codegen ${lang}: ${parts.join(", ")} -> src/i18n/${lang}/`);
