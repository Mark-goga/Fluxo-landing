import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { TextPiece } from "./layout";
import { raisedFirstLine } from "./scan-tasks";

const piece = (top: number, left: number, width: number, text: string, height = 22): TextPiece => ({ kind: "text", page: 10, top, left, width, height, text });

describe("raisedFirstLine: where a task's first line starts", () => {
  it("takes a first line printed higher than the number centred on it", () => {
    const number = piece(557, 128, 26, "28.", 25);
    const raised = piece(548, 153, 500, " Проаналізуйте наведену в таблиці інформацію");
    assert.deepEqual(raisedFirstLine([number, raised], number, [number]), [raised]);
  });

  it("leaves the last option of the task before to that task (geography 2024-2, task 27)", () => {
    const label = piece(525, 128, 44, " 7", 25);
    const option = piece(527, 172, 301, " ревіталізацію міського простору");
    const number = piece(557, 128, 26, "28.", 25);
    const first = piece(558, 153, 588, " Проаналізуйте наведену в таблиці інформацію щодо рейтингу ");
    assert.deepEqual(raisedFirstLine([label, option, number, first], number, [number, first]), [first]);
  });
});
