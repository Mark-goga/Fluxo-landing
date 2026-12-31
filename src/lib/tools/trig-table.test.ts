import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { deckItems, deckSchema } from "../../data/decks/deck-schema";
import { TRIG_FUNCTIONS, trigTable } from "./trig-table";

const rows = trigTable();
const cell = (name: (typeof TRIG_FUNCTIONS)[number], degrees: number) =>
  rows.find((row) => row.degrees === degrees)?.values[TRIG_FUNCTIONS.indexOf(name)];

describe("the table of trigonometric values", () => {
  it("covers 0°–360° in degrees and radians", () => {
    assert.equal(rows.length, 17);
    assert.deepEqual(
      rows.filter((row) => row.degrees >= 180).map((row) => `${row.degrees} ${row.radians}`),
      ["180 π", "210 7π/6", "225 5π/4", "240 4π/3", "270 3π/2", "300 5π/3", "315 7π/4", "330 11π/6", "360 2π"],
    );
  });

  it("has the signs of the third and fourth quarters and a gap where a function has no value", () => {
    assert.deepEqual(TRIG_FUNCTIONS.map((name) => cell(name, 210)), ["−1/2", "−√3/2", "√3/3", "√3"]);
    assert.deepEqual(TRIG_FUNCTIONS.map((name) => cell(name, 315)), ["−√2/2", "√2/2", "−1", "−1"]);
    assert.deepEqual(TRIG_FUNCTIONS.map((name) => cell(name, 270)), ["−1", "0", null, "0"]);
    assert.deepEqual(TRIG_FUNCTIONS.map((name) => cell(name, 360)), ["0", "1", "0", null]);
  });

  it("agrees with every card of the deck", () => {
    const deck = deckSchema.parse(JSON.parse(readFileSync(join(import.meta.dirname, "../../data/decks/nmt-math-trigonometry.json"), "utf8")));
    const cards = deckItems(deck).filter((item) => /^(sin|cos|tg|ctg) \d+°$/.test(item.front));
    assert.equal(cards.length, 36);
    cards.forEach((card) => {
      const [name, degrees] = card.front.split(" ");
      assert.equal(cell(name as (typeof TRIG_FUNCTIONS)[number], Number.parseInt(degrees, 10)) ?? "не існує", card.back, card.front);
    });
  });
});
