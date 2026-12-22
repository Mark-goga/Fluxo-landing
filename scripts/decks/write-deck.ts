// Writes a built deck into src/data/decks, the official decks of the Fluxo catalog: the stand
// publishes the file as soon as it is saved, `npm run catalog:plan` shows what it changes in
// production, and the CI publishes it when the commit reaches main.
// `verifiedAt` is the day every card was last checked against its source: a rebuild that
// changes nothing keeps the deck's version and that day; a changed deck gets the next version
// and today.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deckSchema, type Deck } from "../../src/data/decks/deck-schema";
import { ROOT } from "./wiki";

export type BuiltTopic = Deck["topics"][number];

// A deck without a language or an exam is a Ukrainian NMT deck (the schema's defaults).
type BuiltDeck = Pick<Deck, "slug" | "subject" | "kind" | "title" | "source" | "topics"> & Partial<Pick<Deck, "language" | "exam">>;

export const DECKS_DIR = join(ROOT, "src", "data", "decks");

// The deck without its stamps, in the schema's key order, to tell a changed deck.
const contentOf = (deck: BuiltDeck): string =>
  JSON.stringify(deckSchema.parse({ ...deck, version: 1, verifiedAt: null }));

const stampOf = (file: string, built: BuiltDeck): Pick<Deck, "version" | "verifiedAt"> => {
  const today = new Date().toISOString().slice(0, 10);
  if (!existsSync(file)) return { version: 1, verifiedAt: today };
  const stored = deckSchema.parse(JSON.parse(readFileSync(file, "utf8")));
  return contentOf(stored) === contentOf(built)
    ? { version: stored.version, verifiedAt: stored.verifiedAt }
    : { version: stored.version + 1, verifiedAt: today };
};

export const writeDeck = (built: BuiltDeck) => {
  const file = join(DECKS_DIR, `${built.slug}.json`);
  const deck = deckSchema.parse({ ...built, ...stampOf(file, built) });
  writeFileSync(file, `${JSON.stringify(deck, null, 2)}\n`);
  const count = deck.topics.reduce((sum, topic) => sum + topic.items.length, 0);
  console.log(`${deck.slug}: ${count} cards in ${deck.topics.length} topics, v${deck.version} -> ${file}`);
};
