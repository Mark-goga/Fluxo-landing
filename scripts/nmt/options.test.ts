import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { TextPiece } from "./layout";
import type { ScannedTask } from "./scan-tasks";
import { transcribeTask } from "./text-tasks";

const piece = (top: number, left: number, width: number, text: string, height = 22): TextPiece => ({
  kind: "text",
  page: 10,
  top,
  left,
  width,
  height,
  text,
  runs: [{ text, bold: false, italic: false }],
});

const task: ScannedTask = {
  number: 27,
  kind: "three",
  labels: ["1", "2", "3", "4", "5", "6", "7"],
  rows: [],
  keyText: "367",
  key: [2, 5, 6],
  regions: [{ page: 10, top: 78, bottom: 549 }],
  text: "",
  warnings: [],
};

// Geography 2024-2, № 27 as pdftohtml gives it: labels 1 and 6 start at their glyph, the others
// at the margin with the gap before the glyph as a space (" 2 " from 128, its digit at 162).
const PRINT = [
  piece(84, 128, 26, "27.", 25),
  piece(86, 153, 588, " Розбудова міського осередку інноваційної діяльності зумовлює"),
  piece(396, 162, 15, "1 ", 25),
  piece(397, 196, 297, "набуття статусу глобального міста"),
  piece(417, 128, 78, " 2 ", 25),
  piece(419, 196, 292, "рурбанізацію суміжних територій"),
  piece(439, 128, 78, " 3 ", 25),
  piece(440, 196, 393, "розвиток третинного сектору економіки міста"),
  piece(461, 128, 78, " 4 ", 25),
  piece(462, 196, 353, "реіндустріалізацію промислового центру"),
  piece(482, 128, 78, " 5 ", 25),
  piece(483, 196, 354, "звуження виробничої спеціалізації міста"),
  piece(504, 162, 15, "6 ", 25),
  piece(505, 196, 190, "формування кластеру"),
  piece(525, 128, 44, " 7", 25),
  piece(527, 172, 301, " ревіталізацію міського простору"),
];

describe("options under labels whose boxes start left of their glyphs", () => {
  it("gives every option its own line and nothing more", () => {
    const read = transcribeTask(task, PRINT, []);
    assert.ok(read.ok, read.ok ? "" : read.reason);
    assert.deepEqual(
      read.task.parsed.options.map((option) => `${option.label} ${option.text}`),
      [
        "1 набуття статусу глобального міста",
        "2 рурбанізацію суміжних територій",
        "3 розвиток третинного сектору економіки міста",
        "4 реіндустріалізацію промислового центру",
        "5 звуження виробничої спеціалізації міста",
        "6 формування кластеру",
        "7 ревіталізацію міського простору",
      ],
    );
  });
});
