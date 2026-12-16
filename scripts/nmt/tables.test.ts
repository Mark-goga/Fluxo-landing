import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { rulesOf, type Rule } from "./ink";
import type { TextPiece } from "./layout";
import { tablesOf } from "./tables";
import { isEmptyTable } from "./text-tasks";
import { hasEmptyTable } from "../../src/data/nmt-official/rich-text";

// A grid of `rows` × `columns` cells 40 units square, drawn from (100, 100).
const grid = (rows: number, columns: number): Rule[] => [
  ...Array.from({ length: rows + 1 }, (_, row) => ({ page: 1, horizontal: true, at: 100 + row * 40, from: 100, to: 100 + columns * 40 })),
  ...Array.from({ length: columns + 1 }, (_, column) => ({ page: 1, horizontal: false, at: 100 + column * 40, from: 100, to: 100 + rows * 40 })),
];
const piece = (text: string, left: number, top: number): TextPiece => ({ kind: "text", page: 1, top, left, width: 14, height: 20, text });

describe("a booklet's answer grid is no table of the task", () => {
  // Math 2026-2, № 18: the empty grid to mark 1–3 against А–Д came out as a table in the question.
  it("knows a grid with nothing in its cells", () => {
    const [table] = tablesOf(grid(3, 5), [], []);
    assert.ok(table);
    assert.ok(isEmptyTable(table));
  });

  it("keeps a table that holds data", () => {
    const [table] = tablesOf(grid(2, 2), [piece("12", 110, 110)], []);
    assert.ok(table);
    assert.ok(!isEmptyTable(table));
  });

  it("finds an empty table in a task's text", () => {
    assert.ok(hasEmptyTable("Доберіть закінчення. <table><tr><td></td><td> </td></tr></table>"));
    assert.ok(!hasEmptyTable("<table><tr><td>1</td><td></td></tr></table>"));
    assert.ok(!hasEmptyTable("Без таблиці"));
  });
});

describe("rulesOf: a table is a reason to show the print, a box for the answer is not", () => {
  // Physics 2024-demo, № 18: "Відповідь:" and a row of empty boxes for the digits.
  it("takes a grid of empty cells for the box the answer is written in", () => {
    assert.equal(rulesOf(grid(1, 4), [piece("Відповідь:", 0, 105)]).table, false);
  });

  // Physics 2024-demo, № 18 again: the shaded frame of the question and the answer box are two
  // drawings, not the rows of one table round the question's words.
  it("does not join two frames apart into one table", () => {
    const frame = (top: number, bottom: number, left: number, right: number): Rule[] => [
      { page: 1, horizontal: true, at: top, from: left, to: right },
      { page: 1, horizontal: true, at: bottom, from: left, to: right },
      { page: 1, horizontal: false, at: left, from: top, to: bottom },
      { page: 1, horizontal: false, at: right, from: top, to: bottom },
    ];
    const rules = [...frame(930, 1005, 115, 845), ...frame(1028, 1052, 185, 300)];
    assert.equal(rulesOf(rules, [piece("Відрізок", 122, 934), piece("Відповідь:", 85, 1030)]).table, false);
  });

  // The answer box drawn with a thick stroke: each side found twice, 2 units apart, and the
  // piece "Відповідь: . " running through it.
  it("takes a box drawn with a thick stroke for one cell", () => {
    const sides = [179.6, 181.7, 294.5, 296.6].map((at) => ({ page: 1, horizontal: false, at, from: 1026.8, to: 1057.6 }));
    const lines = [1026.8, 1029, 1054.9, 1057].map((at) => ({ page: 1, horizontal: true, at, from: 179.6, to: 297.7 }));
    const answer: TextPiece = { kind: "text", page: 1, top: 1030, left: 85, width: 346, height: 23, text: "Відповідь: . " };
    assert.equal(rulesOf([...sides, ...lines], [answer]).table, false);
  });

  it("takes a grid with words in its cells for a table", () => {
    assert.equal(rulesOf(grid(2, 2), [piece("Fe", 110, 110)]).table, true);
  });
});

describe("rulesOf: a brace drawn beside formulas", () => {
  const upright = (at: number, from: number, to: number): Rule => ({ page: 1, horizontal: false, at, from, to });

  // Math 2023-1, № 11: the brace of a system of two equations is one upright line.
  it("finds a lone upright line a few lines tall", () => {
    assert.equal(rulesOf([upright(408, 72, 120)], []).marks.length, 1);
  });

  // Chemistry 2026-demo, № 24: the box after "Відповідь: . ", its top and bottom inside that piece.
  it("leaves the sides of a box whose top and bottom the text runs over", () => {
    const box: Rule[] = [upright(188.5, 778.7, 805.1), upright(300.2, 778.7, 805.1), { page: 1, horizontal: true, at: 778.7, from: 188.5, to: 301.9 }, { page: 1, horizontal: true, at: 803.5, from: 188.5, to: 301.9 }];
    const answer: TextPiece = { kind: "text", page: 1, top: 779, left: 85, width: 346, height: 23, text: "Відповідь: . " };
    assert.equal(rulesOf(box, [answer]).marks.length, 0);
  });

  // Geography 2024-2, № 25: three boxes for the answer, their sides found as upright lines.
  it("leaves the sides of the boxes for the answer", () => {
    const sides = [760, 781, 790, 811, 820, 841].map((at) => upright(at, 180, 201));
    assert.equal(rulesOf(sides, []).marks.length, 0);
  });
});
