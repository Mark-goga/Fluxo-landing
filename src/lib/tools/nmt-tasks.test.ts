import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { deckSchema, type Deck } from "../../data/decks/deck-schema";
import historyDates from "../../data/decks/nmt-history-dates.json" with { type: "json" };
import historyPersons from "../../data/decks/nmt-history-persons.json" with { type: "json" };
import { deckCopyUk } from "../../data/tools/deck-copy-uk";
import { nmtTaskCopyUk } from "../../data/tools/nmt-tests-copy-uk";
import { FULL_SET, TOPIC_SET, nmtHistorySet, pointYear, type NmtTask } from "./nmt-tasks";
import { seededRandom } from "./random";

const decks = { dates: deckSchema.parse(historyDates), persons: deckSchema.parse(historyPersons) };
const SEEDS = Array.from({ length: 40 }, (_, index) => `seed-${index}`);

const textOf = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const count = (tasks: NmtTask[], kind: NmtTask["kind"]) => tasks.filter((task) => task.kind === kind).length;
const itemByBack = (deck: Deck, back: string) => deck.topics.flatMap((topic) => topic.items.map((item) => ({ item, topic }))).find((entry) => entry.item.back === back);

describe("NMT history sets", () => {
  it("builds the full NMT-2026 shape: 20 single, 4 matching, 3 order, 3 three-of-seven", () => {
    SEEDS.forEach((seed) => {
      const tasks = nmtHistorySet(decks, null, seededRandom(seed), nmtTaskCopyUk, deckCopyUk);
      assert.equal(tasks.length, 30, seed);
      (Object.keys(FULL_SET) as NmtTask["kind"][]).forEach((kind) => assert.equal(count(tasks, kind), FULL_SET[kind], `${seed} ${kind}`));
      assert.deepEqual(
        tasks.map((task) => task.kind),
        [...Array(20).fill("single"), ...Array(4).fill("match"), ...Array(3).fill("order"), ...Array(3).fill("three")],
      );
    });
  });

  it("builds a full short set for every topic of the program", () => {
    decks.dates.topics.forEach((topic) =>
      SEEDS.slice(0, 10).forEach((seed) => {
        const tasks = nmtHistorySet(decks, topic.key, seededRandom(seed), nmtTaskCopyUk, deckCopyUk);
        (Object.keys(TOPIC_SET) as NmtTask["kind"][]).forEach((kind) => assert.equal(count(tasks, kind), TOPIC_SET[kind], `${topic.key} ${kind}`));
      }),
    );
  });

  it("keeps options distinct and every right answer inside the options", () => {
    SEEDS.forEach((seed) =>
      nmtHistorySet(decks, null, seededRandom(seed), nmtTaskCopyUk, deckCopyUk).forEach((task) => {
        assert.equal(new Set(task.options).size, task.options.length, task.prompt);
        task.correct.forEach((index) => assert.ok(index >= 0 && index < task.options.length, task.prompt));
        if (task.kind === "match") {
          assert.equal(task.rows?.length, 4);
          assert.equal(task.options.length, 5);
          assert.equal(new Set(task.correct).size, 4);
        }
        if (task.kind === "three") {
          assert.equal(task.options.length, 7);
          assert.equal(task.correct.length, 3);
        }
      }),
    );
  });

  it("orders events by year, from the oldest", () => {
    SEEDS.forEach((seed) =>
      nmtHistorySet(decks, null, seededRandom(seed), nmtTaskCopyUk, deckCopyUk)
        .filter((task) => task.kind === "order")
        .forEach((task) => {
          const years = task.correct.map((index) => {
            const entry = itemByBack(decks.dates, textOf(task.options[index] ?? ""));
            assert.ok(entry, task.options[index]);
            return pointYear(entry.item.front);
          });
          years.forEach((year, index) => {
            assert.notEqual(year, null);
            if (index > 0) assert.ok((year ?? 0) > (years[index - 1] ?? 0), years.join(","));
          });
        }),
    );
  });

  it("takes three-of-seven distractors only from periods that do not touch the asked one", () => {
    SEEDS.forEach((seed) =>
      nmtHistorySet(decks, null, seededRandom(seed), nmtTaskCopyUk, deckCopyUk)
        .filter((task) => task.kind === "three")
        .forEach((task) => {
          const asked = decks.dates.topics.find((topic) => textOf(task.prompt).includes(`«${topic.title}»`));
          assert.ok(asked, task.prompt);
          task.options.forEach((option, index) => {
            if (task.correct.includes(index)) return;
            const text = textOf(option);
            const owner = [decks.dates, decks.persons]
              .flatMap((deck) => deck.topics)
              .find((topic) => topic.items.some((item) => item.back === text || item.front === text));
            assert.ok(owner && owner.key !== asked.key, text);
          });
        }),
    );
  });

  it("reads a year only from a single point in time", () => {
    assert.equal(pointYear("1648, травень"), 1648);
    assert.equal(pointYear("24 лютого 2022"), 2022);
    assert.equal(pointYear("945"), 945);
    assert.equal(pointYear("1665–1676"), null);
    assert.equal(pointYear("1830-ті"), null);
    assert.equal(pointYear("кінець 1950-х"), null);
    assert.equal(pointYear("VI ст. до н. е."), null);
    assert.equal(pointYear("6–10 березня 1919"), null);
  });
});
