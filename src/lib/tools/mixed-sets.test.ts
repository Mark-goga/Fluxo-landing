import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { deckSchema } from "../../data/decks/deck-schema";
import historyDates from "../../data/decks/nmt-history-dates.json" with { type: "json" };
import historyPersons from "../../data/decks/nmt-history-persons.json" with { type: "json" };
import { officialTestSchema } from "../../data/nmt-official/schema";
import history2024a from "../../data/nmt-official/history-2024-1.json" with { type: "json" };
import history2025a from "../../data/nmt-official/history-2025-1.json" with { type: "json" };
import history2025b from "../../data/nmt-official/history-2025-2.json" with { type: "json" };
import { deckCopyUk } from "../../data/tools/deck-copy-uk";
import { nmtTaskCopyUk } from "../../data/tools/nmt-tests-copy-uk";
import { officialMockSet, officialPool, topicMixedSet } from "./mixed-sets";
import type { OfficialCopy } from "./official-tasks";
import { seededRandom } from "./random";

const pool = officialPool([history2024a, history2025a, history2025b].map((raw) => officialTestSchema.parse(raw)));
const decks = { dates: deckSchema.parse(historyDates), persons: deckSchema.parse(historyPersons) };
const copy: OfficialCopy = { rightAnswer: "Правильна відповідь:", share: "{value}", commonMistake: "{letter} {value}", fullScore: "{value}", noStats: "", context: "Текст до завдань {range}" };

describe("sets of real NMT tasks", () => {
  it("builds a 30-task mock test in the NMT order from several years, never twice the same task", () => {
    Array.from({ length: 20 }, (_, index) => officialMockSet(pool, seededRandom(`mock-${index}`), copy)).forEach((set) => {
      assert.equal(set.length, 30);
      assert.equal(new Set(set.map((question) => question.key)).size, 30);
      assert.ok(set.slice(20, 24).every((question) => question.rows?.length === 4));
      assert.ok(set.slice(24, 27).every((question) => question.order));
      assert.ok(set.slice(27).every((question) => question.multiple && question.correct.length === 3));
      assert.ok(new Set(set.map((question) => question.key.split(":")[0])).size > 1);
    });
  });

  it("starts a topic set with the topic's official tasks and tops it up with training ones", () => {
    const topic = "soviet-20-30s";
    const official = pool.filter((entry) => entry.task.topic === topic).length;
    assert.ok(official > 0);
    const set = topicMixedSet(pool, decks, topic, seededRandom("topic"), copy, nmtTaskCopyUk, deckCopyUk, "Тренувальне");
    assert.equal(set.length, 12);
    const firstTraining = set.findIndex((question) => question.prompt.includes("Тренувальне"));
    assert.equal(firstTraining, Math.min(official, 6));
    assert.ok(set.slice(0, firstTraining).every((question) => question.key.startsWith("history-")));
  });
});
