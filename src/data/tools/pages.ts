import type { LocaleKey } from "@kit/config/site";
import { officialYears } from "@site/data/nmt-official";
import { officialPathUk, toolPaths } from "./shared-uk";

// One switch per tool page. An unpublished page renders with noindex and stays out of the
// sitemap; publishing it (after the facts are checked) flips both. Launch one page at a time
// (FEATURE-PAGES.md §15): the next one goes live once the previous one is indexed.
// `cover` is the page's own OG image in public/assets/covers/ (drawn at /og/<cover>/ in dev).
export type ToolPageEntry = { path: string; published: boolean; priority: string; cover: string; coverAlt: string };

export const NOTES_TO_FLASHCARDS_PATH = "/tools/notes-to-flashcards/";

// The generator in every site language: one tool, so the pages are each other's hreflang
// alternates. The Ukrainian page targets "test generator" queries, the others flashcards.
export const generatorPaths: Record<LocaleKey, string> = {
  en: NOTES_TO_FLASHCARDS_PATH,
  uk: toolPaths.generator,
  de: "/de/ki-karteikarten-generator/",
  es: "/es/generador-de-flashcards/",
};

export const toolPages: ToolPageEntry[] = [
  { path: toolPaths.hub, published: false, priority: "0.8", cover: "tool-nmt", coverAlt: "НМТ-2027: лічильник днів і план підготовки у Fluxo" },
  { path: toolPaths.history, published: false, priority: "0.8", cover: "tool-nmt-history", coverAlt: "НМТ з історії України: дати, персоналії і тести" },
  { path: toolPaths.dates, published: false, priority: "0.8", cover: "tool-nmt-history-dates", coverAlt: "Картка 1648 з колоди дат з історії України для НМТ" },
  { path: toolPaths.tests, published: false, priority: "0.8", cover: "tool-nmt-history", coverAlt: "Тести НМТ з історії України по темах: пробний тест на 30 завдань" },
  { path: toolPaths.persons, published: false, priority: "0.7", cover: "tool-nmt-history-persons", coverAlt: "Картки персоналій з історії України для НМТ" },
  { path: toolPaths.stress, published: false, priority: "0.8", cover: "tool-nmt-stress", coverAlt: "Тренажер наголосів НМТ: кропива з наголосом на останньому складі" },
  { path: toolPaths.generator, published: false, priority: "0.7", cover: "tool-test-generator", coverAlt: "Генератор тестів з конспекту: конспект перетворюється на тест" },
  { path: toolPaths.formulas, published: false, priority: "0.7", cover: "tool-nmt", coverAlt: "Формули НМТ з математики: картки і тест у Fluxo" },
  { path: NOTES_TO_FLASHCARDS_PATH, published: false, priority: "0.6", cover: "tool-notes-to-flashcards", coverAlt: "Notes turned into flashcards in Fluxo" },
  { path: generatorPaths.de, published: false, priority: "0.6", cover: "tool-notes-to-flashcards", coverAlt: "Notizen werden in Fluxo zu Karteikarten" },
  { path: generatorPaths.es, published: false, priority: "0.6", cover: "tool-notes-to-flashcards", coverAlt: "Apuntes convertidos en flashcards en Fluxo" },
  ...officialYears("history").map((year) => ({
    path: officialPathUk(year),
    published: false,
    priority: "0.7",
    cover: "tool-nmt-history",
    coverAlt: `НМТ-${year} з історії України: офіційні завдання з відповідями`,
  })),
];

export const toolPage = (path: string): ToolPageEntry | undefined => toolPages.find((page) => page.path === path);

export const isPublished = (path: string): boolean => toolPage(path)?.published ?? false;

// Links from the rest of the site (header, footer, home, blog) point only at published pages,
// so a mockup is never linked from a live page. The dev server shows them all for review.
export const isLinkable = (path: string): boolean => import.meta.env.DEV || isPublished(path);
