import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { it } from "node:test";
import { z } from "zod";

const DECKS = "src/data/decks";

const deckSchema = z.object({
  topics: z.array(z.object({ items: z.array(z.object({ key: z.string(), front: z.string() })) })),
});

const repeated = (values: readonly string[]) => values.filter((value, index) => values.indexOf(value) !== index);

// The backend refuses the whole catalog publish when a deck repeats a front or a key.
readdirSync(DECKS)
  .filter((file) => file.endsWith(".json"))
  .forEach((file) =>
    it(`${file} has no repeated fronts or keys`, () => {
      const deck = deckSchema.parse(JSON.parse(readFileSync(`${DECKS}/${file}`, "utf8")));
      const items = deck.topics.flatMap((topic) => topic.items);
      assert.deepEqual(repeated(items.map((item) => item.front.trim())), []);
      assert.deepEqual(repeated(items.map((item) => item.key)), []);
    }),
  );
