import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { followSpacing, respace, type TextPiece } from "./layout";

const piece = (text: string, left: number, runs?: TextPiece["runs"]): TextPiece => ({ kind: "text", page: 1, top: 844, left, width: 10 * text.length, height: 22, text, ...(runs ? { runs } : {}) });

describe("respace: words the PDF sets apart without spaces", () => {
  it("takes the spaces of the same characters", () => {
    assert.deepEqual(followSpacing("частинок1і2", "частинок 1 і 2, формули", 0), { text: "частинок 1 і 2", at: 14 });
  });

  // Chemistry 2024-2, № 4: "Проаналізуйтетвердженнящодочастинок" "1" "і" "2" ",формулиякихнаведено.",
  // the numbers in bold: the rich text is made of the runs, so they are spaced too.
  it("spaces a glued line across its pieces and their runs", () => {
    const pieces = [
      piece(" Проаналізуйтетвердженнящодочастинок", 143, [{ text: " Проаналізуйтетвердженнящодочастинок", bold: false, italic: false }]),
      piece("1", 538, [{ text: "1", bold: true, italic: false }]),
      piece("і", 548),
      piece("2", 558, [{ text: "2", bold: true, italic: false }]),
      piece(",формулиякихнаведено.", 568),
    ];
    const plain = "4. Проаналізуйте твердження щодо частинок 1 і 2, формули яких наведено.\nІ. Частинка";
    const read = respace(pieces, plain) as TextPiece[];
    assert.equal(read.map((item) => item.text).join(""), " Проаналізуйте твердження щодо частинок 1 і 2, формули яких наведено.");
    assert.deepEqual(read.map((item) => item.runs?.map((run) => run.text).join("")), [" Проаналізуйте твердження щодо частинок", " 1", undefined, " 2", undefined]);
  });

  // Chemistry 2024-2, № 4: "І. Частинка" "1" "– акцептор" meet without a space between them.
  it("puts back the space where two pieces of a line meet", () => {
    const pieces = [{ ...piece("І. Частинка", 162), top: 949 }, { ...piece("1", 286), top: 947, height: 25 }, { ...piece("– акцептор електронної пари", 296), top: 949 }];
    const read = respace(pieces, "І. Частинка 1 – акцептор електронної пари під час") as TextPiece[];
    assert.equal(read.map((item) => item.text).join(""), "І. Частинка 1 – акцептор електронної пари");
  });

  // Chemistry 2023-2, the table of keys: "12" "А", which pdftotext reads "1 2 А".
  it("keeps the spacing of a piece that is not glued", () => {
    const pieces = [piece("12", 100), piece("А", 125)];
    const read = respace(pieces, "11 Г 1 2 А 13 В") as TextPiece[];
    assert.deepEqual(read.map((item) => item.text), ["12", " А"]);
  });

  it("keeps a subscript against its letter", () => {
    const pieces = [piece("CO", 100), { ...piece("2", 120), top: 852, height: 14 }, piece(" (г) + C (т)", 128)];
    const read = respace(pieces, "CO 2 (г) + C (т)") as TextPiece[];
    assert.equal(read.map((item) => item.text).join(""), "CO2 (г) + C (т)");
  });

  // Chemistry 2025-1, № 6: pdftotext reads "n(H + ) = n(OH – )"; the formula is "n(H+) = n(OH–)".
  it("puts no space around a superscript in a line it spaces", () => {
    const sup = (text: string, left: number): TextPiece => ({ ...piece(text, left), top: 844, height: 14 });
    const pieces = [piece("Правильнарівність:", 0), piece("n(H", 190), sup("+", 220), piece(") = n(OH", 230), sup("–", 310), piece(")", 320)];
    const read = respace(pieces, "Правильна рівність: n(H + ) = n(OH – )") as TextPiece[];
    assert.equal(read.map((item) => item.text).join(""), "Правильна рівність: n(H+) = n(OH–)");
  });

  // Spanish 2023 demo, option D: pdftohtml reads "con vivir", the print and pdftotext "convivir".
  it("closes a gap pdftohtml sets inside a word", () => {
    const read = respace([piece("D", 0), piece("con vivir", 40)], "soñaba con vivir en una casa. C acompañar D convivir 24 A") as TextPiece[];
    assert.deepEqual(read.map((item) => item.text.trim()), ["D", "convivir"]);
  });

  // Physics 2026-1, № 2: the line of subscripts "2" "1" matched "2 1" somewhere else in the PDF.
  it("follows no spacing the PDF sets two ways for the same characters", () => {
    const pieces = [piece("Частинка", 0), piece("1", 80)];
    const read = respace(pieces, "Частинка 1 – акцептор. Частинка1 у формулі") as TextPiece[];
    assert.deepEqual(read.map((item) => item.text), ["Частинка", "1"]);
  });

  it("does not take pieces set apart on a line for pieces that meet", () => {
    const pieces = [{ ...piece("2", 203), height: 14 }, { ...piece("1", 245), height: 14 }];
    const read = respace(pieces, "m2 = m1 sinα, 2 1") as TextPiece[];
    assert.deepEqual(read.map((item) => item.text), ["2", "1"]);
  });

  // Biology 2023-2: here pdftotext glues the line, and pdftohtml has the spaces.
  it("keeps the spaces of a piece where pdftotext glues the line", () => {
    const text = "Хижі рослини компенсують нестачу цього хімічного елемента, перетравлюючи ";
    const read = respace([piece(text, 162)], "на сполуки Нітрогену. Хижірослиникомпенсуютьнестачуцьогохімічногоелемента,перетравлюючи комах.") as TextPiece[];
    assert.equal(read[0]?.text, text);
  });

  // Chemistry 2023-2, № 13: pdftotext reads "2–аргентум(І)нітрату", the print has the spaces.
  it("keeps a space by a sign where pdftotext has none", () => {
    const read = respace([piece("в посудині ", 162), { ...piece("2", 290), height: 25, top: 843 }, piece(" – аргентум(І) нітрату. ", 300)], "а в посудині 2–аргентум(І)нітрату. Що спостерігали") as TextPiece[];
    assert.equal(read.map((item) => item.text).join(""), "в посудині 2 – аргентум(І) нітрату. ");
  });

  // Geography 2026 demo, № 19: pdftotext reads "Чавун українахсвіту", the print "Чавун у країнах світу".
  it("keeps the spaces of a piece of several words that pdftotext glues in part", () => {
    const read = respace([piece("D", 0), piece("Чавун у країнах світу виробляють", 40)], "C інше D Чавун українахсвіту виробляють 24 A") as TextPiece[];
    assert.equal(read[1]?.text.trim(), "Чавун у країнах світу виробляють");
  });

  it("leaves a line that has its spaces", () => {
    const pieces = [piece(" Розв’яжіть систему рівнянь ", 153)];
    assert.equal((respace(pieces, "Розв’яжіть систему рівнянь")[0] as TextPiece).text, " Розв’яжіть систему рівнянь ");
  });
});
