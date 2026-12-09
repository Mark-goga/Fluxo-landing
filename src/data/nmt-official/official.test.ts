import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { officialTestSchema, type OfficialTest } from "./schema";
import { answerText, hardestTasks, officialQuestion, statsText, type OfficialCopy } from "../../lib/tools/official-tasks";
const DATA = join(process.cwd(), "src", "data", "nmt-official");
const tests: OfficialTest[] = readdirSync(DATA)
  .filter((name) => /^history-.+\.json$/.test(name))
  .map((name) => officialTestSchema.parse(JSON.parse(readFileSync(join(DATA, name), "utf8"))));
const copy: OfficialCopy = { rightAnswer: "Правильна відповідь:", share: "Так відповіли {value} учасників.", commonMistake: "Найчастіша помилка — {letter} ({value}).", fullScore: "Повністю правильно — {value} учасників.", noStats: "" };
const PUBLIC = join(process.cwd(), "public");

describe("official NMT history tests", () => {
  it("has every variant of every year, demos included", () => {
    assert.deepEqual(tests.map((test) => test.slug).sort(), [
      "history-2022-1",
      ...[2023, 2024, 2025, 2026].flatMap((year) => [`history-${year}-1`, `history-${year}-2`, `history-${year}-demo`]),
    ].sort());
  });

  it("numbers the tasks 1..N with the NMT model's kinds in order", () => {
    tests.forEach((test) => {
      assert.deepEqual(test.tasks.map((task) => task.number), test.tasks.map((_, index) => index + 1), test.slug);
      if (test.tasks.length === 30) {
        const kinds = test.tasks.map((task) => task.kind);
        assert.deepEqual(kinds, [...Array(20).fill("single"), ...Array(4).fill("match"), ...Array(3).fill("order"), ...Array(3).fill("three")], test.slug);
      }
    });
  });

  it("agrees with the report: the share of right answers to a single-answer task is its P-value", () => {
    tests.forEach((test) =>
      test.tasks
        .filter((task) => task.kind === "single" && task.stats?.picks?.length)
        .forEach((task) => {
          const right = task.stats?.picks?.[task.key[0] ?? -1];
          assert.ok(right !== undefined && Math.abs(right - (task.stats?.pValue ?? -1)) < 0.5, `${test.slug} #${task.number}: key ${task.keyText}, picks ${task.stats?.picks}, P ${task.stats?.pValue}`);
        }),
    );
  });

  it("has every picture on disk", () => {
    tests.forEach((test) =>
      test.tasks.forEach((task) =>
        [...task.media, ...[...task.options, ...task.rows].flatMap((item) => (item.media ? [item.media] : []))].forEach((media) =>
          assert.ok(existsSync(join(PUBLIC, media.src)), `${test.slug} #${task.number}: ${media.src}`),
        ),
      ),
    );
  });

  it("turns every task into a playable question with the key inside the options", () => {
    tests.forEach((test) =>
      test.tasks.forEach((task) => {
        const question = officialQuestion(task, test, copy);
        question.correct.forEach((index) => assert.ok(index >= 0 && index < question.options.length));
        if (task.kind === "match") assert.equal(question.rows?.length, 4);
        assert.ok(answerText(task).length > 0);
      }),
    );
  });

  it("writes the answer and the participants' numbers the way the report has them", () => {
    const test = tests.find((item) => item.slug === "history-2025-1");
    assert.ok(test);
    const first = test.tasks[0];
    assert.ok(first);
    assert.equal(answerText(first), "Г");
    assert.equal(statsText(first, copy), "Так відповіли 37,2 % учасників. Найчастіша помилка — А (29,1 %).");
    const match = test.tasks.find((task) => task.number === 22);
    assert.ok(match);
    assert.equal(answerText(match), "1 — Г, 2 — Б, 3 — А, 4 — Д");
    assert.equal(hardestTasks(test, 1)[0]?.number, 17);
  });
});
