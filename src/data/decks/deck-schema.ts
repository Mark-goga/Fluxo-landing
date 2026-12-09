import { z } from "zod";

// One NMT deck as the JSON files in this folder hold it. The same shape is meant to move to
// the backend once a deck can be saved into Fluxo (plans/fluxo-feature-pages, §4.5): a topic
// becomes a note, so a topic holds at most 20 items (PRACTICE_LIST_BOUNDS.max).
export const DECK_TOPIC_MAX_ITEMS = 20;

export const DECK_KINDS = ["date", "person", "stress", "formula"] as const;

const line = z.string().trim().min(1).max(200);

const deckItemSchema = z.object({
  key: z.string().regex(/^[a-z0-9-]+$/),
  front: line,
  back: line,
  extra: line.optional(),
  hint: line.optional(),
});

const deckTopicSchema = z.object({
  key: z.string().regex(/^[a-z0-9-]+$/),
  title: line,
  range: line,
  items: z.array(deckItemSchema).min(1).max(DECK_TOPIC_MAX_ITEMS),
});

export const deckSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9-]+$/),
    version: z.number().int().positive(),
    subject: z.enum(["history", "ukrainian", "math"]),
    kind: z.enum(DECK_KINDS),
    title: line,
    source: z.object({ label: line, url: z.url() }),
    verifiedAt: z.string().nullable(),
    topics: z.array(deckTopicSchema).min(1),
  })
  .superRefine((deck, context) => {
    const items = deck.topics.flatMap((topic) => topic.items);
    const unique = (values: string[]) => new Set(values).size === values.length;
    if (!unique(deck.topics.map((topic) => topic.key))) context.addIssue({ code: "custom", message: "topic keys repeat" });
    if (!unique(items.map((item) => item.key))) context.addIssue({ code: "custom", message: "item keys repeat" });
    if (!unique(items.map((item) => item.front))) context.addIssue({ code: "custom", message: "item fronts repeat" });
  });

export type Deck = z.infer<typeof deckSchema>;
export type DeckKind = Deck["kind"];
export type DeckTopic = Deck["topics"][number];
export type DeckItem = DeckTopic["items"][number];

export const deckItems = (deck: Deck): DeckItem[] => deck.topics.flatMap((topic) => topic.items);
