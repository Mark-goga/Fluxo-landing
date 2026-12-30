import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { gradeRules } from "../../../data/tools/grades/rules";
import { ownKeyOf } from "./converter-view";
import { parseNumber } from "./format";
import { areStepsSound, scoreGrade, scoreRows, type LinearKey } from "./score";

const { points, scoreKeys } = gradeRules.de;
const [abitur, class10, ihk] = scoreKeys;
const dutch: LinearKey = { kind: "linear", id: "nl", worst: 1, best: 10, pass: 5.5, passAt: 50, rows: [10, 9, 8, 7, 6, 5.5, 5, 4, 3, 2, 1] };

describe("German keys", () => {
  it("are the KMK table of 9.2 and Anlage 1", () => {
    assert.deepEqual(
      points.rows.map((row) => `${row.points} ${row.grade} ${row.percent}`),
      ["15 1+ 95", "14 1 90", "13 1− 85", "12 2+ 80", "11 2 75", "10 2− 70", "9 3+ 65", "8 3 60", "7 3− 55", "6 4+ 50", "5 4 45", "4 4− 40", "3 5+ 33", "2 5 27", "1 5− 20", "0 6 0"],
    );
    assert.equal(points.decimal(0), 6);
    assert.equal(points.decimal(11), 2);
    assert.equal(points.decimal(10.5).toFixed(2), "2.17");
  });

  it("give every limit its grade and the point below it the next one", () => {
    scoreKeys.forEach((key) =>
      key.steps.forEach(({ grade, from }, index) => {
        assert.equal(scoreGrade(key, from, 100).grade, grade);
        if (from > 0) assert.equal(scoreGrade(key, from - 0.1, 100).grade, key.steps[index + 1].grade);
      }),
    );
  });

  it("answer the questions of the page", () => {
    assert.deepEqual([abitur, class10, ihk].map((key) => scoreGrade(key, 75, 100).grade), ["2", "2", "3"]);
    assert.equal(scoreGrade(abitur, 34, 50).grade, "3+");
    assert.deepEqual(scoreGrade(abitur, 34, 50).next, { grade: "2−", from: 70, points: 35 });
    assert.equal(scoreGrade(abitur, 100, 100).next, null);
  });

  it("promise points that really give the grade, for any test", () => {
    [1, 7, 23, 24.5, 30, 50, 60, 81, 120].forEach((max) =>
      scoreKeys.forEach((key) =>
        scoreRows(key, max).forEach((row) => {
          if (row.points > max) return;
          const at = key.steps.findIndex(({ grade }) => grade === scoreGrade(key, row.points, max).grade);
          assert.ok(at <= key.steps.findIndex(({ grade }) => grade === row.grade), `${key.id} ${row.grade} of ${max}`);
          if (row.points >= 0.5) assert.ok(key.steps.findIndex(({ grade }) => grade === scoreGrade(key, row.points - 0.5, max).grade) > key.steps.findIndex(({ grade }) => grade === row.grade));
        }),
      ),
    );
  });
});

describe("a line through the pass mark", () => {
  it("is the Dutch 1 + 9 × points / max, also with another pass mark", () => {
    assert.deepEqual([0, 25, 50, 80, 100].map((percent) => scoreGrade(dutch, percent, 100).grade), ["1.0", "3.3", "5.5", "8.2", "10.0"]);
    assert.equal(scoreGrade({ ...dutch, passAt: 60 }, 60, 100).grade, "5.5");
    assert.equal(scoreRows(dutch, 40).find(({ grade }) => grade === "5.5")?.points, 20);
  });
});

describe("the visitor's own key", () => {
  it("works only when every better grade asks for more", () => {
    assert.ok(areStepsSound([92, 81, 67, 50, 30]));
    [[80, 80, 60, 40, 20], [101, 80, 60, 40, 20], [80, 90, 60, 40, 20], [80, 60, 40, 20, 0]].forEach((from) => assert.equal(areStepsSound(from), false));
    const mine = ownKeyOf(gradeRules.de, ["96", "80", "60", "45", "16,5"]);
    assert.ok(mine);
    assert.equal(scoreGrade(mine, 17, 100).grade, "5");
    assert.equal(scoreGrade(mine, 16, 100).grade, "6");
    assert.equal(ownKeyOf(gradeRules.de, ["96", "", "60", "45", "16"]), null);
    assert.equal(ownKeyOf(gradeRules.de, null), null);
  });

  it("reads numbers with a comma and nothing else", () => {
    assert.equal(parseNumber("10,5"), 10.5);
    ["", " ", "-3", "1e3", "3,", "zehn"].forEach((text) => assert.equal(parseNumber(text), null, text));
  });
});
