import type { LocaleKey } from "@kit/config/site";
import type { PageEntry } from "@kit/lib/pages/page-registry";

// Pages that answer one question about studying with Fluxo (kit AnswerPage). The tool, deck and NMT
// pages are in src/data/tools/pages.ts. Nothing here may need the build (import.meta), because
// `npm run links:publish` reads this file too.
export type FluxoAnswerPageEntry = PageEntry<LocaleKey> & {
  /** Its name in the dashboard, next to its /go link. */
  readonly label: string;
};

export const answerPages: readonly FluxoAnswerPageEntry[] = [
  {
    path: "/notes-app-with-flashcards/",
    group: "notes-app",
    label: "Notes app with flashcards",
    locale: "en",
    priority: "0.7",
    cover: "tool-notes-to-flashcards",
    coverAlt: "Notes turned into flashcards in Fluxo",
  },
  {
    path: "/remnote-vs-obsidian/",
    group: "remnote-obsidian",
    label: "RemNote vs Obsidian",
    locale: "en",
    priority: "0.7",
    cover: "remnote-vs-obsidian-vs-fluxo-which-study-tool-fits-your-workflow",
    coverAlt: "RemNote vs Obsidian vs Fluxo: which study tool fits you",
  },
  {
    path: "/uk/nmt/zastosunky/",
    group: "nmt-apps",
    label: "Застосунки для НМТ: порівняння",
    locale: "uk",
    priority: "0.8",
    cover: "tool-nmt",
    coverAlt: "НМТ-2027: лічильник днів і план підготовки у Fluxo",
  },
];

export const answerPage = (path: string): FluxoAnswerPageEntry => {
  const page = answerPages.find((entry) => entry.path === path);
  if (!page) throw new Error(`${path} is not in src/data/answers/registry.ts`);
  return page;
};
