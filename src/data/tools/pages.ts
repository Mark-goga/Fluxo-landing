import type { LocaleKey } from "@kit/config/site";
import { officialYears } from "@site/data/nmt-official";
import { officialPathUk, toolPaths } from "./shared-uk";

// Every tool and NMT page: all of them are indexed, linked from the site and listed in the
// sitemap with their priority. `cover` is the page's own OG image in public/assets/covers/
// (drawn at /og/<cover>/ in dev).
export type ToolPageEntry = { path: string; priority: string; cover: string; coverAlt: string };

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
  { path: toolPaths.hub, priority: "0.8", cover: "tool-nmt", coverAlt: "НМТ-2027: лічильник днів і план підготовки у Fluxo" },
  { path: toolPaths.history, priority: "0.8", cover: "tool-nmt-history", coverAlt: "НМТ з історії України: дати, персоналії і тести" },
  { path: toolPaths.dates, priority: "0.8", cover: "tool-nmt-history-dates", coverAlt: "Картка 1648 з колоди дат з історії України для НМТ" },
  { path: toolPaths.tests, priority: "0.8", cover: "tool-nmt-history", coverAlt: "Тести НМТ з історії України по темах: пробний тест на 30 завдань" },
  { path: toolPaths.persons, priority: "0.7", cover: "tool-nmt-history-persons", coverAlt: "Картки персоналій з історії України для НМТ" },
  { path: toolPaths.stress, priority: "0.8", cover: "tool-nmt-stress", coverAlt: "Тренажер наголосів НМТ: кропива з наголосом на останньому складі" },
  { path: toolPaths.generator, priority: "0.7", cover: "tool-test-generator", coverAlt: "Генератор тестів з конспекту: конспект перетворюється на тест" },
  { path: toolPaths.formulas, priority: "0.7", cover: "tool-nmt", coverAlt: "Формули НМТ з математики: картки і тест у Fluxo" },
  { path: NOTES_TO_FLASHCARDS_PATH, priority: "0.6", cover: "tool-notes-to-flashcards", coverAlt: "Notes turned into flashcards in Fluxo" },
  { path: generatorPaths.de, priority: "0.6", cover: "tool-notes-to-flashcards", coverAlt: "Notizen werden in Fluxo zu Karteikarten" },
  { path: generatorPaths.es, priority: "0.6", cover: "tool-notes-to-flashcards", coverAlt: "Apuntes convertidos en flashcards en Fluxo" },
  ...officialYears("history").map((year) => ({
    path: officialPathUk(year),
   
    priority: "0.7",
    cover: "tool-nmt-history",
    coverAlt: `НМТ-${year} з історії України: офіційні завдання з відповідями`,
  })),
];

export const toolPage = (path: string): ToolPageEntry | undefined => toolPages.find((page) => page.path === path);
