import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { inScript, labelColumn, withLabelsApart, withLabelsInScript } from "./labels";
import type { TextPiece } from "./layout";
import { numberBoxes } from "./text-tasks";

const piece = (text: string, left: number, top: number, width = 14): TextPiece => ({ kind: "text", page: 1, top, left, width, height: 24, text, runs: [{ text, bold: false, italic: false }] });

const CYRILLIC = ["А", "Б", "В", "Г", "Д"];

describe("labels in either script", () => {
  it("reads a letter of the other script as the label it looks like", () => {
    assert.equal(inScript("A", "cyrillic"), "А");
    assert.equal(inScript("А", "latin"), "A");
    assert.equal(inScript("Б", "latin"), "Б");
  });

  // Physics 2026-1, № 16 sets its first option with a Latin "A" over Cyrillic "Б В Г Д".
  it("takes a Latin A in the column of Cyrillic labels for А", () => {
    const pieces = [piece("A", 162, 414), piece("електризація", 196, 414, 115), piece("Б", 162, 435), piece("В", 162, 456), piece("Г", 162, 477), piece("Д", 162, 498)];
    const read = withLabelsInScript(pieces, CYRILLIC);
    assert.equal(read[0]?.text, "А");
    assert.equal(read[1]?.text, "електризація");
  });

  it("leaves a Latin A elsewhere as printed: a point on a figure", () => {
    const pieces = [piece("A", 420, 300), piece("Б", 162, 435), piece("В", 162, 456)];
    assert.equal(withLabelsInScript(pieces, CYRILLIC)[0]?.text, "A");
  });

  // Math 2026-2, № 8: "А", "Б" are pieces of their own, "В 2", "Г 14", "Д 62" share one with the option.
  it("finds labels that share a piece with their option, and splits them", () => {
    const pieces = [piece("А ", 162, 139, 18), piece("5", 205, 139, 10), piece("Б ", 162, 163, 18), piece("6", 205, 163, 10), piece("В 2", 162, 187, 40), piece("Г 14", 162, 211, 50), piece("Д 62", 162, 235, 61)];
    assert.deepEqual([...labelColumn(pieces, CYRILLIC)].sort(), CYRILLIC);
    const apart = withLabelsApart(pieces, CYRILLIC);
    assert.deepEqual(
      apart.filter((item) => item.top === 211).map((item) => item.text.trim()),
      ["Г", "14"],
    );
  });

  it("keeps the header of an answer grid whole", () => {
    const pieces = [piece("А", 162, 100), piece("Б", 162, 120), piece("А Б В Г Д", 162, 300, 120)];
    assert.ok(withLabelsApart(pieces, CYRILLIC).some((item) => item.text === "А Б В Г Д"));
  });

  // Chemistry 2024-1, № 23: "сполуки А та … ." names an option inside a sentence.
  it("does not take a letter inside a sentence for a label", () => {
    const pieces = [piece(" 1", 128, 1018, 44), piece(" Ненасиченими можуть бути сполуки ", 172, 1019, 347), piece("А", 519, 1018), piece(" 2", 128, 1039, 44), piece(" Містять сполуки ", 172, 1041, 351), piece("В", 523, 1039)];
    assert.equal(labelColumn(pieces, CYRILLIC).size, 0);
  });

  // Ukrainian 2023-2, № 12 and the literature poems: an option or a line of verse that opens with
  // "В" or "А" under labels set alone keeps its first word.
  it("does not split a line that opens with the letter of a label set alone", () => {
    const pieces = [
      piece("А", 162, 511),
      piece(" В одній зі статей Юрій Макаров написав", 175, 513, 675),
      piece("Б", 162, 555),
      piece(" В одній зі статей він написав", 176, 556, 675),
      piece("В", 162, 598),
      piece("Г", 162, 641),
      piece("А ти, моя Україно", 162, 700, 300),
    ];
    const apart = withLabelsApart(pieces, CYRILLIC);
    assert.equal(apart.length, pieces.length);
    assert.ok(apart.some((item) => item.text === "А ти, моя Україно"));
    assert.ok(apart.some((item) => item.text === " В одній зі статей Юрій Макаров написав"));
  });
});

describe("numberBoxes: the task's number is covered, nothing else", () => {
  // Geography 2026-1, № 13: the box of "13. " ran on over its trailing space into the "П" of
  // "Проаналізуйте", which the scan lost.
  it("stops where the text after the number starts", () => {
    const pieces = [piece("13. ", 128, 697, 42), piece("Проаналізуйте графіки", 162, 697, 300)];
    const [box] = numberBoxes(pieces, 13);
    assert.ok(box && box.right <= 162, JSON.stringify(box));
  });

  it("covers the number and its dot when the text starts with a space", () => {
    const pieces = [piece("15.", 128, 523, 26), piece(" Розв’яжіть систему рівнянь ", 153, 523, 257)];
    const [box] = numberBoxes(pieces, 15);
    assert.ok(box && box.right >= 154 && box.right <= 163, JSON.stringify(box));
  });
});
