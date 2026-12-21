import type { z } from "zod";
import { officialSetsControllerListResponse } from "@site/api/sets/fluxo-sets.zod";

// One official NMT deck as the JSON files in this folder hold it. The backend keeps the decks
// (MindAI-backend …/sets/official) and checks them; `npm run sync:sets` pulls them here with the
// Fluxo catalog set each one saves into. The shape is generated from the MindAI contract
// (`npm run contracts:tools`), so a deck changed on the backend fails the site's build here
// instead of drifting from a second copy of the schema.
const officialEntrySchema = officialSetsControllerListResponse.shape.decks.element;

// Every deck saves into its catalog set: a deck file without one fails the build, so no page
// ever ships without its "save to Fluxo".
export const deckSchema = officialEntrySchema.shape.deck.extend({
  set: officialEntrySchema.shape.set.options[0],
});

export type Deck = z.infer<typeof deckSchema>;
export type DeckKind = Deck["kind"];
export type DeckTopic = Deck["topics"][number];
export type DeckItem = DeckTopic["items"][number];

export const deckItems = (deck: Deck): DeckItem[] => deck.topics.flatMap((topic) => topic.items);
