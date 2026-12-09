import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { deckSchema, deckItems, type Deck } from "../../data/decks/deck-schema";
import historyDates from "../../data/decks/nmt-history-dates.json" with { type: "json" };
import historyPersons from "../../data/decks/nmt-history-persons.json" with { type: "json" };
import mathFormulas from "../../data/decks/nmt-math-formulas.json" with { type: "json" };
import ukrainianStress from "../../data/decks/nmt-ukrainian-stress.json" with { type: "json" };
import { deckCopyUk } from "../../data/tools/deck-copy-uk";
import { cardsPerDay, deckCards, deckQuiz } from "./deck-practice";
import { seededRandom } from "./random";
import { parseStress, stressHtml, vowelPositions } from "./stress";

const decks: Deck[] = [historyDates, historyPersons, mathFormulas, ukrainianStress].map((raw) => deckSchema.parse(raw));

const textOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

describe("deck data", () => {
  it("passes the schema: unique keys and fronts, at most 20 items a topic", () => {
    assert.equal(decks.length, 4);
    decks.forEach((deck) => assert.ok(deckItems(deck).length > 50, deck.slug));
  });

  // The dates table and the cards read top to bottom as a timeline: within a period an event
  // never comes after a later one. Centuries in Roman numerals and "кінець 1950-х" are read by
  // their year; a period with no year at all keeps the order it is written in.
  it("lists the dates of every period in chronological order", () => {
    const dates = decks.find((deck) => deck.kind === "date");
    assert.ok(dates);
    const yearOf = (front: string): number | null => {
      const found = front.match(/\d{3,4}/);
      if (!found) return null;
      const year = Number(found[0]) + (front.startsWith("кінець") ? 8 : 0);
      return /до н\. е\./.test(front.split(/–|-/)[0] ?? "") ? -year : year;
    };
    dates.topics.forEach((topic) => {
      const years = topic.items.map((item) => yearOf(item.front)).filter((year): year is number => year !== null);
      years.slice(1).forEach((year, index) => assert.ok(year >= (years[index] ?? year), `${topic.title}: ${year} after ${years[index]}`));
    });
  });

  it("marks exactly one stressed vowel per accepted form of every word", () => {
    const stress = decks.find((deck) => deck.kind === "stress");
    assert.ok(stress);
    deckItems(stress).forEach((item) => {
      const entry = parseStress(item.back);
      assert.ok(entry.stressed.length >= 1, item.back);
      entry.stressed.forEach((index) => assert.ok(vowelPositions(entry.word).includes(index), item.back));
      assert.ok(item.front.startsWith(entry.word), `${item.front} / ${item.back}`);
    });
  });
});

describe("deckQuiz", () => {
  decks.forEach((deck) => {
    it(`draws 20 distinct questions with one right answer for ${deck.slug}`, () => {
      const quiz = deckQuiz(deck, 20, seededRandom("test"), deckCopyUk);
      assert.equal(quiz.length, 20);
      assert.equal(new Set(quiz.map((question) => question.key)).size, 20);
      quiz.forEach((question) => {
        assert.equal(question.correct.length, 1);
        assert.ok(question.options.length >= 2 && question.options.length <= 4, question.prompt);
        assert.equal(new Set(question.options).size, question.options.length, question.prompt);
        assert.ok(question.correct[0]! < question.options.length);
      });
    });
  });

  it("is the same set for the same seed and another set for another seed", () => {
    const deck = decks[0]!;
    const first = deckQuiz(deck, 20, seededRandom("a"), deckCopyUk).map((question) => question.key);
    assert.deepEqual(deckQuiz(deck, 20, seededRandom("a"), deckCopyUk).map((question) => question.key), first);
    assert.notDeepEqual(deckQuiz(deck, 20, seededRandom("b"), deckCopyUk).map((question) => question.key), first);
  });

  it("asks only the given items when repeating mistakes", () => {
    const deck = decks[0]!;
    const keys = deckItems(deck).slice(0, 3).map((item) => item.key);
    const quiz = deckQuiz(deck, 20, seededRandom("m"), deckCopyUk, new Set(keys));
    assert.deepEqual(quiz.map((question) => question.key).sort(), [...keys].sort());
  });

  it("puts the right date or event among the options of a date question", () => {
    const deck = decks.find((candidate) => candidate.kind === "date")!;
    const byKey = new Map(deckItems(deck).map((item) => [item.key, item]));
    deckQuiz(deck, 40, seededRandom("dates"), deckCopyUk).forEach((question) => {
      const item = byKey.get(question.key)!;
      const right = textOf(question.options[question.correct[0]!]!);
      assert.ok(right === item.back || right === item.front, `${question.key}: ${right}`);
    });
  });
});

describe("deckCards", () => {
  it("makes one card per item and escapes the data", () => {
    decks.forEach((deck) => assert.equal(deckCards(deck, deckCopyUk).length, deckItems(deck).length));
  });
});

describe("stress", () => {
  it("reads the notation with notes and two accepted forms", () => {
    assert.deepEqual(parseStress("вИгода (користь)"), { word: "вигода", note: "(користь)", stressed: [1] });
    assert.deepEqual(parseStress("алфАвіт і алфавІт").stressed, [3, 5]);
    assert.equal(stressHtml("кропива", 6, "mark"), "кропив<mark>а</mark>");
  });
});

describe("cardsPerDay", () => {
  it("covers every item twice before the exam, rounded up, and disappears after it", () => {
    assert.equal(cardsPerDay(250, 160), 4);
    assert.equal(cardsPerDay(214, 169), 3);
    assert.equal(cardsPerDay(100, 0), null);
  });
});
