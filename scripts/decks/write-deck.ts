// Writes a built deck into the backend, which keeps the official decks and publishes them into
// the Fluxo set catalog when it starts (MindAI-backend …/sets/official/decks). The site gets the
// deck back with `npm run sync:sets`. FLUXO_OFFICIAL_DECKS_DIR overrides where the backend is.
// `verifiedAt` is the day every card was last checked against its source: a rebuild that
// changes nothing keeps the deck's version and that day; a changed deck gets the next version
// and today.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { deckSchema, type Deck } from "../../src/data/decks/deck-schema";
import { ROOT } from "./wiki";

export type BuiltTopic = Deck["topics"][number];

// A deck without a language or an exam is a Ukrainian NMT deck (the schema's defaults).
type BuiltDeck = Pick<Deck, "slug" | "subject" | "kind" | "title" | "source" | "topics"> & Partial<Pick<Deck, "language" | "exam">>;

export const BACKEND_DECKS_DIR =
  process.env.FLUXO_OFFICIAL_DECKS_DIR ??
  resolve(ROOT, "..", "turborepo-apps", "apps", "backends", "MindAI-backend", "src", "modules", "applications", "fluxo", "sets", "official", "decks");

// The deck without its stamps, in the schema's key order, to tell a changed deck.
const contentOf = (deck: BuiltDeck): string =>
  JSON.stringify(deckSchema.parse({ ...deck, version: 1, verifiedAt: null, set: null }));

const stampOf = (file: string, built: BuiltDeck): Pick<Deck, "version" | "verifiedAt"> => {
  const today = new Date().toISOString().slice(0, 10);
  if (!existsSync(file)) return { version: 1, verifiedAt: today };
  const stored = deckSchema.parse(JSON.parse(readFileSync(file, "utf8")));
  return contentOf(stored) === contentOf(built)
    ? { version: stored.version, verifiedAt: stored.verifiedAt }
    : { version: stored.version + 1, verifiedAt: today };
};

export const writeDeck = (built: BuiltDeck) => {
  if (!existsSync(BACKEND_DECKS_DIR)) throw new Error(`No backend decks folder at ${BACKEND_DECKS_DIR}; set FLUXO_OFFICIAL_DECKS_DIR.`);
  const file = join(BACKEND_DECKS_DIR, `${built.slug}.json`);
  const { set: _set, ...deck } = deckSchema.parse({ ...built, ...stampOf(file, built) });
  writeFileSync(file, `${JSON.stringify(deck, null, 2)}\n`);
  const count = deck.topics.reduce((sum, topic) => sum + topic.items.length, 0);
  console.log(`${deck.slug}: ${count} cards in ${deck.topics.length} topics, v${deck.version} -> ${file}`);
};
