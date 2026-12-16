import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { TextPiece } from "./layout";
import { answerTable, tableStart, type Line } from "./parse-tasks";

const line = (top: number, ...texts: string[]): Line => {
  const pieces = texts.map((text, index): TextPiece => ({ kind: "text", page: 12, top, left: 60 + index * 120, width: 100, height: 16, text }));
  return { page: 12, top, middle: top + 8, pieces };
};

describe("tableStart: where a booklet's table of keys begins", () => {
  // Ukrainian 2023-2: the heading is set without spaces, right above the table's header row; the
  // last task (№ 30) took it as the end of its option Д.
  it("takes the heading over the table, set without spaces, as the table's start", () => {
    const lines = [line(600, "Д", "Музика стимулює центри задоволення в мозку."), line(640, "Правильнівідповідідозавданьсертифікаційноїроботи"), line(670, "№ завдання", "Правильна відповідь"), line(690, "1", "А")];
    assert.equal(tableStart(lines), 1);
    assert.equal(answerTable(lines).get(1), "А");
  });

  it("takes the header row when no heading is set above it", () => {
    const lines = [line(600, "Д", "Текст останнього варіанта."), line(670, "№ завдання", "Правильна відповідь"), line(690, "1", "Б")];
    assert.equal(tableStart(lines), 1);
  });

  it("finds a heading alone when the table has no header row", () => {
    const lines = [line(600, "Д", "Текст."), line(640, "Правильні відповіді до завдань"), line(690, "1", "В")];
    assert.equal(tableStart(lines), 1);
  });
});
