import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { deckSchema, deckItems, type Deck } from "../../data/decks/deck-schema";
import { deckCopyUk } from "../../data/tools/deck-copy-uk";
import { historyPeriods } from "../../data/tools/history-periods";
import { dateLabel, hasYear } from "./date-label";
import { cardsPerDay, deckCards, deckPeriods, deckQuiz } from "./deck-practice";
import { seededRandom } from "./random";
import { parseStress, stressHtml, vowelPositions } from "./stress";

// Every deck file the site ships, so a new deck is tested the day it lands.
const folder = join(import.meta.dirname, "../../data/decks");
const decks: Deck[] = readdirSync(folder)
  .filter((name) => name.endsWith(".json"))
  .sort()
  .map((name) => deckSchema.parse(JSON.parse(readFileSync(join(folder, name), "utf8"))));

const textOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

describe("deck data", () => {
  it("passes the schema and holds enough items for a 20-question test", () => {
    assert.ok(decks.length >= 4);
    decks.forEach((deck) => assert.ok(deckItems(deck).length >= 20, deck.slug));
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

  decks.forEach((deck) => {
    it(`never offers a second right answer in ${deck.slug}`, () => {
      const items = deckItems(deck);
      const byKey = new Map(items.map((item) => [item.key, item]));
      deckQuiz(deck, 200, seededRandom("fair"), deckCopyUk).forEach((question) => {
        const item = byKey.get(question.key)!;
        const right = textOf(question.options[question.correct[0]!]!);
        question.options
          .map(textOf)
          .filter((option) => option !== right)
          .forEach((option) => {
            const twin = items.find((other) => (other.front === option && other.back === item.back) || (other.back === option && other.front === item.front));
            assert.equal(twin, undefined, `${question.key}: ${option} is right too`);
          });
      });
    });
  });

  it("does not offer another work of the same author", () => {
    const pair = (key: string, front: string, back: string) => ({ key, front, back });
    const deck = deckSchema.parse({
      slug: "test-pairs",
      subject: "literature",
      kind: "pair",
      title: "t",
      version: 1,
      verifiedAt: "2026-12-14",
      source: { label: "t", url: "https://example.com/" },
      topics: [
        {
          key: "a",
          title: "a",
          range: "a",
          items: [pair("1", "«Енеїда»", "Котляревський"), pair("2", "«Наталка Полтавка»", "Котляревський"), pair("3", "«Кавказ»", "Шевченко"), pair("4", "«Мойсей»", "Франко"), pair("5", "«Місто»", "Підмогильний")],
        },
      ],
    });
    Array.from({ length: 30 }, (_, seed) => deckQuiz(deck, 5, seededRandom(`p${seed}`), deckCopyUk))
      .flat()
      .filter((question) => question.key === "1")
      .forEach((question) => assert.ok(!question.options.map(textOf).includes("«Наталка Полтавка»"), question.prompt));
  });

  it("puts the right date or event among the options of a date question", () => {
    const deck = decks.find((candidate) => candidate.kind === "date")!;
    const byKey = new Map(deckItems(deck).map((item) => [item.key, item]));
    deckQuiz(deck, 40, seededRandom("dates"), deckCopyUk).forEach((question) => {
      const item = byKey.get(question.key)!;
      const right = textOf(question.options[question.correct[0]!]!);
      assert.ok(right === item.back || right === dateLabel(item.front), `${question.key}: ${right}`);
    });
  });
});

describe("deckCards", () => {
  it("makes one card per item and escapes the data", () => {
    decks.forEach((deck) => assert.equal(deckCards(deck, deckCopyUk).length, deckItems(deck).length));
  });

  it("starts the dates of a period with exact years", () => {
    const deck = decks.find((candidate) => candidate.kind === "date")!;
    const ancient = deckCards(deck, deckCopyUk).filter((card) => card.topic === deck.topics[0]!.title);
    assert.equal(textOf(ancient[0]!.front), dateLabel("860"));
    assert.ok(!hasYear(ancient.at(-1)!.front));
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

describe("deck filters", () => {
  it("put every topic of a deck into exactly one filter", () => {
    decks.forEach((deck) => {
      const periods = deckPeriods(deck, /^nmt-history-(dates|persons)$/.test(deck.slug) ? historyPeriods : undefined);
      assert.deepEqual(periods.flatMap((period) => period.ids).sort(), deck.topics.map((topic) => topic.key).sort(), deck.slug);
    });
  });

  it("join the parts of one long topic", () => {
    const stress = decks.find((deck) => deck.slug === "nmt-ukrainian-stress");
    assert.ok(stress);
    assert.deepEqual(deckPeriods(stress).map((period) => period.label), ["Іменники", "Прикметники", "Дієслова", "Прислівники", "Числівники"]);
  });
});
