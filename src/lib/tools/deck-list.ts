// The whole deck as one compact list ("Весь список"): stress words by letter, everything else by
// period. The page, the printed sheet and the PDF are all drawn from it. Strings are safe HTML.
import { createHash } from "node:crypto";
import type { Deck, DeckItem } from "@site/data/decks/deck-schema";
import { deckItems } from "@site/data/decks/deck-schema";
import { escapeHtml } from "./html";
import { parseStress, stressedWordsHtml } from "./stress";

export type DeckListEntry = { main: string; note?: string };
export type DeckListGroup = { title: string; entries: DeckListEntry[] };

const collator = new Intl.Collator("uk");
// A long period is split into decks of 20 cards ("Література XX ст., частина 1"); the list is not.
const PART = /, частина \d+$/u;

const append = (groups: DeckListGroup[], title: string, entries: DeckListEntry[]): DeckListGroup[] => {
  const last = groups.at(-1);
  if (last?.title !== title) return [...groups, { title, entries }];
  return [...groups.slice(0, -1), { title, entries: [...last.entries, ...entries] }];
};

const stressEntry = (item: DeckItem, both: string): DeckListEntry => {
  const entry = parseStress(item.back);
  return { main: stressedWordsHtml(entry, "acc", ` ${both} `), ...(entry.note ? { note: escapeHtml(entry.note) } : {}) };
};

const byLetter = (deck: Deck, both: string): DeckListGroup[] =>
  deckItems(deck)
    .map((item) => ({ item, word: parseStress(item.back).word }))
    .sort((a, b) => collator.compare(a.word, b.word))
    .reduce<DeckListGroup[]>((groups, { item, word }) => append(groups, word.charAt(0).toUpperCase(), [stressEntry(item, both)]), []);

const byPeriod = (deck: Deck): DeckListGroup[] =>
  deck.topics.reduce<DeckListGroup[]>(
    (groups, topic) =>
      append(
        groups,
        topic.title.replace(PART, ""),
        topic.items.map((item) => ({ main: escapeHtml(item.front), note: escapeHtml(item.back) })),
      ),
    [],
  );

export const deckList = (deck: Deck, both: string): DeckListGroup[] => (deck.kind === "stress" ? byLetter(deck, both) : byPeriod(deck));

// The PDF is a printed copy of the list: scripts/pdf/deck-lists.ts records this digest and
// the build compares the two, so a changed deck cannot keep an old PDF.
export const deckListDigest = (sheet: { title: string; eyebrow: string; source: string; routePath: string; groups: DeckListGroup[] }): string =>
  createHash("sha256").update(JSON.stringify(sheet)).digest("hex").slice(0, 16);
