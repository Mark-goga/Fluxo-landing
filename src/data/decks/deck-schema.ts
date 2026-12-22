import type { z } from "zod";
import { officialSetsControllerPutItemsBody } from "@site/api/sets/fluxo-sets.zod";

// One official deck as the JSON files in this folder hold it. These files are the official decks
// of the Fluxo catalog: `npm run catalog:publish` declares them to MindAI (the CI on every push
// to main, the stand when it starts and on every save), and a deck page saves its deck by slug.
// The shape is generated from the operation they are sent to (`npm run contracts:tools`), so a
// deck the backend would refuse fails the site's build first.
export const deckSchema = officialSetsControllerPutItemsBody.shape.items.element;

export type Deck = z.infer<typeof deckSchema>;
export type DeckKind = Deck["kind"];
export type DeckTopic = Deck["topics"][number];
export type DeckItem = DeckTopic["items"][number];

export const deckItems = (deck: Deck): DeckItem[] => deck.topics.flatMap((topic) => topic.items);
